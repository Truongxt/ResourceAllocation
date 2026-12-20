# Trạng thái sửa báo cáo – cập nhật 08/12/2026 (lần 14)

> **Ghi chú 19/12/2026:** các số liệu bên dưới là số lúc đối chiếu (08/12). Số hiện hành: file làm việc `docs/N110_MultiProjectWorkflow_BaoCao_updated.docx`; 154 endpoint trên 14 file route; seed xóa 15 collection (đã thêm `Attachment`); 51 bộ server (2.771 ca); web 8 bộ logic 152 ca + 33 file component 148 ca; mobile 4 bộ logic 70 ca + 11 file jest-expo 63 ca; e2e 95/95. Các đường dẫn `docs/media/`, `docs/UML_test_images/`, `docs/uml_class_v1_ky_thuat/`, `docs/uml_class_v2_3_hinh/` và hai bản docx 08-12, 15-12 nhắc bên dưới đã được dọn khỏi repo ngày 19/12/2026 (lấy lại từ lịch sử git nếu cần).

> **Ghi chú 20/12/2026:** thêm mục 4.6.3 "Thực nghiệm ở quy mô lớn" (Bảng 4-14 đến 4-17; bảng Đánh giá hệ thống thành Bảng 4-18) theo yêu cầu thử với số việc và nhân sự lớn hơn; báo cáo thành 154 trang. Cập nhật kèm Bảng 4-18, mục 5.1, hai gạch đầu dòng mới ở 5.2 (server chạy thuật toán đồng bộ; dữ liệu quá tải) và gạch đầu dòng hàng đợi ở 5.3. Script: `docs/paper/run-scale-benchmark.js` (thuật toán, kết quả thô trong `docs/paper/scale-results/`) và `server/tests/load-scale.mjs` (API, cờ `--probe` đo độ trễ khi GA đang chạy); tổng hợp ở `docs/paper/ket-qua-quy-mo-lon.md`. `docs/BaoCao_RAO_DayDu.md` chưa có mục này.

> **Ghi chú 20/12/2026 (hình chương 3):** vẽ lại bằng draw.io `Hình 3-1` (kiến trúc: 14 nhóm route, 154 endpoint, 15 collection, Nginx/PM2, cron ngoài, SMTP; có đường đi giữa các khối), `Hình 3-13` (ACT06) và `Hình 3-20` (SEQ07) trong `docs/uml/` (`architecture/arch.js`, `activity/specs.js`, `sequence/specs.js`; nguồn `.drawio`/`.svg`/`.png`); đã thay ba ảnh trong báo cáo, báo cáo thành 155 trang. Ghi chú dưới `Hình 3-20` sửa lại: bước xem trước chỉ đọc tệp, báo lỗi theo số dòng nằm ở bước xác nhận nhập (khớp `excelTaskImport.service.js`).

File làm việc hiện hành: `docs/218_110_Truong_Tien_TaiLieu_CapNhat_08-12-2026.docx` (bản 07-12 và bản gốc 21-11 giữ nguyên). File này là bản theo dõi chính; checklist gốc `muc-can-kiem-tra-bao-cao.md` (trong Project) là bản lập ban đầu, số mục theo checklist đó. Bản Markdown đầy đủ: `docs/BaoCao_RAO_DayDu.md` (ảnh trong `docs/media`).

## Định dạng (lần 8)

Đã định dạng theo chuẩn khóa luận thường dùng: khổ A4; lề trên/dưới 3 cm, trái 3,5 cm, phải 2 cm (trang bìa 2 cm); Times New Roman 13, giãn dòng 1,5; thêm số trang ở chân trang (trang bìa không hiện); 41 hình thu nhỏ cho vừa lề; 39 bảng chỉnh vừa lề, bảng kiểm thử 7 cột chỉnh độ rộng cột. Word đếm 134 trang; mục lục, danh mục hình và bảng đã cập nhật (Lời mở đầu trang 1, Chương 1 trang 4). Giữ nguyên: tiêu đề 16/14/13 pt, chú thích 11 pt, chữ trong bảng 8–10,5 pt. Chưa đối chiếu với file quy định riêng của trường (nếu có). Cần xem lại trong Word các trang bảng kiểm thử và hình lớn.

## Đã đối chiếu với code

