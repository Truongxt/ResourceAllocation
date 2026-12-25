# Kết quả chạy thử 14 luồng chi tiết (UC-TH01 đến UC-TH14) trên server thật

Chạy lại ngày 20/12/2026 (sau khi sửa lỗi khách mời và lời văn cspFeasible) bằng `runner.mjs` (database test riêng, dữ liệu seed mới, thêm một server thứ hai có SMTP giả để bắt mã OTP email): 331 phép thử, 331 đạt. Lần chạy đầu có 2 lỗi thật ở UC-TH09 (xem mục dưới); đã sửa và chạy lại. Mỗi phép thử đối chiếu một bước của bảng đặc tả (luồng chính, luồng thay thế, luồng ngoại lệ, tiền/hậu điều kiện) hoặc một nút/thông điệp của sơ đồ activity và sequence tương ứng. Kết quả đầy đủ từng phép thử nằm trong `ket-qua.json` khi chạy.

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
| UC-TH09 | Nhập công việc từ Excel | ACT09, SEQ07 | 18 | đạt (sau khi sửa) |
| UC-TH10 | Xem dashboard, báo cáo và xuất dữ liệu | ACT10, SEQ09 | 19 | đạt |
| UC-TH11 | Xem lịch, Gantt và đường găng | SEQ10 | 11 | đạt |
| UC-TH12 | Đánh giá năng lực hai chiều | bảng 3-16 (không có sơ đồ) | 24 | đạt |
| UC-TH13 | Lưu trữ, nhân bản và tạo dự án từ mẫu | bảng 3-17 (không có sơ đồ) | 28 | đạt |
| UC-TH14 | Xem báo cáo kết quả theo người | bảng 3-18 (không có sơ đồ) | 20 | đạt |

## Chỗ lệch giữa đặc tả, sơ đồ và mã, và cách đã xử lý

Nguyên tắc: chỗ nào mã đúng thì sửa báo cáo và sơ đồ theo mã; chỗ nào mã sai thì sửa mã theo đặc tả.

| Luồng | Chỗ lệch | Xử lý |
|---|---|---|
| UC-TH01 | Thời gian ân hạn refresh token (10 giây) chưa có trong đặc tả và ACT01 | Sửa đặc tả và ACT01 theo mã |
| UC-TH02 | ACT02 và SEQ06 ghi quản lý luôn được đưa vào thành viên; thực tế chỉ khi request có danh sách thành viên | Sửa ACT02, SEQ06 theo mã |
| UC-TH02 | Đặc tả ghi "chỉ thấy dữ liệu theo quyền" mơ hồ: thành viên thường thấy mọi dự án nội bộ | Sửa đặc tả theo mã |
| UC-TH02 | Khách mời mở thẳng `GET /projects/:id` dự án không liên quan vẫn nhận 200 (danh sách thì ẩn) | Mã sai: sửa mã, trả 403; thêm bộ `guest-project-detail` |
| UC-TH04, UC-TH12 | `PUT /resources/:id/skills` | Không lệch: là lối tắt của thao tác duyệt, đi qua cùng luồng duyệt (tăng phiên bản, ghi lịch sử); không sửa gì |
| UC-TH05 | Thiếu dữ liệu: đặc tả ghi lưu thất bại, thực tế trả 400 và không lưu | Sửa đặc tả theo mã |
| UC-TH05 | Hybrid gặp việc không ai đủ kỹ năng lưu `completed` kèm chẩn đoán (phản hồi trả `cspFeasible=false`, không lưu vào bản ghi), không phải `failed` | Sửa đặc tả, ACT05, SEQ04 theo mã |
| UC-TH07 | Đặc tả ghi "ghi nhận lý do bỏ qua"; thực tế quy tắc sai bị chặn lúc lưu (400), dự án lưu trữ hoặc mẫu bị job bỏ qua, JobRun chỉ ghi tổng số | Sửa đặc tả theo mã |
| UC-TH09 | Tệp Excel hỏng hoặc rỗng trả 500 | Mã sai: sửa thành 400; thêm bộ `excel-import` |
| UC-TH10 | Đặc tả, ACT10, SEQ09 ghi chọn khoảng thời gian và bộ lọc cho mọi báo cáo; thực tế chỉ xu hướng tải, workload-history và kết quả theo người nhận khoảng ngày | Sửa đặc tả, ACT10, SEQ09 theo mã |
| UC-TH10 | `workload-trend` nhận `from > to` và trả 200 | Mã sai: trả 400, thêm phép thử vào `api.test` |
| UC-TH12 | Ca người duyệt tự duyệt bản của mình chưa thử trong script | Đã thử: tạo hồ sơ cho Admin, nhận 403 |

## Cách chạy

Cần MongoDB ở `localhost:27017` và đã cài `server/node_modules`:

```
node docs/uml/usecase/chay-thu-luong/runner.mjs docs/uml/usecase/chay-thu-luong/main.mjs
```

Biến `ONLY=th05,th07` chỉ chạy một số tệp; `TH_OUT` đổi nơi ghi `ket-qua.json`. Phép thử Gantt/CSV gọi `node --test` trong `client/tests`.
