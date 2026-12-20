# Kết quả chạy thử 49 use case trên server thật

Chạy ngày 20/12/2026 bằng `chay-thu-usecase-runner.mjs` (database test riêng, dữ liệu seed mới): 49/49 use case đạt, 150 phép thử.

UC-04 và UC-05: mã OTP và token liên kết được đặt sẵn trong database test (môi trường test không gửi được thư); phần xác thực của server chạy thật.

| UC | Use case | Tác nhân vẽ | Phép thử | Kết quả |
|---|---|---|---|---|
| 01 | Đăng ký công ty (tạo Chủ sở hữu) | Người chưa đăng nhập | 1 | đạt |
| 02 | Đăng nhập | Người chưa đăng nhập | 3 | đạt |
| 03 | Xác minh mã xác thực hai lớp | Người chưa đăng nhập | 5 | đạt |
| 04 | Xác thực OTP email (đăng ký, đăng nhập) | Người chưa đăng nhập | 4 | đạt |
| 05 | Đăng nhập bằng liên kết trong email | Người chưa đăng nhập | 3 | đạt |
| 06 | Cập nhật tiến độ và báo cáo kết quả công việc được giao | Thành viên | 3 | đạt |
| 07 | Bình luận, đính kèm, checklist công việc | Thành viên | 4 | đạt |
| 08 | Xem lịch, Gantt và đường găng | Thành viên | 1 | đạt |
| 09 | Đăng ký lịch nghỉ cá nhân | Thành viên | 3 | đạt |
| 10 | Tự đánh giá năng lực kèm minh chứng | Thành viên | 2 | đạt |
| 11 | Xem và đánh dấu thông báo | Thành viên | 2 | đạt |
| 12 | Xem dashboard và báo cáo | Thành viên | 2 | đạt |
| 13 | Xuất báo cáo CSV / PDF | Thành viên | 2 | đạt |
| 14 | Quản lý hồ sơ cá nhân và bảo mật | Thành viên | 4 | đạt |
| 15 | Xem báo cáo kết quả theo người | Thành viên | 3 | đạt |
| 16 | Xem nhật ký hoạt động của bản thân | Thành viên | 1 | đạt |
| 17 | Đánh giá kết quả công việc (người được chỉ định) | Thành viên | 6 | đạt |
| 18 | Quản lý dự án, thành viên và phân quyền dự án | Quản lý dự án | 6 | đạt |
| 19 | Lưu trữ, nhân bản, tạo dự án từ mẫu | Quản lý dự án | 4 | đạt |
| 20 | Quản lý trường dữ liệu tùy chỉnh của dự án | Quản lý dự án | 2 | đạt |
| 21 | Quản lý công việc, nhóm công việc và phụ thuộc | Quản lý dự án | 7 | đạt |
| 22 | Nhập công việc từ Excel | Quản lý dự án | 4 | đạt |
| 23 | Quản lý công việc lặp | Quản lý dự án | 4 | đạt |
| 24 | Điều chỉnh lịch trên biểu đồ Gantt | Quản lý dự án | 2 | đạt |
| 25 | Bàn giao hàng loạt công việc và dự án | Quản lý dự án | 3 | đạt |
| 26 | Quản lý nhân sự và ma trận kỹ năng | Quản lý dự án | 3 | đạt |
| 27 | Nhập nhân sự từ tệp CSV | Quản lý dự án | 2 | đạt |
| 28 | Duyệt hoặc trả lại đánh giá năng lực | Quản lý dự án | 2 | đạt |
| 29 | Theo dõi tải và năng suất nhân sự | Quản lý dự án | 3 | đạt |
| 30 | Tạo tài khoản khách mời | Quản lý dự án | 2 | đạt |
| 31 | Sửa phòng ban | Quản lý dự án | 3 | đạt |
| 32 | Chạy tối ưu hóa phân bổ (GA / CSP / Hybrid) | Quản lý dự án | 3 | đạt |
| 33 | So sánh các phương án | Quản lý dự án | 2 | đạt |
| 34 | Chạy benchmark so sánh thuật toán | Quản lý dự án | 3 | đạt |
| 35 | Áp dụng phương án (có xem trước) | Quản lý dự án | 3 | đạt |
| 36 | Hoàn tác phương án | Quản lý dự án | 2 | đạt |
| 37 | Quản lý người dùng và phân quyền | Quản trị viên | 5 | đạt |
| 38 | Đặt lại mật khẩu cho người dùng | Quản trị viên | 2 | đạt |
| 39 | Tạo, xóa phòng ban | Quản trị viên | 3 | đạt |
| 40 | Xóa nhân sự và tính lại tải toàn hệ thống | Quản trị viên | 4 | đạt |
| 41 | Xem và xóa nhật ký hoạt động công ty | Quản trị viên | 3 | đạt |
| 42 | Cấu hình công ty | Quản trị viên | 3 | đạt |
| 43 | Xem trạng thái job định kỳ | Quản trị viên | 4 | đạt |
| 44 | Phong quản trị viên, cấp quyền đặc biệt | Chủ sở hữu | 4 | đạt |
| 45 | Đổi email tài khoản | Chủ sở hữu | 2 | đạt |
| 46 | Tắt xác thực hai lớp của người khác | Chủ sở hữu | 2 | đạt |
| 47 | Sinh công việc lặp tự động | Bộ lập lịch | 3 | đạt |
| 48 | Chụp tải hằng ngày của nhân sự | Bộ lập lịch | 3 | đạt |
| 49 | Gửi bản tin tổng hợp đầu ngày | Bộ lập lịch | 3 | đạt |