| Nội dung | Kết quả |
|---|---|
| Mục 2, 3 – quyền | Nhật ký chỉ của mình (thành viên/PM), Quản trị viên xem cả công ty; hàng "xem trước và áp dụng" của thành viên là "Không (1)" → sửa Bảng 1-1 |
| Mục 1, 19 – Greedy, thời gian Hybrid | Chạy thật 30 bộ/cỡ; đo riêng bước CSP lọc miền |
| Chương 2 | Thông số GA/CSP, hàm thích nghi, chu trình, H4 khớp code |
| Chương 3 | 14 route, 151 endpoint, 15 model, 3 job, X-Job-Secret/503, 31 lượt bù, token tạm 5 phút, Socket.IO phòng `user:<id>`, 366 ngày, locale 967 khóa, JobRun 90 ngày, Apply 409, 72 use case; TH03, TH07, TH09, TH11 đã sửa; TH12–14 khớp |
| Chương 4 | Phiên bản Bảng 4-1 (trừ MongoDB), 8 bộ logic web, 4 bộ mobile, 25 file component, 11 file jest-expo, 13 file e2e; 50 bộ server; Hybrid 35 ca; CPM 44 ca; Scoring 29; thông báo hàng loạt gộp theo người nhận; lệnh `measure:*`; "10 250 bước" có trong ALGORITHMS.md; 3 commit ở Bảng 4-10 tồn tại |
| Chương 5 | Mobile 16 màn, 10 màn có test; mobile không có bước nhập mã 2FA; không client nào gọi `workload-history`; react-router 6.26; trường tùy chỉnh 4 kiểu |
| Phụ lục A–D | Lệnh npm, cổng 5173/5000, seed xóa 14 collection và cờ `--force`, các biến môi trường khớp; bổ sung ghi chú `VITE_SOCKET_URL` |
| Toàn văn | Số liệu lặp thống nhất (151/15/14/50 bộ/1.620/153/124/70/63/95); đánh số Hình 3-1..3-32, 4-1..4-15 và Bảng 1-1..4-14 liên tục; không còn "Error!" |

## Đã làm

| Mục | Kết quả |
|---|---|
| 1 | Chạy thật `npm run measure:baselines` (30 bộ/cỡ), thêm Bảng 4-13; mục tiêu sửa cho khớp |
| 2, 3 | Bảng 1-1 sửa theo code |
| 4, 5 | Tách hàng đăng ký công ty (ghi chú 9); thêm hàng Owner (ghi chú 10) |
| 6, 7 | Bổ sung công nghệ còn thiếu; thêm Greedy vào phạm vi |
| 8, 9, 10 | Viết lại dòng PM; định nghĩa quyền ứng dụng/Base Wework; tách câu liệt kê tính năng |
| 11 | Mục 1.1 bỏ phần lặp với Lời mở đầu (chưa thêm ví dụ thực tế/khảo sát) |
| 12 | Thêm đoạn quy mô (20×5, 100×20, 20×12) |
| 13, 15 | OR-Tools thành [16]; [11]–[14] đã được dẫn |
| 16 | Mục Greedy ở Chương 2 và Bảng 4-13 ở Chương 4 |
| 17 | Bảng đánh giá (nay 4-14) ghi đủ 153/124/70/63 ca |
| 19 | CSP lọc miền: 0,9 ms (small), 3,7 ms (medium) |
| C2-1 | Cột Hybrid của Benchmark Studio dùng lai 0,8/đột biến 0,1 như GA; đo lại, cập nhật Bảng 4-13 |
| C2-3..C2-7, Hình 2-1 | Chương 2 sửa đủ; vẽ lại Hình 2-1 |
| C3-1, C3-5..C3-8, C3-11 | Chương 3: 3.300 dòng; UC-TH03, TH07, TH09, TH11; ghi chú CLS-02/03 |
| C4-1..C4-6 | Bảng 4-3 dòng 6: `POST /api/internal/jobs/:name` + `X-Job-Secret`; Bảng 4-4: 86 test (57 CSP + 29 Scoring, 1,01 s); số bộ test server 49 → 50; câu CSV |
| C5-1 | Phụ lục B: ghi chú `VITE_SOCKET_URL` |
| Khác | Đồng nhất thuật ngữ, dấu phẩy thập phân, tên Hình 4-15; định dạng A4/giãn dòng/số trang; cập nhật mục lục |

