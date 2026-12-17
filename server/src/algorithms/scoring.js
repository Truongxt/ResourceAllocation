/**
 * Hàm chấm điểm dùng chung cho mọi thuật toán phân bổ.
 *
 * Trước đây công thức skill match bị viết lặp ở GeneticAlgorithm và CSPSolver, còn
 * fitness/metrics chỉ GA mới tính — nên kết quả CSP luôn hiển thị fitness 0 và không
 * so sánh được với GA. Gom về một chỗ để hai thuật toán dùng chung một thang đo.
 *
 * Quy ước chung:
 *   - "solution" là mảng chỉ số resource theo từng task: solution[taskIndex] = resourceIndex
 *     (chính là chromosome của GA; lời giải CSP được chuyển về cùng dạng này).
 *   - Task không có estimatedHours được tính là 1 giờ để không bị bỏ qua khi cân tải.
 *   - Chỉ `assignee` mới sinh ra tải. `followers[]` là người theo dõi: họ xem và bình
 *     luận chứ không làm, nên mọi công thức ở đây cố ý không đọc tới. Cộng nhầm họ vào
 *     sẽ thổi phồng utilization và khiến thuật toán né những người thực ra đang rảnh.
 */

const { weeklyLoadOf } = require('../analytics/workloadTrend');

const DEFAULT_WEIGHTS = {
  workloadBalance: 0.30,
  skillMatch: 0.35,
  cost: 0.15,
  overallocation: 0.20,
};

/** Capacity thực tế của một nhân sự trong tuần (giờ). */
const capacityOf = (resource) => (resource.maxCapacity ?? 40) * (resource.fte ?? 1);

/** Số giờ quy ước của một task. */
const effortOf = (task) => task.estimatedHours || 1;

/**
 * Kiểm tra nhân sự có rảnh trong khoảng thời gian của task không (H3).
 * Dùng chung cho CSP, GA và Greedy để không thuật toán nào giao việc cho người đang nghỉ phép.
 */
function isResourceAvailableForTask(resource, task) {
  if (!resource || resource.availability === 'unavailable') return false;
  if (!task || !task.startDate || !task.endDate) return true;

  const taskStart = new Date(task.startDate);
  const taskEnd = new Date(task.endDate);
  if (Number.isNaN(taskStart.getTime()) || Number.isNaN(taskEnd.getTime())) return true;

  for (const period of resource.unavailablePeriods || []) {
    const periodStart = new Date(period.startDate);
    const periodEnd = new Date(period.endDate);
    if (Number.isNaN(periodStart.getTime()) || Number.isNaN(periodEnd.getTime())) continue;
    if (taskStart <= periodEnd && taskEnd >= periodStart) {
      return false;
    }
  }
  return true;
}

/**
 * Trả về chỉ số nhân sự bị khóa cứng cho một công việc, hoặc -1 nếu thuật toán được tự do phân bổ:
 *   1. Công việc ở trạng thái 'review' (người làm đã nộp kết quả, chờ duyệt): luôn giữ nguyên người làm.
 *   2. Công việc lặp lại (`recurringTaskId`) đã chỉ định `assignee` (mặc định bật `keepRecurringAssignees`):
 *      giữ nguyên người phụ trách cố định nếu họ đang khả dụng trong khoảng ngày của công việc;
 *      nếu người đó đang nghỉ phép / không khả dụng thì tự động mở khóa (-1) để tìm người trực thay.
 */
function lockedAssigneeIndex(task, resources, options = {}) {
  if (!task || !task.assignee) return -1;
  const assigneeId = String(task.assignee?._id || task.assignee);
  const idx = resources.findIndex(
    (r) => String(r.userId || r.user?._id || r.user || r._id) === assigneeId
  );
  if (idx < 0) return -1;

  if (task.status === 'review') return idx;

  const keepRecurring = options.keepRecurringAssignees ?? !task._unlockRecurring;
  if (keepRecurring && task.recurringTaskId) {
    return isResourceAvailableForTask(resources[idx], task) ? idx : -1;
  }

  return -1;
}

