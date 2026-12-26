/**
 * Sinh sơ đồ use case tổng thể (SVG và draw.io): use case «Đăng nhập» ở giữa, các use case xếp hai cột trái/phải, tác nhân
 * đứng ngoài khung hai bên. Mỗi use case cần đăng nhập có một mũi tên «include» riêng tới Đăng nhập (ngang từ elip → làn
 * dọc riêng → mép elip Đăng nhập). Use case «extend» không vẽ include vì đã thừa hưởng từ use case gốc.
 * Khổ hình 155 × 221,4 mm (10 đơn vị = 1 mm) để in trọn một trang A4, chữ trong elip khoảng 7 pt.
 *
 *   node gen-usecase.js     # ghi usecase-tong-quat.svg và usecase-tong-quat.drawio cạnh file này
 */
const fs = require('fs');
const path = require('path');

const PT = 3.528;                                // 1 pt = 3,528 đơn vị
const W = 1550, H = 2214;
const FS = 7.1 * PT, FS_MIN = 6.4 * PT, LH = 1.0; // cỡ chữ use case; nhãn dài được thu nhỏ tới FS_MIN
const RX = 171, RY1 = 19.5, RY2 = 29;          // elip một dòng và hai dòng chữ
const HUB_RX = 150, HUB_RY = 42, LANE_HALF = 116;
const LX = 118, X0 = 16;                         // cột tác nhân trái; đường vòng kế thừa bên trái
const XL = 404, HX = 775, XR = 1146;             // cột use case trái, Đăng nhập, cột use case phải
const RXA = 1462, R1X = 1537;                    // cột tác nhân phải; đường vòng kế thừa bên phải
const BOX = { x: 216, y: 50, w: 1148, h: 2096 };
const Y0 = 128, Y1 = 2108;                       // tâm hàng đầu và hàng cuối
const HY = 1474, SIDE = 64;                      // tâm Đăng nhập; độ lệch của UC-03, 05 (trên) và UC-01, 04 (dưới)
const EXT_GAP = 40;                              // khoảng thêm giữa use case gốc và use case «extend» ngay dưới nó
const TITLE = 'HỆ THỐNG QUẢN LÝ CÔNG VIỆC ĐA DỰ ÁN VÀ TỐI ƯU HÓA PHÂN BỔ NHÂN SỰ';

// Bề rộng ký tự Arial (phần nghìn em), dùng để tự chọn một hay hai dòng chữ cho mỗi elip
const GLYPH = { 222: "iỉịlj", 278: "IÍÌỈĨỊíìĩtf /,", 333: "r()-", 500: "Jcksvxyýỳỷỹỵz", 556: "Laáàảãạăắằẳẵặâấầẩẫậbdđeéèẻẽẹêếềểễệghnoóòỏõọôốồổỗộpquúùủũụ«»0123456789", 611: "TFZ", 656: "ơớờởỡợ", 667: "AÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬBEÉÈẺẼẸÊẾỀỂỄỆKPSVXYÝỲỶỸỴ", 669: "ưứừửữự", 722: "CDĐHNRUÚÙỦŨỤw", 778: "GOÓÒỎÕỌÔỐỒỔỖỘQ", 833: "Mm", 854: "ƯỨỪỬỮỰ", 857: "ƠỚỜỞỠỢ", 944: "W" };
const CW = {}; for (const [w, s] of Object.entries(GLYPH)) for (const c of s) CW[c] = +w / 1000;
const tw = (s) => [...s].reduce((a, c) => a + (CW[c] || 0.556), 0);

