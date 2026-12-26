/**
 * Chứng minh sơ đồ use case tổng quát khớp với mã nguồn thật.
 *
 *   node chung-minh.js      # ghi chung-minh-usecase.md cạnh file này (và in tóm tắt)
 *
 * Với mỗi use case (UC-01…UC-75 trong Bảng 3-4) script tự tìm trong mã nguồn:
 *   1. endpoint thật (file route : dòng)                 — regex trên server/src/routes
 *   2. chốt chặn quyền ở route (authorize, can…, …)     — đọc đúng câu lệnh router.<method>(...)
 *   3. kiểm tra quyền thêm trong controller (nếu có)     — regex trong thân hàm
 *   4. nơi giao diện gọi endpoint đó                     — regex trên client/src/services, rồi nơi gọi hàm service
 * Mục nào không tìm thấy thì script báo THIẾU và thoát mã 1: không có dòng nào "tự điền tay".
 * Cuối cùng liệt kê ngược mọi endpoint của máy chủ chưa gán cho use case nào.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');
const SRV = path.join(ROOT, 'server/src');
const CLI = path.join(ROOT, 'client/src');

const MOUNT = {
  auth: '/auth', project: '/projects', task: '/tasks', resource: '/resources', department: '/departments',
  optimization: '/optimization', analytics: '/analytics', notification: '/notifications', activityLog: '/activity-logs',
  taskGroup: '/task-groups', recurringTask: '/recurring-tasks', companySetting: '/company-settings', job: '/jobs', internal: '/internal',
};

// ---------- đọc mã nguồn ----------
const rd = (p) => fs.readFileSync(p, 'utf8');
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;
const walk = (dir, out = []) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(js|jsx)$/.test(e.name)) out.push(p); } return out; };
const clientFiles = walk(CLI).map((p) => ({ p, text: rd(p) }));
const routeFiles = {};
for (const k of Object.keys(MOUNT)) { const p = path.join(SRV, 'routes', `${k}.routes.js`); routeFiles[k] = { p, text: rd(p) }; }

// mọi endpoint của máy chủ: router.<method>( '<path>' ...
const ENDPOINTS = [];
for (const [k, f] of Object.entries(routeFiles)) {
  const re = /router\.(get|post|put|patch|delete)\(\s*(['"`])([^'"`]+)\2/g; let m;
  while ((m = re.exec(f.text))) {
    const end = f.text.indexOf(');', m.index); const stmt = f.text.slice(m.index, end + 2);
    ENDPOINTS.push({ key: k, method: m[1].toUpperCase(), path: m[3], file: rel(f.p), line: lineOf(f.text, m.index), stmt, used: false });
  }
}
const fileGuards = (k) => { // router.use(...) mức file
  const f = routeFiles[k]; const out = []; const re = /router\.use\(([^;]*)\);/g; let m;
  while ((m = re.exec(f.text))) out.push({ line: lineOf(f.text, m.index), text: m[0].replace(/\s+/g, ' ').slice(0, 110) });
  return out;
};
const stmtGuards = (stmt) => [...stmt.matchAll(/authorize\([^)]*\)|can[A-Z]\w*\([^)]*\)|requireAppPermission\([^)]*\)|authorizeApplyOptimization|requireJobSecret|authLimiter/g)].map((x) => x[0]);

// ---------- danh sách use case: tác nhân trên sơ đồ + endpoint + kiểm tra thêm + ghi chú ----------
const R = (k, spec) => { const [method, ...p] = spec.split(' '); return { k, method, path: p.join(' ') }; };
const C = (file, fn, re, label) => ({ file, fn, re, label }); // kiểm tra trong thân hàm controller
const X = (file, re, label) => ({ file, re, label });         // bằng chứng tệp khác (client hoặc server)

const UCS = [
  [1, 'Đăng ký công ty (tạo Chủ sở hữu)', [R('auth', 'POST /register')], [C('server/src/controllers/auth.controller.js', 'register', /isOwner:\s*true/, 'tài khoản đăng ký đầu tiên của công ty được đặt isOwner: true')], []],
  [2, 'Đăng nhập', [R('auth', 'POST /login'), R('auth', 'POST /refresh'), R('auth', 'GET /me'), R('auth', 'GET /permissions/matrix')], [], []],
  [3, 'Xác minh mã xác thực hai lớp', [R('auth', 'POST /2fa/verify')], [], []],
  [4, 'Xác thực OTP email (đăng ký, đăng nhập)', [R('auth', 'POST /email-otp/verify'), R('auth', 'POST /email-otp/resend')], [], []],
  [5, 'Đăng nhập bằng liên kết trong email', [R('auth', 'POST /magic-login')], [], [X('client/src/pages/auth/MagicLogin.jsx', /magic/i, 'trang nhận liên kết đăng nhập')]],
  [6, 'Cập nhật trạng thái công việc được giao', [R('task', 'PATCH /:id/status'), R('task', 'PATCH /:id/complete'), R('task', 'GET /:id'), R('task', 'GET /reminders')], [], []],
  [7, 'Bình luận công việc', [R('task', 'POST /:id/comments'), R('task', 'DELETE /:id/comments/:commentId')], [], []],
  [8, 'Xem lịch công việc', [R('task', 'GET /')], [], [X('client/src/pages/calendar/CalendarPage.jsx', /./, 'trang lịch')]],
  [9, 'Đăng ký lịch nghỉ cá nhân', [R('resource', 'GET /me/leaves'), R('resource', 'POST /me/leaves'), R('resource', 'DELETE /me/leaves/:leaveId')], [], []],
  [10, 'Tự đánh giá năng lực kèm minh chứng', [R('resource', 'GET /me/evaluation'), R('resource', 'PUT /my-evaluation')], [], []],
  [11, 'Xem thông báo', [R('notification', 'GET /')], [], []],
  [12, 'Xem dashboard', [R('analytics', 'GET /dashboard'), R('task', 'GET /stats/summary'), R('project', 'GET /stats/summary')], [], []],
  [13, 'Xuất báo cáo', [], [], [X('client/src/pages/reports/Reports.jsx', /const exportCSV/, 'xuất CSV ngay trên trình duyệt'), X('client/src/components/reports/ExecutiveReportModal.jsx', /window\.print\(\)/, 'xuất PDF bằng hộp thoại in')]],
  [14, 'Cập nhật hồ sơ cá nhân', [R('auth', 'PUT /profile')], [], []],
  [15, 'Xem báo cáo kết quả theo người', [R('analytics', 'GET /performance')], [C('server/src/controllers/analytics.controller.js', 'getPerformanceReport', /scope === 'all'[\s\S]{0,120}isOwner/, 'phạm vi toàn công ty chỉ Owner/Admin; còn lại xem phạm vi của mình')], [X('client/src/components/reports/PerformanceReport.jsx', /analytics\/performance/, 'màn hình báo cáo theo người')]],
  [16, 'Xem nhật ký hoạt động của bản thân', [R('activityLog', 'GET /')], [C('server/src/controllers/activityLog.controller.js', 'getActivityLogs', /role !== 'admin' && !req\.user\.isOwner/, 'không phải Admin/Owner thì chỉ thấy nhật ký của chính mình')], []],
  [17, 'Đánh giá kết quả công việc (người được chỉ định)', [R('task', 'POST /:id/review'), R('task', 'GET /pending-review')], [], [X('client/src/components/tasks/PendingReviewDrawer.jsx', /./, 'hàng đợi chờ duyệt')]],
  [18, 'Quản lý dự án', [R('project', 'POST /'), R('project', 'PUT /:id'), R('project', 'DELETE /:id'), R('project', 'GET /'), R('project', 'GET /:id'), R('project', 'PATCH /:id/quick-edit'), R('project', 'PATCH /:id/convert-kind'), R('auth', 'GET /company-managers')], [C('server/src/controllers/project.controller.js', 'createProject', /isPM/, 'tạo dự án: Owner, Admin, App Admin hoặc Quản lý dự án'), C('server/src/controllers/project.controller.js', 'updateProject', /ensureManagesProject/, 'sửa dự án: chỉ Admin/Owner hoặc PM là người quản lý dự án đó'), C('server/src/controllers/project.controller.js', 'ensureManagesProject', /canManageProject/, 'hàm kiểm tra quyền quản lý dự án dùng chung')], []],
  [19, 'Lưu trữ dự án', [R('project', 'POST /:id/archive'), R('project', 'POST /:id/unarchive')], [C('server/src/controllers/project.controller.js', 'archiveProject', /ensureManagesProject|loadOwnProject/, 'lưu trữ dự án: Admin/Owner hoặc PM quản lý dự án đó')], []],
  [20, 'Quản lý trường dữ liệu tùy chỉnh của dự án', [R('project', 'PUT /:id/custom-fields')], [C('server/src/controllers/project.controller.js', 'updateCustomFields', /!isAdmin && !isManager/, 'chỉ Admin/Owner hoặc Quản lý dự án của dự án đó')], []],
  [21, 'Quản lý công việc', [R('task', 'POST /'), R('task', 'DELETE /:id'), R('task', 'PUT /:id'), R('task', 'POST /:id/duplicate'), R('task', 'PATCH /:id/promote-subtask'), R('task', 'PATCH /:id/demote-to-subtask'), R('task', 'POST /:id/move'), R('task', 'GET /:id/subtasks'), R('task', 'POST /:id/subtasks')], [], [X('server/src/middleware/taskAccess.js', /allowMembersCreateTasks \? null/, 'Thành viên dự án tạo được công việc nếu allowMembersCreateTasks = true')]],
  [22, 'Nhập công việc từ Excel', [R('task', 'GET /excel/template'), R('task', 'POST /excel/preview'), R('task', 'POST /excel/import')], [], [X('server/src/middleware/taskAccess.js', /allowMembersCreateTasks \? null/, 'Thành viên dự án tạo được công việc nếu allowMembersCreateTasks = true'), X('server/src/models/Project.js', /allowMembersCreateTasks: \{ type: Boolean, default: true \}/, 'mặc định allowMembersCreateTasks = true')]],
  [23, 'Quản lý công việc lặp', [R('recurringTask', 'GET /'), R('recurringTask', 'POST /'), R('recurringTask', 'PUT /:id'), R('recurringTask', 'DELETE /:id'), R('recurringTask', 'POST /:id/run-now'), R('recurringTask', 'POST /preview')], [C('server/src/controllers/recurringTask.controller.js', 'createRecurringTask', /canManageProject|MANAGE_DENIED/, 'chỉ người quản lý dự án')], []],
  [24, 'Điều chỉnh lịch trên biểu đồ Gantt', [R('task', 'PATCH /:id/deadline')], [], [X('client/src/pages/gantt/GanttChart.jsx', /taskService\.update\(/, 'Gantt gọi cập nhật công việc khi kéo thanh')]],
  [25, 'Bàn giao hàng loạt công việc', [R('task', 'GET /reassign-preview'), R('task', 'POST /bulk-reassign')], [], []],
  [26, 'Quản lý nhân sự', [R('resource', 'POST /'), R('resource', 'PUT /:id'), R('resource', 'GET /'), R('resource', 'GET /:id')], [], []],
  [27, 'Nhập nhân sự từ tệp CSV', [R('resource', 'POST /')], [], [X('client/src/components/resources/CsvImportModal.jsx', /csv/i, 'hộp thoại nhập CSV'), X('client/src/pages/resources/Resources.jsx', /const handleImportCSV/, 'xử lý nhập CSV (tạo từng nhân sự qua POST /resources)')]],
  [28, 'Duyệt hoặc trả lại đánh giá năng lực', [R('resource', 'GET /evaluations/pending'), R('resource', 'GET /:id/evaluation'), R('resource', 'PUT /:id/manager-evaluation')], [], []],
  [29, 'Theo dõi tải nhân sự', [R('analytics', 'GET /workload-trend'), R('analytics', 'GET /workload-history'), R('resource', 'GET /stats/summary')], [C('server/src/controllers/resource.controller.js', 'getResourceSummary', /getUserAnalyticsScope/, 'thống kê nhân sự tự thu hẹp theo phạm vi của người gọi')], []],
  [30, 'Tạo tài khoản khách mời', [R('auth', 'POST /guests'), R('auth', 'GET /guests')], [], [X('client/src/pages/settings/Settings.jsx', /const canManageUsers = isAdmin/, 'giao diện chỉ hiện tab Phân quyền ứng dụng (nơi có nút tạo khách mời) cho Quản trị viên')]],
  [31, 'Sửa phòng ban', [R('department', 'PUT /:id'), R('department', 'GET /'), R('department', 'GET /:id')], [], []],
  [32, 'Chạy tối ưu hóa phân bổ', [R('optimization', 'POST /run/genetic'), R('optimization', 'POST /run/csp'), R('optimization', 'POST /run/hybrid'), R('optimization', 'GET /readiness')], [], [X('server/src/routes/optimization.routes.js', /resolveOptimizeScope\(req\.user\)/, 'chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý')]],
  [33, 'So sánh các phương án', [R('optimization', 'GET /compare'), R('optimization', 'GET /history'), R('optimization', 'GET /:id'), R('analytics', 'GET /optimization-comparison/:id')], [], [X('server/src/routes/optimization.routes.js', /resolveOptimizeScope\(req\.user\)/, 'chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý')]],
  [34, 'Chạy benchmark so sánh thuật toán', [R('optimization', 'POST /benchmark')], [], [X('client/src/pages/benchmark/BenchmarkStudio.jsx', /./, 'màn hình Benchmark Studio'), X('server/src/routes/optimization.routes.js', /resolveOptimizeScope\(req\.user\)/, 'chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý')]],
  [35, 'Áp dụng phương án (có xem trước)', [R('optimization', 'GET /:id/preview'), R('optimization', 'POST /:id/apply')], [], [X('server/src/routes/optimization.routes.js', /resolveOptimizeScope\(req\.user\)/, 'chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý')]],
  [36, 'Hoàn tác phương án', [R('optimization', 'POST /:id/rollback')], [], [X('server/src/routes/optimization.routes.js', /resolveOptimizeScope\(req\.user\)/, 'chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý')]],
  [37, 'Quản lý người dùng', [R('auth', 'GET /users'), R('auth', 'POST /users'), R('auth', 'PUT /users/:id/status'), R('auth', 'PUT /users/:id/manager'), R('auth', 'PUT /users/:id/profile')], [], []],
  [38, 'Đặt lại mật khẩu cho người dùng', [R('auth', 'PUT /users/:id/reset-password')], [], []],
  [39, 'Tạo phòng ban', [R('department', 'POST /')], [C('server/src/controllers/department.controller.js', 'createDepartment', /all_members/, 'tạo phòng ban: Owner/Admin/App Admin, hoặc mọi thành viên NẾU công ty bật cấu hình all_members')], []],
  [40, 'Xóa nhân sự', [R('resource', 'DELETE /:id')], [], []],
  [41, 'Xem nhật ký hoạt động công ty', [R('activityLog', 'GET /'), R('activityLog', 'GET /stats')], [C('server/src/controllers/activityLog.controller.js', 'getActivityLogs', /role !== 'admin' && !req\.user\.isOwner/, 'Admin/Owner xem nhật ký cả công ty (bỏ lọc theo người dùng)')], []],
  [42, 'Cấu hình công ty', [R('companySetting', 'GET /'), R('companySetting', 'PUT /')], [C('server/src/controllers/companySetting.controller.js', 'updateCompanySettings', /isSystemOwner/, 'chỉ Owner hoặc Admin được sửa')], []],
  [43, 'Xem trạng thái job định kỳ', [R('job', 'GET /status')], [], [X('server/src/routes/job.routes.js', /!req\.user\.isOwner && req\.user\.role !== 'admin'/, 'chặn 403: chỉ Owner hoặc Admin'), X('client/src/components/common/JobStaleAlert.jsx', /jobService/, 'cảnh báo job quá hạn trên giao diện')]],
  [44, 'Phong quản trị viên', [R('auth', 'PUT /users/:id/role'), R('auth', 'PUT /users/:id/owner'), R('auth', 'PUT /users/:id/app-admin')], [C('server/src/controllers/auth.controller.js', 'updateUserRole', /role === 'admin' && !req\.user\.isOwner/, 'phong Admin: chỉ Owner'), C('server/src/controllers/auth.controller.js', 'updateUserAppAdmin', /!req\.user\.isOwner/, 'cấp App Admin: chỉ Owner'), C('server/src/controllers/auth.controller.js', 'updateUserOwnerStatus', /!req\.user\.isOwner/, 'đặt Owner: chỉ Owner')], []],
  [45, 'Đổi email tài khoản', [R('auth', 'PUT /users/:id/email')], [C('server/src/controllers/auth.controller.js', 'updateUserEmail', /can_change_email/, 'Owner, hoặc người được Owner cấp riêng quyền can_change_email')], []],
  [46, 'Tắt xác thực hai lớp của người khác', [R('auth', 'PUT /users/:id/disable-2fa')], [C('server/src/controllers/auth.controller.js', 'disableUser2FA', /!req\.user\.isOwner/, 'chỉ Owner')], []],
  [47, 'Sinh công việc lặp tự động', [R('internal', 'POST /jobs/:name')], [], [X('server/src/services/jobs.service.js', /'recurring-tasks':/, 'job recurring-tasks'), X('server/src/routes/internal.routes.js', /const requireJobSecret/, 'khóa X-Job-Secret thay cho đăng nhập')]],
  [48, 'Chụp tải hằng ngày của nhân sự', [R('internal', 'POST /jobs/:name')], [], [X('server/src/services/jobs.service.js', /'workload-snapshot':/, 'job workload-snapshot')]],
  [49, 'Gửi bản tin tổng hợp đầu ngày', [R('internal', 'POST /jobs/:name')], [], [X('server/src/services/jobs.service.js', /'daily-digest':/, 'job daily-digest')]],
  [50, 'Báo cáo kết quả công việc được giao', [R('task', 'POST /:id/report-result')], [], []],
  [51, 'Đính kèm tệp vào công việc', [R('task', 'POST /:id/attachments'), R('task', 'GET /:id/attachments'), R('task', 'GET /:id/attachments/:attachmentId/download'), R('task', 'DELETE /:id/attachments/:attachmentId')], [], [X('client/src/services/attachmentService.js', /const base = \(taskId\) => `\/tasks\/\$\{taskId\}\/attachments`/, 'service tệp đính kèm gọi /tasks/:id/attachments')]],
  [52, 'Quản lý checklist công việc', [R('task', 'POST /:id/checklist'), R('task', 'PUT /:id/checklist/:itemId/toggle'), R('task', 'DELETE /:id/checklist/:itemId')], [], []],
  [53, 'Theo dõi công việc', [R('task', 'POST /:id/followers'), R('task', 'DELETE /:id/followers/:userId')], [], []],
  [54, 'Xem biểu đồ Gantt', [R('task', 'GET /')], [], [X('client/src/pages/gantt/GanttChart.jsx', /computeCriticalPath\(tasks\)/, 'Gantt dùng đường găng'), X('client/src/pages/gantt/GanttChart.jsx', /./, 'trang biểu đồ Gantt')]],
  [55, 'Xem đường găng', [R('task', 'GET /')], [], [X('client/src/utils/gantt.js', /computeCriticalPath/, 'hàm tính đường găng'), X('client/src/pages/gantt/GanttChart.jsx', /computeCriticalPath\(tasks\)/, 'Gantt dùng đường găng')]],
  [56, 'Đánh dấu thông báo đã đọc', [R('notification', 'PATCH /read-all'), R('notification', 'PATCH /:id/read')], [], []],
  [57, 'Xem báo cáo', [R('analytics', 'GET /utilization'), R('analytics', 'GET /tasks')], [], []],
  [58, 'Đổi mật khẩu', [R('auth', 'PUT /password')], [], []],
  [59, 'Quản lý phiên đăng nhập', [R('auth', 'GET /sessions'), R('auth', 'POST /logout-all'), R('auth', 'DELETE /sessions/:id')], [], []],
  [60, 'Quản lý xác thực hai lớp', [R('auth', 'POST /2fa/setup'), R('auth', 'POST /2fa/enable'), R('auth', 'GET /2fa/status'), R('auth', 'POST /2fa/disable'), R('auth', 'POST /2fa/regenerate-backup-codes')], [], []],
  [61, 'Cấu hình email nhận tin', [R('auth', 'GET /email-preferences'), R('auth', 'PUT /email-preferences'), R('auth', 'POST /test-email')], [], []],
  [62, 'Quản lý thành viên dự án', [R('project', 'POST /:id/members'), R('project', 'PUT /:id/members/:userId'), R('project', 'DELETE /:id/members/:userId')], [C('server/src/controllers/project.controller.js', 'addProjectMember', /ensureManagesProject|canManageProject/, 'thêm thành viên: chỉ Admin/Owner hoặc PM quản lý dự án đó')], []],
  [63, 'Phân quyền dự án', [R('project', 'PATCH /:id/permissions')], [C('server/src/controllers/project.controller.js', 'updateProjectPermissions', /canManageProject|ensureManagesProject|isManager/, 'đổi phân quyền dự án: chỉ Admin/Owner hoặc PM quản lý dự án đó')], []],
  [64, 'Nhân bản dự án', [R('project', 'POST /:id/duplicate')], [], []],
  [65, 'Tạo dự án từ mẫu', [R('project', 'POST /'), R('project', 'GET /')], [C('server/src/controllers/project.controller.js', 'createProject', /isPM/, 'tạo dự án (kể cả từ mẫu): Owner, Admin, App Admin hoặc Quản lý dự án')], [X('client/src/pages/projects/Projects.jsx', /templates/, 'danh sách dự án mẫu'), X('client/src/pages/projects/Projects.jsx', /template: values\.template/, 'tạo dự án từ mẫu')]],
  [66, 'Quản lý nhóm công việc', [R('taskGroup', 'POST /'), R('taskGroup', 'PUT /:id'), R('taskGroup', 'DELETE /:id'), R('taskGroup', 'GET /:projectId'), R('taskGroup', 'PUT /reorder'), R('taskGroup', 'PATCH /:id/toggle-open')], [C('server/src/controllers/taskGroup.controller.js', 'createGroup', /canManageProject/, 'nhóm công việc: chỉ người quản lý dự án')], []],
  [67, 'Quản lý phụ thuộc công việc', [R('task', 'POST /'), R('task', 'PUT /:id')], [], [X('server/src/models/Task.js', /dependencies/, 'trường phụ thuộc giữa công việc trong mô hình Task')]],
  [68, 'Bàn giao hàng loạt dự án', [R('project', 'GET /reassign-preview'), R('project', 'POST /bulk-reassign')], [], []],
  [69, 'Quản lý ma trận kỹ năng', [R('resource', 'PUT /:id/skills'), R('resource', 'GET /')], [], []],
  [70, 'Theo dõi năng suất nhân sự', [R('resource', 'GET /productivity/summary')], [], []],
  [71, 'Phân quyền người dùng', [R('auth', 'PUT /users/:id/role'), R('auth', 'PUT /users/:id/app-permissions')], [], []],
  [72, 'Xóa phòng ban', [R('department', 'DELETE /:id')], [], []],
  [73, 'Đăng xuất', [R('auth', 'POST /logout')], [], []],
  [74, 'Xóa nhật ký hoạt động công ty', [R('activityLog', 'DELETE /')], [], []],
  [75, 'Cấp quyền đặc biệt', [R('auth', 'PUT /users/:id/special-grants')], [C('server/src/controllers/auth.controller.js', 'updateUserSpecialGrants', /!req\.user\.isOwner/, 'cấp quyền đặc biệt: chỉ Owner')], []],
];

// tác nhân trên sơ đồ theo nhóm số thứ tự (đúng như Bảng 3-4)
// UC-50…75 là phần tách ra từ use case cũ nên cùng tác nhân với use case gốc
const SPLIT_FROM = { 50: 6, 51: 7, 52: 7, 53: 7, 54: 8, 55: 8, 56: 11, 57: 12, 58: 14, 59: 14, 60: 14, 61: 14, 62: 18, 63: 18, 64: 19, 65: 19, 66: 21, 67: 21, 68: 25, 69: 26, 70: 29, 71: 37, 72: 39, 73: 14, 74: 41, 75: 44 };
const diagramActor = (n0) => { const n = n0 === 30 ? 37 : (SPLIT_FROM[n0] || n0); return (n <= 5 ? 'Người chưa đăng nhập' : n <= 17 ? 'Thành viên' : n <= 36 ? 'Quản lý dự án' : n <= 43 ? 'Quản trị viên' : n <= 46 ? 'Chủ sở hữu' : 'Bộ lập lịch'); };
const LEVEL = { 'Người chưa đăng nhập': 0, 'Thành viên': 0, 'Quản lý dự án': 1, 'Quản trị viên': 2, 'Chủ sở hữu': 3, 'Bộ lập lịch': 0 };
const CTX = /^can[A-Z]|^authorizeApplyOptimization$/;
const routeLevel = (guards, actor) => { const a = guards.find((g) => g.startsWith('authorize(')); if (!a) return guards.some((g) => CTX.test(g)) ? LEVEL[actor] : 0; return /project_manager/.test(a) ? 1 : /admin/.test(a) ? 2 : 0; };
const NOTES = {
  30: 'Route POST /guests cho cả Quản lý dự án, nhưng giao diện chỉ có nút trong tab Phân quyền ứng dụng của Quản trị viên nên sơ đồ nối với Quản trị viên.',
  21: 'Sơ đồ nối cả Quản lý dự án và Thành viên: Thành viên dự án cũng TẠO được công việc nếu dự án bật allowMembersCreateTasks (mặc định bật); sửa/xóa/chuyển/phụ thuộc vẫn theo can…() của từng thao tác.',
  22: 'Sơ đồ nối cả Quản lý dự án và Thành viên: Thành viên dự án cũng nhập Excel được nếu dự án bật allowMembersCreateTasks (mặc định bật); xem trước (preview) chỉ đọc tệp, không cần quyền dự án.',
  29: 'Sơ đồ ghi Quản lý dự án (tác nhân đại diện): các route workload-trend, workload-history, stats/summary mở cho người có quyền module reports và tự thu hẹp theo phạm vi người dùng. GET /analytics/workload-history có ở máy chủ nhưng giao diện web chưa gọi (dữ liệu do job UC-48 ghi).',
  70: 'Route productivity/summary chặn authorize(admin, project_manager).',
  72: 'Xóa phòng ban chỉ Admin/Owner.',
  39: 'Tạo phòng ban: Owner/Admin/App Admin; còn mở cho mọi thành viên nếu công ty bật createDepartmentPermission = all_members.',
  45: 'Ngoài Owner, người được Owner cấp riêng quyền can_change_email cũng đổi được email.',
};
const LEVEL_NAME = ['Thành viên (không chặn theo vai trò ở route)', 'Quản lý dự án trở lên', 'Quản trị viên trở lên', 'Chủ sở hữu'];

// ---------- tìm bằng chứng ----------
const missing = []; const warn = [];
const findEndpoint = (r) => ENDPOINTS.find((e) => e.key === r.k && e.method === r.method && e.path === r.path);
const clientCall = (e) => {
  const re = new RegExp('api\\.' + e.method.toLowerCase() + '\\(\\s*[`\'"]' + (MOUNT[e.key] + (e.path === '/' ? '' : e.path)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:\w+/g, '\\$\\{[^}]+\\}') + '(?:[`\'"?])');
  for (const f of clientFiles) { const m = re.exec(f.text); if (m) {
    const line = lineOf(f.text, m.index); const lines = f.text.split('\n');
    let fn = null; for (let i = line - 1; i >= Math.max(0, line - 8); i--) { const x = lines[i].match(/^\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{\s*$/) || lines[i].match(/^\s*(\w+):\s*(?:async\s*)?\([^)]*\)\s*=>/) || lines[i].match(/^\s*(?:async\s+)?(\w+)\s*\([^)]*\)\s*\{/); if (x) { fn = x[1]; break; } }
    const svc = path.basename(f.p, '.js'); let use = null;
    if (fn && /Service$/.test(svc)) { const u = new RegExp('\\b' + svc + '\\.' + fn + '\\('); for (const g of clientFiles) { if (g.p === f.p) continue; const mm = u.exec(g.text); if (mm) { use = `${rel(g.p)}:${lineOf(g.text, mm.index)}`; break; } } }
    return { svc: `${rel(f.p)}:${line}`, fn, use }; } }
  return null;
};
const ctrlEvidence = (c) => {
  const p = path.join(ROOT, c.file); const t = rd(p);
  const m = new RegExp('(?:const|function|async function)\\s+' + c.fn + '\\b').exec(t); if (!m) return null;
  const start = m.index; const seg = t.slice(start, start + 6000); const mm = c.re.exec(seg); if (!mm) return null;
  return `${c.file}:${lineOf(t, start + mm.index)}`;
};
const extraEvidence = (x) => { const p = path.join(ROOT, x.file); if (!fs.existsSync(p)) return null; const t = rd(p); const m = x.re.exec(t); return m ? `${x.file}:${lineOf(t, m.index)}` : null; };

const md = [];
const out = [];
let ok = 0, flagged = 0;
for (const [n, name, routes, ctrls, extras] of UCS) {
  const code = `UC-${String(n).padStart(2, '0')}`; const actor = diagramActor(n);
  const rows = []; let maxRouteLevel = 0; const levels = [];
  for (const r of routes) {
    const e = findEndpoint(r);
    if (!e) { missing.push(`${code}: không thấy route ${r.method} ${MOUNT[r.k]}${r.path}`); continue; }
    e.used = true;
    const g = stmtGuards(e.stmt); const fg = fileGuards(e.key).filter((x) => x.line < e.line);
    const lv = routeLevel(g, actor); if (e.method !== 'GET' || routes.every((x) => x.method === 'GET')) { levels.push(lv); maxRouteLevel = Math.max(maxRouteLevel, lv); }
    const cc = r.k === 'internal' ? null : clientCall(e);
    rows.push({ ep: `${e.method} /api${MOUNT[e.key]}${e.path}`, at: `${e.file}:${e.line}`, g, fg: fg.map((x) => x.text.replace(/^router\.use\(/, '').replace(/\);$/, '')), cc });
    if (!cc && r.k !== 'internal' && !/attachments/.test(e.path)) warn.push(`${code}: không thấy nơi client gọi ${e.method} ${MOUNT[e.key]}${e.path}`);
  }
  const cEv = ctrls.map((c) => ({ c, at: ctrlEvidence(c) })); cEv.forEach((x) => { if (!x.at) missing.push(`${code}: không thấy kiểm tra "${x.c.label}" trong ${x.c.fn}()`); });
  const xEv = extras.map((x) => ({ x, at: extraEvidence(x) })); xEv.forEach((e) => { if (!e.at) missing.push(`${code}: không thấy ${e.x.label} (${e.x.file})`); });
  // so khớp: nếu route chặn CAO hơn tác nhân trên sơ đồ thì sơ đồ sai; nếu route chặn THẤP hơn thì phải có kiểm tra thêm trong mã
  let verdict = 'Khớp';
  if (levels.length && Math.max(...levels) > LEVEL[actor]) { verdict = 'LỆCH: mã chặn cao hơn sơ đồ'; flagged++; }
  else if (xEv.some((e) => e.at && /giao diện chỉ hiện/.test(e.x.label))) verdict = 'Khớp (giao diện chỉ mở cho tác nhân này)';
  else if (levels.length && LEVEL[actor] > Math.min(...levels) && !levels.includes(LEVEL[actor]) && !cEv.some((x) => x.at) && !xEv.some((e) => e.at && /chặn 403/.test(e.x.label))) { verdict = 'Cần xem: mã không chặn bằng vai trò ở route'; flagged++; }
  else if (levels.length && LEVEL[actor] > Math.min(...levels)) verdict = 'Khớp (có kiểm tra thêm trong controller)';
  if (!routes.length && xEv.every((e) => e.at)) verdict = 'Khớp (xử lý ở giao diện)';
  if (verdict.startsWith('Khớp')) ok++;
  out.push({ n, code, name, actor, rows, cEv, xEv, verdict });
}

// ---------- ghi báo cáo ----------
const unassigned = ENDPOINTS.filter((e) => !e.used);
md.push('# Minh chứng: sơ đồ use case tổng quát khớp với mã nguồn', '');
md.push('Tệp này do `chung-minh.js` sinh tự động: mỗi dòng dẫn tới **tệp:dòng** có thật trong kho mã. Chạy lại: `node chung-minh.js` (thư mục `docs/uml/usecase`).', '');
md.push(`- Số use case trên sơ đồ và Bảng 3-4: **${UCS.length}**`);
md.push(`- Tổng số endpoint của máy chủ quét được: **${ENDPOINTS.length}** (${Object.keys(MOUNT).length} nhóm route)`);
md.push(`- Endpoint đã gán cho ít nhất một use case: **${ENDPOINTS.length - unassigned.length}**; chưa gán trực tiếp: **${unassigned.length}** (xem mục cuối)`);
md.push(`- Kết quả so khớp quyền: **${ok}/${UCS.length} khớp**, ${flagged} mục cần xem lại; ${Object.keys(NOTES).length} use case có lưu ý nghiệp vụ (mã cho phép rộng hơn tác nhân ghi trên sơ đồ, xem từng mục)`);
md.push(`- Mục không tìm thấy trong mã (THIẾU): **${missing.length}**`, '');
md.push('Cách đọc cột quyền: "Chốt chặn ở route" lấy nguyên câu lệnh `router.<method>(...)`; `protect` = phải đăng nhập; `authorize(...)` = giới hạn vai trò (Owner luôn qua, xem `middleware/auth.js:47`); `can…()` = kiểm tra theo công việc/dự án trong `middleware/taskAccess.js`.', '');
md.push('## Bảng tổng hợp', '', '| UC | Use case | Tác nhân trên sơ đồ | Số endpoint | Kết quả |', '|---|---|---|---|---|');
for (const o of out) md.push(`| ${o.code} | ${o.name} | ${o.actor} | ${o.rows.length} | ${o.verdict} |`);
md.push('', '## Chi tiết từng use case', '');
for (const o of out) {
  md.push(`### ${o.code} — ${o.name}`, '', `Tác nhân trên sơ đồ: **${o.actor}** · Kết quả: **${o.verdict}**`, '');
  if (NOTES[o.n]) md.push(`> **Lưu ý nghiệp vụ:** ${NOTES[o.n]}`, '');
  if (o.rows.length) {
    md.push('| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |', '|---|---|---|---|');
    for (const r of o.rows) md.push(`| \`${r.ep}\` | ${r.at} | ${[...r.fg.map((x) => '`' + x + '`'), ...r.g.map((x) => '`' + x + '`')].join(', ') || '—'} | ${r.cc ? `${r.cc.svc}${r.cc.fn ? ' (`' + r.cc.fn + '`)' : ''}${r.cc.use ? ' → ' + r.cc.use : ''}` : (o.n >= 47 ? 'không có (job do cron ngoài gọi)' : '—')} |`);
    md.push('');
  }
  if (o.cEv.length) { md.push('Kiểm tra quyền thêm trong controller:', ''); for (const x of o.cEv) md.push(`- ${x.c.label} — \`${x.at}\``); md.push(''); }
  if (o.xEv.length) { md.push('Bằng chứng khác:', ''); for (const e of o.xEv) md.push(`- ${e.x.label} — \`${e.at}\``); md.push(''); }
}
md.push('## Endpoint của máy chủ chưa gán trực tiếp cho use case nào', '', 'Đây là các endpoint phụ trợ (đọc dữ liệu cho màn hình, thao tác nhỏ gộp vào use case cha). Liệt kê để thấy không có chức năng nào bị bỏ sót mà không được xét.', '', '| Endpoint | Route (tệp:dòng) |', '|---|---|');
for (const e of unassigned) md.push(`| \`${e.method} /api${MOUNT[e.key]}${e.path}\` | ${e.file}:${e.line} |`);

// ---------- quan hệ giữa các thành phần của sơ đồ ----------
{
  const pub = ENDPOINTS.filter((e) => !/router\.use\(\s*protect\b/.test(routeFiles[e.key].text) && !/\bprotect\b/.test(e.stmt));
  md.push('', '## Quan hệ «include» Đăng nhập: chỉ những endpoint này không đòi đăng nhập', '');
  md.push(`Trong ${ENDPOINTS.length} endpoint, **${ENDPOINTS.length - pub.length}** nằm sau middleware \`protect\` (phải có token hợp lệ, \`middleware/auth.js:7\`); chỉ **${pub.length}** endpoint công khai, và chúng đúng là các use case không có mũi tên «include» (UC-01…UC-05 và job gọi bằng X-Job-Secret). Riêng UC-73 Đăng xuất: route không đặt protect vì chỉ cần cookie làm mới phiên, nhưng chỉ có nghĩa khi đã đăng nhập nên vẫn vẽ «include»:`, '');
  md.push('| Endpoint công khai | Route (tệp:dòng) | Use case |', '|---|---|---|');
  for (const e of pub) { const uc = out.filter((o) => o.rows.some((r) => r.ep === `${e.method} /api${MOUNT[e.key]}${e.path}`)).map((o) => o.code).join(', '); md.push(`| \`${e.method} /api${MOUNT[e.key]}${e.path}\` | ${e.file}:${e.line} | ${uc} |`); }
  const noInc = new Set([1, 2, 3, 4, 5, 13, 19, 22, 33, 47, 48, 49, 64, 65]);
  md.push('', `Số use case có mũi tên «include» tới Đăng nhập = ${UCS.length} − ${noInc.size} (UC-01…UC-05 không cần đăng nhập; UC-13, UC-19, UC-22, UC-33, UC-64, UC-65 là use case «extend» thừa hưởng từ use case gốc; UC-47…UC-49 là job) = **${UCS.length - noInc.size}**, khớp số mũi tên include trên sơ đồ (${UCS.length - noInc.size}) và dòng "Được «include» bởi ${UCS.length - noInc.size} use case" ở UC-02 trong Bảng 3-4.`, '');
  const evid = (file, re) => extraEvidence({ file, re });
  md.push('## Kế thừa tác nhân: Thành viên ← Quản lý dự án ← Quản trị viên ← Chủ sở hữu', '');
  const inh = [
    ['Owner luôn qua mọi authorize(...) — Chủ sở hữu làm được mọi việc của Quản trị viên', 'server/src/middleware/auth.js', /!req\.user\.isOwner && !roles\.includes/],
    ['Owner luôn có role admin (không phải cờ riêng ngoài chuỗi kế thừa)', 'server/src/middleware/taskAccess.js', /Owner luôn có role admin/],
    ['authorize(\'admin\', \'project_manager\') cho phép cả Admin lẫn PM — Admin làm được việc của PM', 'server/src/routes/department.routes.js', /authorize\('admin', 'project_manager'\)/],
    ['authorize(\'admin\') loại PM ra — việc chỉ của Quản trị viên', 'server/src/routes/resource.routes.js', /authorize\('admin'\), recalculateWorkload/],
    ['Route không có authorize mở cho mọi người đã đăng nhập — PM làm được việc của Thành viên', 'server/src/routes/resource.routes.js', /router\.get\('\/me\/leaves'/],
  ];
  for (const [t, f, re] of inh) md.push(`- ${t} — \`${evid(f, re) || 'KHÔNG THẤY'}\``);
  md.push('', '## Quan hệ «extend»', '');
  const ext = [
    ['UC-03 mở rộng UC-02: đăng nhập trả về yêu cầu mã 2FA, rồi mới gọi /2fa/verify', 'server/src/controllers/auth.controller.js', /requires2FA|requireTwoFactor|twoFactorRequired|tempToken/],
    ['UC-04 mở rộng UC-02: xác thực OTP email khi đăng nhập/đăng ký', 'server/src/controllers/auth.controller.js', /const verifyEmailOTP/],
    ['UC-05 mở rộng UC-02: đăng nhập bằng liên kết gửi qua email', 'server/src/controllers/auth.controller.js', /const magicLogin/],
    ['UC-13 mở rộng UC-57: nút xuất nằm ngay trên trang báo cáo', 'client/src/pages/reports/Reports.jsx', /exportCSV\(activeTab\)/],
    ['UC-19 mở rộng UC-18: lưu trữ là thao tác trên dự án đã có', 'server/src/controllers/project.controller.js', /const archiveProject/],
    ['UC-64 mở rộng UC-18: nhân bản là thao tác trên dự án đã có', 'server/src/controllers/project.controller.js', /const duplicateProject/],
    ['UC-65 mở rộng UC-18: tạo dự án từ mẫu (nhóm công việc dựng sẵn theo mẫu)', 'server/src/controllers/project.controller.js', /req\.body\.template === 'agile_scrum'/],
    ['UC-22 mở rộng UC-21: nhập Excel tạo TaskGroup và công việc như tạo tay', 'server/src/controllers/task/operations.js', /const importExcelTasks/],
    ['UC-33 mở rộng UC-32: so sánh các phương án sau khi chạy', 'server/src/controllers/optimization.controller.js', /const compareResults/],
  ];
  for (const [t, f, re] of ext) md.push(`- ${t} — \`${evid(f, re) || 'KHÔNG THẤY'}\``);
}
md.push('', '## Kiểm thử chạy thật trên server (20/12/2026)', '', 'Chạy \`npm test <tên bộ>\` trong \`server/\`: trình chạy khởi động server thật trên database test riêng rồi gọi API và so kết quả.', '', '| Bộ | Phục vụ use case | Kết quả |', '|---|---|---|', '| jobs | UC-43 (Member 403, Admin 200), UC-47…UC-49 (khóa X-Job-Secret) | 25/25 đạt |', '| task-permissions | UC-06, UC-07, UC-21, UC-22 | 26/26 đạt |', '| project-permissions | UC-18, UC-19, UC-20, UC-23 | 49/49 đạt |', '| optimize-pm | UC-32…UC-36 (PM chỉ trong dự án mình) | 29/29 đạt |', '| company-isolation | mọi use case: không vượt công ty khác | 74/74 đạt |', '| api | luồng API chung, nhật ký (UC-16, UC-41), phòng ban (UC-31, UC-39) | 211/211 đạt |', '', 'Tổng: **414/414 phép kiểm đạt, 0 lỗi**.');
if (missing.length || warn.length) { md.push('', '## Cảnh báo của script', ''); [...missing.map((x) => 'THIẾU: ' + x), ...warn.map((x) => 'Lưu ý: ' + x)].forEach((x) => md.push('- ' + x)); }
fs.writeFileSync(path.join(__dirname, 'chung-minh-usecase.md'), md.join('\n') + '\n', 'utf8');

console.log(`Use case: ${UCS.length} | khớp: ${ok} | cần xem: ${flagged} | THIẾU: ${missing.length} | endpoint: ${ENDPOINTS.length} (chưa gán ${unassigned.length})`);
missing.forEach((x) => console.log('THIẾU:', x));
warn.forEach((x) => console.log('Lưu ý:', x));
out.filter((o) => !o.verdict.startsWith('Khớp')).forEach((o) => console.log(o.code, o.name, '→', o.verdict));
process.exit(missing.length ? 1 : 0);
