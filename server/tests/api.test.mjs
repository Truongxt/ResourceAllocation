// Bộ kiểm thử end-to-end REST API.
// Tự tạo fixture riêng, tự dọn, assert trên nội dung response chứ không chỉ mã HTTP.

import { call, ok, section as S, summary } from './helpers.mjs';

const TOK = {};

// ══════════════════════════════════════════════
S('1. Health & Authentication');
{
  // raw:true vì body của /health cũng có field tên "status" (sẽ đè lên mã HTTP)
  const h = await call('GET', '/health', { raw: true });
  ok(h.status === 200 && h.json.status === 'ok', 'GET /health trả 200 + status ok');

  const login = await call('POST', '/auth/login', { body: { email: 'admin@rao.com', password: 'password123' } });
  ok(login.status === 200 && !!login.data?.token, 'Đăng nhập admin');
  TOK.admin = login.data?.token;

  TOK.pm = (await call('POST', '/auth/login', { body: { email: 'pm@rao.com', password: 'password123' } })).data?.token;
  const memberLogin = await call('POST', '/auth/login', { body: { email: 'nam.tran@rao.com', password: 'password123' } });
  TOK.member = memberLogin.data?.token;
  // Lấy id từ chính response login: danh sách /auth/users sắp xếp -createdAt nên
  // "member đầu tiên" không nhất thiết là tài khoản đang đăng nhập ở đây
  TOK.memberId = memberLogin.data?.user?._id;
  ok(!!TOK.pm && !!TOK.member && !!TOK.memberId, 'Đăng nhập PM và Member');

  ok(!login.data?.user?.password, 'Response login KHÔNG chứa password');

  // Seeder phải xóa cả 8 collection. Trước đây chỉ xóa 5, nên notifications /
  // activitylogs / optimizationresults tồn đọng qua mọi lần seed và trỏ tới bản ghi đã xóa.
  const logsAfterSeed = await call('GET', '/activity-logs', { token: TOK.admin });
  ok(logsAfterSeed.total === 0, 'Sau khi seed: activity logs sạch', `(${logsAfterSeed.total})`);

  const historyAfterSeed = await call('GET', '/optimization/history', { token: TOK.admin });
  ok(historyAfterSeed.data.results.length === 0, 'Sau khi seed: lịch sử tối ưu hóa sạch',
    `(${historyAfterSeed.data.results.length})`);

  const notifsAfterSeed = await call('GET', '/notifications', { token: TOK.member });
  ok(notifsAfterSeed.data.notifications.length === 0, 'Sau khi seed: thông báo sạch',
    `(${notifsAfterSeed.data.notifications.length})`);

  const bad = await call('POST', '/auth/login', { body: { email: 'admin@rao.com', password: 'sai' } });
  ok(bad.status === 401, 'Sai mật khẩu trả 401');

  const noAuth = await call('GET', '/projects');
  ok(noAuth.status === 401, 'Không có token trả 401');

  const badTok = await call('GET', '/projects', { token: 'rac.rac.rac' });
  ok(badTok.status === 401, 'Token rác trả 401');

  const me = await call('GET', '/auth/me', { token: TOK.admin });
  ok(me.data?.user?.email === 'admin@rao.com', 'GET /auth/me trả đúng user');

  const val = await call('POST', '/auth/register', { body: { name: '', email: 'sai', password: '1' } });
  ok(val.status === 400 && Array.isArray(val.errors), 'Validation trả 400 + mảng errors', `(${val.errors?.length} lỗi)`);
}

// ══════════════════════════════════════════════
S('2. Phân quyền theo role');
{
  const adminOnly = await call('GET', '/auth/users', { token: TOK.member });
  ok(adminOnly.status === 403, 'Member gọi GET /auth/users → 403');
  ok((await call('GET', '/auth/users', { token: TOK.admin })).status === 200, 'Admin gọi GET /auth/users → 200');

  const pmCreate = await call('POST', '/projects', {
    token: TOK.member,
    body: { name: 'x', startDate: '2026-01-01', endDate: '2026-02-01' },
  });
  ok(pmCreate.status === 403, 'Member tạo dự án → 403');

  const recalc = await call('POST', '/resources/recalculate-workload', { token: TOK.pm });
  ok(recalc.status === 403, 'PM gọi recalculate-workload (admin-only) → 403');
  ok((await call('POST', '/resources/recalculate-workload', { token: TOK.admin })).status === 200,
    'Admin gọi recalculate-workload → 200');
}

// ══════════════════════════════════════════════
S('3. Projects CRUD + thành viên');
let projectId, userId;
{
  const users = await call('GET', '/auth/users', { token: TOK.admin });
  userId = users.data.users.find((u) => u.role === 'member')._id;

  const created = await call('POST', '/projects', {
    token: TOK.admin,
    body: { name: 'E2E Test Project', code: 'E2E', priority: 'high', startDate: '2026-09-01', endDate: '2026-12-31', budget: 1000 },
  });
  ok(created.status === 201 && !!created.data?.project?._id, 'Tạo dự án → 201');
  projectId = created.data?.project?._id;
  ok(created.data?.project?.code === 'E2E', 'code tự uppercase');
  ok(created.data?.project?.manager?._id, 'manager tự gán cho người tạo');

  const dupCode = await call('POST', '/projects', {
    token: TOK.admin,
    body: { name: 'trùng code', code: 'E2E', startDate: '2026-09-01', endDate: '2026-12-31' },
  });
  ok(dupCode.status === 400, 'code trùng → 400 (unique index)');

  const noDate = await call('POST', '/projects', { token: TOK.admin, body: { name: 'thiếu ngày' } });
  ok(noDate.status === 400, 'thiếu startDate/endDate → 400');

  const list = await call('GET', '/projects?page=1&limit=2', { token: TOK.admin });
  ok(Array.isArray(list.data?.projects), 'data.projects là mảng');
  ok(typeof list.total === 'number' && list.total !== undefined, 'total ở cấp gốc');
  ok(list.pagination?.page === 1 && list.pagination?.limit === 2, 'pagination {page, limit, pages}');
  ok(!('total' in (list.pagination || {})), 'total KHÔNG nằm trong pagination');
  ok(list.data.projects.every((p) => p.taskStats), 'mỗi dự án có taskStats');

  const filtered = await call('GET', '/projects?priority=high', { token: TOK.admin });
  ok(filtered.data.projects.every((p) => p.priority === 'high'), 'lọc theo priority hoạt động');

  const search = await call('GET', '/projects?search=E2E', { token: TOK.admin });
  ok(search.data.projects.length >= 1, 'tìm kiếm theo tên/code hoạt động');

  const upd = await call('PUT', `/projects/${projectId}`, { token: TOK.admin, body: { status: 'in_progress' } });
  ok(upd.data?.project?.status === 'in_progress', 'Cập nhật dự án');

  const addM = await call('POST', `/projects/${projectId}/members`, { token: TOK.admin, body: { user: userId, role: 'lead', allocation: 60 } });
  ok(addM.status === 201 && addM.data.project.members.length === 1, 'Thêm thành viên → 201');

  const dupM = await call('POST', `/projects/${projectId}/members`, { token: TOK.admin, body: { user: userId } });
  ok(dupM.status === 400, 'Thêm trùng thành viên → 400');

  const updM = await call('PUT', `/projects/${projectId}/members/${userId}`, { token: TOK.admin, body: { allocation: 90 } });
  ok(updM.data.project.members[0].allocation === 90, 'Cập nhật allocation thành viên');

  const badId = await call('GET', '/projects/khong-phai-objectid', { token: TOK.admin });
  ok(badId.status === 400, 'ID không hợp lệ → 400');

  const notFound = await call('GET', '/projects/000000000000000000000000', { token: TOK.admin });
  ok(notFound.status === 404, 'ID không tồn tại → 404');
}