Số liệu Bảng 4-13 (30 bộ/cỡ, medium): Greedy 0,858; CSP 0,848 (giải 17/30); Hybrid 0,817; GA 0,700. Small: GA 0,827; Hybrid 0,811; CSP 0,809 (22/30); Greedy 0,798. Cột thời gian đo khi chạy song song 4 tiến trình nên chỉ tham khảo.

Thay đổi code (đã commit 5c33f83): `server/src/utils/measure-baselines.js` (không ảnh hưởng server) và `server/src/algorithms/benchmark/benchmarkRunner.js` (ảnh hưởng `POST /api/optimization/benchmark`: Hybrid dùng 0,8/0,1; chạy test backend trước khi commit).

## Lần 9 – lấy code làm chuẩn (07/12/2026)

Đã chạy lại: server 50/50 bộ (2.683 ca + 40 ca node:test = 2.723); client logic 8 bộ 152 ca, component 27 file 129 ca; mobile logic 4 bộ 70 ca, jest-expo 11 file 63 ca (chạy `--maxWorkers=2`; chạy mặc định bị quá thời gian vì máy tải); build 4.254 module, chunk chính 775,5 kB. e2e chạy ở lần 10.

| Mục | Kết quả |
|---|---|
| C4-A | Cập nhật Bảng 4-2 và 4-14 theo số liệu trên. Bảng 4-7, 4-8, 4-9 giữ nguyên (chưa tách số ca theo từng bộ) |
| C4-B | Thêm câu "mỗi bảng chỉ trích các ca tiêu biểu" ở đầu mục kết quả kiểm thử |
| C4-C | Bảng 4-1 và mục công nghệ ghi MongoDB 6 (docker-compose) / 7.0 (thử nghiệm); README sửa theo |
| C4-D | Chunk ~776 kB, 4.254 module; đo lại Bảng 4-12 (cột fitness đổi, các cột khác khớp). Bảng 4-11: khi đó chưa có lệnh đo nên giữ số cũ; đã đo lại ở lần 10 |
| C2-2 | Chốt 50–85% theo server. Văn bản báo cáo đã đổi; giao diện đổi 60→50 trong worktree `read-new-markdown-files-9ae38f` (WorkloadProductivityChart, OverviewPanel, ManagementOverview, vi/en.json). Test giao diện chạy lại ở lần 10 |
| C3-2, C3-3 | Bảng 3-4: UC-02.11, 03.02, 05.08, 06.11 thêm Quản lý dự án + ghi chú; Bảng 3-1 hàng Owner ghi `can_change_email` |
| C3-4, C3-10 | Thêm ghi chú dưới Hình 3-19 và 3-26: khi hình khác văn bản thì lấy đặc tả UC và code làm chuẩn |
| C3-9 | Đối chiếu code cho UC-TH02 (thêm quyền tạo dự án theo cài đặt công ty), UC-TH04, UC-TH05, UC-TH06; không phát hiện lệch khác |
| 14 | Bỏ tên Trello, ClickUp, Odoo (không có nguồn) |
| Chương 2 | Đoạn Régin ghi clique lớn nhất 2 (số đếm lấy từ ALGORITHMS.md; đo lại bằng code ở lần 10) |
| Mới | Token đăng nhập: code lưu thêm bản sao trong localStorage (commit b390ff2) nên sửa mục 3 (bảo mật) cho đúng |

Thay đổi trong repo: `mobile/src/utils/taskPermissions.js` (đồng bộ lại bản chép từ web, test shared-copies thất bại), `client/tests/api-refresh.test.jsx` (test cũ đòi token không chạm localStorage), `client/src/services/tokenStore.js` (chỉ sửa chú thích đầu file), `README.md`. Sao lưu bản trước khi sửa: scratchpad của session.

## Lần 10 – rà soát toàn văn theo code (07/12/2026, trên nhánh worktree)

Chạy lại trên nhánh mới nhất của main/uat: e2e trọn bộ 91/95 đạt, 4 bài lỗi do nhãn giao diện cũ (`Experimental Benchmark Studio`, thẻ "Vận hành", "Tỷ lệ xong", "N tasks"); đã cập nhật `e2e/tests` và chạy lại 4 bài, đạt 95/95. Bài Benchmark Studio của PM đạt (popover hướng dẫn chỉ hiện khi bấm).

