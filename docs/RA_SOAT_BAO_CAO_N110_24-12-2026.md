# Rà soát báo cáo N110 so với code (24/12/2026)

- **Tài liệu:** `docs/N110_MultiProjectWorkflow_BaoCao_updated.docx`, bản lưu 22/12/2026 00:52, 133 trang PDF. Số trang dưới đây là **số trang in** (trang PDF = trang in + 13).
- **Code đối chiếu:** commit `6a26499` (origin/main, 22/12/2026 19:38). Khi một con số chỉ đúng ở thời điểm viết, tôi đo thêm tại `dc1947a` (20/12/2026).
- **Phạm vi:** toàn bộ chữ từ Lời mở đầu đến Phụ lục, 42 bảng, 30 hình, mục lục, danh mục hình/bảng, 16 tài liệu tham khảo.
- Mục 1 đến 8 ghi trạng thái **lúc rà soát**, khi chưa sửa gì. Những gì đã sửa sau đó nằm ở **mục 9**.

Cách lấy minh chứng: (1) đọc code, ghi `file:dòng`; (2) chạy lại bộ kiểm thử và script đo trên bản sao riêng; (3) dựng server riêng với dữ liệu mẫu và gọi API thật; (4) mở từng hình trong docx để xem.

## 1. Kết luận

Phần lõi của báo cáo đúng với code: công thức, tham số thuật toán, ràng buộc, kiến trúc, dữ liệu, và các bảng thực nghiệm chạy lại được đều ra cùng số. Có **8 chỗ sai cần sửa trước khi nộp**, **14 chỗ nên chỉnh** và **9 điểm phát hiện ở code**. Nặng nhất là chú thích Turnitin không khớp ảnh, và một số câu về phân quyền bị API thật bác bỏ.

## 2. Chỗ sai, cần sửa (A)

| # | Vị trí | Báo cáo viết | Thực tế và minh chứng | Đề xuất |
|---|---|---|---|---|
| A1 | Phụ lục Turnitin, tr. 120; chú thích Hình PL-1; danh mục hình | Nộp 01/12/2026, mã `…3726753958`, 124 trang, 33.350 từ, 5% | **Ảnh ghi khác:** nộp 08/12/2026 22:26, mã `trn:oid:::1:3734428027`, **137 trang, 37.358 từ, 4%** (Internet 3%, ấn phẩm 4%, sinh viên 4%) | Sửa cả ba chỗ theo ảnh, hoặc thay ảnh đúng của lần nộp 01/12 |
| A2 | Bảng 1-1 tr. 8–9 (dòng "Sửa toàn bộ thông tin", "Thiết lập phụ thuộc"); mục 1.4.4 tr. 13 "Hệ thống chặn thành viên chuyển công việc sang người khác" | Thành viên: Không | Thành viên là **người tạo việc** sửa được hạn, ưu tiên, giờ, **đổi người thực hiện** và đặt phụ thuộc: gọi API thật trả 200 và đã lưu. `middleware/taskAccess.js:220` (`canModifyTask`), `:417`; giao diện cũng cho phép: `client/src/utils/taskPermissions.js` (`isCreator`) | Thêm ghi chú (13): "trừ công việc do chính mình tạo, hoặc khi dự án bật công tắc tương ứng cho người thực hiện". Sửa 1.4.4: "Với công việc do người khác tạo, thành viên không được chuyển người thực hiện hay đổi phạm vi, trừ khi dự án cho phép" |
| A3 | Mục 4.2.3 tr. 55 | "Quyền tải lên theo quyền bình luận" | Người cùng công ty nhưng ngoài dự án: xem việc 200, **bình luận 201, tải tệp 403** | "Quyền tải tệp chặt hơn quyền bình luận: người ngoài dự án không tải lên được" |
| A4 | Mục 3.10 tr. 48 | Dự án lưu trữ: "**mọi** thao tác ghi … trả 409" | Sửa dự án, tạo việc, bình luận: 409 (đúng). Nhưng **tạo nhóm việc 201**, **bàn giao hàng loạt 200 và đổi được người quản lý**, tạo việc lặp bị chặn bằng 400 | Sửa code (xem D3), hoặc viết "các thao tác ghi lên thông tin dự án, công việc và bình luận trả 409" |
| A5 | Bảng 3-1 tr. 22 | "các thao tác nhạy cảm được ghi log" | Gọi API rồi đếm nhật ký: đổi vai trò, phong Owner, đổi email, khóa/mở tài khoản, đặt lại mật khẩu, cấp quyền đặc biệt, cấp quyền ứng dụng, đổi phân quyền dự án, thêm/gỡ thành viên đều **+0 dòng**. Chỉ đổi quản lý trực tiếp là +1 | Sửa code (D2), hoặc viết "nhật ký ghi thao tác trên dự án, công việc, phòng ban, nhân sự và tối ưu hóa; chưa ghi thay đổi vai trò và quyền tài khoản" và đưa vào mục 5.2 |
| A6 | Mục 1.4.2 tr. 12; ghi chú (10) Bảng 1-1 tr. 10 | "chỉ Owner được phong quản trị viên" | `PUT …/role`: quản trị viên thường bị 403 (đúng). Nhưng `POST /auth/users` với `role: admin` do quản trị viên **không phải Owner** gọi trả **201, lưu role=admin**. `auth.routes.js:160`, `auth.controller.js:614` | Nên sửa code (D1), giữ nguyên câu chữ |
| A7 | Bảng 4-2 tr. 67, Bảng 4-18 tr. 95 | Mobile logic 70/71 | Đếm từng bộ: 38 + 13 + 14 + 5 = **70 ca, đạt 69**. Ca hỏng đúng như mô tả (`taskPermissions.js`) | Sửa thành 69/70. Nhánh `Mr.Tien` đã có bản sửa ca này (`3cfbd94`); gộp vào thì ghi 70/70 |
| A8 | Bảng PL-11 tr. 119 | "53 bộ kiểm thử server" | `server/tests/run.mjs` có 51 bộ; chỗ khác trong báo cáo đều ghi 51 | Sửa thành 51 |