// ══════════════════════════════════════════════
S('4. Tasks CRUD + tiến độ + dependencies');
let taskA, taskB;
{
  const a = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'E2E Task A', project: projectId, estimatedHours: 10, status: 'todo',
            startDate: '2026-09-01', endDate: '2026-09-10',
            requiredSkills: [{ name: 'React', level: 3, weight: 1 }] },
  });
  ok(a.status === 201, 'Tạo task → 201');
  taskA = a.data?.task?._id;
  ok(a.data.task.requiredSkills[0].level === 3 && a.data.task.requiredSkills[0].weight === 1,
    'requiredSkills lưu đúng {name, level, weight}');

  // Form Task cho đặt level/weight từng kỹ năng, nên các giá trị ngoài thang phải bị chặn.
  const skillNoName = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'ZZ skill thiếu tên', project: projectId, requiredSkills: [{ level: 3 }] },
  });
  ok(skillNoName.status === 400, 'Kỹ năng yêu cầu thiếu tên → 400');

  const skillBadLevel = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'ZZ level xấu', project: projectId, requiredSkills: [{ name: 'React', level: 9 }] },
  });
  ok(skillBadLevel.status === 400, 'Level kỹ năng ngoài 1-4 → 400');

  // Mức 5 từng hợp lệ. Nó là ranh giới thật của thay đổi thang đo, nên kiểm riêng
  // thay vì tin vào trường hợp 9 ở trên.
  const skillLevelFive = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'ZZ level 5', project: projectId, requiredSkills: [{ name: 'React', level: 5 }] },
  });
  ok(skillLevelFive.status === 400, 'Level kỹ năng 5 (vượt thang nhân sự) → 400');

  const skillBadWeight = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'ZZ weight xấu', project: projectId, requiredSkills: [{ name: 'React', weight: 1.5 }] },
  });
  ok(skillBadWeight.status === 400, 'Trọng số ngoài 0-1 → 400');

  // Sửa task mà không đụng tới kỹ năng thì level/weight phải giữ nguyên.
  const untouched = await call('PUT', `/tasks/${taskA}`, { token: TOK.admin, body: { progress: 25 } });
  ok(untouched.data.task.requiredSkills[0].level === 3 && untouched.data.task.requiredSkills[0].weight === 1,
    'Sửa trường khác không làm mất level/weight của kỹ năng');

  const reweighted = await call('PUT', `/tasks/${taskA}`, {
    token: TOK.admin,
    body: { requiredSkills: [{ name: 'React', level: 4, weight: 0.3 }, { name: 'SQL', level: 2, weight: 1 }] },
  });
  ok(reweighted.data.task.requiredSkills.length === 2 &&
     reweighted.data.task.requiredSkills[0].weight === 0.3,
    'Cập nhật lại cả danh sách kỹ năng kèm trọng số');

  await call('PUT', `/tasks/${taskA}`, {
    token: TOK.admin, body: { requiredSkills: [{ name: 'React', level: 3, weight: 1 }] },
  });

  const b = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'E2E Task B', project: projectId, estimatedHours: 20, dependencies: [taskA] },
  });
  taskB = b.data?.task?._id;
  ok(b.data.task.dependencies.length === 1, 'dependencies là mảng ObjectId phẳng');

  const badStatus = await call('POST', '/tasks', { token: TOK.admin, body: { title: 'x', project: projectId, status: 'in_review' } });
  ok(badStatus.status === 400, "status 'in_review' bị từ chối (server dùng 'review')");
  const goodStatus = await call('POST', '/tasks', { token: TOK.admin, body: { title: 'ZZ tmp', project: projectId, status: 'review' } });
  ok(goodStatus.status === 201, "status 'review' được chấp nhận");
  await call('DELETE', `/tasks/${goodStatus.data.task._id}`, { token: TOK.admin });

  const noProject = await call('POST', '/tasks', { token: TOK.admin, body: { title: 'không project' } });
  ok(noProject.status === 400, 'thiếu project → 400');

  const st = await call('PATCH', `/tasks/${taskA}/status`, { token: TOK.admin, body: { status: 'done' } });
  ok(st.data?.task?.status === 'done' && st.data?.task?.progress === 100, "PATCH status='done' tự set progress=100");

  const proj = await call('GET', `/projects/${projectId}`, { token: TOK.admin });
  ok(proj.data.project.progress === 50, 'progress dự án tự tính lại', `(A done + B 0% → ${proj.data.project.progress}%)`);
  ok(Array.isArray(proj.data.project.tasks) && proj.data.project.tasks.length === 2, 'GET /projects/:id populate tasks');

  const assign = await call('PUT', `/tasks/${taskB}`, { token: TOK.admin, body: { assignee: userId } });
  ok(assign.data.task.assignee?.email, 'assignee populate ra User (có email)');
  ok(!assign.data.task.assignee?.position, 'assignee KHÔNG phải Resource (không có position)');

  const noProjChange = await call('PUT', `/tasks/${taskB}`, { token: TOK.admin, body: { project: '000000000000000000000000' } });
  ok(noProjChange.data.task.project._id === projectId, 'không cho đổi project của task');

  await call('DELETE', `/tasks/${taskA}`, { token: TOK.admin });
  const bAfter = await call('GET', `/tasks/${taskB}`, { token: TOK.admin });
  ok(bAfter.data.task.dependencies.length === 0, 'xóa task gỡ nó khỏi dependencies của task khác');

}