/**
 * Độ khớp kỹ năng giữa task và resource, thang 0..1.
 *
 *   Σ (weight × min(resource_level, required_level)) / Σ (weight × required_level)
 *
 * Task không yêu cầu kỹ năng nào → 1 (khớp hoàn hảo).
 * Tên kỹ năng so khớp không phân biệt hoa thường.
 */
function computeSkillMatch(task, resource) {
  const required = task.requiredSkills || [];
  if (!required.length) return 1;

  let totalWeight = 0;
  let totalMatch = 0;

  for (const req of required) {
    const weight = req.weight ?? 1;
    totalWeight += weight * req.level;

    const resSkill = (resource.skills || []).find(
      (s) => s.name.toLowerCase() === req.name.toLowerCase()
    );
    // Kỹ năng mới tự đánh giá chưa từng được Quản lý phê duyệt (evaluationStatus !== 'approved'
    // và chưa có managerLevel) thì chưa tính vào mức năng lực chính thức khi tối ưu hóa.
    const isUnapprovedNewSkill =
      resSkill &&
      resSkill.evaluationStatus &&
      resSkill.evaluationStatus !== 'approved' &&
      resSkill.managerLevel == null;
    const resLevel = resSkill
      ? (isUnapprovedNewSkill ? 0 : (resSkill.managerLevel ?? resSkill.level ?? 0))
      : 0;
    totalMatch += weight * Math.min(resLevel, req.level);
  }

  return totalWeight > 0 ? totalMatch / totalWeight : 0;
}

/** Ma trận điểm khớp kỹ năng: matrix[taskIndex][resourceIndex] = 0..1 */
function buildSkillMatrix(tasks, resources) {
  return tasks.map((task) => resources.map((resource) => computeSkillMatch(task, resource)));
}

/** Chi phí tối đa dùng để chuẩn hóa mục tiêu chi phí về 0..1 */
function computeMaxCost(tasks, resources) {
  const maxRate = resources.reduce((max, r) => Math.max(max, r.hourlyRate || 1), 1);
  const totalHours = tasks.reduce((sum, t) => sum + effortOf(t), 0);
  return maxRate * totalHours;
}

/** Tổng số giờ được gán cho từng resource. */
function computeWorkloads(solution, tasks, numResources) {
  const workloads = new Array(numResources).fill(0);
  for (let t = 0; t < solution.length; t++) {
    const r = solution[t];
    if (r === undefined || r === null) continue;
    workloads[r] += effortOf(tasks[t]);
  }
  return workloads;
}

/**
 * Nhu cầu theo tuần của MỘT task: `{ weeks: Map(mốc tuần → giờ), unscheduledHours }`.
 *
 * Dùng `effortOf` chứ không đọc thẳng `estimatedHours` để giữ đúng quy ước của
 * module này: task không khai giờ được tính là 1 giờ, nếu không nó sẽ tàng hình
 * trước mọi ràng buộc capacity.
 */
function weeklyDemandOf(task) {
  return weeklyLoadOf([
    { startDate: task.startDate, endDate: task.endDate, estimatedHours: effortOf(task) },
  ]);
}

/**
 * Tải tuần cao điểm của từng resource trong một lời giải.
 *
 * **Vì sao không dùng tổng giờ:** `capacityOf` là năng lực mỗi TUẦN. Đem tổng giờ
 * tích lũy so với nó là so một lượng với một tốc độ — hệ quả là một người không bao
 * giờ được giao quá ~40 giờ cho cả dự án, dù dự án dài 6 tháng. Với backlog thật thì
 * mọi nhân sự đều vượt ngưỡng nên mục tiêu "phạt quá tải" bão hòa và thôi phân biệt
 * được phương án tốt với phương án xấu.
 *
 * Việc chưa xếp lịch không trải lên trục thời gian được; coi như nó dồn vào một tuần
 * là mức sàn bảo thủ, để việc thiếu ngày không trở thành "miễn phí" với thuật toán.
 */