## 3. Chỗ nên chỉnh (B)

| # | Vị trí | Vấn đề và minh chứng | Đề xuất |
|---|---|---|---|
| B1 | Bảng 4-2, 4-18, tr. 67, 95 | Số web đúng ở ngày 20/12, nhưng hai commit tối 22/12 đã đổi: 34 → **35 tệp**, 152 → **161 ca**, 2.828 → **2.838 khóa**, 7.057 → **7.061 mô-đun**, gói chính → 996,95 kB; e2e còn 94/95 (D9) | Ghi rõ "đo tại commit dc1947a", hoặc sửa D9 rồi cập nhật số mới |
| B2 | Bảng 4-2 tr. 67 so với mục 1.3, Bảng 4-1 tr. 50, Bảng PL-6 | MongoDB khi thì 8.0, khi thì 7.0, khi thì 7. `docker-compose.yml` dùng 6; máy tôi chạy lại dùng 7.0.12 | Thống nhất một phiên bản thử nghiệm |
| B3 | Bảng 3-6 (dòng 2.1), Hình 3-8, 3-9, tr. 38–41 | Ghi xem trước bị từ chối nếu thiếu quyền, chưa hoàn tất hoặc đã áp dụng. Thực tế xem trước vẫn trả 200 kèm `canApply=false`; PM ngoài dự án cũng xem được (D4). Lời từ chối chỉ có ở bước áp dụng | Chuyển điều kiện sang bước 4: "áp dụng bị từ chối…; xem trước chỉ báo không áp dụng được" |
| B4 | Mục 4.6.3 tr. 93 | "20 đến 260 ms … gần như không đổi". Bảng 4-17 nhỏ nhất là **36 ms**; `/resources` tăng 41 → 89, `/projects` tăng 54 → 109 | "36 đến 256 ms; danh sách công việc và dashboard gần như không đổi, nhân sự và dự án tăng khoảng gấp đôi" |
| B5 | Bảng PL-3, 7.1, PL-7 | "16 tuần" từ 03/08 đến 06/12/2026 thực ra là **18 tuần**. Dòng "Tuần 12–14" dài 4 tuần, "Tuần 15–16" dài 3 tuần | Đổi thành 18 tuần hoặc sửa mốc |
| B6 | Mục 3.9, 5.2 tr. 98, PL tr. 109 | "nhập/xuất Excel". Code chỉ **nhập** Excel và tải tệp mẫu (`excelTaskImport.service.js`); xuất dữ liệu là CSV | "nhập Excel, xuất CSV" |
| B7 | Danh mục viết tắt và mục 2.8 | OWASP: "Open Worldwide…" và "Open Web…" | Dùng "Open Worldwide" |
| B8 | Bảng 4-1 (`node:assert`), mục 1.3 và PL-6 (`node:test`) | Chỉ 4 bộ dùng `node:test`; phần lớn dùng khung kiểm tra tự viết | "node:test và khung kiểm tra tự viết trên Node" |
| B9 | PL tr. 109 | Lịch "Tháng/Tuần" (có cả Ngày: `views/DayView.jsx`); "JWT lưu bộ nhớ" (còn bản sao localStorage: `tokenStore.js`, mục 2.8 viết đúng) | Sửa hai cụm |
| B10 | PL mục 8 tr. 112 | "Bố cục dự kiến" khác bố cục thật; nhắc bài báo SSRC-II trong phụ lục nhưng quyển không có | Ghi chú đây là đề cương ban đầu, hoặc bỏ ý bài báo |
| B11 | Abstract, bìa, PL-3, thuộc tính PDF | Tên đề tài tiếng Anh và tên trong metadata không giống nhau | Thống nhất |
| B12 | Mục 2.8, 4.2.1 | Đường dẫn đăng nhập một lần cấp phiên luôn, không hỏi 2FA/OTP | Nêu ngoại lệ này |
| B13 | Danh mục PL-1 | `EMAIL_OTP_ENABLED`, `UPLOAD_DIR` đúng với code nhưng không có trong `.env.example` | Bổ sung vào tệp mẫu |
| B14 | TLTK [10], [13] | [10] thiếu "truy cập"; [13] ghi ngày "(05-2025)" khác kiểu | Thống nhất định dạng |

### Hình cần vẽ hoặc chụp lại

| # | Hình | Vấn đề | Đề xuất |
|---|---|---|---|
| H1 | 4-1, 4-2, 4-5, 4-13 | **Lộ email cá nhân thật**; 4-2 và 4-13 còn lộ địa chỉ IP | Che hoặc chụp bằng tài khoản mẫu |
| H2 | 3-11 | Quản lý dự án – Dự án ghi 0..1, trong khi một người quản lý nhiều dự án; Công ty – User ghi 1–1 và hình thoi đặt ở phía User; `CSPSolver` không nối với lớp cha; các nhãn bội số chồng chữ ở LeavePeriod, Skill, Department, ProjectMember, TaskGroup | Sửa thành 0..*; User 1..* và hình thoi phía Company; nối hoặc chú thích CSPSolver; giãn nhãn |
| H3 | 4-3 và 4-4 | Cùng một dự án: 20% ở Dashboard, 40% ở danh sách | Chụp lại, hoặc giải thích hai cách tính |
| H4 | 4-3 | Có cảnh báo "Job định kỳ không chạy đúng hạn" (xem D5) | Chụp lại sau khi job chạy |
| H5 | 4-5 | Còn nhãn nội bộ "(Bài 86)" (`vi.json:1221`) | Bỏ nhãn rồi chụp lại |
| H6 | 4-13 | Hiện mã thô `BULK_REASSIGN`; dòng mô tả "toàn bộ lịch sử thao tác" không đúng (A5) | Việt hóa nhãn, sửa mô tả |
| H7 | 3-6 | Nhánh "tìm được miền khả thi": thực tế `cspFeasible` là CSP giải được **toàn bộ** bài toán hay không | Đổi chữ trong hình |
| H8 | 3-4 | Vẽ bình luận/checklist có ghi nhật ký; `task/collaboration.js` không có lệnh ghi nhật ký nào | Bỏ bước đó |
| H9 | 3-3, 3-5, 3-7, 3-9 | Ký hiệu `_GUI/_BUS/_DAO` không được giải thích, trong khi mục 3.6 nói controller gọi thẳng model | Thêm một câu chú thích quy ước |