// ══════════════════════════════════════════════
S('4b. Ràng buộc phụ thuộc công việc');
{
  const mk = async (title, dependencies) =>
    call('POST', '/tasks', {
      token: TOK.admin,
      body: { title, project: projectId, estimatedHours: 8, ...(dependencies ? { dependencies } : {}) },
    });

  const d1 = await mk('E2E dep 1');
  const d2 = await mk('E2E dep 2', [d1.data.task._id]);
  const d3 = await mk('E2E dep 3', [d2.data.task._id]);
  const [id1, id2, id3] = [d1.data.task._id, d2.data.task._id, d3.data.task._id];
  ok(d2.status === 201 && d2.data.task.dependencies.length === 1, 'Tạo task kèm tiền nhiệm hợp lệ → 201');

  const badId = await mk('E2E dep xấu', ['không-phải-id']);
  ok(badId.status === 400, 'ID tiền nhiệm sai định dạng → 400');

  const missing = await mk('E2E dep thiếu', ['000000000000000000000000']);
  ok(missing.status === 400, 'Tiền nhiệm không tồn tại → 400');

  const self = await call('PUT', `/tasks/${id1}`, { token: TOK.admin, body: { dependencies: [id1] } });
  ok(self.status === 400 && /chính nó/.test(self.message || ''), 'Task phụ thuộc chính nó → 400');

  const direct = await call('PUT', `/tasks/${id1}`, { token: TOK.admin, body: { dependencies: [id2] } });
  ok(direct.status === 400 && /vòng lặp/.test(direct.message || ''), 'Vòng lặp trực tiếp (1→2→1) → 400');

  const indirect = await call('PUT', `/tasks/${id1}`, { token: TOK.admin, body: { dependencies: [id3] } });
  ok(indirect.status === 400, 'Vòng lặp gián tiếp (1→3→2→1) → 400');

  const other = await call('POST', '/projects', {
    token: TOK.admin,
    body: { name: 'E2E dự án khác', code: 'E2E-DEP', startDate: '2026-09-01', endDate: '2026-12-01' },
  });
  const otherTask = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'E2E task dự án khác', project: other.data.project._id, estimatedHours: 4 },
  });
  const crossProject = await call('PUT', `/tasks/${id1}`, {
    token: TOK.admin,
    body: { dependencies: [otherTask.data.task._id] },
  });
  ok(crossProject.status === 400 && /dự án khác/.test(crossProject.message || ''),
    'Tiền nhiệm thuộc dự án khác → 400');

  const duplicated = await call('PUT', `/tasks/${id3}`, {
    token: TOK.admin,
    body: { dependencies: [id1, id1, id2] },
  });
  ok(duplicated.status === 200 && duplicated.data.task.dependencies.length === 2,
    'ID trùng trong danh sách được gộp lại', `(${duplicated.data?.task?.dependencies?.length})`);

  const cleared = await call('PUT', `/tasks/${id3}`, { token: TOK.admin, body: { dependencies: [] } });
  ok(cleared.status === 200 && cleared.data.task.dependencies.length === 0, 'Xóa hết tiền nhiệm → 200');

  for (const id of [id3, id2, id1, otherTask.data.task._id]) {
    await call('DELETE', `/tasks/${id}`, { token: TOK.admin });
  }
  await call('DELETE', `/projects/${other.data.project._id}?force=true`, { token: TOK.admin });
}

// ══════════════════════════════════════════════
S('4c. Phân quyền công việc');
{
  const memberCreate = await call('POST', '/tasks', { token: TOK.member, body: { title: 'ZZ member', project: projectId } });
  ok(memberCreate.status === 403, 'Member tạo task → 403');

  const own = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'E2E own task', project: projectId, estimatedHours: 8, assignee: TOK.memberId },
  });
  const ownId = own.data.task._id;

  const other = await call('POST', '/tasks', {
    token: TOK.admin,
    body: { title: 'E2E other task', project: projectId, estimatedHours: 8 },
  });
  const otherId = other.data.task._id;

  const progress = await call('PUT', `/tasks/${ownId}`, { token: TOK.member, body: { progress: 40 } });
  ok(progress.status === 200 && progress.data.task.progress === 40, 'Member cập nhật tiến độ task của mình → 200');

  const statusOwn = await call('PATCH', `/tasks/${ownId}/status`, { token: TOK.member, body: { status: 'in_progress' } });
  ok(statusOwn.status === 200, 'Member đổi trạng thái task của mình → 200');

  const retitle = await call('PUT', `/tasks/${ownId}`, { token: TOK.member, body: { title: 'đổi tên' } });
  ok(retitle.status === 403, 'Member đổi tiêu đề task của mình → 403 (chỉ được sửa trường tiến độ)');

  const reassign = await call('PUT', `/tasks/${ownId}`, { token: TOK.member, body: { assignee: null } });
  ok(reassign.status === 403, 'Member tự bỏ gán task của mình → 403');

  const mixed = await call('PUT', `/tasks/${ownId}`, { token: TOK.member, body: { progress: 60, priority: 'critical' } });
  ok(mixed.status === 403, 'Trộn trường hợp lệ với trường cấm cũng bị chặn');

  const foreign = await call('PUT', `/tasks/${otherId}`, { token: TOK.member, body: { progress: 10 } });
  ok(foreign.status === 403, 'Member cập nhật task của người khác → 403');

  const foreignStatus = await call('PATCH', `/tasks/${otherId}/status`, { token: TOK.member, body: { status: 'done' } });
  ok(foreignStatus.status === 403, 'Member đổi trạng thái task của người khác → 403');

  const memberDelete = await call('DELETE', `/tasks/${ownId}`, { token: TOK.member });
  ok(memberDelete.status === 403, 'Member xóa task của chính mình → 403');

  // PM chỉ có quyền của PM trên dự án mình quản lý; dự án này do admin quản lý.
  ok((await call('PUT', `/tasks/${otherId}`, { token: TOK.pm, body: { title: 'PM đổi' } })).status === 403,
    'PM sửa task ở dự án người khác quản lý → 403');
  ok((await call('DELETE', `/tasks/${otherId}`, { token: TOK.pm })).status === 403, 'PM xóa task ở dự án người khác → 403');
  ok((await call('PUT', `/tasks/${otherId}`, { token: TOK.admin, body: { title: 'Quản lý dự án đổi được' } })).status === 200,
    'Quản lý dự án sửa mọi trường của task → 200');
  ok((await call('DELETE', `/tasks/${otherId}`, { token: TOK.admin })).status === 200, 'Quản lý dự án xóa task → 200');

  const ghost = await call('PUT', '/tasks/000000000000000000000000', { token: TOK.member, body: { progress: 10 } });
  ok(ghost.status === 404, 'Member sửa task không tồn tại → 404 (không lộ thành 403)');

  // Đúng payload mà thao tác kéo thả trên sơ đồ Gantt gửi lên.
  const reschedule = await call('PUT', `/tasks/${ownId}`, {
    token: TOK.admin,
    body: { startDate: '2026-09-01T00:00:00.000Z', endDate: '2026-09-10T00:00:00.000Z' },
  });
  ok(
    reschedule.status === 200 && reschedule.data.task.startDate.startsWith('2026-09-01'),
    'Quản lý dự án kéo thả đổi lịch task (startDate + endDate) → 200'
  );

  const memberReschedule = await call('PUT', `/tasks/${ownId}`, {
    token: TOK.member,
    body: { startDate: '2026-09-02T00:00:00.000Z', endDate: '2026-09-11T00:00:00.000Z' },
  });
  ok(memberReschedule.status === 403, 'Member đổi lịch task của mình → 403 (Gantt ẩn thao tác kéo thả)');

  const badDate = await call('PUT', `/tasks/${ownId}`, { token: TOK.pm, body: { startDate: 'hôm qua' } });
  ok(badDate.status === 400, 'Ngày bắt đầu không hợp lệ → 400');

  await call('DELETE', `/tasks/${ownId}`, { token: TOK.admin });
}

