const mongoose = require('mongoose');
const Task = require('../models/Task');
const Resource = require('../models/Resource');
const Project = require('../models/Project');
const OptimizationResult = require('../models/OptimizationResult');
const GeneticAlgorithm = require('../algorithms/genetic/GeneticAlgorithm');
const CSPSolver = require('../algorithms/csp/CSPSolver');
const { generateBenchmarkDataset } = require('../algorithms/benchmark/datasetGenerator');
const { runComparativeBenchmark } = require('../algorithms/benchmark/benchmarkRunner');
const { sendNotification } = require('../services/socket.service');
const { logActivity } = require('../services/activityLog.service');
const { syncResourceWorkload } = require('../services/workload.service');
const { projectScopeError, resultScopeError } = require('../services/optimizeScope');
const { loadOptimizationPreview } = require('../services/optimizationPreview.service');
const { isResourceAvailableForTask, lockedAssigneeIndex } = require('../algorithms/scoring');

/** Công ty của người gọi — dùng chung cho cả phân lập lẫn phạm vi dữ liệu. */
const companyOf = (user) => (user && user.companyName) || 'Công ty Công nghệ RAO';

/**
 * Kết quả tối ưu này có thuộc công ty của người gọi không.
 *
 * `companyName` mới được thêm vào `OptimizationResult`, nên bản ghi tạo **trước**
 * thay đổi này không có trường đó. Coi bản ghi thiếu trường là của công ty mặc
 * định: toàn bộ dữ liệu cũ vốn thuộc về nó, và đó cũng là quy ước mà các model
 * khác đang dùng cho bản ghi cũ.
 */
const resultBelongsTo = (result, user) => {
  if (user?.role === 'superadmin') return true;
  const owner = result.companyName || 'Công ty Công nghệ RAO';
  return owner === companyOf(user);
};

/**
 * Phạm vi tối ưu của người gọi (`req.optimizeScope`, gắn ở optimization.routes.js): PM chỉ
 * được đụng tới dự án mình quản lý. Trả 403 và `true` nếu bị chặn.
 */
const denyProject = (req, res, projectId) => {
  const message = projectScopeError(req.optimizeScope, projectId);
  if (message) res.status(403).json({ success: false, message });
  return Boolean(message);
};
const denyResult = (req, res, result) => {
  const message = resultScopeError(req.optimizeScope, result);
  if (message) res.status(403).json({ success: false, message });
  return Boolean(message);
};

/**
 * Helper: Load tasks & resources for optimization
 */
