// CLS-04 — Tổ chức và nguồn lực (UC-09, UC-10, UC-26…UC-29, UC-31, UC-39, UC-40, UC-42, UC-47)
module.exports = {
  name: 'cls04-to-chuc-nguon-luc', title: '', y0: 20,
  classes: [
    { id: 'User', name: 'User', stereo: 'xem CLS-01', color: 'ref', at: { x: 20, y: 20 }, attrs: [], ops: [] },
    { id: 'Company', name: 'Company', minW: 240, color: 'core', at: { x: 350, y: 20 }, attrs: ['- name: String', '- size: String', '- createProjectPermission: Permission', '- createDepartmentPermission: Permission'], ops: ['+ register(owner): Company', '+ updateSettings(): void'] },
    { id: 'Department', name: 'Department', minW: 240, color: 'core', at: { x: 350, y: 212 }, attrs: ['- name: String', '- code: String', '- color: String'], ops: ['+ create(): Department', '+ rename(name: String): void', '+ delete(): void'] },
    { id: 'Resource', name: 'Resource', minW: 230, color: 'core', at: { x: 20, y: 200 }, attrs: ['- employeeId: String', '- position: String', '- maxCapacity: Number', '- fte: Number', '- currentWorkload: Number', '- hourlyRate: Number', '- availability: Availability'], ops: ['+ importFromCsv(file): Resource[]', '+ updateSkills(skills): void', '+ calculateWorkload(): Number', '+ utilizationRate(): Number', '+ isOverloaded(): Boolean', '+ isAvailable(period): Boolean', '+ remove(): void'] },
    { id: 'WorkloadSnapshot', name: 'WorkloadSnapshot', minW: 240, color: 'core', at: { x: 350, y: 374 }, attrs: ['- date: Date', '- workload: Number', '- capacity: Number', '- utilization: Number'], ops: ['+ capture(): WorkloadSnapshot'] },
    { id: 'Skill', name: 'Skill', minW: 230, color: 'embedded', at: { x: 20, y: 560 }, attrs: ['- name: String', '- level: Number', '- selfLevel: Number', '- managerLevel: Number', '- evaluationStatus: String'], ops: ['+ selfEvaluate(level): void', '+ managerApprove(level): void', '+ returnForRevision(note): void'] },
    { id: 'LeavePeriod', name: 'LeavePeriod', minW: 240, color: 'embedded', at: { x: 350, y: 580 }, attrs: ['- startDate: Date', '- endDate: Date', '- reason: String'], ops: ['+ register(): void', '+ cancel(): void'] },
  ],
  columns: [],
  edges: [
    { from: 'User', fs: 'R', to: 'Company', ts: 'L', align: true, kind: 'aggr', name: 'thuộc', sm: '1..*', tm: '1' },
    { from: 'User', fs: 'B', to: 'Resource', ts: 'T', align: true, kind: 'assoc', name: 'là', sm: '1', tm: '0..1' },
    { from: 'Company', fs: 'B', to: 'Department', ts: 'T', align: true, kind: 'comp', sm: '1', tm: '0..*' },
    { from: 'Resource', fs: 'R', to: 'Department', ts: 'L', align: true, kind: 'nav', name: 'thuộc', sm: '*', tm: '0..1' },
    { from: 'WorkloadSnapshot', fs: 'L', to: 'Resource', ts: 'R', align: true, kind: 'nav', name: 'của', sm: '*', tm: '1' },
    { from: 'Resource', fs: 'B', to: 'Skill', ts: 'T', align: true, kind: 'comp', name: 'kỹ năng', sm: '1', tm: '0..*' },
    { from: 'Resource', fs: 'B', fa: 0.95, to: 'LeavePeriod', ts: 'T', my: 530, kind: 'comp', name: 'lịch nghỉ', sm: '1', tm: '0..*' },
  ],
  notes: [],
};