function computePeakLoads(solution, tasks, numResources, resources = []) {
  const byResource = Array.from({ length: numResources }, () => []);

  // Việc người đó ĐÃ nhận ở **dự án khác** phải được tính vào tải ngay từ đầu.
  //
  // Trước đây mỗi lần chạy đều coi cả đội đang rảnh hoàn toàn, nên tối ưu cho dự án
  // A giao 30h rồi tối ưu cho dự án B lại giao thêm cho đúng người đó — cả hai lần
  // đều báo "không quá tải". Đo trên dữ liệu thật: một nhân sự đang gánh 32.1h/40h
  // vẫn bị thuật toán nhìn thành 28.5h/40h rồi giao thêm việc, thành 60.6h/40h,
  // tức 152% năng lực, và chỉ lộ ra sau khi đã bấm Áp dụng.
  for (let i = 0; i < numResources; i++) {
    const committed = resources[i] && resources[i].committedTasks;
    if (committed && committed.length) byResource[i].push(...committed);
  }

  for (let t = 0; t < solution.length; t++) {
    const r = solution[t];
    if (r === undefined || r === null) continue;
    byResource[r].push({
      startDate: tasks[t].startDate,
      endDate: tasks[t].endDate,
      estimatedHours: effortOf(tasks[t]),
    });
  }
  return byResource.map((list) => {
    const { peakWeekHours, unscheduledHours } = weeklyLoadOf(list);
    return Math.max(peakWeekHours, unscheduledHours);
  });
}

/**
 * Tiền tính toán (precompute) cấu trúc tải theo tuần, lịch rảnh và chi phí
 * dùng chung cho hàng nghìn lượt gọi `computeFitness` trong GA / Hybrid.
 *
 * Vì tải theo tuần là phép cộng tuyến tính (`weeklyLoadOf` cộng dồn từng task vào
 * từng mốc tuần và `unscheduledHours`), tách phần trải ngày (`new Date`, vòng lặp
 * từng ngày làm việc) ra tính MỘT LẦN trước khi tiến hóa cho kết quả fitness tương
 * đương tuyệt đối nhưng nhanh hơn hàng chục lần và không tạo rác bộ nhớ (GC).
 */
