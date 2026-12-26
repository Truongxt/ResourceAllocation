/**
 * Kiểm thử CSPSolver ở mức đơn vị, tập trung vào ràng buộc H4 (Dependency).
 *
 * Bộ này không cần server hay database: nạp thẳng class và cho chạy trên dữ liệu
 * dựng sẵn, nhờ vậy khẳng định được đúng hành vi của thuật toán chứ không phải
 * của cả đường đi HTTP.
 */

import { createRequire } from 'module';
import { ok, section as S, summary } from './helpers.mjs';

const require = createRequire(import.meta.url);
const CSPSolver = require('../src/algorithms/csp/CSPSolver');

const day = (d) => new Date(`2026-03-${String(d).padStart(2, '0')}T00:00:00.000Z`);

/** Task rút gọn: chỉ những trường thuật toán thực sự đọc. */
const task = (id, from, to, dependencies = []) => ({
  _id: id,
  title: `Task ${id}`,
  estimatedHours: 8,
  requiredSkills: [],
  startDate: day(from),
  endDate: day(to),
  dependencies,
});

const resource = (id, overrides = {}) => ({
  _id: id,
  userName: `Người ${id}`,
  position: 'Developer',
  skills: [],
  maxCapacity: 40,
  fte: 1,
  hourlyRate: 20,
  availability: 'available',
  unavailablePeriods: [],
  ...overrides,
});

/** Task cần một kỹ năng hiếm, dùng để ép miền về đúng một nhân sự. */
const needing = (id, from, to, skill, dependencies = []) => ({
  ...task(id, from, to, dependencies),
  requiredSkills: [{ name: skill, level: 3, weight: 1 }],
});

const solver = () => new CSPSolver({ timeout: 5000 });
const assignedTo = (result, taskId) =>
  result.assignments.find((a) => a.task === taskId)?.resource;
const depEntries = (result, bucket) =>
  result.constraintReport.details[bucket].filter((d) => d.type === 'dependency');

// ══════════════════════════════════════════════
S('H4 — hai việc phụ thuộc nhau, lịch chồng nhau');
{
  // B phụ thuộc A; A: 01–10/03, B: 05–15/03 → chồng 5 ngày.
  const tasks = [task('A', 1, 10), task('B', 5, 15, ['A'])];
  const result = await solver().solve(tasks, [resource('R1'), resource('R2')]);

  ok(result.success, 'Vẫn tìm được lời giải khi có đủ người');
  ok(
    assignedTo(result, 'A') !== assignedTo(result, 'B'),
    'Hai việc chồng lịch được giao cho hai người khác nhau',
    `A→${assignedTo(result, 'A')}, B→${assignedTo(result, 'B')}`
  );
}

{
  // Chỉ có một người: không thể vừa làm A vừa làm B → vô nghiệm.
  const tasks = [task('A', 1, 10), task('B', 5, 15, ['A'])];
  const result = await solver().solve(tasks, [resource('R1')]);

  ok(!result.success, 'Chỉ có một người thì bài toán vô nghiệm');
  ok(
    /không tìm thấy giải pháp/i.test(result.message || ''),
    'Báo đúng lý do vô nghiệm',
    result.message
  );
}

// ══════════════════════════════════════════════
S('H4 — phụ thuộc đúng thứ tự thì không ràng buộc gì thêm');
{
  // A kết thúc đúng lúc B bắt đầu: chạm mốc chứ không chồng lịch.
  const tasks = [task('A', 1, 10), task('B', 10, 20, ['A'])];
  const result = await solver().solve(tasks, [resource('R1')]);

  ok(result.success, 'Một người làm tuần tự hai việc nối tiếp → có lời giải');
  ok(
    assignedTo(result, 'A') === assignedTo(result, 'B'),
    'Không cấm cùng một người khi hai việc không chồng lịch'
  );
  ok(depEntries(result, 'violated').length === 0, 'Không báo vi phạm phụ thuộc');
  ok(depEntries(result, 'satisfied').length === 1, 'Ghi nhận 1 quan hệ phụ thuộc đúng thứ tự');
}