const loadOptimizationData = async (projectId, user, { keepRecurringAssignees = true } = {}) => {
  // Chỉ lấy công việc cấp gốc (parentTask: null) để tránh tính trùng (double-counting) giờ của việc cha và việc con
  const taskFilter = {
    status: { $in: ['todo', 'in_progress', 'review'] },
    parentTask: { $in: [null, undefined] },
  };
  let resourceFilter = { isActive: true };

  const userCompany = (user && user.companyName) || 'Công ty Công nghệ RAO';
  const companyScope = userCompany === 'Công ty Công nghệ RAO'
    ? { $in: [userCompany, null, undefined] }
    : userCompany;

  if (projectId) {
    taskFilter.project = projectId;
    // `projectId` đến từ body/query: thiếu dòng này thì chạy tối ưu (và Áp dụng) được
    // trên công việc của công ty khác, chỉ cần biết id dự án.
    taskFilter.companyName = companyScope;
    const project = await Project.findById(projectId).select('members manager companyName isTemplate');
    if (project?.isTemplate) {
      // Mẫu nằm ngoài mọi tính toán: việc của nó không có người và không có thật.
      throw Object.assign(new Error('Dự án mẫu không chạy tối ưu được — hãy tạo dự án từ mẫu trước'), { statusCode: 400 });
    }
    if (project) {
      const memberUserIds = new Set();
      if (project.manager) memberUserIds.add(project.manager.toString());
      if (project.members && project.members.length > 0) {
        project.members.forEach((m) => {
          if (m.user) memberUserIds.add(m.user.toString());
        });
      }

      if (memberUserIds.size > 0) {
        resourceFilter = {
          isActive: true,
          companyName: companyScope,
          user: { $in: Array.from(memberUserIds) },
        };
      } else {
        resourceFilter.companyName = companyScope;
      }
    }
  } else {
    // "Tất cả dự án": toàn bộ công việc và nhân sự của công ty mình. Không cần thu hẹp
    // theo dự án của người gọi — PM không tới được nhánh này (`denyProject` chặn khi
    // thiếu projectId), chỉ Owner/Admin/App Admin. Không điều kiện `user`: thiếu người
    // gọi thì vẫn lọc theo công ty mặc định, không bao giờ trả dữ liệu của mọi công ty.
    taskFilter.companyName = companyScope;
    resourceFilter.companyName = companyScope;
  }

  // Việc của phòng ban vận hành (`kind: 'team'`) là tải cố định: trực hệ thống hay
  // họp định kỳ gắn với đúng người đó, phân công lại không có nghĩa. Bỏ khỏi biến khi
  // chạy "Tất cả dự án", nhưng KHÔNG bỏ khỏi tải — chúng rơi vào `committedTasks` bên
  // dưới vì không nằm trong `optimizedIds`. Chọn đích danh một team thì vẫn chạy được.
  // Mẫu (và dự án lưu trữ — vốn không còn việc mở) cũng không phải biến của bài toán.
  if (!projectId) {
    const excluded = await Project.find({
      companyName: companyScope,
      $or: [{ kind: 'team' }, { isTemplate: true }, { isArchived: true }],
    }).distinct('_id');
    if (excluded.length) {
      taskFilter.project = { ...(taskFilter.project || {}), $nin: excluded };
    }
  }

  const [rawTasks, rawResources] = await Promise.all([
    Task.find(taskFilter)
      .select('title estimatedHours requiredSkills startDate endDate project status dependencies assignee recurringTaskId')
      .lean(),
    Resource.find(resourceFilter)
      .populate('user', 'name email isActive')
      .select('user position department skills maxCapacity fte hourlyRate availability unavailablePeriods currentWorkload'),
  ]);

  const tasks = keepRecurringAssignees
    ? rawTasks
    : rawTasks.map((t) => (t.recurringTaskId ? { ...t, _unlockRecurring: true } : t));

  // Loại bỏ nhân sự có tài khoản User đã bị vô hiệu hóa (User.isActive === false)
  const resources = rawResources.filter((r) => !r.user || r.user.isActive !== false);

  // Giờ công mà mỗi nhân sự ĐÃ cam kết ở những việc **không thuộc lần chạy này**
  // — điển hình là việc của dự án khác mà họ cũng đang tham gia.
  //
  // Thiếu con số này thì mỗi lần tối ưu đều xuất phát từ giả định cả đội đang rảnh,
  // nên hai dự án chạy song song có thể cùng giao việc cho một người và cả hai lần
  // đều báo hợp lệ. Việc nằm trong chính lần chạy này bị loại ra (`$nin`) vì thuật
  // toán sắp phân công lại chúng — tính vào sẽ thành đếm hai lần.
  const optimizedIds = tasks.map((t) => t._id);
  const memberUserIds = resources.map((r) => r.user?._id).filter(Boolean);
  const committedByUser = new Map();
    if ( memberUserIds.length > 0) {
    const committedTasks = await Task.find({
      assignee: { $in: memberUserIds },
      status: { $in: ['todo', 'in_progress', 'review'] },
      parentTask: { $in: [null, undefined] },
      _id: { $nin: optimizedIds },
    }).select('assignee estimatedHours startDate endDate project');

    committedTasks.forEach((t) => {
      const key = String(t.assignee);
      if (!committedByUser.has(key)) committedByUser.set(key, []);
      committedByUser.get(key).push({
        startDate: t.startDate,
        endDate: t.endDate,
        estimatedHours: t.estimatedHours || 0,
        // Cho chỉ số chuyển ngữ cảnh (S3): người đang ôm dự án khác cũng là một ngữ cảnh.
        project: t.project,
      });
    });
  }

  // Flatten resource data for algorithm
  const flatResources = resources.map((r) => {
    const capacity = (r.maxCapacity ?? 40) * (r.fte ?? 1);
    // Nếu nhân sự bị đánh dấu 'unavailable' chỉ vì tải hiện tại vượt định mức (currentWorkload > 0),
    // thì khi chạy tối ưu lại (các việc cần tối ưu đã tách khỏi committedTasks), họ vẫn được tham gia
    // phân bổ theo phần công suất còn trống sau khi trừ committedTasks và lịch nghỉ phép.
    const effectiveAvailability =
      r.availability === 'unavailable' && (r.currentWorkload || 0) > 0 && capacity > 0
        ? 'available'
        : (r.availability || 'available');

    return {
      _id: r._id,
      userId: r.user?._id,
      userName: r.user?.name || r.position,
      position: r.position,
      department: r.department,
      // Kỹ năng mới do nhân viên tự khai chưa có quản lý duyệt không đi vào bộ tối ưu.
      skills: (r.skills || []).filter((skill) => skill.evaluationStatus === 'approved' || skill.managerLevel),
      maxCapacity: r.maxCapacity ?? 40,
      fte: r.fte ?? 1,
      hourlyRate: r.hourlyRate || 0,
      availability: effectiveAvailability,
      unavailablePeriods: r.unavailablePeriods || [],
      currentWorkload: r.currentWorkload || 0,
      committedTasks: committedByUser.get(String(r.user?._id)) || [],
    };
  });

  return { tasks, resources: flatResources };
};

/**
 * @desc    Chạy Genetic Algorithm optimization
 * @route   POST /api/optimization/run/genetic
 * @access  Private
 */
