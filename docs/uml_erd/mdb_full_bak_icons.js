// ERD đầy đủ toàn bộ trường: sinh tự động từ schema Mongoose (server/src/models) qua full_rows.js
const { build } = require('../uml_class/lib');
const { models, rowsOf } = require('./full_rows');
const ID = { User: 'Users', RefreshToken: 'RefreshTokens', Notification: 'Notifications', ActivityLog: 'ActivityLogs', CompanySetting: 'CompanySettings', JobRun: 'JobRuns', Department: 'Departments', Resource: 'Resources', WorkloadSnapshot: 'WorkloadSnapshots', Project: 'Projects', TaskGroup: 'TaskGroups', RecurringTask: 'RecurringTasks', Task: 'Tasks', Attachment: 'Attachments', Opt: 'OptimizationResults' };
const MODEL = { Opt: 'OptimizationResult' };
const ROWS = {}; const classes = Object.keys(ID).map((id) => { const r = rowsOf(models[MODEL[id] || id]); ROWS[id] = r; return { id, name: ID[id], color: 'support', attrs: r.map((x) => x.line), ops: [] }; });
const probe = build({ name: 'p', mdb: true, erd: true, compact: true, classes: classes.map((c) => ({ ...c, attrs: [...c.attrs], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];
const rf = (id, p) => { const i = ROWS[id].findIndex((r) => r.path === p); if (i < 0) throw new Error(id + '.' + p); return (22 + 3 + (i + 0.5) * 15) / S(id).h; };
const pos = {}; const colW = (a) => Math.max(...a.map((i) => S(i).w));
const stack = (ids, x, y0, gap) => { let y = y0; for (const i of ids) { pos[i] = { x, y }; y += S(i).h + gap; } };
const cols = [['RefreshToken', 'Notification', 'ActivityLog', 'WorkloadSnapshot', 'JobRun'], ['User', 'Resource'], ['TaskGroup', 'Project', 'Department', 'CompanySetting'], ['Attachment', 'RecurringTask'], ['Task'], ['Opt']];
const GAP = [130, 140, 120, 130, 100];
const X0 = 30, Y0 = 76; const X = [X0]; cols.forEach((c, i) => { if (i < 5) X.push(X[i] + colW(c) + GAP[i]); });
cols.forEach((c, i) => stack(c, X[i], Y0, 34));
const R = (i) => pos[i].x + S(i).w, B = (i) => pos[i].y + S(i).h;
const yAt = (id, p) => pos[id].y + S(id).h * rf(id, p), xAt = (id, fr) => pos[id].x + S(id).w * fr;
const gl = (k, step = 13) => (g) => X[g] - step * k;        // làn dọc trong khoảng trống bên trái cột g (g = chỉ số cột bên phải)
const maxBottom = Math.max(...Object.keys(pos).map(B));
const yb = (k) => maxBottom + 14 + 11 * k;
const edge = (from, fp, to, tp, fs, ts, o = {}) => ({ from, fs, fa: o.fa ?? rf(from, fp), to, ts, ta: o.ta ?? rf(to, tp), kind: 'er', sm: 'N', tm: '1', ...o });
const e = [];
// cột 1 -> cột 2 (khoảng trống 1: lane vào cột 2 = X[1]-…)
const L2 = (k) => X[1] - 13 * k, L3 = (k) => X[2] - 13 * k, L4 = (k) => X[3] - 13 * k, L5 = (k) => X[4] - 13 * k, L6 = (k) => X[5] - 13 * k;
e.push(edge('RefreshToken', '_id'.replace('_id', 'user'), 'User', '_id', 'R', 'L', { mx: L2(1) }));
e.push(edge('Notification', 'recipient', 'User', 'email', 'R', 'L', { mx: L2(2) }));
e.push(edge('ActivityLog', 'user', 'User', 'password', 'R', 'L', { mx: L2(3) }));
e.push(edge('WorkloadSnapshot', 'user', 'User', 'name', 'R', 'L', { mx: L2(4) }));
e.push(edge('WorkloadSnapshot', 'resource', 'Resource', '_id', 'R', 'L', { mx: L2(5) }));
// cột 3 -> cột 2
e.push(edge('Project', 'manager', 'User', 'avatar', 'L', 'R', { mx: L3(1) }));
e.push(edge('TaskGroup', 'createdBy', 'User', 'phone', 'L', 'R', { mx: L3(2) }));
e.push(edge('Department', 'managers', 'User', 'role', 'L', 'R', { mx: L3(3), tm: 'N' }));
e.push(edge('Resource', 'department', 'Department', '_id', 'R', 'L', { mx: L3(4), dash: true }));
e.push({ ...edge('CompanySetting', 'companyName', 'User', 'companyName', 'L', 'R', { dash: true, sm: '1', tm: 'N' }), pts: [[L3(5), yAt('CompanySetting', 'companyName')], [L3(5), yAt('User', 'companyName')]] });
e.push({ ...edge('CompanySetting', 'companyName', 'Resource', 'companyName', 'L', 'R', { dash: true, sm: '1', tm: 'N' }), pts: [[L3(6), yAt('CompanySetting', 'companyName')], [L3(6), yAt('Resource', 'companyName')]] });
e.push(edge('CompanySetting', 'companyName', 'Department', 'companyName', 'T', 'B', { dash: true, sm: '1', tm: 'N', fa: 0.3, ta: 0.3 }));
// trong cột 3
e.push(edge('TaskGroup', 'project', 'Project', '_id', 'B', 'T', { fa: 0.5, ta: 0.5 }));
e.push(edge('Project', 'department', 'Department', '_id', 'B', 'T', { fa: 0.5, ta: 0.5 }));
// trong cột 2
e.push(edge('Resource', 'user', 'User', '_id', 'T', 'B', { fa: 0.5, ta: 0.5, sm: '1', tm: '1' }));
// cột 4 -> cột 3
e.push(edge('RecurringTask', 'project', 'Project', 'name', 'L', 'R', { mx: L4(1) }));
e.push(edge('RecurringTask', 'taskGroup', 'TaskGroup', 'name', 'L', 'R', { mx: L4(2) }));
// RecurringTask.assignee -> User (đi vòng phía dưới)
const longPath = (fromId, fromP, toId, toP, laneStart, yK, laneEnd, o = {}) => ({ ...edge(fromId, fromP, toId, toP, 'L', 'R', o), pts: [[laneStart, yAt(fromId, fromP)], [laneStart, yb(yK)], [laneEnd, yb(yK)], [laneEnd, yAt(toId, toP)]] });
e.push(longPath('RecurringTask', 'assignee', 'User', 'jobTitle', L4(5), 1, L3(7)));
// cột 5 (Task)
e.push(edge('Attachment', 'task', 'Task', '_id', 'R', 'L', { mx: L5(1) }));
e.push(edge('Task', 'recurringTaskId', 'RecurringTask', '_id', 'L', 'R', { mx: L5(2) }));
e.push(longPath('Task', 'project', 'Project', 'code', L5(3), 2, L4(3)));
e.push(longPath('Task', 'taskGroup', 'TaskGroup', 'color', L5(4), 3, L4(4)));
e.push({ from: 'Task', fs: 'T', loopTop: { a: 0.7, b: 0.92, h: 20 }, to: 'Task', ts: 'T', kind: 'er', sm: 'N', tm: '1' });
e.push({ ...edge('Task', 'assignee', 'User', 'email', 'T', 'T', { fa: 0.3, ta: 0.55 }), pts: [[xAt('Task', 0.3), Y0 - 34], [xAt('User', 0.55), Y0 - 34]] });
e.push({ ...edge('Attachment', 'uploadedBy', 'User', 'avatar', 'T', 'T', { fa: 0.5, ta: 0.8 }), pts: [[xAt('Attachment', 0.5), Y0 - 50], [xAt('User', 0.8), Y0 - 50]] });
// cột 6 (Opt)
e.push(edge('Opt', 'assignments.task', 'Task', 'title', 'L', 'R', { mx: L6(1) }));
e.push(longPath('Opt', 'projectFilter', 'Project', 'endDate', L6(2), 4, L4(6)));
e.push(longPath('Opt', 'assignments.resource', 'Resource', 'employeeId', L6(3), 5, L3(8)));
e.push(longPath('Opt', 'runBy', 'User', 'location', L6(4), 6, L3(9)));
e.push({ from: 'User', fs: 'R', fa: rf('User', 'manager'), to: 'User', ts: 'R', ta: rf('User', 'isActive'), loop: 16, kind: 'er', sm: 'N', tm: '1' });
const W = R('Opt') + 30;
const lg = { x: X0, y: B('JobRun') + 40, w: Math.max(colW(cols[0]), 215) };
const items = [{ k: 'box', text: 'Collection' }, { k: 'K', text: '_id của tài liệu' }, { k: 'L', text: 'Trường tham chiếu' }, { k: 'E', text: 'Mảng / tài liệu nhúng' }, { k: 'many', text: 'Phía "nhiều"' }, { k: 'one', text: 'Quan hệ một–một' }, { k: 'dash', text: 'Liên kết logic' }];
const legend = { ...lg, items, step: 24, h: 22 + 24 * items.length + 12 };
const classesAt = classes.map((c) => ({ id: c.id, name: c.name, color: c.color, attrs: c.attrs, ops: [], at: { ...pos[c.id] } }));
module.exports = { name: 'erd-mongodb-day-du', mdb: true, erd: true, compact: true, title: '', y0: Y0, minWidth: W, bottom: yb(6) - maxBottom + 6, classes: classesAt, columns: [], edges: e, notes: [], legend };