// ══════════════════════════════════════════════
S('H4 — vi phạm thứ tự ngày được báo lại, không làm vô nghiệm');
{
  // B bắt đầu 05/03 trong khi A tới 10/03 mới xong → sai thứ tự 5 ngày.
  const tasks = [task('A', 1, 10), task('B', 5, 15, ['A'])];
  const result = await solver().solve(tasks, [resource('R1'), resource('R2')]);
  const violations = depEntries(result, 'violated');

  ok(violations.length === 1, 'Báo đúng 1 vi phạm thứ tự phụ thuộc');
  ok(
    violations[0]?.subject === 'Task A → Task B',
    'Nêu rõ cặp công việc nào',
    violations[0]?.subject
  );
  ok(
    /5 ngày/.test(violations[0]?.detail || ''),
    'Nêu rõ lệch bao nhiêu ngày',
    violations[0]?.detail
  );
  ok(
    result.success,
    'Vi phạm về ngày không làm bài toán vô nghiệm (thuật toán không đổi được ngày)'
  );
}

// ══════════════════════════════════════════════
S('H4 — các trường hợp biên');
{
  // Tiền nhiệm không nằm trong tập đang tối ưu (đã done, hoặc khác dự án).
  const tasks = [task('A', 1, 10, ['KHONG_TON_TAI']), task('B', 5, 15)];
  const result = await solver().solve(tasks, [resource('R1')]);

  ok(result.success, 'Bỏ qua tiền nhiệm ngoài tập, vẫn giải được');
  ok(depEntries(result, 'violated').length === 0, 'Không báo vi phạm cho tiền nhiệm ngoài tập');
}

{
  // Task thiếu ngày tháng: không xác định được chồng lịch nên không ràng buộc.
  const tasks = [
    { _id: 'A', title: 'Task A', estimatedHours: 8, requiredSkills: [], dependencies: [] },
    { _id: 'B', title: 'Task B', estimatedHours: 8, requiredSkills: [], dependencies: ['A'] },
  ];
  const result = await solver().solve(tasks, [resource('R1')]);

  ok(result.success, 'Task không có ngày tháng vẫn giải được');
  ok(
    result.constraintReport.details.violated.every((d) => d.type !== 'dependency'),
    'Không suy đoán vi phạm khi thiếu ngày tháng'
  );
}

{
  // Chuỗi 3 việc chồng nhau từng đôi một → cần đúng 3 người.
  const tasks = [task('A', 1, 10), task('B', 5, 15, ['A']), task('C', 12, 20, ['B'])];

  const withThree = await solver().solve(tasks, [resource('R1'), resource('R2'), resource('R3')]);
  ok(withThree.success, 'Chuỗi 3 việc chồng nhau: 3 người thì giải được');

  const ids = new Set(['A', 'B', 'C'].map((t) => String(assignedTo(withThree, t))));
  ok(ids.size === 3, 'Mỗi việc một người khác nhau', [...ids].join(', '));

  // A và C không chồng lịch (A xong 10/03, C bắt đầu 12/03) nên 2 người là đủ.
  const withTwo = await solver().solve(tasks, [resource('R1'), resource('R2')]);
  ok(withTwo.success, 'Hai người vẫn đủ vì A và C không chồng lịch');
  ok(
    assignedTo(withTwo, 'A') === assignedTo(withTwo, 'C'),
    'A và C dồn về cùng một người'
  );
}

// ══════════════════════════════════════════════
S('H3 — lịch nghỉ của nhân sự');
// ══════════════════════════════════════════════
{
  // Task 05–15/03. R1 nghỉ 10–12/03 (giao) → chỉ còn R2 nhận được việc.
  const tasks = [task('A', 5, 15)];
  const onLeave = resource('R1', {
    unavailablePeriods: [{ startDate: day(10), endDate: day(12), reason: 'Nghỉ phép' }],
  });
  const result = await solver().solve(tasks, [onLeave, resource('R2')]);

  ok(result.success, 'Vẫn giải được khi còn người khác rảnh');
  ok(assignedTo(result, 'A') === 'R2', 'Không giao việc cho người đang nghỉ trong kỳ đó');
}

{
  // Kỳ nghỉ nằm ngoài thời gian task → không ảnh hưởng.
  const tasks = [task('A', 5, 15)];
  const onLeaveLater = resource('R1', {
    unavailablePeriods: [{ startDate: day(20), endDate: day(25), reason: 'Công tác' }],
  });
  const result = await solver().solve(tasks, [onLeaveLater]);

  ok(result.success, 'Kỳ nghỉ không giao với task thì không loại nhân sự');
  ok(assignedTo(result, 'A') === 'R1', 'Vẫn giao việc như bình thường');
}