// ---- Dữ liệu use case: khóa là SỐ use case (UC-01…UC-75 trong Bảng 3.2), mỗi chức năng một use case ----
const LABEL = {
  1: 'Đăng ký công ty\n(tạo Chủ sở hữu)', 2: 'Đăng nhập', 3: 'Xác minh mã\nxác thực hai lớp', 4: 'Xác thực OTP email\n(đăng ký, đăng nhập)',
  5: 'Đăng nhập bằng liên kết\ntrong email', 6: 'Cập nhật trạng thái\ncông việc được giao', 7: 'Bình luận\ncông việc', 8: 'Xem lịch\ncông việc',
  9: 'Đăng ký lịch nghỉ\ncá nhân', 10: 'Tự đánh giá năng lực\nkèm minh chứng', 11: 'Xem thông báo', 12: 'Xem dashboard', 13: 'Xuất báo cáo',
  14: 'Cập nhật hồ sơ\ncá nhân', 15: 'Xem báo cáo kết quả\ntheo người', 16: 'Xem nhật ký hoạt động\ncủa bản thân',
  17: 'Đánh giá kết quả công việc\n(người được chỉ định)', 18: 'Quản lý dự án', 19: 'Lưu trữ dự án', 20: 'Quản lý trường dữ liệu\ntùy chỉnh của dự án',
  21: 'Quản lý công việc', 22: 'Nhập công việc\ntừ Excel', 23: 'Quản lý công việc lặp', 24: 'Điều chỉnh lịch\ntrên biểu đồ Gantt',
  25: 'Bàn giao hàng loạt\ncông việc', 26: 'Quản lý nhân sự', 27: 'Nhập nhân sự\ntừ tệp CSV', 28: 'Duyệt hoặc trả lại\nđánh giá năng lực',
  29: 'Theo dõi tải\nnhân sự', 30: 'Tạo tài khoản\nkhách mời', 31: 'Sửa phòng ban', 32: 'Chạy tối ưu hóa\nphân bổ', 33: 'So sánh các\nphương án',
  34: 'Chạy benchmark\nso sánh thuật toán', 35: 'Áp dụng phương án\n(có xem trước)', 36: 'Hoàn tác phương án', 37: 'Quản lý người dùng',
  38: 'Đặt lại mật khẩu\ncho người dùng', 39: 'Tạo phòng ban', 40: 'Xóa nhân sự', 41: 'Xem nhật ký hoạt động\ncông ty', 42: 'Cấu hình công ty',
  43: 'Xem trạng thái\njob định kỳ', 44: 'Phong quản trị viên', 45: 'Đổi email\ntài khoản', 46: 'Tắt xác thực hai lớp\ncủa người khác',
  47: 'Sinh công việc lặp\ntự động', 48: 'Chụp tải hằng ngày\ncủa nhân sự', 49: 'Gửi bản tin tổng hợp\nđầu ngày',
  50: 'Báo cáo kết quả\ncông việc được giao', 51: 'Đính kèm tệp\nvào công việc', 52: 'Quản lý checklist\ncông việc', 53: 'Theo dõi công việc',
  54: 'Xem biểu đồ Gantt', 55: 'Xem đường găng', 56: 'Đánh dấu thông báo\nđã đọc', 57: 'Xem báo cáo', 58: 'Đổi mật khẩu',
  59: 'Quản lý phiên\nđăng nhập', 60: 'Quản lý xác thực\nhai lớp', 61: 'Cấu hình email\nnhận tin', 62: 'Quản lý thành viên\ndự án',
  63: 'Phân quyền dự án', 64: 'Nhân bản dự án', 65: 'Tạo dự án từ mẫu', 66: 'Quản lý nhóm\ncông việc', 67: 'Quản lý phụ thuộc\ncông việc',
  68: 'Bàn giao hàng loạt\ndự án', 69: 'Quản lý ma trận\nkỹ năng', 70: 'Theo dõi năng suất\nnhân sự', 71: 'Phân quyền\nngười dùng',
  72: 'Xóa phòng ban', 73: 'Đăng xuất', 74: 'Xóa nhật ký hoạt động\ncông ty', 75: 'Cấp quyền đặc biệt',
};
const PAD = 8;                                   // khoảng hở giữa chữ và mép elip
/** Cỡ chữ lớn nhất để các dòng nằm gọn trong elip (rx, ry), tính theo góc ngoài của từng dòng. */
const fit = (rows, rx, ry) => {
  let fs = FS;
  for (; fs > 10; fs -= 0.1) {
    const half = rows.length === 1 ? 0.36 * fs : 0.5 * LH * fs + 0.36 * fs;
    if (half < ry && rows.every((r) => (tw(r) * fs) / 2 + PAD <= rx * Math.sqrt(1 - (half / ry) ** 2))) break;
  }
  return fs;
};
const SHAPE = {};
for (const [n, t] of Object.entries(LABEL)) {
  if (n === '2') { SHAPE[n] = { rows: [t], fs: 10.5 * PT, rx: HUB_RX, ry: HUB_RY }; continue; }
  const one = t.replace('\n', ' '), f1 = fit([one], RX, RY1), two = t.split('\n');
  SHAPE[n] = two.length === 1 || f1 >= FS_MIN ? { rows: [one], fs: f1, rx: RX, ry: RY1 } : { rows: two, fs: fit(two, RX, RY2), rx: RX, ry: RY2 };
  if (SHAPE[n].fs < FS_MIN) { SHAPE[n].ry = RY2 + 3; SHAPE[n].fs = fit(two, RX, RY2 + 3); }
}

