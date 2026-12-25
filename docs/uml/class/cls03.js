// CLS-03 — Công việc (UC-06, UC-07, UC-17, UC-21, UC-24, UC-25)
module.exports = {
  name: 'cls03-cong-viec', title: '', y0: 20,
  classes: [
    { id: 'Member', name: 'Member', stereo: 'xem CLS-01', color: 'ref', at: { x: 20, y: 20 }, attrs: [], ops: [] },
    { id: 'Task', name: 'Task', minW: 218, color: 'core', at: { x: 20, y: 190 }, attrs: ['- title: String', '- description: String', '- status: TaskStatus', '- priority: Priority', '- startDate: Date', '- endDate: Date', '- estimatedHours: Number', '- actualHours: Number', '- progress: Number'], ops: ['+ create(): Task', '+ assign(user): void', '+ updateProgress(percent): void', '+ changeStatus(status): void', '+ changeDeadline(date): void', '+ addDependency(task): void', '+ addSubtask(task): void', '+ moveToGroup(group): void', '+ reassign(user): void', '+ addFollower(user): void'] },
    { id: 'ResultReport', name: 'ResultReport', minW: 212, color: 'embedded', at: { x: 326, y: 190 }, attrs: ['- summary: String', '- actualHours: Number', '- submittedAt: Date', '- approvedAt: Date'], ops: ['+ submit(): void', '+ approve(): void', '+ reject(reason: String): void'] },
    { id: 'Attachment', name: 'Attachment', minW: 212, color: 'embedded', at: { x: 326, y: 370 }, attrs: ['- originalName: String', '- mimeType: String', '- size: Number'], ops: ['+ upload(file): void', '+ download(): File', '+ remove(): void'] },
    { id: 'Comment', name: 'Comment', color: 'embedded', at: { x: 20, y: 600 }, attrs: ['- content: String', '- createdAt: Date'], ops: ['+ post(): void', '+ remove(): void'] },
    { id: 'ChecklistItem', name: 'ChecklistItem', color: 'embedded', at: { x: 200, y: 600 }, attrs: ['- title: String', '- isCompleted: Boolean'], ops: ['+ toggle(): void'] },
  ],
  columns: [],
  edges: [
    { from: 'Task', fs: 'T', fa: 0.25, to: 'Member', ts: 'B', align: true, kind: 'nav', name: 'người thực hiện', sm: '*', tm: '0..1' },
    { from: 'Task', fs: 'T', loopTop: { a: 0.74, b: 0.95, h: 26 }, to: 'Task', ts: 'T', kind: 'nav', name: 'công việc con', sm: '0..*', tm: '0..1' },
    { from: 'Task', fs: 'R', to: 'ResultReport', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..1' },
    { from: 'Task', fs: 'R', to: 'Attachment', ts: 'L', align: true, kind: 'comp', sm: '1', tm: '0..20' },
    { from: 'Task', fs: 'B', to: 'Comment', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
    { from: 'Task', fs: 'B', to: 'ChecklistItem', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
  ],
  notes: [],
};
