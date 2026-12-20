# Kết quả chạy thử 14 luồng chi tiết (UC-TH01 đến UC-TH14) trên server thật

Chạy ngày 20/12/2026 bằng `runner.mjs` (database test riêng, dữ liệu seed mới, thêm một server thứ hai có SMTP giả để bắt mã OTP email): 328 phép thử, 326 đạt, 2 lỗi. Mỗi phép thử đối chiếu một bước của bảng đặc tả (luồng chính, luồng thay thế, luồng ngoại lệ, tiền/hậu điều kiện) hoặc một nút/thông điệp của sơ đồ activity và sequence tương ứng. Kết quả đầy đủ từng phép thử nằm trong `ket-qua.json` khi chạy.

| Luồng | Tên | Sơ đồ | Phép thử | Kết quả |
|---|---|---|---|---|
| UC-TH01 | Đăng nhập và làm mới phiên | ACT01, SEQ01 | 41 | đạt |
| UC-TH02 | Tạo dự án và quản lý thành viên | ACT02, SEQ06 | 30 | đạt |
| UC-TH03 | Tạo, cập nhật công việc và cộng tác | ACT03, SEQ02 | 30 | đạt |
| UC-TH04 | Quản lý hồ sơ nhân sự và lịch nghỉ | ACT04 | 18 | đạt |
| UC-TH05 | Chạy tối ưu hóa Hybrid CSP–GA | ACT05, SEQ04 | 22 | đạt |
| UC-TH06 | Áp dụng và hoàn tác phương án | ACT06, SEQ05 | 25 | đạt |
| UC-TH07 | Quản lý và sinh công việc lặp | ACT07, SEQ08 | 26 | đạt |
| UC-TH08 | Nhận và đánh dấu thông báo | ACT08, SEQ03 | 16 | đạt |
| UC-TH09 | Nhập công việc từ Excel | ACT09, SEQ07 | 18 | 2 lỗi |
| UC-TH10 | Xem dashboard, báo cáo và xuất dữ liệu | ACT10, SEQ09 | 19 | đạt |
| UC-TH11 | Xem lịch, Gantt và đường găng | SEQ10 | 11 | đạt |
| UC-TH12 | Đánh giá năng lực hai chiều | bảng 3-16 (không có sơ đồ) | 24 | đạt |
| UC-TH13 | Lưu trữ, nhân bản và tạo dự án từ mẫu | bảng 3-17 (không có sơ đồ) | 28 | đạt |
| UC-TH14 | Xem báo cáo kết quả theo người | bảng 3-18 (không có sơ đồ) | 20 | đạt |

## Lỗi thật phát hiện

- **UC-TH09** — nhập tệp Excel chỉ có dòng tiêu đề hoặc không phải Excel trả HTTP 500, lẽ ra là lỗi nhập liệu 400 (`parseTaskExcelBuffer` ném `Error` thường, không gắn mã trạng thái). Hai phép thử không đạt ở trên chính là hai trường hợp này.

## Chỗ đặc tả hoặc sơ đồ ghi khác thực tế

- **UC-TH02** — Tạo KHÔNG kèm thành viên: quản lý chưa được đưa vào members (sơ đồ ghi "đưa quản lý vào thành viên") (members=0)
- **UC-TH02** — Thành viên thường vẫn THẤY dự án nội bộ chưa tham gia (chỉ khách mời bị giới hạn theo dự án của mình) (thấy dự án chưa vào: true)
- **UC-TH02** — Khách mời mở thẳng GET /projects/:id của dự án chưa vào vẫn nhận 200 (danh sách thì ẩn): chi tiết dự án chỉ kiểm tra cùng công ty (HTTP 200 — thấy 0 công việc)
- **UC-TH04** — Endpoint riêng PUT /resources/:id/skills vẫn cho Admin/quản lý sửa mức kỹ năng trực tiếp (đặc tả nói "chỉ đổi qua luồng duyệt") (HTTP 200 — )
- **UC-TH05** — Đặc tả ghi "Thiếu dữ liệu… lưu trạng thái thất bại", nhưng thiếu dữ liệu thực tế bị từ chối 400 và không lưu bản ghi nào (SEQ04/ACT05 đúng, câu ngoại lệ trong đặc tả chưa chính xác) (HTTP 400)
- **UC-TH05** — Hybrid gặp việc không ai đủ kỹ năng: KHÔNG lưu failed — lưu completed, cspFeasible=false, kèm diagnostics; việc COBOL vẫn bị gán với skillMatch=0 (status=completed; cspFeasible=false; 3 chẩn đoán)
- **UC-TH07** — Đặc tả ghi "bỏ qua lần sinh và ghi nhận lý do": JobRun chỉ lưu kết quả tổng, KHÔNG có lý do bỏ qua riêng từng mẫu ({"generated":0})
- **UC-TH09** — Tệp chỉ có dòng tiêu đề (không có việc nào) → server trả HTTP 500 kèm thông báo tiếng Việt, đặc tả/sơ đồ mong đợi lỗi nhập liệu 400 (HTTP 500 — File Excel rỗng hoặc không đúng định dạng)
- **UC-TH09** — Tệp không phải Excel/rỗng → server trả HTTP 500 (lỗi do dữ liệu người dùng nhưng đi vào nhánh lỗi máy chủ) (HTTP 500 — File Excel rỗng hoặc không đúng định dạng)
- **UC-TH10** — Đặc tả: "Chọn khoảng thời gian và bộ lọc" cho dashboard/báo cáo. Thực tế /analytics/tasks, /dashboard, /utilization KHÔNG nhận from/to (cùng số dòng với không lọc); chỉ workload-trend, workload-history và performance có khoảng ngày (có from/to: 14 dòng; không lọc: 14 dòng (bằng nhau = bộ lọc bị bỏ qua))
- **UC-TH12** — PUT /resources/:id/skills (Admin/PM) có sửa trực tiếp mức kỹ năng không? Phản hồi thực tế ghi bên cạnh (HTTP 200)

Ngoài các dòng trên, đã ghi nhận: UC-TH01 có thời gian ân hạn refresh token (mặc định 10 giây) chưa nằm trong ACT01/SEQ01; UC-TH12 chưa thử được ca người duyệt tự duyệt chính mình vì tài khoản Admin và PM trong dữ liệu mẫu không có hồ sơ Resource.

## Cách chạy

Cần MongoDB ở `localhost:27017` và đã cài `server/node_modules`:

```
node docs/uml/usecase/chay-thu-luong/runner.mjs docs/uml/usecase/chay-thu-luong/main.mjs
```

Biến `ONLY=th05,th07` chỉ chạy một số tệp; `TH_OUT` đổi nơi ghi `ket-qua.json`. Phép thử Gantt/CSV gọi `node --test` trong `client/tests`.
