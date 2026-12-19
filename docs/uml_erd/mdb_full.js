// ERD đầy đủ toàn bộ trường: sinh tự động từ schema Mongoose (server/src/models) qua full_rows.js
const { build } = require('../uml_class/lib');
const { models, rowsOf } = require('./full_rows');
const ID = { User: 'Users', RefreshToken: 'RefreshTokens', Notification: 'Notifications', ActivityLog: 'ActivityLogs', CompanySetting: 'CompanySettings', JobRun: 'JobRuns', Department: 'Departments', Resource: 'Resources', WorkloadSnapshot: 'WorkloadSnapshots', Project: 'Projects', TaskGroup: 'TaskGroups', RecurringTask: 'RecurringTasks', Task: 'Tasks', Attachment: 'Attachments', Opt: 'OptimizationResults' };
const MODEL = { Opt: 'OptimizationResult' };
const ROWS = {}; const classes = Object.keys(ID).map((id) => { const r = rowsOf(models[MODEL[id] || id]); ROWS[id] = r; return { id, name: models[MODEL[id] || id].coll, color: 'support', attrs: r.map((x) => ' ' + x.line.slice(1)), ops: [] }; });
const probe = build({ name: 'p', mdb: true, noicons: true, erd: true, compact: true, classes: classes.map((c) => ({ ...c, attrs: [...c.attrs], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];
const rf = (id, p) => { const i = ROWS[id].findIndex((r) => r.path === p); if (i < 0) throw new Error(id + '.' + p); return (22 + 3 + (i + 0.5) * 15) / S(id).h; };
const pos = {}; const colW = (a) => Math.max(...a.map((i) => S(i).w));
const stack = (ids, x, y0, gap) => { let y = y0; for (const i of ids) { pos[i] = { x, y }; y += S(i).h + gap; } };
const cols = [['RefreshToken', 'Notification', 'ActivityLog', 'WorkloadSnapshot', 'JobRun'], ['User', 'Resource'], ['TaskGroup', 'Project', 'Department', 'CompanySetting'], ['Attachment', 'RecurringTask'], ['Task'], ['Opt']];
const GAP = [130, 200, 170, 130, 100];
const X0 = 30, Y0 = 76; const X = [X0]; cols.forEach((c, i) => { if (i < 5) X.push(X[i] + colW(c) + GAP[i]); });
cols.forEach((c, i) => stack(c, X[i], Y0, 34));
const R = (i) => pos[i].x + S(i).w, B = (i) => pos[i].y + S(i).h;
const yAt = (id, p) => pos[id].y + S(id).h * rf(id, p), xAt = (id, fr) => pos[id].x + S(id).w * fr;
const gl = (k, step = 13) => (g) => X[g] - step * k;        // làn dọc trong khoảng trống bên trái cột g (g = chỉ số cột bên phải)
const maxBottom = Math.max(...Object.keys(pos).map(B));
const yb = (k) => maxBottom + 14 + 11 * k;
const edge = (from, fp, to, tp, fs, ts, o = {}) => ({ from, fs, fa: o.fa ?? rf(from, fp), to, ts, ta: o.ta ?? rf(to, tp), kind: 'er', sm: 'N', tm: '1', ...o });
const e = [];
const L2 = (k) => X[1] - 13 * k, L3 = (k) => X[2] - 13 * k, L4 = (k) => X[3] - 13 * k, L5 = (k) => X[4] - 13 * k, L6 = (k) => X[5] - 13 * k;
// Mỗi trường tham chiếu (ref) là MỘT đường: nguồn ở đúng dòng trường, đích ở dòng _id của collection được trỏ tới.
// Các trường cùng một cặp collection dùng chung một làn dây (như thanh bus), nên đường trùng nhau phía sau chỗ rẽ.
const longPath = (fromId, fromP, toId, laneStart, yK, laneEnd) => ({ ...edge(fromId, fromP, toId, '_id', 'L', 'R'), pts: [[laneStart, yAt(fromId, fromP)], [laneStart, yb(yK)], [laneEnd, yb(yK)], [laneEnd, yAt(toId, '_id')]] });
const uR = (fromId, fromP, toId, lane) => ({ ...edge(fromId, fromP, toId, '_id', 'R', 'R'), pts: [[lane, yAt(fromId, fromP)], [lane, yAt(toId, '_id')]] });
const viaTop = (fromId, fromP, lane1, yTop, lane2, toId) => ({ ...edge(fromId, fromP, toId, '_id', 'L', 'R'), pts: [[lane1, yAt(fromId, fromP)], [lane1, yTop], [lane2, yTop], [lane2, yAt(toId, '_id')]] });
const dx = (from, p, to, mx) => edge(from, p, to, '_id', 'R', 'L', { mx });       // cột trái -> cột phải (nguồn bên trái đích)
const sx = (from, p, to, mx) => edge(from, p, to, '_id', 'L', 'R', { mx });       // nguồn bên phải đích
const loop = (id, p, d) => ({ from: id, fs: 'R', fa: rf(id, p), to: id, ts: 'R', ta: rf(id, '_id'), loop: d, kind: 'er', sm: 'N', tm: '1' });
const ROUTE = {
  'RefreshToken>User': (p) => dx('RefreshToken', p, 'User', L2(1)),
  'Notification>User': (p) => dx('Notification', p, 'User', L2(2)),
  'ActivityLog>User': (p) => dx('ActivityLog', p, 'User', L2(3)),
  'WorkloadSnapshot>User': (p) => dx('WorkloadSnapshot', p, 'User', L2(4)),
  'WorkloadSnapshot>Resource': (p) => dx('WorkloadSnapshot', p, 'Resource', L2(5)),
  'Project>User': (p) => sx('Project', p, 'User', L3(1)),
  'TaskGroup>User': (p) => sx('TaskGroup', p, 'User', L3(2)),
  'Department>User': (p) => sx('Department', p, 'User', L3(3)),
  'Resource>User': (p) => uR('Resource', p, 'User', L3(10)),
  'TaskGroup>Project': (p) => uR('TaskGroup', p, 'Project', L4(7)),
  'Project>Department': (p) => uR('Project', p, 'Department', L4(8)),
  'RecurringTask>Project': (p) => sx('RecurringTask', p, 'Project', L4(1)),
  'RecurringTask>TaskGroup': (p) => sx('RecurringTask', p, 'TaskGroup', L4(2)),
  'RecurringTask>User': (p) => longPath('RecurringTask', p, 'User', L4(5), 1, L3(7)),
  'Attachment>Task': (p) => dx('Attachment', p, 'Task', L5(1)),
  'Attachment>User': (p) => viaTop('Attachment', p, L4(10), Y0 - 50, L3(12), 'User'),
  'Task>RecurringTask': (p) => sx('Task', p, 'RecurringTask', L5(2)),
  'Task>Project': (p) => longPath('Task', p, 'Project', L5(3), 2, L4(3)),
  'Task>TaskGroup': (p) => longPath('Task', p, 'TaskGroup', L5(4), 3, L4(4)),
  'Task>User': (p) => viaTop('Task', p, L5(5), Y0 - 34, L3(11), 'User'),
  'Task>Task': (p) => loop('Task', p, p === 'parentTask' ? 16 : 30),
  'OptimizationResult>Task': (p) => sx('Opt', p, 'Task', L6(1)),
  'OptimizationResult>Project': (p) => longPath('Opt', p, 'Project', L6(2), 4, L4(6)),
  'OptimizationResult>Resource': (p) => longPath('Opt', p, 'Resource', L6(3), 5, L3(8)),
  'OptimizationResult>User': (p) => longPath('Opt', p, 'User', L6(4), 6, L3(9)),
  'User>User': (p) => loop('User', p, 16),
};
for (const id of Object.keys(ID)) for (const r of ROWS[id]) if (r.refTo) {
  const k = (MODEL[id] || id) + '>' + r.refTo; if (!ROUTE[k]) throw new Error('thiếu route ' + k);
  e.push(ROUTE[k](r.path));
}
// Liên kết theo giá trị trường (không phải ref ObjectId)
e.push(edge('Resource', 'department', 'Department', 'name', 'R', 'L', { mx: L3(4) }));
e.push({ ...edge('CompanySetting', 'companyName', 'User', 'companyName', 'L', 'R', { sm: '1', tm: 'N' }), pts: [[L3(5), yAt('CompanySetting', 'companyName')], [L3(5), yAt('User', 'companyName')]] });
e.push({ ...edge('CompanySetting', 'companyName', 'Resource', 'companyName', 'L', 'R', { sm: '1', tm: 'N' }), pts: [[L3(6), yAt('CompanySetting', 'companyName')], [L3(6), yAt('Resource', 'companyName')]] });
e.push({ ...edge('CompanySetting', 'companyName', 'Department', 'companyName', 'R', 'R', { sm: '1', tm: 'N' }), pts: [[L4(9), yAt('CompanySetting', 'companyName')], [L4(9), yAt('Department', 'companyName')]] });
const W = R('Opt') + 30;
const lg = { x: X0, y: B('JobRun') + 40, w: Math.max(colW(cols[0]), 215) };
const items = [{ k: 'box', text: 'Collection' }, { k: 'many', text: 'Phía "nhiều" của quan hệ' }];
const legend = { ...lg, items, step: 24, h: 22 + 24 * items.length + 12 };
const classesAt = classes.map((c) => ({ id: c.id, name: c.name, color: c.color, attrs: c.attrs, ops: [], at: { ...pos[c.id] } }));
module.exports = { name: 'erd-mongodb-day-du', mdb: true, noicons: true, erd: true, compact: true, title: '', y0: Y0, minWidth: W, bottom: yb(6) - maxBottom + 6, classes: classesAt, columns: [], edges: e, notes: [], legend };