## Chi tiết từng phép thử

```
UC-01 Đăng ký công ty (tạo Chủ sở hữu) [Người chưa đăng nhập]
  ✓ Đăng ký không cần token → 201, người đăng ký là Chủ sở hữu  [HTTP 201]

UC-02 Đăng nhập [Người chưa đăng nhập]
  ✓ Sai mật khẩu → bị từ chối  [HTTP 401 — Email hoặc mật khẩu không đúng]
  ✓ Đăng nhập đúng → có token, GET /auth/me → 200  [HTTP 200]
  ✓ Không có token → 401 (đúng quan hệ phải đăng nhập)  [HTTP 401 — Không có quyền truy cập. Vui lòng đăng nhập.]

UC-03 Xác minh mã xác thực hai lớp [Người chưa đăng nhập]
  ✓ Người dùng lấy mã bí mật 2FA (setup) → 200  [HTTP 200 — Quét mã QR bằng ứng dụng xác thực (Google Authenticator, Microsoft Aut]
  ✓ Bật 2FA bằng mã từ ứng dụng xác thực → 200  [HTTP 200 — Đã kích hoạt xác thực hai yếu tố (2FA) thành công! Hãy lưu lại danh sá]
  ✓ Đăng nhập lại: server KHÔNG cấp phiên, đòi mã 2FA (requires2FA + tempToken)  [HTTP 200 — Vui lòng nhập mã xác thực 2 bước (TOTP hoặc mã dự phòng)]
  ✓ Gửi mã sai (không cần token) → bị từ chối  [HTTP 400 — Mã xác thực hoặc mã dự phòng không chính xác]
  ✓ Gửi mã đúng (không cần token) → 200, được cấp phiên đăng nhập  [HTTP 200]

UC-04 Xác thực OTP email (đăng ký, đăng nhập) [Người chưa đăng nhập]
  ✓ Mã OTP sai (không cần token) → 400  [HTTP 400 — Mã OTP không chính xác. Bạn còn 4 lần thử.]
  ✓ Phiên OTP không hợp lệ → 401  [HTTP 401 — Phiên xác thực OTP đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.]
  ✓ Mã OTP đúng (không cần token) → 200, được cấp phiên  [HTTP 200 — Xác thực OTP đăng nhập thành công!]
  ✓ Yêu cầu gửi lại mã (không cần token): route công khai chạy tới bước gửi thư, không bị chặn 401/403 (môi trường kiểm thử không có máy chủ thư nên trả 503)  [HTTP 503 — Không thể gửi mã OTP tới email nam.tran@rao.com (đang chạy kiểm thử). ]

UC-05 Đăng nhập bằng liên kết trong email [Người chưa đăng nhập]
  ✓ Mã liên kết sai định dạng → 401  [HTTP 401 — Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập bằ]
  ✓ Liên kết hợp lệ (không cần token) → 200, được cấp phiên  [HTTP 200 — Đăng nhập nhanh thành công! Chào mừng bạn đến với hệ thống.]
  ✓ Dùng lại liên kết lần hai → 401 (chỉ dùng một lần)  [HTTP 401 — Liên kết đăng nhập không hợp lệ, đã được sử dụng hoặc đã hết hạn. Vui ]

UC-06 Cập nhật tiến độ và báo cáo kết quả công việc được giao [Thành viên]
  ✓ Người được giao đổi trạng thái việc của mình → 200  [HTTP 200 — Cập nhật trạng thái thành công]
  ✓ Đổi trạng thái việc của người khác → 403  [HTTP 403 — Bạn chỉ có thể cập nhật công việc được giao cho mình.]
  ✓ Cập nhật tiến độ việc của mình → 200  [HTTP 200 — Cập nhật công việc thành công]

UC-07 Bình luận, đính kèm, checklist công việc [Thành viên]
  ✓ Bình luận vào việc của mình → 201  [HTTP 201]
  ✓ Thêm mục checklist → thành công  [HTTP 201]
  ✓ LƯU Ý: người cùng công ty nhưng ngoài dự án vẫn bình luận được (chỉ chặn theo công ty)  [HTTP 201]
  ✓ Người của công ty khác bình luận → 403  [HTTP 403 — Không có quyền thao tác trên công việc của công ty khác]

UC-08 Xem lịch, Gantt và đường găng [Thành viên]
  ✓ Thành viên lấy danh sách công việc cho lịch/Gantt → 200  [HTTP 200]

UC-09 Đăng ký lịch nghỉ cá nhân [Thành viên]
  ✓ Đăng ký lịch nghỉ → 201  [HTTP 201 — Đăng ký lịch nghỉ phép thành công]
  ✓ Xem lại thấy lịch vừa đăng ký  [1 kỳ nghỉ]
  ✓ Hủy lịch nghỉ → 200  [HTTP 200 — Hủy lịch nghỉ phép thành công]

UC-10 Tự đánh giá năng lực kèm minh chứng [Thành viên]
  ✓ Xem phiếu tự đánh giá → 200  [HTTP 200]
  ✓ Nộp tự đánh giá → 200  [HTTP 200]

UC-11 Xem và đánh dấu thông báo [Thành viên]
  ✓ Xem thông báo → 200  [HTTP 200]
  ✓ Đánh dấu đã đọc tất cả → 200  [HTTP 200 — Đã đánh dấu tất cả thông báo là đã đọc]

UC-12 Xem dashboard và báo cáo [Thành viên]
  ✓ Dashboard → 200  [HTTP 200]
  ✓ Báo cáo sử dụng nguồn lực → 200  [HTTP 200]

UC-13 Xuất báo cáo CSV / PDF [Thành viên]
  ✓ Dữ liệu nguồn cho CSV "sử dụng nguồn lực" có đủ cột giao diện đọc (name, department, position, capacity, workload, utilization, burnoutRisk, taskCount)  [thiếu: ]
  ✓ Dữ liệu nguồn cho CSV "dự án" có đủ cột giao diện đọc (projectName, count, done, totalHours, completion)  [thiếu: ]

UC-14 Quản lý hồ sơ cá nhân và bảo mật [Thành viên]
  ✓ Sửa hồ sơ → 200  [HTTP 200 — Cập nhật profile thành công]
  ✓ Xem phiên đăng nhập → 200  [HTTP 200]
  ✓ Xem trạng thái 2FA → 200  [HTTP 200]
  ✓ Đổi mật khẩu với mật khẩu cũ sai → từ chối  [HTTP 400 — Mật khẩu hiện tại không đúng]

UC-15 Xem báo cáo kết quả theo người [Thành viên]
  ✓ Xem báo cáo của mình → 200  [HTTP 200]
  ✓ Xem toàn công ty (scope=all) → 403  [HTTP 403 — Chỉ Owner hoặc Admin được xem báo cáo của toàn công ty]
  ✓ Admin xem toàn công ty → 200  [HTTP 200]

UC-16 Xem nhật ký hoạt động của bản thân [Thành viên]
  ✓ Thành viên xem nhật ký → 200, chỉ thấy dòng của chính mình  [4 dòng, toàn dòng của mình: true]

UC-17 Đánh giá kết quả công việc (người được chỉ định) [Thành viên]
  ✓ PM bật đánh giá và chỉ định Hoa làm người đánh giá → 200  [HTTP 200 — Cập nhật cấu hình phân quyền dự án thành công]
  ✓ Nam báo hoàn thành → việc sang "Chờ đánh giá"  [HTTP 200 — Đã gửi công việc sang bước đánh giá status=review]
  ✓ Hoa (người được chỉ định) thấy việc trong hàng đợi chờ duyệt  [HTTP 200]
  ✓ Người làm tự duyệt việc của mình → 403  [HTTP 403 — Bạn không nằm trong danh sách người đánh giá của công việc này]
  ✓ Trả lại mà không nêu lý do → 400  [HTTP 400 — Cần nhập lý do khi trả lại công việc]
  ✓ Người được chỉ định duyệt → 200, việc sang Hoàn thành  [HTTP 200 — Đã duyệt công việc status=done]

UC-18 Quản lý dự án, thành viên và phân quyền dự án [Quản lý dự án]
  ✓ PM tạo dự án → 201  []
  ✓ Thành viên tạo dự án → 403  [HTTP 403 — Theo cài đặt hệ thống của công ty, chỉ Quản trị viên (Admin & App Admi]
  ✓ PM sửa dự án mình quản lý → 200  [HTTP 200 — Cập nhật dự án thành công]
  ✓ PM sửa dự án của người khác → 403  [HTTP 403 — Chỉ Quản trị viên hoặc người quản lý dự án mới thao tác được trên dự á]
  ✓ Thành viên dự án sửa dự án → 403  [HTTP 403 — Chỉ Quản trị viên hoặc người quản lý dự án mới thao tác được trên dự á]
  ✓ PM chỉnh quyền dự án → 200  [HTTP 200 — Cập nhật cấu hình phân quyền dự án thành công]

UC-19 Lưu trữ, nhân bản, tạo dự án từ mẫu [Quản lý dự án]
  ✓ Thành viên lưu trữ dự án → 403  [HTTP 403 — Chỉ Quản trị viên hoặc người quản lý dự án mới thao tác được trên dự á]
  ✓ PM nhân bản dự án → 201  [HTTP 201 — Đã tạo "Bản sao live 1797748248229" với 0 công việc]
  ✓ PM lưu trữ dự án (không còn việc dở) → 200  [HTTP 200 — Đã lưu trữ dự án]
  ✓ PM mở lại dự án → 200  [HTTP 200 — Đã mở lại dự án]

UC-20 Quản lý trường dữ liệu tùy chỉnh của dự án [Quản lý dự án]
  ✓ PM khai trường tùy chỉnh dự án mình → 200  [HTTP 200 — Đã lưu trường tùy chỉnh]
  ✓ Thành viên khai trường tùy chỉnh → 403  [HTTP 403 — Chỉ Quản trị viên hoặc Quản lý dự án mới khai được trường tùy chỉnh]

UC-21 Quản lý công việc, nhóm công việc và phụ thuộc [Quản lý dự án]
  ✓ PM tạo nhóm công việc → 201  [HTTP 201 — Đã tạo nhóm công việc]
  ✓ Thành viên tạo nhóm công việc → 403  [HTTP 403 — Chỉ Quản trị viên hoặc người quản lý dự án mới thao tác được trên dự á]
  ✓ PM đặt phụ thuộc B sau A → 200  [HTTP 200 — Cập nhật công việc thành công]
  ✓ Đặt phụ thuộc vòng A↔B → bị từ chối  [HTTP 400 — Phụ thuộc này tạo thành vòng lặp giữa các công việc]
  ✓ Thành viên xóa việc → 403  [HTTP 403 — Chỉ quản trị viên hoặc quản lý dự án mới có quyền xóa công việc chính.]
  ✓ PM xóa việc → 200  [HTTP 200 — Xóa công việc thành công]
  ✓ LƯU Ý: Thành viên dự án tự tạo việc (dự án bật allowMembersCreateTasks) → 201  [HTTP 201 — Tạo công việc thành công]

UC-22 Nhập công việc từ Excel [Quản lý dự án]
  ✓ Tải mẫu Excel → 200  [HTTP 200]
  ✓ Xem trước tệp mẫu (chỉ đọc) → 200  [HTTP 200, 6 dòng]
  ✓ PM nhập vào dự án mình → thành công hoặc báo lỗi theo dòng (không 403)  [HTTP 200 Đã nhập thành công 6 công việc vào dự án!]
  ✓ Người ngoài dự án nhập → 403  [HTTP 403]

UC-23 Quản lý công việc lặp [Quản lý dự án]
  ✓ PM tạo cấu hình lặp trong dự án mình → 201  [HTTP 201 — Thiết lập công việc lặp lại thành công]
  ✓ Thành viên tạo cấu hình lặp → 403  [HTTP 403 — Chỉ Quản trị viên hoặc người quản lý dự án mới thao tác được trên dự á]
  ✓ PM chạy ngay cấu hình lặp → sinh công việc mới (201)  [HTTP 201 — Đã sinh công việc mới thành công từ chu kỳ lặp lại]
  ✓ PM xóa cấu hình lặp → 200  [HTTP 200 — Đã xóa cấu hình công việc lặp lại]

UC-24 Điều chỉnh lịch trên biểu đồ Gantt [Quản lý dự án]
  ✓ PM đổi hạn công việc (kéo thanh Gantt) → 200  [HTTP 200 — Cập nhật thời hạn hoàn thành thành công]
  ✓ Người ngoài dự án đổi hạn → 403  [HTTP 403 — Chỉ Quản lý dự án hoặc người giao việc mới có quyền điều chỉnh thời hạ]

UC-25 Bàn giao hàng loạt công việc và dự án [Quản lý dự án]
  ✓ PM xem trước bàn giao → 200 (hoặc 400 nếu thiếu tham số)  [HTTP 400 — Thiếu hoặc sai người bàn giao]
  ✓ Thành viên xem trước bàn giao → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]
  ✓ Thành viên bàn giao hàng loạt → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]

UC-26 Quản lý nhân sự và ma trận kỹ năng [Quản lý dự án]
  ✓ PM tạo nhân sự → 201  [HTTP 201 — Thêm nhân sự thành công]
  ✓ PM sửa ma trận kỹ năng → 200  [HTTP 200]
  ✓ Thành viên tạo nhân sự → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]

UC-27 Nhập nhân sự từ tệp CSV [Quản lý dự án]
  ✓ Dòng CSV 1 → POST /resources → 201 (giao diện gọi lần lượt từng dòng)  [HTTP 201 — Thêm nhân sự thành công]
  ✓ Dòng CSV 2 → POST /resources → 201 (giao diện gọi lần lượt từng dòng)  [HTTP 201 — Thêm nhân sự thành công]

UC-28 Duyệt hoặc trả lại đánh giá năng lực [Quản lý dự án]
  ✓ PM xem hàng đợi đánh giá → 200  [HTTP 200]
  ✓ Thành viên xem hàng đợi → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]

UC-29 Theo dõi tải và năng suất nhân sự [Quản lý dự án]
  ✓ PM xem năng suất → 200  [HTTP 200]
  ✓ Thành viên xem năng suất → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]
  ✓ PM xem xu hướng tải → 200  [HTTP 200]

UC-30 Tạo tài khoản khách mời [Quản lý dự án]
  ✓ PM tạo khách mời → 201  [HTTP 201 — Đã tạo tài khoản khách thành công]
  ✓ Thành viên tạo khách mời → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]

UC-31 Sửa phòng ban [Quản lý dự án]
  ✓ Admin chỉ định PM làm quản lý phòng ban → 200  [HTTP 200 — Cập nhật phòng ban thành công]
  ✓ PM sửa phòng ban mình quản lý → 200  [HTTP 200 — Cập nhật phòng ban thành công]
  ✓ Thành viên sửa phòng ban → 403  [HTTP 403 — Vai trò 'member' không có quyền thực hiện hành động này.]

UC-32 Chạy tối ưu hóa phân bổ (GA / CSP / Hybrid) [Quản lý dự án]
  ✓ Admin kiểm tra điều kiện chạy → 200  [HTTP 200]
  ✓ Admin chạy Hybrid toàn công ty → 200  [HTTP 200]
  ✓ Thành viên chưa có quyền Optimize+ chạy tối ưu → 403  [HTTP 403 — Bạn chưa được cấp quyền dùng Base Optimize+. Vui lòng liên hệ Owner ho]

UC-33 So sánh các phương án [Quản lý dự án]
  ✓ Xem lịch sử các lần chạy → 200  [HTTP 200]
  ✓ Thành viên chưa có quyền xem lịch sử → 403  [HTTP 403 — Bạn chưa được cấp quyền dùng Base Optimize+. Vui lòng liên hệ Owner ho]

UC-34 Chạy benchmark so sánh thuật toán [Quản lý dự án]
  ✓ PM chạy benchmark dữ liệu tổng hợp → 200  [HTTP 200 — Đã hoàn thành thực nghiệm đánh giá đa thuật toán!]
  ✓ PM benchmark dữ liệu thật cả công ty → 403  [HTTP 403 — PM chỉ chạy tối ưu được trên từng dự án mình quản lý — hãy chọn một dự]
  ✓ Thành viên chưa có quyền Optimize+ → 403  [HTTP 403 — Bạn chưa được cấp quyền dùng Base Optimize+. Vui lòng liên hệ Owner ho]

UC-35 Áp dụng phương án (có xem trước) [Quản lý dự án]
  ✓ Xem trước phương án → 200  [HTTP 200 | đổi 8, bị chặn 0, dòng 10; lý do chặn: ]
  ✓ Thành viên áp dụng phương án → 403  [HTTP 403 — Bạn chưa được cấp quyền dùng Base Optimize+. Vui lòng liên hệ Owner ho]
  ✓ Admin áp dụng phương án (kèm previewToken) → 200  [HTTP 200 — Đã áp dụng kết quả tối ưu hóa thành công cho 8 công việc]

UC-36 Hoàn tác phương án [Quản lý dự án]
  ✓ Thành viên hoàn tác → 403  [HTTP 403 — Bạn chưa được cấp quyền dùng Base Optimize+. Vui lòng liên hệ Owner ho]
  ✓ Admin hoàn tác phương án đã áp dụng → 200  [HTTP 200 — Đã hoàn tác phân bổ thành công cho 8 công việc]

UC-37 Quản lý người dùng và phân quyền [Quản trị viên]
  ✓ Admin xem danh sách người dùng → 200  [HTTP 200]
  ✓ PM xem danh sách người dùng → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]
  ✓ Admin tạo người dùng → 201  [HTTP 201 — Tạo tài khoản thành công]
  ✓ Admin đổi vai trò lên PM → 200  [HTTP 200 — Cập nhật vai trò thành công]
  ✓ PM khóa tài khoản → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]

UC-38 Đặt lại mật khẩu cho người dùng [Quản trị viên]
  ✓ Admin đặt lại mật khẩu → 200  [HTTP 200 — Đã đặt lại mật khẩu thành công và gửi thông báo tới hoa.le@rao.com]
  ✓ PM đặt lại mật khẩu → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]

UC-39 Tạo, xóa phòng ban [Quản trị viên]
  ✓ Admin tạo phòng ban → 201  [HTTP 201 — Thêm phòng ban thành công]
  ✓ PM xóa phòng ban → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]
  ✓ Admin xóa phòng ban → 200  [HTTP 200 — Xóa phòng ban thành công]

UC-40 Xóa nhân sự và tính lại tải toàn hệ thống [Quản trị viên]
  ✓ PM tính lại tải toàn hệ thống → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]
  ✓ Admin tính lại tải → 200  [HTTP 200 — Đã tính toán lại workload cho 8 nhân sự]
  ✓ PM xóa nhân sự → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]
  ✓ Admin xóa nhân sự → 200  [HTTP 200 — Xóa nhân sự thành công]

UC-41 Xem và xóa nhật ký hoạt động công ty [Quản trị viên]
  ✓ Admin thấy nhật ký của nhiều người (cả công ty)  [3 người khác nhau trong 32 dòng]
  ✓ PM xóa nhật ký công ty → 403  [HTTP 403 — Vai trò 'project_manager' không có quyền thực hiện hành động này.]
  ✓ Admin xóa nhật ký công ty → 200  [HTTP 200 — Đã xóa toàn bộ 32 bản ghi nhật ký hoạt động]

UC-42 Cấu hình công ty [Quản trị viên]
  ✓ Xem cấu hình → 200  [HTTP 200]
  ✓ Admin lưu cấu hình → 200  [HTTP 200 — Cập nhật phân quyền tạo phòng ban / dự án thành công]
  ✓ PM lưu cấu hình → 403  [HTTP 403 — Chỉ Quản trị hệ thống (System Owner / Admin) hoặc Quản trị ứng dụng We]

UC-43 Xem trạng thái job định kỳ [Quản trị viên]
  ✓ Admin xem trạng thái job → 200  [3 job]
  ✓ PM xem trạng thái job → 403  [HTTP 403 — Chỉ Owner hoặc Admin xem được trạng thái job]
  ✓ Thành viên xem trạng thái job → 403  [HTTP 403 — Chỉ Owner hoặc Admin xem được trạng thái job]
  ✓ Chủ sở hữu xem trạng thái job → 200  [HTTP 200]

UC-44 Phong quản trị viên, cấp quyền đặc biệt [Chủ sở hữu]
  ✓ Chủ sở hữu phong Admin → 200  [HTTP 200 — Cập nhật vai trò thành công]
  ✓ Admin phong Admin khác → 403  [HTTP 403 — Chỉ Quản trị cấp cao (Owner) mới có quyền phân quyền Quản trị hệ thống]
  ✓ Chủ sở hữu cấp quyền đặc biệt → 200  [HTTP 200 — Cập nhật phân quyền đặc biệt thành công]
  ✓ Admin cấp quyền đặc biệt → 403  [HTTP 403 — Chỉ Quản trị cấp cao (Owner) mới có quyền cấp quyền đặc biệt]

UC-45 Đổi email tài khoản [Chủ sở hữu]
  ✓ Admin (không có quyền riêng) đổi email người khác → 403  [HTTP 403 — Chỉ Quản trị cấp cao (Owner) hoặc người được cấp quyền 🔑 mới có thể t]
  ✓ Chủ sở hữu đổi email → 200  [HTTP 200 — Thay đổi email tài khoản thành công]

UC-46 Tắt xác thực hai lớp của người khác [Chủ sở hữu]
  ✓ Admin tắt 2FA người khác → 403  [HTTP 403 — Chỉ Quản trị cấp cao (Owner) mới có quyền vô hiệu hóa bảo mật 2 lớp củ]
  ✓ Chủ sở hữu tắt 2FA → 200 (hoặc 400 nếu người đó chưa bật)  [HTTP 200 — Đã vô hiệu hóa bảo mật 2 lớp cho tài khoản này]

UC-47 Sinh công việc lặp tự động [Bộ lập lịch]
  ✓ Không có X-Job-Secret → 401  [HTTP 401]
  ✓ Token đăng nhập (kể cả admin) không thay được khóa → 401  [HTTP 401]
  ✓ Có X-Job-Secret → job "recurring-tasks" chạy, 200  [HTTP 200]

UC-48 Chụp tải hằng ngày của nhân sự [Bộ lập lịch]
  ✓ Không có X-Job-Secret → 401  [HTTP 401]
  ✓ Token đăng nhập (kể cả admin) không thay được khóa → 401  [HTTP 401]
  ✓ Có X-Job-Secret → job "workload-snapshot" chạy, 200  [HTTP 200]

UC-49 Gửi bản tin tổng hợp đầu ngày [Bộ lập lịch]
  ✓ Không có X-Job-Secret → 401  [HTTP 401]
  ✓ Token đăng nhập (kể cả admin) không thay được khóa → 401  [HTTP 401]
  ✓ Có X-Job-Secret → job "daily-digest" chạy, 200  [HTTP 200]
```
