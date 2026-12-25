/**
 * Trình chạy kiểm thử end-to-end.
 *
 * Toàn bộ chạy trên một database riêng và một cổng riêng, nên không đụng tới dữ liệu
 * và server đang dùng để phát triển. Mỗi bộ được nạp lại dữ liệu mẫu trước khi chạy,
 * vì các bộ có tạo/xóa bản ghi và không được phép ảnh hưởng lẫn nhau.
 *
 *   npm test              chạy tất cả
 *   npm test api          chỉ chạy các bộ có tên khớp "api"
 */

import { spawn } from 'child_process';
import { rmSync } from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_DIR = path.join(__dirname, '..');

const PORT = process.env.TEST_PORT || '5099';
const DB = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/resource_allocation_test';
// Tệp đính kèm của test nằm ngoài `server/uploads` của môi trường dev, và được dọn trước mỗi lượt.
const UPLOAD_DIR = process.env.TEST_UPLOAD_DIR || path.join(os.tmpdir(), 'rao_test_uploads');
rmSync(UPLOAD_DIR, { recursive: true, force: true });

const SUITES = [
  { name: 'registration-boundary', file: 'registration-boundary.test.mjs', label: 'Đăng ký chỉ tạo công ty mới' },
  { name: 'token-boundary', file: 'token-boundary.test.mjs', label: 'Phân biệt access token và phiên chờ 2FA' },
  { name: 'task-list-scope', file: 'task-list-scope.test.mjs', label: 'Bộ lọc công việc không mở rộng quyền truy cập' },
  { name: 'optimization-preview', file: 'optimization-preview.test.mjs', label: 'Proposal workload comparison' },
  { name: 'optimization-preview-api', file: 'optimization-preview-api.test.mjs', label: 'Proposal scope and freshness' },
  { name: 'workload-period', file: 'workload-period.test.mjs', label: 'Period capacity and assessment transitions' },
  { name: 'resource-workflows', file: 'resource-workflows.test.mjs', label: 'Workload period and evaluation workflow' },
  // Bộ đơn vị, không cần server lẫn database — chạy trước để lỗi thuật toán lộ ra sớm.
  { name: 'twoFactor', file: 'twoFactor.test.mjs', label: 'Bảo mật 2 lớp TOTP và Backup Codes' },
  { name: 'scoring', file: 'scoring.test.mjs', label: 'Thang điểm dùng chung' },
  { name: 'csp', file: 'csp.test.mjs', label: 'CSP — ràng buộc H3/H4' },
  { name: 'hybrid', file: 'hybrid.test.mjs', label: 'Hybrid — bàn giao CSP → GA' },
  { name: 'benchmark-dataset', file: 'benchmark-dataset.test.mjs', label: 'Bộ sinh dữ liệu Benchmark' },
  { name: 'workload-trend', file: 'workload-trend.test.mjs', label: 'Chuỗi thời gian khối lượng' },
  { name: 'performance-summary', file: 'performance-summary.test.mjs', label: 'Báo cáo kết quả theo người — phép tính' },
  { name: 'email', file: 'email.test.mjs', label: 'Email — bật/tắt và nội dung thư' },
  { name: 'email-otp', file: 'email-otp.test.mjs', label: 'Email OTP — sinh mã, xác thực và ranh giới token' },
  { name: 'sanitize', file: 'sanitize.test.mjs', label: 'Cắt toán tử Mongo khỏi request' },
  { name: 'cors', file: 'cors.test.mjs', label: 'Origin dùng chung cho REST và Socket.IO' },
  { name: 'env-strict', file: 'env-strict.test.mjs', label: 'Thiếu NODE_ENV thì cấu hình chặt, không nới' },
  { name: 'trust-proxy', file: 'trust-proxy.test.mjs', label: 'TRUST_PROXY — IP thật của khách sau reverse proxy' },
  { name: 'seed-guard', file: 'seed-guard.test.mjs', label: 'Seed từ chối database ở xa và production' },
  { name: 'regex-search', file: 'regex-search.test.mjs', label: 'Tìm kiếm không hiểu chuỗi nhập là regex' },
  { name: 'migrate-guest-company', file: 'migrate-guest-company.test.mjs', label: 'Migrate khách cũ về đúng công ty' },
  { name: 'migrate-completed-at', file: 'migrate-completed-at.test.mjs', label: 'Khôi phục completedAt từ nhật ký' },
  { name: 'error-handler', file: 'error-handler.test.mjs', label: 'Bộ bắt lỗi toàn cục' },
  { name: 'refresh-token', file: 'refresh-token.test.mjs', label: 'Refresh token — xoay vòng, thu hồi, tái sử dụng' },
  { name: 'security', file: 'security.test.mjs', label: 'Header, CORS, giới hạn tần suất' },
  { name: 'api', file: 'api.test.mjs', label: 'REST API' },
  { name: 'project-detail', file: 'project-detail.test.mjs', label: 'Trang chi tiết dự án' },
  { name: 'project-kind', file: 'project-kind.test.mjs', label: 'Dự án loại team — việc thường ngày' },
  { name: 'project-lifecycle', file: 'project-lifecycle.test.mjs', label: 'Vòng đời dự án — lưu trữ, nhân bản, mẫu' },
  { name: 'project-permissions', file: 'project-permissions.test.mjs', label: 'Quản lý dự án — chỉ Admin/Owner hoặc PM của dự án' },
  { name: 'account-audit', file: 'account-audit.test.mjs', label: 'Tài khoản, quyền và nhật ký hoạt động' },
  { name: 'task-permissions', file: 'task-permissions.test.mjs', label: 'Ma trận phân quyền Base Wework' },
  { name: 'followers', file: 'followers.test.mjs', label: 'Người theo dõi công việc' },
  { name: 'task-failed', file: 'task-failed.test.mjs', label: 'Trạng thái Thất bại' },
  { name: 'task-review', file: 'task-review.test.mjs', label: 'Luồng Chờ đánh giá' },
  { name: 'task-status-paths', file: 'task-status-paths.test.mjs', label: 'Mọi đường đổi trạng thái qua cùng chốt' },
  { name: 'subtask-dates', file: 'subtask-dates.test.mjs', label: 'Ràng buộc thời gian công việc cha-con' },
  { name: 'bulk-reassign', file: 'bulk-reassign.test.mjs', label: 'Bàn giao hàng loạt' },
  { name: 'dependency-types', file: 'dependency-types.test.mjs', label: 'Loại quan hệ phụ thuộc' },
  { name: 'department-wework', file: 'department-wework.test.mjs', label: 'Quản lý Department chuẩn Base Wework' },
  { name: 'socket', file: 'socket.test.mjs', label: 'Socket.IO realtime' },
  { name: 'notify-session', file: 'notify-session.test.mjs', label: 'Thông báo và phiên đăng nhập' },
  { name: 'hardening', file: 'hardening.test.mjs', label: 'Phân lập công ty, rò mật khẩu, validate payload' },
  { name: 'company-isolation', file: 'company-isolation.test.mjs', label: 'Phân lập công ty trên task, dự án, nhân sự, phòng ban' },
  { name: 'cross-company-refs', file: 'cross-company-refs.test.mjs', label: 'Id công ty khác trong body và query' },
  { name: 'jobs', file: 'jobs.test.mjs', label: 'Job định kỳ qua endpoint nội bộ' },
  { name: 'performance', file: 'performance.test.mjs', label: 'Báo cáo kết quả theo người — HTTP' },
  { name: 'optimize-pm', file: 'optimize-pm.test.mjs', label: 'Tối ưu hóa cho PM, thu hẹp theo dự án' },
  { name: 'attachments', file: 'attachments.test.mjs', label: 'Đính kèm tệp trên công việc' },
  { name: 'guest-project-detail', file: 'guest-project-detail.test.mjs', label: 'Khách mời mở chi tiết dự án' },
  { name: 'excel-import', file: 'excel-import.test.mjs', label: 'Nhập Excel: tệp hỏng trả 400' },
  { name: 'custom-fields', file: 'custom-fields.test.mjs', label: 'Trường dữ liệu tùy chỉnh theo dự án' },
];