## 4. Phát hiện ở code (D)

| # | Phát hiện | Minh chứng | Đề xuất |
|---|---|---|---|
| D1 | Quản trị viên thường tạo được tài khoản admin, vượt luật "chỉ Owner" | API trả 201, role lưu = admin | Chặn trong `createUser` |
| D2 | Thao tác quyền và tài khoản không ghi nhật ký | Đo +0 dòng cho 12 thao tác | Thêm `logActivity` |
| D3 | Dự án lưu trữ vẫn tạo được nhóm việc và bàn giao được quản lý | API trả 201 và 200 | Chặn 409 |
| D4 | PM xem trước được kết quả tối ưu của dự án không quản lý | `GET /:id` 403 nhưng `GET /:id/preview` 200; `getResultPreview` (`optimization.controller.js:743`) chỉ kiểm công ty | Dùng cùng kiểm tra với `GET /:id` |
| D5 | `.env.production.example` đặt `INTERNAL_JOB_SECRET`, còn server đọc `JOB_SECRET` (`internal.routes.js:17`). Làm theo tệp mẫu thì cả ba job bị tắt (503) | Đọc code | Đổi tên biến trong tệp mẫu |
| D6 | Thêm thành viên bằng id không tồn tại vẫn trả 201 | API thật; trái Bảng 3-3 bước 6 "Kiểm tra tài khoản" | Trả 400/404 |
| D7 | Tùy chọn email "áp dụng tối ưu" và "được thêm vào dự án" không có nơi nào gửi | Chỉ thấy khai báo, không có lời gọi | Gửi thật hoặc ẩn tùy chọn |
| D8 | Tạo tài khoản không nhập mật khẩu thì dùng `123456` | `auth.controller.js:617` | Sinh ngẫu nhiên |
| D9 | Commit `6a26499` làm hỏng một ca e2e: gõ "React" vào ô Tên kỹ năng rồi bấm ra ngoài thì chữ bị xóa | `13-workspace-ux.spec.js:40` hỏng 3/3 lần trên bản mới. `RequiredSkillPicker.jsx` xóa chữ tìm kiếm khi danh sách đóng, phải chọn trong danh sách mới được lưu | Giữ chữ đã gõ khi rời ô, hoặc sửa ca kiểm thử nếu đây là chủ ý |

## 5. Phần đã khớp và minh chứng

| Phần | Nội dung đã kiểm | Minh chứng |
|---|---|---|
| Mục lục, danh mục | 148/148 mục đúng số trang; mọi hình và bảng được nhắc đều có chú thích | So chữ từng mục với từng trang PDF |
| Chương 1 | Phạm vi, giới hạn tệp 10 MB/20 tệp, công nghệ, 6 trạng thái, 7 loại tác nhân. Bảng 1-1 khớp trừ A2, A6 | `package.json`, route và middleware quyền |
| Chương 2, GA | Trọng số 0,30/0,35/0,15/0,20; quần thể 100, 500 thế hệ, lai 0,8, đột biến 0,1, dừng sau 50 thế hệ | `scoring.js:20-25, 309-440`; `GeneticAlgorithm.js:42-49, 116-160` |
| Chương 2, CSP và Greedy | 10.000 bước, 30 giây, ngưỡng 0,5, AC-3, MRV, H1–H4, S1–S3 (0,35/0,30/0,15) | `CSPSolver.js:43-52, 328-357, 417-483, 528-540`; `GreedyAllocator.js` |
| Mục 2.5, clique | 21 việc mở, 11 có phụ thuộc, 3 cạnh; 2 việc/1 cạnh; demo 13 việc/1 cạnh; clique lớn nhất 2 | Đo lại (chỉ đọc) bằng chính hàm của bộ giải. Riêng DB kiểm thử nay có 11 việc thay vì 4 vì đã chạy test tiếp |
| Chương 3 | 76 use case, 154 endpoint, 14 nhóm route, 15 collection; controller công việc 3.305 dòng/6 tệp | Đếm từ code |
| Hình 3-12 (ERD) | 15 collection, tên trường khớp model | Phóng to hình, so với schema Mongoose nạp từ code |
| Mục 4.2 | Phiên đăng nhập, 2FA, OTP email, vòng đời dự án, trường tùy chỉnh, đánh giá năng lực, ba job | Đọc code và bộ kiểm thử tương ứng |
| Chương 5 | Hạn chế về mobile, thuật toán chạy đồng bộ, số liệu 4.6.3 | Đọc code, đối chiếu bảng |
| Tài liệu tham khảo | 16/16 mục đều được trích dẫn | Quét số trích dẫn |

### Thực nghiệm

| Bảng | Kết quả chạy lại |
|---|---|
| 4-11, 4-12 | Trùng từng ô |
| 4-13 | Trùng fitness, kỹ năng, độ lệch tải, quá tải, ngữ cảnh, 22/30 và 17/30; chỉ thời gian khác (phụ thuộc máy) |
| 4.6.1 (ngưỡng) | Trùng mọi trung bình, số trận thắng và p. Độ lệch chuẩn là loại **chia cho N**; nên ghi chú |
| 4-14, 4-15, 4-16 | Khớp dữ liệu gốc. Chạy lại thật 100×20 và 250×50: cùng fitness, H1, H2. **Chưa chạy lại** từ 500×100 trở lên |
| Lọc miền 1,4 / 5,8 ms | Đo lại 1,0 / 4,7 ms, cùng cỡ |
| 4-17 | **Chưa đo lại**; chỉ có tệp kết quả và script trên nhánh `Mr.Tien` |

### Kiểm thử