{
  // Kỳ nghỉ chạm đúng ngày bắt đầu task: vẫn chung một ngày nên bị loại.
  const tasks = [task('A', 10, 15)];
  const touching = resource('R1', {
    unavailablePeriods: [{ startDate: day(5), endDate: day(10) }],
  });
  const result = await solver().solve(tasks, [touching]);

  ok(!result.success, 'Kỳ nghỉ chạm ngày bắt đầu task vẫn tính là bận (biên đóng)');
  ok(
    (result.infeasibleTasks || []).length === 1,
    'Báo rõ task nào không có ai nhận',
    (result.infeasibleTasks || []).join(', ')
  );
}

{
  // Nhiều kỳ nghỉ: chỉ cần một kỳ giao với task là bị loại.
  const tasks = [task('A', 5, 15)];
  const many = resource('R1', {
    unavailablePeriods: [
      { startDate: day(1), endDate: day(2) },
      { startDate: day(12), endDate: day(13) },
      { startDate: day(25), endDate: day(26) },
    ],
  });
  const result = await solver().solve(tasks, [many, resource('R2')]);

  ok(assignedTo(result, 'A') === 'R2', 'Một kỳ nghỉ giao với task là đủ để loại');
}

{
  // availability = 'unavailable' loại nhân sự khỏi mọi task, không cần kỳ nghỉ nào.
  const tasks = [task('A', 5, 15)];
  const result = await solver().solve(tasks, [resource('R1', { availability: 'unavailable' })]);

  ok(!result.success, "availability='unavailable' loại nhân sự khỏi mọi task");
}

// ══════════════════════════════════════════════
S('AC-3 — lan truyền ràng buộc H4');
// ══════════════════════════════════════════════
{
  // A chỉ R0 làm được (kỹ năng hiếm). B phụ thuộc A, chồng lịch, ai cũng làm được.
  // AC-3 phải loại R0 khỏi miền của B trước khi backtracking bắt đầu.
  const tasks = [needing('A', 1, 10, 'COBOL'), task('B', 5, 15, ['A'])];
  const resources = [resource('R0', { skills: [{ name: 'COBOL', level: 4 }] }), resource('R1')];

  const domains = solver().buildFeasibleDomains(tasks, resources);
  ok(JSON.stringify(domains[0]) === '[0]', 'A bị ép về đúng một nhân sự', JSON.stringify(domains[0]));
  ok(JSON.stringify(domains[1]) === '[1]', 'AC-3 loại nhân sự đó khỏi miền của B', JSON.stringify(domains[1]));
}

{
  // Dây chuyền: A={R0}. B xung đột A → còn {R1}. C xung đột B → còn {R2}.
  // Chỉ lan truyền được nếu AC-3 đẩy lại cung sau mỗi lần cắt.
  const tasks = [
    needing('A', 1, 10, 'COBOL'),
    needing('B', 5, 15, 'Java', ['A']),
    needing('C', 8, 20, 'Java', ['B']),
  ];
  const resources = [
    resource('R0', { skills: [{ name: 'COBOL', level: 4 }, { name: 'Java', level: 4 }] }),
    resource('R1', { skills: [{ name: 'Java', level: 4 }] }),
    resource('R2', { skills: [{ name: 'Java', level: 4 }] }),
  ];

  const domains = solver().buildFeasibleDomains(tasks, resources);
  ok(JSON.stringify(domains[0]) === '[0]', 'Dây chuyền: A = {R0}', JSON.stringify(domains[0]));
  ok(JSON.stringify(domains[1]) === '[1,2]', 'B mất R0', JSON.stringify(domains[1]));
  ok(
    JSON.stringify(domains[2]) === '[0,1,2]',
    'C chưa cắt được vì B còn hai lựa chọn — giới hạn của arc consistency trên ràng buộc ≠',
    JSON.stringify(domains[2])
  );
}

