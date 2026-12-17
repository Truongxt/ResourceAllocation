/**
 * Kiểm thử bàn giao CSP → GA của thuật toán Hybrid, ở mức đơn vị.
 *
 * Điểm cần khẳng định: GA thật sự chạy trên miền giá trị đã được CSP thu hẹp.
 * Fitness của GA là ngẫu nhiên nên không assert theo con số; thứ kiểm được chắc
 * chắn là **mọi phân công đều nằm trong miền** — đó mới là hợp đồng giữa hai pha.
 */

import { createRequire } from 'module';
import { ok, section as S, summary } from './helpers.mjs';

const require = createRequire(import.meta.url);
const CSPSolver = require('../src/algorithms/csp/CSPSolver');
const GeneticAlgorithm = require('../src/algorithms/genetic/GeneticAlgorithm');

const task = (id, requiredSkills = []) => ({
  _id: id,
  title: `Task ${id}`,
  estimatedHours: 8,
  requiredSkills,
});

const resource = (id, skills = [], overrides = {}) => ({
  _id: id,
  userName: `Người ${id}`,
  position: 'Developer',
  skills,
  maxCapacity: 40,
  fte: 1,
  hourlyRate: 20,
  availability: 'available',
  unavailablePeriods: [],
  ...overrides,
});

// Tham số nhỏ cho nhanh; bài toán bé nên vẫn hội tụ.
const ga = () => new GeneticAlgorithm({ populationSize: 30, maxGenerations: 40 });

/** Chỉ số resource của từng task trong kết quả GA. */
const indicesOf = (result, tasks, resources) =>
  tasks.map((t) => {
    const found = result.assignments.find((a) => a.task === t._id);
    return resources.findIndex((r) => r._id === found?.resource);
  });

// ══════════════════════════════════════════════
S('CSP thu hẹp miền giá trị');
{
  // R1 biết React, R2 biết Vue, R3 không biết gì. Task cần React lv4.
  const tasks = [task('A', [{ name: 'React', level: 4 }])];
  const resources = [
    resource('R1', [{ name: 'React', level: 4 }]),
    resource('R2', [{ name: 'Vue', level: 4 }]),
    resource('R3', []),
  ];

  const domains = new CSPSolver().buildFeasibleDomains(tasks, resources);
  ok(domains.length === 1, 'Trả về miền cho từng task');
  ok(
    JSON.stringify(domains[0]) === '[0]',
    'Chỉ nhân sự qua ngưỡng kỹ năng còn trong miền',
    JSON.stringify(domains[0])
  );
}

{
  // Không task nào yêu cầu kỹ năng → mọi nhân sự đều khả thi, miền không bị cắt.
  const tasks = [task('A'), task('B')];
  const resources = [resource('R1'), resource('R2')];
  const domains = new CSPSolver().buildFeasibleDomains(tasks, resources);

  ok(domains.every((d) => d.length === 2), 'Không có ràng buộc thì miền giữ nguyên toàn bộ');
}

{
  const domains = new CSPSolver().buildFeasibleDomains([], []);
  ok(Array.isArray(domains) && domains.length === 0, 'Dữ liệu rỗng → mảng rỗng, không lỗi');
}

// ══════════════════════════════════════════════
S('GA chạy trong miền được truyền vào');
{
  // 4 task đều cần React; chỉ R0 và R2 biết React.
  const tasks = ['A', 'B', 'C', 'D'].map((id) => task(id, [{ name: 'React', level: 3 }]));
  const resources = [
    resource('R0', [{ name: 'React', level: 4 }]),
    resource('R1', [{ name: 'Excel', level: 4 }]),
    resource('R2', [{ name: 'React', level: 3 }]),
    resource('R3', []),
  ];

  const domains = new CSPSolver().buildFeasibleDomains(tasks, resources);
  ok(JSON.stringify(domains[0]) === '[0,2]', 'CSP giữ lại đúng hai nhân sự biết React');

  const result = await ga().optimize(tasks, resources, { domains });
  const picked = indicesOf(result, tasks, resources);

  ok(result.success, 'GA chạy xong với miền đã lọc');
  ok(
    picked.every((r, t) => domains[t].includes(r)),
    'Mọi phân công đều nằm trong miền CSP đưa sang',
    `chọn: [${picked.join(', ')}]`
  );
  ok(
    picked.every((r) => r === 0 || r === 2),
    'Nhân sự không đủ kỹ năng không bao giờ được chọn'
  );
  ok(result.domainReduction.restricted === true, 'Kết quả ghi nhận có thu hẹp miền');
  ok(
    result.domainReduction.totalPairs === 16 && result.domainReduction.feasiblePairs === 8,
    'Báo đúng số cặp trước/sau khi lọc',
    `${result.domainReduction.feasiblePairs}/${result.domainReduction.totalPairs}`
  );
  ok(result.domainReduction.tasksReopened === 0, 'Không task nào phải mở lại miền');
}