| Lớp | Báo cáo | Chạy lại |
|---|---|---|
| Server | 51/51 bộ | **51/51 đạt**; 57 ca CSP, 30 chấm điểm, 42 Hybrid, 1.122 phạm vi danh sách |
| Web, logic | 152 ca, 2.828 khóa | 152/152; 2.828 khóa ở bản 20/12 |
| Web, giao diện | 34 tệp, 152 ca | Bản mới nhất: **35 tệp, 161/161 đạt**. Bản 20/12: đủ 34 tệp/152 ca, đạt 151 khi chạy cả bộ lúc máy đang tải nặng; ca còn lại (`reports-page`) đạt khi chạy riêng |
| Mobile, giao diện | 63/63 | 63/63 (lần đầu hỏng 8 ca vì hết giờ do tôi chạy cùng lúc nhiều việc; chạy riêng thì đạt) |
| Mobile, logic | 70/71 | 69/70 (A7) |
| E2E | 95 ca/13 tệp | Đủ 95 ca/13 tệp. Bản mới nhất: **94 đạt, 1 hỏng** (D9). Ca hỏng này đạt 3/3 lần liên tiếp trên bản 20/12 (trước đó hỏng một lần ở một bước khác), nên câu "95 ca đều đạt ngày 20/12" không bị bác bỏ, nhưng tôi không chạy lại cả 95 ca trên bản đó |
| Build | 7.057 mô-đun, 995,85 kB | 7.057 mô-đun, 995,84 kB ở bản 20/12 |

Các ca tiêu biểu trong Bảng 4-4 đến 4-9 được tìm trong nhật ký chạy: phần lớn có dòng kiểm tra tương ứng (ví dụ TC_CSP01 0,625 → 0,875; TC_HR01 2,29 giờ và 5,71 giờ; TC_SEC01 đăng ký đồng thời chỉ một Owner). TC_SEC04 (phát hiện dùng lại refresh token) nằm trong bộ `refresh-token`, bộ này đạt cả.

## 6. Từng hình

| Hình | Kết quả |
|---|---|
| Logo, 2-1, 3-1, 3-2, 3-10, 3-12 | Khớp |
| 3-3, 3-5, 3-7 | Khớp luồng; thiếu chú thích ký hiệu (H9) |
| 3-4, 3-6, 3-8, 3-9, 3-11 | Có chỗ sai (H8, H7, B3, B3, H2) |
| 4-6, 4-9, 4-10, 4-12, 4-14, 4-15 | Khớp chữ và số trong bài |
| 4-1, 4-2, 4-3, 4-4, 4-5, 4-13 | Cần che hoặc chụp lại (H1, H3–H6) |
| 4-7 | Việc "Đang làm" nhưng tiến độ 100%; nên chọn việc khác |
| 4-8 | "11 nhân sự / 3 phòng" nhưng tab ghi "Phòng ban (1)" |
| 4-11 | Tiêu đề cột "Capacity / Workload" ngược với giá trị (9,1h/40h) |
| PL-1 | Không khớp chữ (A1) |

## 7. Từng bảng

| Bảng | Kết quả |
|---|---|
| 2-1, 2-2, 2-3, 3-2, 3-4, 3-5, 3-7, 3-8 | Khớp |
| 1-1 | Lệch A2, A6 |
| 3-1 | Lệch A5 |
| 3-3 | Bước 6 lệch D6 |
| 3-6 | Lệch B3 |
| 3-9 | Khớp |
| 4-1 | Phiên bản khớp `package.json`; xem B2, B8 |
| 4-2, 4-18 | Lệch A7; số web đã cũ (B1) |
| 4-3 đến 4-10 | Có kiểm thử tương ứng và đều đạt |
| 4-11 đến 4-16 | Khớp (mục 5) |
| 4-17 | Khớp tệp kết quả gốc, chưa đo lại |
| PL-1, PL-4, PL-5, PL-8, PL-9 | PL-1 khớp code. PL-4 (so sánh phần mềm khác), PL-8, PL-9 không kiểm được bằng code |
| PL-2 | Là danh sách tiêu chí nên không sai; hiện dòng 4 (mobile "Tất cả ca đạt") và dòng 7 (JOB_SECRET, xem D5) chưa thỏa |
| PL-3, PL-7, PL-10 | Lệch số tuần (B5); PL-10 có kỳ 14 và 15 dài hai tuần |
| PL-6 | Xem B2, B8 |
| PL-11 | Lệch A8 |

## 8. Chưa kiểm được

- Bảng 4-17 và các cỡ từ 500×100 của Bảng 4-14 đến 4-16: chỉ đối chiếu dữ liệu gốc, chưa chạy lại.
- Nhận xét về phần mềm khác (PL-4), phân công nhóm, nhật ký theo kỳ: không có trong code.
- Nội dung các tài liệu tham khảo: chỉ kiểm việc trích dẫn, không mở từng nguồn.
- Phần trăm Turnitin: chỉ so chữ với ảnh.

## 9. Cập nhật ngày 25/12/2026: đã sửa trong code

| # | Trạng thái | Cách sửa |
|---|---|---|
| D1 | Đã sửa | `POST /auth/users` trả 403 khi người tạo không phải Owner mà chọn vai trò quản trị viên |
| D2 | Đã sửa | Ghi nhật ký khi tạo tài khoản, đổi vai trò, khóa/mở, đặt lại mật khẩu, đổi email, tắt 2FA, cấp quyền, phong Owner; thêm, sửa, gỡ thành viên dự án; đổi phân quyền dự án |
| D3 | Đã sửa | Dự án lưu trữ trả 409 khi tạo, sửa, xóa, sắp xếp nhóm việc và khi bàn giao quản lý hàng loạt |
| D4 | Đã sửa | Xem trước phương án dùng cùng kiểm tra phạm vi với `GET /:id` |
| D5 | Đã sửa | Tệp mẫu dùng `JOB_SECRET` |
| D6 | Đã sửa | Thêm thành viên không tồn tại trả 404 |
| D7 | Đã sửa | Ẩn hai tùy chọn "áp dụng tối ưu" và "được thêm vào dự án" vì chưa có email nào gửi |
| D8 | Đã sửa | Bỏ mọi mật khẩu điền sẵn khi tạo tài khoản trên web, nhập CSV và di động. Để trống thì máy chủ sinh ngẫu nhiên và gửi thư mời (trước đây tạo ở trang Nhân sự không gửi email nào). Thư không gửi được thì báo người tạo nhờ quản trị viên đặt lại mật khẩu |
| D9 | Đã sửa | Rời ô Tên kỹ năng thì chữ đã gõ được giữ; trùng kỹ năng đã duyệt thì lấy đúng tên đã duyệt |

