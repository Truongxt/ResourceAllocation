// CLS-02 — Dự án (UC-18…UC-25, UC-47)
module.exports = {
  name: 'cls02-du-an', title: '', y0: 20,
  classes: [
    { id: 'ProjectManager', name: 'ProjectManager', stereo: 'xem CLS-01', color: 'ref', at: { x: 20, y: 20 }, attrs: [], ops: [] },
    { id: 'Department', name: 'Department', stereo: 'xem CLS-04', color: 'ref', at: { x: 190, y: 20 }, attrs: [], ops: [] },
    { id: 'Project', name: 'Project', minW: 250, color: 'core', at: { x: 20, y: 170 }, attrs: ['- name: String', '- code: String', '- status: ProjectStatus', '- priority: Priority', '- startDate: Date', '- endDate: Date', '- budget: Number', '- progress: Number', '- isArchived: Boolean', '- isTemplate: Boolean'], ops: ['+ create(): Project', '+ update(): void', '+ addMember(user, role): void', '+ removeMember(user): void', '+ setPermissions(): void', '+ archive(): void', '+ duplicate(): Project', '+ createFromTemplate(): Project', '+ defineCustomFields(): void', '+ importTasksFromExcel(file): Task[]', '+ bulkReassign(from, to): void', '+ viewGantt(): Chart'] },
    { id: 'ProjectMember', name: 'ProjectMember', color: 'embedded', at: { x: 340, y: 170 }, attrs: ['- role: String', '- allocation: Number', '- joinedAt: Date'], ops: ['+ changeRole(role): void'] },
    { id: 'Member', name: 'Member', stereo: 'xem CLS-01', color: 'ref', at: { x: 340, y: 330 }, attrs: [], ops: [] },
    { id: 'TaskGroup', name: 'TaskGroup', minW: 212, color: 'core', at: { x: 340, y: 460 }, attrs: ['- name: String', '- color: String', '- order: Number'], ops: ['+ create(): TaskGroup', '+ rename(name: String): void', '+ reorder(order: Number): void'] },
    { id: 'Task', name: 'Task', stereo: 'xem CLS-03', color: 'ref', at: { x: 340, y: 660 }, attrs: [], ops: [] },
    { id: 'RecurringTask', name: 'RecurringTask', color: 'core', at: { x: 20, y: 640 }, attrs: ['- title: String', '- frequency: Frequency', '- interval: Number', '- nextRunDate: Date', '- isActive: Boolean'], ops: ['+ schedule(): void', '+ previewDates(): Date[]', '+ generateTask(): Task', '+ pause(): void'] },
  ],
  columns: [],
  edges: [
    { from: 'ProjectManager', fs: 'B', to: 'Project', ts: 'T', align: true, kind: 'nav', name: 'quản lý', sm: '0..*', tm: '1' },
    { from: 'Department', fs: 'B', to: 'Project', ts: 'T', align: true, kind: 'assoc', sm: '0..1', tm: '0..*' },
    { from: 'Project', fs: 'R', to: 'ProjectMember', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..*' },
    { from: 'ProjectMember', fs: 'B', to: 'Member', ts: 'T', align: true, kind: 'nav', name: 'là', sm: '*', tm: '1' },
    { from: 'Project', fs: 'R', fa: 0.88, to: 'TaskGroup', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..*' },
    { from: 'TaskGroup', fs: 'B', to: 'Task', ts: 'T', align: true, kind: 'assoc', name: 'chứa', sm: '0..1', tm: '0..*' },
    { from: 'RecurringTask', fs: 'T', to: 'Project', ts: 'B', align: true, kind: 'nav', name: 'thuộc', sm: '*', tm: '1' },
    { from: 'RecurringTask', fs: 'R', to: 'Task', ts: 'L', align: true, kind: 'assoc', name: 'sinh ra', sm: '1', tm: '0..*' },
  ],
  notes: [],
};
