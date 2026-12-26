# Minh chứng: sơ đồ use case tổng quát khớp với mã nguồn

Tệp này do `chung-minh.js` sinh tự động: mỗi dòng dẫn tới **tệp:dòng** có thật trong kho mã. Chạy lại: `node chung-minh.js` (thư mục `docs/uml/usecase`).

- Số use case trên sơ đồ và Bảng 3-4: **75**
- Tổng số endpoint của máy chủ quét được: **154** (14 nhóm route)
- Endpoint đã gán cho ít nhất một use case: **153**; chưa gán trực tiếp: **1** (xem mục cuối)
- Kết quả so khớp quyền: **75/75 khớp**, 0 mục cần xem lại; 8 use case có lưu ý nghiệp vụ (mã cho phép rộng hơn tác nhân ghi trên sơ đồ, xem từng mục)
- Mục không tìm thấy trong mã (THIẾU): **0**

Cách đọc cột quyền: "Chốt chặn ở route" lấy nguyên câu lệnh `router.<method>(...)`; `protect` = phải đăng nhập; `authorize(...)` = giới hạn vai trò (Owner luôn qua, xem `middleware/auth.js:47`); `can…()` = kiểm tra theo công việc/dự án trong `middleware/taskAccess.js`.

## Bảng tổng hợp

| UC | Use case | Tác nhân trên sơ đồ | Số endpoint | Kết quả |
|---|---|---|---|---|
| UC-01 | Đăng ký công ty (tạo Chủ sở hữu) | Người chưa đăng nhập | 1 | Khớp |
| UC-02 | Đăng nhập | Người chưa đăng nhập | 4 | Khớp |
| UC-03 | Xác minh mã xác thực hai lớp | Người chưa đăng nhập | 1 | Khớp |
| UC-04 | Xác thực OTP email (đăng ký, đăng nhập) | Người chưa đăng nhập | 2 | Khớp |
| UC-05 | Đăng nhập bằng liên kết trong email | Người chưa đăng nhập | 1 | Khớp |
| UC-06 | Cập nhật trạng thái công việc được giao | Thành viên | 4 | Khớp |
| UC-07 | Bình luận công việc | Thành viên | 2 | Khớp |
| UC-08 | Xem lịch công việc | Thành viên | 1 | Khớp |
| UC-09 | Đăng ký lịch nghỉ cá nhân | Thành viên | 3 | Khớp |
| UC-10 | Tự đánh giá năng lực kèm minh chứng | Thành viên | 2 | Khớp |
| UC-11 | Xem thông báo | Thành viên | 1 | Khớp |
| UC-12 | Xem dashboard | Thành viên | 3 | Khớp |
| UC-13 | Xuất báo cáo | Thành viên | 0 | Khớp (xử lý ở giao diện) |
| UC-14 | Cập nhật hồ sơ cá nhân | Thành viên | 1 | Khớp |
| UC-15 | Xem báo cáo kết quả theo người | Thành viên | 1 | Khớp |
| UC-16 | Xem nhật ký hoạt động của bản thân | Thành viên | 1 | Khớp |
| UC-17 | Đánh giá kết quả công việc (người được chỉ định) | Thành viên | 2 | Khớp |
| UC-18 | Quản lý dự án | Quản lý dự án | 8 | Khớp (có kiểm tra thêm trong controller) |
| UC-19 | Lưu trữ dự án | Quản lý dự án | 2 | Khớp (có kiểm tra thêm trong controller) |
| UC-20 | Quản lý trường dữ liệu tùy chỉnh của dự án | Quản lý dự án | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-21 | Quản lý công việc | Quản lý dự án | 9 | Khớp |
| UC-22 | Nhập công việc từ Excel | Quản lý dự án | 3 | Khớp (có kiểm tra thêm trong controller) |
| UC-23 | Quản lý công việc lặp | Quản lý dự án | 6 | Khớp (có kiểm tra thêm trong controller) |
| UC-24 | Điều chỉnh lịch trên biểu đồ Gantt | Quản lý dự án | 1 | Khớp |
| UC-25 | Bàn giao hàng loạt công việc | Quản lý dự án | 2 | Khớp |
| UC-26 | Quản lý nhân sự | Quản lý dự án | 4 | Khớp |
| UC-27 | Nhập nhân sự từ tệp CSV | Quản lý dự án | 1 | Khớp |
| UC-28 | Duyệt hoặc trả lại đánh giá năng lực | Quản lý dự án | 3 | Khớp |
| UC-29 | Theo dõi tải nhân sự | Quản lý dự án | 3 | Khớp (có kiểm tra thêm trong controller) |
| UC-30 | Tạo tài khoản khách mời | Quản trị viên | 2 | Khớp (giao diện chỉ mở cho tác nhân này) |
| UC-31 | Sửa phòng ban | Quản lý dự án | 3 | Khớp |
| UC-32 | Chạy tối ưu hóa phân bổ | Quản lý dự án | 4 | Khớp (có kiểm tra thêm trong controller) |
| UC-33 | So sánh các phương án | Quản lý dự án | 4 | Khớp (có kiểm tra thêm trong controller) |
| UC-34 | Chạy benchmark so sánh thuật toán | Quản lý dự án | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-35 | Áp dụng phương án (có xem trước) | Quản lý dự án | 2 | Khớp |
| UC-36 | Hoàn tác phương án | Quản lý dự án | 1 | Khớp |
| UC-37 | Quản lý người dùng | Quản trị viên | 5 | Khớp |
| UC-38 | Đặt lại mật khẩu cho người dùng | Quản trị viên | 1 | Khớp |
| UC-39 | Tạo phòng ban | Quản trị viên | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-40 | Xóa nhân sự | Quản trị viên | 1 | Khớp |
| UC-41 | Xem nhật ký hoạt động công ty | Quản trị viên | 2 | Khớp (có kiểm tra thêm trong controller) |
| UC-42 | Cấu hình công ty | Quản trị viên | 2 | Khớp (có kiểm tra thêm trong controller) |
| UC-43 | Xem trạng thái job định kỳ | Quản trị viên | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-44 | Phong quản trị viên | Chủ sở hữu | 3 | Khớp (có kiểm tra thêm trong controller) |
| UC-45 | Đổi email tài khoản | Chủ sở hữu | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-46 | Tắt xác thực hai lớp của người khác | Chủ sở hữu | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-47 | Sinh công việc lặp tự động | Bộ lập lịch | 1 | Khớp |
| UC-48 | Chụp tải hằng ngày của nhân sự | Bộ lập lịch | 1 | Khớp |
| UC-49 | Gửi bản tin tổng hợp đầu ngày | Bộ lập lịch | 1 | Khớp |
| UC-50 | Báo cáo kết quả công việc được giao | Thành viên | 1 | Khớp |
| UC-51 | Đính kèm tệp vào công việc | Thành viên | 4 | Khớp |
| UC-52 | Quản lý checklist công việc | Thành viên | 3 | Khớp |
| UC-53 | Theo dõi công việc | Thành viên | 2 | Khớp |
| UC-54 | Xem biểu đồ Gantt | Thành viên | 1 | Khớp |
| UC-55 | Xem đường găng | Thành viên | 1 | Khớp |
| UC-56 | Đánh dấu thông báo đã đọc | Thành viên | 2 | Khớp |
| UC-57 | Xem báo cáo | Thành viên | 2 | Khớp |
| UC-58 | Đổi mật khẩu | Thành viên | 1 | Khớp |
| UC-59 | Quản lý phiên đăng nhập | Thành viên | 3 | Khớp |
| UC-60 | Quản lý xác thực hai lớp | Thành viên | 5 | Khớp |
| UC-61 | Cấu hình email nhận tin | Thành viên | 3 | Khớp |
| UC-62 | Quản lý thành viên dự án | Quản lý dự án | 3 | Khớp (có kiểm tra thêm trong controller) |
| UC-63 | Phân quyền dự án | Quản lý dự án | 1 | Khớp (có kiểm tra thêm trong controller) |
| UC-64 | Nhân bản dự án | Quản lý dự án | 1 | Khớp |
| UC-65 | Tạo dự án từ mẫu | Quản lý dự án | 2 | Khớp (có kiểm tra thêm trong controller) |
| UC-66 | Quản lý nhóm công việc | Quản lý dự án | 6 | Khớp (có kiểm tra thêm trong controller) |
| UC-67 | Quản lý phụ thuộc công việc | Quản lý dự án | 2 | Khớp |
| UC-68 | Bàn giao hàng loạt dự án | Quản lý dự án | 2 | Khớp |
| UC-69 | Quản lý ma trận kỹ năng | Quản lý dự án | 2 | Khớp |
| UC-70 | Theo dõi năng suất nhân sự | Quản lý dự án | 1 | Khớp |
| UC-71 | Phân quyền người dùng | Quản trị viên | 2 | Khớp |
| UC-72 | Xóa phòng ban | Quản trị viên | 1 | Khớp |
| UC-73 | Đăng xuất | Thành viên | 1 | Khớp |
| UC-74 | Xóa nhật ký hoạt động công ty | Quản trị viên | 1 | Khớp |
| UC-75 | Cấp quyền đặc biệt | Chủ sở hữu | 1 | Khớp (có kiểm tra thêm trong controller) |