Năm lỗi tìm thấy thêm trong lúc sửa, đều đã sửa:

| # | Lỗi | Minh chứng |
|---|---|---|
| D10 | Quản lý dự án đổi được email đăng nhập của người khác qua `PUT /resources/:id` | Bản cũ trả 200, bản mới trả 403 (`server/tests/account-audit.test.mjs`) |
| D11 | Thẻ và danh sách công việc luôn ghi "0/N" ở số mục checklist đã xong | Web đọc `completed`, dữ liệu là `isCompleted`; ảnh chụp trước và sau khi sửa: 0/4 thành 2/4 |
| D12 | Web, trang Báo cáo: tab "Phân bổ theo Phòng ban" luôn trống | Web đọc `byDepartment`, máy chủ trả `departments` |
| D13 | Di động, màn Báo cáo: tỷ lệ tải luôn 0% và mọi phòng gộp thành "Chung" | Đọc `utilizationRate` và `department.name`; máy chủ trả `utilization` và chuỗi. Thêm `mobile/tests/ReportsScreen.test.js` |
| D14 | `npm test` của di động dừng ở ca so khớp tệp quyền, không chạy tới phần giao diện | Hai bản chỉ khác chữ của nhãn vai trò (web đa ngữ). Phép so nay bỏ qua nhãn; thử đổi một luật quyền thì ca này vẫn báo hỏng |

Kiểm thử trên code đã sửa (25/12/2026):

| Lớp | Kết quả |
|---|---|
| Máy chủ | 54/54 bộ sau khi gộp nhánh Mr.Tien (thêm `guest-project-detail`, `excel-import`). Bộ mới `account-audit` có 35 mục; bản 30 mục đầu chạy trên code cũ hỏng 22 mục |
| Web, logic | 152/152 ca, 2.882 khóa Việt/Anh |
| Web, giao diện | 163/163 ca, 35 tệp |
| Di động | Logic 70/70; giao diện 64/64, 12 tệp |
| Playwright | 95/95 ca. Ca giao diện máy tính từng báo tràn ngang chập chờn vì một danh sách đóng dở còn sót lại, trong suốt; ca này nay tải lại trang trước khi đo, chạy lặp 10 lần đều đạt |
| Bản dựng | 7.061 mô-đun, gói chính 1.000,57 kB |

Sơ đồ sửa theo code mới: tuần tự dự án, tuần tự áp dụng/hoàn tác, hoạt động dự án, hoạt động áp dụng/hoàn tác, triển khai VPS (chỉ chỉnh vị trí chữ). Hình 4-3 đến 4-13 chụp lại từ một công ty mẫu, email dạng `@ecolar.example.com`.

## 10. Kiểm lại từng chương trên bản đã gộp Mr.Tien (25/12/2026)

| Phần | Sai hoặc thiếu | Đã sửa | Minh chứng |
|---|---|---|---|
| Lời mở đầu | Tên tác giả và chữ "NP-hard" viết khác phần sau | "Błażewicz", "NP-khó" | Tài liệu [3], mục 2.2 |
| Chương 1 | Nói chỉ quản trị viên tạo tài khoản nhân sự | Thêm: tạo kèm khi quản trị viên hoặc quản lý dự án thêm hồ sơ nhân sự | `server/src/routes/resource.routes.js` (`newUser.role`) |
| Chương 2 | Không thấy sai | | Tham số GA, CSP, Greedy, JWT khớp code |
| Chương 3 | UC-26, UC-27 thiếu tác nhân Dịch vụ email | Bảng 3-2, Hình 3-1, Hình 3-5 | `resource.controller.js` gọi `sendAccountInvite` |
| Chương 3 | Nhật ký thiếu nhóm tài khoản | Bảng 3-1 và mục bảo mật | `auth.controller.js`, `logUserChange` |
| Chương 3 | Chưa nêu khách mời chỉ mở được dự án có liên quan | Mục bảo mật | `project.controller.js`; bộ `guest-project-detail` |
| Chương 4 | Bảng 4-1 ghi lẫn phiên bản khai báo và phiên bản đã cài | React Router 6.30, Express 4.22, Mongoose 8.24, multer 2.4 | `package-lock.json` của client và server |
| Chương 5 | Gói chính ghi 996 kB, Bảng 4-2 ghi 1.000,57 kB | 1.000 kB | Bản dựng 25/12/2026 |
| Phụ lục C | Ghi `companyId`; nói kiểm thử chạy trên mọi PR | `companyName`; chạy trước mỗi lần triển khai | `server/src` không có `companyId`; `.github/workflows` chỉ triển khai |
| Chương 3, 4 | Nhiều bảng, hình không được nhắc trong bài | Thêm câu dẫn cho Bảng 3-1, 3-3 đến 3-6, 3-8, 3-10, 4-1, 4-4 đến 4-9, 4-11, 4-12, 4-18 và Hình 3-7 đến 3-14, 3-16, 3-17 | |

## 11. Dò từng dòng, từng bảng, từng hình (25/12/2026)

### Đã sửa trong báo cáo

