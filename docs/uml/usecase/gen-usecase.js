/**
 * Sinh sơ đồ use case tổng quát (SVG) theo bố cục mẫu: use case «Đăng nhập» ở giữa, các use case xếp thành hai cột
 * trái/phải, tác nhân đứng ngoài khung hai bên. Mỗi use case cần đăng nhập có MỘT mũi tên «include» nét đứt riêng tới
 * Đăng nhập (ngang từ elip → làn dọc riêng → đỉnh/đáy elip Đăng nhập), kèm nhãn «include».
 * Use case mở rộng («extend») không vẽ include vì đã thừa hưởng từ use case gốc.
 *
 *   node gen-usecase.js     # ghi usecase-tong-quat.svg cạnh file này
 */
const fs = require('fs');
const path = require('path');

const RX = 100, RY = 20;
const HUB_RX = 170, HUB_RY = 31;
const LANE_HALF = 150;                           // nửa bề rộng dải làn include quanh Đăng nhập
const PITCH = 44, EXT_PITCH = 62;                // khoảng cách dòng use case; dòng có «extend» cách xa hơn
const LX = 110, X0 = 22;                         // cột tác nhân bên trái; đường vòng kế thừa
const XL = LX + 150 + RX;                        // cột use case trái
const HX = XL + RX + 70 + HUB_RX;                // tâm Đăng nhập (chừa chỗ cho mũi tên «extend» của UC-03)
const XR = HX + HUB_RX + 70 + RX;                // cột use case phải (chừa chỗ cho mũi tên «extend» của UC-04, UC-05)
const RXA = XR + RX + 150;                       // cột tác nhân bên phải
const R1X = RXA + 95;                            // đường vòng kế thừa Quản lý dự án → Thành viên
const Y0 = 100;
const TITLE = 'HỆ THỐNG QUẢN LÝ CÔNG VIỆC ĐA DỰ ÁN VÀ TỐI ƯU HÓA PHÂN BỔ NHÂN SỰ';

// ---- Dữ liệu use case: khóa là SỐ use case (UC-01…UC-76 trong Bảng 3-4), mỗi chức năng một use case ----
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
  72: 'Xóa phòng ban', 73: 'Tính lại tải\ntoàn hệ thống', 74: 'Xóa nhật ký hoạt động\ncông ty', 75: 'Cấp quyền đặc biệt', 76: 'Đăng xuất',
};
// [số use case, ext?]. ext = use case «extend» đặt ngay dưới use case gốc, cách xa hơn để chứa mũi tên.
const L = (list, ext = []) => list.map((n) => [String(n), LABEL[n], ext.includes(n)]);
const MEMBER = L([6, 50, 7, 51, 52, 53, 8, 54, 55, 9, 10, 11, 56, 12, 57, 13, 14, 58, 59, 60, 61, 15, 16, 17, 76], [13]);
const PM_ABOVE = L([18, 19, 64, 65, 62, 63, 20, 21, 22, 66, 67, 23, 24, 25, 68, 26, 69, 27, 28, 29, 70, 30], [19, 22]);
const PM_BELOW = L([31, 32, 33, 34, 35, 36], [33]);
const PM = [...PM_ABOVE, ...PM_BELOW];
const ADMIN = L([37, 71, 38, 39, 72, 40, 73, 41, 74, 42, 43]);
const OWNER = L([44, 75, 45, 46]);
const JOBS = L([47, 48, 49]);
const UC = {};
const stack = (list, x, y) => { let c = y; list.forEach(([id, label, ext], i) => { if (i > 0) c += ext ? EXT_PITCH : PITCH; UC[id] = [x, c, label]; }); return c; };
// vùng phía trên Đăng nhập: cột trái = Thành viên; cột phải = tác vụ tự động rồi nửa đầu của Quản lý dự án
const leftAboveEnd = stack(MEMBER, XL, Y0);
const jobsEnd = stack(JOBS, XR, Y0);
const rightAboveEnd = stack(PM_ABOVE, XR, jobsEnd + PITCH);
const HY = Math.max(leftAboveEnd, rightAboveEnd) + 105;
// vùng phía dưới: cột trái = Quản trị viên, Chủ sở hữu; cột phải = nửa sau của Quản lý dự án
const adminEnd = stack(ADMIN, XL, HY + 110);
const ownerEnd = stack(OWNER, XL, adminEnd + PITCH + 24);
const rightBelowEnd = stack(PM_BELOW, XR, HY + 110);
const LAST = Math.max(ownerEnd, rightBelowEnd);
const BOX = { x: XL - RX - 25, y: 40, w: (XR + RX + 56) - (XL - RX - 25), h: LAST + RY + 45 - 40 };
const W = R1X + 40, H = BOX.y + BOX.h + 60;
UC['2'] = [HX, HY, LABEL[2]];
UC['3'] = [XL, HY - 42, LABEL[3]];
UC['1'] = [XL, HY + 42, LABEL[1]];
UC['5'] = [XR, HY - 38, LABEL[5]];
UC['4'] = [XR, HY + 38, LABEL[4]];

