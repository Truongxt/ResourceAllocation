// CLS-01 — Người dùng và phân quyền (UC-01…UC-05, UC-11, UC-14, UC-16, UC-37…UC-46, UC-49)
module.exports = {
  name: 'cls01-nguoi-dung', title: '', y0: 20,
  classes: [
    { id: 'User', name: 'User', italic: true, minW: 262, color: 'core', at: { x: 20, y: 20 }, attrs: ['- name: String', '- email: String', '- password: String', '- jobTitle: String', '- twoFactorEnabled: Boolean', '- isActive: Boolean'], ops: ['+ login(email, password): Boolean', '+ verifyTwoFactor(code): Boolean', '+ verifyEmailOtp(code): Boolean', '+ loginWithMagicLink(token): Boolean', '+ logout(): void', '+ updateProfile(): void', '+ changePassword(): void', '+ enableTwoFactor(): void'] },
    { id: 'Member', name: 'Member', minW: 262, color: 'core', at: { x: 20, y: 320 }, attrs: [], ops: ['+ updateMyTask(task, progress): void', '+ viewSchedule(): Calendar', '+ requestLeave(period): LeavePeriod', '+ selfEvaluate(skill, level): void', '+ viewDashboard(): Report', '+ exportReport(format): File'] },
    { id: 'ProjectManager', name: 'ProjectManager', minW: 262, color: 'core', at: { x: 20, y: 508 }, attrs: [], ops: ['+ createProject(): Project', '+ importPeople(file): Resource[]', '+ evaluateSkill(skill): void', '+ createGuestAccount(): User', '+ runOptimization(alg): OptimizationRun', '+ compareResults(runs): Report', '+ applyResult(run): void', '+ rollbackResult(run): void'] },
    { id: 'Admin', name: 'Admin', minW: 262, color: 'core', at: { x: 20, y: 728 }, attrs: [], ops: ['+ createUser(): User', '+ assignRole(user, role): void', '+ resetPassword(user): void', '+ createDepartment(): Department', '+ deleteDepartment(dep): void', '+ recalculateWorkload(): void', '+ clearActivityLogs(): void', '+ configureCompany(): void'] },
    { id: 'Owner', name: 'Owner', minW: 232, color: 'core', at: { x: 386, y: 760 }, attrs: [], ops: ['+ appointAdmin(user): void', '+ grantPermission(user): void', '+ changeEmail(user, email): void', '+ disableTwoFactor(user): void'] },
    { id: 'Session', name: 'Session', minW: 232, color: 'support', at: { x: 386, y: 20 }, attrs: ['- device: String', '- ipAddress: String', '- expiresAt: Date', '- isRevoked: Boolean'], ops: ['+ rotate(): Session', '+ revoke(): void'] },
    { id: 'Notification', name: 'Notification', minW: 232, color: 'support', at: { x: 386, y: 186 }, attrs: ['- type: String', '- title: String', '- message: String', '- readAt: Date'], ops: ['+ markAsRead(): void', '+ sendDailyDigest(user): void'] },
    { id: 'JobRun', name: 'JobRun', minW: 232, color: 'support', at: { x: 386, y: 362 }, attrs: ['- name: String', '- status: String', '- startedAt: Date', '- finishedAt: Date'], ops: ['+ run(): void', '+ status(): String'] },
    { id: 'ActivityLog', name: 'ActivityLog', minW: 232, color: 'support', at: { x: 386, y: 538 }, attrs: ['- action: String', '- entityType: String', '- description: String', '- createdAt: Date'], ops: ['+ record(action): void', '+ viewByUser(user): ActivityLog[]', '+ viewByCompany(): ActivityLog[]', '+ clear(): void'] },
  ],
  columns: [],
  edges: [
    { from: 'Member', fs: 'T', to: 'User', ts: 'B', align: true, kind: 'gen' },
    { from: 'ProjectManager', fs: 'T', to: 'Member', ts: 'B', align: true, kind: 'gen' },
    { from: 'Admin', fs: 'T', to: 'ProjectManager', ts: 'B', align: true, kind: 'gen' },
    { from: 'Owner', fs: 'L', to: 'Admin', ts: 'R', align: true, kind: 'gen' },
    { from: 'User', fs: 'R', to: 'Session', ts: 'L', align: true, kind: 'comp', name: 'phiên', sm: '1', tm: '0..*' },
    { from: 'User', fs: 'R', to: 'Notification', ts: 'L', align: true, kind: 'assoc', name: 'nhận', sm: '1', tm: '0..*' },
    { from: 'User', fs: 'R', fa: 0.95, to: 'ActivityLog', ts: 'L', ta: 0.5, mx: 334, dx: -56, kind: 'assoc', name: 'thực hiện', sm: '0..1', tm: '0..*' },
    { from: 'JobRun', fs: 'T', to: 'Notification', ts: 'B', align: true, kind: 'dep', name: '«tạo bản tin»' },
  ],
  notes: [],
};
