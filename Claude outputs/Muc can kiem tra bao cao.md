# Các mục cần kiểm tra – Báo cáo 218_110_Truong_Tien_TaiLieu_CapNhat_21-11-2026.docx

Ngày lập: 07/12/2026. Phạm vi đã soát: Lời mở đầu, Chương 1 (chi tiết), và kiểm tra chéo toàn văn bằng script cho phần trích dẫn và mục tiêu. Các chương 2–4 mới đọc ở mức tổng quan, chưa soát chi tiết.

Cột "Cách kiểm tra" cho biết cần đối chiếu với đâu. Mục đánh dấu **[Chắc chắn]** là lỗi đã xác nhận trong văn bản. Mục đánh dấu **[Cần đối chiếu code]** là nghi vấn, chưa biết file Word hay code đúng.

---

## A. Chương 1 – Giới thiệu

| # | Mức | Vị trí | Vấn đề | Cách kiểm tra / hướng sửa |
|---|---|---|---|---|
| 1 | Cao – [Chắc chắn] | Mục 1.2, mục tiêu cuối | Hứa "so sánh kết quả phân bổ tự động với phân bổ thủ công" nhưng Chương 4 không có thí nghiệm nào so với phân bổ thủ công (từ "thủ công" không xuất hiện trong chương). | Thêm một thí nghiệm nhỏ (ví dụ quy tắc "giao cho người còn trống nhiều nhất" hoặc một PM gán tay trên cùng bộ dữ liệu), hoặc sửa câu mục tiêu cho khớp với điều đã làm. |
| 2 | Cao – [Cần đối chiếu code] | Bảng 1-1, hàng "Xem nhật ký hoạt động hệ thống" | Bảng ghi cả 3 vai trò đều "Có", nhưng mục "Quản trị viên" và đoạn mô tả tổng thể gán xem/xóa nhật ký cho Quản trị viên. Hai chỗ mâu thuẫn. | Xem route `activity-logs` và middleware quyền. Nếu chỉ Admin xem được thì sửa bảng; nếu thành viên chỉ xem nhật ký của mình thì thêm ghi chú giới hạn. |
| 3 | Trung bình – [Cần đối chiếu code] | Bảng 1-1, 3 hàng tối ưu (chạy, so sánh, xem trước và áp dụng) | Ghi chú (1) "cần quyền quản trị ứng dụng Tối ưu hóa" chỉ gắn cho cột Thành viên ở 2 hàng đầu. Hàng "xem trước và áp dụng" của thành viên không có ghi chú. Cột PM chỉ có ghi chú (2), trong khi Chương 3 nói mọi người đều cần quyền ứng dụng này. | Xem middleware quyền của `optimization.routes.js`. Đồng nhất điều kiện ở cả 3 hàng và cả 2 cột. |
| 4 | Thấp – [Chắc chắn] | Bảng 1-1, hàng "Đăng nhập, đăng xuất; đăng ký công ty mới" | Đăng ký công ty là hành động của người chưa có tài khoản (và người đăng ký thành Owner), nhưng bảng ghi "Có" cho cả 3 vai trò. | Tách thành hai hàng hoặc thêm ghi chú. |
| 5 | Thấp – [Chắc chắn] | Bảng 1-1 | Không có cột hoặc ghi chú cho Owner. Các quyền riêng của Owner (phong quản trị viên, cấp quyền đặc biệt, tắt 2FA của người khác, đổi email) chỉ nằm ở văn bản. | Thêm một hàng ghi chú hoặc cột Owner. |
| 6 | Trung bình – [Chắc chắn] | Mục 1.3, danh sách công nghệ | Thiếu React Native/Expo (mobile), Playwright, Vitest, jest-expo (4 lớp kiểm thử) và Visual Paradigm (UML). Mobile cũng không nêu trong phạm vi dù mục 1.4 mô tả nó. | Bổ sung vào danh sách công nghệ và nêu mức phủ của mobile trong phạm vi. |
| 7 | Trung bình – [Chắc chắn] | Mục 1.3, phần thuật toán | Nêu 3 phương pháp nhưng Benchmark Studio chạy cả Greedy (bốn thuật toán). | Thêm "Greedy làm mốc đối chứng" vào phạm vi. |
| 8 | Thấp – [Chắc chắn] | Mục 1.4, mục "Quản lý dự án" | Dòng "Thêm và sửa hồ sơ nhân sự, cập nhật ma trận kỹ năng" dễ gây hiểu nhầm, vì Chương 3 nói mức kỹ năng chính thức chỉ đổi qua luồng duyệt. | Viết lại: "cập nhật hồ sơ nhân sự; mức kỹ năng chỉ đổi qua duyệt đánh giá năng lực". |
| 9 | Thấp – [Chắc chắn] | Mục 1.4 và ghi chú (8) Bảng 1-1 | "Quyền ứng dụng Wework" xuất hiện mà chưa được định nghĩa. | Giải thích một lần khi nhắc lần đầu. |
| 10 | Thấp – [Chắc chắn] | Mục 1.4, đoạn mô tả tổng thể | Câu liệt kê "các nhóm tính năng chính" dài hơn 200 chữ, khó đọc. | Tách thành gạch đầu dòng hoặc bảng nhóm tính năng. |
| 11 | Thấp | Mục 1.1 và Lời mở đầu | Hai chỗ lặp ý (phân mảnh thông tin, công cụ chỉ ghi nhận). Chưa có dẫn chứng thực tế cho tình trạng "không ai thấy tổng khối lượng". | Rút gọn một chỗ; cân nhắc thêm một ví dụ hoặc khảo sát ngắn. |
| 12 | Thấp | Mục 1.3 | "Công ty vừa và nhỏ" chưa có con số, trong khi thực nghiệm chạy tới 100 việc và 20 người. | Ghi quy mô cụ thể để phạm vi khớp với thực nghiệm. |