const mid = (ids) => (Math.min(...ids.map((i) => UC[i][1])) + Math.max(...ids.map((i) => UC[i][1]))) / 2;
const ACTORS = {
  member: [LX, mid(MEMBER.map((m) => m[0])), '«primary»\nThành viên'],
  guest: [LX, HY, '«primary»\nNgười chưa\nđăng nhập'],
  admin: [LX, mid(ADMIN.map((m) => m[0])), '«primary»\nQuản trị viên'],
  owner: [LX, mid(OWNER.map((m) => m[0])), '«primary»\nChủ sở hữu'],
  sched: [RXA, mid(JOBS.map((m) => m[0])), '«secondary»\nBộ lập lịch\n(job định kỳ)'],
  mail: [RXA, HY - 300, '«secondary»\nDịch vụ email'],
  pm: [RXA, HY + 40, '«primary»\nQuản lý dự án'],
};
const ASSOC = [
  ...MEMBER.map(([u]) => ['member', u]),
  ...PM.map(([u]) => ['pm', u]),
  ...ADMIN.map(([u]) => ['admin', u]),
  ...OWNER.map(([u]) => ['owner', u]),
  ['guest', '1'], ['guest', '2'],
  ['sched', '47'], ['sched', '48'], ['sched', '49'],
  ['mail', '49'], ['mail', '4'], ['mail', '5'],
];
// use case phải đăng nhập (mỗi cái một mũi tên include riêng); use case «extend» thừa hưởng từ use case gốc
const EXT_ALL = ['13', '19', '64', '65', '22', '33'];
const NEED_LOGIN = [...MEMBER, ...PM, ...ADMIN, ...OWNER].map((x) => x[0]).filter((u) => !EXT_ALL.includes(u));
const EXTEND = [['3', '2'], ['4', '2'], ['5', '2'], ['13', '57'], ['19', '18'], ['22', '21'], ['33', '32']]; // [mở rộng, gốc], vẽ thẳng giữa hai elip
const EXTEND_SIDE = [['64', '18', 12, -8], ['65', '18', 28, 8]];                                            // [mở rộng, gốc, độ lệch làn, lệch điểm vào]: đi vòng bên phải cột
const NOTE = []; // không vẽ ghi chú trong sơ đồ; phân quyền tối ưu hóa nêu ở ghi chú Bảng 3-4

const rx = (id) => (id === '2' ? HUB_RX : RX);
const ry = (id) => (id === '2' ? HUB_RY : RY);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const edgePt = (id, tx, ty) => {
  const [cx, cy] = UC[id], dx = tx - cx, dy = ty - cy;
  const t = 1 / Math.sqrt((dx * dx) / (rx(id) ** 2) + (dy * dy) / (ry(id) ** 2));
  return { x: cx + dx * t, y: cy + dy * t };
};
const f = (n) => (+n).toFixed(1);

const warnings = [];
const lines = [];
const inside = (p, self) => Object.keys(UC).find((id) => id !== self
  && ((p.x - UC[id][0]) / (rx(id) + 3)) ** 2 + ((p.y - UC[id][1]) / (ry(id) + 3)) ** 2 < 1);