{
  // Không truyền miền → GA giữ nguyên hành vi cũ, chọn tự do.
  const tasks = [task('A', [{ name: 'React', level: 3 }])];
  const resources = [resource('R0', [{ name: 'React', level: 4 }]), resource('R1', [])];
  const result = await ga().optimize(tasks, resources);

  ok(result.success, 'Không có miền thì GA vẫn chạy như trước');
  ok(result.domainReduction.restricted === false, 'Ghi nhận là không thu hẹp');
  ok(
    result.domainReduction.feasiblePairs === result.domainReduction.totalPairs,
    'Số cặp khả thi bằng toàn bộ không gian'
  );
}

// ══════════════════════════════════════════════
S('Miền rỗng — không được để GA bí');
{
  // Task B yêu cầu kỹ năng không ai có → miền rỗng.
  const tasks = [task('A'), task('B', [{ name: 'COBOL', level: 4 }])];
  const resources = [resource('R0', [{ name: 'React', level: 4 }]), resource('R1', [])];

  const domains = new CSPSolver().buildFeasibleDomains(tasks, resources);
  ok(domains[1].length === 0, 'CSP báo miền rỗng chứ không tự ý nới lỏng');

  const result = await ga().optimize(tasks, resources, { domains });
  ok(result.success, 'GA vẫn cho ra lời giải thay vì treo');
  ok(result.assignments.length === 2, 'Mọi task đều được gán người');
  ok(
    result.domainReduction.tasksReopened === 1,
    'Báo rõ có 1 task phải mở lại toàn bộ nhân sự',
    `(${result.domainReduction.tasksReopened})`
  );
}

{
  // Miền chứa chỉ số ngoài phạm vi (dữ liệu hỏng) thì bị lọc bỏ.
  const tasks = [task('A')];
  const resources = [resource('R0'), resource('R1')];
  const result = await ga().optimize(tasks, resources, { domains: [[0, 99, -1]] });
  const picked = indicesOf(result, tasks, resources);

  ok(picked[0] === 0, 'Chỉ số nằm ngoài danh sách nhân sự bị bỏ qua', `chọn: ${picked[0]}`);
}

S('Benchmark Studio: cột Hybrid thật sự chạy trên miền của CSP');
{
  // Cột Hybrid từng truyền miền vào CONSTRUCTOR của GA (`feasibleDomains`), nơi không ai
  // đọc — nên nó chỉ là GA với tỉ lệ lai ghép/đột biến khác, không có pha CSP nào.
  const { runComparativeBenchmark } = require('../src/algorithms/benchmark/benchmarkRunner');
  const tasks = [task('t1', [{ name: 'React', level: 3 }]), task('t2', [{ name: 'Node.js', level: 3 }])];
  const people = [
    resource('r0', [{ name: 'React', level: 4 }]), resource('r1', [{ name: 'Node.js', level: 4 }]),
    resource('r2', [{ name: 'Excel', level: 4 }]), resource('r3', [{ name: 'Excel', level: 4 }]),
  ];
  const report = await runComparativeBenchmark(tasks, people, { populationSize: 10, maxGenerations: 5 });
  const h = report.results.hybrid;
  ok(h.domainReduction?.restricted === true, 'GA của cột Hybrid nhận miền đã lọc', JSON.stringify(h.domainReduction || null));
  ok(h.domainReduction?.feasiblePairs === 2, 'Miền chỉ còn đúng 2 cặp khả thi trên 8', `feasiblePairs=${h.domainReduction?.feasiblePairs}`);
  ok(Number.isInteger(report.results.genetic.convergenceGeneration) && Number.isInteger(h.convergenceGeneration),
    'GA và Hybrid báo tốc độ hội tụ');
  ok(Number.isInteger(report.results.csp.contextSwitches), 'Mỗi cột báo số lần chuyển ngữ cảnh');

  // Studio từng chạy CSP/Hybrid ở ngưỡng 0.1 để chữa bộ sinh dữ liệu cũ. Nay đo đúng ngưỡng
  // mặc định của hệ thống thật: người chỉ khớp 1/3 (React 1 so với yêu cầu 3) không lọt miền.
  const weak = await runComparativeBenchmark(
    [task('t1', [{ name: 'React', level: 3 }])],
    [resource('giỏi', [{ name: 'React', level: 4 }]), resource('yếu', [{ name: 'React', level: 1 }])],
    { populationSize: 10, maxGenerations: 5 }
  );
  ok(weak.results.hybrid.domainReduction?.feasiblePairs === 1,
    'Hybrid lọc miền ở ngưỡng mặc định 0.5, không phải 0.1', `feasiblePairs=${weak.results.hybrid.domainReduction?.feasiblePairs}`);
}

