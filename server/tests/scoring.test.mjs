/**
 * Kiểm thử đơn vị cho `src/algorithms/scoring.js` — thang điểm dùng chung của GA và CSP.
 *
 * Trọng tâm là `computeSkillMatch`: công thức này quyết định 35% fitness (trọng số
 * mặc định), và là chỗ duy nhất `weight` của từng kỹ năng yêu cầu có tác dụng.
 * Không cần server hay database.
 */

import { createRequire } from 'module';
import { ok, section as S, summary } from './helpers.mjs';

const require = createRequire(import.meta.url);
const {
  DEFAULT_WEIGHTS,
  computeSkillMatch,
  buildSkillMatrix,
  computeMaxCost,
  capacityOf,
  effortOf,
  computePeakLoads,
  prepareFitnessContext,
  computeFitness,
  computeMetrics,
} = require('../src/algorithms/scoring');

/** Làm tròn để so sánh số thực cho gọn. */
const round = (n) => Math.round(n * 1000) / 1000;

const task = (requiredSkills) => ({ _id: 't', title: 'T', requiredSkills });
const dev = (skills) => ({ _id: 'r', skills });

// ══════════════════════════════════════════════
S('Điểm khớp kỹ năng — trường hợp cơ bản');
{
  ok(computeSkillMatch(task([]), dev([{ name: 'React', level: 4 }])) === 1,
    'Task không yêu cầu kỹ năng nào → khớp tuyệt đối');

  ok(computeSkillMatch(task([{ name: 'React', level: 3 }]), dev([{ name: 'React', level: 3 }])) === 1,
    'Đúng mức yêu cầu → 1');

  ok(computeSkillMatch(task([{ name: 'React', level: 3 }]), dev([{ name: 'React', level: 4 }])) === 1,
    'Vượt mức yêu cầu vẫn là 1, không thưởng thêm');

  ok(computeSkillMatch(task([{ name: 'React', level: 4 }]), dev([{ name: 'Vue', level: 4 }])) === 0,
    'Không có kỹ năng được yêu cầu → 0');

  ok(computeSkillMatch(task([{ name: 'React', level: 4 }]), dev([{ name: 'React', level: 2 }])) === 0.5,
    'Có một nửa mức yêu cầu → 0.5');

  ok(computeSkillMatch(task([{ name: 'react', level: 2 }]), dev([{ name: 'REACT', level: 2 }])) === 1,
    'So khớp tên không phân biệt hoa thường');

  ok(computeSkillMatch(task([{ name: 'React', level: 2 }]), dev([])) === 0,
    'Nhân sự chưa có kỹ năng nào → 0');
}

// ══════════════════════════════════════════════
S('Trọng số (weight) — thứ mà form Task cho phép đặt');
{
  const skills = dev([{ name: 'React', level: 4 }, { name: 'SQL', level: 1 }]);

  // Cùng dữ liệu nhân sự, chỉ đổi weight của kỹ năng yếu.
  const equal = computeSkillMatch(
    task([{ name: 'React', level: 4, weight: 1 }, { name: 'SQL', level: 4, weight: 1 }]),
    skills
  );
  const sqlMinor = computeSkillMatch(
    task([{ name: 'React', level: 4, weight: 1 }, { name: 'SQL', level: 4, weight: 0.2 }]),
    skills
  );

  ok(round(equal) === 0.625, 'Hai kỹ năng cùng trọng số: (4+1)/(4+4) = 0.625', `(${round(equal)})`);
  // (1×4 + 0.2×1) / (1×4 + 0.2×4) = 4.2 / 4.8
  ok(round(sqlMinor) === 0.875,
    'Hạ trọng số kỹ năng yếu xuống 0.2 → điểm tăng lên 0.875',
    `(${round(sqlMinor)})`);
  ok(sqlMinor > equal, 'Trọng số thực sự đổi kết quả, không phải trang trí');

  const zeroWeight = computeSkillMatch(
    task([{ name: 'React', level: 4, weight: 1 }, { name: 'SQL', level: 4, weight: 0 }]),
    skills
  );
  ok(zeroWeight === 1, 'Trọng số 0 loại hẳn kỹ năng đó khỏi công thức');

  const missing = computeSkillMatch(task([{ name: 'React', level: 4 }]), skills);
  ok(missing === 1, 'Thiếu weight thì mặc định là 1');
}