const filter = process.argv[2];
const selected = filter ? SUITES.filter((s) => s.name.includes(filter)) : SUITES;

if (!selected.length) {
  console.error(`Không có bộ nào khớp "${filter}". Có: ${SUITES.map((s) => s.name).join(', ')}`);
  process.exit(1);
}

// Môi trường chung cho server và các bộ test
const env = {
  ...process.env,
  NODE_ENV: 'test',
  PORT,
  TEST_PORT: PORT,
  MONGODB_URI: DB,
  JWT_SECRET: process.env.JWT_SECRET || 'rao_test_secret',
  JOB_SECRET: process.env.JOB_SECRET || 'rao_test_job_secret',
  UPLOAD_DIR,
  // Bộ e2e đăng nhập và gọi API liên tục từ cùng một IP; ngưỡng thật sẽ chặn giữa chừng.
  // Bản thân middleware giới hạn tần suất được kiểm riêng trong bộ `security`.
  AUTH_RATE_LIMIT_MAX: '10000',
  // Ân hạn khi xoay vòng refresh token rút xuống 1 giây để bộ `refresh-token`
  // kiểm được cả hai phía của ranh giới: phát lại ngay là đua giữa các tab (cho
  // qua), phát lại sau khi hết ân hạn là tái sử dụng (thu hồi cả chuỗi). Giữ mặc
  // định 10 giây thì phải ngủ 10 giây giữa bài test.
  REFRESH_GRACE_SECONDS: '1',
  API_RATE_LIMIT_MAX: '100000',
};