Đã đối chiếu với code, khớp: 151 endpoint trên 14 file route; 26 route nêu trong báo cáo (1 sai, đã sửa); 15 model; 50 bộ test; seed xóa 14 collection; 72 use case; biến môi trường (12); tên file (27); phiên bản thư viện Bảng 4-1; tham số GA (quần thể, giao đấu k=5, elitism, 50 thế hệ, 0,95); trọng số fitness 0,30/0,35/0,15/0,20; CSP (10 000 bước, 30 giây, ngưỡng 0,5, S1/S2/S3 0,35/0,30/0,15); token 2FA 5 phút; JobRun 90 ngày; 31 lượt bù; 366 ngày; tệp 10 MB/20 tệp; phòng Socket.IO `user:<id>`; 503 khi thiếu JOB_SECRET; mặc định giới hạn tần suất 10/200/1000. Văn xuôi trong .md khớp 458/458 đoạn với .docx.

Đã sửa trong lần này: `PUT /api/auth/users/:id/status` (TC_SEC05), Bảng 1-1 hàng lịch nghỉ (thành viên quản lý được lịch nghỉ của chính mình), mô tả elitism (quần thể mặc định 100 giữ 5), Bảng 4-1 thêm Recharts và Lucide, hàng e2e Bảng 4-2.

Đo lại bằng code (không dựa file kết quả cũ): đồ thị xung đột H4 dựng bằng `_buildDependencyConflicts` trên dữ liệu seed, clique lớn nhất vẫn là 2 (đoạn Régin giữ nguyên, thay số đếm bằng số đo mới); Bảng 4-11 chạy bằng `npm run measure:ga-hybrid` (script mới, seed cố định, 40 lần/chế độ): GA 0,8070 / 90,3 / 16,9, Hybrid 0,8075 / 59,3 / 9,2, dừng sớm 34%; Bảng 4-12 và 4-13 đã đo lại trước đó; thí nghiệm ngưỡng θ (`docs/paper/theta.js`) chạy lại trùng `theta.json` đã lưu nên sửa số trong văn bản: tập nhỏ GA 0,831, Hybrid 0,834/0,827/0,812; tập vừa GA 0,699, Hybrid 0,695/0,785/0,819 (tóm tắt, abstract và mục 4.5 đều đã đổi).

Chưa đối chiếu được: ảnh chụp màn hình (Hình 4-1 đến 4-15) và sơ đồ UML; các mã TC_* trong Bảng 4-4 đến 4-9 (không có trong code test, chỉ là nhãn mô tả); nội dung từng ca ở các bảng đó.

## Lần 11 – đẩy nhánh và dọn repo (07–08/12/2026)

Commit và đẩy lên `origin/Mr.Tien` (nay ở `66cd696`): `591616d` (giao diện 60→50), `8356515` (đồng bộ `taskPermissions` mobile, test token), `5c33f83` (Hybrid dùng lai/đột biến như GA, script `measure-baselines`), `b724a8a` (báo cáo khớp code), `40c68c6` (báo cáo và selector e2e), `66cd696` (đo lại Bảng 4-11, clique, θ; thêm `npm run measure:ga-hybrid`). Không có trailer Co-Authored-By.

Dọn repo: xóa 2 worktree sạch và nhánh đã nằm trong main (`claude/heuristic-mcnulty-639f2d`, `claude/mr-tien-uncommitted-changes-797b24`). Đồng bộ máy bạn: `main` và `uat` về `2d21057`, `Mr.Tien` về `66cd696`; bản docx/md/trạng thái cũ chưa commit ở checkout chính được dời sang `D:ResourceAllocation_backup_07-12-2026` (xóa được). Giữ nguyên `origin/Truong` (nhánh của Trường, đã nằm trong main; chủ ý không xóa), `Claude outputs/Muc can kiem tra bao cao.md` (chưa theo dõi).

## Lần 12 – đối chiếu từng ca kiểm thử Bảng 4-4 đến 4-9 với file test (08/12/2026)

Đọc từng ca (45 mã TC) và đối chiếu với `server/tests/*.mjs`, `client/tests/gantt.test.mjs` và mã nguồn. Các mã TC_* chỉ là nhãn của báo cáo (không có trong code test); phần còn lại đã sửa cho khớp:

| Bảng | Đã sửa |
|---|---|
| 4-4 (CSP) | Tên hàm `calculateSkillMatch`→`computeSkillMatch`, `countContextSwitches`→`computeMetrics`; CSP05–07 ngày tháng 03 chứ không phải 10, CSP05 là A 01–10, B 10–20 và `violated=0, satisfied=1`; CSP07 tách ca R2 nhận việc và ca biên chỉ có R1 vô nghiệm; CSP08 là 3 việc 30h (không phải 20h) → vô nghiệm; CSP09 viết lại theo ca S1/S3 thật; CSP10 `stopReason=null` và `'maxIterations'` (không phải `'exhausted'`, `'max_iterations'`), maxIterations=1 |
| 4-5 (Hybrid) | Không có `HybridSolver` và `domainFiltering` trong code: dùng GA với `domains` và `domainReduction`; HYB01 là 4 việc × 4 người, 16→8 cặp; HYB03 `cg = 0` (không phải 3), bài thử là 1 việc × 1 người, stagnationLimit 3; HYB04 giảm 75% (8→2); HYB05 task 8h (không phải 16h); HYB08 8h→16h (không phải 24h) |
| 4-6 (CPM) | Hàm trả `critical/length/cyclic`, không phải `criticalIds/totalDuration/hasCycle`; `getValidPredecessors`→`invalidPredecessors`; CPM02 chuỗi 3-5-2 = 10 ngày; CPM03 đặt tên A, B, C, D; CPM04 thêm số FS 8, SS 5, FF 6, SF 4; CPM05 chu trình hai việc A↔B |
| 4-7 (bảo mật) | SEC01 là 4 request, 1×201 và 3×409 (không phải 2 request, 400); SEC02 purpose `2fa_login`, kiểm `GET /auth/me`; SEC04, SEC05 là thu hồi (revokedAt), không xóa khỏi DB; SEC06 trả 403 (không phải 404); SEC07 từ chối 4xx hoặc không lưu id |
| 4-8 (luồng công việc) | WF02 `canApproveReview`, bỏ câu thông báo không có trong code; WF04 trường 'Kênh' (select, bắt buộc) và 'Ngân sách'; WF05 tham số `keepAttachments` (không phải `copyAttachments`); WF06 viết lại theo hành vi thật (chặn lưu trữ khi còn việc mở 409, xóa dự án mới gọi `syncResourceWorkload`); WF07 middleware `canCreateSubtask` |
| 4-9 (nhân sự) | HR03 là React Lv.2 → tự đánh giá 4 → duyệt Lv.3 (không phải JS Lv.3), trường `selfLevel/managerLevel`; HR04 route `manager-evaluation`; HR06 lịch sử +5, +5, -2; HR02 ghi đủ số đo |

Rà tiếp các bảng không phải ca kiểm thử: Bảng 3-2 CompanySettings (mô hình chỉ có quyền tạo dự án/phòng ban, không có "ngày làm việc") và ActivityLogs (không có "snapshot"); Bảng 4-10 bỏ "lưu trữ" ở lỗi tải nhân sự (lưu trữ bị chặn khi còn việc mở) và bỏ vế Refresh Token khỏi commit 95185ba/783ad8b (không có trong hai commit đó); Bảng 4-12 ghi sai là số đo đổi theo ngày chạy (script đã cố định ngày mốc từ `aa849f4`, chạy lại ra đúng số cũ); Bảng 4-14 ghi ngày chạy lại 07/12/2026; UC-TH12 và bước 3 Bảng 4-3 ghi `PUT /resources/:id/manager-evaluation`. Khớp: toàn bộ tệp và route trong dòng "Đối chiếu hiện thực" của 14 UC, 15 model Bảng 3-2, công thức fitness Bảng 2-1, 13 hash commit Bảng 4-10, bốn dòng số Bảng 4-12.

Đã bỏ dòng "Tổng: N test" ở đầu Bảng 4-7, 4-8, 4-9 vì không truy ra được từ file test nào (giữ ở Bảng 4-4 = 57+29, 4-5 = 30+5, 4-6 = 44 vì đếm lại khớp). Còn lại: WF01 chưa có test chạy tối ưu trong ca PM; WF06 chưa có test về tải sau khi xóa dự án; HR01 ca lịch nghỉ nằm ở test riêng.

## Lần 13 – đồng bộ tài liệu thuật toán với số đã đo lại (08/12/2026)

