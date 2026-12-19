// CLS-01A — Mô hình miền: người dùng, dự án, công việc (khớp các schema Mongoose trong server/src/models)
module.exports = {
  name: 'cls01a-mien-nguoi-dung-du-an-cong-viec',
  title: '',
  bottom: 70,
  classes: [
    { id: 'User', name: 'User', color: 'core', at: { x: 540, y: 50 }, attrs: ['name : String', 'email : String', 'role : Role', 'companyName : String', 'isOwner : Boolean', 'isGuest : Boolean', 'appAdmins : String[]', 'specialGrants : String[]', 'twoFactorEnabled : Boolean', 'isActive : Boolean'] },
    { id: 'Department', name: 'Department', color: 'core', at: { x: 20, y: 320 }, attrs: ['name : String', 'code : String', 'companyName : String', 'color : String', 'isActive : Boolean'] },
    { id: 'Project', name: 'Project', color: 'core', at: { x: 295, y: 260 }, attrs: ['name : String', 'code : String', 'status : ProjectStatus', 'priority : Priority', 'kind : project | team', 'startDate : Date', 'endDate : Date', 'budget : Number', 'progress : Number', 'companyName : String', 'isArchived : Boolean', 'isTemplate : Boolean'] },
    { id: 'ProjectMember', name: 'ProjectMember', color: 'embedded', at: { x: 295, y: 70 }, attrs: ['role : String', 'allocation : Number', 'joinedAt : Date'] },
    { id: 'CustomField', name: 'CustomField', color: 'embedded', at: { x: 295, y: 590 }, attrs: ['key : String', 'name : String', 'type : String', 'options : String[]', 'required : Boolean'] },
    { id: 'TaskGroup', name: 'TaskGroup', color: 'core', at: { x: 585, y: 470 }, attrs: ['name : String', 'color : String', 'order : Number', 'isOpen : Boolean', 'companyName : String'] },
    { id: 'Task', name: 'Task', color: 'core', at: { x: 880, y: 330 }, attrs: ['title : String', 'description : String', 'status : TaskStatus', 'priority : Priority', 'difficulty : Difficulty', 'startDate : Date', 'endDate : Date', 'estimatedHours : Number', 'actualHours : Number', 'progress : Number', 'reviewDecision : ReviewDecision', 'companyName : String'] },
    { id: 'ChecklistItem', name: 'ChecklistItem', color: 'embedded', at: { x: 1155, y: 300 }, attrs: ['title : String', 'isCompleted : Boolean', 'order : Number'] },
    { id: 'Comment', name: 'Comment', color: 'embedded', at: { x: 1155, y: 424 }, attrs: ['content : String', 'createdAt : Date'] },
    { id: 'RequiredSkill', name: 'RequiredSkill', color: 'embedded', at: { x: 1155, y: 536 }, attrs: ['name : String', 'level : Number', 'weight : Number'] },
    { id: 'ResultReport', name: 'ResultReport', color: 'embedded', at: { x: 1155, y: 664 }, attrs: ['summary : String', 'actualHours : Number', 'submittedAt : Date', 'approvedAt : Date'] },
    { id: 'TaskDependency', name: 'TaskDependency', color: 'embedded', at: { x: 1155, y: 812 }, attrs: ['type : String'] },
  ],
  columns: [],
  edges: [
    { from: 'ProjectMember', fs: 'R', to: 'User', ts: 'L', align: true, alignTa: 0.1, kind: 'nav', name: 'user', sm: '*', tm: '1' },
    { from: 'Project', fs: 'T', to: 'ProjectMember', ts: 'B', align: true, kind: 'comp', name: 'members', sm: '1', tm: '0..*', smSide: 1, tmSide: 1 },
    { from: 'Project', fs: 'R', fa: 0.25, to: 'User', ts: 'B', ta: 0.2, kind: 'nav', name: 'manager', sm: '*', tm: '1' },
    { from: 'Project', fs: 'B', to: 'CustomField', ts: 'T', align: true, kind: 'comp', name: 'customFields', sm: '1', tm: '0..*', smSide: 1, tmSide: 1 },
    { from: 'Project', fs: 'L', to: 'Department', ts: 'R', align: true, kind: 'nav', name: 'department', sm: '*', tm: '0..1' },
    { from: 'Project', fs: 'R', to: 'TaskGroup', ts: 'L', align: true, kind: 'assoc', name: 'taskGroups', sm: '1', tm: '0..*' },
    { from: 'Project', fs: 'R', to: 'Task', ts: 'L', align: true, alignTa: 0.25, kind: 'assoc', name: 'tasks', sm: '1', tm: '0..*' },
    { from: 'TaskGroup', fs: 'R', to: 'Task', ts: 'L', align: true, alignTa: 0.8, mx: 800, kind: 'assoc', sm: '0..1', tm: '0..*' },
    { from: 'Task', fs: 'R', fa: 0.08, to: 'ChecklistItem', ts: 'L', ta: 0.5, mx: 1136, kind: 'comp', tm: '0..*', sm: '1' },
    { from: 'Task', fs: 'R', fa: 0.27, to: 'Comment', ts: 'L', ta: 0.5, mx: 1126, kind: 'comp', tm: '0..*', sm: '1' },
    { from: 'Task', fs: 'R', fa: 0.46, to: 'RequiredSkill', ts: 'L', ta: 0.5, mx: 1116, kind: 'comp', tm: '0..*', sm: '1' },
    { from: 'Task', fs: 'R', fa: 0.65, to: 'ResultReport', ts: 'L', ta: 0.5, mx: 1106, kind: 'comp', tm: '0..1', sm: '1' },
    { from: 'Task', fs: 'R', fa: 0.84, to: 'TaskDependency', ts: 'L', ta: 0.5, mx: 1096, kind: 'comp', tm: '0..*', sm: '1' },
        { from: 'TaskDependency', fs: 'B', fa: 0.5, to: 'Task', ts: 'B', ta: 0.6, pts: [[1220, 900], [1020, 900]], kind: 'nav', name: 'task', sm: '*', tm: '1', smSide: 1 },
    { from: 'Task', fs: 'T', to: 'Task', ts: 'T', loopTop: { a: 0.7, b: 0.92, h: 34 }, kind: 'nav', name: 'parentTask', sm: '0..*', tm: '0..1', dy: -6 },
    { from: 'Task', fs: 'T', fa: 0.6, to: 'User', ts: 'R', ta: 0.35, kind: 'nav', name: 'assignee', sm: '*', tm: '0..1' },
    { from: 'Task', fs: 'T', fa: 0.3, to: 'User', ts: 'R', ta: 0.6, kind: 'nav', name: 'followers', sm: '*', tm: '*', dy: -75 },
    { from: 'User', fs: 'R', fa: 0.78, to: 'User', ts: 'R', ta: 0.94, loop: 36, kind: 'nav', name: 'manager', dx: 22, sm: '*', tm: '0..1' },
  ],
  notes: [
    { x: 20, y: 960, text: 'Role = admin | project_manager | member · ProjectStatus = planning | in_progress | on_hold | completed | cancelled · TaskStatus = todo | in_progress | review | done | blocked | failed' },
    { x: 20, y: 978, text: 'Priority = low | medium | high | critical · Difficulty = easy | medium | hard | expert · ReviewDecision = pending | approved | rejected. Tham chiếu createdBy, reviewers, archivedBy tới User được lược bớt.' },
  ],
};

// ngăn phương thức (instance method / virtual thật trong schema + save() kế thừa từ Document của Mongoose)
const OPS = {
  User: ['comparePassword(candidate: String): Boolean', 'toJSON(): Object', 'save(): Promise<User>'],
  Department: ['save(): Promise<Department>'],
  Project: ['tasks(): Task[]  «virtual»', 'save(): Promise<Project>'],
  TaskGroup: ['save(): Promise<TaskGroup>'],
  Task: ['subtasks(): Task[]  «virtual»', 'save(): Promise<Task>'],
};
for (const c of module.exports.classes) if (OPS[c.id]) c.ops = OPS[c.id];
for (const c of module.exports.classes) c.ops = c.ops || [];
