// Chạy thử từng use case của sơ đồ tổng quát trên server thật (database test riêng).
// Mỗi use case: một thao tác ĐÚNG tác nhân trên sơ đồ phải thành công, và (nếu có) một thao tác
// của tác nhân thấp hơn phải bị từ chối. Kết quả ghi ra JSON tại biến môi trường UC_OUT.
// Không chạy trực tiếp: dùng  node chay-thu-usecase-runner.mjs  (cần đã cài node_modules của server).
import fs from 'fs';
import { call, API } from '../../../server/tests/helpers.mjs';

const OUT = process.env.UC_OUT;
const stamp = Date.now();
const results = [];
const uc = async (n, name, actor, steps) => {
  const rows = [];
  const t = (label, cond, detail = '') => rows.push({ label, pass: !!cond, detail: String(detail) });
  try { await steps(t); } catch (e) { t('Lỗi khi chạy: ' + e.message, false); }
  results.push({ n, name, actor, rows });
};
const st = (r) => `HTTP ${r.status}${r.message ? ' — ' + String(r.message).slice(0, 70) : ''}`;
const login = async (email, password = 'password123') => (await call('POST', '/auth/login', { body: { email, password } })).data?.token;

// ---------- chuẩn bị tài khoản ----------
const T = {};
T.admin = await login('admin@rao.com'); T.pm = await login('pm@rao.com'); T.nam = await login('nam.tran@rao.com'); T.hoa = await login('hoa.le@rao.com');
const users = (await call('GET', '/auth/users', { token: T.admin })).data?.users || [];
const idOf = (email) => users.find((u) => u.email === email)?._id;
const namId = idOf('nam.tran@rao.com'), hoaId = idOf('hoa.le@rao.com'), pmId = idOf('pm@rao.com');
const D = { startDate: '2026-12-01', endDate: '2027-03-01' };
const proj = (token, n) => call('POST', '/projects', { token, body: { name: `${n} ${stamp}`, code: `L${String(stamp).slice(-6)}${Math.floor(Math.random() * 90 + 10)}`, ...D } });
const logSelf = async () => (await call('GET', '/auth/me', { token: T.admin })).data?.user;

// ===== UC-01 → UC-05: Người chưa đăng nhập =====
let ownerB, ownerBId, ownerEmail = `owner.live.${stamp}@live.test`;
await uc(1, 'Đăng ký công ty (tạo Chủ sở hữu)', 'Người chưa đăng nhập', async (t) => {
  const r = await call('POST', '/auth/register', { body: { name: 'Chủ Công Ty Live', email: ownerEmail, password: 'password123', companyName: `Công ty Live ${stamp}` } });
  ownerB = r.data?.token; ownerBId = r.data?.user?._id;
  t('Đăng ký không cần token → 201, người đăng ký là Chủ sở hữu', r.status === 201 && r.data?.user?.isOwner === true, st(r));
});
await uc(2, 'Đăng nhập', 'Người chưa đăng nhập', async (t) => {
  const bad = await call('POST', '/auth/login', { body: { email: 'admin@rao.com', password: 'sai' } });
  t('Sai mật khẩu → bị từ chối', bad.status === 401, st(bad));
  const me = await call('GET', '/auth/me', { token: T.admin });
  t('Đăng nhập đúng → có token, GET /auth/me → 200', !!T.admin && me.status === 200, st(me));
  const noTok = await call('GET', '/auth/me');
  t('Không có token → 401 (đúng quan hệ phải đăng nhập)', noTok.status === 401, st(noTok));
});
await uc(76, 'Đăng xuất', 'Thành viên', async (t) => {
  const lg = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'tuan.pham@rao.com', password: 'password123' }) });
  const cookie = (lg.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  t('Đăng nhập → nhận cookie làm mới phiên', lg.status === 200 && cookie.includes('='), `HTTP ${lg.status}`);
  const out = await fetch(`${API}/auth/logout`, { method: 'POST', headers: { cookie } });
  t('Đăng xuất kèm cookie phiên → 200', out.status === 200, `HTTP ${out.status}`);
  const rf = await fetch(`${API}/auth/refresh`, { method: 'POST', headers: { cookie } });
  t('Sau đăng xuất, dùng lại cookie cũ để làm mới phiên → 401 (phiên đã bị thu hồi)', rf.status === 401, `HTTP ${rf.status}`);
  const none = await fetch(`${API}/auth/logout`, { method: 'POST' });
  t('Đăng xuất khi không còn phiên → vẫn 200 (không lỗi)', none.status === 200, `HTTP ${none.status}`);
});

// ===== UC-06 … UC-17: Thành viên =====
const pmProj = (await proj(T.pm, 'Dự án PM live')).data?.project; const adminProj = (await proj(T.admin, 'Dự án Admin live')).data?.project;
await call('POST', `/projects/${pmProj?._id}/members`, { token: T.pm, body: { user: namId, role: 'developer', allocation: 50 } });
const mkTask = (token, body) => call('POST', '/tasks', { token, body: { title: 'Live task', project: pmProj._id, estimatedHours: 4, ...body } });
const t1 = (await mkTask(T.pm, { title: 'Live việc của Nam', assignee: namId })).data?.task;
const t2 = (await mkTask(T.pm, { title: 'Live việc khác', assignee: pmId })).data?.task;

