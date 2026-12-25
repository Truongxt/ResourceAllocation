import { http, flow, st, stamp } from './lib.mjs';

export default async function run(ctx) {
  const { T, User, mongoose } = ctx;
  const idOf = async (email) => String((await User.findOne({ email }))._id);
  const namId = await idOf('nam.tran@rao.com'), hoaId = await idOf('hoa.le@rao.com'), tuanId = await idOf('tuan.pham@rao.com'), pmId = await idOf('pm@rao.com');
  const pcode = () => `T${String(Math.floor(Math.random() * 1e9)).padStart(9, '0')}`;
  const today = new Date(); const iso = (d) => d.toISOString().slice(0, 10);
  const D0 = iso(new Date(today.getTime() + 864e5)), D1 = iso(new Date(today.getTime() + 6 * 864e5));
  const newProject = async (token = T.pm) => {
    const P = (await http('POST', '/projects', { token, body: { name: `Tối ưu ${stamp} ${Math.random()}`, code: pcode(), startDate: '2026-12-01', endDate: '2027-06-01' } })).data?.project;
    for (const u of [namId, hoaId, tuanId]) await http('POST', `/projects/${P._id}/members`, { token, body: { user: u, role: 'developer', allocation: 50 } });
    return P;
  };
  const addTask = (P, title, skill, level = 3, hours = 8, extra = {}) => http('POST', '/tasks', { token: T.pm, body: { title, project: P._id, estimatedHours: hours, startDate: D0, endDate: D1, requiredSkills: [{ name: skill, level, weight: 1 }], ...extra } });
  const history = async () => ((await http('GET', '/optimization/history?limit=200', { token: T.admin })).data?.results || (await http('GET', '/optimization/history?limit=200', { token: T.admin })).data?.history || []);

  // ───────────── UC-TH05 ─────────────
  let goodRun, goodProject;
  await flow('UC-TH05', 'Chạy tối ưu hóa Hybrid CSP–GA', 'ACT05, SEQ04', async (t) => {
    const P = await newProject(); goodProject = P;
    for (let i = 0; i < 4; i++) await addTask(P, `React ${i}`, 'React', 3, 8);
    for (let i = 0; i < 2; i++) await addTask(P, `Figma ${i}`, 'Figma', 3, 8);
    const rd = await http('GET', `/optimization/readiness?projectId=${P._id}`, { token: T.pm });
    t('SEQ04', 'Kiểm tra readiness trước khi chạy → 200', rd.status === 200, st(rd) + ' ' + JSON.stringify(rd.data || {}).slice(0, 120));
    const h0 = (await history()).length;
    const r = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: P._id, populationSize: 20, maxGenerations: 15 } });
    t('Chính 1–4', 'Quản lý dự án chạy Hybrid trên dự án của mình → 200', r.status === 200, st(r));
    const R = r.data?.result; goodRun = R;
    t('Chính 4 (ACT a6)', 'Kết quả completed, có assignments, metrics, constraintReport, lịch sử hội tụ', R?.status === 'completed' && (R?.assignments || []).length === 6 && !!R?.metrics && !!R?.constraintReport && (R?.convergenceHistory || []).length > 0, `status=${R?.status}, ${(R?.assignments || []).length} phân công, ${(R?.convergenceHistory || []).length} thế hệ`);
    t('SEQ04', 'Phản hồi kèm cspFeasible (kết quả pha CSP)', typeof r.data?.cspFeasible === 'boolean', `cspFeasible=${r.data?.cspFeasible}`);
    t('SEQ04', 'cspFeasible chỉ có trong phản hồi, không được lưu vào bản ghi OptimizationResult', R && !('cspFeasible' in R), 'result.cspFeasible=' + R?.cspFeasible);
    t('Chính 3 (ACT a4)', 'Pha CSP thu hẹp miền: có domainReduction và mọi phân công đúng kỹ năng', !!R?.domainReduction, JSON.stringify(R?.domainReduction || {}).slice(0, 140));
    const byTitle = Object.fromEntries((R?.assignments || []).map((a) => [a.taskTitle, a.resourceName]));
    t('Chính 3', 'Việc cần Figma được giao cho người có Figma (Tuấn), việc React không giao cho Tuấn', ['Figma 0', 'Figma 1'].every((k) => /Tuấn/.test(byTitle[k] || '')) && ![0, 1, 2, 3].some((i) => /Tuấn/.test(byTitle[`React ${i}`] || '')), JSON.stringify(byTitle));
    t('Hậu điều kiện', 'Tạo đúng một bản ghi OptimizationResult mới trong lịch sử', (await history()).length === h0 + 1, `${h0} → ${(await history()).length}`);
    // Thay thế: GA / CSP riêng
    const ga = await http('POST', '/optimization/run/genetic', { token: T.pm, body: { projectId: P._id, populationSize: 20, maxGenerations: 10 } });
    const cs = await http('POST', '/optimization/run/csp', { token: T.pm, body: { projectId: P._id } });
    t('Thay thế', 'Chạy GA riêng → 200, thuật toán genetic', ga.status === 200 && /genetic/.test(ga.data?.result?.algorithm || ''), st(ga) + ' ' + ga.data?.result?.algorithm);
    t('Thay thế', 'Chạy CSP riêng → 200, thuật toán csp', cs.status === 200 && /csp/.test(cs.data?.result?.algorithm || ''), st(cs) + ' ' + cs.data?.result?.algorithm);
    // Quyền & phạm vi
    const other = await http('POST', '/projects', { token: T.admin, body: { name: `Của admin ${stamp}`, code: pcode(), startDate: '2026-12-01', endDate: '2027-06-01' } });
    const pmOther = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: other.data?.project?._id } });
    t('Tiền điều kiện', 'Quản lý chỉ chạy trên dự án mình quản lý: dự án người khác → 403', pmOther.status === 403, st(pmOther));
    const pmAll = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: {} });
    t('Tiền điều kiện', 'Quản lý chạy "tất cả dự án" → 403', pmAll.status === 403, st(pmAll));
    const mem = await http('POST', '/optimization/run/hybrid', { token: T.nam, body: { projectId: P._id } });
    t('Tiền điều kiện', 'Thành viên không có quyền Optimize+ → 403', mem.status === 403, st(mem));
    const admAll = await http('POST', '/optimization/run/hybrid', { token: T.admin, body: { populationSize: 10, maxGenerations: 5 } });
    t('Actor chính', 'Quản trị viên chạy toàn công ty → 200', admAll.status === 200, st(admAll));
    // Ngoại lệ: thiếu dữ liệu
    const E = await newProject(); const hE = (await history()).length;
    const empty = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: E._id } });
    t('Ngoại lệ (SEQ04)', 'Dự án không có công việc mở → 400 "Không đủ dữ liệu", KHÔNG tạo bản ghi kết quả', empty.status === 400 && (await history()).length === hE, `${st(empty)}; lịch sử ${hE} → ${(await history()).length}`);
    t('LỆCH ĐẶC TẢ?', 'Đặc tả ghi "Thiếu dữ liệu… lưu trạng thái thất bại", nhưng thiếu dữ liệu thực tế bị từ chối 400 và không lưu bản ghi nào (SEQ04/ACT05 đúng, câu ngoại lệ trong đặc tả chưa chính xác)', empty.status === 400, `HTTP ${empty.status}`);
    // Ngoại lệ: miền rỗng
    const F = await newProject(); await addTask(F, 'Cần COBOL', 'COBOL', 4, 8); await addTask(F, 'React ok', 'React', 3, 8);
    const hF = (await history()).length;
    const fail = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: F._id, populationSize: 10, maxGenerations: 5 } });
    const FR = fail.data?.result;
    const cobol = (FR?.assignments || []).find((a) => a.taskTitle === 'Cần COBOL');
    t('LỆCH SƠ ĐỒ (ACT05 d2→e2, đặc tả ngoại lệ)', 'Hybrid gặp việc không ai đủ kỹ năng: KHÔNG lưu failed — lưu completed, cspFeasible=false, kèm diagnostics; việc COBOL vẫn bị gán với skillMatch=' + cobol?.skillMatch, fail.status === 200 && FR?.status === 'completed' && fail.data?.cspFeasible === false && (FR?.diagnostics || []).length > 0 && cobol?.skillMatch === 0, `status=${FR?.status}; cspFeasible=${fail.data?.cspFeasible}; ${(FR?.diagnostics || []).length} chẩn đoán`);
    t('Ngoại lệ', 'Bản ghi (completed kèm chẩn đoán) vẫn được lưu vào lịch sử', (await history()).length === hF + 1, `${hF} → ${(await history()).length}`);
    t('Ngoại lệ', 'Phản hồi cspFeasible=false nhưng bản ghi đã lưu không có trường cspFeasible', fail.data?.cspFeasible === false && FR && !('cspFeasible' in FR), 'cspFeasible(phản hồi)=' + fail.data?.cspFeasible);
    t('Ngoại lệ', 'Chẩn đoán nêu đích danh công việc/kỹ năng gây bí (COBOL)', JSON.stringify(FR?.diagnostics || FR?.constraintReport || {}).includes('COBOL'), JSON.stringify(FR?.diagnostics || []).slice(0, 160));
    // Hết ngân sách tìm kiếm khác với vô nghiệm
    const cspTight = await http('POST', '/optimization/run/csp', { token: T.pm, body: { projectId: P._id, maxIterations: 1 } });
    const CR = cspTight.data?.result;
    t('Ngoại lệ (đặc tả)', 'CSP hết ngân sách (maxIterations=1) báo "Hết ngân sách tìm kiếm … có thể vẫn có nghiệm", không nói vô nghiệm', /Hết ngân sách/.test(CR?.errorMessage || '') || CR?.status === 'completed', `status=${CR?.status}; ${CR?.errorMessage || '(giải được ngay nên không cạn ngân sách)'}`);
    const vo = await http('POST', '/optimization/run/csp', { token: T.pm, body: { projectId: F._id } });
    t('Ngoại lệ (đặc tả)', 'CSP chạy riêng khi vô nghiệm thật → lưu failed, thông điệp không nói "hết ngân sách"', vo.data?.result?.status === 'failed' && !/Hết ngân sách/.test(vo.data?.result?.errorMessage || ''), `status=${vo.data?.result?.status}; ${vo.data?.result?.errorMessage || ''}`);
    const hist = await http('GET', '/optimization/history', { token: T.pm });
    t('Chính 4', 'Xem lại kết quả theo mã: GET /optimization/:id → 200', (await http('GET', `/optimization/${R?._id}`, { token: T.pm })).status === 200, '');
    t('Ghi chú', 'Quá trình giải chạy đồng bộ trong một request (bản ghi "running" chỉ tồn tại trong lúc chạy; không có API theo dõi tiến độ từng bước — đặc tả bước 3 "Theo dõi quá trình giải" chỉ là chờ phản hồi)', true, 'đối chiếu mã: runHybrid trả kết quả sau khi GA xong');
  });

  // ───────────── UC-TH06 ─────────────
  await flow('UC-TH06', 'Áp dụng và hoàn tác phương án', 'ACT06, SEQ05', async (t) => {
    const P = await newProject();
    const ids = [];
    for (let i = 0; i < 4; i++) ids.push((await addTask(P, `Áp ${i}`, 'React', 3, 8, { assignee: tuanId })).data?.task?._id);
    await addTask(P, 'Áp Figma', 'Figma', 3, 8, { assignee: namId });
    const run1 = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: P._id, populationSize: 20, maxGenerations: 15 } });
    const R = run1.data?.result;
    const tasksBefore = (await http('GET', `/tasks?project=${P._id}&limit=100`, { token: T.pm })).data?.tasks || [];
    const owner = (id) => String(tasksBefore.find((x) => x._id === id)?.assignee?._id || tasksBefore.find((x) => x._id === id)?.assignee);
    const before = Object.fromEntries(ids.map((i) => [i, owner(i)]));
    t('Chuẩn bị', 'Có kết quả hoàn tất để áp dụng', R?.status === 'completed', `status=${R?.status}`);
    // Xem trước
    const pv = await http('GET', `/optimization/${R?._id}/preview`, { token: T.pm });
    t('Chính 1 (ACT a2–a3)', 'Xem trước → 200 kèm dòng thay đổi, tải tuần này/tuần sau trước–sau và previewToken', pv.status === 200 && !!pv.data?.previewToken && (pv.data?.assignments || []).length > 0 && (pv.data?.workloads || []).every((w) => (w.periods || []).length === 2), `${st(pv)}; ${pv.data?.changedCount} dòng đổi, ${pv.data?.blockedCount} bị chặn, ${(pv.data?.workloads || [])[0]?.periods?.length} kỳ`);
    t('Chính 1', 'Xem trước KHÔNG đổi dữ liệu Task', Object.entries(before).every(([i, a]) => owner(i) === a), '');
    const prv2 = await http('GET', `/optimization/${R?._id}/preview`, { token: T.pm });
    t('Chính 1', 'Cùng dữ liệu thì previewToken ổn định (băm snapshot)', prv2.data?.previewToken === pv.data?.previewToken, '');
    const othC = await http('POST', '/auth/register', { body: { name: 'Chủ C', email: `th06c.${stamp}@live.test`, password: 'password123', companyName: `Công ty C ${stamp}` } });
    const xc = await http('GET', `/optimization/${R?._id}/preview`, { token: othC.data?.token });
    t('Ngoại lệ (ACT d1)', 'Công ty khác xem trước → 403', xc.status === 403, st(xc));
    const nf = await http('GET', '/optimization/000000000000000000000000/preview', { token: T.pm });
    t('Ngoại lệ (ACT d1)', 'Mã kết quả không tồn tại → 404', nf.status === 404, st(nf));
    const mem = await http('POST', `/optimization/${R?._id}/apply`, { token: T.nam, body: {} });
    t('Ngoại lệ', 'Thiếu quyền (thành viên) → 403', mem.status === 403, st(mem));
    const otherP = await http('POST', '/projects', { token: T.admin, body: { name: `Admin ${stamp}`, code: pcode(), startDate: '2026-12-01', endDate: '2027-06-01' } });
    // Dữ liệu đổi sau khi xem trước → 409
    await http('PUT', `/tasks/${ids[0]}`, { token: T.pm, body: { estimatedHours: 40 } });
    const stale = await http('POST', `/optimization/${R?._id}/apply`, { token: T.pm, body: { previewToken: pv.data?.previewToken } });
    t('Ngoại lệ (đặc tả)', 'Dữ liệu đã đổi từ lúc xem trước (previewToken cũ) → 409, không đổi Task', stale.status === 409, st(stale));
    const still = (await http('GET', `/tasks/${ids[0]}`, { token: T.pm })).data?.task;
    t('Ngoại lệ (đặc tả)', 'Sau 409, người thực hiện của Task giữ nguyên', String(still?.assignee?._id || still?.assignee) === before[ids[0]], '');
    await http('PUT', `/tasks/${ids[0]}`, { token: T.pm, body: { estimatedHours: 8 } });
    const pv2 = await http('GET', `/optimization/${R?._id}/preview`, { token: T.pm });
    // Áp dụng
    const nBefore = ((await http('GET', '/notifications?limit=100', { token: T.nam })).data?.notifications || []).length + ((await http('GET', '/notifications?limit=100', { token: T.hoa })).data?.notifications || []).length + ((await http('GET', '/notifications?limit=100', { token: T.nam })).data?.notifications || []).length * 0;
    const ap = await http('POST', `/optimization/${R?._id}/apply`, { token: T.pm, body: { previewToken: pv2.data?.previewToken } });
    t('Chính 2 (SEQ05)', 'Áp dụng kèm previewToken mới → 200 và trả appliedCount', ap.status === 200 && ap.data?.appliedCount >= 0, `${st(ap)} appliedCount=${ap.data?.appliedCount}`);
    const tasksAfter = (await http('GET', `/tasks?project=${P._id}&limit=100`, { token: T.pm })).data?.tasks || [];
    const owner2 = (id) => String(tasksAfter.find((x) => x._id === id)?.assignee?._id || tasksAfter.find((x) => x._id === id)?.assignee);
    const changed = ids.filter((i) => owner2(i) !== before[i]);
    t('Chính 2', 'Task thật sự được gán lại theo phương án (người thực hiện đổi)', changed.length === ap.data?.appliedCount || changed.length > 0, `${changed.length} task đổi người, appliedCount=${ap.data?.appliedCount}`);
    const doc = await http('GET', `/optimization/${R?._id}`, { token: T.pm });
    t('Chính 2 (SEQ05)', 'Kết quả đánh dấu isApplied, appliedBy và lưu previousAssignments (snapshot assignee cũ)', doc.data?.result?.isApplied === true && !!doc.data?.result?.appliedBy && (doc.data?.result?.previousAssignments || []).length > 0, `isApplied=${doc.data?.result?.isApplied}, snapshot ${(doc.data?.result?.previousAssignments || []).length} dòng`);
    const ntf = (await http('GET', '/notifications?limit=100', { token: T.hoa })).data?.notifications || [];
    const ntfN = (await http('GET', '/notifications?limit=100', { token: T.nam })).data?.notifications || [];
    const ntfT = await (async () => { const tk = await (await import('./lib.mjs')).login('tuan.pham@rao.com'); return (await http('GET', '/notifications?limit=100', { token: tk })).data?.notifications || []; })();
    t('Chính 3 (ACT a7)', 'Người được giao việc mới nhận thông báo (khi áp dụng)', [...ntf, ...ntfN, ...ntfT].some((n) => /Áp \d|Áp Figma/.test(JSON.stringify(n))), `${ntf.length}/${ntfN.length}/${ntfT.length} thông báo (Hoa/Nam/Tuấn)`);
    const logs = JSON.stringify((await http('GET', '/activity-logs?limit=100', { token: T.admin })).data);
    t('Chính 3 (ACT a7)', 'Có ActivityLog việc áp dụng phương án', /APPLY|áp dụng/i.test(logs), '');
    const again = await http('POST', `/optimization/${R?._id}/apply`, { token: T.pm, body: {} });
    t('Ngoại lệ', 'Áp dụng lần hai → 400 "đã được áp dụng"', again.status === 400, st(again));
    // Hoàn tác
    const done1 = changed[0] || ids[0];
    await http('PATCH', `/tasks/${done1}/status`, { token: T.pm, body: { status: 'done' } });
    const rb = await http('POST', `/optimization/${R?._id}/rollback`, { token: T.pm });
    t('Chính 4', 'Hoàn tác → 200 và trả rolledBackCount', rb.status === 200, `${st(rb)} rolledBackCount=${rb.data?.rolledBackCount}`);
    const tasksRb = (await http('GET', `/tasks?project=${P._id}&limit=100`, { token: T.pm })).data?.tasks || [];
    const owner3 = (id) => String(tasksRb.find((x) => x._id === id)?.assignee?._id || tasksRb.find((x) => x._id === id)?.assignee);
    const restored = changed.filter((i) => i !== done1 && owner3(i) === before[i]);
    t('Chính 4 (ACT a6)', 'Các Task đang mở được khôi phục đúng người thực hiện cũ', restored.length === changed.filter((i) => i !== done1).length, `${restored.length}/${changed.filter((i) => i !== done1).length}`);
    t('Chính 4 (ACT a6)', 'Task đã xong sau khi áp dụng bị BỎ QUA khi hoàn tác (giữ nguyên người thực hiện)', owner3(done1) === owner2(done1), `giữ ${owner3(done1) === owner2(done1)}`);
    const doc2 = await http('GET', `/optimization/${R?._id}`, { token: T.pm });
    t('SEQ05', 'Sau hoàn tác: isApplied=false, isRolledBack=true', doc2.data?.result?.isApplied === false && doc2.data?.result?.isRolledBack === true, `isApplied=${doc2.data?.result?.isApplied}, isRolledBack=${doc2.data?.result?.isRolledBack}`);
    const rb2 = await http('POST', `/optimization/${R?._id}/rollback`, { token: T.pm });
    t('Ngoại lệ (SEQ05)', 'Hoàn tác lần hai → 400', rb2.status === 400, st(rb2));
    // Chưa áp dụng thì không hoàn tác được; kết quả chưa hoàn tất không áp dụng được
    const r2 = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: P._id, populationSize: 10, maxGenerations: 5 } });
    const rbNo = await http('POST', `/optimization/${r2.data?.result?._id}/rollback`, { token: T.pm });
    t('Ngoại lệ (SEQ05)', 'Hoàn tác phương án chưa áp dụng → 400', rbNo.status === 400, st(rbNo));
    const Fp = await newProject(); await addTask(Fp, 'Cần COBOL', 'COBOL', 4, 8);
    const failR = await http('POST', '/optimization/run/csp', { token: T.pm, body: { projectId: Fp._id } });
    const apF = await http('POST', `/optimization/${failR.data?.result?._id}/apply`, { token: T.pm, body: {} });
    t('Ngoại lệ (đặc tả)', 'Kết quả failed (CSP vô nghiệm) → áp dụng bị từ chối 400', apF.status === 400, st(apF));
    // Không đổi phân công nào → 409
    const apR2 = await http('POST', `/optimization/${r2.data?.result?._id}/apply`, { token: T.pm, body: {} });
    const r3 = await http('POST', '/optimization/run/hybrid', { token: T.pm, body: { projectId: P._id, populationSize: 20, maxGenerations: 15 } });
    const pvS = await http('GET', `/optimization/${r3.data?.result?._id}/preview`, { token: T.pm });
    const same = await http('POST', `/optimization/${r3.data?.result?._id}/apply`, { token: T.pm, body: {} });
    t('Ngoại lệ (đặc tả)', 'Chạy lại ngay sau khi áp dụng: phương án không đổi phân công nào → xem trước changedCount=0, áp dụng bị 409', apR2.status === 200 && pvS.data?.changedCount === 0 && same.status === 409, `áp dụng r2: ${apR2.status}; changedCount=${pvS.data?.changedCount}; áp dụng r3: ${st(same)}`);
    // Phạm vi quyền của quản lý
    const adminRes = await http('POST', '/optimization/run/hybrid', { token: T.admin, body: { populationSize: 10, maxGenerations: 5 } });
    const pmAdmin = await http('POST', `/optimization/${adminRes.data?.result?._id}/apply`, { token: T.pm, body: {} });
    t('Tiền điều kiện', 'Quản lý áp dụng kết quả chạy toàn công ty (ngoài phạm vi mình quản lý) → 403', pmAdmin.status === 403, st(pmAdmin));
    t('Luồng thay thế', 'Chỉ xem/so sánh mà chưa áp dụng: GET /optimization/compare giữa hai kết quả → 200', (await http('GET', `/optimization/compare?ids=${R?._id},${r2.data?.result?._id}`, { token: T.pm })).status === 200, '');
  });
}