// ══════════════════════════════════════════════
S('5. Resources & Departments');
let deptId, resId;
{
  const d = await call('POST', '/departments', { token: TOK.admin, body: { name: 'E2E Dept', code: 'e2ed' } });
  ok(d.status === 201 && d.data.department.code === 'E2ED', 'Tạo phòng ban, code tự uppercase');
  deptId = d.data.department._id;

  const badDept = await call('POST', '/resources', {
    token: TOK.admin,
    body: { newUser: { name: 'X', email: 'e2e_x@rao.com', password: '123456' }, position: 'Dev', department: 'Không Tồn Tại' },
  });
  ok(badDept.status === 400, 'Tạo nhân sự với phòng ban không tồn tại → 400');

  const r = await call('POST', '/resources', {
    token: TOK.admin,
    body: { newUser: { name: 'E2E Nhân sự', email: 'e2e_res@rao.com', password: 'password123' },
            position: 'QA Engineer', department: 'E2E Dept', maxCapacity: 40, fte: 1, hourlyRate: 20,
            skills: [{ name: 'Testing', level: 3 }], employeeId: 'HACK-999' },
  });
  ok(r.status === 201, 'Tạo nhân sự kèm tài khoản mới → 201');
  resId = r.data?.resource?._id;
  ok(/^NV\d{4}$/.test(r.data.resource.employeeId), 'employeeId do hệ thống sinh', `(${r.data.resource.employeeId})`);
  ok(r.data.resource.employeeId !== 'HACK-999', 'employeeId client gửi lên bị bỏ qua');

  const dupUser = await call('POST', '/resources', {
    token: TOK.admin,
    body: { newUser: { name: 'trùng', email: 'e2e_res@rao.com', password: 'password123' }, position: 'X', department: 'E2E Dept' },
  });
  ok(dupUser.status === 400, 'Email trùng → 400');

  const detail = await call('GET', `/resources/${resId}`, { token: TOK.admin });
  ok(Array.isArray(detail.data.assignments), 'GET /resources/:id trả kèm assignments');

  const badLvl = await call('PUT', `/resources/${resId}/skills`, { token: TOK.admin, body: { skills: [{ name: 'X', level: 9 }] } });
  ok(badLvl.status === 400, 'skill level 9 bị từ chối (chỉ 1-4)');

  const skills = await call('PUT', `/resources/${resId}/skills`, {
    token: TOK.admin, body: { skills: [{ name: 'Testing', level: 4 }, { name: 'React', level: 2 }] },
  });
  ok(skills.data.resource.skills.length === 2, 'Cập nhật skill matrix');

  const memberSkills = await call('PUT', `/resources/${resId}/skills`, {
    token: TOK.member, body: { skills: [{ name: 'Hacked', level: 4 }] },
  });
  ok(memberSkills.status === 403, 'Member sửa skill matrix của người khác → 403');

  const ownProfile = await call('GET', '/resources/me/evaluation', { token: TOK.member });
  ok(ownProfile.status === 200 && ownProfile.data.resource._id, 'Member đọc hồ sơ năng lực của chính mình');
  const originalLevel = ownProfile.data.resource.skills.find((skill) => skill.name === 'React')?.level;
  const invalidSelf = await call('PUT', '/resources/my-evaluation', {
    token: TOK.member, body: { skills: [{ name: 'React', selfLevel: 8 }] },
  });
  ok(invalidSelf.status === 400, 'Member tự chấm sai thang level bị từ chối');
  const self = await call('PUT', '/resources/my-evaluation', {
    token: TOK.member, body: { skills: [{ name: 'React', selfLevel: 1, yearsOfExperience: 5 }, { name: 'Kỹ năng mới', selfLevel: 4, yearsOfExperience: 1 }] },
  });
  ok(self.status === 200, 'Member gửi tự đánh giá không cần quyền trang Nhân sự');
  const afterSelf = await call('GET', '/resources/me/evaluation', { token: TOK.member });
  ok(afterSelf.data.resource.skills.find((skill) => skill.name === 'React')?.level === originalLevel,
    'Tự đánh giá không đổi level chính thức của kỹ năng cũ');
  ok(afterSelf.data.resource.skills.find((skill) => skill.name === 'Kỹ năng mới')?.evaluationStatus === 'self_assessed',
    'Kỹ năng mới đang chờ quản lý duyệt');
  ok((await call('GET', '/resources/productivity/summary', { token: TOK.member })).status === 403,
    'Member không đọc được năng suất của toàn bộ nhóm');
  ok((await call('GET', '/resources/productivity/summary', { token: TOK.pm })).status === 200,
    'Quản lý đọc được tải của nhóm trong phạm vi quyền');

  const bySkill = await call('GET', '/resources?skill=Testing&skillLevel=3', { token: TOK.admin });
  ok(bySkill.data.resources.length >= 1, 'Tìm nhân sự theo skill + level');

  const virt = await call('GET', `/resources/${resId}`, { token: TOK.admin });
  ok('utilizationRate' in virt.data.resource && 'isOverloaded' in virt.data.resource, 'virtuals utilizationRate/isOverloaded có trong JSON');

  const delDept = await call('DELETE', `/departments/${deptId}`, { token: TOK.admin });
  ok(delDept.status === 400, 'Không xóa được phòng ban đang có nhân sự → 400');
}