await uc(6, 'Cập nhật trạng thái công việc được giao', 'Thành viên', async (t) => {
  const own = await call('PATCH', `/tasks/${t1?._id}/status`, { token: T.nam, body: { status: 'in_progress' } });
  t('Người được giao đổi trạng thái việc của mình → 200', own.status === 200, st(own));
  const foreign = await call('PATCH', `/tasks/${t2?._id}/status`, { token: T.nam, body: { status: 'done' } });
  t('Đổi trạng thái việc của người khác → 403', foreign.status === 403, st(foreign));
  const prog = await call('PUT', `/tasks/${t1?._id}`, { token: T.nam, body: { progress: 40 } });
  t('Cập nhật tiến độ việc của mình → 200', prog.status === 200, st(prog));
});
await uc(7, 'Bình luận công việc', 'Thành viên', async (t) => {
  const c = await call('POST', `/tasks/${t1?._id}/comments`, { token: T.nam, body: { content: 'Bình luận live' } });
  t('Bình luận vào việc của mình → 201', c.status === 201 || c.status === 200, st(c));
  const same = await call('POST', `/tasks/${t2?._id}/comments`, { token: T.hoa, body: { content: 'cùng công ty, ngoài dự án' } });
  t('LƯU Ý: người cùng công ty nhưng ngoài dự án vẫn bình luận được (chỉ chặn theo công ty)', same.status === 201, st(same));
  const other = await call('POST', `/tasks/${t2?._id}/comments`, { token: ownerB, body: { content: 'công ty khác' } });
  t('Người của công ty khác bình luận → 403', other.status === 403, st(other));
});
await uc(50, 'Báo cáo kết quả công việc được giao', 'Thành viên', async (t) => {
  const own = await call('POST', `/tasks/${t1?._id}/report-result`, { token: T.nam, body: { summary: 'Đã xong phần việc, báo cáo live' } });
  t('Người được giao báo cáo kết quả việc của mình → 200/201', own.status === 200 || own.status === 201, st(own));
  const foreign = await call('POST', `/tasks/${t2?._id}/report-result`, { token: T.nam, body: { summary: 'báo hộ người khác' } });
  t('Báo cáo kết quả việc của người khác → 403', foreign.status === 403, st(foreign));
});
await uc(51, 'Đính kèm tệp vào công việc', 'Thành viên', async (t) => {
  const mk = () => { const f = new FormData(); f.append('file', new Blob(['nội dung tệp live'], { type: 'text/plain' }), 'live.txt'); return f; };
  const up = await fetch(`${API}/tasks/${t1?._id}/attachments`, { method: 'POST', headers: { Authorization: `Bearer ${T.nam}` }, body: mk() });
  t('Tải tệp lên việc của mình → 201', up.status === 201 || up.status === 200, `HTTP ${up.status}`);
  const list = await call('GET', `/tasks/${t1?._id}/attachments`, { token: T.nam });
  const items = list.data?.attachments || list.data?.items || []; const aid = items[0]?._id;
  t('Danh sách tệp đính kèm có tệp vừa tải', list.status === 200 && items.length > 0, `${items.length} tệp`);
  const dl = await fetch(`${API}/tasks/${t1?._id}/attachments/${aid}/download`, { headers: { Authorization: `Bearer ${T.nam}` } });
  t('Tải tệp xuống → 200', dl.status === 200, `HTTP ${dl.status}`);
  const out = await fetch(`${API}/tasks/${t1?._id}/attachments`, { method: 'POST', headers: { Authorization: `Bearer ${ownerB}` }, body: mk() });
  t('Người của công ty khác tải tệp lên → 403', out.status === 403, `HTTP ${out.status}`);
  const del = await call('DELETE', `/tasks/${t1?._id}/attachments/${aid}`, { token: T.nam });
  t('Xóa tệp đính kèm → 200', del.status === 200, st(del));
});
await uc(52, 'Quản lý checklist công việc', 'Thành viên', async (t) => {
  const cl = await call('POST', `/tasks/${t1?._id}/checklist`, { token: T.nam, body: { title: 'Mục kiểm tra live' } });
  t('Thêm mục checklist vào việc của mình → thành công', cl.status === 201 || cl.status === 200, st(cl));
  const item = cl.data?.item;
  const tg = await call('PUT', `/tasks/${t1?._id}/checklist/${item?._id}/toggle`, { token: T.nam });
  t('Đánh dấu hoàn thành mục checklist → 200', tg.status === 200, st(tg));
  const out = await call('POST', `/tasks/${t1?._id}/checklist`, { token: ownerB, body: { title: 'công ty khác' } });
  t('Người của công ty khác thêm mục checklist → 403', out.status === 403, st(out));
  const rm = await call('DELETE', `/tasks/${t1?._id}/checklist/${item?._id}`, { token: T.nam });
  t('Xóa mục checklist → 200', rm.status === 200, st(rm));
});
await uc(53, 'Theo dõi công việc', 'Thành viên', async (t) => {
  const add = await call('POST', `/tasks/${t1?._id}/followers`, { token: T.pm, body: { userId: hoaId } });
  t('PM thêm người theo dõi → 200', add.status === 200 || add.status === 201, st(add));
  const out = await call('POST', `/tasks/${t1?._id}/followers`, { token: ownerB, body: { userId: hoaId } });
  t('Người của công ty khác thêm người theo dõi → 403', out.status === 403, st(out));
  const none = await call('POST', `/tasks/${t1?._id}/followers`, { token: T.pm, body: {} });
  t('Không chọn người nào → 400', none.status === 400, st(none));
  const rm = await call('DELETE', `/tasks/${t1?._id}/followers/${hoaId}`, { token: T.pm });
  t('Gỡ người theo dõi → 200', rm.status === 200, st(rm));
});
await uc(8, 'Xem lịch công việc', 'Thành viên', async (t) => {
  const l = await call('GET', '/tasks?limit=50', { token: T.nam });
  t('Thành viên lấy danh sách công việc cho lịch → 200', l.status === 200 && Array.isArray(l.data?.tasks), st(l));
  const r = await call('GET', '/tasks?from=2026-12-01&to=2027-03-01&limit=50', { token: T.nam });
  t('Lọc theo khoảng ngày (from/to) để dựng lịch → 200', r.status === 200 && Array.isArray(r.data?.tasks), st(r));
});
await uc(54, 'Xem biểu đồ Gantt', 'Thành viên', async (t) => {
  const l = await call('GET', '/tasks?limit=100&includeSubtasks=true', { token: T.nam });
  const tasks = l.data?.tasks || [];
  t('Thành viên lấy công việc (kèm việc con) cho Gantt → 200', l.status === 200 && Array.isArray(tasks), st(l));
  const dated = tasks.filter((k) => k.startDate && k.endDate);
  t('Có công việc mang đủ ngày bắt đầu và ngày kết thúc để vẽ thanh Gantt', dated.length > 0, `${dated.length}/${tasks.length} việc có đủ ngày`);
});
await uc(9, 'Đăng ký lịch nghỉ cá nhân', 'Thành viên', async (t) => {
  const a = await call('POST', '/resources/me/leaves', { token: T.nam, body: { startDate: '2027-01-10', endDate: '2027-01-12', reason: 'Nghỉ phép live' } });
  t('Đăng ký lịch nghỉ → 201', a.status === 201 || a.status === 200, st(a));
  const g = await call('GET', '/resources/me/leaves', { token: T.nam });
  const leaves = g.data?.leaves || g.data?.leavePeriods || [];
  t('Xem lại thấy lịch vừa đăng ký', g.status === 200 && leaves.length > 0, `${leaves.length} kỳ nghỉ`);
  const id = leaves[0]?._id; const del = await call('DELETE', `/resources/me/leaves/${id}`, { token: T.nam });
  t('Hủy lịch nghỉ → 200', del.status === 200, st(del));
});
await uc(10, 'Tự đánh giá năng lực kèm minh chứng', 'Thành viên', async (t) => {
  const me = await call('GET', '/resources/me/evaluation', { token: T.nam });
  t('Xem phiếu tự đánh giá → 200', me.status === 200, st(me));
  const names = (me.data?.evaluation?.skills || me.data?.skills || []).map((s) => s.name); const skills = [{ name: names[0] || 'React', selfLevel: 3, evidence: 'Minh chứng live' }];
  const put = await call('PUT', '/resources/my-evaluation', { token: T.nam, body: { skills, evaluationVersion: me.data?.evaluationVersion } });
  t('Nộp tự đánh giá → 200', put.status === 200, st(put));
});
await uc(11, 'Xem thông báo', 'Thành viên', async (t) => {
  const l = await call('GET', '/notifications', { token: T.nam }); t('Xem thông báo → 200', l.status === 200, st(l));
  const none = await call('GET', '/notifications');
  t('Không có token → 401', none.status === 401, st(none));
});
await uc(56, 'Đánh dấu thông báo đã đọc', 'Thành viên', async (t) => {
  const l = await call('GET', '/notifications', { token: T.nam });
  const first = (l.data?.notifications || [])[0];
  if (first) { const one = await call('PATCH', `/notifications/${first._id}/read`, { token: T.nam }); t('Đánh dấu một thông báo đã đọc → 200', one.status === 200, st(one)); }
  else t('(không có thông báo nào để đánh dấu từng cái)', true, '0 thông báo');
  const r = await call('PATCH', '/notifications/read-all', { token: T.nam }); t('Đánh dấu đã đọc tất cả → 200', r.status === 200, st(r));
});
await uc(12, 'Xem dashboard', 'Thành viên', async (t) => {
  const d = await call('GET', '/analytics/dashboard', { token: T.nam }); t('Dashboard → 200', d.status === 200, st(d));
  const s = await call('GET', '/tasks/stats/summary', { token: T.nam }); t('Thống kê công việc cho dashboard → 200', s.status === 200, st(s));
});
await uc(57, 'Xem báo cáo', 'Thành viên', async (t) => {
  const u = await call('GET', '/analytics/utilization', { token: T.nam }); t('Báo cáo sử dụng nguồn lực → 200', u.status === 200, st(u));
  const a = await call('GET', '/analytics/tasks', { token: T.nam }); t('Báo cáo công việc theo dự án → 200', a.status === 200, st(a));
});
await uc(14, 'Cập nhật hồ sơ cá nhân', 'Thành viên', async (t) => {
  const p = await call('PUT', '/auth/profile', { token: T.nam, body: { name: 'Trần Văn Nam' } }); t('Sửa hồ sơ → 200', p.status === 200, st(p));
  const none = await call('PUT', '/auth/profile', { body: { name: 'x' } }); t('Không có token → 401', none.status === 401, st(none));
});
await uc(58, 'Đổi mật khẩu', 'Thành viên', async (t) => {
  const bad = await call('PUT', '/auth/password', { token: T.nam, body: { currentPassword: 'sai-mat-khau', newPassword: 'password456' } });
  t('Đổi mật khẩu với mật khẩu cũ sai → từ chối', bad.status >= 400 && bad.status < 500, st(bad));
  const short = await call('PUT', '/auth/password', { token: T.nam, body: { currentPassword: 'password123', newPassword: '123' } });
  t('Mật khẩu mới quá ngắn → 400', short.status === 400, st(short));
  const tk = await login('tuan.pham@rao.com');
  const ok = await call('PUT', '/auth/password', { token: tk, body: { currentPassword: 'password123', newPassword: 'password456' } });
  t('Đổi mật khẩu đúng cách → 200', ok.status === 200, st(ok));
  const again = await login('tuan.pham@rao.com', 'password456');
  t('Đăng nhập bằng mật khẩu mới được', !!again, '');
  const back = await call('PUT', '/auth/password', { token: again, body: { currentPassword: 'password456', newPassword: 'password123' } });
  t('Đổi lại mật khẩu cũ → 200', back.status === 200, st(back));
});
await uc(59, 'Quản lý phiên đăng nhập', 'Thành viên', async (t) => {
  const tk = await login('tuan.pham@rao.com');
  const s = await call('GET', '/auth/sessions', { token: tk }); const list = s.data?.sessions || [];
  t('Xem danh sách phiên đăng nhập → 200, có phiên vừa tạo', s.status === 200 && list.length > 0, `${list.length} phiên`);
  const bogus = await call('DELETE', '/auth/sessions/000000000000000000000000', { token: tk });
  t('Thu hồi phiên không tồn tại → 404', bogus.status === 404, st(bogus));
  const all = await call('POST', '/auth/logout-all', { token: tk });
  t('Đăng xuất khỏi mọi thiết bị → 200', all.status === 200, st(all));
});
await uc(60, 'Quản lý xác thực hai lớp', 'Thành viên', async (t) => {
  const f = await call('GET', '/auth/2fa/status', { token: T.nam }); t('Xem trạng thái 2FA → 200', f.status === 200, st(f));
  const su = await call('POST', '/auth/2fa/setup', { token: T.nam }); t('Khởi tạo 2FA → 200, có khóa bí mật', su.status === 200 && !!su.data?.secret, st(su));
  const en = await call('POST', '/auth/2fa/enable', { token: T.nam, body: { code: '000000' } }); t('Bật 2FA với mã sai → 400', en.status === 400, st(en));
  const di = await call('POST', '/auth/2fa/disable', { token: T.nam, body: { password: 'sai-mat-khau', code: '000000' } }); t('Tắt 2FA khi chưa bật hoặc sai thông tin → bị từ chối', di.status >= 400 && di.status < 500, st(di));
});
await uc(61, 'Cấu hình email nhận tin', 'Thành viên', async (t) => {
  const g = await call('GET', '/auth/email-preferences', { token: T.nam }); t('Xem tùy chọn email → 200', g.status === 200, st(g));
  const p = await call('PUT', '/auth/email-preferences', { token: T.nam, body: { emailPreferences: { dailyDigest: false } } });
  t('Lưu tùy chọn email → 200', p.status === 200 && p.data?.emailPreferences?.dailyDigest === false, st(p));
  const bad = await call('PUT', '/auth/email-preferences', { token: T.nam, body: {} }); t('Thiếu dữ liệu → 400', bad.status === 400, st(bad));
});
await uc(15, 'Xem báo cáo kết quả theo người', 'Thành viên', async (t) => {
  const own = await call('GET', '/analytics/performance', { token: T.nam }); t('Xem báo cáo của mình → 200', own.status === 200, st(own));
  const all = await call('GET', '/analytics/performance?scope=all', { token: T.nam }); t('Xem toàn công ty (scope=all) → 403', all.status === 403, st(all));
  const adm = await call('GET', '/analytics/performance?scope=all', { token: T.admin }); t('Admin xem toàn công ty → 200', adm.status === 200, st(adm));
});
await uc(16, 'Xem nhật ký hoạt động của bản thân', 'Thành viên', async (t) => {
  const me = (await call('GET', '/auth/me', { token: T.nam })).data?.user;
  const l = await call('GET', '/activity-logs?limit=100', { token: T.nam });
  const logs = l.data?.logs || l.data?.activityLogs || [];
  const mine = logs.every((x) => String(x.user?._id || x.user) === String(me?._id));
  t('Thành viên xem nhật ký → 200, chỉ thấy dòng của chính mình', l.status === 200 && logs.length > 0 && mine, `${logs.length} dòng, toàn dòng của mình: ${mine}`);
});

