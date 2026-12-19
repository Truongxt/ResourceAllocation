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
// Mọi đường: đầu nguồn ở đúng dòng của trường tham chiếu, đầu đích ở dòng _id (hoặc trường có giá trị trùng, với liên kết theo giá trị).
const longPath = (fromId, fromP, toId, toP, laneStart, yK, laneEnd, o = {}) => ({ ...edge(fromId, fromP, toId, toP, 'L', 'R', o), pts: [[laneStart, yAt(fromId, fromP)], [laneStart, yb(yK)], [laneEnd, yb(yK)], [laneEnd, yAt(toId, toP)]] });
const uR = (fromId, fromP, toId, toP, lane, o = {}) => ({ ...edge(fromId, fromP, toId, toP, 'R', 'R', o), pts: [[lane, yAt(fromId, fromP)], [lane, yAt(toId, toP)]] });
const viaTop = (fromId, fromP, lane1, yTop, lane2, toId, toP, o = {}) => ({ ...edge(fromId, fromP, toId, toP, 'L', 'R', o), pts: [[lane1, yAt(fromId, fromP)], [lane1, yTop], [lane2, yTop], [lane2, yAt(toId, toP)]] });
// cột 1 -> cột 2
e.push(edge('RefreshToken', 'user', 'User', '_id', 'R', 'L', { mx: L2(1) }));
e.push(edge('Notification', 'recipient', 'User', '_id', 'R', 'L', { mx: L2(2) }));
e.push(edge('ActivityLog', 'user', 'User', '_id', 'R', 'L', { mx: L2(3) }));
e.push(edge('WorkloadSnapshot', 'user', 'User', '_id', 'R', 'L', { mx: L2(4) }));
e.push(edge('WorkloadSnapshot', 'resource', 'Resource', '_id', 'R', 'L', { mx: L2(5) }));
// cột 3 -> cột 2
e.push(edge('Project', 'manager', 'User', '_id', 'L', 'R', { mx: L3(1) }));
e.push(edge('TaskGroup', 'createdBy', 'User', '_id', 'L', 'R', { mx: L3(2) }));
e.push(edge('Department', 'managers', 'User', '_id', 'L', 'R', { mx: L3(3), tm: 'N' }));
e.push(edge('Resource', 'department', 'Department', 'name', 'R', 'L', { mx: L3(4) }));
e.push({ ...edge('CompanySetting', 'companyName', 'User', 'companyName', 'L', 'R', { sm: '1', tm: 'N' }), pts: [[L3(5), yAt('CompanySetting', 'companyName')], [L3(5), yAt('User', 'companyName')]] });
e.push({ ...edge('CompanySetting', 'companyName', 'Resource', 'companyName', 'L', 'R', { sm: '1', tm: 'N' }), pts: [[L3(6), yAt('CompanySetting', 'companyName')], [L3(6), yAt('Resource', 'companyName')]] });
// cùng cột (đi vòng bên phải, vẫn nối đúng dòng trường)
e.push(uR('CompanySetting', 'companyName', 'Department', 'companyName', L4(9), { sm: '1', tm: 'N' }));
e.push(uR('TaskGroup', 'project', 'Project', '_id', L4(7)));
e.push(uR('Project', 'department', 'Department', '_id', L4(8)));
e.push(uR('Resource', 'user', 'User', '_id', L3(10)));
// cột 4 -> cột 3
e.push(edge('RecurringTask', 'project', 'Project', '_id', 'L', 'R', { mx: L4(1) }));
e.push(edge('RecurringTask', 'taskGroup', 'TaskGroup', '_id', 'L', 'R', { mx: L4(2) }));
e.push(longPath('RecurringTask', 'assignee', 'User', '_id', L4(5), 1, L3(7)));
// cột 5 (Task)
e.push(edge('Attachment', 'task', 'Task', '_id', 'R', 'L', { mx: L5(1) }));
e.push(edge('Task', 'recurringTaskId', 'RecurringTask', '_id', 'L', 'R', { mx: L5(2) }));
e.push(longPath('Task', 'project', 'Project', '_id', L5(3), 2, L4(3)));
e.push(longPath('Task', 'taskGroup', 'TaskGroup', '_id', L5(4), 3, L4(4)));
e.push({ from: 'Task', fs: 'R', fa: rf('Task', 'parentTask'), to: 'Task', ts: 'R', ta: rf('Task', '_id'), loop: 16, kind: 'er', sm: 'N', tm: '1' });
e.push(viaTop('Task', 'assignee', L5(5), Y0 - 34, L3(11), 'User', '_id'));
e.push(viaTop('Attachment', 'uploadedBy', L4(10), Y0 - 50, L3(12), 'User', '_id'));
// cột 6 (Opt)
e.push(edge('Opt', 'assignments.task', 'Task', '_id', 'L', 'R', { mx: L6(1) }));
e.push(longPath('Opt', 'projectFilter', 'Project', '_id', L6(2), 4, L4(6)));
e.push(longPath('Opt', 'assignments.resource', 'Resource', '_id', L6(3), 5, L3(8)));
e.push(longPath('Opt', 'runBy', 'User', '_id', L6(4), 6, L3(9)));
e.push({ from: 'User', fs: 'R', fa: rf('User', 'manager'), to: 'User', ts: 'R', ta: rf('User', '_id'), loop: 16, kind: 'er', sm: 'N', tm: '1' });
const W = R('Opt') + 30;
const lg = { x: X0, y: B('JobRun') + 40, w: Math.max(colW(cols[0]), 215) };
const items = [{ k: 'box', text: 'Collection' }, { k: 'many', text: 'Phía "nhiều" của quan hệ' }];
const legend = { ...lg, items, step: 24, h: 22 + 24 * items.length + 12 };
const classesAt = classes.map((c) => ({ id: c.id, name: c.name, color: c.color, attrs: c.attrs, ops: [], at: { ...pos[c.id] } }));
module.exports = { name: 'erd-mongodb-day-du', mdb: true, noicons: true, erd: true, compact: true, title: '', y0: Y0, minWidth: W, bottom: yb(6) - maxBottom + 6, classes: classesAt, columns: [], edges: e, notes: [], legend };