// --- 1. Tác nhân – use case (đường thẳng tới mép elip)
for (const [a, u] of ASSOC) {
  const A = { x: ACTORS[a][0], y: ACTORS[a][1] - 6 };
  // đường kết thúc đúng ở đỉnh trái/phải của elip (cùng một x trong mỗi cột) nên không chạm elip lân cận
  const e = { x: UC[u][0] + (A.x < UC[u][0] ? -1 : 1) * rx(u), y: UC[u][1] };
  for (let i = 1; i < 120; i++) {
    const p = { x: A.x + ((e.x - A.x) * i) / 120, y: A.y + ((e.y - A.y) * i) / 120 };
    const hit = inside(p, u);
    if (hit) { warnings.push(`${a} → ${u} cắt ${hit}`); break; }
  }
  lines.push(`<line x1="${A.x}" y1="${f(A.y)}" x2="${f(e.x)}" y2="${f(e.y)}" class="assoc"/>`);
}

// --- 2. «include» Đăng nhập: mỗi use case một đường riêng
const inc = NEED_LOGIN.map((u) => ({ u, x: UC[u][0], y: UC[u][1], left: UC[u][0] < HX, above: UC[u][1] < HY }));
const groups = { 'L-above': [], 'L-below': [], 'R-above': [], 'R-below': [] };
for (const l of inc) groups[`${l.left ? 'L' : 'R'}-${l.above ? 'above' : 'below'}`].push(l);
for (const [key, g] of Object.entries(groups)) {
  if (!g.length) continue;
  const left = key[0] === 'L', above = key.endsWith('above');
  g.sort((p, q) => (above ? q.y - p.y : p.y - q.y)); // gần Đăng nhập nhất trước → làn ngoài cùng (không cắt nhau)
  const step = (LANE_HALF - 8) / Math.max(1, g.length - 1);
  g.forEach((l, i) => {
    l.lx = left ? HX - LANE_HALF + i * step : HX + LANE_HALF - i * step;
    l.left = left; l.above = above;
    const edgeX = left ? l.x + RX : l.x - RX;
    const hubEdge = HY + (above ? -1 : 1) * HUB_RY * Math.sqrt(1 - ((l.lx - HX) / HUB_RX) ** 2);
    l.hubEdge = hubEdge;
    lines.push(`<polyline points="${edgeX},${l.y} ${f(l.lx)},${l.y} ${f(l.lx)},${f(hubEdge + (above ? -1 : 1))}" class="inc" marker-end="url(#small)"/>`);
    const labelX = left ? (edgeX + (HX - LANE_HALF)) / 2 : (edgeX + (HX + LANE_HALF)) / 2;
    lines.push(`<text x="${f(labelX)}" y="${l.y - 4}" class="rlabel" text-anchor="middle">«include»</text>`);
  });
}

// --- 3. «extend»
for (const [ext, base] of EXTEND) {
  const [ex, ey] = UC[ext], [bx, by] = UC[base];
  const s = edgePt(ext, bx, by), e = edgePt(base, ex, ey);
  lines.push(`<line x1="${f(s.x)}" y1="${f(s.y)}" x2="${f(e.x)}" y2="${f(e.y)}" class="rel" marker-end="url(#open)"/>`);
  const vertical = Math.abs(ex - bx) < 5;
  lines.push(`<text x="${f((s.x + e.x) / 2 + (vertical ? 8 : 0))}" y="${f((s.y + e.y) / 2 + (vertical ? 4 : -6))}" class="rlabel" text-anchor="${vertical ? 'start' : 'middle'}">«extend»</text>`);
}