---

## B. Trích dẫn và tài liệu tham khảo (toàn báo cáo)

| # | Mức | Vị trí | Vấn đề | Hướng sửa |
|---|---|---|---|---|
| 13 | Cao – [Chắc chắn] | Lời mở đầu, câu "Google OR-Tools [10]" | Mục [10] trong danh sách là Asana, không phải OR-Tools. Google OR-Tools không có trong danh sách. | Thêm tài liệu OR-Tools và đánh lại số, hoặc sửa số trích dẫn. |
| 14 | Trung bình – [Chắc chắn] | Lời mở đầu | Asana, Trello, ClickUp, Odoo được nhắc nhưng không có số trích dẫn. Asana đã có trong danh sách ở mục [10]. | Gắn số trích dẫn tương ứng. |
| 15 | Trung bình – [Chắc chắn] | Danh sách tham khảo [11]–[14] | React, MongoDB, Node.js và OWASP có trong danh sách nhưng không được dẫn ở chỗ nào trong nội dung (script chỉ thấy các số 1–10 và 15 được trích dẫn). | Dẫn vào mục công nghệ (Chương 1 hoặc 2) hoặc bỏ khỏi danh sách. |

---

## C. Các mục ở chương sau cần đối chiếu (chưa soát chi tiết)

| # | Mức | Vị trí | Vấn đề | Hướng sửa |
|---|---|---|---|---|
| 16 | Trung bình – [Chắc chắn] | Chương 2 so với Chương 4 | Chương 2 chỉ giới thiệu 3 phương pháp, nhưng Chương 4 dùng Greedy làm mốc đối chứng và Benchmark Studio chạy 4 thuật toán. Greedy cũng không có bảng kết quả riêng. | Thêm đoạn giới thiệu Greedy ở Chương 2 và, nếu có số liệu, một bảng kết quả ở Chương 4. |
| 17 | Trung bình – [Chắc chắn] | Bảng 4-13 so với Bảng 4-2 | Bảng 4-13 ghi "8 bộ logic và 124 ca component" cho web và "4 bộ logic và 63 ca" cho mobile, bỏ các ca logic (web 153 ca, mobile 70 ca). | Ghi đủ tổng ca từng lớp cho đồng nhất với Bảng 4-2. |
| 18 | Thấp – [Chắc chắn] | Sơ đồ lớp CLS-01 (Chương 3) | Vẽ 12 model, mã nguồn hiện có 15. Báo cáo có ghi chú giải thích nhưng chưa cập nhật sơ đồ. | Cập nhật sơ đồ hoặc giữ ghi chú và chuẩn bị câu trả lời cho hội đồng. |
| 19 | Trung bình – [Cần đo thêm] | Thực nghiệm ngưỡng θ (Chương 4) | Thời gian Hybrid trong thí nghiệm chỉ tính pha GA, chưa tính thời gian CSP lọc miền. | Đo thêm thời gian toàn quy trình nếu muốn so sánh tốc độ công bằng. |
| 20 | Thấp – [Cần đối chiếu] | Chương 1 (mục "Mức đạt được") và chương đầu | Báo cáo nói đã "hoàn thiện thêm chín giai đoạn" so với bản trước. Cần kiểm tra các số cũ còn sót ở chương đầu (số endpoint, số collection, số ca test) có khớp số mới (151 endpoint, 15 model, 1.620 ca) không. | Tìm các con số này trong toàn văn và đối chiếu. |

---

## D. Việc nên làm theo thứ tự

1. Mục 13, 14, 15 (trích dẫn): sửa nhanh, ít rủi ro.
2. Mục 1 (mục tiêu so với thủ công): quyết định bổ sung thí nghiệm hay sửa câu mục tiêu.
3. Mục 2, 3 (quyền): đối chiếu code rồi sửa Bảng 1-1.
4. Mục 6, 7, 16 (phạm vi và Greedy): bổ sung để đồng nhất giữa các chương.
5. Các mục còn lại là chỉnh sửa trình bày.
