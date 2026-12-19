// Sơ đồ lớp tổng thể: gộp đủ 32 lớp (đủ thuộc tính, phương thức) của năm sơ đồ chi tiết cls01…cls05.
const { build } = require('./lib');
const src = {};
for (const f of ['cls01', 'cls02', 'cls03', 'cls04', 'cls05']) for (const c of require('./' + f).classes) if (!(c.stereo && /xem CLS/.test(c.stereo))) { const k = { ...c }; delete k.minW; delete k.at; src[k.id] = k; }
const ids = Object.keys(src);
const probe = build({ name: 'probe', classes: ids.map((i) => ({ ...src[i], at: { x: 0, y: 0 } })), columns: [], edges: [] }).C;
const S = (i) => probe[i];

// cột (trái → phải) và toạ độ y từng lớp
const COLS = [
  { x0: 36, ys: { LeavePeriod: 20, Resource: 184, Skill: 492, WorkloadSnapshot: 692 } },
  { ys: { Company: 20, Department: 248, Session: 400, Notification: 568, JobRun: 736, ActivityLog: 904 } },
  { ys: { User: 20, Member: 320, ProjectManager: 508, Admin: 728, Owner: 948 } },
  { ys: { ProjectMember: 320, Project: 470, RecurringTask: 892 } },
  { ys: { GeneticAlgorithm: 150, TaskGroup: 504, Task: 692, Comment: 1088, ChecklistItem: 1088 } },
  { ys: { BenchmarkRunner: 20, CSPSolver: 150, ResultReport: 692, Attachment: 920 } },
  { ys: { OptimizationAlgorithm: 20, GreedyAllocator: 150, Report: 390, OptimizationRun: 584, Assignment: 852 } },
];
const GAP = [44, 70, 48, 48, 52, 36];   // khe giữa các cột (cột 1–2 rộng hơn để chừa làn)
const pos = {};
let x = COLS[0].x0;
COLS.forEach((col, ci) => {
  const w = Math.max(...Object.keys(col.ys).map((i) => S(i).w));
  col.x = x; col.w = w;
  for (const [i, y] of Object.entries(col.ys)) pos[i] = { x, y };
  x += w + (GAP[ci] ?? 0);
});
pos.ChecklistItem.x = pos.Comment.x + S('Comment').w + 24;
const W = (i) => S(i).w, Hh = (i) => S(i).h;
const R = (i) => pos[i].x + W(i), B = (i) => pos[i].y + Hh(i), CX = (i, f = 0.5) => pos[i].x + W(i) * f, CY = (i, f = 0.5) => pos[i].y + Hh(i) * f;
const classes = ids.map((i) => ({ ...src[i], at: { ...pos[i] } }));
const bottom = Math.max(...ids.map((i) => B(i)));
const LANE_TOP = 10, LANE_BOT = Math.max(B('Comment'), B('ActivityLog')) + 26;
const gx = R('ActivityLog') + 0;           // mép phải cột 1
const lane = (n) => R('User') + 0;          // chưa dùng
const uL = pos.User.x;                      // mép trái User
const c1R = R('Company');                   // mép phải rộng nhất cột 1 (Company là hộp rộng nhất)
const rightEdge = Math.max(R('OptimizationAlgorithm'), R('GreedyAllocator'), R('OptimizationRun'), R('Report'), R('Assignment'));

const edges = [
  // kế thừa
  { from: 'Member', fs: 'T', to: 'User', ts: 'B', align: true, kind: 'gen' },
  { from: 'ProjectManager', fs: 'T', to: 'Member', ts: 'B', align: true, kind: 'gen' },
  { from: 'Admin', fs: 'T', to: 'ProjectManager', ts: 'B', align: true, kind: 'gen' },
  { from: 'Owner', fs: 'T', to: 'Admin', ts: 'B', align: true, kind: 'gen' },
  // người dùng ↔ tổ chức, phiên, thông báo, nhật ký (làn nằm trong khe cột 1–2)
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
  { from: 'ProjectMember', fs: 'L', to: 'Member', ts: 'R', align: true, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Project', fs: 'T', to: 'ProjectMember', ts: 'B', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'RecurringTask', fs: 'T', to: 'Project', ts: 'B', align: true, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Project', fs: 'R', to: 'TaskGroup', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'TaskGroup', fs: 'B', to: 'Task', ts: 'T', align: true, kind: 'assoc', sm: '0..1', tm: '0..*' },
  { from: 'RecurringTask', fs: 'R', to: 'Task', ts: 'L', align: true, alignTa: 0.94, kind: 'assoc', sm: '1', tm: '0..*' },
  // công việc
  { from: 'Task', fs: 'R', to: 'ResultReport', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..1' },
  { from: 'Task', fs: 'R', to: 'Attachment', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..20' },
  { from: 'Task', fs: 'B', fa: 0.3, to: 'Comment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Task', fs: 'B', fa: 0.8, to: 'ChecklistItem', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Task', fs: 'T', loopTop: { a: 0.74, b: 0.95, h: 22 }, to: 'Task', ts: 'T', kind: 'nav', sm: '0..*', tm: '0..1' },
  // tối ưu hóa
  { from: 'BenchmarkRunner', fs: 'R', to: 'OptimizationAlgorithm', ts: 'L', align: true, kind: 'dep' },
  { from: 'GreedyAllocator', fs: 'T', to: 'OptimizationAlgorithm', ts: 'B', align: true, kind: 'gen' },
  { from: 'CSPSolver', fs: 'T', to: 'OptimizationAlgorithm', ts: 'B', ta: 0.2, pts: [[CX('CSPSolver'), 134], [CX('OptimizationAlgorithm', 0.2), 134]], kind: 'gen' },
  { from: 'GeneticAlgorithm', fs: 'T', to: 'OptimizationAlgorithm', ts: 'B', ta: 0.1, pts: [[CX('GeneticAlgorithm'), 118], [CX('OptimizationAlgorithm', 0.1), 118]], kind: 'gen' },
  { from: 'GeneticAlgorithm', fs: 'R', to: 'CSPSolver', ts: 'L', align: true, kind: 'dep' },
  { from: 'OptimizationRun', fs: 'R', fa: 0.3, to: 'OptimizationAlgorithm', ts: 'R', ta: 0.5, pts: [[rightEdge + 24, CY('OptimizationRun', 0.3)], [rightEdge + 24, CY('OptimizationAlgorithm')]], kind: 'nav', sm: '*', tm: '1' },
  { from: 'OptimizationRun', fs: 'T', to: 'Report', ts: 'B', align: true, kind: 'dep' },
  { from: 'OptimizationRun', fs: 'B', to: 'Assignment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  { from: 'Assignment', fs: 'L', to: 'Task', ts: 'R', align: true, kind: 'nav', sm: '*', tm: '1' },
  { from: 'Assignment', fs: 'B', fa: 0.3, to: 'Resource', ts: 'L', ta: 0.9, pts: [[CX('Assignment', 0.3), LANE_BOT], [18, LANE_BOT], [18, CY('Resource', 0.9)]], kind: 'nav', sm: '*', tm: '1' },
];
module.exports = { name: 'cls00-tong-the', title: '', y0: 20, minWidth: Math.ceil(rightEdge + 60), bottom: 0, classes, columns: [], edges, notes: [] };
