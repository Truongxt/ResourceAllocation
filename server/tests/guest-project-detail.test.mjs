// Khách mời mở chi tiết dự án.
//
// Trước đây danh sách dự án (`buildProjectQuery`) ẩn dự án chưa liên quan khỏi khách mời, nhưng
// `GET /projects/:id` chỉ kiểm cùng công ty nên mở thẳng theo id vẫn ra đủ chi tiết và việc.
// Bộ này khóa: khách mời chỉ mở được dự án mình quản lý, tạo, là thành viên hoặc có việc; dự án
// khác trả 403; thành viên thường không bị ảnh hưởng.
import { call, login, ok, section, summary } from './helpers.mjs';

const stamp = Date.now();
const admin = await login('admin@rao.com');
const pm = await login('pm@rao.com');
const nam = await login('nam.tran@rao.com');
const email = `khach.chitiet.${stamp}@doitac.com`;

section('Chuẩn bị');
const guestUser = await call('POST', '/auth/guests', { token: admin, body: { name: 'Khách chi tiết', email, password: 'password123' } });
const guestId = guestUser.data?.guest?._id;
ok(guestUser.status === 201 && guestId, 'Tạo tài khoản khách mời', `status=${guestUser.status}`);
const guest = await login(email, 'password123');
let codeSeq = 0;
const mkProject = async (label) => (await call('POST', '/projects', { token: pm, body: { name: `${label} ${stamp}`, code: `G${(codeSeq += 1)}${String(stamp).slice(-8)}`, startDate: '2026-01-01', endDate: '2027-01-01' } })).data?.project;
const outside = await mkProject('Ngoài');
const member = await mkProject('Thành viên');
const withTask = await mkProject('CóViệc');
const addM = await call('POST', `/projects/${member._id}/members`, { token: pm, body: { user: guestId, role: 'developer', allocation: 10 } });
ok(addM.status === 200 || addM.status === 201, 'Thêm khách vào dự án', `status=${addM.status} ${addM.message || ''}`);
await call('POST', '/tasks', { token: pm, body: { title: 'Việc của khách', project: withTask._id, assignee: guestId, estimatedHours: 2 } });
await call('POST', '/tasks', { token: pm, body: { title: 'Việc nội bộ', project: outside._id, estimatedHours: 2 } });

section('Khách mời');
const denied = await call('GET', `/projects/${outside._id}`, { token: guest });
ok(denied.status === 403, 'Dự án chưa liên quan → 403', `status=${denied.status}`);
ok(!JSON.stringify(denied).includes('Việc nội bộ'), 'Phản hồi 403 không lộ việc của dự án');
const asMember = await call('GET', `/projects/${member._id}`, { token: guest });
ok(asMember.status === 200, 'Dự án mình là thành viên → 200', `status=${asMember.status}`);
const asAssignee = await call('GET', `/projects/${withTask._id}`, { token: guest });
ok(asAssignee.status === 200, 'Dự án có việc giao cho mình → 200', `status=${asAssignee.status}`);
const list = await call('GET', '/projects', { token: guest });
ok(!(list.data?.projects || []).some((p) => p._id === outside._id), 'Danh sách vẫn ẩn dự án chưa liên quan');

section('Người khác không bị ảnh hưởng');
ok((await call('GET', `/projects/${outside._id}`, { token: nam })).status === 200, 'Thành viên thường vẫn mở được dự án nội bộ → 200');
ok((await call('GET', `/projects/${outside._id}`, { token: admin })).status === 200, 'Quản trị viên mở được → 200');

process.exit(summary() ? 1 : 0);