// «extend» đi vòng bên phải cột (use case gốc có nhiều use case mở rộng, mũi tên thẳng sẽ xuyên qua elip khác)
const sidePts = (ext, base, off, dy) => {
  const [ex, ey] = UC[ext], [bx, by] = UC[base];
  const xe = bx + RX * Math.sqrt(1 - (dy / RY) ** 2);
  return { sx: ex + RX, sy: ey, lx: ex + RX + off, ex: xe, ey: by + dy };
};
for (const [ext, base, off, dy] of EXTEND_SIDE) {
  const p = sidePts(ext, base, off, dy);
  lines.push(`<polyline points="${f(p.sx)},${f(p.sy)} ${f(p.lx)},${f(p.sy)} ${f(p.lx)},${f(p.ey)} ${f(p.ex + 1)},${f(p.ey)}" class="rel" fill="none" marker-end="url(#open)"/>`);
  const tx = p.lx + 13, ty = (p.sy + p.ey) / 2;
  lines.push(`<text transform="translate(${f(tx)},${f(ty)}) rotate(-90)" class="rlabel" text-anchor="middle">«extend»</text>`);
}

// --- 4. Kế thừa tác nhân
const labelBottom = (a) => ACTORS[a][1] + 68 + (ACTORS[a][2].split('\n').length - 1) * 17 + 6;
const tri = (x, y, pointDown) => `<polygon points="${x},${y} ${x - 9},${y + (pointDown ? -16 : 16)} ${x + 9},${y + (pointDown ? -16 : 16)}" class="tri"/>`;
const genLines = [];
{ // Chủ sở hữu → Quản trị viên: cùng cột trái, thẳng đứng
  const x = ACTORS.owner[0], yc = ACTORS.owner[1] - 52, yp = labelBottom('admin') + 4;
  genLines.push(`<line x1="${x}" y1="${yc}" x2="${x}" y2="${yp + 16}" class="gen"/>${tri(x, yp, false)}`);
}
{ // Quản lý dự án → Thành viên: hai tác nhân ở hai phía, đi vòng phía trên khung
  const P = ACTORS.pm, M = ACTORS.member, yt = 16, yp = M[1] - 55;
  genLines.push(`<polyline points="${P[0] + 22},${P[1] - 14} ${R1X},${P[1] - 14} ${R1X},${yt} ${M[0]},${yt} ${M[0]},${yp - 16}" class="gen" fill="none"/>${tri(M[0], yp, true)}`);
}
{ // Quản trị viên → Quản lý dự án: đi vòng phía dưới khung
  const A = ACTORS.admin, P = ACTORS.pm, yb = H - 24, yp = labelBottom('pm') + 4;
  genLines.push(`<polyline points="${A[0] - 22},${A[1] - 14} ${X0},${A[1] - 14} ${X0},${yb} ${P[0]},${yb} ${P[0]},${yp + 16}" class="gen" fill="none"/>${tri(P[0], yp, false)}`);
}

// --- 4b. Thành viên – UC-21 (P3) và UC-22 (P4): theo mã, thành viên dự án cũng tạo việc và nhập Excel được khi dự án bật
// allowMembersCreateTasks (mặc định bật). Hai tác nhân ở hai phía nên đường đi vòng phía trên khung, xuống làn sát mép phải cột use case.
const MEMBER_EXTRA = ['21', '22'];
const XT = 42, YT = 28, XV = XR + RX + 48;
{
  const M = ACTORS.member, y0 = M[1] - 14;
  const yEnd = Math.max(...MEMBER_EXTRA.map((u) => UC[u][1]));
  lines.push(`<polyline points="${M[0] - 22},${y0} ${XT},${y0} ${XT},${YT} ${XV},${YT} ${XV},${yEnd}" class="assoc" fill="none"/>`);
  for (const u of MEMBER_EXTRA) lines.push(`<polyline points="${XV},${UC[u][1]} ${UC[u][0] + RX},${UC[u][1]}" class="assoc" fill="none"/>`);
}

