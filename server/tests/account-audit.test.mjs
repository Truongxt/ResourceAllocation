// Tạo tài khoản, đổi quyền và vết của chúng trong nhật ký hoạt động. Trước 25/12/2026:
// Admin thường tạo được Admin mới qua POST /auth/users, PM đổi được email đăng nhập của người khác qua PUT /resources/:id, và không thao tác nào
// trong số này để lại vết.
import { call, login, ok, section as S, summary } from './helpers.mjs';

const stamp = Date.now();
const COMPANY = `Công ty Audit ${stamp}`;
const ownerEmail = `audit.owner.${stamp}@audit.com`;
// Admin của bộ dữ liệu mẫu không phải Owner, nên bộ này tự đăng ký một công ty riêng.
await call('POST', '/auth/register', {
  body: { name: 'Owner Audit', email: ownerEmail, password: 'password123', companyName: COMPANY, phone: '0900000000' },
});
const owner = await login(ownerEmail);

const mkUser = (token, tag, extra = {}) => call('POST', '/auth/users', {
  token,
  body: { name: `Audit ${tag} ${stamp}`, email: `audit.${tag}.${stamp}@rao.com`, password: 'password123', ...extra },
});
await call('POST', '/departments', { token: owner, body: { name: 'Engineering' } });
await mkUser(owner, 'pm', { role: 'project_manager' });
const pm = await login(`audit.pm.${stamp}@rao.com`);
const lastLog = async (action, entityId) => {
  const res = await call('GET', `/activity-logs?action=${action}&limit=50`, { token: owner });
  return (res.data?.logs || []).find((l) => String(l.entityId) === String(entityId));
};

S('Chỉ Owner tạo được tài khoản Admin');
const admin2 = await mkUser(owner, 'admin2', { role: 'admin' });
ok(admin2.status === 201, 'Owner tạo được Admin', `status=${admin2.status}`);
const plainAdmin = await login(`audit.admin2.${stamp}@rao.com`);
{
  const denied = await mkUser(plainAdmin, 'admin3', { role: 'admin' });
  ok(denied.status === 403, 'Admin không phải Owner tạo Admin → 403', `status=${denied.status}`);
  const allowed = await mkUser(plainAdmin, 'mem', { role: 'member' });
  ok(allowed.status === 201, 'Admin không phải Owner vẫn tạo được Thành viên', `status=${allowed.status}`);
  const viaResource = await call('POST', '/resources', {
    token: pm,
    body: { position: 'Dev', department: 'Engineering', newUser: { name: 'Leo quyền', email: `audit.leo.${stamp}@rao.com`, password: 'password123', role: 'admin' } },
  });
  ok(viaResource.status === 400, 'PM tạo Admin qua POST /resources → 400', `status=${viaResource.status} ${viaResource.message}`);
}

S('Không có mật khẩu mặc định đoán được');
{
  const made = await mkUser(owner, 'nopass', { password: undefined });
  ok(made.status === 201, 'Tạo tài khoản không gửi mật khẩu → 201', `status=${made.status}`);
  ok(!(await login(`audit.nopass.${stamp}@rao.com`, '123456')), 'Không đăng nhập được bằng 123456');
  const viaResource = await call('POST', '/resources', {
    token: pm,
    body: { position: 'Dev', department: 'Engineering', newUser: { name: 'Không mật khẩu', email: `audit.nores.${stamp}@rao.com`, role: 'member' } },
  });
  ok(viaResource.status === 201, 'Tạo nhân sự không gửi mật khẩu → 201', `status=${viaResource.status}`);
  ok(!(await login(`audit.nores.${stamp}@rao.com`, 'password123')), 'Không đăng nhập được bằng password123');
  ok(viaResource.data?.emailStatus?.sent === false, 'Báo rõ khi thư mời chưa gửi được');
  ok(!/plainPassword|inviteLogin/.test(JSON.stringify([made.data, viaResource.data])), 'Phản hồi không lộ mật khẩu hay token mời');
  const short = await call('POST', '/resources', {
    token: pm,
    body: { position: 'Dev', department: 'Engineering', newUser: { name: 'Ngắn', email: `audit.ngan.${stamp}@rao.com`, password: '123' } },
  });
  ok(short.status === 400, 'Mật khẩu có nhập nhưng quá ngắn → 400', `status=${short.status}`);
}

S('Email đăng nhập: PM không đổi được qua hồ sơ nhân sự');
{
  const list = await call('GET', '/resources?limit=200', { token: owner });
  const target = (list.data?.resources || []).find((r) => r.user?.email === `audit.mem.${stamp}@rao.com`);
  ok(!!target, 'Chuẩn bị: có hồ sơ nhân sự');
  const denied = await call('PUT', `/resources/${target?._id}`, { token: pm, body: { email: `audit.chiem.${stamp}@rao.com` } });
  ok(denied.status === 403, 'PM đổi email người khác → 403', `status=${denied.status}`);
  const same = await call('PUT', `/resources/${target?._id}`, { token: pm, body: { email: target?.user?.email, position: 'QA' } });
  ok(same.status === 200, 'PM gửi lại đúng email cũ thì vẫn sửa được hồ sơ', `status=${same.status}`);
}