// ══════════════════════════════════════════════
S('5b. Lịch nghỉ (unavailablePeriods)');
{
  const setLeave = (periods, token = TOK.admin) =>
    call('PUT', `/resources/${resId}`, { token, body: { unavailablePeriods: periods } });

  const saved = await setLeave([
    { startDate: '2026-10-01T00:00:00.000Z', endDate: '2026-10-05T23:59:59.000Z', reason: 'Nghỉ phép năm' },
    { startDate: '2026-11-10T00:00:00.000Z', endDate: '2026-11-12T23:59:59.000Z', reason: 'Công tác' },
  ]);
  ok(saved.status === 200 && saved.data.resource.unavailablePeriods.length === 2, 'Lưu 2 kỳ nghỉ → 200');
  ok(saved.data.resource.unavailablePeriods[0].reason === 'Nghỉ phép năm', 'Lý do được lưu kèm');

  const reversed = await setLeave([
    { startDate: '2026-10-10T00:00:00.000Z', endDate: '2026-10-01T00:00:00.000Z' },
  ]);
  ok(reversed.status === 400, 'Ngày kết thúc trước ngày bắt đầu → 400');

  const overlapping = await setLeave([
    { startDate: '2026-10-01T00:00:00.000Z', endDate: '2026-10-10T00:00:00.000Z' },
    { startDate: '2026-10-05T00:00:00.000Z', endDate: '2026-10-15T00:00:00.000Z' },
  ]);
  ok(overlapping.status === 400 && /chồng lên nhau/.test(overlapping.message || ''),
    'Hai kỳ nghỉ chồng nhau → 400');

  const badDate = await setLeave([{ startDate: 'tuần sau', endDate: '2026-10-05T00:00:00.000Z' }]);
  ok(badDate.status === 400, 'Ngày sai định dạng → 400');

  const notArray = await call('PUT', `/resources/${resId}`, {
    token: TOK.admin, body: { unavailablePeriods: 'nghỉ phép' },
  });
  ok(notArray.status === 400, 'Không phải mảng → 400');

  const memberEdit = await setLeave([], TOK.member);
  ok(memberEdit.status === 403, 'Member sửa lịch nghỉ của người khác → 403');

  // Kỳ nghỉ liền kề nhưng không giao nhau thì hợp lệ
  const adjacent = await setLeave([
    { startDate: '2026-10-01T00:00:00.000Z', endDate: '2026-10-05T00:00:00.000Z' },
    { startDate: '2026-10-06T00:00:00.000Z', endDate: '2026-10-09T00:00:00.000Z' },
  ]);
  ok(adjacent.status === 200, 'Hai kỳ nghỉ liền kề, không giao nhau → 200');

  const cleared = await setLeave([]);
  ok(cleared.status === 200 && cleared.data.resource.unavailablePeriods.length === 0,
    'Xóa hết lịch nghỉ → 200');
}

