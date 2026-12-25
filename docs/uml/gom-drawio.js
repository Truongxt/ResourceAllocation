/**
 * Gom các tệp .drawio rời thành mỗi loại sơ đồ một tệp nhiều trang (mỗi sơ đồ là một trang),
 * ghi vào docs/uml/drawio/. Mở bằng draw.io (File > Open from > Device), các trang hiện ở thanh dưới cùng.
 *   node gom-drawio.js
 */
const fs = require('fs'); const path = require('path');

const FIG = {
  'act01-dang-nhap': 'Hình 3-4 · ACT01 Đăng nhập và làm mới phiên',
  'act02-du-an': 'Hình 3-6 · ACT02 Vòng đời dự án',
  'act03-cong-viec': 'Hình 3-8 · ACT03 Vòng đời công việc và cộng tác',
  'act04-nhan-su': 'Hình 3-10 · ACT04 Quản lý nhân sự và lịch nghỉ',
  'act05-toi-uu': 'Hình 3-11 · ACT05 Chạy tối ưu hóa',
  'act06-ap-dung-hoan-tac': 'Hình 3-13 · ACT06 Áp dụng và hoàn tác phương án',
  'act07-cong-viec-lap': 'Hình 3-15 · ACT07 Công việc lặp',
  'act08-thong-bao': 'Hình 3-17 · ACT08 Thông báo thời gian thực',
  'act09-excel': 'Hình 3-19 · ACT09 Nhập công việc từ Excel',
  'act10-bao-cao': 'Hình 3-21 · ACT10 Báo cáo và xuất dữ liệu',
  'seq01-dang-nhap': 'Hình 3-5 · SEQ01 Đăng nhập (2FA, OTP email)',
  'seq02-cong-viec': 'Hình 3-9 · SEQ02 Tạo và cập nhật công việc',
  'seq03-thong-bao': 'Hình 3-18 · SEQ03 Thông báo thời gian thực',
  'seq04-hybrid': 'Hình 3-12 · SEQ04 Chạy Hybrid CSP–GA',
  'seq05-ap-dung-hoan-tac': 'Hình 3-14 · SEQ05 Áp dụng và hoàn tác tối ưu',
  'seq06-du-an': 'Hình 3-7 · SEQ06 Quản lý dự án và thành viên',
  'seq07-import-excel': 'Hình 3-20 · SEQ07 Import Excel công việc',
  'seq08-cong-viec-lap': 'Hình 3-16 · SEQ08 Sinh công việc lặp',
  'seq09-bao-cao': 'Hình 3-22 · SEQ09 Tải dashboard và báo cáo',
  'seq10-gantt': 'Hình 3-23 · SEQ10 Lịch và Gantt',
  'arch01-kien-truc': 'Hình 3-1 · Kiến trúc tổng thể hệ thống',
  'usecase-tong-quat': 'Hình 3-3 · Use case tổng quát',
};

// loại -> thư mục nguồn + tiền tố tên tệp được lấy
const SETS = [
  ['usecase', 'usecase', /^usecase-.*\.drawio$/],
  ['activity', 'activity', /^act\d+.*\.drawio$/],
  ['sequence', 'sequence', /^seq\d+.*\.drawio$/],
  ['architecture', 'architecture', /^arch.*\.drawio$/],
  ['class', 'class', /^cls\d+.*\.drawio$/],
  ['erd', 'erd', /^erd-.*\.drawio$/],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const outDir = path.join(__dirname, 'drawio');
fs.mkdirSync(outDir, { recursive: true });

for (const [kind, dir, re] of SETS) {
  const src = path.join(__dirname, dir);
  const files = fs.readdirSync(src).filter((f) => re.test(f)).sort();
  const pages = files.map((f) => {
    const xml = fs.readFileSync(path.join(src, f), 'utf8');
    const m = xml.match(/<diagram\b[^>]*>[\s\S]*<\/diagram>/);
    if (!m) throw new Error(`${dir}/${f}: không có thẻ <diagram>`);
    const slug = f.replace(/\.drawio$/, '');
    const name = FIG[slug] || slug;
    // đổi tên trang và đảm bảo id duy nhất
    return m[0].replace(/<diagram\b[^>]*>/, `<diagram name="${esc(name)}" id="${esc(slug)}">`);
  });
  const out = `<mxfile host="app.diagrams.net">${pages.join('')}</mxfile>`;
  fs.writeFileSync(path.join(outDir, kind + '.drawio'), out, 'utf8');
  console.log(kind.padEnd(13), String(pages.length).padStart(2), 'trang ->', 'drawio/' + kind + '.drawio', (out.length / 1024).toFixed(0) + ' KB');
}