## Chi tiết từng use case

### UC-01 — Đăng ký công ty (tạo Chủ sở hữu)

Tác nhân trên sơ đồ: **Người chưa đăng nhập** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/register` | server/src/routes/auth.routes.js:126 | `authLimiter` | client/src/services/authService.js:8 (`register`) → client/src/context/AuthContext.jsx:62 |

Kiểm tra quyền thêm trong controller:

- tài khoản đăng ký đầu tiên của công ty được đặt isOwner: true — `server/src/controllers/auth.controller.js:220`

### UC-02 — Đăng nhập

Tác nhân trên sơ đồ: **Người chưa đăng nhập** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/login` | server/src/routes/auth.routes.js:127 | `authLimiter` | client/src/services/authService.js:16 (`login`) → client/src/context/AuthContext.jsx:90 |
| `POST /api/auth/refresh` | server/src/routes/auth.routes.js:134 | — | client/src/services/authService.js:57 (`refresh`) → client/src/context/AuthContext.jsx:44 |
| `GET /api/auth/me` | server/src/routes/auth.routes.js:138 | — | client/src/services/authService.js:24 (`getMe`) → client/src/context/AuthContext.jsx:30 |
| `GET /api/auth/permissions/matrix` | server/src/routes/auth.routes.js:174 | — | client/src/services/authService.js:153 (`getPermissionsMatrix`) → client/src/components/settings/AppPermissionsTab.jsx:140 |

### UC-03 — Xác minh mã xác thực hai lớp

Tác nhân trên sơ đồ: **Người chưa đăng nhập** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/2fa/verify` | server/src/routes/auth.routes.js:131 | `authLimiter` | client/src/services/authService.js:269 (`verify2FALogin`) → client/src/context/AuthContext.jsx:130 |

### UC-04 — Xác thực OTP email (đăng ký, đăng nhập)

Tác nhân trên sơ đồ: **Người chưa đăng nhập** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/email-otp/verify` | server/src/routes/auth.routes.js:128 | `authLimiter` | client/src/services/authService.js:277 (`verifyEmailOTP`) → client/src/context/AuthContext.jsx:151 |
| `POST /api/auth/email-otp/resend` | server/src/routes/auth.routes.js:129 | `authLimiter` | client/src/services/authService.js:285 (`resendEmailOTP`) → client/src/context/AuthContext.jsx:170 |

### UC-05 — Đăng nhập bằng liên kết trong email

Tác nhân trên sơ đồ: **Người chưa đăng nhập** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/magic-login` | server/src/routes/auth.routes.js:130 | `authLimiter` | client/src/services/authService.js:293 (`magicLogin`) → client/src/context/AuthContext.jsx:192 |

Bằng chứng khác:

- trang nhận liên kết đăng nhập — `client/src/pages/auth/MagicLogin.jsx:12`

### UC-06 — Cập nhật trạng thái công việc được giao

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PATCH /api/tasks/:id/status` | server/src/routes/task.routes.js:219 | `protect`, `requireAppPermission('tasks')`, `canUpdateTaskStatus()` | client/src/services/taskService.js:46 (`updateStatus`) → client/src/components/tasks/RemindersDrawer.jsx:143 |
| `PATCH /api/tasks/:id/complete` | server/src/routes/task.routes.js:222 | `protect`, `requireAppPermission('tasks')`, `canCompleteTask()` | client/src/services/taskService.js:110 (`complete`) → client/src/components/tasks/TaskWorkflowActions.jsx:56 |
| `GET /api/tasks/:id` | server/src/routes/task.routes.js:205 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:33 (`getById`) → client/src/components/tasks/TaskDetailDrawer.jsx:347 |
| `GET /api/tasks/reminders` | server/src/routes/task.routes.js:193 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:129 (`getReminders`) → client/src/components/layout/Header.jsx:117 |

### UC-07 — Bình luận công việc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/comments` | server/src/routes/task.routes.js:245 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:55 (`addComment`) → client/src/components/tasks/TaskDetailDrawer.jsx:404 |
| `DELETE /api/tasks/:id/comments/:commentId` | server/src/routes/task.routes.js:246 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:58 (`deleteComment`) → client/src/components/tasks/TaskDetailDrawer.jsx:417 |

### UC-08 — Xem lịch công việc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/tasks/` | server/src/routes/task.routes.js:204 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:12 (`getAll`) |

Bằng chứng khác:

- trang lịch — `client/src/pages/calendar/CalendarPage.jsx:1`

### UC-09 — Đăng ký lịch nghỉ cá nhân

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/resources/me/leaves` | server/src/routes/resource.routes.js:216 | `protect` | client/src/services/resourceService.js:37 (`getMyLeaves`) → client/src/components/settings/MyLeavesCard.jsx:57 |
| `POST /api/resources/me/leaves` | server/src/routes/resource.routes.js:217 | `protect` | client/src/services/resourceService.js:41 (`addMyLeave`) → client/src/components/settings/MyLeavesCard.jsx:88 |
| `DELETE /api/resources/me/leaves/:leaveId` | server/src/routes/resource.routes.js:218 | `protect` | client/src/services/resourceService.js:63 (`deleteMyLeave`) → client/src/components/settings/MyLeavesCard.jsx:108 |

### UC-10 — Tự đánh giá năng lực kèm minh chứng

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/resources/me/evaluation` | server/src/routes/resource.routes.js:224 | `protect` | client/src/services/resourceService.js:49 (`getMyEvaluation`) → client/src/components/settings/MySkillAssessmentTab.jsx:20 |
| `PUT /api/resources/my-evaluation` | server/src/routes/resource.routes.js:225 | `protect` | client/src/services/resourceService.js:45 (`selfEvaluate`) → client/src/components/settings/MySkillAssessmentTab.jsx:34 |

### UC-11 — Xem thông báo

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/notifications/` | server/src/routes/notification.routes.js:16 | `protect` | client/src/services/notificationService.js:5 (`getNotifications`) → client/src/context/SocketContext.jsx:23 |

### UC-12 — Xem dashboard

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/analytics/dashboard` | server/src/routes/analytics.routes.js:20 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:5 (`getDashboard`) → client/src/pages/dashboard/Dashboard.jsx:41 |
| `GET /api/tasks/stats/summary` | server/src/routes/task.routes.js:186 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:29 (`getSummary`) |
| `GET /api/projects/stats/summary` | server/src/routes/project.routes.js:188 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:9 (`getSummary`) |

### UC-13 — Xuất báo cáo

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp (xử lý ở giao diện)**

Bằng chứng khác:

- xuất CSV ngay trên trình duyệt — `client/src/pages/reports/Reports.jsx:160`
- xuất PDF bằng hộp thoại in — `client/src/components/reports/ExecutiveReportModal.jsx:41`