{
  // Lan truyền hai bước: A={R0} ép B về {R1}, rồi chính B={R1} ép C về {R2}.
  const tasks = [
    needing('A', 1, 10, 'COBOL'),
    needing('B', 5, 15, 'Java', ['A']),
    needing('C', 8, 20, 'Java', ['B']),
  ];
  const resources = [
    resource('R0', { skills: [{ name: 'COBOL', level: 4 }, { name: 'Java', level: 4 }] }),
    resource('R1', { skills: [{ name: 'Java', level: 4 }] }),
    resource('R2', { skills: [{ name: 'Java', level: 4 }] }),
  ];
  // Kỳ nghỉ 05–07/03 chỉ giao với B (05–15) chứ không giao với C (08–20),
  // nên B mất R2 còn C vẫn giữ đủ ba lựa chọn ban đầu.
  resources[2].unavailablePeriods = [{ startDate: day(5), endDate: day(7) }];

  const domains = solver().buildFeasibleDomains(tasks, resources);
  ok(JSON.stringify(domains[1]) === '[1]', 'B bị ép về một giá trị', JSON.stringify(domains[1]));
  ok(
    JSON.stringify(domains[2]) === '[0,2]',
    'Rồi chính B lan tiếp sang C — cung được đẩy lại sau mỗi lần cắt',
    JSON.stringify(domains[2])
  );
}

{
  // Cả hai task đều chỉ có R0 làm được, mà lại xung đột nhau → vô nghiệm.
  // AC-3 phát hiện ngay, không cần backtrack tới lúc hết giờ.
  const tasks = [needing('A', 1, 10, 'COBOL'), needing('B', 5, 15, 'COBOL', ['A'])];
  const resources = [resource('R0', { skills: [{ name: 'COBOL', level: 4 }] }), resource('R1')];

  const result = await solver().solve(tasks, resources);
  ok(!result.success, 'Hai việc xung đột cùng cần một người → vô nghiệm');
  ok(
    /ràng buộc quá chặt/i.test(result.message || ''),
    'Báo là ràng buộc quá chặt, không phải "không có nhân sự phù hợp"',
    result.message
  );
  ok((result.infeasibleTasks || []).length === 1, 'Nêu đúng task bị kẹt',
    (result.infeasibleTasks || []).join(', '));
  ok(result.iterations === 0, 'Không tốn một vòng backtracking nào', `(${result.iterations})`);
}

{
  // Không biến nào bị ép về một giá trị → AC-3 không cắt được gì. Ghi lại cho rõ
  // đây là giới hạn của arc consistency trên ≠, không phải lỗi.
  const tasks = [task('A', 1, 10), task('B', 5, 15, ['A'])];
  const resources = [resource('R0'), resource('R1')];

  const domains = solver().buildFeasibleDomains(tasks, resources);
  ok(
    domains.every((d) => d.length === 2),
    'Hai biến cùng hai lựa chọn: AC-3 không cắt được giá trị nào'
  );
}

{
  // Node consistency (capacity) là bước riêng, không phụ thuộc H4.
  const heavy = { ...task('A', 1, 10), estimatedHours: 100 };
  const result = await solver().solve([heavy], [resource('R0', { maxCapacity: 40, fte: 1 })]);

  ok(!result.success, 'Task nặng hơn capacity của mọi nhân sự → vô nghiệm');
  ok((result.infeasibleTasks || []).length === 1, 'Báo rõ task nào không xếp được');
}

S('H1 tính theo TUẦN, không theo tổng giờ');

{
  // Cùng 100 giờ như ca trên, nhưng trải 10 tuần thay vì 10 ngày → ~10h/tuần, thừa
  // sức với người 40h/tuần. Trước khi H1 đổi sang đơn vị tuần, node consistency so
  // thẳng 100h với 40h nên loại người này khỏi miền và bài toán thành vô nghiệm —
  // tức hệ thống từ chối mọi việc lớn hơn một tuần công, bất kể nó dài bao lâu.
  const spread = {
    _id: 'LONG',
    title: 'Việc lớn trải dài',
    estimatedHours: 100,
    requiredSkills: [],
    dependencies: [],
    startDate: new Date('2026-03-02T00:00:00.000Z'),
    endDate: new Date('2026-05-08T00:00:00.000Z'),
  };
  const result = await solver().solve([spread], [resource('R0', { maxCapacity: 40, fte: 1 })]);

  ok(result.success, '100 giờ trải 10 tuần thì xếp được cho người 40h/tuần');
  ok((result.infeasibleTasks || []).length === 0, 'Không còn task nào bị báo vô nghiệm');
}