// ══════════════════════════════════════════════
S('6. Optimization — GA / CSP / Hybrid');
let gaId;
{
  const ga = await call('POST', '/optimization/run/genetic', {
    token: TOK.admin, body: { populationSize: 40, maxGenerations: 100 },
  });
  ok(ga.status === 200 && ga.data.result.status === 'completed', 'GA chạy xong');
  gaId = ga.data?.result?._id;
  const g = ga.data.result;
  ok(g.fitness > 0 && g.fitness <= 1, 'GA fitness trong khoảng (0,1]', `(${g.fitness})`);
  ok(g.metrics.averageSkillMatch >= 0 && g.metrics.averageSkillMatch <= 100, 'averageSkillMatch thang 0-100', `(${g.metrics.averageSkillMatch})`);
  ok(g.convergenceHistory.length > 0 && typeof g.convergenceHistory[0].generation === 'number',
    'convergenceHistory là mảng {generation, fitness}');
  ok(g.metrics.resourceUtilization.length > 0, 'metrics.resourceUtilization có dữ liệu');
  ok(typeof g.assignments[0].skillMatch === 'number', 'mỗi assignment có skillMatch');
  ok(g.executionTime >= 0 && 'generations' in g, 'có executionTime và generations');

  const csp = await call('POST', '/optimization/run/csp', { token: TOK.admin, body: {} });
  ok(csp.data.result.status === 'completed', 'CSP chạy xong');
  ok(csp.data.result.fitness > 0, 'CSP CÓ fitness (lỗi cũ: luôn 0)', `(${csp.data.result.fitness})`);
  ok(csp.data.result.metrics.resourceUtilization.length > 0, 'CSP có metrics đầy đủ');
  ok(typeof csp.data.result.assignments[0].skillMatch === 'number', 'CSP assignment có skillMatch');
  const cspViolations = csp.data.result.constraintReport.details.violated;
  ok(cspViolations.every((d) => d.type !== 'capacity'), 'CSP không vi phạm ràng buộc capacity');
  // Dữ liệu mẫu có công việc bắt đầu trước khi tiền nhiệm của nó kết thúc. Thuật toán
  // không đổi được ngày nên phải báo lại chứ không được im lặng bỏ qua (H4).
  ok(cspViolations.some((d) => d.type === 'dependency'),
    'CSP báo lại phụ thuộc sai thứ tự trong dữ liệu mẫu',
    cspViolations.find((d) => d.type === 'dependency')?.subject || '');

  const hy = await call('POST', '/optimization/run/hybrid', { token: TOK.admin, body: { populationSize: 30, maxGenerations: 50 } });
  ok(hy.data.result.status === 'completed', 'Hybrid chạy xong');
  ok('cspFeasible' in hy.data, 'Hybrid trả cờ cspFeasible');
  ok(hy.data.result.constraintReport !== undefined, 'Hybrid có constraintReport từ pha CSP');
  // Schema `metrics` là strict: chỉ số không khai báo sẽ bị bỏ khi lưu mà không báo gì.
  const saved = (await call('GET', `/optimization/${hy.data.result._id}`, { token: TOK.admin })).data?.result?.metrics || {};
  ok(Number.isInteger(saved.contextSwitches) && Number.isInteger(saved.convergenceGeneration),
    'Kết quả đã lưu giữ contextSwitches và convergenceGeneration',
    `contextSwitches=${saved.contextSwitches} convergenceGeneration=${saved.convergenceGeneration}`);

  // Pha GA phải chạy trên miền do pha CSP lọc, không phải chạy rời rạc như trước.
  const reduction = hy.data.result.domainReduction;
  ok(reduction?.restricted === true, 'Hybrid: GA nhận miền giá trị từ CSP');
  ok(
    reduction.feasiblePairs <= reduction.totalPairs && reduction.totalPairs > 0,
    'Số cặp khả thi không vượt quá toàn bộ không gian',
    `${reduction.feasiblePairs}/${reduction.totalPairs}`
  );
  ok(typeof reduction.tasksReopened === 'number', 'Báo số task phải mở lại miền');

  const gaOnly = await call('POST', '/optimization/run/genetic', {
    token: TOK.admin, body: { populationSize: 30, maxGenerations: 50 },
  });
  ok(gaOnly.data.result.domainReduction?.restricted !== true,
    'Chạy GA đơn lẻ thì không thu hẹp miền — khác biệt thật giữa hai chế độ');

  const hist = await call('GET', '/optimization/history', { token: TOK.admin });
  ok(hist.data.results.length >= 3, 'Lịch sử có đủ các lần chạy');
  const recent = hist.data.results.slice(0, 3);
  ok(recent.every((r) => r.fitness > 0), 'Cả 3 thuật toán đều có fitness > 0 trong lịch sử',
    `(${recent.map((r) => r.algorithm + '=' + r.fitness).join(', ')})`);

  const gone = await call('GET', '/optimization/000000000000000000000000', { token: TOK.admin });
  ok(gone.status === 404, 'Kết quả không tồn tại → 404');

  // ── So sánh song song nhiều phương án ──
  const cspId = csp.data.result._id;
  const hyId = hy.data.result._id;

  // Thứ tự cột phải theo thứ tự người dùng chọn, nên cố tình đảo so với thứ tự chạy.
  const cmpOrder = [hyId, gaId, cspId];
  const cmp = await call('GET', `/optimization/compare?ids=${cmpOrder.join(',')}`, { token: TOK.admin });
  ok(cmp.status === 200, 'GET /optimization/compare → 200 (không bị nuốt bởi route /:id)');

  const C = cmp.data?.comparison;
  ok(C.results.map((r) => String(r._id)).join(',') === cmpOrder.join(','),
    'Giữ đúng thứ tự phương án người dùng chọn');
  ok(C.results.map((r) => r.algorithm).join(',') === 'hybrid,genetic,csp', 'Đúng 3 thuật toán');

  // Payload phải gọn: bảng so sánh không dùng hai mảng nặng nhất.
  ok(C.results[0].metrics.resourceUtilization === undefined, 'Không kèm resourceUtilization');
  ok(C.results[0].constraintReport?.details === undefined, 'Không kèm constraintReport.details');
  ok(C.results[1].constraintReport === null, 'GA không có constraintReport → null, không phải 0');

  const fitnessRow = C.metrics.find((m) => m.key === 'fitness');
  ok(fitnessRow.values.length === 3 && fitnessRow.values.every((v) => typeof v === 'number'),
    'Chỉ số fitness có đủ giá trị cho cả 3');
  ok(fitnessRow.bestIndex === null ||
    fitnessRow.values[fitnessRow.bestIndex] === Math.max(...fitnessRow.values),
    'bestIndex của fitness trỏ đúng giá trị lớn nhất', `(${fitnessRow.values.join(' / ')})`);

  const timeRow = C.metrics.find((m) => m.key === 'executionTime');
  ok(timeRow.higherIsBetter === false &&
    (timeRow.bestIndex === null || timeRow.values[timeRow.bestIndex] === Math.min(...timeRow.values)),
    'Thời gian chạy: nhỏ hơn mới là thắng');

  const utilRow = C.metrics.find((m) => m.key === 'averageUtilization');
  ok(utilRow.higherIsBetter === null && utilRow.bestIndex === null,
    'Tỉ lệ sử dụng là chỉ số tham khảo, không trao giải cho ai');

  const violatedRow = C.metrics.find((m) => m.key === 'violatedConstraints');
  ok(violatedRow.values[1] === null, 'GA không có số ràng buộc vi phạm → null chứ không quy về 0');

  const diff = C.assignments;
  ok(diff.rows.length > 0 && diff.rows.every((r) => r.cells.length === 3),
    'Mỗi công việc có đúng 3 ô, kể cả ô trống');
  ok(diff.rows.every((r) => !r.agreed || r.comparable), 'Chỉ công việc so được mới tính là đồng thuận');
  ok(diff.agreed <= diff.comparable && diff.comparable <= diff.total, 'Đếm đồng thuận không vượt mẫu số');
  ok(diff.agreementRate === null || (diff.agreementRate >= 0 && diff.agreementRate <= 100),
    'Tỉ lệ đồng thuận trong khoảng 0-100', `(${diff.agreementRate}%)`);
  const firstAgreed = diff.rows.findIndex((r) => r.agreed);
  const lastDiffer = diff.rows.map((r) => r.agreed).lastIndexOf(false);
  ok(firstAgreed === -1 || lastDiffer < firstAgreed, 'Công việc khác nhau xếp lên trước');

  ok(C.warnings.length === 0, 'Ba lần chạy cùng phạm vi → không cảnh báo gì');

  // Chạy thêm một phương án chỉ trong 1 dự án để kiểm tra cảnh báo lệch phạm vi.
  const scoped = await call('POST', '/optimization/run/genetic', {
    token: TOK.admin, body: { projectId, populationSize: 20, maxGenerations: 20 },
  });
  const mixed = await call('GET', `/optimization/compare?ids=${gaId},${scoped.data.result._id}`, { token: TOK.admin });
  ok(mixed.data.comparison.warnings.length >= 2,
    'So khác phạm vi → cảnh báo cả về dự án lẫn số công việc',
    `(${mixed.data.comparison.warnings.length} cảnh báo)`);

  const one = await call('GET', `/optimization/compare?ids=${gaId}`, { token: TOK.admin });
  ok(one.status === 400, 'So sánh 1 phương án → 400');
  const dup = await call('GET', `/optimization/compare?ids=${gaId},${gaId}`, { token: TOK.admin });
  ok(dup.status === 400, 'Chọn trùng một phương án hai lần → 400 (khử trùng trước khi đếm)');
  const tooMany = await call('GET', `/optimization/compare?ids=${[gaId, cspId, hyId, gaId + '', '000000000000000000000001', '000000000000000000000002'].join(',')}`, { token: TOK.admin });
  ok(tooMany.status === 400, 'So sánh quá 4 phương án → 400');
  const badId = await call('GET', `/optimization/compare?ids=${gaId},khong-phai-id`, { token: TOK.admin });
  ok(badId.status === 400, 'ID sai định dạng → 400');
  const missing = await call('GET', `/optimization/compare?ids=${gaId},000000000000000000000000`, { token: TOK.admin });
  ok(missing.status === 404, 'Có ID không tồn tại → 404');

  const memberApply = await call('POST', `/optimization/${gaId}/apply`, { token: TOK.member });
  ok(memberApply.status === 403, 'Member áp dụng kết quả → 403');

  // A notification is sent only when the assignee actually changes. Make the
  // seeded member's proposed task unassigned so this check does not depend on
  // whether the stochastic algorithm retained the existing assignment.
  const memberResource = (await call('GET', '/resources/me/evaluation', { token: TOK.member })).data?.resource;
  const memberAssignment = g.assignments.find((a) => String(a.resource) === memberResource?._id);
  ok(Boolean(memberAssignment), 'Phương án có công việc đề xuất cho member');
  if (memberAssignment) {
    const unassigned = await call('PUT', `/tasks/${memberAssignment.task}`, { token: TOK.admin, body: { assignee: null } });
    ok(unassigned.status === 200, 'Chuẩn bị công việc thực sự đổi người khi áp dụng');
  }

  const applied = await call('POST', `/optimization/${gaId}/apply`, { token: TOK.admin });
  ok(applied.status === 200 && applied.data.appliedCount > 0, 'Admin áp dụng kết quả', `(${applied.data?.appliedCount} task)`);

  // Trước đây chỗ này gọi sendNotification với recipient: null nên áp dụng xong
  // KHÔNG ai được báo. Kiểm bằng hộp thông báo của chính người được giao việc.
  const memberNotifs = await call('GET', '/notifications', { token: TOK.member });
  const fromApply = (memberNotifs.data?.notifications || []).filter(
    (n) => n.title === 'Phân công từ kết quả tối ưu hóa'
  );
  ok(fromApply.length > 0, 'Áp dụng xong thì người được giao việc nhận được thông báo');
  ok(fromApply.length === 1,
    'Mỗi người chỉ nhận MỘT thông báo gộp, không phải mỗi task một cái',
    `(${fromApply.length})`);
  ok(fromApply[0]?.type === 'task_assigned',
    'Đúng loại task_assigned — đây cũng là loại duy nhất được gửi email');

  const twice = await call('POST', `/optimization/${gaId}/apply`, { token: TOK.admin });
  ok(twice.status === 400, 'Áp dụng lần 2 → 400');
}