### UC-14 — Cập nhật hồ sơ cá nhân

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/profile` | server/src/routes/auth.routes.js:141 | — | client/src/services/authService.js:40 (`updateProfile`) → client/src/context/AuthContext.jsx:226 |

### UC-15 — Xem báo cáo kết quả theo người

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/analytics/performance` | server/src/routes/analytics.routes.js:24 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:23 (`getPerformance`) → client/src/components/reports/PerformanceReport.jsx:35 |

Kiểm tra quyền thêm trong controller:

- phạm vi toàn công ty chỉ Owner/Admin; còn lại xem phạm vi của mình — `server/src/controllers/analytics.controller.js:710`

Bằng chứng khác:

- màn hình báo cáo theo người — `client/src/components/reports/PerformanceReport.jsx:13`

### UC-16 — Xem nhật ký hoạt động của bản thân

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/activity-logs/` | server/src/routes/activityLog.routes.js:13 | `protect` | client/src/services/activityLogService.js:5 (`getAll`) → client/src/pages/activity-logs/ActivityLogs.jsx:144 |

Kiểm tra quyền thêm trong controller:

- không phải Admin/Owner thì chỉ thấy nhật ký của chính mình — `server/src/controllers/activityLog.controller.js:36`

### UC-17 — Đánh giá kết quả công việc (người được chỉ định)

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/review` | server/src/routes/task.routes.js:223 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:113 (`review`) → client/src/components/tasks/PendingReviewDrawer.jsx:80 |
| `GET /api/tasks/pending-review` | server/src/routes/task.routes.js:197 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:116 (`getPendingReviews`) → client/src/components/tasks/PendingReviewDrawer.jsx:51 |

Bằng chứng khác:

- hàng đợi chờ duyệt — `client/src/components/tasks/PendingReviewDrawer.jsx:1`

### UC-18 — Quản lý dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/projects/` | server/src/routes/project.routes.js:193 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:17 (`create`) → client/src/components/common/QuickCreateModal.jsx:88 |
| `PUT /api/projects/:id` | server/src/routes/project.routes.js:194 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:21 (`update`) → client/src/pages/projects/Projects.jsx:319 |
| `DELETE /api/projects/:id` | server/src/routes/project.routes.js:195 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:25 (`remove`) → client/src/pages/projects/Projects.jsx:339 |
| `GET /api/projects/` | server/src/routes/project.routes.js:191 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:5 (`getAll`) → client/src/components/common/GlobalSearchModal.jsx:64 |
| `GET /api/projects/:id` | server/src/routes/project.routes.js:192 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:13 (`getById`) → client/src/components/tasks/TaskResultModal.jsx:38 |
| `PATCH /api/projects/:id/quick-edit` | server/src/routes/project.routes.js:216 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:77 (`quickUpdate`) → client/src/components/projects/QuickEditProjectModal.jsx:83 |
| `PATCH /api/projects/:id/convert-kind` | server/src/routes/project.routes.js:207 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:35 (`convertKind`) → client/src/components/projects/ProjectLifecycleMenu.jsx:76 |
| `GET /api/auth/company-managers` | server/src/routes/auth.routes.js:139 | — | client/src/services/authService.js:32 (`getCompanyManagers`) → client/src/components/settings/MyProfileTab.jsx:46 |

Kiểm tra quyền thêm trong controller:

- tạo dự án: Owner, Admin, App Admin hoặc Quản lý dự án — `server/src/controllers/project.controller.js:305`
- sửa dự án: chỉ Admin/Owner hoặc PM là người quản lý dự án đó — `server/src/controllers/project.controller.js:465`
- hàm kiểm tra quyền quản lý dự án dùng chung — `server/src/controllers/project.controller.js:1055`

### UC-19 — Lưu trữ dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/projects/:id/archive` | server/src/routes/project.routes.js:184 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:32 (`archive`) → client/src/components/projects/ProjectLifecycleMenu.jsx:43 |
| `POST /api/projects/:id/unarchive` | server/src/routes/project.routes.js:185 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:39 (`unarchive`) → client/src/components/projects/ProjectLifecycleMenu.jsx:54 |

Kiểm tra quyền thêm trong controller:

- lưu trữ dự án: Admin/Owner hoặc PM quản lý dự án đó — `server/src/controllers/project.controller.js:1067`

### UC-20 — Quản lý trường dữ liệu tùy chỉnh của dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/projects/:id/custom-fields` | server/src/routes/project.routes.js:204 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:66 (`updateCustomFields`) → client/src/components/projects/ProjectCustomFields.jsx:78 |

Kiểm tra quyền thêm trong controller:

- chỉ Admin/Owner hoặc Quản lý dự án của dự án đó — `server/src/controllers/project.controller.js:1178`

### UC-21 — Quản lý công việc

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

> **Lưu ý nghiệp vụ:** Sơ đồ nối cả Quản lý dự án và Thành viên: Thành viên dự án cũng TẠO được công việc nếu dự án bật allowMembersCreateTasks (mặc định bật); sửa/xóa/chuyển/phụ thuộc vẫn theo can…() của từng thao tác.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/` | server/src/routes/task.routes.js:207 | `protect`, `requireAppPermission('tasks')`, `canCreateTask()` | client/src/services/taskService.js:37 (`create`) → client/src/components/common/QuickCreateModal.jsx:77 |
| `DELETE /api/tasks/:id` | server/src/routes/task.routes.js:225 | `protect`, `requireAppPermission('tasks')`, `canDeleteTask()` | client/src/services/taskService.js:50 (`remove`) → client/src/components/tasks/TaskDetailDrawer.jsx:470 |
| `PUT /api/tasks/:id` | server/src/routes/task.routes.js:210 | `protect`, `requireAppPermission('tasks')`, `canModifyTask({ restrictFields: true })`, `canChangeStatusOnUpdate()` | client/src/services/taskService.js:41 (`update`) → client/src/components/tasks/TaskDetailDrawer.jsx:440 |
| `POST /api/tasks/:id/duplicate` | server/src/routes/task.routes.js:232 | `protect`, `requireAppPermission('tasks')`, `canDuplicateTask()` | client/src/services/taskService.js:93 (`duplicate`) → client/src/components/tasks/DuplicateTaskModal.jsx:89 |
| `PATCH /api/tasks/:id/promote-subtask` | server/src/routes/task.routes.js:235 | `protect`, `requireAppPermission('tasks')`, `canModifyTask()` | client/src/services/taskService.js:96 (`promoteSubtask`) → client/src/components/tasks/TaskDetailDrawer.jsx:296 |
| `PATCH /api/tasks/:id/demote-to-subtask` | server/src/routes/task.routes.js:236 | `protect`, `requireAppPermission('tasks')`, `canModifyTask()` | client/src/services/taskService.js:99 (`demoteToSubtask`) |
| `POST /api/tasks/:id/move` | server/src/routes/task.routes.js:239 | `protect`, `requireAppPermission('tasks')`, `canMoveTask()` | client/src/services/taskService.js:102 (`move`) |
| `GET /api/tasks/:id/subtasks` | server/src/routes/task.routes.js:269 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:82 (`getSubtasks`) → client/src/components/tasks/TaskDetailDrawer.jsx:359 |
| `POST /api/tasks/:id/subtasks` | server/src/routes/task.routes.js:270 | `protect`, `requireAppPermission('tasks')`, `canCreateSubtask()` | client/src/services/taskService.js:85 (`createSubtask`) → client/src/components/tasks/TaskDetailDrawer.jsx:443 |

Bằng chứng khác:

- Thành viên dự án tạo được công việc nếu allowMembersCreateTasks = true — `server/src/middleware/taskAccess.js:182`

### UC-22 — Nhập công việc từ Excel

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

> **Lưu ý nghiệp vụ:** Sơ đồ nối cả Quản lý dự án và Thành viên: Thành viên dự án cũng nhập Excel được nếu dự án bật allowMembersCreateTasks (mặc định bật); xem trước (preview) chỉ đọc tệp, không cần quyền dự án.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/tasks/excel/template` | server/src/routes/task.routes.js:189 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:135 (`downloadExcelTemplate`) → client/src/components/tasks/TaskExcelImportModal.jsx:41 |
| `POST /api/tasks/excel/preview` | server/src/routes/task.routes.js:190 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:138 (`previewExcel`) → client/src/components/tasks/TaskExcelImportModal.jsx:67 |
| `POST /api/tasks/excel/import` | server/src/routes/task.routes.js:191 | `protect`, `requireAppPermission('tasks')`, `canCreateTask()` | client/src/services/taskService.js:143 (`importExcel`) → client/src/components/tasks/TaskExcelImportModal.jsx:98 |