function prepareFitnessContext(tasks, resources) {
  const numTasks = tasks.length;
  const numResources = resources.length;

  const weekKeyToIndex = new Map();
  const getWeekIdx = (weekKey) => {
    let idx = weekKeyToIndex.get(weekKey);
    if (idx === undefined) {
      idx = weekKeyToIndex.size;
      weekKeyToIndex.set(weekKey, idx);
    }
    return idx;
  };

  // 1. Tải đã cam kết (committedTasks) của từng nhân sự
  const committedWeekly = new Array(numResources);
  for (let r = 0; r < numResources; r++) {
    const committed = resources[r] && resources[r].committedTasks;
    const load = committed && committed.length ? weeklyLoadOf(committed) : null;
    committedWeekly[r] = load;
    if (load) {
      for (const weekKey of load.weeks.keys()) getWeekIdx(weekKey);
    }
  }

  // 2. Nhu cầu theo tuần của từng task (dùng `weeklyDemandOf` để khớp `effortOf`)
  const taskWeekIdx = new Array(numTasks);
  const taskWeekHrs = new Array(numTasks);
  const taskUnsched = new Float64Array(numTasks);
  const taskEfforts = new Float64Array(numTasks);

  for (let t = 0; t < numTasks; t++) {
    taskEfforts[t] = effortOf(tasks[t]);
    const dem = weeklyDemandOf(tasks[t]);
    taskUnsched[t] = dem.unscheduledHours;
    const len = dem.weeks.size;
    const idxs = new Int32Array(len);
    const hrs = new Float64Array(len);
    let k = 0;
    for (const [weekKey, hours] of dem.weeks.entries()) {
      idxs[k] = getWeekIdx(weekKey);
      hrs[k] = hours;
      k++;
    }
    taskWeekIdx[t] = idxs;
    taskWeekHrs[t] = hrs;
  }

  const numWeeks = weekKeyToIndex.size;
  const baseWeekLoads = new Float64Array(numResources * numWeeks);
  const baseUnsched = new Float64Array(numResources);
  const capacities = new Float64Array(numResources);
  const rates = new Float64Array(numResources);

  for (let r = 0; r < numResources; r++) {
    capacities[r] = capacityOf(resources[r]);
    rates[r] = resources[r].hourlyRate || 0;
    const load = committedWeekly[r];
    if (load) {
      baseUnsched[r] = load.unscheduledHours;
      const offset = r * numWeeks;
      for (const [weekKey, hours] of load.weeks.entries()) {
        baseWeekLoads[offset + weekKeyToIndex.get(weekKey)] = hours;
      }
    }
  }

  // 3. Ma trận khả dụng (H3) theo cặp (task, resource)
  const availMatrix = new Uint8Array(numTasks * numResources);
  for (let t = 0; t < numTasks; t++) {
    const rowOffset = t * numResources;
    for (let r = 0; r < numResources; r++) {
      availMatrix[rowOffset + r] = isResourceAvailableForTask(resources[r], tasks[t]) ? 1 : 0;
    }
  }

  // Bộ đệm tái sử dụng cho mỗi lần chấm điểm (synchronous, không cấp phát lại)
  return {
    numTasks,
    numResources,
    numWeeks,
    taskWeekIdx,
    taskWeekHrs,
    taskUnsched,
    taskEfforts,
    baseWeekLoads,
    baseUnsched,
    capacities,
    rates,
    availMatrix,
    weekBuf: new Float64Array(numResources * numWeeks),
    unschedBuf: new Float64Array(numResources),
    peakBuf: new Float64Array(numResources),
    violatedBuf: new Uint8Array(numResources),
  };
}

/**
 * Fitness tổng hợp 4 mục tiêu, thang 0..1:
 *   F = w₁·f_workload + w₂·f_skill + w₃·f_cost + w₄·f_overalloc
 *
 * Tham số tùy chọn `ctx` (từ `prepareFitnessContext`) bật nhánh tính nhanh không
 * tạo Date/Map lặp lại, cho cùng kết quả toán học với nhánh mặc định.
 */
