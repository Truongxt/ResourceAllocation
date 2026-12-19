// Sơ đồ cơ sở dữ liệu mức collection (MongoDB/Mongoose), vẽ theo kiểu Entity-Relationship Diagram của MongoDB Compass:
// mỗi collection là một thẻ (tên + trường kèm kiểu), quan hệ nối từ trường tham chiếu sang _id của collection đích.
// Đối chiếu server/src/models/*.js
const { build } = require('../uml_class/lib');
const N = '\u00a0';
// [nhãn, tên trường, kiểu]  nhãn: PK (_id, không in nhãn) | FK (in 'ref': trường ObjectId tham chiếu collection khác, MongoDB không ép) | UK (in 'unique': chỉ mục duy nhất) | '' | '{}' (tài liệu/mảng nhúng)
const F = (k, n, t) => ({ k, n, t });
const PK = F('PK', '_id', 'ObjectId');
const D = [
  ['User', 'Users', 'core', [PK, F('UK', 'email', 'String'), F('', 'name', 'String'), F('', 'role', 'Enum'), F('', 'isOwner', 'Boolean'), F('', 'companyName', 'String'), F('FK', 'manager', 'ObjectId'), F('', 'twoFactorEnabled', 'Boolean'), F('', 'isActive', 'Boolean')]],
  ['RefreshToken', 'RefreshTokens', 'support', [PK, F('FK', 'user', 'ObjectId'), F('UK', 'tokenHash', 'String'), F('', 'family', 'String'), F('', 'expiresAt', 'Date'), F('', 'revokedAt', 'Date')]],
  ['Notification', 'Notifications', 'support', [PK, F('FK', 'recipient', 'ObjectId'), F('FK', 'actor', 'ObjectId'), F('', 'type', 'Enum'), F('', 'title', 'String'), F('', 'entityType', 'Enum'), F('', 'entityId', 'ObjectId'), F('', 'readAt', 'Date')]],
  ['ActivityLog', 'ActivityLogs', 'support', [PK, F('FK', 'user', 'ObjectId'), F('', 'action', 'String'), F('', 'entityType', 'Enum'), F('', 'entityId', 'Mixed'), F('', 'description', 'String'), F('', 'companyName', 'String'), F('', 'createdAt', 'Date')]],
  ['CompanySetting', 'CompanySettings', 'support', [PK, F('UK', 'companyName', 'String'), F('', 'createProjectPermission', 'Enum'), F('', 'createDepartmentPermission', 'Enum')]],
  ['JobRun', 'JobRuns', 'support', [PK, F('', 'name', 'String'), F('', 'status', 'Enum'), F('', 'startedAt', 'Date'), F('', 'finishedAt', 'Date'), F('', 'error', 'String')]],
  ['Department', 'Departments', 'core', [PK, F('UK', 'name', 'String'), F('UK', 'code', 'String'), F('', 'companyName', 'String'), F('FK', 'managers', 'ObjectId[]'), F('', 'isActive', 'Boolean')]],
  ['Resource', 'Resources', 'core', [PK, F('FK', 'user', 'ObjectId'), F('UK', 'employeeId', 'String'), F('', 'position', 'String'), F('', 'department', 'String'), F('', 'maxCapacity', 'Number'), F('', 'fte', 'Number'), F('', 'availability', 'Enum'), F('{}', 'skills', 'Array'), F('{}', 'unavailablePeriods', 'Array'), F('{}', 'skillEvaluationHistory', 'Array')]],
  ['WorkloadSnapshot', 'WorkloadSnapshots', 'support', [PK, F('FK', 'resource', 'ObjectId'), F('UK', 'date', 'Date'), F('', 'workload', 'Number'), F('', 'capacity', 'Number'), F('', 'utilization', 'Number')]],
  ['Project', 'Projects', 'core', [PK, F('', 'name', 'String'), F('UK', 'code', 'String'), F('', 'status', 'Enum'), F('', 'priority', 'Enum'), F('', 'startDate', 'Date'), F('', 'endDate', 'Date'), F('FK', 'manager', 'ObjectId'), F('FK', 'department', 'ObjectId'), F('', 'isArchived', 'Boolean'), F('{}', 'members', 'Array'), F('{}', 'customFields', 'Array')]],
  ['TaskGroup', 'TaskGroups', 'core', [PK, F('FK', 'project', 'ObjectId'), F('', 'name', 'String'), F('', 'order', 'Number')]],
  ['RecurringTask', 'RecurringTasks', 'core', [PK, F('FK', 'project', 'ObjectId'), F('FK', 'taskGroup', 'ObjectId'), F('FK', 'assignee', 'ObjectId'), F('', 'title', 'String'), F('', 'frequency', 'Enum'), F('', 'nextRunDate', 'Date'), F('', 'isActive', 'Boolean')]],
  ['Task', 'Tasks', 'core', [PK, F('FK', 'project', 'ObjectId'), F('FK', 'taskGroup', 'ObjectId'), F('FK', 'parentTask', 'ObjectId'), F('FK', 'assignee', 'ObjectId'), F('FK', 'recurringTaskId', 'ObjectId'), F('', 'title', 'String'), F('', 'status', 'Enum'), F('', 'priority', 'Enum'), F('', 'startDate', 'Date'), F('', 'endDate', 'Date'), F('', 'estimatedHours', 'Number'), F('', 'progress', 'Number'), F('{}', 'checklist', 'Array'), F('{}', 'comments', 'Array'), F('{}', 'dependencies', 'Array'), F('{}', 'resultReport', 'Object')]],
  ['Attachment', 'Attachments', 'support', [PK, F('FK', 'task', 'ObjectId'), F('FK', 'uploadedBy', 'ObjectId'), F('', 'originalName', 'String'), F('', 'mimeType', 'String'), F('', 'size', 'Number'), F('', 'storageKey', 'String')]],
  ['Opt', 'OptimizationResults', 'algo', [PK, F('', 'algorithm', 'Enum'), F('', 'status', 'Enum'), F('FK', 'projectFilter', 'ObjectId'), F('FK', 'runBy', 'ObjectId'), F('', 'fitness', 'Number'), F('', 'isApplied', 'Boolean'), F('{}', 'assignments', 'Array'), F('{}', 'previousAssignments', 'Array'), F('{}', 'parameters', 'Object'), F('{}', 'metrics', 'Object')]],
];
const MK = { FK: 'ref', UK: 'unique', '{}': '{}' };
const lab = (x) => (MK[x.k] ? MK[x.k] + N + N : N.repeat(8)) + x.n + '\t' + x.t;
const classes = D.map(([id, name, color, fields]) => ({ id, name, color, fields, attrs: fields.map(lab), ops: [] }));
const probe = build({ name: 'p', erd: true, compact: true, classes: classes.map((c) => ({ ...c, attrs: [...c.attrs], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];
const pos = {}; const put = (i, x, y) => { pos[i] = { x, y }; };
const stack = (ids, x, y0, gap) => { let y = y0; for (const i of ids) { put(i, x, y); y += S(i).h + gap; } };
const colW = (a) => Math.max(...a.map((i) => S(i).w));
const row = (id, name) => { const c = classes.find((k) => k.id === id); const i = c.fields.findIndex((f) => f.n === name); if (i < 0) throw new Error(id + '.' + name); return (22 + 3 + (i + 0.5) * 15) / S(id).h; };

const col1 = ['RefreshToken', 'Notification', 'ActivityLog', 'WorkloadSnapshot'];
const col2 = ['User', 'Resource', 'Department'];
const col3 = ['Project', 'TaskGroup', 'Opt'];
const col4 = ['Task', 'RecurringTask'];
const col5 = ['Attachment', 'JobRun', 'CompanySetting'];
const X0 = 40;
const x2 = X0 + colW(col1) + 76, x3 = x2 + colW(col2) + 76, x4 = x3 + colW(col3) + 90, x5 = x4 + colW(col4) + 60;
stack(col1, X0, 28, 34); stack(col2, x2, 28, 40); stack(col3, x3, 28, 36); stack(col4, x4, 28, 40); stack(col5, x5, 28, 36);
const LX = x3 + colW(col3);
const R = (i) => pos[i].x + S(i).w, B = (i) => pos[i].y + S(i).h, CX = (i, fr = 0.5) => pos[i].x + S(i).w * fr;
// quan hệ: from.field (FK) → to._id ; fs/ts = cạnh gắn ; card = [phía FK, phía đích]
const ref = (from, field, to, fs, ts, o = {}) => ({ from, fs, fa: row(from, field), to, ts, ta: o.ta ?? row(to, '_id'), kind: 'nav', sm: 'N', tm: '1', ...o, ta: o.ta ?? row(to, '_id') });
const edges = [
  ref('RefreshToken', 'user', 'User', 'R', 'L'),
  ref('Notification', 'recipient', 'User', 'R', 'L', { mx: x2 - 26, ta: row('User', 'name') }),
  ref('ActivityLog', 'user', 'User', 'R', 'L', { mx: x2 - 44, ta: row('User', 'role') }),
  ref('WorkloadSnapshot', 'resource', 'Resource', 'R', 'L'),
  ref('Resource', 'user', 'User', 'T', 'B', { fa: 0.5, ta: 0.5, sm: '0..1' }),
  ref('Department', 'managers', 'User', 'L', 'L', { mx: x2 - 14, ta: row('User', 'isActive'), tm: 'N' }),
  ref('Resource', 'department', 'Department', 'B', 'T', { fa: 0.5, ta: 0.5, kind: 'dep', tm: '0..1' }),
  ref('Project', 'manager', 'User', 'L', 'R'),
  ref('Project', 'department', 'Department', 'L', 'R', { mx: x3 - 24 }),
  ref('TaskGroup', 'project', 'Project', 'T', 'B', { fa: 0.5, ta: 0.5 }),
  ref('Task', 'project', 'Project', 'L', 'R'),
  ref('Task', 'taskGroup', 'TaskGroup', 'L', 'R'),
  { from: 'Task', fs: 'T', loopTop: { a: 0.7, b: 0.92, h: 20 }, to: 'Task', ts: 'T', kind: 'nav', sm: 'N', tm: '0..1' },
  ref('Task', 'assignee', 'User', 'T', 'T', { fa: 0.3, ta: 0.6, pts: [[CX('Task', 0.3), 12], [CX('User', 0.6), 12]] }),
  ref('RecurringTask', 'project', 'Project', 'L', 'R', { mx: LX + 20 }),
  ref('RecurringTask', 'taskGroup', 'TaskGroup', 'L', 'R'),
  { from: 'Task', fs: 'B', fa: 0.5, to: 'RecurringTask', ts: 'T', ta: 0.5, kind: 'nav', sm: 'N', tm: '0..1' },
  ref('Attachment', 'task', 'Task', 'L', 'R'),
  ref('Opt', 'projectFilter', 'Project', 'R', 'R', { mx: LX + 40, ta: row('Project', 'status'), tm: '0..1' }),
  ref('Opt', 'assignments', 'Task', 'R', 'L', { mx: x4 - 34, ta: row('Task', 'endDate') }),
  ref('Opt', 'assignments', 'Resource', 'L', 'R', { mx: x3 - 46, fa: row('Opt', 'previousAssignments') }),
];
const classesAt = classes.map((c) => ({ id: c.id, name: c.name, color: c.color, attrs: c.attrs, ops: [], at: { ...pos[c.id] } }));
const maxY = Math.max(...Object.keys(pos).map((i) => B(i)));
const notes = [
  { x: X0, y: maxY + 30, text: 'Chú thích: _id = định danh của tài liệu; ref = trường ObjectId tham chiếu _id của collection khác (do ứng dụng/Mongoose quản lý, MongoDB không kiểm tra); unique = chỉ mục duy nhất (một số trường duy nhất trong phạm vi companyName); {} = mảng hoặc tài liệu nhúng; N / 1 / 0..1 = bội số; nét đứt = liên kết logic theo tên.' },
  { x: X0, y: maxY + 50, text: 'Trường companyName có ở hầu hết collection để tách dữ liệu từng công ty và liên kết logic với CompanySettings.companyName; các trường ref phụ (createdBy, followers, reviewers, uploadedBy, runBy…) có trong hộp nhưng không vẽ đường để đỡ rối.' },
];
module.exports = { name: 'erd-tong-the', erd: true, compact: true, title: '', y0: 28, minWidth: x5 + colW(col5) + 24, bottom: 0, classes: classesAt, columns: [], edges, notes: [] };