| # | Vị trí | Trước | Sau | Minh chứng |
|---|---|---|---|---|
| 1 | Hình 3-17 | "Gửi email (SMTP)" | "Gửi email (HTTPS/SMTP)" | `server/src/services/email.service.js` gửi qua API HTTPS hoặc SMTP; Hình 3-18 cũng ghi vậy |
| 2 | TC_SEC03 | Mã dự phòng bị "xóa", "tiêu hủy" | "đánh dấu đã dùng" | `twoFactor.service.js`, `consumeBackupCode` gán `used = true` |
| 3 | TC_SEC07 | `assignedTo`, `departmentId` | `assignee`, `reviewers`, `taskGroup`, `department` | `server/tests/cross-company-refs.test.mjs` |
| 4 | TC_CSP09 | Gọi thứ tự thử ứng viên là "LCV" | Bỏ chữ "LCV" | `CSPSolver.js` xếp theo điểm ràng buộc mềm S1-S3 |
| 5 | Lời mở đầu | NP-khó là "không có thuật toán nào" chạy đa thức | "đến nay chưa có thuật toán nào" | Định nghĩa NP-khó |
| 6 | Mục 2.6, 4.3, 4.6 | "10 000", "10 250" | "10.000", "10.250" | Cùng cách viết số với phần còn lại |
| 7 | Phụ lục, chi phí | Jira + Tempo "13-18 triệu"/tháng cho 30 người; rẻ hơn "75-85%" | "13,5-21 triệu"; "80-87%" | Tính từ bảng so sánh đối thủ: 450.000-700.000 đ so với 89.000 đ mỗi người |
| 8 | Phụ lục, LTV | 30 tháng "tương ứng" churn 2,5% | "thấp hơn mức 40 tháng ứng với" churn 2,5% | 1 / 0,025 = 40 |
| 9 | Bìa phụ tiếng Anh | Tên đề tài màu đỏ | Màu đen | |

### Cách kiểm và kết quả

| Phần | Cách kiểm | Kết quả |
|---|---|---|
| Toàn bộ chữ | Đọc hết nội dung trích từ tệp Word | Các chỗ sai nằm ở bảng trên |
| 36 hình | Xem từng hình ở cỡ gốc, so với chữ trong bài và code | Sai một nhãn (dòng 1) |
| Bảng 3-2 | So tự động tên 76 use case với 5 tệp sơ đồ `usecase/uc-a` đến `uc-e` | 76/76 khớp, mỗi use case đúng một lần |
| Bảng 4-1 | So với `package-lock.json` của client, server, mobile | Khớp |
| Bảng 4-4 đến 4-9 | So 45 ca với mã kiểm thử | Sai chữ ở ba ca (dòng 2 đến 4) |
| TC_WF03, WF06, WF07 | Không có ca tự động đúng tình huống, nên gọi API thật trên cơ sở dữ liệu tạm | 7/7 bước đúng như mô tả |
| Bảng 4-11, 4-12, 4-13 | Chạy lại script đo | Khớp; riêng cột thời gian phụ thuộc máy |
| Mục 4.6.1 | Chạy lại `analyze-theta.js` | Khớp |
| Bảng 4-14, 4-15, 4-16 | Tính lại từ `docs/paper/scale-results/*.json` | Khớp từng ô. Không chạy lại thuật toán ở các cỡ này |
| Miền giảm "64-71%" | Dựng lại miền trên 30 bộ mỗi cỡ | 63,5% / 70,3% / 71,0% |
| Bảng 4-17 | Đo lại API ở cả năm cỡ trên cơ sở dữ liệu tạm, máy đang chạy thêm việc khác | Cùng xu hướng, chi tiết bên dưới |

Đo lại Bảng 4-17 ở cỡ 200 người × 1.000 việc:

| Thao tác | Báo cáo (ms) | Đo lại (ms) |
|---|---|---|
| Tối ưu CSP | 1.758 | 2.030 |
| Tối ưu GA (80/250) | 4.334 | 5.472 |
| Tối ưu Hybrid (80/250) | 99.098 | 106.840 |
| Xem trước | 1.416 | 1.824 |
| Áp dụng 1.002 phân công | 12.047 | 14.260 |
| Hoàn tác | 7.281 | 7.800 |

Các API đọc chậm hơn báo cáo, nhất là danh sách công việc (374 đến 1.067 ms so với 235 đến 256 ms). Lần đo lại chạy cùng lúc với việc khác trên máy nên giữ số trong báo cáo; bài đã ghi mỗi cỡ chỉ đo một lần và số chỉ để tham khảo.

### Chưa kiểm được

Đã kiểm tiếp ở mục 12.

## 12. Chạy lại toàn bộ kiểm thử, thực nghiệm và tra nguồn (25/12/2026)

Thư viện dùng để chạy khớp package-lock của origin/main (client 294 gói, server 218, mobile 770, lệch 0). Node 20, cùng bản chính với Dockerfile và workflow trên main. Code được kiểm là nhánh Mr.Tien (ceca128), đã chứa toàn bộ origin/main.

### Sửa thêm trong báo cáo

| Chỗ | Trước | Sau |
|---|---|---|
| SWOT và bảng rủi ro (phụ lục khởi nghiệp) | Nghị định 13/2023/NĐ-CP | Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15, Nghị định 356/2025/NĐ-CP |
| Tài liệu [1] Asana | Liên kết báo lỗi 404 | Trang Workload hiện hành |
| Tài liệu [19] Microsoft Project | Liên kết chuyển sang Planner | Trang tài liệu Project |
| Lời mở đầu, đoạn Asana | "vẫn hoàn toàn thủ công" | Chủ yếu do người quản lý tự chọn hoặc theo luật đặt sẵn |
| Đề cương, tài liệu tham khảo | Thiếu hai nguồn có nhắc trong bài | Thêm Gómez Sánchez (2023), Pellerin (2020) |
| Bảng PL-15 | "tiết kiệm 75% chi phí", "triệt tiêu quá tải" | "khoảng 80%", "giảm quá tải" cho khớp phần còn lại |

### Kiểm thử

| Bộ | Kết quả |
|---|---|
| Server | 54/54 bộ đạt; trust-proxy hết giờ khi máy quá tải, chạy riêng đạt 11/11 |
| Web, logic | 152/152 |
| Web, giao diện | 162/163 trong lượt chung; ca còn lại (subtask-dates) đạt khi chạy riêng ba lượt |
| Mobile | 70/70 logic, 64/64 giao diện |
| Playwright | 95 ca: 93 đạt ngay, 2 ca đạt ở lần thử lại (xuất CSV trang Báo cáo, thông báo thời gian thực); chạy riêng lúc máy rảnh cả hai đạt ngay, không thử lại |
| Build production | Đạt, 7.061 mô-đun, gói chính 1.000,57 kB |