function computeFitness(solution, tasks, resources, skillMatrix, maxCost, weights = DEFAULT_WEIGHTS, ctx = null) {
  if (ctx) {
    const {
      numResources,
      numWeeks,
      taskWeekIdx,
      taskWeekHrs,
      taskUnsched,
      taskEfforts,
      baseWeekLoads,
      baseUnsched,
      capacities,
      rates,
      availMatrix,
      weekBuf,
      unschedBuf,
      peakBuf,
      violatedBuf,
    } = ctx;

    const numTasks = solution.length;
    weekBuf.set(baseWeekLoads);
    unschedBuf.set(baseUnsched);
    violatedBuf.fill(0);

    let totalSkillMatch = 0;
    let totalCost = 0;

    for (let t = 0; t < numTasks; t++) {
      const r = solution[t];
      if (r === undefined || r === null) continue;

      totalSkillMatch += skillMatrix[t][r];
      totalCost += rates[r] * taskEfforts[t];

      if (!availMatrix[t * numResources + r]) {
        violatedBuf[r] = 1;
      }

      const wIdxs = taskWeekIdx[t];
      const wHrs = taskWeekHrs[t];
      const offset = r * numWeeks;
      for (let k = 0; k < wIdxs.length; k++) {
        weekBuf[offset + wIdxs[k]] += wHrs[k];
      }
      const u = taskUnsched[t];
      if (u > 0) unschedBuf[r] += u;
    }

    let sumPeak = 0;
    let maxWorkload = 1;
    let violatedCount = 0;
    for (let r = 0; r < numResources; r++) {
      let peak = unschedBuf[r];
      const offset = r * numWeeks;
      for (let w = 0; w < numWeeks; w++) {
        const val = weekBuf[offset + w];
        if (val > peak) peak = val;
      }
      peakBuf[r] = peak;
      sumPeak += peak;
      if (peak > maxWorkload) maxWorkload = peak;
      if (peak > capacities[r]) violatedBuf[r] = 1;
      if (violatedBuf[r]) violatedCount++;
    }

    const avgWorkload = sumPeak / numResources;
    let varianceSum = 0;
    for (let r = 0; r < numResources; r++) {
      const diff = peakBuf[r] - avgWorkload;
      varianceSum += diff * diff;
    }
    const stdDev = Math.sqrt(varianceSum / numResources);
    const fWorkload = Math.max(0, 1 - stdDev / maxWorkload);
    const fSkill = totalSkillMatch / numTasks;
    const fCost = maxCost > 0 ? Math.max(0, 1 - totalCost / maxCost) : 1;
    const fOveralloc = 1 - violatedCount / numResources;

    const fitness =
      weights.workloadBalance * fWorkload +
      weights.skillMatch * fSkill +
      weights.cost * fCost +
      weights.overallocation * fOveralloc;

    return Math.max(0, Math.min(1, fitness));
  }

  const numResources = resources.length;
  const peakLoads = computePeakLoads(solution, tasks, numResources, resources);

  // 1. Cân bằng tải theo tải tuần cao điểm (đã tính cả committedTasks ở dự án khác)
  const avgWorkload = peakLoads.reduce((s, w) => s + w, 0) / numResources;
  const variance = peakLoads.reduce((s, w) => s + (w - avgWorkload) ** 2, 0) / numResources;
  const stdDev = Math.sqrt(variance);
  const maxWorkload = Math.max(...peakLoads, 1);
  const fWorkload = Math.max(0, 1 - stdDev / maxWorkload);

  // 2. Độ khớp kỹ năng trung bình
  let totalSkillMatch = 0;
  for (let t = 0; t < solution.length; t++) {
    totalSkillMatch += skillMatrix[t][solution[t]];
  }
  const fSkill = totalSkillMatch / solution.length;

  // 3. Chi phí đã chuẩn hóa
  let totalCost = 0;
  for (let t = 0; t < solution.length; t++) {
    totalCost += (resources[solution[t]].hourlyRate || 0) * effortOf(tasks[t]);
  }
  const fCost = maxCost > 0 ? Math.max(0, 1 - totalCost / maxCost) : 1;

  // 4. Phạt quá tải & vi phạm lịch nghỉ phép — so tải tuần cao điểm với năng lực TUẦN
  const violatedResources = new Set();
  for (let r = 0; r < numResources; r++) {
    if (peakLoads[r] > capacityOf(resources[r])) violatedResources.add(r);
  }
  for (let t = 0; t < solution.length; t++) {
    const r = solution[t];
    if (r !== undefined && r !== null && !isResourceAvailableForTask(resources[r], tasks[t])) {
      violatedResources.add(r);
    }
  }
  const fOveralloc = 1 - violatedResources.size / numResources;

  const fitness =
    weights.workloadBalance * fWorkload +
    weights.skillMatch * fSkill +
    weights.cost * fCost +
    weights.overallocation * fOveralloc;

  return Math.max(0, Math.min(1, fitness));
}

/**
 * Bộ chỉ số báo cáo cho một lời giải.
 * Lưu ý thang đo: skill match trả về theo phần trăm (0-100), fitness giữ thang 0-1.
 */