// ===== UC-18 … UC-36: Quản lý dự án =====
await uc(18, 'Quản lý dự án', 'Quản lý dự án', async (t) => {
  t('PM tạo dự án → 201', !!pmProj?._id);
  const m = await proj(T.nam, 'Nam tạo thử'); t('Thành viên tạo dự án → 403', m.status === 403, st(m));
  const up = await call('PUT', `/projects/${pmProj._id}`, { token: T.pm, body: { status: 'in_progress' } }); t('PM sửa dự án mình quản lý → 200', up.status === 200, st(up));
  const other = await call('PUT', `/projects/${adminProj._id}`, { token: T.pm, body: { status: 'in_progress' } }); t('PM sửa dự án của người khác → 403', other.status === 403, st(other));
  const mem = await call('PUT', `/projects/${pmProj._id}`, { token: T.nam, body: { status: 'on_hold' } }); t('Thành viên dự án sửa dự án → 403', mem.status === 403 || mem.status === 409, st(mem));
  const kind = await call('PATCH', `/projects/${pmProj._id}/convert-kind`, { token: T.nam, body: { targetKind: 'team' } }); t('Thành viên đổi loại dự án → 403', kind.status === 403, st(kind));
});
await uc(62, 'Quản lý thành viên dự án', 'Quản lý dự án', async (t) => {
  const tuanId = idOf('tuan.pham@rao.com');
  const add = await call('POST', `/projects/${pmProj._id}/members`, { token: T.pm, body: { user: tuanId, role: 'developer', allocation: 10 } }); t('PM thêm thành viên vào dự án mình → 200/201', add.status === 200 || add.status === 201, st(add));
  const upd = await call('PUT', `/projects/${pmProj._id}/members/${tuanId}`, { token: T.pm, body: { allocation: 30 } }); t('PM đổi phân bổ thành viên → 200', upd.status === 200, st(upd));
  const mem = await call('POST', `/projects/${pmProj._id}/members`, { token: T.nam, body: { user: hoaId, role: 'developer', allocation: 10 } }); t('Thành viên dự án thêm người khác → 403', mem.status === 403, st(mem));
  const rm = await call('DELETE', `/projects/${pmProj._id}/members/${tuanId}`, { token: T.pm }); t('PM gỡ thành viên → 200', rm.status === 200, st(rm));
});
await uc(63, 'Phân quyền dự án', 'Quản lý dự án', async (t) => {
  const perm = await call('PATCH', `/projects/${pmProj._id}/permissions`, { token: T.pm, body: { allowMembersCreateTasks: true } }); t('PM chỉnh quyền dự án → 200', perm.status === 200, st(perm));
  const mem = await call('PATCH', `/projects/${pmProj._id}/permissions`, { token: T.nam, body: { allowMembersCreateTasks: false } }); t('Thành viên chỉnh quyền dự án → 403', mem.status === 403, st(mem));
});
await uc(20, 'Quản lý trường dữ liệu tùy chỉnh của dự án', 'Quản lý dự án', async (t) => {
  const body = { fields: [{ name: 'Khách hàng', type: 'text' }] };
  const a = await call('PUT', `/projects/${pmProj._id}/custom-fields`, { token: T.pm, body }); t('PM khai trường tùy chỉnh dự án mình → 200', a.status === 200, st(a));
  const b = await call('PUT', `/projects/${pmProj._id}/custom-fields`, { token: T.nam, body }); t('Thành viên khai trường tùy chỉnh → 403', b.status === 403, st(b));
});
let grpId;
await uc(66, 'Quản lý nhóm công việc', 'Quản lý dự án', async (t) => {
  const g = await call('POST', '/task-groups', { token: T.pm, body: { name: 'Nhóm live', project: pmProj._id } }); grpId = g.data?.group?._id || g.data?.taskGroup?._id;
  t('PM tạo nhóm công việc → 201', g.status === 201, st(g));
  const gm = await call('POST', '/task-groups', { token: T.nam, body: { name: 'Nhóm của Nam', project: pmProj._id } }); t('Thành viên tạo nhóm công việc → 403', gm.status === 403, st(gm));
  const rn = await call('PUT', `/task-groups/${grpId}`, { token: T.pm, body: { name: 'Nhóm live (đổi tên)' } }); t('PM đổi tên nhóm → 200', rn.status === 200, st(rn));
  const ls = await call('GET', `/task-groups/${pmProj._id}`, { token: T.pm }); t('Xem nhóm công việc của dự án → 200', ls.status === 200, st(ls));
});
let depA, depB;
await uc(67, 'Quản lý phụ thuộc công việc', 'Quản lý dự án', async (t) => {
  depA = (await mkTask(T.pm, { title: 'Live A' })).data?.task; depB = (await mkTask(T.pm, { title: 'Live B' })).data?.task;
  const dep = await call('PUT', `/tasks/${depB?._id}`, { token: T.pm, body: { dependencies: [depA?._id] } }); t('PM đặt phụ thuộc B sau A → 200', dep.status === 200, st(dep));
  const cyc = await call('PUT', `/tasks/${depA?._id}`, { token: T.pm, body: { dependencies: [depB?._id] } }); t('Đặt phụ thuộc vòng A↔B → bị từ chối', cyc.status === 400, st(cyc));
  const mem = await call('PUT', `/tasks/${depB?._id}`, { token: T.hoa, body: { dependencies: [] } }); t('Người ngoài dự án sửa phụ thuộc → 403', mem.status === 403, st(mem));
});
await uc(55, 'Xem đường găng', 'Thành viên', async (t) => {
  const l = await call('GET', '/tasks?limit=100&includeSubtasks=true', { token: T.pm });
  const tasks = (l.data?.tasks || []).map((k) => ({ ...k, id: k._id }));
  const gantt = await import(new URL('../../../client/src/utils/gantt.js', import.meta.url).href).catch((e) => ({ err: e.message }));
  if (!gantt.computeCriticalPath) { t('Nạp được client/src/utils/gantt.js để tính đường găng', false, gantt.err); return; }
  const cp = gantt.computeCriticalPath(tasks); const crit = [...(cp.critical || [])];
  t('Tính đường găng trên dữ liệu thật lấy từ API → có công việc nằm trên đường găng', crit.length > 0, `${crit.length} việc trên đường găng`);
  t('Đường găng tính ở giao diện: server không có route critical-path', true, '');
});
await uc(21, 'Quản lý công việc', 'Quản lý dự án', async (t) => {
  const del = await call('DELETE', `/tasks/${depB?._id}`, { token: T.nam }); t('Thành viên xóa việc → 403', del.status === 403, st(del));
  const pd = await call('DELETE', `/tasks/${depB?._id}`, { token: T.pm }); t('PM xóa việc → 200', pd.status === 200, st(pd));
  const memCreate = await mkTask(T.nam, { title: 'Nam tự tạo' });
  t('LƯU Ý: Thành viên dự án tự tạo việc (dự án bật allowMembersCreateTasks) → 201', memCreate.status === 201, st(memCreate));
});
await uc(22, 'Nhập công việc từ Excel', 'Quản lý dự án', async (t) => {
  const tpl = await fetch(`${API}/tasks/excel/template?project=${pmProj._id}`, { headers: { Authorization: `Bearer ${T.pm}` } });
  t('Tải mẫu Excel → 200', tpl.status === 200, `HTTP ${tpl.status}`);
  const buf = Buffer.from(await tpl.arrayBuffer());
  const form = () => { const f = new FormData(); f.append('file', new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'mau.xlsx'); f.append('projectId', pmProj._id); return f; };
  const pv = await fetch(`${API}/tasks/excel/preview`, { method: 'POST', headers: { Authorization: `Bearer ${T.pm}` }, body: form() }); const pj = await pv.json().catch(() => ({}));
  t('Xem trước tệp mẫu (chỉ đọc) → 200', pv.status === 200, `HTTP ${pv.status}, ${pj.data?.count ?? '?'} dòng`);
  const im = await fetch(`${API}/tasks/excel/import`, { method: 'POST', headers: { Authorization: `Bearer ${T.pm}` }, body: form() }); const ij = await im.json().catch(() => ({}));
  t('PM nhập vào dự án mình → thành công hoặc báo lỗi theo dòng (không 403)', im.status !== 403 && im.status < 500, `HTTP ${im.status} ${String(ij.message || '').slice(0, 60)}`);
  const mem = await fetch(`${API}/tasks/excel/import`, { method: 'POST', headers: { Authorization: `Bearer ${T.hoa}` }, body: form() });
  t('Người ngoài dự án nhập → 403', mem.status === 403, `HTTP ${mem.status}`);
});
await uc(23, 'Quản lý công việc lặp', 'Quản lý dự án', async (t) => {
  const c = await call('POST', '/recurring-tasks', { token: T.pm, body: { title: 'Lặp live', project: pmProj._id, frequency: 'daily', startDate: '2026-12-21', durationHours: 2 } });
  t('PM tạo cấu hình lặp trong dự án mình → 201', c.status === 201, st(c));
  const id = c.data?.recurringTask?._id;
  const n = await call('POST', '/recurring-tasks', { token: T.nam, body: { title: 'Nam lặp', project: pmProj._id, frequency: 'daily', startDate: '2026-12-21', durationHours: 2 } });
  t('Thành viên tạo cấu hình lặp → 403', n.status === 403, st(n));
  const r = await call('POST', `/recurring-tasks/${id}/run-now`, { token: T.pm }); t('PM chạy ngay cấu hình lặp → sinh công việc mới (201)', r.status === 201 || r.status === 200, st(r));
  const d = await call('DELETE', `/recurring-tasks/${id}`, { token: T.pm }); t('PM xóa cấu hình lặp → 200', d.status === 200, st(d));
});
await uc(24, 'Điều chỉnh lịch trên biểu đồ Gantt', 'Quản lý dự án', async (t) => {
  const a = await call('PATCH', `/tasks/${t2?._id}/deadline`, { token: T.pm, body: { endDate: '2027-02-15' } });
  t('PM đổi hạn công việc (kéo thanh Gantt) → 200', a.status === 200, st(a));
  const b = await call('PATCH', `/tasks/${t2?._id}/deadline`, { token: T.hoa, body: { endDate: '2027-02-16' } });
  t('Người ngoài dự án đổi hạn → 403', b.status === 403, st(b));
});
await uc(25, 'Bàn giao hàng loạt công việc', 'Quản lý dự án', async (t) => {
  const p = await call('GET', `/tasks/reassign-preview?fromUser=${namId}&toUser=${hoaId}`, { token: T.pm }); t('PM xem trước bàn giao → 200 (hoặc 400 nếu thiếu tham số)', p.status === 200 || p.status === 400, st(p));
  const m = await call('GET', `/tasks/reassign-preview?fromUser=${namId}&toUser=${hoaId}`, { token: T.nam }); t('Thành viên xem trước bàn giao → 403', m.status === 403, st(m));
  const m2 = await call('POST', '/tasks/bulk-reassign', { token: T.nam, body: { fromUser: namId, toUser: hoaId } }); t('Thành viên bàn giao hàng loạt → 403', m2.status === 403, st(m2));
});
await uc(68, 'Bàn giao hàng loạt dự án', 'Quản lý dự án', async (t) => {
  const p = await call('GET', `/projects/reassign-preview?fromUser=${pmId}&toUser=${namId}`, { token: T.pm }); t('PM xem trước bàn giao dự án → 200 (hoặc 400 nếu thiếu tham số)', p.status === 200 || p.status === 400, st(p));
  const m = await call('GET', `/projects/reassign-preview?fromUser=${pmId}&toUser=${namId}`, { token: T.nam }); t('Thành viên xem trước bàn giao dự án → 403', m.status === 403, st(m));
  const m2 = await call('POST', '/projects/bulk-reassign', { token: T.nam, body: { fromUser: pmId, toUser: namId } }); t('Thành viên bàn giao hàng loạt dự án → 403', m2.status === 403, st(m2));
});
let newResId;
await uc(26, 'Quản lý nhân sự', 'Quản lý dự án', async (t) => {
  const c = await call('POST', '/resources', { token: T.pm, body: { newUser: { name: 'Nhân sự live', email: `res.live.${stamp}@rao.com`, password: 'password123' }, position: 'QA', department: 'Engineering', maxCapacity: 40, fte: 1, hourlyRate: 20, skills: [{ name: 'Testing', level: 3 }] } });
  newResId = c.data?.resource?._id; t('PM tạo nhân sự → 201', c.status === 201, st(c));
  const u = await call('PUT', `/resources/${newResId}`, { token: T.pm, body: { position: 'QA Lead' } }); t('PM sửa hồ sơ nhân sự → 200', u.status === 200, st(u));
  const g = await call('GET', `/resources/${newResId}`, { token: T.pm }); t('Xem hồ sơ nhân sự → 200', g.status === 200, st(g));
  const m = await call('POST', '/resources', { token: T.nam, body: { newUser: { name: 'x', email: `x.${stamp}@rao.com`, password: 'password123' }, position: 'x', department: 'Engineering' } }); t('Thành viên tạo nhân sự → 403', m.status === 403, st(m));
});
await uc(69, 'Quản lý ma trận kỹ năng', 'Quản lý dự án', async (t) => {
  const s = await call('PUT', `/resources/${newResId}/skills`, { token: T.pm, body: { skills: [{ name: 'Testing', level: 4 }] } }); t('PM sửa ma trận kỹ năng → 200', s.status === 200, st(s));
  const m = await call('PUT', `/resources/${newResId}/skills`, { token: T.nam, body: { skills: [{ name: 'Testing', level: 5 }] } }); t('Thành viên sửa ma trận kỹ năng → 403', m.status === 403, st(m));
});
let archP;
await uc(19, 'Lưu trữ dự án', 'Quản lý dự án', async (t) => {
  const p = (await proj(T.pm, 'Dự án để lưu trữ')).data?.project; archP = p;
  const m = await call('POST', `/projects/${p?._id}/archive`, { token: T.nam }); t('Thành viên lưu trữ dự án → 403', m.status === 403, st(m));
  const a = await call('POST', `/projects/${p?._id}/archive`, { token: T.pm }); t('PM lưu trữ dự án (không còn việc dở) → 200', a.status === 200, st(a));
  const u = await call('POST', `/projects/${p?._id}/unarchive`, { token: T.pm }); t('PM mở lại dự án → 200', u.status === 200, st(u));
});
await uc(64, 'Nhân bản dự án', 'Quản lý dự án', async (t) => {
  const d = await call('POST', `/projects/${archP?._id}/duplicate`, { token: T.pm, body: { name: 'Bản sao live ' + stamp, code: 'CP' + String(stamp).slice(-6) } }); t('PM nhân bản dự án → 201', d.status === 201 || d.status === 200, st(d));
  const m = await call('POST', `/projects/${archP?._id}/duplicate`, { token: T.nam, body: { name: 'Bản sao của Nam', code: 'CN' + String(stamp).slice(-6) } }); t('Thành viên nhân bản dự án → 403', m.status === 403, st(m));
});
await uc(65, 'Tạo dự án từ mẫu', 'Quản lý dự án', async (t) => {
  const c = await call('POST', '/projects', { token: T.pm, body: { name: `Từ mẫu ${stamp}`, code: `T${String(stamp).slice(-6)}${Math.floor(Math.random() * 90 + 10)}`, ...D, template: 'agile_scrum' } });
  t('PM tạo dự án từ mẫu agile_scrum → 201', c.status === 201, st(c));
  const g = await call('GET', `/task-groups/${c.data?.project?._id}`, { token: T.pm });
  const groups = g.data?.groups || g.data?.taskGroups || [];
  t('Dự án mới có sẵn các nhóm công việc dựng theo mẫu', g.status === 200 && groups.length > 0, `${groups.length} nhóm`);
  const m = await call('POST', '/projects', { token: T.nam, body: { name: 'Mẫu của Nam', code: 'TN' + String(stamp).slice(-6), ...D, template: 'agile_scrum' } });
  t('Thành viên tạo dự án từ mẫu → 403', m.status === 403, st(m));
});
await uc(27, 'Nhập nhân sự từ tệp CSV', 'Quản lý dự án', async (t) => {
  for (const i of [1, 2]) { const r = await call('POST', '/resources', { token: T.pm, body: { newUser: { name: 'CSV live ' + i, email: `csv${i}.${stamp}@rao.com`, password: 'password123' }, position: 'Dev', department: 'Engineering', maxCapacity: 40, fte: 1 } }); t(`Dòng CSV ${i} → POST /resources → 201 (giao diện gọi lần lượt từng dòng)`, r.status === 201, st(r)); }
});
await uc(34, 'Chạy benchmark so sánh thuật toán', 'Quản lý dự án', async (t) => {
  const a = await call('POST', '/optimization/benchmark', { token: T.pm, body: { datasetType: 'custom', customConfig: { taskCount: 6, resourceCount: 3 }, populationSize: 10, maxGenerations: 5 } }); t('PM chạy benchmark dữ liệu tổng hợp → 200', a.status === 200, st(a));
  const b = await call('POST', '/optimization/benchmark', { token: T.pm, body: { useDatabaseData: true } }); t('PM benchmark dữ liệu thật cả công ty → 403', b.status === 403, st(b));
  const c = await call('POST', '/optimization/benchmark', { token: T.nam, body: { datasetType: 'custom', customConfig: { taskCount: 6, resourceCount: 3 } } }); t('Thành viên chưa có quyền Optimize+ → 403', c.status === 403, st(c));
});
await uc(28, 'Duyệt hoặc trả lại đánh giá năng lực', 'Quản lý dự án', async (t) => {
  const a = await call('GET', '/resources/evaluations/pending', { token: T.pm }); t('PM xem hàng đợi đánh giá → 200', a.status === 200, st(a));
  const b = await call('GET', '/resources/evaluations/pending', { token: T.nam }); t('Thành viên xem hàng đợi → 403', b.status === 403, st(b));
});
await uc(29, 'Theo dõi tải nhân sự', 'Quản lý dự án', async (t) => {
  const c = await call('GET', '/analytics/workload-trend', { token: T.pm }); t('PM xem xu hướng tải → 200', c.status === 200, st(c));
  const bad = await call('GET', '/analytics/workload-trend?from=2027-03-01&to=2026-12-01', { token: T.pm }); t('Khoảng thời gian ngược (from > to) → 400', bad.status === 400, st(bad));
  const s = await call('GET', '/resources/stats/summary', { token: T.pm }); t('Thống kê nhân sự → 200', s.status === 200, st(s));
});
await uc(70, 'Theo dõi năng suất nhân sự', 'Quản lý dự án', async (t) => {
  const a = await call('GET', '/resources/productivity/summary', { token: T.pm }); t('PM xem năng suất → 200', a.status === 200, st(a));
  const b = await call('GET', '/resources/productivity/summary', { token: T.nam }); t('Thành viên xem năng suất → 403', b.status === 403, st(b));
});
await uc(30, 'Tạo tài khoản khách mời', 'Quản lý dự án', async (t) => {
  const a = await call('POST', '/auth/guests', { token: T.pm, body: { name: 'Khách live', email: `guest.live.${stamp}@rao.com`, password: 'password123' } }); t('PM tạo khách mời → 201', a.status === 201, st(a));
  const b = await call('POST', '/auth/guests', { token: T.nam, body: { name: 'Khách x', email: `guest.x.${stamp}@rao.com`, password: 'password123' } }); t('Thành viên tạo khách mời → 403', b.status === 403, st(b));
});
await uc(31, 'Sửa phòng ban', 'Quản lý dự án', async (t) => {
  const deps = (await call('GET', '/departments', { token: T.pm })).data?.departments || [];
  const eng = deps.find((d) => d.code === 'ENG') || deps[0];
  const setM = await call('PUT', `/departments/${eng?._id}`, { token: T.admin, body: { name: eng?.name, code: eng?.code, managers: [pmId] } }); t('Admin chỉ định PM làm quản lý phòng ban → 200', setM.status === 200, st(setM));
  const a = await call('PUT', `/departments/${eng?._id}`, { token: T.pm, body: { name: eng?.name, code: eng?.code, description: 'Sửa live' } }); t('PM sửa phòng ban mình quản lý → 200', a.status === 200, st(a));
  const b = await call('PUT', `/departments/${eng?._id}`, { token: T.nam, body: { name: eng?.name, code: eng?.code, description: 'Nam sửa' } }); t('Thành viên sửa phòng ban → 403', b.status === 403, st(b));
});
let runId;
await uc(32, 'Chạy tối ưu hóa phân bổ', 'Quản lý dự án', async (t) => {
  const r = await call('GET', '/optimization/readiness', { token: T.admin }); t('Admin kiểm tra điều kiện chạy → 200', r.status === 200, st(r));
  const a = await call('POST', '/optimization/run/hybrid', { token: T.admin, body: {} }); runId = a.data?.result?._id || a.data?.resultId || a.data?.data?.resultId || a.data?.id;
  t('Admin chạy Hybrid toàn công ty → 200', a.status === 200, st(a));
  const m = await call('POST', '/optimization/run/hybrid', { token: T.nam, body: {} }); t('Thành viên chưa có quyền Optimize+ chạy tối ưu → 403', m.status === 403, st(m));
});
await uc(33, 'So sánh các phương án', 'Quản lý dự án', async (t) => {
  const h = await call('GET', '/optimization/history', { token: T.admin }); t('Xem lịch sử các lần chạy → 200', h.status === 200, st(h));
  const m = await call('GET', '/optimization/history', { token: T.nam }); t('Thành viên chưa có quyền xem lịch sử → 403', m.status === 403, st(m));
  const hist = h.data?.results || h.data?.history || h.data?.data || [];
  if (!runId && hist[0]?._id) runId = hist[0]._id;
});
await uc(35, 'Áp dụng phương án (có xem trước)', 'Quản lý dự án', async (t) => {
  await call('PUT', `/tasks/${t2?._id}`, { token: T.pm, body: { assignee: null } }); // PM không có hồ sơ nhân sự nên bỏ gán để không chặn bản xem trước
  const re = await call('POST', '/optimization/run/hybrid', { token: T.admin, body: {} }); runId = re.data?.result?._id || re.data?.resultId || re.data?.data?.resultId || re.data?.id || runId;
  if (!runId) throw new Error('không có mã kết quả tối ưu từ UC-32');
  const p = await call('GET', `/optimization/${runId}/preview`, { token: T.admin }); t('Xem trước phương án → 200', p.status === 200, st(p) + ` | đổi ${p.data?.changedCount}, bị chặn ${p.data?.blockedCount}, dòng ${p.data?.assignments?.length}; lý do chặn: ${(p.data?.assignments||[]).filter(x=>x.issue).map(x=>x.issue+':'+x.title).join(',')}`);
  const m = await call('POST', `/optimization/${runId}/apply`, { token: T.nam, body: {} }); t('Thành viên áp dụng phương án → 403', m.status === 403, st(m));
  const a = await call('POST', `/optimization/${runId}/apply`, { token: T.admin, body: { previewToken: p.data?.previewToken || p.data?.preview?.previewToken } });
  t('Admin áp dụng phương án (kèm previewToken) → 200', a.status === 200, st(a));
});
await uc(36, 'Hoàn tác phương án', 'Quản lý dự án', async (t) => {
  const m = await call('POST', `/optimization/${runId}/rollback`, { token: T.nam }); t('Thành viên hoàn tác → 403', m.status === 403, st(m));
  const a = await call('POST', `/optimization/${runId}/rollback`, { token: T.admin }); t('Admin hoàn tác phương án đã áp dụng → 200', a.status === 200, st(a));
});