### Thực nghiệm và nguồn

- Cỡ lớn: chạy lại đủ 11 nhóm cấu hình; 83/83 lượt đối chiếu trùng khít số gốc (mọi chỉ số trừ thời gian chạy và RAM). Thời gian chạy lâu hơn vì bốn nhóm chạy song song, nên giữ thời gian trong báo cáo.
- Máy chủ bị chặn khi chạy GA: đo ba lần, GA xong sau 3,7, 4,4 và 4,1 giây (báo cáo 3,4 giây). Mọi yêu cầu /api/health gửi trong lúc đó đều chờ tới khi GA xong, sau đó trả lời trong 5–8 ms. Cùng hiện tượng, giữ số trong báo cáo.
- Tài liệu tham khảo có DOI đã đối chiếu tên, tập, trang, năm; các liên kết web đều mở được sau khi sửa.
- Giá Monday, Jira, Tempo, Base nằm trong hoặc gần khoảng báo cáo ghi, theo trang giá xem ngày 25/12/2026.

### Phát hiện ở code, đã sửa ngày 26/12/2026

Trang Báo cáo: nút "Xuất CSV" không làm gì khi đang ở tab "Phân bổ theo Phòng ban" hoặc "Kết quả theo người", hoặc khi bấm lúc dữ liệu chưa tải xong. Nay cả năm tab đều xuất được, và nút bị khóa khi tab đang tải hoặc không có số liệu (`client/src/pages/reports/Reports.jsx`, `client/src/components/reports/PerformanceReport.jsx`).

- Thêm 3 ca trong `client/tests/reports-page.test.jsx`, cả ba rớt trước khi sửa. Tổng ca giao diện web từ 163 thành 166, báo cáo đã đổi theo ở ba chỗ.
- Bấm thử trên trình duyệt thật: cả năm tab đều tải được file có số liệu.
- Sửa một ca có sẵn hay rớt khi máy nặng: test bấm chuyển tab lúc lớp phủ "đang tải" chưa gỡ. Lỗi ở test, không ở trang.

### Vẫn chưa kiểm được

Nhật ký làm việc của nhóm, điểm Turnitin ngày 08/12, chữ ký. Ước tính thị trường và tài chính đã kiểm ở mục 13.

## 13. Kiểm số liệu kế hoạch khởi nghiệp (26/12/2026)

Các phép cộng trừ, tỷ lệ, cơ cấu vốn ở PL-12, PL-15, PL-18, PL-19 đều khớp (doanh thu thuê bao tính lại lệch tối đa 1,5% do làm tròn).

| # | Trước | Sau | Căn cứ |
|---|---|---|---|
| 1 | Hòa vốn tháng 15–16, khoảng 45 khách | Tháng 17–18, khoảng 38–40 khách | Khách tăng đều từ 18 lên 65: tháng 16 thu 112,7 triệu, tháng 17 thu 124 triệu, chi bình quân 120 triệu |
| 2 | ROI khách hàng trên 500% | Nêu mức tiết kiệm và điều kiện hòa vốn | 2 PM × 13 giờ/quý × 200.000 đ = 5,2 triệu, phí 8,01 triệu/quý, còn thiếu 2,8 triệu |
| 3 | LTV/CAC 6,6x, hoàn vốn 4,6 tháng, lãi gộp 88% nêu như mức chắc chắn | Ghi là kịch bản lạc quan, kèm trung vị khảo sát và kịch bản thận trọng | SaaS Capital 2025: 2,1x; KnowledgeLib: 11 tháng (SMB), lãi gộp 78%; Benchmarkit: 16 tháng |
| 4 | Không nêu giả định lương Năm 1 | Ghi rõ hai nhà sáng lập nhận lương thấp hơn thị trường | CareerLink: junior 20–25 triệu/tháng |
| 5 | "55-65 giờ/tuần", "giảm 50-70%" như sự thật | Ghi là ví dụ và mục tiêu cần kiểm chứng | Không có nguồn |
| 6 | Jira + Tempo "trên 20-30 USD" | "khoảng 18-28 USD" | Khớp bảng PL-13 |
| 7 | Quy mô thị trường không có nguồn | Thêm cơ sở ước lượng và nguồn | Bên dưới |

Nguồn đã mở trang gốc:

- https://www.cognitivemarketresearch.com/regional-analysis/asia-pacific-project-management-software-market-report (hai số trong cùng trang không khớp nhau: 113,49 triệu USD năm 2024 và 185,76 triệu USD năm 2025)
- https://vneconomy.vn/doanh-nghiep-cong-nghe-kien-tao-nang-luc-canh-tranh-moi-cho-nen-kinh-te.htm
- https://vcci.com.vn/tin-tuc/thach-thuc-muc-tieu-2-trieu-doanh-nghiep-vao-nam-2030
- https://stealthagents.com/research/saas-startup-metrics-statistics-2026
- https://knowledgelib.io/finance/industry-benchmarks/saas-industry-benchmarks-2026/2026
- https://www.digitalapplied.com/blog/saas-marketing-statistics-2026-data-points-trends
- https://www.careerlink.vn/cam-nang-luong/muc-luong-lap-trinh-vien/

Chưa có thống kê trực tiếp cho 120.000 doanh nghiệp Đông Nam Á và số doanh nghiệp Việt Nam đúng cỡ 15–200 nhân sự; báo cáo đã ghi rõ đây là giả định.

## 14. Nhận xét của giảng viên hướng dẫn và người đánh giá (26/12/2026)

Đã chép nguyên văn hai phiếu vào trang Nhận xét ở đầu báo cáo: ThS. Bùi Đình Tiền (ngày 17/12/2026) vào trang giáo viên hướng dẫn, TS. Nguyễn Vũ Lâm (vai trò ghi trên phiếu: Thành viên 1, phiếu chưa điền ngày) vào trang phản biện 1. Chỗ ký để trống.

