/**
 * Hình 3-1 – Kiến trúc tổng thể hệ thống (ba tầng), vẽ theo mã nguồn hiện hành (20/12/2026):
 * 14 nhóm route / 154 endpoint, 15 collection, ba job do cron ngoài gọi, Nginx + PM2 khi triển khai.
 * Dùng chung bộ xuất SVG và draw.io với activity/sequence (lib.js): nét đen, nền trắng.
 *   node arch.js  ->  arch01-kien-truc.svg, arch01-kien-truc.drawio   (sh ../engine/render.sh architecture arch01-kien-truc 2 để ra PNG)
 */
const fs = require('fs'); const path = require('path');
const { toSvg, toDrawio } = require('../engine/lib');

const ir = [];
const rect = (x, y, w, h, o = {}) => ir.push({ k: 'node', shape: o.round ? 'rrect' : 'rect', rx: 8, x, y, w, h, fill: o.fill || '#ffffff', stroke: '#000000', sw: o.sw || 1.2, dash: o.dash });
const text = (x, y, lines, o = {}) => ir.push({ k: 'text', x, y, lines, size: o.size || 12.5, lh: o.lh || 17, anchor: o.anchor || 'start', bold: o.bold, italic: o.italic, w: o.w });
// hộp có tiêu đề đậm ở trên, các dòng nội dung căn trái bên dưới
const box = (x, y, w, h, title, lines, o = {}) => {
  rect(x, y, w, h, o);
  text(x + 12, y + 18, [title], { bold: true, size: o.tsize || 13.5 });
  if (lines && lines.length) text(x + 12, y + 40 + ((lines.length - 1) * 17) / 2, lines, { w: w - 20 });
};
const arrow = (pts, o = {}) => ir.push({ k: 'edge', pts, arrow: 'open', dash: o.dash, sw: o.sw || 1.3 });

const W = 1040;
const MAIN = { x: 20, w: 740 };
const lbl = (x, y, t, anchor) => text(x, y, [t], { size: 12, anchor: anchor || 'start' });

/* ── Tầng 1: giao diện ── */
rect(MAIN.x, 20, MAIN.w, 172, { sw: 1.6 });
text(MAIN.x + 14, 42, ['Tầng giao diện (phía người dùng)'], { bold: true, size: 15 });
box(40, 60, 230, 116, 'Ứng dụng web', ['React 18, giao diện Ant Design 6', 'Chế độ sáng/tối, tiếng Việt–Anh', 'Dashboard, Kanban, lịch, Gantt,', 'báo cáo']);
box(285, 60, 230, 116, 'Ứng dụng di động', ['React Native / Expo', 'Bổ trợ cho bản web (16 màn hình)', 'Dùng chung API với bản web']);
box(530, 60, 210, 116, 'Nhận thông báo tức thời', ['Thư viện socket.io-client', 'Nhận thông báo ngay khi có', 'việc mới, không cần tải lại']);

/* ── Nginx + PM2 ── */
rect(MAIN.x, 236, MAIN.w, 72, { sw: 1.2, round: true });
text(MAIN.x + 14, 256, ['Máy chủ trung gian (Nginx) và PM2'], { bold: true, size: 13.5 });
text(MAIN.x + 14, 276, ['Nhận kết nối HTTPS, trả về giao diện web, chuyển các yêu cầu'], { size: 12.5 });
text(MAIN.x + 14, 294, ['/api và /socket.io cho server (chờ tối đa 120 giây)'], { size: 12.5 });
arrow([[155, 176], [155, 236]]);
lbl(169, 212, 'Gửi yêu cầu HTTPS, kèm token');
arrow([[400, 176], [400, 236]]);
lbl(414, 212, 'Yêu cầu HTTPS');
arrow([[635, 236], [635, 176]], { dash: true });
lbl(649, 212, 'Đẩy thông báo');