{
  // Hai việc 30h nằm CÙNG một tuần cho một người duy nhất: 60h > 40h → phải từ chối.
  const mk = (id, from, to) => ({
    _id: id,
    title: `Task ${id}`,
    estimatedHours: 30,
    requiredSkills: [],
    dependencies: [],
    startDate: new Date(`2026-03-${from}T00:00:00.000Z`),
    endDate: new Date(`2026-03-${to}T00:00:00.000Z`),
  });

  const sameWeek = await solver().solve(
    [mk('X', '02', '06'), mk('Y', '02', '06')],
    [resource('R0', { maxCapacity: 40, fte: 1 })]
  );
  ok(!sameWeek.success, 'Hai việc 30h dồn cùng một tuần vượt 40h/tuần → vô nghiệm');

  // Vẫn hai việc đó nhưng ở hai tuần khác nhau → mỗi tuần 30h, nằm trong capacity.
  const apartWeeks = await solver().solve(
    [mk('X', '02', '06'), mk('Y', '09', '13')],
    [resource('R0', { maxCapacity: 40, fte: 1 })]
  );
  ok(apartWeeks.success, 'Tách ra hai tuần thì cùng khối lượng đó lại xếp được');
}

{
  // Báo cáo lan truyền để đối chiếu được, thay vì chỉ tin là nó có chạy.
  const tasks = [needing('A', 1, 10, 'COBOL'), task('B', 5, 15, ['A'])];
  const resources = [resource('R0', { skills: [{ name: 'COBOL', level: 4 }] }), resource('R1')];
  const result = await solver().solve(tasks, resources);

  ok(result.propagation?.prunedValues === 1, 'Đếm đúng số giá trị bị AC-3 cắt',
    `(${result.propagation?.prunedValues})`);
  ok(result.propagation?.arcs === 2, 'Đếm đúng số cung (mỗi cặp xung đột là hai chiều)',
    `(${result.propagation?.arcs})`);
}

// ══════════════════════════════════════════════
// Ràng buộc mềm: thứ tự thử ứng viên = điểm có trọng số
//   0.35 · khớp kỹ năng (S1) + 0.30 · chỗ trống (S2) + 0.15 · đã có việc cùng dự án (S3).
// Lời giải đầu tiên tìm được được trả về luôn, nên thứ tự này CHÍNH LÀ ràng buộc mềm.
// Ngưỡng kỹ năng 0 để không ai bị lọc — chỉ còn thứ tự quyết định.
const soft = () => new CSPSolver({ timeout: 5000, minSkillMatchThreshold: 0 });
const inP = (t, project) => ({ ...t, project });

S('S1 — rảnh như nhau thì chọn người khớp kỹ năng hơn');
{
  const tasks = [needing('A', 2, 6, 'React')];
  const people = [
    resource('Yếu', { skills: [{ name: 'React', level: 2 }] }),
    resource('Giỏi', { skills: [{ name: 'React', level: 4 }] }),
  ];
  const result = await soft().solve(tasks, people);
  ok(assignedTo(result, 'A') === 'Giỏi', 'Chọn người khớp 100% thay vì 67%', `chọn: ${assignedTo(result, 'A')}`);
}

S('S3 — kỹ năng ngang nhau thì chọn người đã có việc cùng dự án');
{
  const tasks = [inP(task('A', 2, 6), 'P'), inP(task('B', 2, 6), 'P')];
  const result = await soft().solve(tasks, [resource('R1'), resource('R2')]);
  ok(assignedTo(result, 'A') === assignedTo(result, 'B'), 'Hai việc cùng dự án về cùng một người',
    `A→${assignedTo(result, 'A')}, B→${assignedTo(result, 'B')}`);

  // Ngữ cảnh có sẵn từ tải đã cam kết, không chỉ từ lần chạy này.
  const committed = [{ project: 'P', estimatedHours: 8, startDate: day(2), endDate: day(6) }];
  const one = await soft().solve([inP(task('C', 2, 6), 'P')], [resource('R1'), resource('R2', { committedTasks: committed })]);
  ok(assignedTo(one, 'C') === 'R2', 'Người đang làm dự án đó (tải đã cam kết) được ưu tiên', `chọn: ${assignedTo(one, 'C')}`);
}