| Góp ý | Đã sửa trong báo cáo |
|---|---|
| Thêm ví dụ cho các công thức đánh giá | Mục 2.5.2 có ví dụ tính F cho 3 việc × 2 người: chia hợp lý 0,788, dồn một người 0,542 (tính bằng chính `scoring.js`) |
| Làm rõ lợi ích ở 20 việc × 12 người | Mục 4.6 và 5.1 nói thẳng: lợi ích là dừng sớm hơn khoảng 37% số thế hệ, không phải điểm cao hơn. GA nay là 0,8068 (phiếu ghi 0,8070 theo bản cũ) |
| Quy mô nhỏ, chưa thử dữ liệu doanh nghiệp | Mục 4.6.3 thêm cỡ 100 × 50; mục 5.2 ghi hạn chế chưa chạy thử với doanh nghiệp thật |
| Nội dung bổ sung theo đợt | Đã viết lại các câu "trước bản sửa", "bản cũ", "bộ sinh cũ", "sau đợt nâng cấp" ở mục 2.6, 4.3, 4.6 và Bảng 4-18 |

Câu hỏi về bài toán vô nghiệm: `CSPSolver._explainFailure` nay nêu được cả lý do nghỉ phép/không khả dụng, việc chưa xếp lịch quá lớn, nhóm việc gộp lại vượt giờ còn trống trong tuần và các cặp việc phụ thuộc phải khác người. Hết ngân sách tìm kiếm thì không khẳng định vô nghiệm. Kiểm thử ở `server/tests/csp.test.mjs`, mục 4.3.2 của báo cáo mô tả lại.

Đo thêm cỡ 100 việc × 50 người, 30 bộ dữ liệu, `docs/paper/run-scale-benchmark.js` (thời gian Hybrid gồm cả bước lọc miền, chưa gồm lần giải CSP riêng khi gọi API):

| Cấu hình GA | GA (ms) | Hybrid (ms) | Fitness GA | Fitness Hybrid | Hybrid điểm cao hơn |
|---|---|---|---|---|---|
| 80 cá thể, 250 thế hệ | 264 ± 23 | 205 ± 87 | 0,861 | 0,874 | 30/30 bộ |
| 100 cá thể, 500 thế hệ (mặc định) | 606 ± 51 | 267 ± 143 | 0,869 | 0,876 | 26/30 bộ |

Nộp lại Turnitin ngày 26/12/2026 (link 1, mã `trn:oid:::1:3744942942`, 169 trang, 53.162 từ): 4% (Internet 3%, ấn phẩm 4%, bài sinh viên 4%); nguồn lớn nhất là cntt.ntt.edu.vn 2%, không trùng với bài nộp ngày 08/12. Phụ lục D và Hình PL-1 đã cập nhật.

Đối chiếu lại với mẫu của khoa ngày 27/12/2026: đổi số hình và bảng sang dạng "Hình 3.4", bổ sung tiểu mục 3.1, 4.1, 9.1 ở phụ lục C, đưa trọn Bảng 3.4 sang một trang, thêm JSON, SQL, URL vào danh mục viết tắt, bỏ in nghiêng ở Abstract và Keywords.

## 15. Gộp sơ đồ use case và rút gọn báo cáo (27/12/2026)

Báo cáo còn 134 trang (trước: 169 trang). Bản đã nộp Turnitin là bản 169 trang; phụ lục D ghi rõ điều này.

- Chỉ còn một sơ đồ use case (Hình 3.1), giữ dạng lúc đầu: Đăng nhập ở giữa, hai cột use case, mỗi use case một mũi tên «include». Chữ tăng từ khoảng 3,5 pt lên khoảng 7 pt (nhãn dài nhất 6,1 pt); Chủ sở hữu chuyển xuống góc phải dưới để dùng khoảng trống. Bỏ năm sơ đồ `uc-a` đến `uc-e` (còn trong lịch sử git; bảng đối chiếu ở mục 11 làm trên năm sơ đồ này). Thêm «extend» UC-04 → UC-01 và quan hệ Dịch vụ email với UC-26, UC-27, bỏ quan hệ với UC-05, theo Bảng 3.2.
- Bảng 3.2 gom 76 dòng thành 11 nhóm, đủ 76 mã và tên.
- Bảng 4.4 đến 4.9 giữ đủ 45 ca, bỏ cột "Dữ liệu đầu vào" và "Kết quả thực tế".
- Phụ lục A chỉ giữ thông tin chung và kế hoạch; các phần trùng Lời mở đầu, Chương 1, 2, 4 đã bỏ. Nhật ký không đổi.
- Viết gọn mục 1.4, 2.9.5, 3.4, 3.11, 3.12, 4.2 đến 4.6, Chương 5 và phần mở đầu, kết luận của phụ lục C. Vài số đo phụ ở mục 4.6 không còn nêu (thời gian ở cỡ 100 × 50, fitness khi chạy cấu hình mặc định của API, bộ nhớ, số người quá tải trung bình của GA).

## 16. Đối chiếu lại sơ đồ use case tổng với code (27/12/2026)

Đọc quan hệ từ file draw.io đã xuất, so với route, controller và giao diện. Sửa thẳng trên hình, bỏ các đoạn ghi chú quanh Hình 3.1 và Bảng 3.2.

- Dịch vụ email: vẽ đủ 13 quan hệ (UC-04, 06, 17, 21, 24, 25, 26, 27, 35, 37, 38, 49, 61). Tác nhân này được vẽ ở cả hai bên khung để đường nối không cắt ngang hình; vẫn tính là một tác nhân.
- UC-30 Tạo tài khoản khách mời chuyển sang Quản trị viên: server cho cả Quản lý dự án, nhưng giao diện chỉ có nút trong tab của Quản trị viên.
- Bỏ "Tính lại tải toàn hệ thống" vì chỉ có API, giao diện không có nút; còn 75 use case, Đăng xuất đổi mã từ UC-76 thành UC-73. Bảng 1.1 và mục 1.4.2 bỏ cụm từ tương ứng.
- Chưa sửa trong code: trang Nhân sự vẫn hiện nút xóa nhân sự và xóa phòng ban cho Quản lý dự án, bấm vào thì server trả 403.