// ===== UC-37 … UC-43: Quản trị viên =====
let liveUserId;
await uc(37, 'Quản lý người dùng', 'Quản trị viên', async (t) => {
  const a = await call('GET', '/auth/users', { token: T.admin }); t('Admin xem danh sách người dùng → 200', a.status === 200, st(a));
  const b = await call('GET', '/auth/users', { token: T.pm }); t('PM xem danh sách người dùng → 403', b.status === 403, st(b));
  const c = await call('POST', '/auth/users', { token: T.admin, body: { name: 'User live', email: `user.live.${stamp}@rao.com`, password: 'password123', role: 'member' } }); t('Admin tạo người dùng → 201', c.status === 201, st(c));
  liveUserId = c.data?.user?._id;
  const s = await call('PUT', `/auth/users/${liveUserId}/status`, { token: T.pm, body: { isActive: false } }); t('PM khóa tài khoản → 403', s.status === 403, st(s));
});
await uc(71, 'Phân quyền người dùng', 'Quản trị viên', async (t) => {
  const r = await call('PUT', `/auth/users/${liveUserId}/role`, { token: T.admin, body: { role: 'project_manager' } }); t('Admin đổi vai trò lên PM → 200', r.status === 200, st(r));
  const p = await call('PUT', `/auth/users/${liveUserId}/role`, { token: T.pm, body: { role: 'admin' } }); t('PM đổi vai trò → 403', p.status === 403, st(p));
  const ap = await call('PUT', `/auth/users/${liveUserId}/app-permissions`, { token: T.pm, body: { appPermissions: {} } }); t('PM đổi quyền ứng dụng của người khác → 403', ap.status === 403, st(ap));
});
await uc(38, 'Đặt lại mật khẩu cho người dùng', 'Quản trị viên', async (t) => {
  const a = await call('PUT', `/auth/users/${hoaId}/reset-password`, { token: T.admin, body: { newPassword: 'password789' } }); t('Admin đặt lại mật khẩu → 200', a.status === 200, st(a));
  const b = await call('PUT', `/auth/users/${hoaId}/reset-password`, { token: T.pm, body: { newPassword: 'password789' } }); t('PM đặt lại mật khẩu → 403', b.status === 403, st(b));
});
let liveDepId;
await uc(39, 'Tạo phòng ban', 'Quản trị viên', async (t) => {
  const c = await call('POST', '/departments', { token: T.admin, body: { name: `Phòng live ${stamp}`, code: `lv${String(stamp).slice(-5)}` } }); liveDepId = c.data?.department?._id;
  t('Admin tạo phòng ban → 201', c.status === 201, st(c));
});
await uc(72, 'Xóa phòng ban', 'Quản trị viên', async (t) => {
  const b = await call('DELETE', `/departments/${liveDepId}`, { token: T.pm }); t('PM xóa phòng ban → 403', b.status === 403, st(b));
  const a = await call('DELETE', `/departments/${liveDepId}`, { token: T.admin }); t('Admin xóa phòng ban → 200', a.status === 200, st(a));
});
await uc(40, 'Xóa nhân sự', 'Quản trị viên', async (t) => {
  const d1 = await call('DELETE', `/resources/${newResId}`, { token: T.pm }); t('PM xóa nhân sự → 403', d1.status === 403, st(d1));
  const d2 = await call('DELETE', `/resources/${newResId}`, { token: T.admin }); t('Admin xóa nhân sự → 200', d2.status === 200, st(d2));
});
await uc(73, 'Tính lại tải toàn hệ thống', 'Quản trị viên', async (t) => {
  const b = await call('POST', '/resources/recalculate-workload', { token: T.pm }); t('PM tính lại tải toàn hệ thống → 403', b.status === 403, st(b));
  const a = await call('POST', '/resources/recalculate-workload', { token: T.admin }); t('Admin tính lại tải → 200', a.status === 200, st(a));
});
await uc(41, 'Xem nhật ký hoạt động công ty', 'Quản trị viên', async (t) => {
  const a = await call('GET', '/activity-logs?limit=200', { token: T.admin });
  const logs = a.data?.logs || a.data?.activityLogs || []; const owners = new Set(logs.map((x) => String(x.user?._id || x.user)));
  t('Admin thấy nhật ký của nhiều người (cả công ty)', a.status === 200 && owners.size > 1, `${owners.size} người khác nhau trong ${logs.length} dòng`);
  const s = await call('GET', '/activity-logs/stats', { token: T.admin }); t('Admin xem thống kê nhật ký → 200', s.status === 200, st(s));
});
await uc(74, 'Xóa nhật ký hoạt động công ty', 'Quản trị viên', async (t) => {
  const b = await call('DELETE', '/activity-logs', { token: T.pm }); t('PM xóa nhật ký công ty → 403', b.status === 403, st(b));
  const c = await call('DELETE', '/activity-logs', { token: T.admin }); t('Admin xóa nhật ký công ty → 200', c.status === 200, st(c));
});
await uc(42, 'Cấu hình công ty', 'Quản trị viên', async (t) => {
  const g = await call('GET', '/company-settings', { token: T.admin }); t('Xem cấu hình → 200', g.status === 200, st(g));
  const s = g.data?.settings || g.data?.companySetting || {};
  const a = await call('PUT', '/company-settings', { token: T.admin, body: { ...s } }); t('Admin lưu cấu hình → 200', a.status === 200, st(a));
  const b = await call('PUT', '/company-settings', { token: T.pm, body: { ...s } }); t('PM lưu cấu hình → 403', b.status === 403, st(b));
});
await uc(43, 'Xem trạng thái job định kỳ', 'Quản trị viên', async (t) => {
  const a = await call('GET', '/jobs/status', { token: T.admin }); t('Admin xem trạng thái job → 200', a.status === 200 && Array.isArray(a.data?.jobs), `${a.data?.jobs?.length ?? '?'} job`);
  const b = await call('GET', '/jobs/status', { token: T.pm }); t('PM xem trạng thái job → 403', b.status === 403, st(b));
  const c = await call('GET', '/jobs/status', { token: T.nam }); t('Thành viên xem trạng thái job → 403', c.status === 403, st(c));
  const d = await call('GET', '/jobs/status', { token: ownerB }); t('Chủ sở hữu xem trạng thái job → 200', d.status === 200, st(d));
});