- `docs/ALGORITHMS.md`: bảng S1/S3 (0,817→0,838; 0,814→0,815; 0,633→0,836; 0,643→0,800), bảng GA so với Hybrid mục 3.3 (0,8070/90,3/16,9 và 0,8075/59,3/9,2, dừng sớm khoảng 34%), số assertion 29→30, bảng mốc so sánh mục 3.4 (small và medium, bốn thuật toán) cùng các nhận xét đi kèm.
- `docs/paper/ket-qua-thuc-nghiem.md`: giữ nguyên số liệu (nhật ký đợt chạy 20/11, trước commit `3d714c0` sửa Greedy theo tuần), chỉ thêm ghi chú nói rõ file này không phải nguồn số hiện hành. `ket-qua-csp-soft.md` đã khớp bảng S1/S3, không cần sửa.
- Bài báo SSRC (`.tex`/`.pdf`) không đụng tới; số trong bài là bản chạy riêng nên lệch nhẹ báo cáo (ví dụ Hybrid medium 0,810 so với 0,817).

## Lần 14 – hoàn tất các mục tồn đọng, vẽ lại 3 sơ đồ UML và cập nhật mục lục (08/12/2026)

- **Đồng bộ mã nguồn & kiểm thử Web sau merge `origin/Mr.Tien` (`338c8c8`):** Khắc phục 1 ca lỗi phát sinh từ commit `591616d` (đổi ngưỡng tải `60→50%`): cập nhật mốc test trong `client/tests/overview-panels.test.jsx` (`[0, 49, 50, 85, 86, 100, 101]`) và nhãn chú giải trong `client/src/i18n/locales/vi.json` (`"Cân bằng · 50–85%"`), `client/src/i18n/locales/en.json` (`"Balanced · 50–85%"`). Kết quả chạy lại ngày 08/12/2026: 8/8 bộ logic, 983 khóa i18n, 30/30 tệp Vitest (136/136 ca), Vite build 7.055 module trong 12,68s (chunk chính `808.19 kB`).
- **Cập nhật trực tiếp 3 sơ đồ UML gốc bằng Visual Paradigm 10 trong `docs/ResourceAllocation_UML_MotKhung.vpp` (1.553 phần tử gốc, `validate_vpp.py` đạt 100%, không dùng hình vẽ Python) và đồng bộ ảnh vào `.docx` & `docs/media/`:**
  - `Hình 3-19` (`ACT-06`, `docs/media/image21.png`): vẽ lại theo đúng cấu trúc swimlane 2 làn `Người dùng` / `Hệ thống` của Visual Paradigm 10, bổ sung luồng xem trước `GET /api/optimization/:id/preview`, cấp/kiểm tra `previewToken`, nhánh xung đột `409 Conflict`, lưu Snapshot và hoàn tác (`POST /:id/rollback`).
  - `Hình 3-26` (`SEQ-07`, `docs/media/image28.png`): vẽ lại theo đúng cấu trúc BCE (`Actor`–`Boundary`–`Control`–`Entity`) + khung `alt` của Visual Paradigm 10 cho quy trình nhập Excel 2 pha (`POST /api/tasks/excel/preview` trả `validRows` / `rowErrors`; `POST /api/tasks/excel/import` tìm/tạo `TaskGroup` và lưu `Task`).
  - `Hình 3-30` (`CLS-01`, `docs/media/image32.png`): cập nhật trực tiếp trong `.vpp` thành đầy đủ **15 lớp Mongoose gốc có thể chỉnh sửa** (thêm `Attachment`, `WorkloadSnapshot`, `JobRun` cùng quan hệ `attachments` và `snapshots`; sửa `CompanySetting` khớp mã nguồn `companyName`, `createProjectPermission`, `createDepartmentPermission`).
  - **Nhúng ảnh xuất sạch không watermark từ `docs/UML_test_images/`:** Đã đối chiếu toàn bộ 30 sơ đồ UML (`Hình 3-3` đến `Hình 3-32`) và thay mới 10 hình khác biệt/dính watermark gồm **7 sơ đồ Use Case** (`UC-00`..`UC-06`: `image5.png`..`image11.png`) và **3 sơ đồ mới vẽ lại** (`ACT-06`: `image21.png`, `SEQ-07`: `image28.png`, `CLS-01`: `image32.png`) vào `docs/218_110_Truong_Tien_TaiLieu_CapNhat_08-12-2026.docx` (và đồng bộ `docs/media/`); 20 sơ đồ còn lại đã khớp từng byte với bản xuất sạch. Toàn bộ 30/30 sơ đồ UML trong Chương 3 nay đều xuất trực tiếp từ Visual Paradigm, đúng cấu trúc và không còn watermark.
  - Cập nhật tự động 3 bảng Mục lục / Danh mục hình ảnh / Danh mục bảng biểu và toàn bộ trường dữ liệu trong Microsoft Word COM trên `docs/218_110_Truong_Tien_TaiLieu_CapNhat_08-12-2026.docx` (**137 trang**, `0` lỗi `Error! Bookmark`, đã rà soát trực quan bản PDF xuất ra).