Bằng chứng khác:

- Thành viên dự án tạo được công việc nếu allowMembersCreateTasks = true — `server/src/middleware/taskAccess.js:182`
- mặc định allowMembersCreateTasks = true — `server/src/models/Project.js:171`

### UC-23 — Quản lý công việc lặp

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/recurring-tasks/` | server/src/routes/recurringTask.routes.js:16 | `protect` | client/src/services/recurringTaskService.js:5 (`getAll`) → client/src/components/tasks/RecurringTaskModal.jsx:53 |
| `POST /api/recurring-tasks/` | server/src/routes/recurringTask.routes.js:19 | `protect` | client/src/services/recurringTaskService.js:8 (`create`) → client/src/components/tasks/RecurringTaskModal.jsx:107 |
| `PUT /api/recurring-tasks/:id` | server/src/routes/recurringTask.routes.js:20 | `protect` | client/src/services/recurringTaskService.js:11 (`update`) |
| `DELETE /api/recurring-tasks/:id` | server/src/routes/recurringTask.routes.js:21 | `protect` | client/src/services/recurringTaskService.js:14 (`remove`) → client/src/components/tasks/RecurringTaskModal.jsx:134 |
| `POST /api/recurring-tasks/:id/run-now` | server/src/routes/recurringTask.routes.js:22 | `protect` | client/src/services/recurringTaskService.js:20 (`runNow`) → client/src/components/tasks/RecurringTaskModal.jsx:122 |
| `POST /api/recurring-tasks/preview` | server/src/routes/recurringTask.routes.js:17 | `protect` | client/src/services/recurringTaskService.js:17 (`preview`) → client/src/components/tasks/RecurringTaskModal.jsx:91 |

Kiểm tra quyền thêm trong controller:

- chỉ người quản lý dự án — `server/src/controllers/recurringTask.controller.js:138`

### UC-24 — Điều chỉnh lịch trên biểu đồ Gantt

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PATCH /api/tasks/:id/deadline` | server/src/routes/task.routes.js:242 | `protect`, `requireAppPermission('tasks')`, `canUpdateDeadline()` | client/src/services/taskService.js:105 (`updateDeadline`) → client/src/components/tasks/RemindersDrawer.jsx:175 |

Bằng chứng khác:

- Gantt gọi cập nhật công việc khi kéo thanh — `client/src/pages/gantt/GanttChart.jsx:344`

### UC-25 — Bàn giao hàng loạt công việc

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/tasks/reassign-preview` | server/src/routes/task.routes.js:201 | `protect`, `requireAppPermission('tasks')`, `authorize('admin', 'project_manager')` | client/src/services/taskService.js:121 (`reassignPreview`) → client/src/components/resources/BulkReassignModal.jsx:63 |
| `POST /api/tasks/bulk-reassign` | server/src/routes/task.routes.js:202 | `protect`, `requireAppPermission('tasks')`, `authorize('admin', 'project_manager')` | client/src/services/taskService.js:124 (`bulkReassign`) → client/src/components/resources/BulkReassignModal.jsx:132 |

### UC-26 — Quản lý nhân sự

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/resources/` | server/src/routes/resource.routes.js:232 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:17 (`create`) → client/src/components/common/QuickCreateModal.jsx:104 |
| `PUT /api/resources/:id` | server/src/routes/resource.routes.js:233 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:21 (`update`) → client/src/pages/resources/Resources.jsx:268 |
| `GET /api/resources/` | server/src/routes/resource.routes.js:230 | `protect` | client/src/services/resourceService.js:5 (`getAll`) → client/src/components/common/GlobalSearchModal.jsx:67 |
| `GET /api/resources/:id` | server/src/routes/resource.routes.js:231 | `protect` | client/src/services/resourceService.js:13 (`getById`) |

### UC-27 — Nhập nhân sự từ tệp CSV

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/resources/` | server/src/routes/resource.routes.js:232 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:17 (`create`) → client/src/components/common/QuickCreateModal.jsx:104 |

Bằng chứng khác:

- hộp thoại nhập CSV — `client/src/components/resources/CsvImportModal.jsx:3`
- xử lý nhập CSV (tạo từng nhân sự qua POST /resources) — `client/src/pages/resources/Resources.jsx:393`

### UC-28 — Duyệt hoặc trả lại đánh giá năng lực

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/resources/evaluations/pending` | server/src/routes/resource.routes.js:226 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:52 (`getPendingEvaluations`) → client/src/components/resources/EvaluationQueue.jsx:16 |
| `GET /api/resources/:id/evaluation` | server/src/routes/resource.routes.js:227 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:53 (`getManagerEvaluation`) → client/src/pages/resources/Resources.jsx:237 |
| `PUT /api/resources/:id/manager-evaluation` | server/src/routes/resource.routes.js:228 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:55 (`managerEvaluate`) → client/src/pages/resources/Resources.jsx:318 |

### UC-29 — Theo dõi tải nhân sự

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

> **Lưu ý nghiệp vụ:** Sơ đồ ghi Quản lý dự án (tác nhân đại diện): các route workload-trend, workload-history, stats/summary mở cho người có quyền module reports và tự thu hẹp theo phạm vi người dùng. GET /analytics/workload-history có ở máy chủ nhưng giao diện web chưa gọi (dữ liệu do job UC-48 ghi).

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/analytics/workload-trend` | server/src/routes/analytics.routes.js:23 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:18 (`getWorkloadTrend`) → client/src/pages/reports/Reports.jsx:131 |
| `GET /api/analytics/workload-history` | server/src/routes/analytics.routes.js:25 | `protect`, `requireAppPermission('reports')` | — |
| `GET /api/resources/stats/summary` | server/src/routes/resource.routes.js:212 | `protect` | client/src/services/resourceService.js:9 (`getSummary`) |

Kiểm tra quyền thêm trong controller:

- thống kê nhân sự tự thu hẹp theo phạm vi của người gọi — `server/src/controllers/resource.controller.js:493`

### UC-30 — Tạo tài khoản khách mời

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp (giao diện chỉ mở cho tác nhân này)**

> **Lưu ý nghiệp vụ:** Route POST /guests cho cả Quản lý dự án, nhưng giao diện chỉ có nút trong tab Phân quyền ứng dụng của Quản trị viên nên sơ đồ nối với Quản trị viên.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/guests` | server/src/routes/auth.routes.js:177 | `authorize('admin', 'project_manager')` | client/src/services/authService.js:177 (`createGuest`) → client/src/components/settings/AppPermissionsTab.jsx:382 |
| `GET /api/auth/guests` | server/src/routes/auth.routes.js:178 | — | client/src/services/authService.js:185 (`getGuests`) → client/src/components/settings/AppPermissionsTab.jsx:153 |

Bằng chứng khác:

- giao diện chỉ hiện tab Phân quyền ứng dụng (nơi có nút tạo khách mời) cho Quản trị viên — `client/src/pages/settings/Settings.jsx:51`

### UC-31 — Sửa phòng ban

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/departments/:id` | server/src/routes/department.routes.js:40 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/departmentService.js:17 (`update`) → client/src/components/departments/DepartmentModal.jsx:106 |
| `GET /api/departments/` | server/src/routes/department.routes.js:37 | `protect` | client/src/services/departmentService.js:5 (`getAll`) → client/src/components/common/QuickCreateModal.jsx:44 |
| `GET /api/departments/:id` | server/src/routes/department.routes.js:38 | `protect` | client/src/services/departmentService.js:9 (`getById`) |

### UC-32 — Chạy tối ưu hóa phân bổ

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/optimization/run/genetic` | server/src/routes/optimization.routes.js:60 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:36 (`runGenetic`) |
| `POST /api/optimization/run/csp` | server/src/routes/optimization.routes.js:61 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:40 (`runCSP`) |
| `POST /api/optimization/run/hybrid` | server/src/routes/optimization.routes.js:62 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:44 (`runHybrid`) |
| `GET /api/optimization/readiness` | server/src/routes/optimization.routes.js:70 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:52 (`getReadiness`) → client/src/pages/optimization/Optimization.jsx:124 |