S('S2 — vẫn cân tải: khớp hơn một chút mà gần hết chỗ thì thua người rảnh hẳn');
{
  const small = { ...needing('A', 2, 6, 'React'), estimatedHours: 2 };
  const busy = [{ project: 'X', estimatedHours: 36, startDate: day(2), endDate: day(6) }];
  const people = [
    resource('Giỏi-bận', { skills: [{ name: 'React', level: 4 }], committedTasks: busy }),
    resource('Khá-rảnh', { skills: [{ name: 'React', level: 2 }] }),
  ];
  const result = await soft().solve([small], people);
  ok(assignedTo(result, 'A') === 'Khá-rảnh', 'Chỗ trống vẫn có trọng số, không bị kỹ năng lấn hết', `chọn: ${assignedTo(result, 'A')}`);
}

// Trước đây chạm `maxIterations` cũng báo "Không tìm thấy giải pháp thỏa mãn tất cả ràng buộc",
// y như đã thử hết — người dùng tưởng bài toán vô nghiệm trong khi tìm kiếm chỉ bị cắt ngang.
S('Hết ngân sách tìm kiếm khác với vô nghiệm');
{
  const heavy = (id) => ({ ...task(id, 2, 4), estimatedHours: 30 });

  // 3 việc 30h cùng tuần, 2 người 40h: mỗi người nhận được đúng một việc → vô nghiệm thật.
  // Từng việc riêng lẻ đều vừa, nên chỉ backtracking mới phát hiện ra.
  const none = await solver().solve([heavy('A'), heavy('B'), heavy('C')], [resource('R1'), resource('R2')]);
  ok(none.success === false && none.stopReason === null && none.exhaustive === true,
    'Thử hết mà không có → exhaustive, không có stopReason', `${none.stopReason} / ${none.exhaustive}`);
  ok(none.message === 'Không tìm thấy giải pháp thỏa mãn tất cả ràng buộc', 'Câu báo vô nghiệm giữ nguyên', none.message);

  // Có nghiệm (3 việc nhẹ, 2 người) nhưng ngân sách chỉ 1 bước.
  const cut = await new CSPSolver({ timeout: 5000, maxIterations: 1 })
    .solve([task('A', 2, 4), task('B', 2, 4), task('C', 2, 4)], [resource('R1'), resource('R2')]);
  ok(cut.success === false && cut.stopReason === 'maxIterations' && cut.exhaustive === false,
    'Chạm maxIterations → stopReason, không exhaustive', `${cut.stopReason} / ${cut.exhaustive}`);
  ok(/chưa tìm xong/.test(cut.message) && !/Không tìm thấy giải pháp thỏa mãn/.test(cut.message),
    'Câu báo nói rõ là chưa tìm xong, không nói vô nghiệm', cut.message);

  // Chạm trần thì dừng hẳn: trước đây các tầng trên vẫn thử tiếp, mỗi lần tốn thêm một bước.
  const many = Array.from({ length: 12 }, (_, i) => heavy(`H${i}`));
  const capped = await new CSPSolver({ timeout: 5000, maxIterations: 50 })
    .solve(many, Array.from({ length: 6 }, (_, i) => resource(`R${i}`)));
  ok(capped.stopReason === 'maxIterations' && capped.iterations <= 51,
    'Dừng ngay khi chạm trần, không đếm vượt', `iterations=${capped.iterations}`);
}

