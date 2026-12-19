// CLS-02A — Tầng nghiệp vụ (server): route → middleware → controller → service
const P = (...n) => n.map((x) => x + '(): Promise<void>');
module.exports = {
  name: 'cls02a-tang-nghiep-vu-api',
  title: '',
  bottom: 50,
  frames: [
    { label: 'Định tuyến và kiểm soát truy cập', ids: ['ApiRouter', 'AuthMiddleware', 'TaskAccess', 'RequestGuards'], fill: '#eff6ff' },
    { label: 'Controller', ids: ['AuthController', 'ProjectController', 'ResourceController', 'TaskController', 'SupportController'], fill: '#f0fdf4' },
    { label: 'Dịch vụ nghiệp vụ', ids: ['RefreshTokenService', 'ProjectLifecycleService', 'SkillEvaluationService', 'ExcelTaskImportService', 'RecurringTaskService', 'ActivityLogService', 'SocketService', 'WorkloadService', 'EmailService', 'JobsService'], fill: '#fffbeb' },
  ],
  classes: [
    { id: 'ApiRouter', name: 'ApiRouter', stereo: 'router ×14', color: 'module', at: { x: 20, y: 60 }, minW: 380, attrs: ['~ /api/auth · /projects · /tasks', '~ /resources · /optimization · /analytics', '~ /notifications · /activity-logs', '~ /departments · /task-groups · /jobs', '~ /recurring-tasks · /company-settings'], ops: ['use(path, ...handlers): Router'] },
    { id: 'AuthMiddleware', name: 'AuthMiddleware', stereo: 'middleware', color: 'service', at: { x: 520, y: 60 }, attrs: [], ops: ['protect(): Promise<void>', 'authorize(...roles): Handler', 'authorizeApp(app): Handler', 'requireAppPermission(m): Handler'] },
    { id: 'TaskAccess', name: 'TaskAccess', stereo: 'middleware', color: 'service', at: { x: 875, y: 60 }, attrs: [], ops: ['canCreateTask(): Handler', 'canModifyTask(opts): Handler', 'canUpdateTaskStatus(): Handler', 'canCompleteTask(): Handler', 'canDeleteTask(): Handler'] },
    { id: 'RequestGuards', name: 'RequestGuards', stereo: 'middleware', color: 'service', at: { x: 1180, y: 60 }, attrs: ['authLimiter: RateLimit', 'apiLimiter: RateLimit'], ops: ['validate(): void', 'sanitizeRequest(): void', 'errorHandler(): void'] },

    { id: 'AuthController', name: 'AuthController', stereo: 'controller', color: 'controller', at: { x: 20, y: 320 }, attrs: [], ops: P('register', 'login', 'verify2FALogin', 'refresh', 'logout', 'createUser', 'adminResetPassword', 'updateAppPermissions') },
    { id: 'ProjectController', name: 'ProjectController', stereo: 'controller', color: 'controller', at: { x: 305, y: 320 }, attrs: [], ops: P('getProjects', 'createProject', 'addProjectMember', 'archiveProject', 'duplicateProject', 'bulkReassignProjects') },
    { id: 'ResourceController', name: 'ResourceController', stereo: 'controller', color: 'controller', at: { x: 590, y: 320 }, attrs: [], ops: P('getResources', 'updateSkills', 'selfEvaluate', 'managerEvaluate', 'addMyLeave', 'recalculateWorkload') },
    { id: 'TaskController', name: 'TaskController', stereo: 'controller', color: 'controller', at: { x: 875, y: 320 }, attrs: [], ops: P('createTask', 'updateTaskStatus', 'completeTask', 'reviewTask', 'importExcelTasks', 'bulkReassign') },
    { id: 'SupportController', name: 'SupportController', stereo: 'controller ×7', color: 'controller', at: { x: 1180, y: 320 }, attrs: ['~ Analytics · Notification', '~ ActivityLog · Attachment', '~ Department · TaskGroup', '~ RecurringTask · CompanySetting'], ops: P('getDashboardOverview', 'getNotifications', 'uploadAttachment', 'triggerRunNow') },

    { id: 'RefreshTokenService', name: 'RefreshTokenService', stereo: 'service', color: 'service', at: { x: 20, y: 680 }, attrs: [], ops: ['issueRefreshToken(): Promise<Object>', 'rotateRefreshToken(): Promise<Object>', 'revokeFamily(): Promise<Object>', 'revokeAllForUser(): Promise<Object>'] },
    { id: 'ProjectLifecycleService', name: 'ProjectLifecycleService', stereo: 'service', color: 'service', at: { x: 305, y: 680 }, attrs: [], ops: ['placementError(): String', 'cloneProject(): Promise<Project>', 'inactiveProjectIds(): Promise<Id[]>', 'archiveBlocker(): Promise<String>'] },
    { id: 'SkillEvaluationService', name: 'SkillEvaluationService', stereo: 'service', color: 'service', at: { x: 590, y: 680 }, attrs: [], ops: ['applyEvaluation(): Object', 'saveEvaluation(): Promise<Resource>', 'notifyEvaluation(): Promise<void>'] },
    { id: 'ExcelTaskImportService', name: 'ExcelTaskImportService', stereo: 'service', color: 'service', at: { x: 875, y: 680 }, attrs: [], ops: ['generateTaskTemplateWorkbook(): Workbook', 'parseTaskExcelBuffer(): Object', 'importTasksFromExcel(): Promise<Object>'] },
    { id: 'RecurringTaskService', name: 'RecurringTaskService', stereo: 'service', color: 'service', at: { x: 1180, y: 680 }, attrs: [], ops: ['calculateNextRunDate(): Date', 'generatePendingRecurringTasks(): Promise<Object>'] },
    { id: 'ActivityLogService', name: 'ActivityLogService', stereo: 'service', color: 'service', at: { x: 20, y: 900 }, attrs: [], ops: ['logActivity(): Promise<void>'] },
    { id: 'SocketService', name: 'SocketService', stereo: 'service', color: 'service', at: { x: 305, y: 900 }, attrs: [], ops: ['sendNotification(): Promise<void>', 'emitToUser(): void', 'disconnectUser(): void'] },
    { id: 'WorkloadService', name: 'WorkloadService', stereo: 'service', color: 'service', at: { x: 590, y: 900 }, attrs: [], ops: ['syncResourceWorkload(): Promise<void>'] },
    { id: 'EmailService', name: 'EmailService', stereo: 'service', color: 'service', at: { x: 875, y: 900 }, attrs: [], ops: ['sendNotificationEmail(): Promise<void>', 'buildDailyDigestEmail(): Object', 'buildAuthOtpEmail(): Object'] },
    { id: 'JobsService', name: 'JobsService', stereo: 'service', color: 'service', at: { x: 1180, y: 900 }, attrs: [], ops: ['runJob(name): Promise<Object>', 'jobStatus(): Promise<Object[]>'] },
  ],
  columns: [],
  edges: [
    { from: 'ApiRouter', fs: 'R', fa: 0.45, to: 'AuthMiddleware', ts: 'L', ta: 0.45, kind: 'dep', name: 'qua' },
    { from: 'ApiRouter', fs: 'B', fa: 0.08, to: 'AuthController', ts: 'T', align: true, kind: 'dep', my: 270 },
    { from: 'ApiRouter', fs: 'B', fa: 0.3, to: 'ProjectController', ts: 'T', align: true, kind: 'dep', my: 270 },
    { from: 'ApiRouter', fs: 'B', fa: 0.55, to: 'ResourceController', ts: 'T', align: true, kind: 'dep', my: 270 },
    { from: 'TaskAccess', fs: 'B', to: 'TaskController', ts: 'T', align: true, kind: 'dep', name: 'kiểm tra quyền' },
    { from: 'RequestGuards', fs: 'B', to: 'SupportController', ts: 'T', align: true, kind: 'dep', name: 'kiểm tra dữ liệu' },
    { from: 'AuthController', fs: 'B', to: 'RefreshTokenService', ts: 'T', align: true, kind: 'dep' },
    { from: 'ProjectController', fs: 'B', to: 'ProjectLifecycleService', ts: 'T', align: true, kind: 'dep' },
    { from: 'ResourceController', fs: 'B', to: 'SkillEvaluationService', ts: 'T', align: true, kind: 'dep' },
    { from: 'TaskController', fs: 'B', to: 'ExcelTaskImportService', ts: 'T', align: true, kind: 'dep' },
    { from: 'SupportController', fs: 'B', to: 'RecurringTaskService', ts: 'T', align: true, kind: 'dep' },
  ],
  notes: [
    { x: 20, y: 1090, text: 'Mọi controller nhận (req, res) của Express và trả về Promise<void> sau khi ghi phản hồi. Mọi controller đều gọi ActivityLogService.logActivity() và SocketService.sendNotification();' },
    { x: 20, y: 1108, text: 'controller tác vụ, tài nguyên và tối ưu hóa còn gọi WorkloadService.syncResourceWorkload(). Controller tối ưu hóa và bộ giải được vẽ ở sơ đồ CLS-02B.' },
  ],
};