Bằng chứng khác:

- chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý — `server/src/routes/optimization.routes.js:46`

### UC-33 — So sánh các phương án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/optimization/compare` | server/src/routes/optimization.routes.js:69 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:66 (`compare`) → client/src/components/optimization/OptimizationCompareView.jsx:14 |
| `GET /api/optimization/history` | server/src/routes/optimization.routes.js:68 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:48 (`getHistory`) → client/src/pages/optimization/Optimization.jsx:105 |
| `GET /api/optimization/:id` | server/src/routes/optimization.routes.js:72 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:56 (`getById`) → client/src/pages/optimization/Optimization.jsx:147 |
| `GET /api/analytics/optimization-comparison/:id` | server/src/routes/analytics.routes.js:26 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:27 (`getOptimizationComparison`) |

Bằng chứng khác:

- chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý — `server/src/routes/optimization.routes.js:46`

### UC-34 — Chạy benchmark so sánh thuật toán

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/optimization/benchmark` | server/src/routes/optimization.routes.js:63 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:78 (`runBenchmark`) → client/src/pages/benchmark/BenchmarkStudio.jsx:102 |

Bằng chứng khác:

- màn hình Benchmark Studio — `client/src/pages/benchmark/BenchmarkStudio.jsx:1`
- chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý — `server/src/routes/optimization.routes.js:46`

### UC-35 — Áp dụng phương án (có xem trước)

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/optimization/:id/preview` | server/src/routes/optimization.routes.js:71 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user` | client/src/services/optimizationService.js:60 (`getPreview`) → client/src/components/optimization/OptimizationProposalPreview.jsx:25 |
| `POST /api/optimization/:id/apply` | server/src/routes/optimization.routes.js:75 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user`, `authorizeApplyOptimization` | client/src/services/optimizationService.js:70 (`applyResult`) |

Bằng chứng khác:

- chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý — `server/src/routes/optimization.routes.js:46`

### UC-36 — Hoàn tác phương án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/optimization/:id/rollback` | server/src/routes/optimization.routes.js:76 | `protect`, `async (req, res, next) => { try { req.optimizeScope = await resolveOptimizeScope(req.user`, `authorizeApplyOptimization` | client/src/services/optimizationService.js:74 (`rollbackResult`) → client/src/pages/optimization/Optimization.jsx:230 |

Bằng chứng khác:

- chặn 403 nếu chưa có quyền dùng tối ưu hóa; PM chỉ trong phạm vi dự án mình quản lý — `server/src/routes/optimization.routes.js:46`

### UC-37 — Quản lý người dùng

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/auth/users` | server/src/routes/auth.routes.js:159 | `authorize('admin')` | client/src/services/authService.js:81 (`getUsers`) → client/src/components/departments/DepartmentModal.jsx:54 |
| `POST /api/auth/users` | server/src/routes/auth.routes.js:160 | `authorize('admin')` | client/src/services/authService.js:89 (`createUser`) → client/src/components/settings/UserDirectoryTab.jsx:334 |
| `PUT /api/auth/users/:id/status` | server/src/routes/auth.routes.js:162 | `authorize('admin')` | client/src/services/authService.js:105 (`updateUserStatus`) → client/src/components/settings/UserDirectoryTab.jsx:190 |
| `PUT /api/auth/users/:id/manager` | server/src/routes/auth.routes.js:164 | `authorize('admin')` | client/src/services/authService.js:121 (`updateUserManager`) → client/src/components/settings/UserDirectoryTab.jsx:295 |
| `PUT /api/auth/users/:id/profile` | server/src/routes/auth.routes.js:171 | `authorize('admin')` | client/src/services/authService.js:217 (`adminUpdateUserProfile`) → client/src/components/settings/UserDirectoryTab.jsx:320 |

### UC-38 — Đặt lại mật khẩu cho người dùng

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/reset-password` | server/src/routes/auth.routes.js:163 | `authorize('admin')` | client/src/services/authService.js:113 (`adminResetPassword`) → client/src/components/settings/UserDirectoryTab.jsx:236 |

### UC-39 — Tạo phòng ban

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

> **Lưu ý nghiệp vụ:** Tạo phòng ban: Owner/Admin/App Admin; còn mở cho mọi thành viên nếu công ty bật createDepartmentPermission = all_members.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/departments/` | server/src/routes/department.routes.js:39 | `protect` | client/src/services/departmentService.js:13 (`create`) → client/src/components/departments/DepartmentModal.jsx:109 |

Kiểm tra quyền thêm trong controller:

- tạo phòng ban: Owner/Admin/App Admin, hoặc mọi thành viên NẾU công ty bật cấu hình all_members — `server/src/controllers/department.controller.js:159`

### UC-40 — Xóa nhân sự

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `DELETE /api/resources/:id` | server/src/routes/resource.routes.js:235 | `protect`, `authorize('admin')` | client/src/services/resourceService.js:29 (`remove`) → client/src/pages/resources/Resources.jsx:339 |

### UC-41 — Xem nhật ký hoạt động công ty

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/activity-logs/` | server/src/routes/activityLog.routes.js:13 | `protect` | client/src/services/activityLogService.js:5 (`getAll`) → client/src/pages/activity-logs/ActivityLogs.jsx:144 |
| `GET /api/activity-logs/stats` | server/src/routes/activityLog.routes.js:14 | `protect` | client/src/services/activityLogService.js:9 (`getStats`) → client/src/pages/activity-logs/ActivityLogs.jsx:145 |

Kiểm tra quyền thêm trong controller:

- Admin/Owner xem nhật ký cả công ty (bỏ lọc theo người dùng) — `server/src/controllers/activityLog.controller.js:36`

### UC-42 — Cấu hình công ty

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/company-settings/` | server/src/routes/companySetting.routes.js:12 | `protect` | client/src/services/companySettingService.js:4 (`getSettings`) → client/src/components/settings/AppPermissionsTab.jsx:110 |
| `PUT /api/company-settings/` | server/src/routes/companySetting.routes.js:13 | `protect` | client/src/services/companySettingService.js:5 (`updateSettings`) → client/src/components/settings/AppPermissionsTab.jsx:124 |

Kiểm tra quyền thêm trong controller:

- chỉ Owner hoặc Admin được sửa — `server/src/controllers/companySetting.controller.js:40`

### UC-43 — Xem trạng thái job định kỳ

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/jobs/status` | server/src/routes/job.routes.js:13 | `protect` | client/src/services/jobService.js:6 (`getStatus`) |

Bằng chứng khác:

- chặn 403: chỉ Owner hoặc Admin — `server/src/routes/job.routes.js:15`
- cảnh báo job quá hạn trên giao diện — `client/src/components/common/JobStaleAlert.jsx:6`

### UC-44 — Phong quản trị viên

Tác nhân trên sơ đồ: **Chủ sở hữu** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/role` | server/src/routes/auth.routes.js:161 | `authorize('admin')` | client/src/services/authService.js:97 (`updateUserRole`) → client/src/components/settings/UserDirectoryTab.jsx:178 |
| `PUT /api/auth/users/:id/owner` | server/src/routes/auth.routes.js:168 | `authorize('admin')` | client/src/services/authService.js:193 (`updateUserOwnerStatus`) → client/src/components/settings/UserDirectoryTab.jsx:159 |
| `PUT /api/auth/users/:id/app-admin` | server/src/routes/auth.routes.js:166 | `authorize('admin')` | client/src/services/authService.js:161 (`updateUserAppAdmin`) → client/src/components/settings/AppAdminModal.jsx:21 |

Kiểm tra quyền thêm trong controller:

- phong Admin: chỉ Owner — `server/src/controllers/auth.controller.js:714`
- cấp App Admin: chỉ Owner — `server/src/controllers/auth.controller.js:1430`
- đặt Owner: chỉ Owner — `server/src/controllers/auth.controller.js:1119`

### UC-45 — Đổi email tài khoản

Tác nhân trên sơ đồ: **Chủ sở hữu** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

> **Lưu ý nghiệp vụ:** Ngoài Owner, người được Owner cấp riêng quyền can_change_email cũng đổi được email.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/email` | server/src/routes/auth.routes.js:169 | `authorize('admin')` | client/src/services/authService.js:201 (`updateUserEmail`) → client/src/components/settings/UserDirectoryTab.jsx:202 |

