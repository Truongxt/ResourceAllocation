// Sơ đồ cơ sở dữ liệu theo cách thể hiện "MongoDB view" của MongoDB Relational Migrator
// (https://www.mongodb.com/docs/relational-migrator/diagrams/understand-diagrams/):
//  - mỗi hộp là một collection, liệt kê trường kèm kiểu; tài liệu/mảng nhúng nằm ngay trong hộp cha;
//  - biểu tượng chìa khóa = _id, biểu tượng liên kết = trường tham chiếu collection khác;
//  - đường nối = quan hệ tham chiếu; chân chim = phía "nhiều"; gạch ngang = quan hệ một-một; collection tô xanh lá.
// Đối chiếu server/src/models/*.js
const { build } = require('../uml_class/lib');
const N = '\u00a0';
const K = (n, t = 'ObjectId') => `K ${n}\t${t}`;      // _id
const L = (n, t = 'ObjectId') => `L ${n}\t${t}`;      // trường tham chiếu
const E = (n, t) => `E ${n}\t${t}`;                   // mảng / tài liệu nhúng
const f = (n, t) => `  ${n}\t${t}`;                   // trường thường
const sub = (icon, n, t = 'ObjectId') => `${icon} ${N}${N}${N}${n}\t${t}`; // trường con trong tài liệu nhúng
const D = [
  ['User', 'Users', [K('_id'), f('email', 'String'), f('password', 'String'), f('name', 'String'), f('role', 'Enum'), f('avatar', 'String'), f('phone', 'String'), f('companyName', 'String'), f('jobTitle', 'String'), f('location', 'String'), L('manager'), f('isEmailVerified', 'Boolean'), f('twoFactorEnabled', 'Boolean'), E('twoFactorBackupCodes', 'Array'), f('lastLoginAt', 'Date'), f('isActive', 'Boolean'), f('isOwner', 'Boolean'), f('isGuest', 'Boolean'), E('appAdmins', 'Array'), E('specialGrants', 'Array')]],
  ['RefreshToken', 'RefreshTokens', [K('_id'), L('user'), f('tokenHash', 'String'), f('family', 'String'), f('expiresAt', 'Date'), f('revokedAt', 'Date'), f('userAgent', 'String'), f('ipAddress', 'String')]],
  ['Notification', 'Notifications', [K('_id'), L('recipient'), L('actor'), f('type', 'Enum'), f('title', 'String'), f('message', 'String'), f('entityType', 'Enum'), f('entityId', 'ObjectId'), f('link', 'String'), f('readAt', 'Date')]],
  ['ActivityLog', 'ActivityLogs', [K('_id'), L('user'), f('userName', 'String'), f('action', 'String'), f('entityType', 'Enum'), f('entityId', 'Mixed'), f('description', 'String'), f('details', 'Mixed'), f('ipAddress', 'String'), f('companyName', 'String'), f('createdAt', 'Date')]],
  ['CompanySetting', 'CompanySettings', [K('_id'), f('companyName', 'String'), f('createProjectPermission', 'Enum'), f('createDepartmentPermission', 'Enum')]],
  ['JobRun', 'JobRuns', [K('_id'), f('name', 'String'), f('status', 'Enum'), f('startedAt', 'Date'), f('finishedAt', 'Date'), f('result', 'Mixed'), f('error', 'String')]],
  ['Department', 'Departments', [K('_id'), f('name', 'String'), f('code', 'String'), f('companyName', 'String'), f('description', 'String'), f('color', 'String'), f('managerName', 'String'), L('managers', 'ObjectId[]'), f('isActive', 'Boolean')]],
  ['Resource', 'Resources', [K('_id'), L('user'), f('employeeId', 'String'), f('position', 'String'), f('department', 'String'), f('companyName', 'String'), E('skills', 'Array'), E('skillEvaluationHistory', 'Array'), f('maxCapacity', 'Number'), f('fte', 'Number'), f('hourlyRate', 'Number'), f('currentWorkload', 'Number'), f('availability', 'Enum'), E('unavailablePeriods', 'Array'), f('isActive', 'Boolean'), L('createdBy')]],
  ['WorkloadSnapshot', 'WorkloadSnapshots', [K('_id'), f('date', 'Date'), L('resource'), L('user'), f('companyName', 'String'), f('workload', 'Number'), f('capacity', 'Number'), f('utilization', 'Number'), f('openTasks', 'Number')]],
  ['Project', 'Projects', [K('_id'), f('name', 'String'), f('code', 'String'), f('description', 'String'), f('status', 'Enum'), f('priority', 'Enum'), f('kind', 'Enum'), f('startDate', 'Date'), f('endDate', 'Date'), f('budget', 'Number'), f('progress', 'Number'), L('manager'), E('members', 'Array'), sub('L', 'user'), f('tags', 'Array'), f('companyName', 'String'), L('createdBy'), L('department'), f('projectType', 'Enum'), f('isArchived', 'Boolean'), L('archivedBy'), f('isTemplate', 'Boolean'), E('customFields', 'Array'), E('permissions', 'Object'), E('failureConfig', 'Object'), E('reviewConfig', 'Object'), sub('L', 'reviewers', 'ObjectId[]')]],
  ['TaskGroup', 'TaskGroups', [K('_id'), f('name', 'String'), L('project'), f('color', 'String'), f('order', 'Number'), f('isOpen', 'Boolean'), f('companyName', 'String'), L('createdBy')]],
  ['RecurringTask', 'RecurringTasks', [K('_id'), f('title', 'String'), f('description', 'String'), L('project'), L('taskGroup'), L('assignee'), L('followers', 'ObjectId[]'), f('priority', 'Enum'), f('estimatedHours', 'Number'), E('checklist', 'Array'), E('subtasks', 'Array'), f('frequency', 'Enum'), f('interval', 'Number'), f('startDate', 'Date'), f('endDate', 'Date'), f('isActive', 'Boolean'), f('nextRunDate', 'Date'), f('companyName', 'String'), L('createdBy')]],
  ['Task', 'Tasks', [K('_id'), f('title', 'String'), f('description', 'String'), L('project'), L('taskGroup'), L('parentTask'), f('status', 'Enum'), f('priority', 'Enum'), f('difficulty', 'Enum'), f('startDate', 'Date'), f('endDate', 'Date'), f('estimatedHours', 'Number'), f('actualHours', 'Number'), f('progress', 'Number'), L('assignee'), L('followers', 'ObjectId[]'), E('checklist', 'Array'), E('comments', 'Array'), E('requiredSkills', 'Array'), E('dependencies', 'Array'), f('companyName', 'String'), L('createdBy'), E('customValues', 'Map'), E('resultReport', 'Object'), E('deadlineHistory', 'Array'), L('reviewers', 'ObjectId[]'), f('reviewDecision', 'Enum'), L('reviewedBy'), f('failureReason', 'String'), L('failedBy'), L('recurringTaskId')]],
  ['Attachment', 'Attachments', [K('_id'), L('task'), f('companyName', 'String'), f('originalName', 'String'), f('mimeType', 'String'), f('size', 'Number'), f('storageKey', 'String'), L('uploadedBy'), f('createdAt', 'Date')]],
  ['Opt', 'OptimizationResults', [K('_id'), f('algorithm', 'Enum'), f('status', 'Enum'), E('parameters', 'Object'), L('projectFilter'), f('taskCount', 'Number'), f('resourceCount', 'Number'), f('fitness', 'Number'), E('assignments', 'Array'), sub('L', 'task'), sub('L', 'resource'), E('metrics', 'Object'), E('convergenceHistory', 'Array'), E('constraintReport', 'Object'), E('domainReduction', 'Object'), f('executionTime', 'Number'), f('generations', 'Number'), f('isApplied', 'Boolean'), f('appliedAt', 'Date'), L('appliedBy'), E('previousAssignments', 'Array'), sub('L', 'task'), sub('L', 'previousAssignee'), f('isRolledBack', 'Boolean'), f('rolledBackAt', 'Date'), L('rolledBackBy'), f('errorMessage', 'String'), f('diagnostics', 'Array'), L('runBy'), f('companyName', 'String')]],
];
const classes = D.map(([id, name, attrs]) => ({ id, name, color: 'support', attrs, ops: [] }));
const probe = build({ name: 'p', mdb: true, erd: true, compact: true, classes: classes.map((c) => ({ ...c, attrs: [...c.attrs], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];
const pos = {}; const put = (i, x, y) => { pos[i] = { x, y }; };
const stack = (ids, x, y0, gap) => { let y = y0; for (const i of ids) { put(i, x, y); y += S(i).h + gap; } };
const colW = (a) => Math.max(...a.map((i) => S(i).w));
// phân số chiều cao của dòng thứ n (theo tên + thứ tự xuất hiện nth) trong hộp
const row = (id, name, nth = 0) => {
  const c = classes.find((k) => k.id === id); let i = -1, seen = 0;
  c.attrs.forEach((a, j) => { if (a.slice(2).replace(/\u00a0/g, '').split('\t')[0] === name) { if (seen === nth && i < 0) i = j; seen++; } });
  if (i < 0) throw new Error(id + '.' + name);
  return (22 + 3 + (i + 0.5) * 15) / S(id).h;
};

const col1 = ['RefreshToken', 'Notification', 'ActivityLog', 'WorkloadSnapshot'];
const col2 = ['User', 'Resource', 'Department'];
const col3 = ['Project', 'TaskGroup', 'JobRun', 'CompanySetting'];
const col4 = ['Task', 'RecurringTask'];
const col5 = ['Attachment', 'Opt'];
const X0 = 30, Y0 = 64;
const x2 = X0 + colW(col1) + 84, x3 = x2 + colW(col2) + 142, x4 = x3 + colW(col3) + 104, x5 = x4 + colW(col4) + 130;
stack(col1, X0, Y0, 30); stack(col2, x2, Y0, 34); stack(col3, x3, Y0, 34); stack(col4, x4, Y0, 34); stack(col5, x5, Y0, 34);
const R = (i) => pos[i].x + S(i).w, B = (i) => pos[i].y + S(i).h;

const mk = (from, field, to, fs, ts, o = {}) => ({ from, fs, fa: o.fa ?? row(from, field, o.nth || 0), to, ts, ta: o.ta ?? row(to, '_id'), kind: 'er', sm: 'N', tm: '1', ...o });
const edges = (typeof module !== 'undefined' && require('./mdb_edges.js'))({ mk, row, pos, S, R, B, x2, x3, x4, x5, X0, Y0 });
const maxY = Math.max(...Object.keys(pos).map((i) => B(i)));
const W = Math.max(R('Opt'), R('Attachment')) + 30;
const legend = { x: x5, y: B('Opt') + 40, w: S('Opt').w, h: 22 + 26 * 6 + 14, step: 24, items: [
  { k: 'box', text: 'Collection' }, { k: 'K', text: '_id của tài liệu' }, { k: 'L', text: 'Trường tham chiếu' }, { k: 'E', text: 'Mảng / tài liệu nhúng' }, { k: 'many', text: 'Phía "nhiều"' }, { k: 'one', text: 'Quan hệ một–một' }, { k: 'dash', text: 'Liên kết logic theo tên' },
] };
legend.h = 22 + 24 * legend.items.length + 12;
const classesAt = classes.map((c) => ({ id: c.id, name: c.name, color: c.color, attrs: c.attrs, ops: [], at: { ...pos[c.id] } }));
module.exports = { name: 'erd-mongodb', mdb: true, erd: true, compact: true, title: '', y0: Y0, minWidth: W, bottom: 44, classes: classesAt, columns: [], edges, notes: [], legend };