// UC-17, 06, 61 đặt cuối cột và UC-37, 38 đặt đầu cột dưới để nằm cạnh tác nhân Dịch vụ email bên trái
const MEMBER = [50, 7, 51, 52, 53, 8, 54, 55, 9, 10, 11, 56, 12, 57, 13, 15, 16, 14, 58, 59, 60, 73, 17, 6, 61];
const JOBS = [47, 48, 49];
const PM_ABOVE = [18, 19, 64, 65, 62, 63, 20, 21, 22, 66, 67, 23, 24, 25, 68, 26, 69, 27, 28, 29, 70];
const PM_BELOW = [31, 32, 33, 34, 35, 36];
const ADMIN = [37, 38, 71, 30, 39, 72, 40, 41, 74, 42, 43];
const OWNER = [44, 75, 45, 46];
const PM = [...PM_ABOVE, ...PM_BELOW];
const BELOW_BASE = [13, 19, 22, 33];             // use case «extend» đặt ngay dưới use case gốc
const UC = {};
/** Xếp một cột vừa khít từ tâm y0 tới tâm y1: khoảng hở giữa các elip được chia đều. */
const stack = (list, x, y0, y1, groupAt = null, groupGap = 0) => {
  const base = list.slice(1).map((n, i) => SHAPE[list[i]].ry + SHAPE[n].ry + (BELOW_BASE.includes(n) ? EXT_GAP : 0) + (n === groupAt ? groupGap : 0));
  const gap = (y1 - y0 - base.reduce((a, b) => a + b, 0)) / base.length;
  if (gap < 1.5) throw Error('cột quá chật: hở ' + gap.toFixed(1));
  let y = y0; UC[list[0]] = [x, y];
  list.slice(1).forEach((n, i) => { y += base[i] + gap; UC[n] = [x, y]; });
  return gap;
};
const YA = HY - SIDE - 56, YB = HY + SIDE + 60;
const gaps = [stack(MEMBER, XL, Y0, YA), stack([...JOBS, ...PM_ABOVE], XR, Y0, YA), stack(ADMIN, XL, YB, Y1), stack([...PM_BELOW, ...OWNER], XR, YB, Y1, 44, 16)];
UC[2] = [HX, HY]; UC[3] = [XL, HY - SIDE]; UC[1] = [XL, HY + SIDE]; UC[5] = [XR, HY - SIDE]; UC[4] = [XR, HY + SIDE];