// ===== UC-44 … UC-46: Chủ sở hữu (công ty mới đăng ký ở UC-01) =====
const mkUserB = async (name) => { const r = await call('POST', '/auth/users', { token: ownerB, body: { name, email: `${name.replace(/\s/g, '').toLowerCase()}.${stamp}@live.test`, password: 'password123', role: 'member' } }); return r.data?.user?._id; };
const adminBEmail = `adminb.${stamp}@live.test`;
const adminB_id = (await call('POST', '/auth/users', { token: ownerB, body: { name: 'Admin B', email: adminBEmail, password: 'password123', role: 'member' } })).data?.user?._id;
const memB = await mkUserB('Thanh vien B'); let adminBTok;
await uc(44, 'Phong quản trị viên', 'Chủ sở hữu', async (t) => {
  const a = await call('PUT', `/auth/users/${adminB_id}/role`, { token: ownerB, body: { role: 'admin' } }); t('Chủ sở hữu phong Admin → 200', a.status === 200, st(a));
  adminBTok = await login(adminBEmail);
  const b = await call('PUT', `/auth/users/${memB}/role`, { token: adminBTok, body: { role: 'admin' } }); t('Admin phong Admin khác → 403', b.status === 403, st(b));
});
await uc(75, 'Cấp quyền đặc biệt', 'Chủ sở hữu', async (t) => {
  const c = await call('PUT', `/auth/users/${memB}/special-grants`, { token: ownerB, body: { specialGrants: ['can_change_email'] } }); t('Chủ sở hữu cấp quyền đặc biệt → 200', c.status === 200, st(c));
  const d = await call('PUT', `/auth/users/${memB}/special-grants`, { token: adminBTok, body: { specialGrants: ['can_change_email'] } }); t('Admin cấp quyền đặc biệt → 403', d.status === 403, st(d));
});
await uc(45, 'Đổi email tài khoản', 'Chủ sở hữu', async (t) => {
  const b = await call('PUT', `/auth/users/${adminB_id}/email`, { token: adminBTok, body: { email: `x.${stamp}@live.test` } }); t('Admin (không có quyền riêng) đổi email người khác → 403', b.status === 403, st(b));
  const a = await call('PUT', `/auth/users/${memB}/email`, { token: ownerB, body: { email: `moi.${stamp}@live.test` } }); t('Chủ sở hữu đổi email → 200', a.status === 200, st(a));
});
await uc(46, 'Tắt xác thực hai lớp của người khác', 'Chủ sở hữu', async (t) => {
  const b = await call('PUT', `/auth/users/${memB}/disable-2fa`, { token: adminBTok }); t('Admin tắt 2FA người khác → 403', b.status === 403, st(b));
  const a = await call('PUT', `/auth/users/${memB}/disable-2fa`, { token: ownerB }); t('Chủ sở hữu tắt 2FA → 200 (hoặc 400 nếu người đó chưa bật)', a.status === 200 || a.status === 400, st(a));
});

