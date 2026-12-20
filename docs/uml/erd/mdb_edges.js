// Quan hệ tham chiếu giữa các collection: mỗi cặp (collection chứa trường ref → collection đích) một đường.
module.exports = ({ mk, row, pos, S, R, B, x2, x3, x4, x5, Y0 }) => {
  const g12 = (k) => x2 - 12 * k, g23 = (k) => x3 - 14 * k, g34 = (k) => x4 - 15 * k, g45 = (k) => x5 - 20 * k;
  const yAt = (id, fr) => pos[id].y + S(id).h * fr;
  const xAt = (id, fr) => pos[id].x + S(id).w * fr;
  const maxBottom = Math.max(...Object.keys(pos).map((i) => B(i)));
  const yb = (k) => maxBottom + 12 + 11 * k;
  const U = (name) => row('User', name);
  const e = [];
  // cột 1 -> cột 2
  e.push(mk('RefreshToken', 'user', 'User', 'R', 'L', { mx: g12(1), ta: U('_id') }));
  e.push(mk('Notification', 'recipient', 'User', 'R', 'L', { mx: g12(2), ta: U('email') }));
  e.push(mk('ActivityLog', 'user', 'User', 'R', 'L', { mx: g12(3), ta: U('password') }));
  e.push(mk('WorkloadSnapshot', 'user', 'User', 'R', 'L', { mx: g12(4), ta: U('name') }));
  e.push(mk('WorkloadSnapshot', 'resource', 'Resource', 'R', 'L', { mx: g12(5), ta: row('Resource', '_id') }));
  e.push(mk('Department', 'managers', 'User', 'L', 'L', { mx: g12(6), ta: U('role'), tm: 'N' }));
  // trong cột 2
  e.push(mk('Resource', 'user', 'User', 'T', 'B', { fa: 0.5, ta: 0.5, sm: '1', tm: '1' }));
  e.push(mk('Resource', 'department', 'Department', 'B', 'T', { fa: 0.5, ta: 0.5, dash: true }));
  // cột 3 -> cột 2
  e.push(mk('Project', 'manager', 'User', 'L', 'R', { mx: g23(1), ta: U('avatar') }));
  e.push(mk('Project', 'department', 'Department', 'L', 'R', { mx: g23(2), ta: row('Department', '_id') }));
  e.push(mk('TaskGroup', 'createdBy', 'User', 'L', 'R', { mx: g23(3), ta: U('phone') }));
  e.push(mk('TaskGroup', 'project', 'Project', 'T', 'B', { fa: 0.5, ta: 0.5 }));
  // cột 4 -> cột 3
  e.push(mk('Task', 'project', 'Project', 'L', 'R', { mx: g34(1), ta: row('Project', '_id') }));
  e.push(mk('Task', 'taskGroup', 'TaskGroup', 'L', 'R', { mx: g34(2), ta: row('TaskGroup', '_id') }));
  e.push(mk('RecurringTask', 'project', 'Project', 'L', 'R', { mx: g34(3), ta: row('Project', 'name') }));
  e.push(mk('RecurringTask', 'taskGroup', 'TaskGroup', 'L', 'R', { mx: g34(4), ta: row('TaskGroup', 'name') }));
  // Task: tự tham chiếu, người thực hiện (vòng phía trên), tác vụ lặp
  e.push({ from: 'Task', fs: 'T', loopTop: { a: 0.7, b: 0.92, h: 20 }, to: 'Task', ts: 'T', kind: 'er', sm: 'N', tm: '1' });
  e.push(mk('Task', 'assignee', 'User', 'T', 'T', { fa: 0.3, ta: 0.55, pts: [[xAt('Task', 0.3), Y0 - 34], [xAt('User', 0.55), Y0 - 34]] }));
  e.push(mk('Task', 'recurringTaskId', 'RecurringTask', 'B', 'T', { fa: 0.5, ta: 0.5 }));
  // RecurringTask.assignee -> User (đi vòng phía dưới)
  e.push(mk('RecurringTask', 'assignee', 'User', 'L', 'R', { ta: U('jobTitle'), pts: [[g34(5), yAt('RecurringTask', row('RecurringTask', 'assignee'))], [g34(5), yb(1)], [g23(4), yb(1)], [g23(4), yAt('User', U('jobTitle'))]] }));
  // cột 5
  e.push(mk('Attachment', 'task', 'Task', 'L', 'R', { mx: g45(1), ta: row('Task', '_id') }));
  e.push(mk('Attachment', 'uploadedBy', 'User', 'T', 'T', { fa: 0.5, ta: 0.8, pts: [[xAt('Attachment', 0.5), Y0 - 46], [xAt('User', 0.8), Y0 - 46]] }));
  e.push(mk('Opt', 'task', 'Task', 'L', 'R', { mx: g45(2), ta: row('Task', 'title') }));
  const long = (field, nth, to, tRow, tn, lane23, lane34, yk, lane45) => mk('Opt', field, to, 'L', 'R', { nth, ta: tRow, pts: [[g45(lane45), yAt('Opt', row('Opt', field, nth))], [g45(lane45), yb(yk)], [lane23 || lane34, yb(yk)], [lane23 || lane34, yAt(to, tRow)]] });
  e.push(long('runBy', 0, 'User', U('location'), 0, g23(5), null, 2, 3));
  e.push(long('resource', 0, 'Resource', row('Resource', 'employeeId'), 0, g23(6), null, 3, 4));
  e.push(long('projectFilter', 0, 'Project', row('Project', 'code'), 0, null, g34(6), 4, 5));
  // liên kết logic theo giá trị chuỗi companyName: CompanySettings (1) — các collection của từng công ty (N), nét đứt
  const CS = (to, lane, tRow, side, k) => mk('CompanySetting', 'companyName', to, 'L', 'R', { dash: true, sm: '1', tm: 'N', ta: tRow, pts: [[lane, yAt('CompanySetting', row('CompanySetting', 'companyName'))], [lane, yAt(to, tRow)]] });
  e.push(CS('Department', g23(7), row('Department', 'companyName')));
  e.push(CS('Resource', g23(8), row('Resource', 'companyName')));
  e.push(CS('User', g23(9), U('companyName')));
  // User tự tham chiếu (manager)
  e.push({ from: 'User', fs: 'R', fa: row('User', 'manager'), to: 'User', ts: 'R', ta: row('User', 'isActive'), loop: 18, kind: 'er', sm: 'N', tm: '1' });
  return e;
};