// ══════════════════════════════════════════════
S('7. Analytics');
{
  const dash = await call('GET', '/analytics/dashboard', { token: TOK.admin });
  ok(dash.data.projects && dash.data.tasks && dash.data.resources, 'dashboard trả đủ 3 nhóm');
  ok(Array.isArray(dash.data.recentTasks) && Array.isArray(dash.data.recentOptimizations), 'dashboard có recentTasks/recentOptimizations');
  ok(Array.isArray(dash.data.projectProgress) && dash.data.projectProgress.every((row) => 'taskProgress' in row && 'overdue' in row),
    'dashboard trả tiến độ của từng dự án và số việc trễ hạn');

  const fixtures = [];
  for (const body of [
    { title: 'Attention: overdue and unassigned', status: 'todo', startDate: '2000-01-01', endDate: '2000-01-02' },
    { title: 'Attention: completed in the past', status: 'done', startDate: '2000-01-01', endDate: '2000-01-02' },
    { title: 'Attention: no deadline', status: 'todo' },
  ]) {
    const created = await call('POST', '/tasks', { token: TOK.admin, body: { ...body, project: projectId } });
    fixtures.push(created.data?.task?._id);
  }
  const attention = await call('GET', '/analytics/dashboard', { token: TOK.admin });
  ok(attention.data.tasks.overdue === dash.data.tasks.overdue + 1, 'Trễ hạn loại công việc đã xong và công việc không có hạn');
  ok(attention.data.tasks.unassigned === dash.data.tasks.unassigned + 2, 'Chưa phân công chỉ đếm công việc chưa hoàn thành');
  const unassigned = await call('GET', `/tasks?unassigned=true&includeSubtasks=true&project=${projectId}`, { token: TOK.admin });
  ok(unassigned.data.tasks.some(t => t._id === fixtures[0]) && unassigned.data.tasks.some(t => t._id === fixtures[2]), 'Bộ lọc chưa phân công trả về công việc cần người phụ trách');
  ok(unassigned.data.tasks.every(t => !t.assignee && t.status !== 'done'), 'Bộ lọc chưa phân công loại công việc đã giao và đã xong');
  const resourceList = await call('GET', '/resources?isActive=true&limit=100', { token: TOK.admin });
  ok(attention.data.resources.overloaded === resourceList.data.resources.filter(r => r.isOverloaded).length, 'Quá tải dựa trên giờ công vượt capacity, không suy ra từ trạng thái sẵn sàng');
  for (const id of fixtures.filter(Boolean)) await call('DELETE', `/tasks/${id}`, { token: TOK.admin });

  const util = await call('GET', '/analytics/utilization', { token: TOK.admin });
  ok('highBurnout' in util.data.summary, 'summary.highBurnout tồn tại (lỗi cũ: client đọc highBurnoutRisk)');
  ok(util.data.resources.every((r) => ['low', 'medium', 'high'].includes(r.burnoutRisk)), 'burnoutRisk chỉ nhận low/medium/high');
  ok(Array.isArray(util.data.departments), 'có tổng hợp theo phòng ban');
  const sorted = util.data.resources.every((r, i, a) => i === 0 || a[i - 1].utilization >= r.utilization);
  ok(sorted, 'resources sắp xếp giảm dần theo utilization');

  const ta = await call('GET', '/analytics/tasks', { token: TOK.admin });
  ok(Array.isArray(ta.data.byStatus) && Array.isArray(ta.data.byProject), 'analytics/tasks trả byStatus + byProject');
  ok(typeof ta.data.hours.efficiency === 'number', 'có chỉ số hiệu suất giờ');

  const cmp = await call('GET', `/analytics/optimization-comparison/${gaId}`, { token: TOK.admin });
  ok(typeof cmp.data.metrics?.before?.stdDev === 'number', 'metrics.before.stdDev là number');
  ok(typeof cmp.data.metrics?.after?.stdDev === 'number', 'metrics.after.stdDev là number');
  ok(typeof cmp.data.metrics?.after?.overloadedCount === 'number', 'metrics.after.overloadedCount là number');
  ok(typeof cmp.data.metrics?.after?.avgSkillMatch === 'number', 'metrics.after.avgSkillMatch là number');
  ok(cmp.data.resources.every((r) => r.resourceId && r.resourceName && 'beforeWorkload' in r && 'afterWorkload' in r),
    'resources[] đủ field cho bảng client');
  ok(Array.isArray(cmp.data.current) && Array.isArray(cmp.data.optimized), 'giữ tương thích ngược current/optimized');

  // ── Xu hướng khối lượng theo thời gian ──
  const trend = await call('GET', '/analytics/workload-trend', { token: TOK.admin });
  ok(trend.status === 200 && Array.isArray(trend.data.trend.buckets), 'GET /analytics/workload-trend → 200');

  const T = trend.data.trend;
  ok(T.buckets.length > 0 && T.totals.length === T.buckets.length,
    'Số mốc thời gian khớp với số điểm dữ liệu', `(${T.buckets.length} mốc, gộp theo ${T.granularity})`);
  ok(T.resources.length > 0 && T.resources.every((r) => r.load.length === T.buckets.length && r.capacity.length === T.buckets.length),
    'Mỗi nhân sự có đủ chuỗi tải và chuỗi capacity');
  ok(T.totals.every((t) => t.utilization === null || (t.utilization >= 0 && t.capacity > 0)),
    'Tỉ lệ chỉ có mặt khi có capacity, còn lại là null');
  ok(typeof T.excluded.unassignedHours === 'number' && typeof T.excluded.unscheduledHours === 'number',
    'Báo lại số giờ không đặt được lên trục thời gian',
    `(${T.excluded.unassignedHours}h chưa giao, ${T.excluded.unscheduledHours}h thiếu ngày)`);

  const weekly = await call('GET', '/analytics/workload-trend?granularity=week', { token: TOK.admin });
  ok(weekly.data.trend.granularity === 'week' && weekly.data.trend.buckets.length <= T.buckets.length,
    'Gộp theo tuần cho ít mốc hơn hoặc bằng theo ngày');

  const scopedTrend = await call('GET', `/analytics/workload-trend?projectId=${projectId}`, { token: TOK.admin });
  ok(scopedTrend.status === 200, 'Lọc theo dự án → 200');

  const badRange = await call('GET', '/analytics/workload-trend?from=hom-qua', { token: TOK.admin });
  ok(badRange.status === 400, 'Khoảng thời gian sai định dạng → 400');
  const reversed = await call('GET', '/analytics/workload-trend?from=2027-01-01&to=2026-01-01', { token: TOK.admin });
  ok(reversed.status === 400, 'Khoảng thời gian đảo ngược (from > to) → 400', `status=${reversed.status}`);
  const badProject = await call('GET', '/analytics/workload-trend?projectId=abc', { token: TOK.admin });
  ok(badProject.status === 400, 'ID dự án sai định dạng → 400');
}