const runGeneticAlgorithm = async (req, res, next) => {
  try {
    const {
      projectId,
      populationSize,
      maxGenerations,
      crossoverRate,
      mutationRate,
      workloadWeight,
      skillWeight,
      costWeight,
      overallocationWeight,
    } = req.body;
    const keepRecurringAssignees = req.body.keepRecurringAssignees !== false;
    if (denyProject(req, res, projectId)) return;

    const { tasks, resources } = await loadOptimizationData(projectId, req.user, { keepRecurringAssignees });

    if (!tasks.length) {
      return res.status(400).json({ success: false, message: 'Không có công việc cần tối ưu hóa (tasks phải ở trạng thái todo/in_progress/review)' });
    }
    if (!resources.length) {
      return res.status(400).json({ success: false, message: 'Không có nhân sự nào trong hệ thống' });
    }

    // Create result record
    const resultRecord = await OptimizationResult.create({
      algorithm: 'genetic',
      status: 'running',
      parameters: {
        populationSize: populationSize || 100,
        maxGenerations: maxGenerations || 500,
        crossoverRate: crossoverRate || 0.8,
        mutationRate: mutationRate || 0.1,
        weights: {
          workloadBalance: workloadWeight ?? 0.30,
          skillMatch: skillWeight ?? 0.35,
          cost: costWeight ?? 0.15,
          overallocation: overallocationWeight ?? 0.20,
        },
      },
      projectFilter: projectId || undefined,
      taskCount: tasks.length,
      resourceCount: resources.length,
      runBy: req.user._id,
      companyName: companyOf(req.user),
    });

    // Run GA
    const ga = new GeneticAlgorithm({
      populationSize, maxGenerations, crossoverRate, mutationRate,
      workloadWeight, skillWeight, costWeight, overallocationWeight,
    });

    const result = await ga.optimize(tasks, resources);

    // Update record
    resultRecord.status = result.success ? 'completed' : 'failed';
    resultRecord.fitness = result.fitness || 0;
    resultRecord.assignments = result.assignments || [];
    resultRecord.metrics = result.metrics || {};
    resultRecord.convergenceHistory = result.convergenceHistory || [];
    resultRecord.executionTime = result.executionTime || 0;
    resultRecord.generations = result.generations || 0;
    resultRecord.errorMessage = result.message || undefined;
    await resultRecord.save();

    res.json({
      success: true,
      data: {
        result: resultRecord,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Chạy CSP Solver
 * @route   POST /api/optimization/run/csp
 * @access  Private
 */
const runCSPSolver = async (req, res, next) => {
  try {
    const { projectId, maxIterations, timeout, minSkillMatchThreshold } = req.body;
    const keepRecurringAssignees = req.body.keepRecurringAssignees !== false;
    if (denyProject(req, res, projectId)) return;

    const { tasks, resources } = await loadOptimizationData(projectId, req.user, { keepRecurringAssignees });

    if (!tasks.length) {
      return res.status(400).json({ success: false, message: 'Không có công việc cần tối ưu hóa' });
    }
    if (!resources.length) {
      return res.status(400).json({ success: false, message: 'Không có nhân sự nào' });
    }

    const resultRecord = await OptimizationResult.create({
      algorithm: 'csp',
      status: 'running',
      taskCount: tasks.length,
      resourceCount: resources.length,
      runBy: req.user._id,
      companyName: companyOf(req.user),
      projectFilter: projectId || undefined,
    });

    const solver = new CSPSolver({ maxIterations, timeout, minSkillMatchThreshold });
    const result = await solver.solve(tasks, resources);

    resultRecord.status = result.success ? 'completed' : 'failed';
    resultRecord.assignments = result.assignments || [];
    resultRecord.constraintReport = result.constraintReport || undefined;
    // Chấm điểm bằng cùng thang đo với GA để hai thuật toán so sánh được trong lịch sử
    resultRecord.fitness = result.fitness || 0;
    resultRecord.metrics = result.metrics || {};
    resultRecord.executionTime = result.solveTime || 0;
    resultRecord.iterations = result.iterations || 0;
    resultRecord.errorMessage = result.message || undefined;
    resultRecord.diagnostics = result.diagnostics || [];
    await resultRecord.save();

    res.json({
      success: true,
      data: { result: resultRecord },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Chạy Hybrid (CSP → GA)
 * @route   POST /api/optimization/run/hybrid
 * @access  Private
 */
const runHybrid = async (req, res, next) => {
  try {
    const { projectId, keepRecurringAssignees: rawKeepRecurring, ...gaParams } = req.body;
    const keepRecurringAssignees = rawKeepRecurring !== false;
    if (denyProject(req, res, projectId)) return;
    const { tasks, resources } = await loadOptimizationData(projectId, req.user, { keepRecurringAssignees });

    if (!tasks.length || !resources.length) {
      return res.status(400).json({ success: false, message: 'Không đủ dữ liệu' });
    }

    const resultRecord = await OptimizationResult.create({
      algorithm: 'hybrid',
      status: 'running',
      taskCount: tasks.length,
      resourceCount: resources.length,
      runBy: req.user._id,
      companyName: companyOf(req.user),
      projectFilter: projectId || undefined,
    });

    const startTime = Date.now();

    // Pha 1: CSP lọc miền giá trị (H2 skill, H3 availability, capacity) và kiểm tra
    // tính khả thi. `buildFeasibleDomains` chạy độc lập với backtracking nên miền
    // vẫn dùng được ngay cả khi CSP không tìm ra lời giải đầy đủ.
    const csp = new CSPSolver();
    const cspResult = await csp.solve(tasks, resources);
    const domains = csp.buildFeasibleDomains(tasks, resources);

    // Pha 2: GA tối ưu hóa TRÊN MIỀN ĐÃ THU HẸP — đây là chỗ khiến Hybrid khác với
    // việc chạy hai thuật toán rời rạc.
    const ga = new GeneticAlgorithm(gaParams);
    const gaResult = await ga.optimize(tasks, resources, { domains });

    const totalTime = Date.now() - startTime;

    resultRecord.status = gaResult.success ? 'completed' : 'failed';
    resultRecord.fitness = gaResult.fitness || 0;
    resultRecord.assignments = gaResult.assignments || [];
    resultRecord.metrics = gaResult.metrics || {};
    resultRecord.convergenceHistory = gaResult.convergenceHistory || [];
    resultRecord.executionTime = totalTime;
    resultRecord.generations = gaResult.generations || 0;
    resultRecord.constraintReport = cspResult.constraintReport || undefined;
    resultRecord.domainReduction = gaResult.domainReduction || undefined;
    resultRecord.errorMessage = gaResult.message || undefined;
    // Pha CSP mới biết rõ vì sao bí; GA chạy sau chỉ trả về điểm số. Giữ lại phần
    // giải thích của CSP để người dùng còn biết đường xử lý.
    resultRecord.diagnostics = cspResult.diagnostics || [];
    await resultRecord.save();

    res.json({
      success: true,
      data: {
        result: resultRecord,
        cspFeasible: cspResult.feasible,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy lịch sử optimization
 * @route   GET /api/optimization/history
 * @access  Private
 */
const getHistory = async (req, res, next) => {
  try {
    // Phân lập công ty trước, rồi mới tới phạm vi cá nhân.
    //
    // Trước đây nhánh `admin` bỏ hẳn bộ lọc — mà admin công ty nào cũng là admin,
    // nên admin công ty B nhìn thấy mọi lượt chạy của mọi công ty: chạy trên dự
    // án nào, ai chạy, kết quả ra sao.
    //
    // `$in` với null/undefined để bản ghi tạo trước khi có trường `companyName`
    // vẫn thuộc về công ty mặc định thay vì biến mất khỏi lịch sử của họ.
    const userCompany = companyOf(req.user);
    const filter = {
      companyName:
        userCompany === 'Công ty Công nghệ RAO'
          ? { $in: [userCompany, null, undefined] }
          : userCompany,
    };
    if (req.optimizeScope && !req.optimizeScope.all) {
      filter.projectFilter = { $in: [...req.optimizeScope.projectIds] };
    } else if (req.user && req.user.role !== 'admin') {
      filter.runBy = req.user._id;
    }
    if (req.query.algorithm) filter.algorithm = req.query.algorithm;
    if (req.query.status) filter.status = req.query.status;

    const results = await OptimizationResult.find(filter)
      .populate('runBy', 'name email')
      .populate('projectFilter', 'name code')
      .sort('-createdAt')
      .limit(50)
      .select('-assignments -convergenceHistory -metrics.resourceUtilization');

    res.json({
      success: true,
      count: results.length,
      data: { results },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Các chỉ số đặt cạnh nhau khi so sánh nhiều phương án.
 *
 * `higherIsBetter: null` nghĩa là chỉ số chỉ để tham khảo, không có bên thắng — tỉ lệ
 * sử dụng nhân sự 40% là để phí người, 100% là vắt kiệt, không con số nào "tốt hơn"
 * con số kia nếu chỉ nhìn một mình nó.
 *
 * `workloadVariance` giữ nguyên tên field vì dữ liệu cũ đã lưu như vậy, nhưng giá trị
 * thực tế là ĐỘ LỆCH CHUẨN (scoring.js lấy căn bậc hai của phương sai) — client gọi
 * đúng tên đó khi hiển thị.
 *
 * Không có `label` và `unit` ở đây: cả hai là câu chữ, mà client có hai ngôn ngữ.
 * `key` đủ để client tra nhãn; `digits` và `higherIsBetter` mới là phần thuộc về
 * server vì chúng nói cách đọc con số, không phụ thuộc tiếng nào.
 */
const COMPARISON_METRICS = [
  { key: 'fitness', digits: 4, higherIsBetter: true, pick: (r) => r.fitness },
  { key: 'assignedCount', digits: 0, higherIsBetter: true, pick: (r) => (r.assignments || []).length },
  { key: 'averageSkillMatch', digits: 0, higherIsBetter: true, pick: (r) => r.metrics?.averageSkillMatch },
  { key: 'workloadVariance', digits: 2, higherIsBetter: false, pick: (r) => r.metrics?.workloadVariance },
  { key: 'overallocatedResources', digits: 0, higherIsBetter: false, pick: (r) => r.metrics?.overallocatedResources },
  { key: 'contextSwitches', digits: 0, higherIsBetter: false, pick: (r) => r.metrics?.contextSwitches },
  { key: 'convergenceGeneration', digits: 0, higherIsBetter: false, pick: (r) => r.metrics?.convergenceGeneration },
  { key: 'totalCost', digits: 0, higherIsBetter: false, pick: (r) => r.metrics?.totalCost },
  { key: 'averageUtilization', digits: 0, higherIsBetter: null, pick: (r) => r.metrics?.averageUtilization },
  { key: 'violatedConstraints', digits: 0, higherIsBetter: false, pick: (r) => r.constraintReport?.violated },
  { key: 'executionTime', digits: 0, higherIsBetter: false, pick: (r) => r.executionTime },
];

/**
 * Chọn phương án tốt nhất cho một chỉ số.
 * Trả về null khi không có bên thắng rõ ràng: chỉ số vô hướng (higherIsBetter null),
 * dưới hai phương án có số liệu, hoặc nhiều phương án cùng đạt giá trị tốt nhất.
 * Thà không tô đậm ai còn hơn trao giải cho phương án đứng trước trong danh sách.
 */
const bestIndexOf = (values, higherIsBetter) => {
  if (higherIsBetter === null) return null;

  const present = values
    .map((value, index) => ({ value, index }))
    .filter((entry) => typeof entry.value === 'number' && Number.isFinite(entry.value));
  if (present.length < 2) return null;

  const bestValue = present.reduce(
    (best, entry) => (higherIsBetter ? Math.max(best, entry.value) : Math.min(best, entry.value)),
    present[0].value
  );

  const winners = present.filter((entry) => entry.value === bestValue);
  return winners.length === 1 ? winners[0].index : null;
};

/**
 * Ghép phân công của các phương án theo từng công việc.
 * Một công việc chỉ được tính là "đồng thuận" khi MỌI phương án đều phân công nó và
 * đều chọn cùng một nhân sự; công việc mà có phương án bỏ trống thì không so được,
 * nên bị loại khỏi mẫu số của tỉ lệ đồng thuận thay vì bị tính là bất đồng.
 */
const buildAssignmentDiff = (results) => {
  const rows = new Map();

  results.forEach((result, index) => {
    (result.assignments || []).forEach((assignment) => {
      if (!assignment.task) return;
      const key = String(assignment.task);

      if (!rows.has(key)) {
        rows.set(key, {
          task: key,
          taskTitle: assignment.taskTitle || 'Công việc đã bị xóa',
          cells: results.map(() => null),
        });
      }

      rows.get(key).cells[index] = {
        resource: assignment.resource ? String(assignment.resource) : null,
        resourceName: assignment.resourceName || null,
        skillMatch: typeof assignment.skillMatch === 'number' ? assignment.skillMatch : null,
      };
    });
  });

  let comparable = 0;
  let agreed = 0;

  const list = [...rows.values()].map((row) => {
    const covered = row.cells.every((cell) => cell && cell.resource);
    const sameResource = covered && row.cells.every((cell) => cell.resource === row.cells[0].resource);

    if (covered) {
      comparable++;
      if (sameResource) agreed++;
    }

    return { ...row, comparable: covered, agreed: sameResource };
  });

  // Chỗ các phương án khác nhau mới là chỗ đáng đọc, nên đẩy lên đầu.
  list.sort(
    (a, b) => Number(a.agreed) - Number(b.agreed) || a.taskTitle.localeCompare(b.taskTitle, 'vi')
  );

  return {
    total: list.length,
    comparable,
    agreed,
    agreementRate: comparable ? Math.round((agreed / comparable) * 100) : null,
    rows: list,
  };
};

/**
 * Cảnh báo khi các phương án không thực sự đặt cạnh nhau được.
 * So một lần chạy trên 20 công việc với một lần chạy trên 8 công việc rồi kết luận
 * thuật toán nào hơn là kết luận sai; người đọc cần biết điều đó trước khi nhìn số.
 *
 * Trả về mã kèm tham số chứ không phải câu đã viết sẵn — client dựng câu theo ngôn
 * ngữ đang chọn.
 */
const comparisonWarnings = (results) => {
  const warnings = [];

  const scopes = new Set(results.map((r) => String(r.projectFilter?._id || r.projectFilter || '*')));
  if (scopes.size > 1) {
    warnings.push({ code: 'mixedScope' });
  }

  const taskCounts = [...new Set(results.map((r) => r.taskCount))];
  if (taskCounts.length > 1) {
    warnings.push({ code: 'mixedTaskCount', counts: taskCounts });
  }

  const unfinished = results.filter((r) => r.status !== 'completed');
  if (unfinished.length) {
    warnings.push({ code: 'unfinished', count: unfinished.length });
  }

  return warnings;
};

/**
 * @desc    So sánh song song 2-4 phương án tối ưu hóa
 * @route   GET /api/optimization/compare?ids=id1,id2,id3
 * @access  Private
 */
const compareResults = async (req, res, next) => {
  try {
    const ids = [
      ...new Set(
        String(req.query.ids || '')
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean)
      ),
    ];

    if (ids.length < 2) {
      return res.status(400).json({ success: false, message: 'Cần ít nhất 2 phương án khác nhau để so sánh' });
    }
    if (ids.length > 4) {
      return res.status(400).json({ success: false, message: 'Chỉ so sánh được tối đa 4 phương án cùng lúc' });
    }
    if (ids.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ success: false, message: 'ID kết quả không hợp lệ' });
    }

    const found = await OptimizationResult.find({ _id: { $in: ids } })
      .populate('runBy', 'name email')
      .populate('projectFilter', 'name code')
      .lean();

    if (found.length !== ids.length) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy một hoặc nhiều phương án cần so sánh' });
    }

    // Endpoint này nhận id tùy ý nên cũng là một đường đọc dữ liệu công ty khác,
    // không kém gì `GET /:id` — chỉ khác là đọc được tới bốn bản ghi một lượt.
    if (found.some((r) => !resultBelongsTo(r, req.user))) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền so sánh kết quả tối ưu của công ty khác',
      });
    }
    const outOfScope = found.find((r) => resultScopeError(req.optimizeScope, r));
    if (outOfScope && denyResult(req, res, outOfScope)) return;

    // Giữ đúng thứ tự người dùng chọn — Mongo trả về theo thứ tự lưu trữ, và các cột
    // trong bảng so sánh phải khớp với thứ tự đó thì người đọc mới lần được.
    const byId = new Map(found.map((r) => [String(r._id), r]));
    const results = ids.map((id) => byId.get(id));

    const summaries = results.map((r) => ({
      _id: r._id,
      algorithm: r.algorithm,
      status: r.status,
      createdAt: r.createdAt,
      fitness: r.fitness,
      taskCount: r.taskCount,
      resourceCount: r.resourceCount,
      assignedCount: (r.assignments || []).length,
      executionTime: r.executionTime,
      generations: r.generations,
      iterations: r.iterations,
      isApplied: r.isApplied,
      projectFilter: r.projectFilter || null,
      runBy: r.runBy || null,
      // Bỏ resourceUtilization và constraintReport.details: bảng so sánh không dùng tới,
      // mà 4 phương án kèm đủ hai mảng đó là một payload rất nặng.
      metrics: {
        workloadVariance: r.metrics?.workloadVariance ?? null,
        averageSkillMatch: r.metrics?.averageSkillMatch ?? null,
        totalCost: r.metrics?.totalCost ?? null,
        overallocatedResources: r.metrics?.overallocatedResources ?? null,
        averageUtilization: r.metrics?.averageUtilization ?? null,
        contextSwitches: r.metrics?.contextSwitches ?? null,
        convergenceGeneration: r.metrics?.convergenceGeneration ?? null,
      },
      // GA không kiểm tra ràng buộc, nhưng Mongoose vẫn dựng sẵn nested path rỗng cho
      // nó. Chỉ coi là có báo cáo khi thực sự có con số, để cột GA hiển thị "—" thay
      // vì "0 vi phạm" — hai điều đó khác hẳn nhau.
      constraintReport:
        typeof r.constraintReport?.violated === 'number'
          ? {
            satisfied: r.constraintReport.satisfied ?? null,
            violated: r.constraintReport.violated,
          }
          : null,
      domainReduction:
        r.domainReduction && typeof r.domainReduction.totalPairs === 'number' ? r.domainReduction : null,
    }));

    const metrics = COMPARISON_METRICS.map(({ pick, ...meta }) => {
      const values = results.map((r) => {
        const value = pick(r);
        return typeof value === 'number' && Number.isFinite(value) ? value : null;
      });

      return { ...meta, values, bestIndex: bestIndexOf(values, meta.higherIsBetter) };
    });

    res.json({
      success: true,
      data: {
        comparison: {
          results: summaries,
          metrics,
          assignments: buildAssignmentDiff(results),
          warnings: comparisonWarnings(results),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy chi tiết kết quả optimization
 * @route   GET /api/optimization/:id
 * @access  Private
 */
const getResultById = async (req, res, next) => {
  try {
    const result = await OptimizationResult.findById(req.params.id)
      .populate('runBy', 'name email')
      .populate('projectFilter', 'name code');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy kết quả' });
    }

    if (!resultBelongsTo(result, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền xem kết quả tối ưu của công ty khác',
      });
    }
    if (denyResult(req, res, result)) return;

    res.json({
      success: true,
      data: { result },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Áp dụng kết quả tối ưu hóa (assign tasks)
 * @route   POST /api/optimization/:id/apply
 * @access  Private (Admin, PM)
 */
const getResultPreview = async (req, res, next) => {
  try {
    const result = await OptimizationResult.findById(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'Không tìm thấy kết quả' });
    if (!resultBelongsTo(result, req.user)) return res.status(403).json({ success: false, message: 'Không có quyền xem kết quả tối ưu của công ty khác' });
    if (denyResult(req, res, result)) return;
    res.json({ success: true, data: await loadOptimizationPreview(result) });
  } catch (error) { next(error); }
};

const applyResult = async (req, res, next) => {
  try {
    const result = await OptimizationResult.findById(req.params.id);

    if (!result) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy kết quả' });
    }

    // Kiểm công ty TRƯỚC mọi kiểm tra trạng thái: áp một phương án là ghi đè
    // phân công thật của cả một công ty. Đo thật cho thấy công ty B làm được
    // điều đó với dữ liệu của công ty A.
    if (!resultBelongsTo(result, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền áp dụng kết quả tối ưu của công ty khác',
      });
    }
    if (denyResult(req, res, result)) return;

    if (result.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Chỉ có thể áp dụng kết quả đã hoàn thành' });
    }

    if (result.isApplied) {
      return res.status(400).json({ success: false, message: 'Kết quả này đã được áp dụng trước đó' });
    }

    const preview = await loadOptimizationPreview(result);
    if (preview.blockedCount || !preview.assignments.length) {
      return res.status(409).json({ success: false, message: 'Công việc hoặc nhân sự không còn phù hợp. Vui lòng chạy lại tối ưu hóa.' });
    }
    // Cùng điều kiện với `canApply` của bản xem trước, mà giao diện web đã dựa vào để khóa
    // nút. Thiếu ở đây thì gọi thẳng API (mobile không qua bản xem trước) áp dụng được một
    // phương án trùng với phân công hiện tại: vết hoàn tác chỉ ghi việc bị đổi nên rỗng, hoàn
    // tác bị từ chối, và kết quả kẹt mãi ở trạng thái "Đã áp dụng".
    if (!preview.changedCount) {
      return res.status(409).json({ success: false, message: 'Phương án trùng với phân công hiện tại, không có gì để áp dụng.' });
    }
    if (req.body?.previewToken && req.body.previewToken !== preview.previewToken) {
      return res.status(409).json({ success: false, message: 'Dữ liệu đã thay đổi từ lúc xem trước. Hãy xem lại tác động mới trước khi áp dụng.' });
    }

    // Lấy thông tin các task hiện tại để lưu snapshot phân công trước khi áp dụng
    const taskIds = result.assignments.map((a) => a.task).filter(Boolean);
    const existingTasks = await Task.find({ _id: { $in: taskIds } }).select('_id assignee title');
    const existingMap = new Map(existingTasks.map((t) => [t._id.toString(), t.assignee]));

    const previousAssignments = [];
    const affectedUserIds = new Set();
    existingTasks.forEach((t) => {
      if (t.assignee) affectedUserIds.add(t.assignee.toString());
    });

    // Apply assignments: Update task assignees
    let appliedCount = 0;
    const tasksByAssignee = new Map();

    for (const assignment of result.assignments) {
      if (assignment.task && assignment.resource) {
        // Find the resource to get its user ID
        const resource = await Resource.findById(assignment.resource);
        if (resource) {
          const oldAssignee = existingMap.get(assignment.task.toString()) || null;
          if (oldAssignee?.toString() === resource.user?.toString()) continue;
          previousAssignments.push({
            task: assignment.task,
            previousAssignee: oldAssignee,
          });

          const task = await Task.findByIdAndUpdate(
            assignment.task,
            { assignee: resource.user },
            { new: true }
          ).select('title project');
          appliedCount++;

          if (resource.user) {
            affectedUserIds.add(resource.user.toString());
            const key = resource.user.toString();
            if (!tasksByAssignee.has(key)) tasksByAssignee.set(key, []);
            tasksByAssignee.get(key).push(task?.title || assignment.taskTitle);

            // Tự động thêm nhân sự được phân công vào danh sách thành viên dự án nếu chưa có
            if (task?.project) {
              await Project.updateOne(
                { _id: task.project, 'members.user': { $ne: resource.user } },
                { $push: { members: { user: resource.user, role: 'developer', allocation: 100 } } }
              );
            }
          }
        }
      }
    }

    result.isApplied = true;
    result.isRolledBack = false;
    result.appliedAt = new Date();
    result.appliedBy = req.user._id;
    result.previousAssignments = previousAssignments;
    await result.save();

    // Tự động đồng bộ tải công việc cho toàn bộ nhân sự bị ảnh hưởng
    if (affectedUserIds.size > 0) {
      await syncResourceWorkload(Array.from(affectedUserIds));
    }

    // Báo cho từng người vừa được giao việc
    for (const [userId, titles] of tasksByAssignee) {
      if (userId === req.user._id.toString()) continue;

      const message =
        titles.length === 1
          ? `Bạn được giao công việc "${titles[0]}" theo phương án tối ưu hóa vừa áp dụng.`
          : `Bạn được giao ${titles.length} công việc theo phương án tối ưu hóa vừa áp dụng: ${titles
            .slice(0, 3)
            .map((t) => `"${t}"`)
            .join(', ')}${titles.length > 3 ? `, và ${titles.length - 3} việc nữa` : ''}.`;

      sendNotification({
        recipient: userId,
        actor: req.user._id,
        type: 'task_assigned',
        title: 'Phân công từ kết quả tối ưu hóa',
        message,
        entityType: 'optimization',
        entityId: result._id,
        link: '/tasks',
      });
    }

    logActivity({
      req,
      action: 'APPLY_OPTIMIZATION',
      entityType: 'optimization',
      entityId: result._id,
      entityTitle: `${result.algorithm.toUpperCase()} Optimization`,
      description: `Áp dụng phương án phân bổ ${result.algorithm.toUpperCase()} cho ${appliedCount} công việc`,
      details: { algorithm: result.algorithm, fitness: result.fitness, appliedCount },
    });

    res.json({
      success: true,
      data: { result, appliedCount },
      message: `Đã áp dụng kết quả tối ưu hóa thành công cho ${appliedCount} công việc`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Hoàn tác kết quả tối ưu hóa (khôi phục phân công cũ)
 * @route   POST /api/optimization/:id/rollback
 * @access  Private (Admin, PM)
 */
const rollbackResult = async (req, res, next) => {
  try {
    const result = await OptimizationResult.findById(req.params.id);

    if (!result) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy kết quả tối ưu hóa' });
    }

    if (!resultBelongsTo(result, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền hoàn tác kết quả tối ưu của công ty khác',
      });
    }
    if (denyResult(req, res, result)) return;

    if (!result.isApplied) {
      return res.status(400).json({ success: false, message: 'Chỉ có thể hoàn tác phương án đã được áp dụng' });
    }

    if (result.isRolledBack) {
      return res.status(400).json({ success: false, message: 'Phương án này đã được hoàn tác trước đó' });
    }

    if (!result.previousAssignments || result.previousAssignments.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Không tìm thấy thông tin phân công ban đầu để hoàn tác',
      });
    }

    const affectedUserIds = new Set();
    let rolledBackCount = 0;

    for (const item of result.previousAssignments) {
      if (item.task) {
        const currentTask = await Task.findById(item.task).select('assignee status');
        if (!currentTask || ['done', 'failed'].includes(currentTask.status)) {
          continue;
        }
        if (currentTask.assignee) {
          affectedUserIds.add(currentTask.assignee.toString());
        }
        if (item.previousAssignee) {
          affectedUserIds.add(item.previousAssignee.toString());
        }

        await Task.findByIdAndUpdate(item.task, {
          assignee: item.previousAssignee || null,
        });
        rolledBackCount++;
      }
    }

    result.isApplied = false;
    result.isRolledBack = true;
    result.rolledBackAt = new Date();
    result.rolledBackBy = req.user._id;
    await result.save();

    // Đồng bộ lại khối lượng công việc cho toàn bộ nhân sự bị ảnh hưởng
    if (affectedUserIds.size > 0) {
      await syncResourceWorkload(Array.from(affectedUserIds));
    }

    logActivity({
      req,
      action: 'ROLLBACK_OPTIMIZATION',
      entityType: 'optimization',
      entityId: result._id,
      entityTitle: `${result.algorithm.toUpperCase()} Optimization`,
      description: `Hoàn tác phương án phân bổ ${result.algorithm.toUpperCase()} cho ${rolledBackCount} công việc`,
      details: { algorithm: result.algorithm, rolledBackCount },
    });

    res.json({
      success: true,
      data: { result, rolledBackCount },
      message: `Đã hoàn tác phân bổ thành công cho ${rolledBackCount} công việc`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Chạy thực nghiệm đánh giá đa thuật toán (Benchmark Studio)
 * @route   POST /api/optimization/benchmark
 * @access  Private
 */
const runBenchmark = async (req, res, next) => {
  try {
    const { datasetType = 'medium', customConfig, useDatabaseData = false, projectId } = req.body;

    let tasks = [];
    let resources = [];
    let datasetLabel = '';

    if (useDatabaseData) {
      if (denyProject(req, res, projectId)) return;
      const liveData = await loadOptimizationData(projectId, req.user);
      tasks = liveData.tasks;
      resources = liveData.resources;
      datasetLabel = `Dữ liệu Thực tế Hệ thống (${tasks.length} tasks, ${resources.length} nhân sự)`;

      if (!tasks.length || !resources.length) {
        return res.status(400).json({
          success: false,
          message: 'Hệ thống chưa có đủ công việc hoặc nhân sự thực tế để chạy benchmark',
        });
      }
    } else {
      const generated = generateBenchmarkDataset(
        datasetType === 'custom' ? customConfig : datasetType
      );
      tasks = generated.tasks;
      resources = generated.resources;
      datasetLabel = generated.label;
    }

    const benchmarkReport = await runComparativeBenchmark(tasks, resources, {
      populationSize: req.body.populationSize,
      maxGenerations: req.body.maxGenerations,
    });

    logActivity({
      req,
      action: 'RUN_OPTIMIZATION',
      entityType: 'optimization',
      entityTitle: 'Algorithm Benchmark Studio',
      description: `Chạy thực nghiệm đánh giá đối chứng thuật toán trên tập ${datasetLabel}`,
      details: { datasetLabel, taskCount: tasks.length, resourceCount: resources.length },
    });

    res.json({
      success: true,
      data: {
        datasetLabel,
        ...benchmarkReport,
      },
      message: 'Đã hoàn thành thực nghiệm đánh giá đa thuật toán!',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy dữ liệu kiểm tra độ sẵn sàng trước khi chạy tối ưu hóa (Pre-flight Readiness)
 * @route   GET /api/optimization/readiness
 * @access  Private
 */
const getOptimizationReadiness = async (req, res, next) => {
  try {
    const { projectId } = req.query;
    if (denyProject(req, res, projectId)) return;
    const { tasks, resources } = await loadOptimizationData(projectId, req.user);

    const unassignedTasks = tasks.filter((t) => !t.assignee).length;
    let recurringLockedTasks = 0;
    let recurringCoverTasks = 0;
    tasks.forEach((t) => {
      if (!t.recurringTaskId || !t.assignee || t.status === 'review') return;
      const lockedIdx = lockedAssigneeIndex(t, resources, { keepRecurringAssignees: true });
      if (lockedIdx >= 0) {
        recurringLockedTasks++;
      } else {
        const assigneeId = String(t.assignee?._id || t.assignee);
        const ownerRes = resources.find((r) => String(r.userId || r.user?._id || r.user || r._id) === assigneeId);
        if (ownerRes && !isResourceAvailableForTask(ownerRes, t)) {
          recurringCoverTasks++;
        }
      }
    });
    const totalEstimatedHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);
    const totalCapacityHours = resources.reduce((sum, r) => sum + (r.maxCapacity ?? 40) * (r.fte ?? 1), 0);
    const uniqueSkillsRequired = new Set();
    tasks.forEach((t) => {
      (t.requiredSkills || []).forEach((s) => {
        if (s && s.name) uniqueSkillsRequired.add(s.name.toLowerCase());
        else if (typeof s === 'string') uniqueSkillsRequired.add(s.toLowerCase());
      });
    });

    const issues = [];
    if (tasks.length === 0) issues.push('Chưa có công việc nào ở trạng thái chờ thực hiện (todo/in_progress/review).');
    if (resources.length === 0) issues.push('Chưa có nhân sự nào được cấu hình khả dụng trong hệ thống.');

    res.json({
      success: true,
      data: {
        totalTasks: tasks.length,
        unassignedTasks,
        recurringLockedTasks,
        recurringCoverTasks,
        totalEstimatedHours,
        totalResources: resources.length,
        totalCapacityHours,
        skillsCount: uniqueSkillsRequired.size,
        ready: tasks.length > 0 && resources.length > 0,
        issues,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  runGeneticAlgorithm,
  runCSPSolver,
  runHybrid,
  getHistory,
  compareResults,
  getResultById,
  getResultPreview,
  applyResult,
  rollbackResult,
  runBenchmark,
  getOptimizationReadiness,
};