/* ── Tầng 2: xử lý nghiệp vụ ── */
rect(MAIN.x, 350, MAIN.w, 352, { sw: 1.6 });
text(MAIN.x + 14, 372, ['Tầng xử lý nghiệp vụ (server)'], { bold: true, size: 15 });
arrow([[255, 308], [255, 392]]);
lbl(243, 336, 'Chuyển yêu cầu vào server', 'end');
arrow([[640, 392], [640, 308]], { dash: true });
box(40, 392, 225, 114, 'Lớp kiểm tra yêu cầu', ['Helmet, CORS, giới hạn lượt gọi', 'Làm sạch dữ liệu gửi lên', 'Kiểm tra đăng nhập (JWT), quyền', 'theo vai trò và theo dự án']);
box(290, 392, 225, 114, 'Các API nghiệp vụ', ['Node.js 20 và Express 4', '14 nhóm API, 154 endpoint', 'Mỗi API kiểm tra dữ liệu, quyền', 'rồi xử lý nghiệp vụ']);
box(540, 392, 200, 114, 'Socket.IO (thông báo)', ['Chạy chung cổng với API', 'Mỗi người có kênh riêng', 'user:<id>, đẩy thông báo', 'đúng người ngay lập tức']);
box(40, 554, 225, 131, 'Bộ giải tối ưu phân công', ['Greedy (đơn giản, để so sánh)', 'CSP, Genetic Algorithm (GA)', 'Hybrid: CSP lọc, GA chọn', 'Chạy ngay trong server nên có', 'thể làm yêu cầu khác phải chờ']);
box(290, 554, 450, 131, 'Chức năng dùng chung', ['Đăng nhập: làm mới phiên, xác thực hai lớp,', 'mã OTP qua email', 'Đính kèm tệp, nhập Excel, tính tải công việc', 'Xem trước phương án, gửi email', 'Ghi nhật ký hoạt động, chạy việc định kỳ']);
arrow([[265, 449], [290, 449]]);
arrow([[500, 506], [500, 554]]);
lbl(514, 535, 'dùng chức năng chung');
arrow([[320, 506], [320, 530], [152, 530], [152, 554]]);
lbl(180, 518, 'chạy thuật toán');
arrow([[640, 554], [640, 506]]);
lbl(654, 535, 'gửi thông báo');

/* ── Tầng 3: dữ liệu ── */
rect(MAIN.x, 746, MAIN.w, 160, { sw: 1.6 });
text(MAIN.x + 14, 768, ['Tầng lưu trữ dữ liệu'], { bold: true, size: 15 });
arrow([[250, 685], [250, 788]]);
lbl(264, 730, 'Đọc dữ liệu, lưu kết quả');
arrow([[440, 685], [440, 788]]);
lbl(454, 730, 'Đọc/ghi qua Mongoose 8');
arrow([[640, 685], [640, 788]]);
lbl(654, 730, 'Lưu và đọc tệp');
box(40, 788, 450, 104, 'Cơ sở dữ liệu MongoDB: 15 bảng (collection)', ['User, RefreshToken, Project, Task, TaskGroup,', 'RecurringTask, Resource, Department, OptimizationResult,', 'Notification, ActivityLog, CompanySetting,', 'WorkloadSnapshot, JobRun, Attachment']);
box(505, 788, 235, 104, 'Tệp trên đĩa của máy chủ', ['Thư mục UPLOAD_DIR chứa nội', 'dung tệp đính kèm; cơ sở dữ liệu', 'chỉ lưu thông tin về tệp', '(tên, kích thước)']);

/* ── Hệ thống ngoài ── */
const EX = 820, EW = 200;
box(EX, 60, EW, 116, 'Người dùng', ['Owner, Quản trị viên,', 'Quản lý dự án, Thành viên'], { round: true });
arrow([[EX, 118], [760, 118]]);
lbl(790, 102, 'Sử dụng', 'middle');
box(EX, 392, EW, 134, 'Bộ hẹn giờ bên ngoài', ['Cron hệ điều hành,', 'Cloud Scheduler…', 'Tự gọi API nội bộ', '/api/internal/jobs/:name', 'kèm mã X-Job-Secret'], { round: true });
arrow([[920, 392], [920, 330], [402, 330], [402, 392]]);
lbl(910, 322, 'Gọi định kỳ qua HTTP (đi qua Nginx)', 'end');
box(EX, 570, EW, 97, 'Gửi email (HTTPS/SMTP)', ['Mã OTP đăng nhập và', 'email tóm tắt hằng ngày'], { round: true });
arrow([[740, 618], [EX, 618]]);
lbl(792, 602, 'Gửi mail', 'middle');
const H = 920;

const name = 'arch01-kien-truc';
fs.writeFileSync(path.join(__dirname, name + '.svg'), toSvg(ir, W, H));
fs.writeFileSync(path.join(__dirname, name + '.drawio'), toDrawio(ir, W, H, name));
console.log('wrote', name, W + 'x' + H);