Kiểm tra quyền thêm trong controller:

- Owner, hoặc người được Owner cấp riêng quyền can_change_email — `server/src/controllers/auth.controller.js:1179`

### UC-46 — Tắt xác thực hai lớp của người khác

Tác nhân trên sơ đồ: **Chủ sở hữu** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/disable-2fa` | server/src/routes/auth.routes.js:170 | `authorize('admin')` | client/src/services/authService.js:209 (`disableUser2FA`) → client/src/components/settings/UserDirectoryTab.jsx:222 |

Kiểm tra quyền thêm trong controller:

- chỉ Owner — `server/src/controllers/auth.controller.js:1228`

### UC-47 — Sinh công việc lặp tự động

Tác nhân trên sơ đồ: **Bộ lập lịch** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/internal/jobs/:name` | server/src/routes/internal.routes.js:29 | `requireJobSecret` | không có (job do cron ngoài gọi) |

Bằng chứng khác:

- job recurring-tasks — `server/src/services/jobs.service.js:16`
- khóa X-Job-Secret thay cho đăng nhập — `server/src/routes/internal.routes.js:16`

### UC-48 — Chụp tải hằng ngày của nhân sự

Tác nhân trên sơ đồ: **Bộ lập lịch** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/internal/jobs/:name` | server/src/routes/internal.routes.js:29 | `requireJobSecret` | không có (job do cron ngoài gọi) |

Bằng chứng khác:

- job workload-snapshot — `server/src/services/jobs.service.js:22`

### UC-49 — Gửi bản tin tổng hợp đầu ngày

Tác nhân trên sơ đồ: **Bộ lập lịch** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/internal/jobs/:name` | server/src/routes/internal.routes.js:29 | `requireJobSecret` | không có (job do cron ngoài gọi) |

Bằng chứng khác:

- job daily-digest — `server/src/services/jobs.service.js:28`

### UC-50 — Báo cáo kết quả công việc được giao

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/report-result` | server/src/routes/task.routes.js:229 | `protect`, `requireAppPermission('tasks')`, `canReportResult()` | client/src/services/taskService.js:90 (`reportResult`) → client/src/components/tasks/TaskResultModal.jsx:64 |

### UC-51 — Đính kèm tệp vào công việc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/attachments` | server/src/routes/task.routes.js:255 | `protect`, `requireAppPermission('tasks')` | không có (job do cron ngoài gọi) |
| `GET /api/tasks/:id/attachments` | server/src/routes/task.routes.js:254 | `protect`, `requireAppPermission('tasks')` | không có (job do cron ngoài gọi) |
| `GET /api/tasks/:id/attachments/:attachmentId/download` | server/src/routes/task.routes.js:256 | `protect`, `requireAppPermission('tasks')` | không có (job do cron ngoài gọi) |
| `DELETE /api/tasks/:id/attachments/:attachmentId` | server/src/routes/task.routes.js:257 | `protect`, `requireAppPermission('tasks')` | không có (job do cron ngoài gọi) |

Bằng chứng khác:

- service tệp đính kèm gọi /tasks/:id/attachments — `client/src/services/attachmentService.js:3`

### UC-52 — Quản lý checklist công việc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/checklist` | server/src/routes/task.routes.js:260 | `protect`, `requireAppPermission('tasks')`, `canManageChecklist()` | client/src/services/taskService.js:63 (`addChecklistItem`) → client/src/components/tasks/TaskDetailDrawer.jsx:370 |
| `PUT /api/tasks/:id/checklist/:itemId/toggle` | server/src/routes/task.routes.js:261 | `protect`, `requireAppPermission('tasks')`, `canManageChecklist()` | client/src/services/taskService.js:66 (`toggleChecklistItem`) → client/src/components/tasks/TaskDetailDrawer.jsx:381 |
| `DELETE /api/tasks/:id/checklist/:itemId` | server/src/routes/task.routes.js:262 | `protect`, `requireAppPermission('tasks')`, `canManageChecklist()` | client/src/services/taskService.js:69 (`removeChecklistItem`) → client/src/components/tasks/TaskDetailDrawer.jsx:391 |

### UC-53 — Theo dõi công việc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/:id/followers` | server/src/routes/task.routes.js:265 | `protect`, `requireAppPermission('tasks')`, `canManageFollowers('add')` | client/src/services/taskService.js:74 (`addFollower`) → client/src/components/tasks/TaskDetailDrawer.jsx:482 |
| `DELETE /api/tasks/:id/followers/:userId` | server/src/routes/task.routes.js:266 | `protect`, `requireAppPermission('tasks')`, `canManageFollowers('remove')` | client/src/services/taskService.js:77 (`removeFollower`) → client/src/components/tasks/TaskDetailDrawer.jsx:494 |

### UC-54 — Xem biểu đồ Gantt

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/tasks/` | server/src/routes/task.routes.js:204 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:12 (`getAll`) |

Bằng chứng khác:

- Gantt dùng đường găng — `client/src/pages/gantt/GanttChart.jsx:281`
- trang biểu đồ Gantt — `client/src/pages/gantt/GanttChart.jsx:1`

### UC-55 — Xem đường găng

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/tasks/` | server/src/routes/task.routes.js:204 | `protect`, `requireAppPermission('tasks')` | client/src/services/taskService.js:12 (`getAll`) |

Bằng chứng khác:

- hàm tính đường găng — `client/src/utils/gantt.js:105`
- Gantt dùng đường găng — `client/src/pages/gantt/GanttChart.jsx:281`

### UC-56 — Đánh dấu thông báo đã đọc

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PATCH /api/notifications/read-all` | server/src/routes/notification.routes.js:17 | `protect` | client/src/services/notificationService.js:13 (`markAllAsRead`) → client/src/context/SocketContext.jsx:108 |
| `PATCH /api/notifications/:id/read` | server/src/routes/notification.routes.js:18 | `protect` | client/src/services/notificationService.js:9 (`markAsRead`) → client/src/context/SocketContext.jsx:96 |

### UC-57 — Xem báo cáo

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/analytics/utilization` | server/src/routes/analytics.routes.js:21 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:9 (`getUtilization`) → client/src/pages/reports/Reports.jsx:116 |
| `GET /api/analytics/tasks` | server/src/routes/analytics.routes.js:22 | `protect`, `requireAppPermission('reports')` | client/src/services/analyticsService.js:13 (`getTaskAnalytics`) → client/src/pages/reports/Reports.jsx:117 |

### UC-58 — Đổi mật khẩu

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/password` | server/src/routes/auth.routes.js:142 | — | client/src/services/authService.js:48 (`changePassword`) → client/src/context/AuthContext.jsx:241 |

### UC-59 — Quản lý phiên đăng nhập

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/auth/sessions` | server/src/routes/auth.routes.js:143 | — | client/src/services/authService.js:137 (`getSessions`) → client/src/components/settings/SecuritySessionsTab.jsx:85 |
| `POST /api/auth/logout-all` | server/src/routes/auth.routes.js:140 | — | client/src/services/authService.js:73 (`logoutAll`) |
| `DELETE /api/auth/sessions/:id` | server/src/routes/auth.routes.js:144 | — | client/src/services/authService.js:145 (`revokeSession`) → client/src/components/settings/SecuritySessionsTab.jsx:259 |