/** Id dự án của một việc (id hoặc object đã populate), hoặc `null`. */
const projectOf = (task) => {
  const p = task && task.project;
  if (!p) return null;
  return String(p._id || p);
};

/**
 * S3 — chuyển ngữ cảnh: Σ theo người của max(0, số dự án − 1). Tính cả dự án của tải
 * đã cam kết, vì người đang ôm dự án khác thì nhận thêm một dự án mới cũng là chuyển.
 * Chỉ là chỉ số đo, KHÔNG nằm trong fitness — để lịch sử fitness cũ vẫn so được.
 */
function computeContextSwitches(solution, tasks, resources) {
  const projects = resources.map((r) => new Set(((r && r.committedTasks) || []).map(projectOf).filter(Boolean)));
  solution.forEach((rIdx, t) => {
    const p = projectOf(tasks[t]);
    if (p && projects[rIdx]) projects[rIdx].add(p);
  });
  return projects.reduce((sum, set) => sum + Math.max(0, set.size - 1), 0);
}

function computeMetrics(solution, tasks, resources, skillMatrix) {
  const numResources = resources.length;
  const workloads = computeWorkloads(solution, tasks, numResources);

  const avgWorkload = workloads.reduce((s, w) => s + w, 0) / numResources;
  const variance = workloads.reduce((s, w) => s + (w - avgWorkload) ** 2, 0) / numResources;

  let totalSkillMatch = 0;
  let totalCost = 0;
  for (let t = 0; t < solution.length; t++) {
    totalSkillMatch += skillMatrix[t][solution[t]];
    totalCost += (resources[solution[t]].hourlyRate || 0) * effortOf(tasks[t]);
  }

  // `workload` ở đây là tải tuần cao điểm để `workload / capacity = utilization`
  // luôn đúng — cả ba cùng đơn vị giờ/tuần. Tổng giờ cả kỳ vẫn giữ ở `totalHours`
  // vì nó là con số hữu ích khác, chỉ là không đem so với năng lực tuần được.
  const peakLoads = computePeakLoads(solution, tasks, numResources, resources);
  let overallocated = 0;
  const resourceUtilization = resources.map((r, i) => {
    const capacity = capacityOf(r);
    const peak = peakLoads[i];
    const util = capacity > 0 ? Math.round((peak / capacity) * 100) : 0;
    if (peak > capacity) overallocated++;
    return {
      resource: r._id,
      name: r.userName || r.position,
      workload: Math.round(peak * 10) / 10,
      totalHours: Math.round(workloads[i] * 10) / 10,
      capacity,
      utilization: util,
      isOverloaded: peak > capacity,
    };
  });

  return {
    workloadVariance: Math.round(Math.sqrt(variance) * 100) / 100,
    averageSkillMatch: Math.round((totalSkillMatch / solution.length) * 100),
    totalCost: Math.round(totalCost),
    overallocatedResources: overallocated,
    contextSwitches: computeContextSwitches(solution, tasks, resources),
    averageUtilization: Math.round(
      resourceUtilization.reduce((s, r) => s + r.utilization, 0) / numResources
    ),
    resourceUtilization,
  };
}

/** Bộ metrics rỗng, dùng khi thuật toán không tìm được lời giải. */
function emptyMetrics() {
  return {
    workloadVariance: 0,
    averageSkillMatch: 0,
    totalCost: 0,
    overallocatedResources: 0,
    contextSwitches: 0,
    averageUtilization: 0,
    resourceUtilization: [],
  };
}

module.exports = {
  DEFAULT_WEIGHTS,
  capacityOf,
  effortOf,
  isResourceAvailableForTask,
  lockedAssigneeIndex,
  computeSkillMatch,
  buildSkillMatrix,
  computeMaxCost,
  computeWorkloads,
  computePeakLoads,
  weeklyDemandOf,
  prepareFitnessContext,
  computeFitness,
  computeMetrics,
  computeContextSwitches,
  projectOf,
  emptyMetrics,
};