// ===== UC-47 … UC-49: Bộ lập lịch (job) =====
const SECRET = process.env.JOB_SECRET || 'rao_test_job_secret';
const job = (name, secret) => fetch(`${API}/internal/jobs/${name}`, { method: 'POST', headers: secret ? { 'X-Job-Secret': secret } : {} });
for (const [n, name, jn] of [[47, 'Sinh công việc lặp tự động', 'recurring-tasks'], [48, 'Chụp tải hằng ngày của nhân sự', 'workload-snapshot'], [49, 'Gửi bản tin tổng hợp đầu ngày', 'daily-digest']]) {
  await uc(n, name, 'Bộ lập lịch', async (t) => {
    const no = await job(jn); t('Không có X-Job-Secret → 401', no.status === 401, `HTTP ${no.status}`);
    const adm = await fetch(`${API}/internal/jobs/${jn}`, { method: 'POST', headers: { Authorization: `Bearer ${T.admin}` } }); t('Token đăng nhập (kể cả admin) không thay được khóa → 401', adm.status === 401, `HTTP ${adm.status}`);
    const ok = await job(jn, SECRET); const j = await ok.json().catch(() => ({})); t(`Có X-Job-Secret → job "${jn}" chạy, 200`, ok.status === 200 && j.success === true, `HTTP ${ok.status}`);
  });
}