### UC-60 — Quản lý xác thực hai lớp

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/2fa/setup` | server/src/routes/auth.routes.js:148 | — | client/src/services/authService.js:237 (`setup2FA`) → client/src/components/settings/SecuritySessionsTab.jsx:134 |
| `POST /api/auth/2fa/enable` | server/src/routes/auth.routes.js:149 | — | client/src/services/authService.js:245 (`enable2FA`) → client/src/components/settings/SecuritySessionsTab.jsx:158 |
| `GET /api/auth/2fa/status` | server/src/routes/auth.routes.js:147 | — | client/src/services/authService.js:229 (`get2FAStatus`) → client/src/components/settings/SecuritySessionsTab.jsx:97 |
| `POST /api/auth/2fa/disable` | server/src/routes/auth.routes.js:150 | — | client/src/services/authService.js:253 (`disable2FA`) → client/src/components/settings/SecuritySessionsTab.jsx:183 |
| `POST /api/auth/2fa/regenerate-backup-codes` | server/src/routes/auth.routes.js:151 | — | client/src/services/authService.js:261 (`regenerateBackupCodes`) → client/src/components/settings/SecuritySessionsTab.jsx:217 |

### UC-61 — Cấu hình email nhận tin

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/auth/email-preferences` | server/src/routes/auth.routes.js:154 | — | client/src/services/authService.js:305 (`getEmailPreferences`) → client/src/components/settings/EmailPreferencesTab.jsx:53 |
| `PUT /api/auth/email-preferences` | server/src/routes/auth.routes.js:155 | — | client/src/services/authService.js:313 (`updateEmailPreferences`) → client/src/components/settings/EmailPreferencesTab.jsx:77 |
| `POST /api/auth/test-email` | server/src/routes/auth.routes.js:156 | — | client/src/services/authService.js:321 (`sendTestEmail`) → client/src/components/settings/EmailPreferencesTab.jsx:91 |

### UC-62 — Quản lý thành viên dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/projects/:id/members` | server/src/routes/project.routes.js:196 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:48 (`addMember`) → client/src/pages/projects/ProjectDetail.jsx:257 |
| `PUT /api/projects/:id/members/:userId` | server/src/routes/project.routes.js:197 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:52 (`updateMember`) → client/src/pages/projects/ProjectDetail.jsx:254 |
| `DELETE /api/projects/:id/members/:userId` | server/src/routes/project.routes.js:198 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:56 (`removeMember`) → client/src/pages/projects/ProjectDetail.jsx:272 |

Kiểm tra quyền thêm trong controller:

- thêm thành viên: chỉ Admin/Owner hoặc PM quản lý dự án đó — `server/src/controllers/project.controller.js:727`

### UC-63 — Phân quyền dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PATCH /api/projects/:id/permissions` | server/src/routes/project.routes.js:201 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:61 (`updatePermissions`) → client/src/pages/projects/ProjectDetail.jsx:146 |

Kiểm tra quyền thêm trong controller:

- đổi phân quyền dự án: chỉ Admin/Owner hoặc PM quản lý dự án đó — `server/src/controllers/project.controller.js:972`

### UC-64 — Nhân bản dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/projects/:id/duplicate` | server/src/routes/project.routes.js:186 | `protect`, `requireAppPermission('projects')`, `authorize('admin', 'project_manager')` | client/src/services/projectService.js:44 (`duplicate`) → client/src/components/projects/ProjectDuplicateModal.jsx:34 |

### UC-65 — Tạo dự án từ mẫu

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/projects/` | server/src/routes/project.routes.js:193 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:17 (`create`) → client/src/components/common/QuickCreateModal.jsx:88 |
| `GET /api/projects/` | server/src/routes/project.routes.js:191 | `protect`, `requireAppPermission('projects')` | client/src/services/projectService.js:5 (`getAll`) → client/src/components/common/GlobalSearchModal.jsx:64 |

Kiểm tra quyền thêm trong controller:

- tạo dự án (kể cả từ mẫu): Owner, Admin, App Admin hoặc Quản lý dự án — `server/src/controllers/project.controller.js:305`

Bằng chứng khác:

- danh sách dự án mẫu — `client/src/pages/projects/Projects.jsx:186`
- tạo dự án từ mẫu — `client/src/pages/projects/Projects.jsx:301`

### UC-66 — Quản lý nhóm công việc

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/task-groups/` | server/src/routes/taskGroup.routes.js:16 | `protect` | client/src/services/taskGroupService.js:5 (`create`) → client/src/components/tasks/TaskGroupManagerModal.jsx:100 |
| `PUT /api/task-groups/:id` | server/src/routes/taskGroup.routes.js:18 | `protect` | client/src/services/taskGroupService.js:6 (`update`) → client/src/components/tasks/TaskGroupManagerModal.jsx:130 |
| `DELETE /api/task-groups/:id` | server/src/routes/taskGroup.routes.js:20 | `protect` | client/src/services/taskGroupService.js:8 (`delete`) → client/src/components/tasks/TaskGroupManagerModal.jsx:147 |
| `GET /api/task-groups/:projectId` | server/src/routes/taskGroup.routes.js:15 | `protect` | client/src/services/taskGroupService.js:4 (`getByProject`) → client/src/components/tasks/DuplicateTaskModal.jsx:56 |
| `PUT /api/task-groups/reorder` | server/src/routes/taskGroup.routes.js:17 | `protect` | client/src/services/taskGroupService.js:9 (`reorder`) |
| `PATCH /api/task-groups/:id/toggle-open` | server/src/routes/taskGroup.routes.js:19 | `protect` | client/src/services/taskGroupService.js:7 (`toggleOpen`) → client/src/components/tasks/TaskGroupManagerModal.jsx:158 |

Kiểm tra quyền thêm trong controller:

- nhóm công việc: chỉ người quản lý dự án — `server/src/controllers/taskGroup.controller.js:124`

### UC-67 — Quản lý phụ thuộc công việc

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/tasks/` | server/src/routes/task.routes.js:207 | `protect`, `requireAppPermission('tasks')`, `canCreateTask()` | client/src/services/taskService.js:37 (`create`) → client/src/components/common/QuickCreateModal.jsx:77 |
| `PUT /api/tasks/:id` | server/src/routes/task.routes.js:210 | `protect`, `requireAppPermission('tasks')`, `canModifyTask({ restrictFields: true })`, `canChangeStatusOnUpdate()` | client/src/services/taskService.js:41 (`update`) → client/src/components/tasks/TaskDetailDrawer.jsx:440 |

Bằng chứng khác:

- trường phụ thuộc giữa công việc trong mô hình Task — `server/src/models/Task.js:155`

### UC-68 — Bàn giao hàng loạt dự án

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/projects/reassign-preview` | server/src/routes/project.routes.js:189 | `protect`, `requireAppPermission('projects')`, `authorize('admin', 'project_manager')` | client/src/services/projectService.js:82 (`previewReassign`) → client/src/components/resources/BulkReassignModal.jsx:84 |
| `POST /api/projects/bulk-reassign` | server/src/routes/project.routes.js:190 | `protect`, `requireAppPermission('projects')`, `authorize('admin', 'project_manager')` | client/src/services/projectService.js:86 (`bulkReassign`) → client/src/components/resources/BulkReassignModal.jsx:161 |

### UC-69 — Quản lý ma trận kỹ năng

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/resources/:id/skills` | server/src/routes/resource.routes.js:234 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:25 (`updateSkills`) |
| `GET /api/resources/` | server/src/routes/resource.routes.js:230 | `protect` | client/src/services/resourceService.js:5 (`getAll`) → client/src/components/common/GlobalSearchModal.jsx:67 |

### UC-70 — Theo dõi năng suất nhân sự

Tác nhân trên sơ đồ: **Quản lý dự án** · Kết quả: **Khớp**

> **Lưu ý nghiệp vụ:** Route productivity/summary chặn authorize(admin, project_manager).

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `GET /api/resources/productivity/summary` | server/src/routes/resource.routes.js:221 | `protect`, `authorize('admin', 'project_manager')` | client/src/services/resourceService.js:59 (`getProductivitySummary`) → client/src/pages/dashboard/Dashboard.jsx:58 |

### UC-71 — Phân quyền người dùng

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/role` | server/src/routes/auth.routes.js:161 | `authorize('admin')` | client/src/services/authService.js:97 (`updateUserRole`) → client/src/components/settings/UserDirectoryTab.jsx:178 |
| `PUT /api/auth/users/:id/app-permissions` | server/src/routes/auth.routes.js:165 | `authorize('admin')` | client/src/services/authService.js:129 (`updateAppPermissions`) → client/src/components/settings/AppPermissionsTab.jsx:353 |