const mid = (ids) => (UC[ids[0]][1] + UC[ids[ids.length - 1]][1]) / 2;
const ACTORS = {
  member: [LX, mid(MEMBER), '«primary»\nThành viên'], guest: [LX, HY, '«primary»\nNgười chưa\nđăng nhập'],
  admin: [LX, mid(ADMIN), '«primary»\nQuản trị viên'], owner: [RXA - 10, mid(OWNER) - 40, '«primary»\nChủ sở hữu'],
  sched: [RXA - 12, UC[48][1] + 14, '«secondary»\nBộ lập lịch\n(job định kỳ)'], mail: [RXA + 8, UC[68][1] - 60, '«secondary»\nDịch vụ\nemail'],
  // cùng tác nhân Dịch vụ email, vẽ lặp ở bên trái để đường nối không cắt ngang khung
  mail2: [LX - 18, HY - 275, '«secondary»\nDịch vụ\nemail'],
  pm: [RXA, HY + 40, '«primary»\nQuản lý\ndự án'],
};
const ASSOC = [
  ...MEMBER.map((u) => ['member', u]), ...PM.map((u) => ['pm', u]), ...ADMIN.map((u) => ['admin', u]), ...OWNER.map((u) => ['owner', u]),
  ['guest', 1], ['guest', 2], ...JOBS.map((u) => ['sched', u]), ...[49, 21, 24, 25, 26, 27, 4, 35].map((u) => ['mail', u]), ...[61, 17, 6, 37, 38].map((u) => ['mail2', u]),
]; // Dịch vụ email: mọi use case có gửi thư (OTP, tài khoản mới, đặt lại mật khẩu, thư thử, thông báo công việc, bản tin)
const EXT_ALL = [13, 19, 64, 65, 22, 33];
const NEED_LOGIN = [...MEMBER, ...PM, ...ADMIN, ...OWNER].filter((u) => !EXT_ALL.includes(u));
const EXTEND = [[3, 2], [4, 2], [5, 2], [4, 1], [13, 57], [19, 18], [22, 21], [33, 32]]; // [mở rộng, gốc], đường thẳng
const EXTEND_SIDE = [[64, 18, 22, 7], [65, 18, 44, 0]].map(([e, b, o], i) => [e, b, o, i ? 6 : 12]); // [mở rộng, gốc, độ lệch làn, lệch điểm vào]: vòng bên trái cột

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = (n) => (+n).toFixed(1);
const sh = (n) => SHAPE[n];
const edgePt = (n, tx, ty) => {
  const [cx, cy] = UC[n], dx = tx - cx, dy = ty - cy, t = 1 / Math.sqrt((dx / sh(n).rx) ** 2 + (dy / sh(n).ry) ** 2);
  return { x: cx + dx * t, y: cy + dy * t };
};
const warnings = [], lines = [], labels = [];
const hitUc = (p, skip) => Object.keys(UC).find((n) => !skip.includes(+n) && ((p.x - UC[n][0]) / (sh(n).rx + 1)) ** 2 + ((p.y - UC[n][1]) / (sh(n).ry + 1)) ** 2 < 1);
const check = (name, a, b, skip) => { for (let i = 1; i < 200; i++) { const h = hitUc({ x: a.x + ((b.x - a.x) * i) / 200, y: a.y + ((b.y - a.y) * i) / 200 }, skip); if (h) { warnings.push(name + ' cắt UC-' + h); return; } } };