// --- 5. Elip và tác nhân
const ellipses = Object.keys(UC).map((id) => {
  const [cx, cy, label] = UC[id];
  const rows = label.split('\n'), lh = 15.5, y0 = cy - ((rows.length - 1) * lh) / 2 + 4.5;
  const t = rows.map((r, i) => `<tspan x="${cx}" y="${f(y0 + i * lh)}">${esc(r)}</tspan>`).join('');
  const hub = id === '2' ? ' hub' : '';
  return `<g><ellipse cx="${cx}" cy="${cy}" rx="${rx(id)}" ry="${ry(id)}" class="uc${hub}"/><text class="uct${hub}" text-anchor="middle">${t}</text></g>`;
}).join('\n');
const actorSvg = Object.values(ACTORS).map(([x, y, label]) => {
  const lab = label.split('\n').map((r, i) => `<text x="${x}" y="${y + 68 + i * 17}" class="${r.startsWith('«') ? 'al st' : 'al'}" text-anchor="middle">${esc(r)}</text>`).join('');
  return `<g class="actor"><circle cx="${x}" cy="${y - 38}" r="11"/><line x1="${x}" y1="${y - 27}" x2="${x}" y2="${y + 14}"/>`
    + `<line x1="${x - 22}" y1="${y - 14}" x2="${x + 22}" y2="${y - 14}"/><line x1="${x}" y1="${y + 14}" x2="${x - 18}" y2="${y + 46}"/>`
    + `<line x1="${x}" y1="${y + 14}" x2="${x + 18}" y2="${y + 46}"/></g>${lab}`;
}).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial, 'Segoe UI', sans-serif">
<defs>
<marker id="open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#222" stroke-width="1.3"/></marker>
<marker id="small" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#222" stroke-width="1.5"/></marker>
</defs>
<style>
.assoc{stroke:#333;stroke-width:1.1}
.gen{stroke:#333;stroke-width:1.3}
.tri{fill:#fff;stroke:#333;stroke-width:1.3}
.rel{stroke:#222;stroke-width:1.1;stroke-dasharray:5 4}
.inc{stroke:#222;stroke-width:1;stroke-dasharray:4 3;fill:none}
.rlabel{font-size:11.5px;fill:#222;font-style:italic;paint-order:stroke;stroke:#c9e3fb;stroke-width:3px}
.uc{fill:#eef6ff;stroke:#333;stroke-width:1.1}
.uc.hub{fill:#fff7d6;stroke:#222;stroke-width:1.6}
.uct{font-size:12.5px;fill:#111}
.uct.hub{font-size:17px;font-weight:700}
.actor circle,.actor line{stroke:#2b5fa5;stroke-width:1.6;fill:none}
.actor circle{fill:#fff}
.al{font-size:14.5px;fill:#111;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}
.al.st{font-weight:400;font-style:italic;font-size:12px}
.note{font-size:13px;fill:#223;font-style:italic}
.title{font-size:19px;font-weight:700;fill:#111}
</style>
<rect width="${W}" height="${H}" fill="#fff"/>
<rect x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}" fill="#c9e3fb" stroke="#2b5fa5" stroke-width="2"/>
<text x="${BOX.x + BOX.w / 2}" y="${BOX.y + 26}" class="title" text-anchor="middle">${esc(TITLE)}</text>
${lines.join('\n')}
${ellipses}
${NOTE.map((t, i) => `<text x="${BOX.x + BOX.w / 2}" y="${BOX.y + BOX.h - 40 + i * 17}" class="note" text-anchor="middle">${esc(t)}</text>`).join('\n')}
${genLines.join('\n')}
${actorSvg}
</svg>
`;
const out = path.join(__dirname, 'usecase-tong-quat.svg');
fs.writeFileSync(out, svg, 'utf8');

// ================= Xuất draw.io (mxGraph) — mở bằng app.diagrams.net / draw.io Desktop, kéo sửa từng elip và đường nối =================
{
  const x = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const lab = (t) => x(t.split('\n').map((r) => x(r)).join('<br>')).replace(/&amp;lt;br&amp;gt;/g, '&lt;br&gt;');
  const r1 = (n) => Math.round(n * 10) / 10;
  let id = 2; const cells = [];
  const ucId = (k) => 'uc_' + k, actId = (k) => 'act_' + k;
  cells.push(`<mxCell id="box" value="${x(TITLE)}" style="rounded=0;whiteSpace=wrap;html=1;fillColor=#c9e3fb;strokeColor=#2b5fa5;strokeWidth=2;verticalAlign=top;fontStyle=1;fontSize=19;align=center;" vertex="1" parent="1"><mxGeometry x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}" as="geometry"/></mxCell>`);
  if (NOTE.length) cells.push(`<mxCell id="note" value="${lab(NOTE.join('\n'))}" style="text;html=1;align=center;verticalAlign=middle;fontStyle=2;fontSize=13;fontColor=#222233;" vertex="1" parent="1"><mxGeometry x="${BOX.x + 20}" y="${BOX.y + BOX.h - 52}" width="${BOX.w - 40}" height="40" as="geometry"/></mxCell>`);
  for (const k of Object.keys(UC)) {
    const [cx, cy, label] = UC[k]; const hub = k === '2';
    cells.push(`<mxCell id="${ucId(k)}" value="${lab(label)}" style="ellipse;whiteSpace=wrap;html=1;fillColor=${hub ? '#fff7d6' : '#eef6ff'};strokeColor=#333333;strokeWidth=${hub ? 2 : 1};fontSize=${hub ? 17 : 13};${hub ? 'fontStyle=1;' : ''}" vertex="1" parent="1"><mxGeometry x="${r1(cx - rx(k))}" y="${r1(cy - ry(k))}" width="${2 * rx(k)}" height="${2 * ry(k)}" as="geometry"/></mxCell>`);
  }
  for (const k of Object.keys(ACTORS)) {
    const [ax, ay, label] = ACTORS[k];
    cells.push(`<mxCell id="${actId(k)}" value="${lab(label)}" style="shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;strokeColor=#2b5fa5;strokeWidth=1.6;fillColor=#ffffff;fontSize=14;fontStyle=1;labelBackgroundColor=#ffffff;spacingTop=20;" vertex="1" parent="1"><mxGeometry x="${ax - 22}" y="${ay - 49}" width="44" height="95" as="geometry"/></mxCell>`);
  }
  const edge = (src, tgt, style, extra = '', value = '', pts = [], lab = null) => {
    const g = pts.length ? `<Array as="points">${pts.map(([px, py]) => `<mxPoint x="${r1(px)}" y="${r1(py)}"/>`).join('')}</Array>` : '';
    cells.push(`<mxCell id="e${id++}" value="${x(value)}" style="${style}" edge="1" parent="1" source="${src}" target="${tgt}"><mxGeometry relative="1"${lab ? ` x="${lab.x}" y="${lab.y}"` : ''} as="geometry">${g}</mxGeometry></mxCell>`);
  };
  // tác nhân – use case: đường thẳng, kết thúc ở đỉnh trái/phải elip
  for (const [a, u] of ASSOC) {
    const leftOfUc = ACTORS[a][0] < UC[u][0];
    edge(actId(a), ucId(u), `endArrow=none;html=1;strokeColor=#333333;edgeStyle=none;entryX=${leftOfUc ? 0 : 1};entryY=0.5;entryPerimeter=0;exitX=0.5;exitY=0.3;exitPerimeter=0;`);
  }
  // Thành viên – UC-21, UC-22: đường vòng phía trên khung rồi xuống làn mép phải cột use case
  for (const u of MEMBER_EXTRA) {
    edge(actId('member'), ucId(u), `endArrow=none;html=1;strokeColor=#333333;edgeStyle=none;exitX=0.5;exitY=0.3;exitPerimeter=0;entryX=1;entryY=0.5;entryPerimeter=0;`, '', '',
      [[ACTORS.member[0] - 22, ACTORS.member[1] - 14], [XT, ACTORS.member[1] - 14], [XT, YT], [XV, YT], [XV, UC[u][1]]]);
  }
  // «include»: mỗi use case một mũi tên riêng, đi ngang rồi lên/xuống làn riêng tới mép Đăng nhập
  for (const l of inc) {
    const ex = l.left ? 1 : 0;
    const fx = (l.lx - (HX - HUB_RX)) / (2 * HUB_RX);
    const fy = (l.hubEdge - (HY - HUB_RY)) / (2 * HUB_RY);
    edge(ucId(l.u), ucId('2'), `edgeStyle=none;html=1;dashed=1;dashPattern=4 3;endArrow=open;endFill=0;endSize=6;fontSize=11;fontStyle=2;labelBackgroundColor=#c9e3fb;exitX=${ex};exitY=0.5;exitPerimeter=0;entryX=${r1(fx)};entryY=${r1(fy)};entryPerimeter=0;`, '', '«include»', [[l.lx, l.y]], (() => {
      const edgeX = l.left ? l.x + RX : l.x - RX, h = Math.abs(l.lx - edgeX), v = Math.abs(l.hubEdge - l.y);
      return { x: r1(h / (h + v) - 1), y: -9 };
    })());
  }
  // «extend»
  for (const [ext, base] of EXTEND) {
    const vertical = Math.abs(UC[ext][0] - UC[base][0]) < 5;
    edge(ucId(ext), ucId(base), `edgeStyle=none;html=1;dashed=1;dashPattern=5 4;endArrow=open;endFill=0;endSize=7;fontSize=11;fontStyle=2;labelBackgroundColor=#c9e3fb;${vertical ? '' : `exitX=${UC[ext][0] > UC[base][0] ? 0 : 1};exitY=0.5;exitPerimeter=0;`}`, '', '«extend»');
  }
  for (const [ext, base, off, dy] of EXTEND_SIDE) {
    const p = sidePts(ext, base, off, dy);
    edge(ucId(ext), ucId(base), 'edgeStyle=none;html=1;dashed=1;dashPattern=5 4;endArrow=open;endFill=0;endSize=7;fontSize=11;fontStyle=2;labelBackgroundColor=#c9e3fb;exitX=1;exitY=0.5;exitPerimeter=0;'
      + `entryX=${r1((p.ex - (UC[base][0] - RX)) / (2 * RX))};entryY=${r1((p.ey - (UC[base][1] - RY)) / (2 * RY))};entryPerimeter=0;`, '', '«extend»', [[p.lx, p.sy], [p.lx, p.ey]]);
  }
  // kế thừa tác nhân (tam giác rỗng ở phía tác nhân cha)
  const gen = 'edgeStyle=none;html=1;endArrow=block;endFill=0;endSize=14;strokeColor=#333333;strokeWidth=1.3;';
  edge(actId('owner'), actId('admin'), gen + 'exitX=0.5;exitY=0;exitPerimeter=0;entryX=0.5;entryY=1;entryPerimeter=0;');
  edge(actId('pm'), actId('member'), gen, '', '', [[R1X, ACTORS.pm[1] - 14], [R1X, 16], [ACTORS.member[0], 16]]);
  edge(actId('admin'), actId('pm'), gen, '', '', [[X0, ACTORS.admin[1] - 14], [X0, H - 24], [ACTORS.pm[0], H - 24]]);
  // thứ tự vẽ: khung → đường nối → elip → tác nhân (nhãn có nền trắng che đường đi ngang) → ghi chú
  const rank = (c) => (/id="box"/.test(c) ? 0 : /edge="1"/.test(c) ? 1 : /id="uc_/.test(c) ? 2 : /id="act_/.test(c) ? 3 : 4);
  const order = (cs) => cs.map((c, i) => [rank(c), i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((t) => t[2]);
  const xml = `<mxfile host="app.diagrams.net"><diagram name="Use case tổng quát" id="uc-tong-quat"><mxGraphModel dx="${W}" dy="${H}" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${W}" pageHeight="${H}" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>${order(cells).join('')}</root></mxGraphModel></diagram></mxfile>`;
  fs.writeFileSync(path.join(__dirname, 'usecase-tong-quat.drawio'), xml, 'utf8');
  console.log('Đã ghi usecase-tong-quat.drawio |', cells.length, 'phần tử');
}
console.log('Đã ghi', out, '| số use case:', Object.keys(UC).length, '| mũi tên include riêng:', inc.length);
console.log(warnings.length ? 'Đường cắt qua use case khác:\n  ' + warnings.join('\n  ') : 'Không có đường tác nhân nào cắt qua use case khác.');
