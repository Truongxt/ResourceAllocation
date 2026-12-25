import { http, flow, st, login, stamp } from './lib.mjs';

export default async function run(ctx) {
  const { T, User } = ctx;
  const idOf = async (email) => String((await User.findOne({ email }))._id);
  const namId = await idOf('nam.tran@rao.com'), hoaId = await idOf('hoa.le@rao.com'), pmId = await idOf('pm@rao.com');
  const D = { startDate: '2026-12-01', endDate: '2027-03-01' };
  const pcode = () => `T${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  const newProject = async (token = T.pm, extra = {}) => (await http('POST', '/projects', { token, body: { name: `Dự án luồng ${stamp} ${Math.random()}`, code: pcode(), ...D, ...extra } })).data?.project;

  // ───────────── UC-TH03 ─────────────
  await flow('UC-TH03', 'Tạo, cập nhật công việc và cộng tác', 'ACT03, SEQ02', async (t) => {
    const P = await newProject();
    await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: namId, role: 'developer', allocation: 50 } });
    const mk = (token, body) => http('POST', '/tasks', { token, body: { title: 'Việc live', project: P._id, estimatedHours: 8, ...body } });
    const resBefore = (await http('GET', '/resources?limit=100', { token: T.admin })).data?.resources || [];
    const loadOf = (list) => list.find((r) => String(r.user?._id || r.user) === namId)?.currentWorkload;
    const w0 = loadOf(resBefore);

    // Chính 1–2
    const a = await mk(T.pm, { title: 'A nền tảng', assignee: namId, startDate: '2026-12-21', endDate: '2026-12-23', estimatedHours: 16, requiredSkills: [{ name: 'Node.js', level: 3, weight: 1 }] });
    t('Chính 1–2', 'Quản lý tạo việc kèm effort, thời hạn, kỹ năng, người thực hiện → 201', a.status === 201 && !!a.data?.task?._id, st(a));
    const A = a.data?.task;
    t('Chính 2', 'Task lưu đúng estimatedHours, kỹ năng và assignee', A?.estimatedHours === 16 && A?.requiredSkills?.[0]?.name === 'Node.js' && String(A?.assignee?._id || A?.assignee) === namId, '');
    const notes = (await http('GET', '/notifications?limit=50', { token: T.nam })).data?.notifications || [];
    t('Chính 2 (ACT a3)', 'Người được giao nhận thông báo giao việc', notes.some((n) => /A nền tảng/.test(JSON.stringify(n)) && /assign/i.test(n.type || '')), `${notes.length} thông báo, loại: ${[...new Set(notes.map((n) => n.type))].join(',')}`);
    const w1 = loadOf((await http('GET', '/resources?limit=100', { token: T.admin })).data?.resources || []);
    t('Chính 2 (ACT a3)', 'Workload của người được giao được tính lại sau khi giao việc', typeof w0 === 'number' && typeof w1 === 'number' && w1 > w0, `${w0} → ${w1} giờ`);
    const logs = (await http('GET', '/activity-logs?limit=100', { token: T.admin })).data;
    t('Chính 2 (ACT a3)', 'Việc tạo task được ghi nhật ký', JSON.stringify(logs).includes('A nền tảng'), '');
    // Ràng buộc đầu vào
    const noP = await http('POST', '/tasks', { token: T.pm, body: { title: 'x' } });
    t('Ngoại lệ (ACT d1)', 'Thiếu dự án → 400', noP.status === 400, st(noP));
    const badD = await mk(T.pm, { startDate: '2026-12-25', endDate: '2026-12-20' });
    t('Ngoại lệ (ACT d1)', 'Ngày kết thúc trước ngày bắt đầu → 400', badD.status === 400, st(badD));
    const b = await mk(T.pm, { title: 'B phụ thuộc A', dependencies: [A._id] });
    t('Chính 1', 'Tạo việc B phụ thuộc A → 201', b.status === 201, st(b));
    const B = b.data?.task;
    const self = await http('PUT', `/tasks/${A._id}`, { token: T.pm, body: { dependencies: [A._id] } });
    t('Ngoại lệ (đặc tả)', 'Phụ thuộc tự tham chiếu → 400', self.status === 400, st(self));
    const cyc = await http('PUT', `/tasks/${A._id}`, { token: T.pm, body: { dependencies: [B._id] } });
    t('Ngoại lệ (đặc tả)', 'Phụ thuộc tạo chu trình A↔B → 400', cyc.status === 400, st(cyc));
    const P2 = await newProject();
    const o = await http('POST', '/tasks', { token: T.pm, body: { title: 'Việc dự án khác', project: P2._id, estimatedHours: 2 } });
    const cross = await http('PUT', `/tasks/${B._id}`, { token: T.pm, body: { dependencies: [A._id, o.data?.task?._id] } });
    t('Ngoại lệ (đặc tả)', 'Phụ thuộc vào việc của dự án khác → 400', cross.status === 400, st(cross));
    // Chính 3: Kanban
    const doneEarly = await http('PATCH', `/tasks/${B._id}/status`, { token: T.pm, body: { status: 'done' } });
    t('Chính 3 / SEQ02', 'Đóng B khi tiền nhiệm A chưa xong → 400 kèm thông điệp', doneEarly.status === 400 && /tiền nhiệm|phụ thuộc|hoàn thành/i.test(doneEarly.message || ''), st(doneEarly));
    const bad = await http('PATCH', `/tasks/${A._id}/status`, { token: T.nam, body: { status: 'khong-co' } });
    t('Chính 3', 'Trạng thái không tồn tại → 400', bad.status === 400, st(bad));
    const ip = await http('PATCH', `/tasks/${A._id}/status`, { token: T.nam, body: { status: 'in_progress' } });
    t('Chính 3', 'Người được giao kéo thẻ sang "Đang làm" → 200', ip.status === 200 && ip.data?.task?.status === 'in_progress', st(ip));
    const hoaTry = await http('PATCH', `/tasks/${A._id}/status`, { token: T.hoa, body: { status: 'done' } });
    t('Ngoại lệ (ACT d2)', 'Người không thuộc dự án đổi trạng thái → 403', hoaTry.status === 403, st(hoaTry));
    const fail0 = await http('PATCH', `/tasks/${A._id}/status`, { token: T.pm, body: { status: 'failed', failureReason: 'thử' } });
    t('Ngoại lệ (ACT d2)', 'Dự án chưa bật tính năng "thất bại" → 400', fail0.status === 400, st(fail0));
    const doneA = await http('PATCH', `/tasks/${A._id}/status`, { token: T.pm, body: { status: 'done' } });
    t('Chính 3', 'Quản lý đóng A → 200, tiến độ việc = 100', doneA.status === 200 && doneA.data?.task?.progress === 100, st(doneA));
    const namNotes = (await http('GET', '/notifications?limit=50', { token: T.nam })).data?.notifications || [];
    t('Chính 3 (ACT a6)', 'Người khác đổi trạng thái việc của Nam thì Nam nhận thông báo task_status_changed', namNotes.some((n) => n.type === 'task_status_changed' && /A nền tảng/.test(JSON.stringify(n))), `${namNotes.filter((n) => n.type === 'task_status_changed').length} thông báo đổi trạng thái`);
    const selfN = (await http('GET', '/notifications?limit=50', { token: T.pm })).data?.notifications || [];
    t('Chính 3', 'Người tự đổi trạng thái không nhận thông báo về chính hành động của mình', !selfN.some((n) => n.type === 'task_status_changed' && /B phụ thuộc A/.test(JSON.stringify(n))), '');
    const doneB = await http('PATCH', `/tasks/${B._id}/status`, { token: T.pm, body: { status: 'done' } });
    t('Chính 3', 'Sau khi A xong thì đóng được B → 200', doneB.status === 200, st(doneB));
    const proj = (await http('GET', `/projects/${P._id}`, { token: T.pm })).data?.project;
    t('Chính 3 (ACT a6)', 'Tiến độ dự án được tính lại từ các việc (2/2 xong → 100%)', proj?.progress === 100 || proj?.progressPercent === 100, `progress=${proj?.progress}`);
    // Quyền tạo
    const own = await mk(T.nam, { title: 'Nam tự tạo' });
    t('Actor chính', 'Thành viên tạo việc khi dự án cho phép (allowMembersCreateTasks mặc định bật) → 201', own.status === 201, st(own));
    await http('PATCH', `/projects/${P._id}/permissions`, { token: T.pm, body: { allowMembersCreateTasks: false } });
    const own2 = await mk(T.nam, { title: 'Nam tạo sau khi tắt' });
    t('Ngoại lệ (đặc tả)', 'Quản lý tắt quyền tạo việc của thành viên → thành viên tạo bị 403', own2.status === 403, st(own2));
    const del = await http('DELETE', `/tasks/${A._id}`, { token: T.nam });
    t('Ngoại lệ (đặc tả)', 'Thành viên xóa việc → 403', del.status === 403, st(del));
    // Chính 4
    const c = await http('POST', `/tasks/${B._id}/comments`, { token: T.nam, body: { content: 'Bình luận luồng' } });
    t('Chính 4', 'Bình luận → 201 và được lưu', [200, 201].includes(c.status), st(c));
    const cl = await http('POST', `/tasks/${own.data?.task?._id}/checklist`, { token: T.nam, body: { title: 'Mục 1' } });
    t('Chính 4', 'Thêm mục checklist → thành công', [200, 201].includes(cl.status), st(cl));
    const item = (cl.data?.task?.checklist || cl.data?.checklist || []).slice(-1)[0];
    if (item?._id) {
      const tg = await http('PATCH', `/tasks/${own.data?.task?._id}/checklist/${item._id}`, { token: T.nam, body: { completed: true } });
      t('Chính 4', 'Đánh dấu hoàn thành mục checklist → 200', tg.status === 200, st(tg));
    }
    const rr = await http('POST', `/tasks/${own.data?.task?._id}/report-result`, { token: T.nam, body: { summary: 'Đã xong phần việc' } });
    t('Chính 4', 'Báo cáo kết quả công việc → 200', rr.status === 200, st(rr));
    // Người thực hiện không tự duyệt (kể cả quản lý dự án)
    await http('PATCH', `/projects/${P._id}/permissions`, { token: T.pm, body: { reviewConfig: { enabled: true, reviewers: [pmId], slaHours: 24 } } });
    const mine = (await http('POST', '/tasks', { token: T.pm, body: { title: 'Việc của chính quản lý', project: P._id, assignee: pmId, estimatedHours: 2 } })).data?.task;
    const cp = await http('PATCH', `/tasks/${mine?._id}/complete`, { token: T.pm });
    t('Chính 3', 'Dự án bật đánh giá: người thực hiện báo xong → việc sang "Chờ đánh giá"', cp.status === 200 && cp.data?.task?.status === 'review', st(cp) + ' status=' + cp.data?.task?.status);
    const selfAp = await http('POST', `/tasks/${mine?._id}/review`, { token: T.pm, body: { decision: 'approve' } });
    t('Ngoại lệ (đặc tả)', 'Người thực hiện kiêm quản lý dự án và người đánh giá vẫn KHÔNG tự duyệt việc của mình → 403', selfAp.status === 403, st(selfAp));
    const directDone = await http('PATCH', `/tasks/${mine?._id}/status`, { token: T.nam, body: { status: 'done' } });
    t('Ngoại lệ (đặc tả)', 'Không đi vòng bằng PATCH status=done khi dự án bật đánh giá → từ chối', directDone.status >= 400 && directDone.status < 500, st(directDone));
  });

  // ───────────── UC-TH04 ─────────────
  await flow('UC-TH04', 'Quản lý hồ sơ nhân sự và lịch nghỉ', 'ACT04', async (t) => {
    const email = `th04.${stamp}@live.test`;
    const cr = await http('POST', '/resources', { token: T.admin, body: { newUser: { name: 'Nhân sự TH04', email, password: 'password123' }, position: 'QA', department: 'Engineering', maxCapacity: 40, fte: 1, hourlyRate: 20, skills: [{ name: 'Testing', level: 3 }] } });
    t('Chính 1–2', 'Admin tạo hồ sơ kèm tài khoản liên kết → 201', cr.status === 201, st(cr));
    const R = cr.data?.resource;
    t('Chính 2', 'Hồ sơ liên kết đúng tài khoản vừa tạo, employeeId do hệ thống sinh', !!R?.user && /^NV\d{4}$/.test(R?.employeeId || ''), R?.employeeId);
    const badDept = await http('POST', '/resources', { token: T.admin, body: { newUser: { name: 'x', email: `x.${stamp}@live.test`, password: 'password123' }, position: 'x', department: 'Không-có-phòng-này' } });
    t('Ngoại lệ (ACT d1)', 'Phòng ban không tồn tại → 400', badDept.status === 400, st(badDept));
    const dupUser = await http('POST', '/resources', { token: T.admin, body: { newUser: { name: 'trùng', email, password: 'password123' }, position: 'x', department: 'Engineering' } });
    t('Ngoại lệ (ACT d1)', 'Tài khoản liên kết trùng email → 400/409', [400, 409].includes(dupUser.status), st(dupUser));
    const badCap = await http('PUT', `/resources/${R?._id}`, { token: T.admin, body: { maxCapacity: -5 } });
    t('Ngoại lệ (đặc tả)', 'Capacity âm → từ chối (400)', badCap.status === 400, st(badCap));
    const badFte = await http('PUT', `/resources/${R?._id}`, { token: T.admin, body: { fte: 5 } });
    t('Ngoại lệ (đặc tả)', 'FTE vượt khoảng cho phép → từ chối (400)', badFte.status === 400, st(badFte));
    const upd = await http('PUT', `/resources/${R?._id}`, { token: T.admin, body: { position: 'Senior QA', maxCapacity: 20, fte: 0.5 } });
    t('Chính 2', 'Sửa chức danh, capacity, FTE → 200', upd.status === 200 && upd.data?.resource?.maxCapacity === 20 && upd.data?.resource?.fte === 0.5, st(upd));
    const sk = await http('PUT', `/resources/${R?._id}`, { token: T.admin, body: { skills: [{ name: 'Testing', level: 4 }] } });
    t('Chính 2 / Luồng thay thế', 'PUT hồ sơ có kèm skills → 400 (mức kỹ năng chỉ đổi qua luồng duyệt năng lực)', sk.status === 400 && /Đánh giá/i.test(sk.message || ''), st(sk));
    const sk2 = await http('PUT', `/resources/${R?._id}/skills`, { token: T.admin, body: { skills: [{ name: 'Testing', level: 4 }] } });
    t('LÀM RÕ VĂN BẢN', 'Endpoint riêng PUT /resources/:id/skills vẫn cho Admin/quản lý sửa mức kỹ năng trực tiếp (đặc tả nói "chỉ đổi qua luồng duyệt")', sk2.status, `HTTP ${sk2.status} — ${sk2.message || ''}`.slice(0, 120));
    const mem = await http('PUT', `/resources/${R?._id}`, { token: T.nam, body: { position: 'x' } });
    t('Ngoại lệ (đặc tả)', 'Thành viên sửa hồ sơ nhân sự → 403', mem.status === 403, st(mem));
    // Lịch nghỉ
    const L = (s, e, r = 'Nghỉ') => http('POST', '/resources/me/leaves', { token: T.nam, body: { startDate: s, endDate: e, reason: r } });
    const l2 = await L('2027-02-10', '2027-02-12'); const l1 = await L('2027-01-10', '2027-01-12');
    t('Chính 3 (ACT a5)', 'Nhân sự tự đăng ký lịch nghỉ → 201', l1.status === 201 && l2.status === 201, `${l1.status}/${l2.status}`);
    const g = (await http('GET', '/resources/me/leaves', { token: T.nam })).data;
    const ls = g?.leaves || g?.leavePeriods || g?.unavailablePeriods || [];
    const starts = ls.map((x) => new Date(x.startDate).getTime());
    t('ACT a6', 'Danh sách lịch nghỉ lưu theo thứ tự ngày (đăng ký sau nhưng sớm hơn nằm trước)', starts.length >= 2 && starts.every((v, i) => i === 0 || starts[i - 1] <= v), `${ls.length} kỳ`);
    const ov = await L('2027-01-11', '2027-01-20');
    t('Ngoại lệ (ACT d2)', 'Trùng/giao với kỳ nghỉ đã có → 400', ov.status === 400, st(ov));
    const rev = await L('2027-03-10', '2027-03-01');
    t('Ngoại lệ (ACT d2)', 'Ngày kết thúc trước ngày bắt đầu → 400', rev.status === 400, st(rev));
    const bd = await L('hôm qua', 'mai');
    t('Ngoại lệ (ACT d2)', 'Định dạng ngày sai → 400', bd.status === 400, st(bd));
    const adminSees = (await http('GET', `/resources/${(ls[0] && (await http('GET', '/resources?limit=100', { token: T.admin })).data?.resources?.find((r) => String(r.user?._id || r.user) === namId)?._id)}`, { token: T.admin })).data?.resource;
    t('Hậu điều kiện', 'Quản trị viên xem hồ sơ Nam thấy các kỳ nghỉ vừa đăng ký trong unavailablePeriods', (adminSees?.unavailablePeriods || []).length >= 2, `${(adminSees?.unavailablePeriods || []).length} kỳ`);
    // Workload & cảnh báo quá tải
    const P = await newProject(T.pm);
    await http('POST', `/projects/${P._id}/members`, { token: T.pm, body: { user: String(R?.user?._id || R?.user), role: 'developer', allocation: 100 } });
    const today = new Date(); const e = new Date(today.getTime() + 7 * 864e5);
    const iso = (d) => d.toISOString().slice(0, 10);
    for (let i = 0; i < 3; i++) await http('POST', '/tasks', { token: T.pm, body: { title: `Tải ${i}`, project: P._id, assignee: String(R?.user?._id || R?.user), estimatedHours: 30, startDate: iso(today), endDate: iso(e) } });
    const rc = await http('POST', '/resources/recalculate-workload', { token: T.admin });
    t('Chính 4 (ACT a8)', 'Tính lại workload → 200', rc.status === 200, st(rc));
    const ut = (await http('GET', '/analytics/utilization', { token: T.admin })).data?.resources || [];
    const me = ut.find((x) => x.name === 'Nhân sự TH04');
    t('Chính 4 (ACT a8)', 'Giao 90 giờ cho người có capacity 20 giờ × FTE 0.5 → bị gắn cờ quá tải', !!me && (me.utilization > 100 || /high|critical|over/i.test(String(me.burnoutRisk))), JSON.stringify(me && { capacity: me.capacity, workload: me.workload, utilization: me.utilization, burnoutRisk: me.burnoutRisk }));
  });
}