// "Không tìm thấy giải pháp" mà không kèm lý do thì người quản lý không biết nên dời hạn,
// thêm người hay đổi lịch nghỉ. Mỗi kiểu vô nghiệm phải nói được ai vướng và vướng vì gì.
S('Vô nghiệm phải nói rõ lý do');
{
  const names = (overrides = {}) => [resource('R1', { userName: 'An', ...overrides }), resource('R2', { userName: 'Bình', ...overrides })];
  const sized = (id, hours) => ({ ...task(id, 2, 4), estimatedHours: hours });
  const why = async (tasks, people, options = {}) => {
    const result = await new CSPSolver({ timeout: 5000, ...options }).solve(tasks, people);
    return { result, text: (result.diagnostics || []).join('\n') };
  };

  const leave = [{ startDate: day(1), endDate: day(6), reason: 'Nghỉ phép' }];
  const away = await why([task('A', 2, 4)], names({ unavailablePeriods: leave }));
  ok(!away.result.success && /Task A/.test(away.text) && /An .*nghỉ/.test(away.text) && /Bình .*nghỉ/.test(away.text),
    'Cả đội nghỉ phép → nêu tên từng người đang nghỉ', away.text);

  const off = await why([task('A', 2, 4)], names({ availability: 'unavailable' }));
  ok(/An .*không khả dụng/.test(off.text), 'Người bị đánh dấu không khả dụng cũng được nêu', off.text);

  const mixed = await why([needing('A', 2, 4, 'React')], [
    resource('R1', { userName: 'An', skills: [{ name: 'React', level: 4 }], unavailablePeriods: leave }),
    resource('R2', { userName: 'Bình' }),
  ]);
  ok(/An .*nghỉ/.test(mixed.text) && /Bình không đạt yêu cầu kỹ năng/.test(mixed.text),
    'Mỗi người một lý do khác nhau thì nêu đủ cả hai', mixed.text);

  const undated = { ...sized('A', 50), startDate: undefined, endDate: undefined };
  const big = await why([undated], names());
  ok(/An thiếu 10h/.test(big.text), 'Việc chưa xếp lịch quá lớn cũng nêu số giờ thiếu', big.text);

  // 3 × 30h = 90h, hai người còn 80h: cộng giờ là thấy ngay không đủ.
  const joint = await why([sized('A', 30), sized('B', 30), sized('C', 30)], names());
  ok(/90h/.test(joint.text) && /80h/.test(joint.text) && /Task A/.test(joint.text) && /An, Bình/.test(joint.text),
    'Từng việc vừa nhưng tổng giờ vượt sức cả nhóm → nêu số giờ cần và còn trống', joint.text);

  // 3 × 25h = 75h < 80h: đủ giờ trên giấy, nhưng không ai ôm được hai việc 25h.
  const packing = await why([sized('A', 25), sized('B', 25), sized('C', 25)], names());
  ok(packing.result.exhaustive === true && /75h/.test(packing.text) && /giao trọn cho một người/.test(packing.text),
    'Đủ tổng giờ nhưng không chia trọn việc được → nói đúng lý do', packing.text);

  // Người ngoài nhóm có kỹ năng còn rảnh cũng không cứu được: chỉ tính người làm được việc.
  const scarce = await why([1, 2].map((i) => ({ ...needing(`N${i}`, 2, 4, 'React'), estimatedHours: 30 })), [
    resource('R1', { userName: 'An', skills: [{ name: 'React', level: 4 }] }),
    resource('R2', { userName: 'Bình' }),
  ]);
  ok(/60h/.test(scarce.text) && /40h/.test(scarce.text) && !/Bình/.test(scarce.text),
    'Chỉ cộng giờ của người đủ kỹ năng', scarce.text);

  const chain = await why([task('A', 1, 10), task('B', 5, 15, ['A'])], [resource('R1', { userName: 'An' })]);
  ok(/Task A/.test(chain.text) && /Task B/.test(chain.text) && /phụ thuộc/.test(chain.text),
    'Hai việc phụ thuộc chồng lịch mà chỉ có một người → nêu đúng cặp việc', chain.text);

  // Ba việc nhẹ đôi một phụ thuộc và chồng lịch, chỉ có hai người: giờ còn thừa, vướng là do H4.
  const triangle = await why([task('A', 2, 4), task('B', 2, 4, ['A']), task('C', 2, 4, ['A', 'B'])], names());
  ok(triangle.result.exhaustive === true && /phụ thuộc/.test(triangle.text) && !/giờ trống lẻ/.test(triangle.text),
    'Vướng vì phụ thuộc thì không đổ cho giờ trống', triangle.text);

  // Hết ngân sách thì chưa biết có vô nghiệm hay không: không được khẳng định là không chia được.
  const cut = await why([sized('A', 8), sized('B', 8), sized('C', 8)], names(), { maxIterations: 1 });
  ok(cut.result.stopReason === 'maxIterations' && cut.text === '', 'Hết ngân sách → không bịa lý do vô nghiệm', cut.text);

  const fine = await why([sized('A', 8)], names());
  ok(fine.result.success && fine.text === '', 'Có lời giải thì không có dòng chẩn đoán', fine.text);
}

process.exit(summary() === 0 ? 0 : 1);