- **Cập nhật văn bản & bảng biểu trong `docs/218_110_Truong_Tien_TaiLieu_CapNhat_07-12-2026.docx` và `docs/BaoCao_RAO_DayDu.md`:**
  - Sửa bìa tiếng Việt (`THÁNG 12 NĂM 2026`), bìa tiếng Anh (`DEC 2026`), Lời cảm ơn (`08 tháng 12 năm 2026`).
  - Cập nhật `Bảng 3-19` (bổ sung `Attachment, WorkloadSnapshot, JobRun` ở dòng `CLS-01`), ghi chú dưới `Hình 3-19`, `Hình 3-26`, `Hình 3-30`, câu mô tả `CompanySetting` ở Chương 4 (bỏ cụm "ngày làm việc" đã cũ, đồng bộ với Bảng 3-2 và mã nguồn), đoạn Chiến lược kiểm thử Web (`30 tệp kiểm thử component`), `Bảng 4-2`, `Bảng 4-14` và dung lượng chunk chính (`808 kB`).
  - Đối chiếu Phụ lục E trực tiếp với ảnh `image50.png` (`Hình PL-1`): `Truong_Tien_BaoCao.pdf`, mã nộp Turnitin `trn:oid:::1:3726753958`, `Dec 1, 2026, 10:41 AM GMT+7`, `124 Pages`, `33,350 Words`, `5% Overall Similarity` (`3%` Internet, `4%` Publications, `4%` Student Papers).
  - Tinh chỉnh độ rộng cột các bảng kiểm thử 7 cột (`Bảng 4-4` đến `Bảng 4-9`, `cantSplit` trên từng dòng) để mã ca kiểm thử (`TC_HYB01`, `TC_SEC01`, `TC_WF01`, `TC_HR01`) và tiêu đề cột `Trạng thái` không bị ngắt chữ giữa từ.
  - Cập nhật tự động 3 bảng Mục lục / Danh mục hình ảnh / Danh mục bảng biểu và toàn bộ trường dữ liệu trong Microsoft Word COM, kiểm tra bản PDF xuất ra (`0` lỗi `Error! Bookmark`).

## Tồn đọng (cập nhật lần 14)

| Mục | Trạng thái / Ghi chú |
|---|---|
| C3-4, C3-10, 18 | **Đã hoàn tất 100%:** Cập nhật trực tiếp 3 sơ đồ gốc `ACT-06`, `SEQ-07`, `CLS-01` (15 lớp) trong `docs/ResourceAllocation_UML_MotKhung.vpp` (30 sơ đồ, 1.553 phần tử gốc, `validate_vpp.py` đạt) và nhúng toàn bộ 10 ảnh xuất sạch không watermark (`UC-00..06`, `ACT-06`, `SEQ-07`, `CLS-01`) từ `docs/UML_test_images/` vào `docs/218_110_Truong_Tien_TaiLieu_CapNhat_08-12-2026.docx` & `docs/media/`. |
| Phụ lục E & Bìa | Đã kiểm tra khớp `image50.png` (5%, 01/12/2026) và đổi bìa sang tháng 12/2026. |
| Mục lục Word | Đã cập nhật toàn bộ TOC/LOF/LOT trong `.docx` bằng Word COM (0 lỗi bookmark). |
| Seeder 14 collection | Đúng với code (Seeder chủ ý không xóa `Attachment`), giữ nguyên không sửa. |
| Tinh chỉnh GA & mẫu trường | Việc nghiên cứu mở rộng / quy định định dạng riêng của khoa trước khi nộp bản in cuối. |
| Cột thời gian Bảng 4-13 | Đo khi chạy song song nên giữ ghi chú chỉ dùng để tham khảo. |