S('GA: số thế hệ và tốc độ hội tụ');
{
  // 1 việc × 1 người: thế hệ 0 đã tối ưu, không bao giờ cải thiện. `targetFitness` không
  // thể đạt, nên GA chỉ dừng vì trì trệ — đúng ở thế hệ 3.
  const stuck = await new GeneticAlgorithm({ populationSize: 10, maxGenerations: 100, stagnationLimit: 3, targetFitness: 2 })
    .optimize([task('t1')], [resource('r1')]);
  const last = stuck.convergenceHistory[stuck.convergenceHistory.length - 1];
  ok(stuck.generations === 3, '`generations` là thế hệ dừng thật, không phải mốc ghi lịch sử', `generations=${stuck.generations}`);
  ok(last.generation === 3, '`convergenceHistory` kết thúc đúng ở thế hệ dừng', `cuối=${last.generation}`);
  ok(stuck.metrics.convergenceGeneration === 0, 'Không cải thiện gì → tốc độ hội tụ = 0', `=${stuck.metrics.convergenceGeneration}`);

  const fixed = await new GeneticAlgorithm({ populationSize: 10, maxGenerations: 7, stagnationLimit: 100, targetFitness: 2 })
    .optimize([task('t1')], [resource('r1')]);
  ok(fixed.generations === 7, 'Chạy hết maxGenerations → generations = maxGenerations', `generations=${fixed.generations}`);

  // Bài toán có chỗ để cải thiện: 12 việc, 4 người lệch kỹ năng.
  const tasks = Array.from({ length: 12 }, (_, i) => task(`t${i}`, [{ name: i % 2 ? 'React' : 'Node.js', level: 3 }]));
  const people = [
    resource('r0', [{ name: 'React', level: 4 }]), resource('r1', [{ name: 'Node.js', level: 4 }]),
    resource('r2', [{ name: 'React', level: 1 }]), resource('r3', [{ name: 'Node.js', level: 1 }]),
  ];
  const run = await new GeneticAlgorithm({ populationSize: 20, maxGenerations: 60, stagnationLimit: 100, targetFitness: 2 })
    .optimize(tasks, people);
  const cg = run.metrics.convergenceGeneration;
  ok(Number.isInteger(cg) && cg >= 0 && cg <= run.generations, 'Tốc độ hội tụ nằm trong [0, generations]', `cg=${cg}, generations=${run.generations}`);
  const h = run.convergenceHistory;
  const improved = h[h.length - 1].fitness > h[0].fitness;
  ok(!improved || cg >= 1, 'Có cải thiện thì tốc độ hội tụ ≥ 1', `đầu=${h[0].fitness} cuối=${h[h.length - 1].fitness} cg=${cg}`);
}