// --- 1. Tác nhân – use case: đường thẳng tới đỉnh trái/phải của elip
for (const [a, u] of ASSOC) {
  const A = { x: ACTORS[a][0], y: ACTORS[a][1] - 8 }, e = { x: UC[u][0] + (A.x < UC[u][0] ? -1 : 1) * sh(u).rx, y: UC[u][1] };
  check(a + ' → UC-' + u, A, e, [u]);
  lines.push(`<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(e.x)}" y2="${f(e.y)}" class="assoc"/>`);
}
// --- 2. «include» Đăng nhập: mỗi use case một làn riêng
const inc = NEED_LOGIN.map((u) => ({ u, y: UC[u][1], left: UC[u][0] < HX, above: UC[u][1] < HY }));
for (const left of [true, false]) for (const above of [true, false]) {
  const g = inc.filter((l) => l.left === left && l.above === above).sort((p, q) => (above ? q.y - p.y : p.y - q.y));
  const step = (LANE_HALF - 4) / Math.max(1, g.length - 1), s = left ? 1 : -1;
  g.forEach((l, i) => {
    l.lx = HX - s * (LANE_HALF - i * step);
    l.edgeX = UC[l.u][0] + s * RX;
    l.hubEdge = HY + (above ? -1 : 1) * HUB_RY * Math.sqrt(1 - ((l.lx - HX) / HUB_RX) ** 2);
    lines.push(`<polyline points="${f(l.edgeX)},${f(l.y)} ${f(l.lx)},${f(l.y)} ${f(l.lx)},${f(l.hubEdge)}" class="inc" marker-end="url(#small)"/>`);
    labels.push(`<text x="${f(l.edgeX + s * 43)}" y="${f(l.y - 4)}" class="rlabel" text-anchor="middle">«include»</text>`);
  });
}
// --- 3. «extend»
// vị trí nhãn quanh Đăng nhập, đặt cạnh đầu đường nối phía use case mở rộng
const EXT_LABEL = { '3-2': [XL + RX + 44, HY - SIDE - 7], '5-2': [XR - RX - 44, HY - SIDE - 7], '4-2': [XR - RX - 14, HY + 20], '4-1': [XR - RX - 42, HY + SIDE + 20] };
const straight = (e, b) => (e === 4 && b === 1
  ? [{ x: UC[4][0] - RX, y: UC[4][1] }, { x: UC[1][0] + RX, y: UC[1][1] }]
  : b === 2 ? (() => { const s = { x: UC[e][0] + (UC[e][0] < HX ? 1 : -1) * RX, y: UC[e][1] }; if (e === 4) { s.x = UC[4][0] - RX * 0.93; s.y -= sh(4).ry * 0.367; } return [s, edgePt(2, s.x, s.y)]; })()
    : [edgePt(e, ...UC[b]), edgePt(b, ...UC[e])]);
