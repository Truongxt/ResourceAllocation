import { http, flow, st, login, stamp, req, API, API_DEV } from './lib.mjs';

export default async function run(ctx) {
  const { T, User, mongoose } = ctx;
  const idOf = async (email) => String((await User.findOne({ email }))._id);
  const namId = await idOf('nam.tran@rao.com'), hoaId = await idOf('hoa.le@rao.com'), pmId = await idOf('pm@rao.com');
  const pcode = () => `T${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  const newProject = async (token = T.pm, extra = {}) => (await http('POST', '/projects', { token, body: { name: `Luồng ${stamp} ${Math.random()}`, code: pcode(), startDate: '2026-01-01', endDate: '2028-06-01', ...extra } })).data?.project;
  const SECRET = process.env.JOB_SECRET || 'rao_test_job_secret';
  const job = async (name, secret = SECRET, base = API) => { const r = await fetch(`${base}/internal/jobs/${name}`, { method: 'POST', headers: secret ? { 'X-Job-Secret': secret } : {} }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
  const days = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const tasksOf = async (P, title) => ((await http('GET', `/tasks?project=${P._id}&limit=200&search=${encodeURIComponent(title)}`, { token: T.admin })).data?.tasks || []).filter((x) => x.title === title);

  // ───────────── UC-TH07 ─────────────
  await flow('UC-TH07', 'Quản lý và sinh công việc lặp', 'ACT07, SEQ08', async (t) => {
    const P = await newProject(); await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: namId, role: 'developer', allocation: 50 } });
    const base = { title: 'Lặp hằng ngày', project: P._id, frequency: 'daily', interval: 1, startDate: days(1), durationHours: 2, estimatedHours: 2, assignee: namId };
    const pv = await http('POST', '/recurring-tasks/preview', { token: T.pm, body: { frequency: 'daily', interval: 2, startDate: '2027-01-01' } });
    const ds = pv.data?.dates || [];
    t('Chính 2 (ACT a2)', 'Xem trước → 200 và trả đúng 10 ngày sẽ sinh việc, cách nhau theo interval', pv.status === 200 && ds.length === 10, `${st(pv)} ${ds.length} ngày; ${ds.slice(0, 3).map((d) => String(d).slice(0, 10)).join(', ')}`);
    const wk = await http('POST', '/recurring-tasks/preview', { token: T.pm, body: { frequency: 'weekly', daysOfWeek: [1, 3], startDate: '2027-01-04' } });
    t('Chính 1', 'Quy tắc hằng tuần theo thứ (T2, T4) cho ngày sinh việc đúng thứ', (wk.data?.dates || []).every((d) => [1, 3].includes(new Date(d).getDay())), (wk.data?.dates || []).slice(0, 4).map((d) => new Date(d).toDateString().slice(0, 3)).join(','));
    const c = await http('POST', '/recurring-tasks', { token: T.pm, body: base });
    const RT = c.data?.recurringTask;
    t('Chính 2 (ACT a4–a5)', 'Quản lý lưu mẫu lặp → 201 kèm nextRunDate', c.status === 201 && !!RT?.nextRunDate, `${st(c)} nextRunDate=${RT?.nextRunDate}`);
    const bad = await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, endDate: days(10) } });
    t('Ngoại lệ (ACT d1)', 'Ngày kết thúc chu kỳ nhỏ hơn ngày bắt đầu → 400, không lưu', bad.status === 400, st(bad));
    const badF = await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, frequency: 'moi-gio' } });
    t('Ngoại lệ (ACT d1)', 'Tần suất không hợp lệ → 400', badF.status === 400, st(badF));
    const mem = await http('POST', '/recurring-tasks', { token: T.nam, body: base });
    t('Ngoại lệ (đặc tả)', 'Thành viên gọi thẳng API tạo mẫu lặp → 403', mem.status === 403, st(mem));
    const other = await newProject(T.admin);
    const pmOther = await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, project: other._id, assignee: undefined } });
    t('Ngoại lệ (đặc tả)', 'Quản lý tạo mẫu lặp ở dự án của người khác → 403', pmOther.status === 403, st(pmOther));
    const adm = await http('POST', '/recurring-tasks', { token: T.admin, body: { ...base, project: P._id, title: 'Admin tạo' } });
    t('Actor chính', 'Quản trị viên tạo mẫu lặp ở dự án của quản lý → 201', adm.status === 201, st(adm));
    // Cron
    const before = await tasksOf(P, 'Lặp hằng ngày');
    const run1 = await job('recurring-tasks');
    t('Chính 3 (SEQ08)', 'Cron gọi job với X-Job-Secret đúng → 200', run1.status === 200 && run1.success === true, `${st(run1)} ${JSON.stringify(run1.data?.result ?? run1.result ?? {}).slice(0, 100)}`);
    const after = await tasksOf(P, 'Lặp hằng ngày');
    t('Chính 3', 'Job sinh Task từ mẫu đến hạn, đúng assignee, gắn recurringTaskId, trạng thái todo', after.length > before.length && after.every((x) => String(x.assignee?._id || x.assignee) === namId && x.status === 'todo' && !!x.recurringTaskId), `${before.length} → ${after.length} việc`);
    const rtNow = (await http('GET', `/recurring-tasks?project=${P._id}`, { token: T.pm })).data?.recurringTasks?.find((x) => x._id === RT?._id);
    t('Chính 3 / Hậu điều kiện', 'Cập nhật lastGeneratedAt và đẩy nextRunDate sang lượt kế tiếp (tương lai)', !!rtNow?.lastGeneratedAt && new Date(rtNow?.nextRunDate) > new Date(), `nextRunDate=${rtNow?.nextRunDate}`);
    const run2 = await job('recurring-tasks');
    const again = await tasksOf(P, 'Lặp hằng ngày');
    t('Chính 3 (chống sinh trùng)', 'Gọi lại job ngay sau đó không sinh trùng', again.length === after.length, `${after.length} → ${again.length}`);
    const status = await http('GET', '/jobs/status', { token: T.admin });
    const jr = (status.data?.jobs || []).find((j) => j.name === 'recurring-tasks');
    t('Chính 3 (SEQ08)', 'Mỗi lần job chạy ghi JobRun: /jobs/status có lastSuccessAt', !!jr?.lastSuccessAt, JSON.stringify(jr || {}).slice(0, 140));
    // Sinh bù tối đa 31
    const cu = await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, title: 'Sinh bù', startDate: days(45), durationHours: 1, estimatedHours: 1 } });
    await job('recurring-tasks');
    const catch1 = await tasksOf(P, 'Sinh bù');
    t('Chính 3 (đặc tả)', 'Cron lỡ nhiều lượt: một lần chạy sinh bù tối đa 31 lượt', catch1.length === 31, `${catch1.length} việc sau lần chạy đầu`);
    const dts = new Set(catch1.map((x) => String(x.startDate).slice(0, 10)));
    t('Chính 3', 'Mỗi việc sinh bù mang đúng ngày của lượt đó (31 ngày khác nhau)', dts.size === 31, `${dts.size} ngày khác nhau`);
    await job('recurring-tasks');
    const catch2 = await tasksOf(P, 'Sinh bù');
    t('Chính 3', 'Lần chạy kế tiếp đuổi kịp phần còn lại, rồi đứng ở lượt tương lai', catch2.length > 31 && catch2.length <= 47, `${catch2.length} việc sau lần hai`);
    // Tạm dừng
    const stopRT = await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, title: 'Tạm dừng', startDate: days(3) } });
    const off = await http('PUT', `/recurring-tasks/${stopRT.data?.recurringTask?._id}`, { token: T.pm, body: { isActive: false } });
    t('Luồng thay thế', 'Tạm dừng mẫu (isActive=false) → 200', off.status === 200 && off.data?.recurringTask?.isActive === false, st(off));
    await job('recurring-tasks');
    t('Luồng thay thế', 'Mẫu tạm dừng không sinh task mới', (await tasksOf(P, 'Tạm dừng')).length === 0, `${(await tasksOf(P, 'Tạm dừng')).length} việc`);
    // Run now
    const runsBefore = await mongoose.connection.collection('jobruns').countDocuments({ name: 'recurring-tasks' });
    const rn = await http('POST', `/recurring-tasks/${stopRT.data?.recurringTask?._id}/run-now`, { token: T.pm });
    t('Chính 3 (SEQ08)', 'Run now → tạo ngay một Task từ mẫu (kể cả mẫu đang tạm dừng?)', rn.status === 200 || rn.status === 201, `${st(rn)}`);
    t('Chính 3 (đặc tả)', 'Run now không ghi JobRun', (await mongoose.connection.collection('jobruns').countDocuments({ name: 'recurring-tasks' })) === runsBefore, '');
    // Dự án không còn khả dụng
    const Q = await newProject(); await http('POST', '/recurring-tasks', { token: T.pm, body: { ...base, project: Q._id, title: 'Dự án sẽ lưu trữ', startDate: days(3), assignee: undefined } });
    const arch0 = await http('POST', `/projects/${Q._id}/archive`, { token: T.pm });
    t('Ngoại lệ (đặc tả)', 'Dự án còn mẫu lặp đang bật: lưu trữ bị từ chối (409)', arch0.status === 409, st(arch0));
    await mongoose.connection.collection('projects').updateOne({ _id: new mongoose.Types.ObjectId(Q._id) }, { $set: { isArchived: true } });
    const before2 = await tasksOf(Q, 'Dự án sẽ lưu trữ');
    await job('recurring-tasks');
    t('Ngoại lệ (đặc tả)', 'Dự án đã lưu trữ (dữ liệu cũ): job bỏ qua, không sinh task vào dự án chỉ đọc', (await tasksOf(Q, 'Dự án sẽ lưu trữ')).length === before2.length, `${before2.length} việc`);
    const last = await mongoose.connection.collection('jobruns').find({ name: 'recurring-tasks' }).sort({ startedAt: -1 }).limit(1).toArray();
    t('LỆCH ĐẶC TẢ?', 'Đặc tả ghi "bỏ qua lần sinh và ghi nhận lý do": JobRun chỉ lưu kết quả tổng, KHÔNG có lý do bỏ qua riêng từng mẫu', !JSON.stringify(last[0]?.result || {}).match(/lưu trữ|archiv|bỏ qua|skip/i), JSON.stringify(last[0]?.result || {}).slice(0, 140));
    // Khóa job
    t('Ngoại lệ (ACT d2)', 'Thiếu X-Job-Secret → 401', (await job('recurring-tasks', null)).status === 401, '');
    t('Ngoại lệ (ACT d2)', 'Sai X-Job-Secret → 401', (await job('recurring-tasks', 'sai')).status === 401, '');
    const noCfg = await job('recurring-tasks', 'bat-ky', API_DEV);
    t('Ngoại lệ (ACT d2)', 'Máy chủ chưa cấu hình JOB_SECRET → endpoint tắt hẳn, 503', noCfg.status === 503, st(noCfg));
  });

  // ───────────── UC-TH08 ─────────────
  await flow('UC-TH08', 'Nhận và đánh dấu thông báo', 'ACT08, SEQ03', async (t) => {
    const { io } = req('socket.io-client');
    const base = API.replace(/\/api$/, '');
    const connect = (token) => new Promise((resolve) => {
      const s = io(base, { auth: token ? { token } : {}, transports: ['websocket'], reconnection: false, timeout: 4000 });
      s.events = [];
      s.onAny((ev, payload) => s.events.push({ ev, payload }));
      s.on('connect', () => resolve({ ok: true, s }));
      s.on('connect_error', (e) => resolve({ ok: false, err: e.message, s }));
    });
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const none = await connect(null);
    t('Ngoại lệ (ACT d1)', 'Kết nối không có JWT → bị từ chối "Authentication error"', !none.ok && /Authentication/i.test(none.err), none.err);
    const badTok = await connect('abc.def.ghi');
    t('Ngoại lệ (ACT d1)', 'JWT sai → bị từ chối', !badTok.ok, badTok.err);
    const em = `th08.${stamp}@live.test`;
    const mk = await http('POST', '/auth/users', { token: T.admin, body: { name: 'Th08', email: em, password: 'password123', role: 'member' } });
    const tok8 = await login(em);
    await http('PUT', `/auth/users/${mk.data?.user?._id}/status`, { token: T.admin, body: { isActive: false } });
    const dis = await connect(tok8);
    t('Ngoại lệ (ACT d1)', 'JWT còn hạn nhưng tài khoản đã bị khóa → bị từ chối', !dis.ok, dis.err);
    const c1 = await connect(T.nam), c2 = await connect(T.nam), ch = await connect(T.hoa);
    t('Chính 1 (ACT a2–a3)', 'JWT hợp lệ → kết nối thành công (hai tab của Nam + một của Hoa)', c1.ok && c2.ok && ch.ok, '');
    const P = (await http('POST', '/projects', { token: T.pm, body: { name: `TB ${stamp}`, code: pcode(), startDate: '2026-12-01', endDate: '2027-06-01' } })).data?.project;
    for (const u of [namId, hoaId]) await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: u, role: 'developer', allocation: 20 } });
    const tk = await http('POST', '/tasks', { token: T.pm, body: { title: 'Việc thông báo', project: P._id, assignee: namId, estimatedHours: 2 } });
    await wait(1000);
    const evN = c1.s.events.filter((e) => e.ev === 'notification:new');
    t('Chính 2 (SEQ03)', 'Khi giao việc, người nhận đang trực tuyến nhận sự kiện notification:new qua room user:id (cả hai tab)', evN.length >= 1 && c2.s.events.some((e) => e.ev === 'notification:new'), `tab1: ${evN.length} sự kiện, tab2: ${c2.s.events.filter((e) => e.ev === 'notification:new').length}`);
    t('Chính 2 (SEQ03)', 'Người khác (Hoa) không nhận sự kiện của Nam', !ch.s.events.some((e) => e.ev === 'notification:new'), `${ch.s.events.length} sự kiện`);
    t('Chính 2', 'Sự kiện mang nội dung thông báo (tiêu đề, loại, người nhận)', /Việc thông báo/.test(JSON.stringify(evN[0]?.payload || {})), JSON.stringify(evN[0]?.payload || {}).slice(0, 120));
    // Offline
    c1.s.close(); c2.s.close();
    await http('POST', '/tasks', { token: T.pm, body: { title: 'Việc khi offline', project: P._id, assignee: namId, estimatedHours: 2 } });
    const list = await http('GET', '/notifications?limit=50', { token: T.nam });
    t('Luồng thay thế (SEQ03)', 'Người nhận không trực tuyến: thông báo vẫn nằm trong DB và lấy được bằng GET /notifications', (list.data?.notifications || []).some((n) => /Việc khi offline/.test(JSON.stringify(n))), `${(list.data?.notifications || []).length} thông báo, chưa đọc ${list.unreadCount}`);
    t('Chính 3 (SEQ03)', 'Danh sách trả kèm unreadCount', typeof list.unreadCount === 'number' && list.unreadCount > 0, `unreadCount=${list.unreadCount}`);
    const hoaList = await http('GET', '/notifications?limit=50', { token: T.hoa });
    t('Chính 3 (ACT d2)', 'Chỉ thấy thông báo của chính mình (Hoa không thấy việc giao cho Nam)', !(hoaList.data?.notifications || []).some((n) => /Việc khi offline|Việc thông báo/.test(JSON.stringify(n))), '');
    // Đánh dấu đã đọc
    const d1 = await connect(T.nam), d2 = await connect(T.nam);
    const first = (list.data?.notifications || []).find((n) => !n.readAt);
    const rd = await http('PATCH', `/notifications/${first?._id}/read`, { token: T.nam });
    t('Chính 4 (ACT a8)', 'Đánh dấu đã đọc một thông báo → 200 và đặt readAt', rd.status === 200 && !!(rd.data?.notification?.readAt || rd.data?.readAt), st(rd));
    await wait(800);
    t('Chính 4 (SEQ03)', 'Phát notification:read để đồng bộ mọi tab của người dùng', d1.s.events.some((e) => e.ev === 'notification:read') && d2.s.events.some((e) => e.ev === 'notification:read'), `tab1 ${d1.s.events.filter((e) => e.ev === 'notification:read').length}, tab2 ${d2.s.events.filter((e) => e.ev === 'notification:read').length}`);
    const after = await http('GET', '/notifications?limit=50', { token: T.nam });
    t('Chính 4', 'unreadCount giảm sau khi đánh dấu', after.unreadCount === list.unreadCount - 1, `${list.unreadCount} → ${after.unreadCount}`);
    const cross = await http('PATCH', `/notifications/${first?._id}/read`, { token: T.hoa });
    t('Ngoại lệ (đặc tả)', 'Đánh dấu đọc thông báo của người khác → 404/403', [403, 404].includes(cross.status), st(cross));
    const all = await http('PATCH', '/notifications/read-all', { token: T.nam });
    await wait(600);
    t('Chính 4', 'Đánh dấu tất cả đã đọc → 200, unreadCount=0 và phát notification:read-all', all.status === 200 && (await http('GET', '/notifications?limit=5', { token: T.nam })).unreadCount === 0 && d1.s.events.some((e) => e.ev === 'notification:read-all'), st(all));
    const noTok = await http('GET', '/notifications', {});
    t('Ngoại lệ (đặc tả)', 'API thông báo vẫn yêu cầu xác thực → 401 khi không có token', noTok.status === 401, st(noTok));
    for (const c of [d1, d2, ch]) c.s.close();
  });

  // ───────────── UC-TH09 ─────────────
  await flow('UC-TH09', 'Nhập công việc từ Excel', 'ACT09, SEQ07', async (t) => {
    const XLSX = req('xlsx');
    const P = await newProject(); await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: namId, role: 'developer', allocation: 50 } });
    const book = (rows) => { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Tasks'); return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }); };
    const form = (buf, extra = {}) => { const f = new FormData(); if (buf) f.append('file', new Blob([buf]), 'cv.xlsx'); for (const [k, v] of Object.entries(extra)) f.append(k, v); return f; };
    const post = async (path, buf, token, extra = { projectId: P._id }) => { const r = await fetch(API + path, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form(buf, extra) }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
    const HEAD = ['Tên công việc', 'Người thực hiện (email)', 'Người theo dõi', 'Ưu tiên', 'Bắt đầu', 'Kết thúc', 'Giờ ước tính', 'Mô tả'];
    const rows = [HEAD, ['Giai đoạn 1:'], ['Việc cha A', 'nam.tran@rao.com', '', 'high', '2027-01-04', '2027-01-08', 16, 'mô tả'], ['# Việc con A1', 'nam.tran@rao.com', '', 'medium', '2027-01-04', '2027-01-05', 4], [''], ['Giai đoạn 2:'], ['Việc B', '', '', 'low', '2027-02-01', '2027-02-02', 8]];
    const tpl = await fetch(`${API}/tasks/excel/template?project=${P._id}`, { headers: { Authorization: `Bearer ${T.pm}` } });
    t('Chính 1 (ACT a1)', 'Tải tệp mẫu .xlsx → 200', tpl.status === 200 && /spreadsheet|excel|octet/i.test(tpl.headers.get('content-type') || ''), `HTTP ${tpl.status} ${tpl.headers.get('content-type')}`);
    const pre = await post('/tasks/excel/preview', book(rows), T.pm);
    t('Chính 3 (ACT a2–a3)', 'Xem trước → 200, trả 4 dòng việc (nhóm và dòng trống bị bỏ qua), nhận dạng việc con', pre.status === 200 && (pre.data?.items || pre.data?.rows || []).length === 3 && (pre.data?.items || pre.data?.rows || []).some((x) => x.isSubtask), `${st(pre)}; ${(pre.data?.items || []).length} mục: ${(pre.data?.items || []).map((x) => (x.isSubtask ? '#' : '') + x.title).join(' | ')}`);
    t('Chính 3', 'Xem trước chỉ đọc: chưa có việc nào được tạo', (await tasksOf(P, 'Việc cha A')).length === 0, '');
    const imp = await post('/tasks/excel/import', book(rows), T.pm);
    t('Chính 4 (ACT a5–a6)', 'Xác nhận nhập → 200 kèm thống kê (totalImported, số nhóm)', imp.status === 200 && imp.data?.totalImported === 3, `${st(imp)}; ${JSON.stringify(imp.data || {}).slice(0, 120)}`);
    const A = (await tasksOf(P, 'Việc cha A'))[0];
    t('Chính 4', 'Việc được tạo đúng người thực hiện (ghép email), ưu tiên, giờ ước tính, ngày', !!A && String(A.assignee?._id || A.assignee) === namId && A.priority === 'high' && A.estimatedHours === 16, JSON.stringify(A && { assignee: !!A.assignee, priority: A.priority, hours: A.estimatedHours, start: String(A.startDate).slice(0, 10) }));
    const oid = (x) => new mongoose.Types.ObjectId(String(x));
    const sub = await mongoose.connection.collection('tasks').findOne({ project: oid(P._id), title: 'Việc con A1' });
    t('Chính 4', 'Việc con gắn đúng việc cha', !!sub && String(sub.parentTask) === String(A?._id), '');
    const groups = (await http('GET', `/task-groups/${P._id}`, { token: T.pm })).data?.groups || (await http('GET', `/task-groups/${P._id}`, { token: T.pm })).data?.taskGroups || [];
    t('Chính 4 (ACT a6)', 'Tìm hoặc tạo TaskGroup theo dòng "Giai đoạn …:"', groups.map((g) => g.name).includes('Giai đoạn 1') && groups.map((g) => g.name).includes('Giai đoạn 2'), groups.map((g) => g.name).join(', '));
    const imp2 = await post('/tasks/excel/import', book(rows), T.pm);
    const grp2 = (await http('GET', `/task-groups/${P._id}`, { token: T.pm })).data;
    const gs = (grp2?.groups || grp2?.taskGroups || []).filter((g) => /Giai đoạn 1/.test(g.name));
    t('Chính 4 (ACT a6)', 'Nhập lại cùng tệp tái dùng nhóm cũ, không nhân đôi nhóm', gs.length === 1, `${gs.length} nhóm "Giai đoạn 1"`);
    // Trường tùy chỉnh
    const CF = await newProject();
    await http('PUT', `/projects/${CF._id}/custom-fields`, { token: T.pm, body: { fields: [{ name: 'Ngân sách', type: 'number' }] } });
    const bad = [[...HEAD, 'Ngân sách'], ['Việc đúng', '', '', 'low', '', '', 8, '', 100], ['Việc sai', '', '', 'low', '', '', 8, '', 'không phải số']];
    const badImp = await post('/tasks/excel/import', book(bad), T.pm, { projectId: CF._id });
    t('Luồng thay thế / Ngoại lệ', 'Một dòng có giá trị trường tùy chỉnh sai → 400 báo đúng số dòng (Dòng 3) và KHÔNG nhập dòng nào', badImp.status === 400 && /Dòng 3/.test(badImp.message || '') && (await tasksOf(CF, 'Việc đúng')).length === 0, `${st(badImp)}; việc đúng đã nhập: ${(await tasksOf(CF, 'Việc đúng')).length}`);
    const fixed = [[...HEAD, 'Ngân sách'], ['Việc đúng', '', '', 'low', '', '', 8, '', 100], ['Việc sai', '', '', 'low', '', '', 8, '', 200]];
    const okImp = await post('/tasks/excel/import', book(fixed), T.pm, { projectId: CF._id });
    t('Luồng thay thế', 'Sửa workbook rồi gửi lại → 200, nhập đủ 2 việc', okImp.status === 200 && okImp.data?.totalImported === 2, st(okImp));
    // Ngoại lệ
    const empty = await post('/tasks/excel/import', book([HEAD]), T.pm);
    t('LỆCH: mã trạng thái', 'Tệp chỉ có dòng tiêu đề (không có việc nào) → server trả HTTP ' + empty.status + ' kèm thông báo tiếng Việt, đặc tả/sơ đồ mong đợi lỗi nhập liệu 400', empty.status === 400, st(empty));
    const garbage = await post('/tasks/excel/preview', Buffer.from('không phải excel'), T.pm);
    t('LỆCH: mã trạng thái', 'Tệp không phải Excel/rỗng → server trả HTTP ' + garbage.status + ' (lỗi do dữ liệu người dùng nhưng đi vào nhánh lỗi máy chủ)', garbage.status === 400, st(garbage));
    const noFile = await post('/tasks/excel/preview', null, T.pm);
    t('Ngoại lệ (ACT d1)', 'Thiếu tệp → 400', noFile.status === 400, st(noFile));
    const noProj = await post('/tasks/excel/import', book(rows), T.pm, {});
    t('Ngoại lệ (SEQ07)', 'Thiếu dự án đích → 400', noProj.status === 400, st(noProj));
    const ghost = await post('/tasks/excel/import', book(rows), T.pm, { projectId: '000000000000000000000000' });
    t('Ngoại lệ (SEQ07)', 'Dự án không tồn tại → 404', ghost.status === 404, st(ghost));
    const foreign = await http('POST', '/auth/register', { body: { name: 'Chủ D', email: `th09d.${stamp}@live.test`, password: 'password123', companyName: `Công ty D ${stamp}` } });
    const fx = await post('/tasks/excel/import', book(rows), foreign.data?.token);
    t('Ngoại lệ (SEQ07)', 'Công ty khác nhập vào dự án của mình → 403', fx.status === 403, st(fx));
    const memImp = await post('/tasks/excel/import', book(rows), T.hoa);
    t('Tiền điều kiện', 'Người ngoài dự án không có quyền tạo việc → 403', memImp.status === 403, st(memImp));
    const rowOnly = await post('/tasks/excel/import', book([HEAD, ['Việc ma', 'khong.ton.tai@x.com', '', 'low', '', '', 4, '']]), T.pm);
    t('Chính 4 (ACT a6)', 'Email người thực hiện không có trong công ty → việc vẫn nhập nhưng để trống người thực hiện', rowOnly.status === 200 && !(await tasksOf(P, 'Việc ma'))[0]?.assignee, `${st(rowOnly)}`);
  });
}
