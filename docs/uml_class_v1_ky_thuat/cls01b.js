// CLS-01B — Mô hình miền: nguồn lực, tối ưu hóa, thông báo, bảo mật, nhật ký (khớp server/src/models)
module.exports = {
  name: 'cls01b-mien-nguon-luc-toi-uu-ho-tro',
  title: '',
  bottom: 40,
  classes: [
    { id: 'Resource', name: 'Resource', color: 'core', at: { x: 20, y: 60 }, attrs: ['employeeId : String', 'position : String', 'department : String', 'companyName : String', 'maxCapacity : Number', 'fte : Number', 'currentWorkload : Number', 'unscheduledWorkload : Number', 'hourlyRate : Number', 'availability : Availability', 'performanceRating : Number', 'isActive : Boolean'] },
    { id: 'Skill', name: 'Skill', color: 'embedded', at: { x: 20, y: 420 }, attrs: ['name : String', 'level : Number', 'selfLevel : Number', 'managerLevel : Number', 'yearsOfExperience : Number', 'evaluationStatus : String'] },
    { id: 'Unavail', name: 'UnavailablePeriod', color: 'embedded', at: { x: 260, y: 440 }, attrs: ['startDate : Date', 'endDate : Date', 'reason : String'] },
    { id: 'WorkloadSnapshot', name: 'WorkloadSnapshot', color: 'core', at: { x: 350, y: 60 }, attrs: ['date : Date', 'workload : Number', 'unscheduled : Number', 'capacity : Number', 'utilization : Number', 'openTasks : Number', 'companyName : String'] },
    { id: 'User', name: 'User', stereo: 'xem CLS-01A', color: 'ref', at: { x: 720, y: 330 }, attrs: [] },
    { id: 'Notification', name: 'Notification', color: 'support', at: { x: 600, y: 60 }, attrs: ['type : NotificationType', 'title : String', 'message : String', 'entityType : String', 'entityId : ObjectId', 'link : String', 'readAt : Date'] },
    { id: 'ActivityLog', name: 'ActivityLog', color: 'support', at: { x: 860, y: 60 }, attrs: ['userName : String', 'userEmail : String', 'action : String', 'entityType : String', 'entityId : ObjectId', 'entityTitle : String', 'description : String', 'ipAddress : String', 'companyName : String'] },
    { id: 'RefreshToken', name: 'RefreshToken', color: 'support', at: { x: 700, y: 520 }, attrs: ['tokenHash : String', 'family : String', 'expiresAt : Date', 'revokedAt : Date', 'revokedReason : String', 'ipAddress : String', 'userAgent : String'] },
    { id: 'Attachment', name: 'Attachment', color: 'support', at: { x: 930, y: 520 }, attrs: ['originalName : String', 'mimeType : String', 'size : Number', 'storageKey : String', 'companyName : String'] },
    { id: 'Task', name: 'Task', stereo: 'xem CLS-01A', color: 'ref', at: { x: 1200, y: 640 }, attrs: [] },
    { id: 'Project', name: 'Project', stereo: 'xem CLS-01A', color: 'ref', at: { x: 1200, y: 420 }, attrs: [] },
    { id: 'RecurringTask', name: 'RecurringTask', color: 'core', at: { x: 1130, y: 60 }, attrs: ['title : String', 'frequency : Frequency', 'interval : Number', 'daysOfWeek : Number[]', 'dayOfMonth : Number', 'durationHours : Number', 'estimatedHours : Number', 'startDate : Date', 'endDate : Date', 'isActive : Boolean', 'lastGeneratedAt : Date', 'nextRunDate : Date'] },
    { id: 'OptimizationResult', name: 'OptimizationResult', color: 'core', at: { x: 20, y: 640 }, attrs: ['algorithm : genetic | csp | hybrid', 'status : running | completed | failed', 'parameters : OptParameters', 'taskCount : Number', 'resourceCount : Number', 'fitness : Number', 'executionTime : Number', 'generations : Number', 'iterations : Number', 'isApplied : Boolean', 'appliedAt : Date', 'isRolledBack : Boolean', 'rolledBackAt : Date', 'errorMessage : String', 'diagnostics : String[]', 'companyName : String'] },
    { id: 'Assignment', name: 'Assignment', color: 'embedded', at: { x: 470, y: 640 }, attrs: ['taskTitle : String', 'resourceName : String', 'skillMatch : Number', 'estimatedHours : Number'] },
    { id: 'PrevAssign', name: 'PreviousAssignment', color: 'embedded', at: { x: 470, y: 790 }, attrs: ['previousAssignee : ObjectId'] },
    { id: 'Convergence', name: 'ConvergencePoint', color: 'embedded', at: { x: 470, y: 880 }, attrs: ['generation : Number', 'fitness : Number'] },
    { id: 'CompanySetting', name: 'CompanySetting', color: 'support', at: { x: 960, y: 820 }, attrs: ['companyName : String', 'createProjectPermission : Permission', 'createDepartmentPermission : Permission'] },
    { id: 'JobRun', name: 'JobRun', color: 'support', at: { x: 700, y: 820 }, attrs: ['name : String', 'status : running | success | failed', 'startedAt : Date', 'finishedAt : Date', 'result : Mixed', 'error : String'] },
  ],
  columns: [],
  edges: [
    { from: 'Resource', fs: 'B', fa: 0.2, to: 'Skill', ts: 'T', ta: 0.2, kind: 'comp', name: 'skills', sm: '1', tm: '0..*', smSide: 1, tmSide: 1 },
    { from: 'Resource', fs: 'B', fa: 0.8, to: 'Unavail', ts: 'T', ta: 0.3, kind: 'comp', name: 'unavailablePeriods', sm: '1', tm: '0..*', smSide: 1, tmSide: 1 },
    { from: 'Resource', fs: 'R', fa: 0.85, to: 'User', ts: 'L', ta: 0.3, mx: 320, kind: 'nav', name: 'user', sm: '0..1', tm: '1' },
    { from: 'WorkloadSnapshot', fs: 'L', to: 'Resource', ts: 'R', align: true, alignTa: 0.12, kind: 'nav', name: 'resource', sm: '*', tm: '1' },
    { from: 'Notification', fs: 'B', fa: 0.3, to: 'User', ts: 'T', ta: 0.25, kind: 'nav', name: 'recipient, actor', sm: '*', tm: '1', dx: 0 },
    { from: 'ActivityLog', fs: 'B', fa: 0.3, to: 'User', ts: 'T', ta: 0.75, kind: 'nav', name: 'user', sm: '*', tm: '0..1' },
    { from: 'RefreshToken', fs: 'T', fa: 0.5, to: 'User', ts: 'B', ta: 0.25, kind: 'nav', name: 'user', sm: '*', tm: '1' },
    { from: 'Attachment', fs: 'T', fa: 0.3, to: 'User', ts: 'B', ta: 0.75, kind: 'nav', name: 'uploadedBy', sm: '*', tm: '1' },
    { from: 'Attachment', fs: 'R', to: 'Task', ts: 'L', align: true, kind: 'nav', name: 'task', sm: '*', tm: '1' },
    { from: 'RecurringTask', fs: 'B', to: 'Project', ts: 'T', align: true, kind: 'nav', name: 'project', sm: '*', tm: '1' },
    { from: 'Project', fs: 'B', to: 'Task', ts: 'T', align: true, kind: 'assoc', name: 'tasks', sm: '1', tm: '*' },
    { from: 'OptimizationResult', fs: 'R', fa: 0.12, to: 'Assignment', ts: 'L', ta: 0.5, kind: 'comp', name: 'assignments', sm: '1', tm: '0..*', mx: 330 },
    { from: 'OptimizationResult', fs: 'R', fa: 0.3, to: 'PrevAssign', ts: 'L', ta: 0.5, kind: 'comp', name: 'previousAssignments', sm: '1', tm: '0..*', mx: 312 },
    { from: 'OptimizationResult', fs: 'R', fa: 0.5, to: 'Convergence', ts: 'L', ta: 0.5, kind: 'comp', name: 'convergenceHistory', sm: '1', tm: '0..*', mx: 294 },
  ],
  notes: [{ x: 20, y: 1040, text: 'Tham chiếu createdBy, runBy, projectFilter, evaluatedBy… tới User/Project được lược bớt. Permission = only_admin | all_members; Availability = available | partially_available | unavailable.' }],
};
const OPS = {
  Resource: ['utilizationRate(): Number  «virtual»', 'isOverloaded(): Boolean  «virtual»', 'save(): Promise<Resource>'],
  WorkloadSnapshot: ['save(): Promise<WorkloadSnapshot>'],
  Notification: ['save(): Promise<Notification>'],
  ActivityLog: ['save(): Promise<ActivityLog>'],
  RefreshToken: ['isActive(): Boolean  «virtual»', 'save(): Promise<RefreshToken>'],
  Attachment: ['save(): Promise<Attachment>'],
  RecurringTask: ['save(): Promise<RecurringTask>'],
  OptimizationResult: ['save(): Promise<OptimizationResult>'],
  CompanySetting: ['save(): Promise<CompanySetting>'],
  JobRun: ['save(): Promise<JobRun>'],
};
const REFATTR = { User: ['_id: ObjectId', 'name: String', 'role: Role'], Task: ['_id: ObjectId', 'title: String', 'status: TaskStatus'], Project: ['_id: ObjectId', 'name: String', 'status: ProjectStatus'] };
const REFOPS = { User: ['comparePassword(candidate: String): Boolean'], Task: ['subtasks(): Task[]  «virtual»'], Project: ['tasks(): Task[]  «virtual»'] };
for (const c of module.exports.classes) {
  if (OPS[c.id]) c.ops = OPS[c.id];
  if (REFATTR[c.id]) { c.attrs = REFATTR[c.id]; c.ops = REFOPS[c.id]; }
  c.ops = c.ops || [];
}