### UC-72 — Xóa phòng ban

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

> **Lưu ý nghiệp vụ:** Xóa phòng ban chỉ Admin/Owner.

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `DELETE /api/departments/:id` | server/src/routes/department.routes.js:41 | `protect`, `authorize('admin')` | client/src/services/departmentService.js:21 (`remove`) → client/src/components/settings/GroupsTab.jsx:64 |

### UC-73 — Đăng xuất

Tác nhân trên sơ đồ: **Thành viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `POST /api/auth/logout` | server/src/routes/auth.routes.js:135 | — | client/src/services/authService.js:67 (`logout`) → client/src/context/AuthContext.jsx:213 |

### UC-74 — Xóa nhật ký hoạt động công ty

Tác nhân trên sơ đồ: **Quản trị viên** · Kết quả: **Khớp**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `DELETE /api/activity-logs/` | server/src/routes/activityLog.routes.js:15 | `protect`, `authorize('admin')` | client/src/services/activityLogService.js:13 (`clear`) → client/src/pages/activity-logs/ActivityLogs.jsx:166 |

### UC-75 — Cấp quyền đặc biệt

Tác nhân trên sơ đồ: **Chủ sở hữu** · Kết quả: **Khớp (có kiểm tra thêm trong controller)**

| Endpoint thật | Route (tệp:dòng) | Chốt chặn ở route | Giao diện gọi (service:dòng → nơi dùng) |
|---|---|---|---|
| `PUT /api/auth/users/:id/special-grants` | server/src/routes/auth.routes.js:167 | `authorize('admin')` | client/src/services/authService.js:169 (`updateUserSpecialGrants`) → client/src/components/settings/AppPermissionsTab.jsx:370 |

Kiểm tra quyền thêm trong controller:

- cấp quyền đặc biệt: chỉ Owner — `server/src/controllers/auth.controller.js:1496`

## Endpoint của máy chủ chưa gán trực tiếp cho use case nào

Đây là các endpoint phụ trợ (đọc dữ liệu cho màn hình, thao tác nhỏ gộp vào use case cha). Liệt kê để thấy không có chức năng nào bị bỏ sót mà không được xét.

| Endpoint | Route (tệp:dòng) |
|---|---|
| `POST /api/resources/recalculate-workload` | server/src/routes/resource.routes.js:213 |

## Quan hệ «include» Đăng nhập: chỉ những endpoint này không đòi đăng nhập

Trong 154 endpoint, **145** nằm sau middleware `protect` (phải có token hợp lệ, `middleware/auth.js:7`); chỉ **9** endpoint công khai, và chúng đúng là các use case không có mũi tên «include» (UC-01…UC-05 và job gọi bằng X-Job-Secret). Riêng UC-73 Đăng xuất: route không đặt protect vì chỉ cần cookie làm mới phiên, nhưng chỉ có nghĩa khi đã đăng nhập nên vẫn vẽ «include»:

| Endpoint công khai | Route (tệp:dòng) | Use case |
|---|---|---|
| `POST /api/auth/register` | server/src/routes/auth.routes.js:126 | UC-01 |
| `POST /api/auth/login` | server/src/routes/auth.routes.js:127 | UC-02 |
| `POST /api/auth/email-otp/verify` | server/src/routes/auth.routes.js:128 | UC-04 |
| `POST /api/auth/email-otp/resend` | server/src/routes/auth.routes.js:129 | UC-04 |
| `POST /api/auth/magic-login` | server/src/routes/auth.routes.js:130 | UC-05 |
| `POST /api/auth/2fa/verify` | server/src/routes/auth.routes.js:131 | UC-03 |
| `POST /api/auth/refresh` | server/src/routes/auth.routes.js:134 | UC-02 |
| `POST /api/auth/logout` | server/src/routes/auth.routes.js:135 | UC-73 |
| `POST /api/internal/jobs/:name` | server/src/routes/internal.routes.js:29 | UC-47, UC-48, UC-49 |

Số use case có mũi tên «include» tới Đăng nhập = 75 − 14 (UC-01…UC-05 không cần đăng nhập; UC-13, UC-19, UC-22, UC-33, UC-64, UC-65 là use case «extend» thừa hưởng từ use case gốc; UC-47…UC-49 là job) = **61**, khớp số mũi tên include trên sơ đồ (61) và dòng "Được «include» bởi 61 use case" ở UC-02 trong Bảng 3-4.

## Kế thừa tác nhân: Thành viên ← Quản lý dự án ← Quản trị viên ← Chủ sở hữu

- Owner luôn qua mọi authorize(...) — Chủ sở hữu làm được mọi việc của Quản trị viên — `server/src/middleware/auth.js:49`
- Owner luôn có role admin (không phải cờ riêng ngoài chuỗi kế thừa) — `server/src/middleware/taskAccess.js:20`
- authorize('admin', 'project_manager') cho phép cả Admin lẫn PM — Admin làm được việc của PM — `server/src/routes/department.routes.js:40`
- authorize('admin') loại PM ra — việc chỉ của Quản trị viên — `server/src/routes/resource.routes.js:213`
- Route không có authorize mở cho mọi người đã đăng nhập — PM làm được việc của Thành viên — `server/src/routes/resource.routes.js:216`

## Quan hệ «extend»

- UC-03 mở rộng UC-02: đăng nhập trả về yêu cầu mã 2FA, rồi mới gọi /2fa/verify — `server/src/controllers/auth.controller.js:127`
- UC-04 mở rộng UC-02: xác thực OTP email khi đăng nhập/đăng ký — `server/src/controllers/auth.controller.js:1620`
- UC-05 mở rộng UC-02: đăng nhập bằng liên kết gửi qua email — `server/src/controllers/auth.controller.js:1822`
- UC-13 mở rộng UC-57: nút xuất nằm ngay trên trang báo cáo — `client/src/pages/reports/Reports.jsx:320`
- UC-19 mở rộng UC-18: lưu trữ là thao tác trên dự án đã có — `server/src/controllers/project.controller.js:1065`
- UC-64 mở rộng UC-18: nhân bản là thao tác trên dự án đã có — `server/src/controllers/project.controller.js:1121`
- UC-65 mở rộng UC-18: tạo dự án từ mẫu (nhóm công việc dựng sẵn theo mẫu) — `server/src/controllers/project.controller.js:386`
- UC-22 mở rộng UC-21: nhập Excel tạo TaskGroup và công việc như tạo tay — `server/src/controllers/task/operations.js:750`
- UC-33 mở rộng UC-32: so sánh các phương án sau khi chạy — `server/src/controllers/optimization.controller.js:595`

## Kiểm thử chạy thật trên server (20/12/2026)

Chạy `npm test <tên bộ>` trong `server/`: trình chạy khởi động server thật trên database test riêng rồi gọi API và so kết quả.

| Bộ | Phục vụ use case | Kết quả |
|---|---|---|
| jobs | UC-43 (Member 403, Admin 200), UC-47…UC-49 (khóa X-Job-Secret) | 25/25 đạt |
| task-permissions | UC-06, UC-07, UC-21, UC-22 | 26/26 đạt |
| project-permissions | UC-18, UC-19, UC-20, UC-23 | 49/49 đạt |
| optimize-pm | UC-32…UC-36 (PM chỉ trong dự án mình) | 29/29 đạt |
| company-isolation | mọi use case: không vượt công ty khác | 74/74 đạt |
| api | luồng API chung, nhật ký (UC-16, UC-41), phòng ban (UC-31, UC-39) | 211/211 đạt |

Tổng: **414/414 phép kiểm đạt, 0 lỗi**.

## Cảnh báo của script

- Lưu ý: UC-29: không thấy nơi client gọi GET /analytics/workload-history