// ══════════════════════════════════════════════
S('Giới hạn thang điểm');
{
  // Cả hai thang nay đều là 1-4, nên không tạo mới được yêu cầu Lv.5. Nhưng bản ghi
  // cũ trong DB có thể còn, và hàm chấm điểm vẫn phải xử lý được thay vì vỡ —
  // dọn dứt điểm bằng `npm run migrate:skill-level`.
  const legacy = computeSkillMatch(
    task([{ name: 'React', level: 5 }]),
    dev([{ name: 'React', level: 4 }])
  );
  ok(legacy === 0.8,
    'Bản ghi cũ còn Lv.5 vẫn chấm được, nhân sự giỏi nhất đạt 0.8 — lý do phải migrate',
    `(${legacy})`);

  const topOfScale = computeSkillMatch(
    task([{ name: 'React', level: 4 }]),
    dev([{ name: 'React', level: 4 }])
  );
  ok(topOfScale === 1,
    'Trên thang mới, mức cao nhất của yêu cầu khớp tuyệt đối với nhân sự giỏi nhất',
    `(${topOfScale})`);

  const allZero = computeSkillMatch(
    task([{ name: 'React', level: 3, weight: 0 }]),
    dev([{ name: 'React', level: 3 }])
  );
  ok(allZero === 0, 'Tổng trọng số bằng 0 → trả 0, không chia cho 0');
}

// ══════════════════════════════════════════════
S('Capacity và effort');
{
  ok(capacityOf({ maxCapacity: 40, fte: 0.5 }) === 20, 'capacity = maxCapacity × FTE');
  ok(capacityOf({}) === 40, 'Thiếu dữ liệu → mặc định 40h, FTE 1');
  ok(effortOf({ estimatedHours: 12 }) === 12, 'effort lấy theo estimatedHours');
  ok(effortOf({}) === 1, 'Task không có estimatedHours tính là 1h để không bị bỏ qua khi cân tải');
}

S('Tải đem so với capacity phải là tải TUẦN');
{
  const dated = (id, from, to, hours) => ({
    _id: id,
    title: id,
    requiredSkills: [],
    estimatedHours: hours,
    startDate: new Date(`2026-03-${from}T00:00:00.000Z`),
    endDate: new Date(`2026-03-${to}T00:00:00.000Z`),
  });

  // Cùng 80 giờ, khác thời lượng: dồn một tuần so với trải bốn tuần.
  const crammed = [dated('A', '02', '06', 80)];
  const spread = [dated('A', '02', '27', 80)];
  const one = [{ _id: 'r', userName: 'R', skills: [], maxCapacity: 40, fte: 1 }];

  const peakCrammed = computePeakLoads([0], crammed, 1)[0];
  const peakSpread = computePeakLoads([0], spread, 1)[0];

  ok(peakCrammed > 40, 'Dồn một tuần thì vượt 40h/tuần', `${Math.round(peakCrammed)}h`);
  ok(peakSpread <= 40, 'Trải bốn tuần thì nằm trong capacity', `${Math.round(peakSpread)}h`);
  ok(
    round(peakCrammed) !== round(peakSpread),
    'Cùng tổng giờ nhưng tải tuần khác nhau — đúng điều mà cách cộng tổng cũ không phân biệt được'
  );

  // Và metrics phải đi theo cùng một đại lượng: workload/capacity = utilization.
  const skillMatrix = [[1]];
  const m = computeMetrics([0], spread, one, skillMatrix);
  const row = m.resourceUtilization[0];
  ok(row.isOverloaded === false, 'Việc trải dài không bị báo quá tải');
  ok(row.totalHours === 80, 'Tổng giờ cả kỳ vẫn giữ lại ở totalHours', `${row.totalHours}h`);
  ok(
    row.utilization === Math.round((row.workload / row.capacity) * 100),
    'workload/capacity đúng bằng utilization — ba con số cùng đơn vị'
  );
}

