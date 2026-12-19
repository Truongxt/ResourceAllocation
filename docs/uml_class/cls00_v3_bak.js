// Sơ đồ lớp tổng thể: gộp đủ 32 lớp (đủ thuộc tính, phương thức) của năm sơ đồ chi tiết cls01…cls05.
const { build } = require('./lib');
const src = {};
for (const f of ['cls01', 'cls02', 'cls03', 'cls04', 'cls05']) for (const c of require('./' + f).classes) if (!(c.stereo && /xem CLS/.test(c.stereo))) { const k = { ...c }; delete k.minW; delete k.at; src[k.id] = k; }
const ids = Object.keys(src);
const probe = build({ name: 'probe', classes: ids.map((i) => ({ ...src[i], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];
const colW = (a) => Math.max(...a.map((i) => S(i).w));

// ---- toạ độ: 6 cột + hàng dưới của Task ----
const pos = {};
const put = (i, x, y) => { pos[i] = { x, y }; };
const X0 = 44;
const c0 = ['LeavePeriod', 'Resource', 'Skill', 'WorkloadSnapshot', 'ActivityLog'];
const c1 = ['Company', 'Department', 'Session', 'Notification', 'JobRun'];
const c2 = ['User', 'Member', 'ProjectManager', 'Admin', 'Owner'];
const c3 = ['ProjectMember', 'Project', 'RecurringTask'];
const c4 = ['OptimizationAlgorithm', 'CSPSolver', 'GreedyAllocator', 'TaskGroup', 'Task'];
const c5 = ['BenchmarkRunner', 'GeneticAlgorithm', 'Report', 'OptimizationRun', 'Assignment'];
const x1 = X0 + colW(c0) + 70, x2 = x1 + colW(c1) + 70, x3 = x2 + colW(c2) + 48, x4 = x3 + colW(c3) + 48, x5 = x4 + colW(['Task', 'TaskGroup']) + 52;
const Y = {
  LeavePeriod: 20, Resource: 184, Skill: 492, WorkloadSnapshot: 692, ActivityLog: 880,
  Company: 20, Department: 248, Session: 400, Notification: 568, JobRun: 736,
  User: 20, Member: 320, ProjectManager: 508, Admin: 728, Owner: 948,
  ProjectMember: 60, Project: 200, RecurringTask: 636,
  OptimizationAlgorithm: 20, CSPSolver: 120, GreedyAllocator: 244, TaskGroup: 340, Task: 530,
  BenchmarkRunner: 20, GeneticAlgorithm: 140, Report: 324, OptimizationRun: 500, Assignment: 754,
};
c0.forEach((i) => put(i, X0, Y[i])); c1.forEach((i) => put(i, x1, Y[i])); c2.forEach((i) => put(i, x2, Y[i]));
c3.forEach((i) => put(i, x3, Y[i])); c4.forEach((i) => put(i, x4, Y[i])); c5.forEach((i) => put(i, x5, Y[i]));
// hàng dưới Task: ResultReport, Comment, ChecklistItem, Attachment
const rowY = Y.Task + S('Task').h + 52;
let bx = x4 - 100;
for (const i of ['ResultReport', 'Comment', 'ChecklistItem', 'Attachment']) { put(i, bx, rowY); bx += S(i).w + 24; }

const W = (i) => S(i).w, Hh = (i) => S(i).h;
const R = (i) => pos[i].x + W(i), B = (i) => pos[i].y + Hh(i), CX = (i, f = 0.5) => pos[i].x + W(i) * f, CY = (i, f = 0.5) => pos[i].y + Hh(i) * f;
const classes = ids.map((i) => ({ ...src[i], at: { ...pos[i] } }));
const rightMax = Math.max(...ids.map((i) => R(i)));
const LANE_TOP = 10, LANE_BOT = Math.max(...ids.map((i) => B(i))) + 24;
const uL = pos.User.x, laneR = rightMax + 16;

const edges = [
  // kế thừa
  { from: 'Member', fs: 'T', to: 'User', ts: 'B', align: true, kind: 'gen' },
  { from: 'ProjectManager', fs: 'T', to: 'Member', ts: 'B', align: true, kind: 'gen' },
  { from: 'Admin', fs: 'T', to: 'ProjectManager', ts: 'B', align: true, kind: 'gen' },
  { from: 'Owner', fs: 'T', to: 'Admin', ts: 'B', align: true, kind: 'gen' },
  // người dùng – tổ chức, phiên, thông báo, nhật ký
  { from: 'User', fs: 'L', fa: 0.26, to: 'Company', ts: 'R', align: true, kind: 'aggr', sm: '1', tm: '1' },
  { from: 'User', fs: 'L', fa: 0.88, to: 'Session', ts: 'R', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'User', fs: 'L', fa: 0.94, to: 'Notification', ts: 'R', ta: 0.5, mx: uL - 28, kind: 'assoc', sm: '1', tm: '0..*' },
  { from: 'User', fs: 'L', fa: 0.98, to: 'ActivityLog', ts: 'R', ta: 0.5, mx: uL - 14, kind: 'assoc', sm: '0..1', tm: '0..*' },
  { from: 'JobRun', fs: 'T', to: 'Notification', ts: 'B', align: true, kind: 'dep' },
  { from: 'Company', fs: 'B', to: 'Department', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  // nguồn lực
  { from: 'Resource', fs: 'R', to: 'Department', ts: 'L', align: true, kind: 'nav', sm: '*', tm: '0..1' },
  { from: 'Resource', fs: 'T', to: 'LeavePeriod', ts: 'B', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Resource', fs: 'B', to: 'Skill', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'WorkloadSnapshot', fs: 'R', fa: 0.5, to: 'Resource', ts: 'R', ta: 0.86, mx: R('Resource') + 14, kind: 'nav', sm: '*', tm: '1' },
  { from: 'User', fs: 'T', fa: 0.12, to: 'Resource', ts: 'L', ta: 0.2, pts: [[CX('User', 0.12), LANE_TOP], [10, LANE_TOP], [10, CY('Resource', 0.2)]], kind: 'assoc', sm: '1', tm: '0..1' },
  // dự án
  { from: 'ProjectManager', fs: 'R', to: 'Project', ts: 'L', align: true, kind: 'nav', sm: '0..*', tm: '1' },
  { from: 'ProjectMember', fs: 'L', to: 'Member', ts: 'R', ta: 0.5, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Project', fs: 'T', to: 'ProjectMember', ts: 'B', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'RecurringTask', fs: 'T', to: 'Project', ts: 'B', align: true, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Project', fs: 'R', to: 'TaskGroup', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'TaskGroup', fs: 'B', to: 'Task', ts: 'T', align: true, kind: 'assoc', sm: '0..1', tm: '0..*' },
  { from: 'RecurringTask', fs: 'R', to: 'Task', ts: 'L', align: true, kind: 'assoc', sm: '1', tm: '0..*' },
  // công việc
  { from: 'Task', fs: 'B', fa: 0.08, to: 'ResultReport', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..1' },
  { from: 'Task', fs: 'B', fa: 0.35, to: 'Comment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Task', fs: 'B', fa: 0.65, to: 'ChecklistItem', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Task', fs: 'B', fa: 0.92, to: 'Attachment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..20' },
  { from: 'Task', fs: 'T', loopTop: { a: 0.74, b: 0.95, h: 22 }, to: 'Task', ts: 'T', kind: 'nav', sm: '0..*', tm: '0..1' },
  // tối ưu hóa
  { from: 'BenchmarkRunner', fs: 'L', fa: 0.25, to: 'OptimizationAlgorithm', ts: 'R', ta: 0.3, kind: 'dep' },
  { from: 'CSPSolver', fs: 'T', to: 'OptimizationAlgorithm', ts: 'B', align: true, kind: 'gen' },
  { from: 'GreedyAllocator', fs: 'L', to: 'OptimizationAlgorithm', ts: 'L', ta: 0.5, pts: [[x4 - 20, CY('GreedyAllocator')], [x4 - 20, CY('OptimizationAlgorithm')]], kind: 'gen' },
  { from: 'GeneticAlgorithm', fs: 'L', fa: 0.15, to: 'OptimizationAlgorithm', ts: 'R', ta: 0.8, pts: [[x5 - 22, pos.GeneticAlgorithm.y + Hh('GeneticAlgorithm') * 0.15], [x5 - 22, CY('OptimizationAlgorithm', 0.8)]], kind: 'gen' },
  { from: 'OptimizationRun', fs: 'R', fa: 0.12, to: 'OptimizationAlgorithm', ts: 'T', ta: 0.5, pts: [[laneR - 8, pos.OptimizationRun.y + Hh('OptimizationRun') * 0.12], [laneR - 8, 6], [CX('OptimizationAlgorithm'), 6]], kind: 'nav', sm: '*', tm: '1' },
  { from: 'OptimizationRun', fs: 'T', to: 'Report', ts: 'B', align: true, kind: 'dep' },
  { from: 'OptimizationRun', fs: 'B', to: 'Assignment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Assignment', fs: 'L', to: 'Task', ts: 'R', align: true, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Assignment', fs: 'R', fa: 0.5, to: 'Resource', ts: 'L', ta: 0.9, pts: [[laneR, CY('Assignment')], [laneR, LANE_BOT], [20, LANE_BOT], [20, CY('Resource', 0.9)]], kind: 'nav', sm: '*', tm: '1' },
];
module.exports = { name: 'cls00-tong-the', title: '', y0: 20, minWidth: Math.ceil(laneR + 24), bottom: 0, classes, columns: [], edges, notes: [] };