for (const [e, b] of EXTEND) {
  const [p, q] = straight(e, b), v = Math.abs(p.x - q.x) < 5, [tx, ty] = EXT_LABEL[e + '-' + b] || [(p.x + q.x) / 2 + 12, (p.y + q.y) / 2 + 6];
  check('«extend» UC-' + e, p, q, [e, b]);
  lines.push(`<line x1="${f(p.x)}" y1="${f(p.y)}" x2="${f(q.x)}" y2="${f(q.y)}" class="rel" marker-end="url(#open)"/>`);
  labels.push(`<text x="${f(tx)}" y="${f(ty)}" class="rlabel" text-anchor="${v ? 'start' : 'middle'}">«extend»</text>`);
}
const sidePts = (e, b, off, dy) => ({ sx: UC[e][0] - RX, sy: UC[e][1], lx: UC[e][0] - RX - off, ex: UC[b][0] - RX * Math.sqrt(1 - (dy / sh(b).ry) ** 2), ey: UC[b][1] + dy });
for (const [e, b, off, dy] of EXTEND_SIDE) {
  const p = sidePts(e, b, off, dy);
  lines.push(`<polyline points="${f(p.sx)},${f(p.sy)} ${f(p.lx)},${f(p.sy)} ${f(p.lx)},${f(p.ey)} ${f(p.ex)},${f(p.ey)}" class="rel" fill="none" marker-end="url(#open)"/>`);
  labels.push(`<text x="${f(UC[b][0] - RX - 52)}" y="${f(p.sy + 6)}" class="rlabel" text-anchor="end">«extend»</text>`);
}
// --- 4. Kế thừa tác nhân
const bottom = (a) => ACTORS[a][1] + 78 + (ACTORS[a][2].split('\n').length - 1) * 27 + 8;
const tri = (x, y, down) => `<polygon points="${f(x)},${f(y)} ${f(x - 12)},${f(y + (down ? -20 : 20))} ${f(x + 12)},${f(y + (down ? -20 : 20))}" class="tri"/>`;
const A = ACTORS, T1 = 14, T2 = 32, B1 = H - 14, B2 = H - 38;
const GEN = [
  // Quản lý dự án → Thành viên: vòng phía trên khung
  { from: 'pm', to: 'member', pts: [[A.pm[0] + 28, A.pm[1] - 18], [R1X, A.pm[1] - 18], [R1X, T1], [LX, T1], [LX, A.member[1] - 90]], tip: [LX, A.member[1] - 70, true] },
  // Quản trị viên → Quản lý dự án: vòng phía dưới khung, lên mép phải
  { from: 'admin', to: 'pm', pts: [[LX - 28, A.admin[1] - 18], [X0, A.admin[1] - 18], [X0, B1], [R1X, B1], [R1X, bottom('pm') + 40], [A.pm[0], bottom('pm') + 40], [A.pm[0], bottom('pm') + 20]], tip: [A.pm[0], bottom('pm'), false] },
  // Chủ sở hữu → Quản trị viên: vòng phía dưới khung
  { from: 'owner', to: 'admin', pts: [[A.owner[0], bottom('owner')], [A.owner[0], B2], [LX, B2], [LX, bottom('admin') + 20]], tip: [LX, bottom('admin'), false] },
];
const genLines = GEN.map((g) => `<polyline points="${g.pts.map((p) => p.map(f).join(',')).join(' ')}" class="gen" fill="none"/>${tri(...g.tip)}`);
// --- 4b. Thành viên – UC-21, UC-22: thành viên dự án cũng tạo việc và nhập Excel khi dự án bật allowMembersCreateTasks (mặc định bật)
const MEMBER_EXTRA = [21, 22], XT = 42, XV = XR + RX + 32;
const extraPts = (u) => [[LX - 28, A.member[1] - 18], [XT, A.member[1] - 18], [XT, T2], [XV, T2], [XV, UC[u][1]], [UC[u][0] + RX, UC[u][1]]];
for (const u of MEMBER_EXTRA) lines.push(`<polyline points="${extraPts(u).map((p) => p.map(f).join(',')).join(' ')}" class="assoc" fill="none"/>`);