// ══════════════════════════════════════════════
S('Chuyển ngữ cảnh (S3) — contextSwitches');
{
  const ptask = (id, project) => ({ _id: id, title: id, estimatedHours: 8, project, requiredSkills: [] });
  const person = (id, committedTasks = []) => ({ _id: id, skills: [], maxCapacity: 40, fte: 1, committedTasks });
  const tasks = [ptask('a', 'P1'), ptask('b', 'P1'), ptask('c', 'P2'), ptask('d', { _id: 'P3' })];
  const people = [person('r0'), person('r1'), person('r2', [{ project: 'P9', estimatedHours: 4 }])];
  const skill = tasks.map(() => people.map(() => 1));

  // r0: P1 + P1 → 1 dự án, 0 lần chuyển. r1: P2 + P3 (dạng object) → 1. r2 rảnh nhưng có việc cam kết.
  const m = computeMetrics([0, 0, 1, 1], tasks, people, skill);
  ok(m.contextSwitches === 1, 'Đếm số dự án THỪA của mỗi người, nhận cả project dạng object', `=${m.contextSwitches}`);

  // Giao cho r2 một việc P2: cộng dự án P9 đang cam kết → 2 dự án, 1 lần chuyển.
  const withCommitted = computeMetrics([0, 0, 2, 1], tasks, people, skill);
  ok(withCommitted.contextSwitches === 1, 'Tính cả dự án của tải đã cam kết', `=${withCommitted.contextSwitches}`);

  const allOne = computeMetrics([0, 0, 0, 0], tasks, people, skill);
  ok(allOne.contextSwitches === 2, 'Một người ôm 3 dự án → 2 lần chuyển', `=${allOne.contextSwitches}`);

  const noProject = computeMetrics([0, 1], [ptask('x'), ptask('y')], people, [[1, 1, 1], [1, 1, 1]]);
  ok(noProject.contextSwitches === 0, 'Việc không gắn dự án thì không tính', `=${noProject.contextSwitches}`);
}

// ══════════════════════════════════════════════
S('prepareFitnessContext — tương đương tuyệt đối với computeFitness chuẩn');
{
  const dated = (id, from, to, hours, skills = []) => ({
    _id: id,
    title: id,
    requiredSkills: skills,
    estimatedHours: hours,
    startDate: from ? new Date(from) : null,
    endDate: to ? new Date(to) : null,
  });

  const tasks = [
    dated('t1', '2026-03-02T00:00:00.000Z', '2026-03-06T00:00:00.000Z', 24, [{ name: 'React', level: 3 }]),
    dated('t2', '2026-03-04T00:00:00.000Z', '2026-03-13T00:00:00.000Z', 32, [{ name: 'Node', level: 4 }]),
    dated('t3', null, null, 12, [{ name: 'React', level: 2 }]),
    dated('t4', '2026-03-09T00:00:00.000Z', '2026-03-13T00:00:00.000Z', 0, []),
  ];
  const resources = [
    {
      _id: 'r0',
      skills: [{ name: 'React', level: 4 }],
      maxCapacity: 40,
      fte: 1,
      hourlyRate: 25,
      availability: 'available',
      unavailablePeriods: [],
      committedTasks: [
        { startDate: new Date('2026-03-02T00:00:00.000Z'), endDate: new Date('2026-03-06T00:00:00.000Z'), estimatedHours: 10 },
      ],
    },
    {
      _id: 'r1',
      skills: [{ name: 'Node', level: 4 }, { name: 'React', level: 2 }],
      maxCapacity: 40,
      fte: 0.75,
      hourlyRate: 40,
      availability: 'available',
      unavailablePeriods: [
        { startDate: new Date('2026-03-09T00:00:00.000Z'), endDate: new Date('2026-03-11T00:00:00.000Z') },
      ],
      committedTasks: [{ estimatedHours: 6 }],
    },
  ];

  const skillMatrix = buildSkillMatrix(tasks, resources);
  const maxCost = computeMaxCost(tasks, resources);
  const ctx = prepareFitnessContext(tasks, resources);

  const candidates = [
    [0, 1, 0, 0],
    [0, 1, 1, 1], // r1 vi phạm nghỉ phép ở t4
    [0, 0, 0, 0], // r0 quá tải tuần đầu
    [1, 1, 1, 0],
  ];

  let maxDiff = 0;
  for (const sol of candidates) {
    const slow = computeFitness(sol, tasks, resources, skillMatrix, maxCost, DEFAULT_WEIGHTS);
    const fast = computeFitness(sol, tasks, resources, skillMatrix, maxCost, DEFAULT_WEIGHTS, ctx);
    maxDiff = Math.max(maxDiff, Math.abs(slow - fast));
  }
  ok(maxDiff < 1e-12, 'Nhánh precompute khớp tuyệt đối với computeFitness chuẩn (sai số < 1e-12)', `maxDiff=${maxDiff}`);
}

process.exit(summary() === 0 ? 0 : 1);
