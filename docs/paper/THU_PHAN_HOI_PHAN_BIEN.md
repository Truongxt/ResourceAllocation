# Thư Phản Hồi Phản Biện — SSRC-II'2026 (Mã bài báo: SSRC2026_RAO_HybridCSPGA)

Kính gửi Ban Tổ chức Hội nghị Khoa học cấp Khoa SSRC-II'2026 và Quý Thầy/Cô phản biện,

Nhóm tác giả xin chân thành cảm ơn các nhận xét kỹ lưỡng, công tâm và rất giá trị của Người đánh giá A và Người đánh giá B. Chúng em đã tiếp thu và chỉnh sửa bản thảo cập nhật ngày **05/12/2026** (cả tệp LaTeX và bản xuất Word chuẩn biểu mẫu SSRC) theo từng điểm góp ý như sau:

---

## 1. Phản hồi góp ý của Người đánh giá A (Khuyến nghị: Chấp nhận)

1. **Bổ sung Abstract và Index Terms tiếng Anh & điền email tác giả (Hình thức SSRC):**
   - Đã bổ sung đầy đủ **Tiêu đề tiếng Anh**, **Abstract** và **Index Terms** tiếng Anh song song với *Tóm tắt nội dung* và *Từ khóa* tiếng Việt theo đúng biểu mẫu SSRC.
   - Đã điền email các tác giả sinh viên (`truongxt2501@gmail.com`; `leminhtien2892004@gmail.com`) và chừa vị trí nổi bật cho email giảng viên hướng dẫn trong phần thông tin tác giả.
2. **Thống nhất tham số GA trong Bảng I giữa GA thuần và Hybrid:**
   - Đã chạy lại toàn bộ thực nghiệm **Bảng I** trên đúng 30 bộ dữ liệu mỗi cỡ (hạt giống cố định `20261019`) với **cùng tham số di truyền** (`quần thể 80`, `tối đa 250 thế hệ`, `xác suất lai 0,8`, `đột biến 0,1`) cho cả GA thuần và Hybrid, đồng thời tính lại toàn bộ kiểm định dấu–hạng Wilcoxon hai phía theo cặp.
   - Kết quả mới càng khẳng định rõ ưu thế của Hybrid ở cỡ vừa (`100×20`): Fitness đạt `0,814 ± 0,012` (vượt GA thuần `0,692` trên `30/30` bộ, `p = 1,73·10⁻⁶`, và vượt Tham lam `0,757` trên `30/30` bộ, `p = 1,86·10⁻⁹`), độ khớp kỹ năng đạt `92,0%`, và số người quá tải giảm còn `1,07 ± 0,44` (thấp hơn có ý nghĩa so với cả Tham lam `7,37` lẫn GA thuần `1,63`, `p = 1,28·10⁻³`).
3. **Các góp ý mở rộng (MSRCPSP [15], cỡ lớn hơn, thống nhất `f_W` theo tải tuần, độ nhạy trọng số `w`):**
   - Đã ghi nhận và trình bày cụ thể trong Mục V-F (Thảo luận và hạn chế) và Mục VI (Kết luận), kèm ghi chú rằng việc đồng nhất `f_W` theo tải tuần cao điểm và kiểm soát lịch nghỉ đã được tích hợp vào phiên bản mới nhất của hệ thống web để tiếp tục đánh giá ở giai đoạn mở rộng trên bộ chuẩn MSRCPSP [15] và quy mô `500×60`.

---

## 2. Phản hồi góp ý của Người đánh giá B (Khuyến nghị: Yêu cầu chỉnh sửa)

1. **Báo cáo tỷ lệ khả thi theo từng ràng buộc H1–H4:**
   - Đã bổ sung **Bảng II mới** (*"Tỷ lệ khả thi theo từng ràng buộc cứng H1–H4 trên 30 bộ dữ liệu mỗi cỡ"*) đặt ngay sau Bảng I (các bảng cũ được đánh số lại thành Bảng III và Bảng IV).
   - Với **H1 (Năng lực tuần)** và **H2 (Ngưỡng kỹ năng `μ ≥ 0,5`)**, Bảng II báo cáo rõ cả *tỷ lệ bộ dữ liệu thỏa hoàn toàn 100%* lẫn *tỷ lệ trung bình theo từng nhân sự / công việc*: ở cỡ vừa, Hybrid đạt **100,0% bộ và 100,0% công việc thỏa H2** (với 0 lần mở lại miền rỗng) so với **0,0% bộ / 60,7% công việc** của GA thuần; ở H1, Hybrid đạt **94,7% nhân sự không quá tải** so với **63,3%** của Tham lam và **91,8%** của GA thuần.
2. **Nói rõ H3, H4 và AC-3 chưa được kiểm chứng thực nghiệm:**
   - Đã tuyên bố rõ ràng, trực diện tại **4 vị trí**: Mục V-A (*Dữ liệu và khả năng tái lập*), chú thích **Bảng II** (ký hiệu `—*` cho cột H3 và H4), Mục V-F (*Thảo luận và hạn chế*) và Mục VI (*Kết luận*) rằng bộ sinh hiện chưa tạo lịch nghỉ (`U_i = ∅`) và quan hệ phụ thuộc (`D = ∅`), nên H3, H4 và AC-3 mới được kiểm thử đơn vị trong hệ thống, chưa được kiểm chứng thực nghiệm ở quy mô benchmark.
3. **Thống nhất ngân sách CSP, phân loại lỗi chi tiết và công bố mã nguồn/dữ liệu thực nghiệm:**
   - **Thống nhất ngân sách CSP:** Đã đồng bộ giữa Mục IV-A và Mục V-B — nêu rõ hệ thống web mặc định `10 000 bước / 30 giây`, còn toàn bộ thực nghiệm trong bài báo thống nhất dùng `10 000 bước / 10 giây`.
   - **Phân loại lỗi CSP định lượng & kiểm chứng độ nhạy ngân sách:** Đã bổ sung chi tiết trong Mục V-C: ở cỡ nhỏ, CSP giải được `25/30` bộ và cả `5/5` bộ thất bại là **vô nghiệm thật** (duyệt hết cây); ở cỡ vừa, CSP giải được `13/30` bộ, `1/30` bộ **vô nghiệm thật** và `16/30` bộ **chạm trần `10 000` bước** (`0` bộ chạm trần `10 giây`). Khi thử tăng ngân sách gấp 5 lần lên `50 000` bước, kết quả phân loại ở cả hai cỡ hoàn toàn không đổi, chứng minh nút thắt nằm ở nhánh quay lui sâu chứ không do ngưỡng `10 000` quá nhỏ.
   - **Công bố mã nguồn & dữ liệu tái lập:** Đã bổ sung công khai đường dẫn kho mã nguồn (`https://github.com/Truongxt/ResourceAllocation`, thư mục `docs/paper/`) kèm danh sách kịch bản tái lập (`run-revised-benchmark.js`, `theta.js`, `analyze_revised.py`), hạt giống `mulberry32` và ngày mốc `08/10/2026`.
   - Cũng đã bổ sung ghi nhận trung thực trong Mục V-F và VI về hạn chế của các đường cơ sở tham lam và GA thuần ở dạng cơ bản (chưa có toán tử sửa chữa tải tuần hay tìm kiếm cục bộ).

Nhóm tác giả xin trân trọng cảm ơn!
