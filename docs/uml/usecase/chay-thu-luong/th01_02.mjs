import { http, flow, st, login, jwtPayload, stamp, req, API, API_DEV, lastOtp } from './lib.mjs';

export default async function run(ctx) {
  const { T, smtp, mongoose, User } = ctx;
  const userIdOf = async (email) => (await User.findOne({ email }))._id;

  // ───────────── UC-TH01 ─────────────
  await flow('UC-TH01', 'Đăng nhập và làm mới phiên', 'ACT01, SEQ01', async (t) => {
    const email = `th01.${stamp}@live.test`;
    const mk = await http('POST', '/auth/users', { token: T.admin, body: { name: 'Th01', email, password: 'password123', role: 'member' } });
    t('Chuẩn bị', 'Admin tạo tài khoản thử', mk.status === 201, st(mk));
    const uid = mk.data?.user?._id;

    // Luồng chính 1–3
    const bad = await http('POST', '/auth/login', { body: { email: 'khong-phai-email', password: 'x' } });
    t('Chính 1 (ACT a2)', 'Dữ liệu sai định dạng bị chặn ngay ở bước kiểm tra đầu vào → 400', bad.status === 400, st(bad));
    const ok = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    t('Chính 3', 'Đúng → 200, cấp access token và trả hồ sơ người dùng', ok.status === 200 && !!ok.data?.token && ok.data?.user?.email === email, st(ok));
    t('Chính 3', 'Hồ sơ trả về không lộ mật khẩu/bản băm', !JSON.stringify(ok.data?.user || {}).match(/password|"hash/i), Object.keys(ok.data?.user || {}).join(','));
    const p = jwtPayload(ok.data?.token);
    t('SEQ01 / ACT a6', 'Access token sống 15 phút (exp − iat = 900 s)', p.exp - p.iat === 900, `${p.exp - p.iat} s`);
    t('SEQ01 / ACT a6', 'Cookie refresh đặt httpOnly, Path=/api/auth, không trả refresh token trong body', /HttpOnly/i.test(ok.setCookie) && /Path=\/api\/auth/i.test(ok.setCookie) && !ok.data?.refreshToken, ok.setCookie.replace(/=[^;]+/, '=<giấu>'));

    // Bản băm refresh token trong DB
    const RT = mongoose.connection.collection('refreshtokens');
    const rows = await RT.find({ user: new mongoose.Types.ObjectId(uid) }).toArray();
    const raw = ok.cookie.split('=')[1];
    t('Chính 3', 'DB lưu bản băm refresh token, không lưu giá trị thô', rows.length >= 1 && rows.every((r) => r.tokenHash && r.tokenHash !== raw && !JSON.stringify(r).includes(raw)), `${rows.length} bản ghi`);

    // Luồng chính 4: làm mới + xoay vòng
    const r1 = await http('POST', '/auth/refresh', { cookie: ok.cookie });
    t('Chính 4 (ACT a9)', 'Gọi /auth/refresh với cookie → 200, cấp access token mới', r1.status === 200 && !!r1.data?.token, st(r1));
    t('Chính 4', 'Refresh token được xoay vòng: cookie mới khác cookie cũ', !!r1.cookie && r1.cookie !== ok.cookie, '');
    const inGrace = await http('POST', '/auth/refresh', { cookie: ok.cookie });
    t('Thêm (ân hạn)', 'Dùng lại token cũ NGAY trong khoảng ân hạn (đua giữa hai tab) vẫn được 200, không bị coi là đánh cắp', inGrace.status === 200, st(inGrace) + ' — khoảng ân hạn không có trong sơ đồ');
    await new Promise((r) => setTimeout(r, 1600));
    const old = await http('POST', '/auth/refresh', { cookie: ok.cookie });
    t('Ngoại lệ (ACT a10)', 'Dùng lại token cũ đã xoay → 401, lý do "reused", xóa cookie', old.status === 401 && old.reason === 'reused', `${st(old)} reason=${old.reason}`);
    const chain = await http('POST', '/auth/refresh', { cookie: inGrace.cookie || r1.cookie });
    t('Ngoại lệ (ACT a10)', 'Phát hiện tái sử dụng thì thu hồi cả chuỗi: token mới cấp trước đó cũng chết → 401', chain.status === 401, st(chain));
    const none = await http('POST', '/auth/refresh', {});
    t('Ngoại lệ', 'Không có refresh token → 401', none.status === 401, st(none));

    // Đăng xuất
    const l2 = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    const out = await http('POST', '/auth/logout', { cookie: l2.cookie });
    t('Thêm', 'Đăng xuất → 200 và token bị thu hồi', out.status === 200, st(out));
    const after = await http('POST', '/auth/refresh', { cookie: l2.cookie });
    t('Ngoại lệ', 'Refresh bằng token đã đăng xuất → 401', after.status === 401, st(after));

    // Mobile
    const mob = await http('POST', '/auth/login', { body: { email, password: 'password123' }, headers: { 'X-Client-Type': 'mobile' } });
    t('Mô tả hậu điều kiện', 'Client khai báo mobile nhận refresh token trong body (web thì không)', !!mob.data?.refreshToken, 'có refreshToken trong body: ' + !!mob.data?.refreshToken);
    const mr = await http('POST', '/auth/refresh', { body: { refreshToken: mob.data?.refreshToken }, headers: { 'X-Client-Type': 'mobile' } });
    t('Mô tả hậu điều kiện', 'Mobile làm mới bằng refresh token trong body → 200 và nhận token xoay vòng mới', mr.status === 200 && !!mr.data?.refreshToken && mr.data.refreshToken !== mob.data.refreshToken, st(mr));
    const webBody = await http('POST', '/auth/refresh', { body: { refreshToken: mr.data?.refreshToken } });
    t('Mô tả hậu điều kiện', 'Web (không khai báo mobile) gửi refresh token trong body → bị từ chối 401', webBody.status === 401, st(webBody));

    // Thay thế: sai thông tin / bị khóa
    const wrongPw = await http('POST', '/auth/login', { body: { email, password: 'sai-mat-khau' } });
    const wrongUser = await http('POST', '/auth/login', { body: { email: `khong.co.${stamp}@live.test`, password: 'password123' } });
    t('Thay thế', 'Sai mật khẩu → 401', wrongPw.status === 401, st(wrongPw));
    t('Thay thế', 'Email không tồn tại → 401 cùng thông điệp (không lộ tài khoản nào có thật)', wrongUser.status === 401 && wrongUser.message === wrongPw.message, `"${wrongUser.message}" / "${wrongPw.message}"`);
    const again = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    t('Thay thế', 'Sau khi sai vẫn nhập lại được → 200', again.status === 200, st(again));
    const lock = await http('PUT', `/auth/users/${uid}/status`, { token: T.admin, body: { isActive: false } });
    t('Chuẩn bị', 'Admin khóa tài khoản', lock.status === 200, st(lock));
    const inactive = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    t('ACT d1', 'Tài khoản bị khóa không đăng nhập được → 401', inactive.status === 401, st(inactive));
    const stale = await http('GET', '/auth/me', { token: again.data?.token });
    t('Thêm', 'Access token cũ của tài khoản bị khóa bị chặn ngay (không chờ hết 15 phút)', stale.status === 401, st(stale));
    const staleRefresh = await http('POST', '/auth/refresh', { cookie: again.cookie });
    t('Thêm', 'Refresh token của tài khoản bị khóa không dùng được → 401', staleRefresh.status === 401, st(staleRefresh));
    await http('PUT', `/auth/users/${uid}/status`, { token: T.admin, body: { isActive: true } });

    // Thay thế: 2FA
    const l3 = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    const setup = await http('POST', '/auth/2fa/setup', { token: l3.data?.token });
    const { generateSync } = req('otplib');
    const en = await http('POST', '/auth/2fa/enable', { token: l3.data?.token, body: { code: generateSync({ secret: setup.data?.secret }) } });
    t('Chuẩn bị', 'Người dùng bật 2FA', en.status === 200, st(en));
    const backup = en.data?.backupCodes || [];
    t('Chuẩn bị', 'Hệ thống cấp mã dự phòng', backup.length > 0, `${backup.length} mã`);
    const c1 = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    const tp = c1.tempToken ? jwtPayload(c1.tempToken) : {};
    t('Thay thế (bước 3)', 'Bật 2FA: chỉ trả tempToken hiệu lực 5 phút, không cấp phiên', c1.requires2FA === true && !c1.data?.token && tp.exp - tp.iat === 300, `exp−iat=${tp.exp - tp.iat} s, có token phiên: ${!!c1.data?.token}`);
    const asAccess = await http('GET', '/auth/me', { token: c1.tempToken });
    t('Thay thế', 'tempToken không dùng thay access token được → 401', asAccess.status === 401, st(asAccess));
    const badc = await http('POST', '/auth/2fa/verify', { body: { tempToken: c1.tempToken, code: '000000' } });
    t('Thay thế', 'Mã TOTP sai → bị từ chối (400), nhập lại được (ACT e2)', badc.status === 400, st(badc));
    const goodc = await http('POST', '/auth/2fa/verify', { body: { tempToken: c1.tempToken, code: generateSync({ secret: setup.data?.secret }) } });
    t('Thay thế', 'Mã TOTP đúng → 200, cấp phiên (token + cookie refresh)', goodc.status === 200 && !!goodc.data?.token && !!goodc.cookie, st(goodc));
    const c2 = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    const useBackup = await http('POST', '/auth/2fa/verify', { body: { tempToken: c2.tempToken, code: backup[0] } });
    t('Thay thế', 'Mã dự phòng đúng → 200 cấp phiên', useBackup.status === 200 && !!useBackup.data?.token, st(useBackup));
    const c3 = await http('POST', '/auth/login', { body: { email, password: 'password123' } });
    const reuse = await http('POST', '/auth/2fa/verify', { body: { tempToken: c3.tempToken, code: backup[0] } });
    t('Thay thế', 'Mã dự phòng chỉ dùng được một lần → dùng lại bị từ chối (400)', reuse.status === 400, st(reuse));

    // Thay thế: OTP email (máy chủ chế độ development + SMTP giả)
    const em2 = `th01otp.${stamp}@live.test`;
    await http('POST', '/auth/users', { token: T.admin, body: { name: 'Th01 OTP', email: em2, password: 'password123', role: 'member' } });
    const lo = await http('POST', '/auth/login', { body: { email: em2, password: 'password123' }, base: API_DEV });
    const op = lo.tempToken ? jwtPayload(lo.tempToken) : {};
    t('Thay thế (bước 3)', 'OTP email bật: chỉ trả yêu cầu nhập mã (requiresEmailOTP) kèm tempToken 10 phút, không cấp phiên', lo.requiresEmailOTP === true && !lo.data?.token && op.exp - op.iat === 600, `${st(lo)} exp−iat=${op.exp - op.iat}`);
    await new Promise((r) => setTimeout(r, 600));
    const code = lastOtp(smtp.mails, em2);
    t('Thay thế', 'Hệ thống thật sự gửi thư có mã 6 số tới đúng địa chỉ (bắt được qua SMTP giả)', /^\d{6}$/.test(code || ''), `mã ${code ? 'đã nhận (6 số)' : 'không nhận được'}, ${smtp.mails.length} thư`);
    const bo = await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo.tempToken, code: code === '111111' ? '222222' : '111111' } });
    t('ACT d3', 'Mã OTP sai → 400, nhập lại được', bo.status === 400, st(bo));
    const go = await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo.tempToken, code } });
    t('Thay thế', 'Mã OTP đúng → 200, cấp phiên', go.status === 200 && !!go.data?.token && !!go.cookie, st(go));
    const replay = await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo.tempToken, code } });
    t('Thay thế', 'Dùng lại mã đã dùng → bị từ chối', replay.status >= 400 && replay.status < 500, st(replay));
    // 5 lần sai
    const lo2 = await http('POST', '/auth/login', { body: { email: em2, password: 'password123' }, base: API_DEV });
    await new Promise((r) => setTimeout(r, 600));
    const code2 = lastOtp(smtp.mails, em2);
    const sts = [];
    for (let i = 0; i < 5; i++) sts.push((await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo2.tempToken, code: code2 === '000001' ? '000002' : '000001' } })).status);
    const afterLock = await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo2.tempToken, code: code2 } });
    t('ACT a5', 'Sai đủ 5 lần: mỗi lần 400, sau lần thứ 5 mã bị hủy nên mã đúng cũng không dùng được (phải gửi lại)', sts.every((s) => s === 400) && afterLock.status === 400 && /gửi lại/i.test(afterLock.message || ''), `${sts.join(',')} / mã đúng sau khóa: ${afterLock.status}`);
    // hạn 5 phút
    const lo3 = await http('POST', '/auth/login', { body: { email: em2, password: 'password123' }, base: API_DEV });
    await new Promise((r) => setTimeout(r, 600));
    const code3 = lastOtp(smtp.mails, em2);
    const doc = await User.findOne({ email: em2 }).select('+emailOtpExpiresAt');
    const ttl = (new Date(doc.emailOtpExpiresAt) - Date.now()) / 1000;
    t('ACT a5', 'Mã OTP hết hạn sau 5 phút (hạn còn lại ≈ 300 s ngay sau khi gửi)', ttl > 280 && ttl <= 300, `${Math.round(ttl)} s`);
    await User.updateOne({ email: em2 }, { emailOtpExpiresAt: new Date(Date.now() - 1000) });
    const ex = await http('POST', '/auth/email-otp/verify', { base: API_DEV, body: { tempToken: lo3.tempToken, code: code3 } });
    t('ACT a5', 'Mã quá hạn → 400 "đã hết hạn"', ex.status === 400 && /hết hạn/i.test(ex.message || ''), st(ex));
  });

  // ───────────── UC-TH02 ─────────────
  await flow('UC-TH02', 'Tạo dự án và quản lý thành viên', 'ACT02, SEQ06', async (t) => {
    const namId = String(await userIdOf('nam.tran@rao.com')), hoaId = String(await userIdOf('hoa.le@rao.com'));
    const D = { startDate: '2026-12-01', endDate: '2027-03-01' };
    const code = () => `T${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
    const mk = (token, extra = {}) => http('POST', '/projects', { token, body: { name: `TH02 ${stamp} ${Math.random()}`, code: code(), ...D, ...extra } });
    const a = await mk(T.pm);
    t('Chính 1–2', 'Quản lý tạo dự án → 201 và trả thông tin dự án mới', a.status === 201 && !!a.data?.project?._id, st(a));
    const P = a.data?.project;
    const pmId = String(await userIdOf('pm@rao.com'));
    t('Chính 2 (ACT a3)', 'Người tạo là quản lý (manager) của dự án', String(P?.manager?._id || P?.manager) === pmId, '');
    t('LỆCH SƠ ĐỒ? (ACT a3, SEQ06)', 'Tạo KHÔNG kèm thành viên: quản lý chưa được đưa vào members (sơ đồ ghi "đưa quản lý vào thành viên")', (P?.members || []).length === 0, `members=${(P?.members || []).length}`);
    const withM = await mk(T.pm, { members: [namId] });
    const lead = (withM.data?.project?.members || []).find((m) => String(m.user?._id || m.user) === pmId);
    t('Chính 2 (ACT a3)', 'Tạo KÈM thành viên: quản lý được tự thêm vào members với vai trò lead, 100%', withM.status === 201 && lead?.role === 'lead' && lead?.allocation === 100, st(withM) + ` lead=${JSON.stringify(lead && { role: lead.role, allocation: lead.allocation })}`);
    const logs = await http('GET', '/activity-logs?limit=50', { token: T.admin });
    const lg = logs.data?.logs || logs.data?.activityLogs || [];
    t('Chính 2 / Hậu điều kiện', 'Việc tạo dự án được ghi nhật ký', lg.some((x) => JSON.stringify(x).includes(P?.name || '§')), `${lg.length} dòng nhật ký gần nhất`);
    const dupCode = await http('POST', '/projects', { token: T.pm, body: { name: 'trùng mã', code: P?.code, ...D } });
    t('Ngoại lệ', 'Mã dự án trùng trong công ty → 400, không lưu', dupCode.status === 400, st(dupCode));
    const badDate = await mk(T.pm, { startDate: '2027-03-01', endDate: '2026-12-01' });
    t('Ngoại lệ (ACT d2)', 'Ngày kết thúc nhỏ hơn bắt đầu → 400', badDate.status === 400, st(badDate));
    const badRef = await mk(T.pm, { manager: '000000000000000000000000' });
    t('Ngoại lệ (ACT d2)', 'Quản lý/tham chiếu không có trong công ty → 400', badRef.status === 400, st(badRef));
    const noName = await http('POST', '/projects', { token: T.pm, body: { code: code(), ...D } });
    t('Ngoại lệ', 'Thiếu tên dự án → 400', noName.status === 400, st(noName));
    // quyền tạo
    const mem = await mk(T.nam);
    t('Ngoại lệ (ACT d1)', 'Thành viên thường tạo dự án (cấu hình mặc định) → 403', mem.status === 403, st(mem));
    const cs0 = await http('GET', '/company-settings', { token: T.admin });
    const cs = cs0.data?.settings || cs0.data?.companySetting || {};
    const put = await http('PUT', '/company-settings', { token: T.admin, body: { ...cs, createProjectPermission: 'all_members' } });
    t('Chuẩn bị', 'Admin bật "mọi thành viên được tạo dự án"', put.status === 200, st(put));
    const mem2 = await mk(T.nam);
    t('Ngoại lệ (đặc tả)', 'Khi công ty bật createProjectPermission = all_members, thành viên tạo được dự án → 201', mem2.status === 201, st(mem2));
    t('Ngoại lệ (đặc tả)', 'Người tạo trở thành quản lý của dự án đó', String(mem2.data?.project?.manager?._id || mem2.data?.project?.manager) === namId, '');
    await http('PUT', '/company-settings', { token: T.admin, body: { ...cs, createProjectPermission: cs.createProjectPermission || 'admin_only' } });
    const back = await mk(T.nam);
    t('Chuẩn bị', 'Trả cấu hình về như cũ thì thành viên lại bị 403', back.status === 403, st(back));
    // App admin
    // Thành viên
    const add = await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: namId, role: 'developer', allocation: 60 } });
    t('Chính 3 (SEQ)', 'Quản lý thêm thành viên kèm vai trò và tỷ lệ phân bổ → 201', add.status === 201, st(add));
    const mm = (add.data?.project?.members || []).find((m) => String(m.user?._id || m.user) === namId);
    t('Chính 3', 'Danh sách members lưu đúng vai trò và allocation', mm?.role === 'developer' && mm?.allocation === 60, JSON.stringify({ role: mm?.role, allocation: mm?.allocation }));
    const dup = await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: namId } });
    t('Ngoại lệ (SEQ)', 'Thêm người đã là thành viên → 400, giữ nguyên danh sách', dup.status === 400, st(dup));
    const nonMgr = await http('POST', `/projects/${P._id}/members`, { token: T.nam, body: { user: hoaId } });
    t('Ngoại lệ', 'Thành viên (không phải quản lý) gọi thẳng API thêm người → 403', nonMgr.status === 403, st(nonMgr));
    const other = await http('POST', '/projects', { token: T.admin, body: { name: `TH02 khác ${stamp}`, code: code(), ...D } });
    const pmOther = await http('POST', `/projects/${other.data?.project?._id}/members`, { token: T.pm, body: { user: hoaId } });
    t('Ngoại lệ', 'Quản lý dự án khác (không quản lý dự án này) thêm người → 403', pmOther.status === 403, st(pmOther));
    const adm = await http('POST', `/projects/${P._id}/members`, { token: T.admin, body: { user: hoaId, role: 'tester', allocation: 30 } });
    t('Actor chính', 'Quản trị viên thêm thành viên vào dự án của quản lý khác → 201', adm.status === 201, st(adm));
    const upd = await http('PUT', `/projects/${P._id}/members/${namId}`, { token: T.pm, body: { allocation: 90 } });
    t('Chính 3', 'Sửa tỷ lệ phân bổ → 200', upd.status === 200, st(upd));
    const reg0 = await http('POST', '/auth/register', { body: { name: 'Chủ B', email: `th02b.${stamp}@live.test`, password: 'password123', companyName: `Công ty TH02 ${stamp}` } });
    const reg = reg0;
    // Quyền App Admin chỉ Chủ sở hữu được cấp: dùng công ty B (vừa đăng ký) để thử
    const wm = await http('POST', '/auth/users', { token: reg.data?.token, body: { name: 'TV công ty B', email: `wm.${stamp}@live.test`, password: 'password123', role: 'member' } });
    const denyApp = await http('PUT', `/auth/users/${hoaId}/app-admin`, { token: T.admin, body: { appAdmins: ['work'] } });
    t('Ngoại lệ', 'Admin (không phải Owner) cấp App Admin → 403', denyApp.status === 403, st(denyApp));
    await http('PUT', `/auth/users/${wm.data?.user?._id}/app-admin`, { token: reg.data?.token, body: { appAdmins: ['work'] } });
    const wTok = await login(`wm.${stamp}@live.test`);
    const w = await mk(wTok);
    t('Ngoại lệ (đặc tả)', 'Thành viên được Owner cấp quyền quản trị ứng dụng Wework (work) tạo được dự án → 201', w.status === 201, st(w));
    const foreign = await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: reg.data?.user?._id } });
    t('Ngoại lệ (ACT d3)', 'Thêm người của công ty khác vào dự án → bị chặn (400/403)', [400, 403].includes(foreign.status), st(foreign));
    const crossProj = await http('GET', `/projects/${P._id}`, { token: reg.data?.token });
    t('Luồng thay thế', 'Người của công ty khác xem dự án → 403/404', [403, 404].includes(crossProj.status), st(crossProj));
    // Phạm vi xem
    const outsider = await http('GET', '/projects?limit=100', { token: T.nam });
    const names = (outsider.data?.projects || []).map((x) => x._id);
    t('LÀM RÕ VĂN BẢN', 'Thành viên thường vẫn THẤY dự án nội bộ chưa tham gia (chỉ khách mời bị giới hạn theo dự án của mình)', names.includes(P._id) && names.includes(other.data?.project?._id), `thấy dự án chưa vào: ${names.includes(other.data?.project?._id)}`);
    const guestEmail = `g.${stamp}@live.test`;
    await http('POST', '/auth/guests', { token: T.admin, body: { name: 'Khách', email: guestEmail, password: 'password123' } });
    const gTok = await login(guestEmail);
    const gList = await http('GET', '/projects?limit=100', { token: gTok });
    const gIds = (gList.data?.projects || []).map((x) => x._id);
    t('Luồng thay thế', 'Khách mời không thấy dự án chưa được thêm vào', !gIds.includes(P._id) && !gIds.includes(other.data?.project?._id), `${gIds.length} dự án`);
    const gView = await http('GET', `/projects/${P._id}`, { token: gTok });
    t('PHÁT HIỆN', 'Khách mời mở thẳng GET /projects/:id của dự án chưa vào vẫn nhận 200 (danh sách thì ẩn): chi tiết dự án chỉ kiểm tra cùng công ty', gView.status === 200, st(gView) + ` — thấy ${(gView.data?.project?.tasks || []).length} công việc`);
    const view = await http('GET', `/projects/${P._id}`, { token: T.nam });
    t('Chính 4', 'Thành viên mở dự án để theo dõi → 200 kèm danh sách thành viên', view.status === 200 && (view.data?.project?.members || []).length >= 2, st(view));
    const rm = await http('DELETE', `/projects/${P._id}/members/${hoaId}`, { token: T.pm });
    t('Thêm', 'Quản lý gỡ thành viên → 200', rm.status === 200, st(rm));
  });
}