// ══════════════════════════════════════════════
S('8. Notifications & Activity Logs');
{
  const n = await call('GET', '/notifications', { token: TOK.admin });
  ok(Array.isArray(n.data.notifications) && typeof n.unreadCount === 'number', 'GET /notifications + unreadCount');
  ok((await call('PATCH', '/notifications/read-all', { token: TOK.admin })).status === 200, 'Đánh dấu tất cả đã đọc');

  const logs = await call('GET', '/activity-logs?limit=100', { token: TOK.admin });
  ok(logs.data.logs.length > 0, 'ActivityLog đã ghi nhận hành động', `(${logs.total} bản ghi)`);
  const actions = new Set(logs.data.logs.map((l) => l.action));
  ok(actions.has('CREATE_PROJECT') && actions.has('CREATE_TASK'), 'ghi nhận CREATE_PROJECT và CREATE_TASK');
  ok(actions.has('APPLY_OPTIMIZATION'), 'ghi nhận APPLY_OPTIMIZATION');
  // Lọc theo action thay vì quét trang đầu: thao tác này chạy từ rất sớm trong
  // bộ test nên đã bị 20 bản ghi mới hơn đẩy khỏi trang mặc định.
  const recalcLogs = await call('GET', '/activity-logs?action=RECALCULATE_WORKLOAD', { token: TOK.admin });
  ok((recalcLogs.data?.logs || []).length > 0,
    'ghi nhận RECALCULATE_WORKLOAD — thao tác Admin ghi đè workload toàn hệ thống');
  ok(logs.data.logs.every((l) => l.description && l.entityType), 'mỗi log có description + entityType');

  const stats = await call('GET', '/activity-logs/stats', { token: TOK.admin });
  ok(typeof stats.data.total === 'number' && Array.isArray(stats.data.byEntityType), 'GET /activity-logs/stats');

  const memberClear = await call('DELETE', '/activity-logs', { token: TOK.member });
  ok(memberClear.status === 403, 'Member xóa nhật ký → 403');
}

// ══════════════════════════════════════════════
S('9. Dọn dẹp fixture');
{
  await call('DELETE', `/resources/${resId}`, { token: TOK.admin });
  const dd = await call('DELETE', `/departments/${deptId}`, { token: TOK.admin });
  ok(dd.status === 200, 'Xóa phòng ban sau khi hết nhân sự → 200');

  const noForce = await call('DELETE', `/projects/${projectId}`, { token: TOK.admin });
  ok(noForce.status === 400, 'Xóa dự án còn task → 400 (yêu cầu ?force=true)');
  const forced = await call('DELETE', `/projects/${projectId}?force=true`, { token: TOK.admin });
  ok(forced.status === 200, 'Xóa dự án với ?force=true → 200');
  const orphan = await call('GET', `/tasks/${taskB}`, { token: TOK.admin });
  ok(orphan.status === 404, 'Task của dự án đã xóa cũng bị xóa theo');

  const afterDeletes = await call('GET', '/activity-logs?limit=100', { token: TOK.admin });
  const deleteActions = new Set((afterDeletes.data?.logs || []).map((l) => l.action));
  ok(deleteActions.has('DELETE_RESOURCE'), 'Xóa nhân sự để lại vết trong nhật ký');
  ok(deleteActions.has('DELETE_DEPARTMENT'), 'Xóa phòng ban để lại vết trong nhật ký');

  // Để cuối cùng vì nó xóa sạch nhật ký. Điểm cần kiểm: bản ghi "đã xóa nhật ký"
  // phải SỐNG SÓT — ghi trước lệnh xóa thì chính nó bị cuốn đi, và thao tác xóa
  // sạch vết trở thành thao tác duy nhất không để lại vết.
  const cleared = await call('DELETE', '/activity-logs', { token: TOK.admin });
  ok(cleared.status === 200, 'Admin xóa nhật ký → 200');

  const afterClear = await call('GET', '/activity-logs', { token: TOK.admin });
  const remaining = afterClear.data?.logs || [];
  ok(remaining.length === 1, 'Sau khi xóa sạch còn đúng 1 bản ghi', `(${remaining.length})`);
  ok(remaining[0]?.action === 'CLEAR_ACTIVITY_LOGS',
    'Bản ghi còn lại chính là vết của thao tác xóa nhật ký');
}

// ══════════════════════════════════════════════
process.exit(summary() ? 1 : 0);