// --- 5. Elip và tác nhân
const ellipses = Object.keys(UC).map((n) => {
  const [cx, cy] = UC[n], { rows, fs: s, rx, ry } = sh(n), hub = n === '2' ? ' hub' : '', y0 = cy - ((rows.length - 1) * LH * s) / 2 + 0.34 * s;
  return `<g><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${ry}" class="uc${hub}"/><text class="uct${hub}" style="font-size:${f(s)}px" text-anchor="middle">${rows.map((r, i) => `<tspan x="${f(cx)}" y="${f(y0 + i * LH * s)}">${esc(r)}</tspan>`).join('')}</text></g>`;
}).join('\n');
const actorSvg = Object.values(ACTORS).map(([x, y, label]) => {
  const lab = label.split('\n').map((r, i) => `<text x="${f(x)}" y="${f(y + 80 + i * 27)}" class="${r.startsWith('«') ? 'al st' : 'al'}" text-anchor="middle">${esc(r)}</text>`).join('');
  return `<g class="actor" transform="translate(${f(x)},${f(y)})"><circle cx="0" cy="-48" r="14"/><path d="M0 -34V18M-28 -18H28M0 18L-23 56M0 18L23 56"/></g>${lab}`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial, 'Segoe UI', sans-serif">
<defs>
<marker id="open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#222" stroke-width="1.3"/></marker>
<marker id="small" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#222" stroke-width="1.5"/></marker>
</defs>
<style>
.assoc{stroke:#333;stroke-width:1.3}
.gen{stroke:#333;stroke-width:1.7}
.tri{fill:#fff;stroke:#333;stroke-width:1.7}
.rel{stroke:#222;stroke-width:1.5;stroke-dasharray:7 5}
.inc{stroke:#222;stroke-width:1.05;stroke-dasharray:5 3.5;fill:none}
.rlabel{font-size:18.5px;fill:#222;font-style:italic;paint-order:stroke;stroke:#c9e3fb;stroke-width:4px}
.uc{fill:#eef6ff;stroke:#333;stroke-width:1.4}
.uc.hub{fill:#fff7d6;stroke:#222;stroke-width:2}
.uct{fill:#111}
.uct.hub{font-weight:700}
.actor circle,.actor path{stroke:#2b5fa5;stroke-width:2.2;fill:none}
.actor circle{fill:#fff}
.al{font-size:26px;fill:#111;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:7px;stroke-linejoin:round}
.al.st{font-weight:400;font-style:italic;font-size:20px}
.title{font-size:28px;font-weight:700;fill:#111}
</style>
<rect width="${W}" height="${H}" fill="#fff"/>
<rect x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}" fill="#c9e3fb" stroke="#2b5fa5" stroke-width="2.4"/>
<text x="${BOX.x + BOX.w / 2}" y="${BOX.y + 36}" class="title" text-anchor="middle">${esc(TITLE)}</text>
${lines.join('\n')}
${labels.join('\n')}
${ellipses}
${genLines.join('\n')}
${actorSvg}
</svg>
`;
fs.writeFileSync(path.join(__dirname, 'usecase-tong-quat.svg'), svg, 'utf8');

// ================= Xuất draw.io (mxGraph) =================
{
  const x = (t) => esc(String(t)).replace(/"/g, '&quot;'), lab = (rows) => rows.map((r) => x(x(r))).join('&lt;br&gt;'), r1 = (n) => Math.round(n * 1000) / 1000;
  let id = 2; const box = [], edges = [], ucs = [], acts = [];
  const vertex = (to, key, value, style, gx, gy, w, h) => to.push(`<mxCell id="${key}" value="${value}" style="${style}" vertex="1" parent="1"><mxGeometry x="${f(gx)}" y="${f(gy)}" width="${f(w)}" height="${f(h)}" as="geometry"/></mxCell>`);
  vertex(box, 'box', x(TITLE), 'rounded=0;whiteSpace=wrap;html=1;fillColor=#c9e3fb;strokeColor=#2b5fa5;strokeWidth=2;verticalAlign=top;spacingTop=6;fontStyle=1;fontSize=28;align=center;', BOX.x, BOX.y, BOX.w, BOX.h);
  for (const n of Object.keys(UC)) { const s = sh(n), hub = n === '2'; vertex(ucs, 'uc_' + n, lab(s.rows), `ellipse;html=1;fillColor=${hub ? '#fff7d6' : '#eef6ff'};strokeColor=#333333;fontSize=${f(s.fs)};${hub ? 'fontStyle=1;' : ''}`, UC[n][0] - s.rx, UC[n][1] - s.ry, 2 * s.rx, 2 * s.ry); }
  for (const [k, [ax, ay, l]] of Object.entries(ACTORS)) vertex(acts, 'act_' + k, lab(l.split('\n')), 'shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;strokeColor=#2b5fa5;strokeWidth=2;fillColor=#ffffff;fontSize=24;fontStyle=1;labelBackgroundColor=#ffffff;', ax - 28, ay - 62, 56, 118);
  const edge = (src, tgt, style, value = '', pts = []) => edges.push(`<mxCell id="e${id++}" value="${x(value)}" style="edgeStyle=none;html=1;strokeColor=#333333;${style}" edge="1" parent="1" source="${src}" target="${tgt}"><mxGeometry relative="1" as="geometry">${pts.length ? `<Array as="points">${pts.map(([px, py]) => `<mxPoint x="${f(px)}" y="${f(py)}"/>`).join('')}</Array>` : ''}</mxGeometry></mxCell>`);
  const at = (n, px, py, k) => `${k}X=${r1((px - UC[n][0] + sh(n).rx) / (2 * sh(n).rx))};${k}Y=${r1((py - UC[n][1] + sh(n).ry) / (2 * sh(n).ry))};${k}Perimeter=0;`;
  const ACT = 'exitX=0.5;exitY=0.45;exitPerimeter=0;', DASH = 'dashed=1;endArrow=open;endFill=0;fontSize=18;fontStyle=2;labelBackgroundColor=#c9e3fb;';
  for (const [a, u] of ASSOC) edge('act_' + a, 'uc_' + u, 'endArrow=none;' + ACT + at(u, UC[u][0] + (ACTORS[a][0] < UC[u][0] ? -1 : 1) * sh(u).rx, UC[u][1], 'entry'));
  for (const u of MEMBER_EXTRA) edge('act_member', 'uc_' + u, 'endArrow=none;exitX=0;exitY=0.37;exitPerimeter=0;' + at(u, UC[u][0] + RX, UC[u][1], 'entry'), '', extraPts(u).slice(1, -1));
  for (const l of inc) {
    edge('uc_' + l.u, 'uc_2', DASH + 'endSize=6;' + at(l.u, l.edgeX, l.y, 'exit') + at(2, l.lx, l.hubEdge, 'entry'), '', [[l.lx, l.y]]);
    ucs.push(`<mxCell id="t${l.u}" value="«include»" style="text;html=1;align=center;verticalAlign=middle;fontSize=18;fontStyle=2;" vertex="1" parent="1"><mxGeometry x="${f(l.edgeX + (l.left ? 43 : -43) - 40)}" y="${f(l.y - 22)}" width="80" height="22" as="geometry"/></mxCell>`);
  }
  for (const [e, b] of EXTEND) { const [p, q] = straight(e, b); edge('uc_' + e, 'uc_' + b, DASH + at(e, p.x, p.y, 'exit') + at(b, q.x, q.y, 'entry'), '«extend»'); }
  for (const [e, b, off, dy] of EXTEND_SIDE) { const p = sidePts(e, b, off, dy); edge('uc_' + e, 'uc_' + b, DASH + at(e, p.sx, p.sy, 'exit') + at(b, p.ex, p.ey, 'entry'), '«extend»', [[p.lx, p.sy], [p.lx, p.ey]]); }
  for (const g of GEN) edge('act_' + g.from, 'act_' + g.to, 'endArrow=block;endFill=0;endSize=16;strokeWidth=1.6;', '', g.pts.slice(1, -1));
  fs.writeFileSync(path.join(__dirname, 'usecase-tong-quat.drawio'), `<mxfile host="app.diagrams.net"><diagram name="Use case tổng thể" id="uc-tong-quat"><mxGraphModel dx="${W}" dy="${H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${W}" pageHeight="${H}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${[...box, ...edges, ...ucs, ...acts].join('')}</root></mxGraphModel></diagram></mxfile>`, 'utf8');
}
const ids = Object.keys(UC);
for (const a of ids) for (const b of ids) if (+a < +b && UC[a][0] === UC[b][0] && Math.abs(UC[a][1] - UC[b][1]) < sh(a).ry + sh(b).ry) warnings.push('UC-' + a + ' chồng UC-' + b);
const small = ids.filter((n) => sh(n).fs < FS - 0.2).map((n) => `UC-${n} ${(sh(n).fs / PT).toFixed(1)}pt`);
console.log('use case:', ids.length, '| include:', inc.length, '| extend:', EXTEND.length + EXTEND_SIDE.length, '| khoảng hở:', gaps.map((g) => g.toFixed(1)).join(' '), '| hai dòng:', ids.filter((n) => sh(n).rows.length > 1).length);
console.log('nhỏ hơn ' + (FS / PT).toFixed(1) + 'pt:', small.join(', ') || 'không');
console.log(warnings.length ? 'CẢNH BÁO:\n  ' + warnings.join('\n  ') : 'Không có elip chồng nhau, không có đường nối xuyên qua use case khác.');