// ══════════════════════════════════════════════
S('Công việc lặp lại (Phương án C) — khóa mặc định, mở khi nghỉ phép hoặc tắt tùy chọn');
{
  const GreedyAllocator = require('../src/algorithms/greedy/GreedyAllocator');
  const { lockedAssigneeIndex } = require('../src/algorithms/scoring');
  const { buildOptimizationPreview } = require('../src/services/optimizationPreview.service');

  const people = [
    resource('R0', [{ name: 'Ops', level: 2 }], { userId: 'U0', hourlyRate: 50 }),
    resource('R1', [{ name: 'Ops', level: 4 }], { userId: 'U1', hourlyRate: 10 }), // giỏi hơn & rẻ hơn nhiều
  ];

  // 1. Việc lặp đã giao cho U0 (đang rảnh) → dù R1 giỏi & rẻ hơn, cả 4 thuật toán đều phải giữ nguyên R0.
  const recurringLocked = {
    _id: 'rec1',
    title: 'Báo cáo hằng ngày',
    estimatedHours: 4,
    status: 'todo',
    assignee: 'U0',
    recurringTaskId: 'rule-1',
    startDate: new Date('2026-12-14T00:00:00.000Z'),
    endDate: new Date('2026-12-18T00:00:00.000Z'),
    requiredSkills: [{ name: 'Ops', level: 4 }],
  };

  ok(lockedAssigneeIndex(recurringLocked, people) === 0, 'lockedAssigneeIndex khóa việc lặp về đúng người phụ trách (R0)');
  const cspDoms = new CSPSolver().buildFeasibleDomains([recurringLocked], people);
  ok(JSON.stringify(cspDoms[0]) === '[0]', 'CSP giữ miền chỉ còn đúng R0 cho việc lặp cố định', JSON.stringify(cspDoms[0]));

  const greedyRes = new GreedyAllocator().optimize([recurringLocked], people);
  const gaRes = await ga().optimize([recurringLocked], people);
  const hybridRes = await ga().optimize([recurringLocked], people, { domains: cspDoms });
  ok(greedyRes.assignments[0].resourceId === 'R0', 'Greedy giữ nguyên R0 cho việc lặp');
  ok(gaRes.assignments[0].resource === 'R0', 'GA giữ nguyên R0 cho việc lặp');
  ok(hybridRes.assignments[0].resource === 'R0', 'Hybrid giữ nguyên R0 cho việc lặp');

  // 2. Người phụ trách U0 đang nghỉ phép trùng khoảng ngày → tự mở khóa để tìm người trực thay (R1).
  const peopleWithLeave = [
    resource('R0', [{ name: 'Ops', level: 2 }], {
      userId: 'U0',
      hourlyRate: 50,
      unavailablePeriods: [{ startDate: new Date('2026-12-15T00:00:00.000Z'), endDate: new Date('2026-12-16T00:00:00.000Z') }],
    }),
    resource('R1', [{ name: 'Ops', level: 4 }], { userId: 'U1', hourlyRate: 10 }),
  ];
  ok(lockedAssigneeIndex(recurringLocked, peopleWithLeave) === -1, 'Tự động mở khóa việc lặp khi người phụ trách đang nghỉ phép');
  const coverDoms = new CSPSolver().buildFeasibleDomains([recurringLocked], peopleWithLeave);
  const coverHybrid = await ga().optimize([recurringLocked], peopleWithLeave, { domains: coverDoms });
  ok(coverHybrid.assignments[0].resource === 'R1', 'Hybrid tự chọn người trực thay R1 khi R0 nghỉ phép');

  // Preview gắn nhãn thay ca (nghỉ phép) chính xác
  const previewCover = buildOptimizationPreview(
    { _id: 'opt1', status: 'completed', isApplied: false, assignments: coverHybrid.assignments },
    [recurringLocked],
    [
      { _id: 'R0', user: { _id: 'U0', name: 'A', isActive: true }, isActive: true, maxCapacity: 40, fte: 1, availability: 'available', unavailablePeriods: peopleWithLeave[0].unavailablePeriods },
      { _id: 'R1', user: { _id: 'U1', name: 'B', isActive: true }, isActive: true, maxCapacity: 40, fte: 1, availability: 'available', unavailablePeriods: [] },
    ]
  );
  ok(previewCover.assignments[0].isRecurring === true && previewCover.assignments[0].recurringCover === true,
    'Preview đánh dấu đúng isRecurring & recurringCover khi người làm đang nghỉ phép');
  ok(previewCover.recurringCoverCount === 1, 'Đếm đúng recurringCoverCount = 1');

  // 3. Việc lặp chưa gán ai → không khóa
  const recurringUnassigned = { ...recurringLocked, assignee: null };
  ok(lockedAssigneeIndex(recurringUnassigned, people) === -1, 'Việc lặp chưa có người phụ trách không bị khóa');

  // 4. Khi PM tắt tùy chọn giữ nguyên (_unlockRecurring = true) → mở khóa cho phép gán sang R1 tối ưu hơn
  const recurringUnlocked = { ...recurringLocked, _unlockRecurring: true };
  ok(lockedAssigneeIndex(recurringUnlocked, people) === -1, 'Tắt tùy chọn keepRecurringAssignees mở khóa việc lặp');
  const unlockedDoms = new CSPSolver().buildFeasibleDomains([recurringUnlocked], people);
  const unlockedHybrid = await ga().optimize([recurringUnlocked], people, { domains: unlockedDoms });
  ok(unlockedHybrid.assignments[0].resource === 'R1', 'Khi tắt tùy chọn khóa, Hybrid chọn R1 tối ưu hơn');
}

process.exit(summary() === 0 ? 0 : 1);