S('Thao tác tài khoản và quyền có vết trong nhật ký');
{
  const { data } = await mkUser(owner, 'target');
  const id = data.user._id;
  ok(!!(await lastLog('CREATE_USER', id)), 'Tạo tài khoản');
  const steps = [
    ['UPDATE_USER_ROLE', 'role', { role: 'project_manager' }],
    ['UPDATE_USER_APP_PERMISSIONS', 'app-permissions', { appPermissions: { projects: 'view' } }],
    ['UPDATE_APP_ADMIN', 'app-admin', { appAdmins: ['optimize'] }],
    ['UPDATE_USER_SPECIAL_GRANTS', 'special-grants', { specialGrants: ['can_change_email'] }],
    ['UPDATE_USER_EMAIL', 'email', { email: `audit.moi.${stamp}@rao.com` }],
    ['RESET_USER_PASSWORD', 'reset-password', { newPassword: 'matkhaumoi456' }],
    ['DISABLE_USER_2FA', 'disable-2fa', {}],
    ['UPDATE_USER_OWNER', 'owner', { isOwner: true }],
    ['UPDATE_USER_STATUS', 'status', { isActive: false }],
  ];
  for (const [action, path, body] of steps) {
    const res = await call('PUT', `/auth/users/${id}/${path}`, { token: owner, body });
    const log = await lastLog(action, id);
    ok(res.status === 200 && !!log && log.userEmail === ownerEmail, `${action} ghi đúng người thực hiện`, `status=${res.status}`);
    if (action === 'RESET_USER_PASSWORD') {
      ok(!JSON.stringify(log || {}).includes('matkhaumoi456'), 'Vết đặt lại mật khẩu không chứa mật khẩu');
    }
  }
}

S('Thành viên và phân quyền dự án');
{
  const project = (await call('POST', '/projects', {
    token: owner, body: { name: `Audit dự án ${stamp}`, startDate: '2026-11-02', endDate: '2026-12-31' },
  })).data?.project?._id;
  const userId = admin2.data.user._id;
  const ghost = await call('POST', `/projects/${project}/members`, { token: owner, body: { user: '64b000000000000000000001' } });
  ok(ghost.status === 404, 'Thêm người không tồn tại → 404', `status=${ghost.status}`);
  await call('POST', `/projects/${project}/members`, { token: owner, body: { user: userId } });
  ok(!!(await lastLog('ADD_PROJECT_MEMBER', project)), 'Thêm thành viên có vết');
  await call('PUT', `/projects/${project}/members/${userId}`, { token: owner, body: { allocation: 40 } });
  ok(!!(await lastLog('UPDATE_PROJECT_MEMBER', project)), 'Sửa thành viên có vết');
  await call('PATCH', `/projects/${project}/permissions`, { token: owner, body: { permissions: { allowMembersViewAllTasks: false } } });
  ok(!!(await lastLog('UPDATE_PROJECT_PERMISSIONS', project)), 'Đổi phân quyền dự án có vết');
  await call('DELETE', `/projects/${project}/members/${userId}`, { token: owner });
  ok(!!(await lastLog('REMOVE_PROJECT_MEMBER', project)), 'Đưa thành viên ra có vết');
}

S('Dự án đã lưu trữ: nhóm việc và bàn giao quản lý đều bị từ chối');
{
  const project = (await call('POST', '/projects', {
    token: owner, body: { name: `Audit lưu trữ ${stamp}`, startDate: '2026-11-02', endDate: '2026-12-31' },
  })).data?.project;
  const group = (await call('POST', '/task-groups', { token: owner, body: { name: 'Nhóm cũ', project: project._id } })).data?.group;
  const arch = await call('POST', `/projects/${project._id}/archive`, { token: owner });
  ok(arch.status === 200 && !!group, 'Chuẩn bị: dự án có nhóm việc, đã lưu trữ', `status=${arch.status}`);
  const create = await call('POST', '/task-groups', { token: owner, body: { name: 'Nhóm mới', project: project._id } });
  ok(create.status === 409, 'Tạo nhóm việc → 409', `status=${create.status}`);
  const rename = await call('PUT', `/task-groups/${group._id}`, { token: owner, body: { name: 'Đổi tên' } });
  ok(rename.status === 409, 'Sửa nhóm việc → 409', `status=${rename.status}`);
  const remove = await call('DELETE', `/task-groups/${group._id}`, { token: owner });
  ok(remove.status === 409, 'Xóa nhóm việc → 409', `status=${remove.status}`);
  const fromUserId = String(project.manager?._id || project.manager);
  const bulk = await call('POST', '/projects/bulk-reassign', {
    token: owner, body: { fromUserId, toUserId: admin2.data.user._id, projectIds: [project._id], actionType: 'replace_manager' },
  });
  ok(bulk.status === 409, 'Bàn giao quản lý hàng loạt → 409', `status=${bulk.status}`);
}

process.exit(summary() ? 1 : 0);