// Không dùng shell: trên Windows, shell tạo một tiến trình bọc ngoài và child.kill()
// chỉ giết cái vỏ đó, để lại server node chiếm cổng sau khi chạy xong.
const run = (cmd, args, opts = {}) =>
  new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd: SERVER_DIR, env, ...opts });
    let out = '';
    child.stdout?.on('data', (d) => { out += d; if (opts.inherit) process.stdout.write(d); });
    child.stderr?.on('data', (d) => { out += d; if (opts.inherit) process.stderr.write(d); });
    child.on('close', (code) => resolve({ code, out }));
  });

const seed = () => run('node', ['src/utils/seeder.js']);

// 60 giây chứ không phải 20: chạy ngay sau một lượt kiểm thử nặng khác (ví dụ bộ
// e2e Playwright), server cần lâu hơn hẳn để lên vì cache đĩa còn nguội. Chạm
// ngưỡng lúc đó là báo "không khởi động được" oan, mà log lại trống nên trông
// như lỗi cấu hình — mất thời gian đi tìm nhầm chỗ.
const STARTUP_TIMEOUT_MS = 60000;

const waitForServer = async (timeoutMs = STARTUP_TIMEOUT_MS) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://localhost:${PORT}/api/health`);
      if (res.ok) return true;
    } catch {
      /* chưa lên, thử lại */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
};

console.log(`\n\x1b[1mRAO end-to-end tests\x1b[0m`);
console.log(`  database : ${DB}`);
console.log(`  server   : http://localhost:${PORT}`);
console.log(`  suites   : ${selected.map((s) => s.name).join(', ')}`);

const seeded = await seed();
if (seeded.code !== 0) {
  console.error('\n❌ Không seed được database test. MongoDB đã chạy chưa?');
  console.error(seeded.out.trim().split('\n').slice(-3).join('\n'));
  process.exit(1);
}

const server = spawn('node', ['server.js'], { cwd: SERVER_DIR, env });
let serverLog = '';
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });

const shutdown = () => { if (!server.killed) server.kill(); };
process.on('exit', shutdown);
process.on('SIGINT', () => { shutdown(); process.exit(130); });

if (!(await waitForServer())) {
  console.error(`\n❌ Server không trả lời /api/health sau ${STARTUP_TIMEOUT_MS / 1000} giây.`);
  // Log trống là thông tin, không phải thiếu sót: nghĩa là tiến trình chưa in ra
  // được gì cả — thường vì MongoDB chưa chạy, hoặc máy đang quá tải.
  const log = serverLog.trim();
  console.error(log ? log.split('\n').slice(-8).join('\n')
                    : '(tiến trình server chưa in ra gì — kiểm tra MongoDB đã chạy chưa)');
  shutdown();
  process.exit(1);
}

let failed = 0;
for (const suite of selected) {
  // Nạp lại dữ liệu mẫu để mỗi bộ bắt đầu từ cùng một trạng thái
  await seed();
  const result = await run('node', [path.join('tests', suite.file)], { inherit: true });
  if (result.code !== 0) {
    failed++;
    console.log(`\x1b[31m  → bộ "${suite.name}" thất bại\x1b[0m`);
  }
}

shutdown();

console.log(`\n${'━'.repeat(52)}`);
if (failed) {
  console.log(`\x1b[31m  ${failed}/${selected.length} bộ thất bại\x1b[0m`);
} else {
  console.log(`\x1b[32m  Tất cả ${selected.length} bộ đều đạt\x1b[0m`);
}
console.log('━'.repeat(52) + '\n');

process.exit(failed ? 1 : 0);