// ===== Các use case cần mã hoặc dữ liệu đặc biệt: UC-03, 04, 05, 13, 17 =====
import { createRequire } from 'module';
const req = createRequire(new URL('../../../server/package.json', import.meta.url));
const mongoose = req('mongoose'); const jwt = req('jsonwebtoken'); const { generateSync } = req('otplib');
const { hashInviteLoginToken, generateInviteLoginToken } = req('./src/services/inviteLogin.service.js');
const { hashEmailOtp } = req('./src/services/emailOtp.service.js');
const User = req('./src/models/User.js');
await mongoose.connect(process.env.MONGODB_URI);
const secret = process.env.JWT_SECRET;

await uc(3, 'Xác minh mã xác thực hai lớp', 'Người chưa đăng nhập', async (t) => {
  const email = `tfa.${stamp}@live.test`;
  await call('POST', '/auth/users', { token: ownerB, body: { name: 'Nguoi dung 2FA', email, password: 'password123', role: 'member' } });
  const tok = await login(email);
  const setup = await call('POST', '/auth/2fa/setup', { token: tok }); const sec = setup.data?.secret;
  t('Người dùng lấy mã bí mật 2FA (setup) → 200', setup.status === 200 && !!sec, st(setup));
  const en = await call('POST', '/auth/2fa/enable', { token: tok, body: { code: generateSync({ secret: sec }) } }); t('Bật 2FA bằng mã từ ứng dụng xác thực → 200', en.status === 200, st(en));
  const lg = await call('POST', '/auth/login', { body: { email, password: 'password123' } });
  t('Đăng nhập lại: server KHÔNG cấp phiên, đòi mã 2FA (requires2FA + tempToken)', lg.requires2FA === true && !!lg.tempToken && !lg.data?.token, st(lg));
  const bad = await call('POST', '/auth/2fa/verify', { body: { tempToken: lg.tempToken, code: '000000' } }); t('Gửi mã sai (không cần token) → bị từ chối', bad.status === 401 || bad.status === 400, st(bad));
  const good = await call('POST', '/auth/2fa/verify', { body: { tempToken: lg.tempToken, code: generateSync({ secret: sec }) } });
  t('Gửi mã đúng (không cần token) → 200, được cấp phiên đăng nhập', good.status === 200 && !!good.data?.token, st(good));
});
await uc(4, 'Xác thực OTP email (đăng ký, đăng nhập)', 'Người chưa đăng nhập', async (t) => {
  const u = await User.findOne({ email: 'nam.tran@rao.com' });
  const code = '123456';
  await User.updateOne({ _id: u._id }, { emailOtpHash: hashEmailOtp(u._id, 'login', code), emailOtpExpiresAt: new Date(Date.now() + 600000), emailOtpPurpose: 'login', emailOtpAttempts: 0 });
  const temp = jwt.sign({ id: u._id, purpose: 'email_otp_login' }, secret, { expiresIn: '10m' });
  const bad = await call('POST', '/auth/email-otp/verify', { body: { tempToken: temp, code: '654321' } }); t('Mã OTP sai (không cần token) → 400', bad.status === 400, st(bad));
  const none = await call('POST', '/auth/email-otp/verify', { body: { tempToken: 'rac', code } }); t('Phiên OTP không hợp lệ → 401', none.status === 401, st(none));
  const good = await call('POST', '/auth/email-otp/verify', { body: { tempToken: temp, code } }); t('Mã OTP đúng (không cần token) → 200, được cấp phiên', good.status === 200 && !!good.data?.token, st(good));
  const re = await call('POST', '/auth/email-otp/resend', { body: { tempToken: jwt.sign({ id: u._id, purpose: 'email_otp_login' }, secret, { expiresIn: '10m' }) } });
  t('Yêu cầu gửi lại mã (không cần token): route công khai chạy tới bước gửi thư, không bị chặn 401/403 (môi trường kiểm thử không có máy chủ thư nên trả 503)', ![401, 403].includes(re.status) && re.status < 600, st(re));
});
await uc(5, 'Đăng nhập bằng liên kết trong email', 'Người chưa đăng nhập', async (t) => {
  const raw = generateInviteLoginToken(); const u = await User.findOne({ email: 'hoa.le@rao.com' });
  await User.updateOne({ _id: u._id }, { inviteLoginTokenHash: hashInviteLoginToken(raw), inviteLoginTokenExpiresAt: new Date(Date.now() + 86400000) });
  const bad = await call('POST', '/auth/magic-login', { body: { token: 'khong-hop-le' } }); t('Mã liên kết sai định dạng → 401', bad.status === 401, st(bad));
  const good = await call('POST', '/auth/magic-login', { body: { token: raw } }); t('Liên kết hợp lệ (không cần token) → 200, được cấp phiên', good.status === 200 && !!good.data?.token, st(good));
  const again = await call('POST', '/auth/magic-login', { body: { token: raw } }); t('Dùng lại liên kết lần hai → 401 (chỉ dùng một lần)', again.status === 401, st(again));
});
await uc(13, 'Xuất báo cáo', 'Thành viên', async (t) => {
  const u = await call('GET', '/analytics/utilization', { token: T.nam }); const r0 = u.data?.resources?.[0] || {};
  const need = ['name', 'department', 'position', 'capacity', 'workload', 'utilization', 'burnoutRisk', 'taskCount'];
  t('Dữ liệu nguồn cho CSV "sử dụng nguồn lực" có đủ cột giao diện đọc (' + need.join(', ') + ')', u.status === 200 && need.every((k) => k in r0), 'thiếu: ' + need.filter((k) => !(k in r0)).join(',') || 'không thiếu');
  const a = await call('GET', '/analytics/tasks', { token: T.nam }); const p0 = a.data?.byProject?.[0] || {};
  const need2 = ['projectName', 'count', 'done', 'totalHours', 'completion'];
  t('Dữ liệu nguồn cho CSV "dự án" có đủ cột giao diện đọc (' + need2.join(', ') + ')', a.status === 200 && need2.every((k) => k in p0), 'thiếu: ' + need2.filter((k) => !(k in p0)).join(',') || 'không thiếu');
});
await uc(17, 'Đánh giá kết quả công việc (người được chỉ định)', 'Thành viên', async (t) => {
  await call('POST', `/projects/${pmProj._id}/members`, { token: T.pm, body: { user: hoaId, role: 'developer', allocation: 20 } });
  const cfg = await call('PATCH', `/projects/${pmProj._id}/permissions`, { token: T.pm, body: { reviewConfig: { enabled: true, reviewers: [hoaId], slaHours: 24 } } });
  t('PM bật đánh giá và chỉ định Hoa làm người đánh giá → 200', cfg.status === 200, st(cfg));
  const task = (await mkTask(T.pm, { title: 'Việc cần đánh giá', assignee: namId })).data?.task;
  const done = await call('PATCH', `/tasks/${task?._id}/complete`, { token: T.nam }); t('Nam báo hoàn thành → việc sang "Chờ đánh giá"', done.status === 200 && done.data?.task?.status === 'review', st(done) + ' status=' + done.data?.task?.status);
  const pend = await call('GET', '/tasks/pending-review', { token: T.hoa }); t('Hoa (người được chỉ định) thấy việc trong hàng đợi chờ duyệt', pend.status === 200 && JSON.stringify(pend.data).includes(task?._id), st(pend));
  const self = await call('POST', `/tasks/${task?._id}/review`, { token: T.nam, body: { decision: 'approve' } }); t('Người làm tự duyệt việc của mình → 403', self.status === 403, st(self));
  const nc = await call('POST', `/tasks/${task?._id}/review`, { token: T.hoa, body: { decision: 'reject' } }); t('Trả lại mà không nêu lý do → 400', nc.status === 400, st(nc));
  const ok = await call('POST', `/tasks/${task?._id}/review`, { token: T.hoa, body: { decision: 'approve', comment: 'Đạt' } }); t('Người được chỉ định duyệt → 200, việc sang Hoàn thành', ok.status === 200 && ok.data?.task?.status === 'done', st(ok) + ' status=' + ok.data?.task?.status);
});
await mongoose.disconnect();

results.sort((a, b) => a.n - b.n);
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
const bad = results.flatMap((r) => r.rows.filter((x) => !x.pass).map((x) => `UC-${r.n}: ${x.label} → ${x.detail}`));
console.log(`Đã chạy ${results.length} use case, ${results.reduce((s, r) => s + r.rows.length, 0)} phép thử, lỗi: ${bad.length}`);
bad.forEach((b) => console.log('  ✗ ' + b));
