# Kịch Bản & Lời Thuyết Trình Chi Tiết 18 Slide (Báo Cáo Khóa Luận Tốt Nghiệp)

- **Đề tài:** *Multi-Project Workflow Management System with Resource Allocation Optimization* (Hệ thống Quản lý Quy trình Đa dự án tích hợp Tối ưu hóa Phân bổ Nguồn lực)
- **Nhóm thực hiện:** Trần Xuân Trường & Lê Minh Tiến
- **Giảng viên hướng dẫn:** ThS. Bùi Đình Tiền
- **File slide tương ứng:** [RAO_KLTN_Presentation_Compact.pptx](file:///d:/ResourceAllocation/docs/RAO_KLTN_Presentation_Compact.pptx)
- **Tổng thời lượng dự kiến:** **~12–13 phút thuyết trình slide + 2–3 phút Live Demo** *(Tổng 15 phút chuẩn hội đồng)*

> [!TIP]
> **Gợi ý chia người trình bày (nếu 2 bạn cùng nói):**
> - **Người 1 (Slide 1 → Slide 8, ~5.5 phút):** Giới thiệu, Đặt vấn đề, Cơ sở lý thuyết, Mô hình toán học & Kiến trúc hệ thống/Phân quyền.
> - **Người 2 (Slide 9 → Slide 18, ~7 phút + Demo):** Thuật toán Hybrid CSP–GA, Kết quả thực nghiệm & Nghiên cứu đối chứng, Demo hệ thống, Kết luận & Hướng phát triển.
> - Nếu chỉ **1 bạn trình bày với giảng viên**, chỉ cần bỏ các câu chuyển vai là đọc liền mạch từ đầu tới cuối.

---

## SLIDE 1 — Trang bìa (Title Slide)
- **Thời lượng:** ~20 giây
- **Hành động:** Đứng thẳng, nhìn giảng viên/hội đồng, mỉm cười tự tin.

### Lời thuyết trình
> "Em xin kính chào thầy Bùi Đình Tiền cùng quý thầy cô trong hội đồng. Em là Trần Xuân Trường *(và bạn đồng hành Lê Minh Tiến)*, sinh viên chuyên ngành Kỹ thuật Phần mềm, Khoa Công nghệ Thông tin, Trường Đại học Công nghiệp TP.HCM.
>
> Hôm nay, nhóm em xin phép trình bày báo cáo khóa luận tốt nghiệp với đề tài: **'Xây dựng Hệ thống Quản lý Quy trình Đa dự án tích hợp Tối ưu hóa Phân bổ Nguồn lực'** *(Multi-Project Workflow Management System with Resource Allocation Optimization)*, dưới sự hướng dẫn của thầy ThS. Bùi Đình Tiền."

---

## SLIDE 2 — Mục lục (Contents)
- **Thời lượng:** ~15 giây
- **Hành động:** Chỉ lướt qua 5 mục chính, không dừng lâu.

### Lời thuyết trình
> "Bài trình bày của nhóm em gồm 5 phần chính:
> 1. **Đặt vấn đề** và mục tiêu nghiên cứu;
> 2. **Cơ sở lý thuyết** và mô hình hóa toán học bài toán phân bổ nhân lực;
> 3. **Phương pháp nghiên cứu** — kiến trúc hệ thống và thuật toán lai **Hybrid CSP–GA**;
> 4. **Kết quả thực nghiệm** kèm phần **Demo trực tiếp** trên hệ thống Web;
> 5. Cuối cùng là **Kết luận**, đánh giá hạn chế và hướng phát triển.
>
> Em xin phép đi ngay vào phần đầu tiên: Đặt vấn đề."

---

## SLIDE 3 — Đặt vấn đề & Mục tiêu (Problem Statement)
- **Thời lượng:** ~45 giây
- **Hành động:** Chỉ tay sang thẻ xanh bên trái (Thách thức thực tế), sau đó chỉ sang thẻ vàng bên phải (Mục tiêu đề tài).

### Lời thuyết trình
> "Trong thực tế vận hành các nhóm phát triển phần mềm chạy song song nhiều dự án, người quản lý dự án (PM) thường đối mặt với **4 vấn đề cốt lõi** ở cột bên trái:
> - **Thứ nhất, bẫy phân công thủ công (Manual Heuristic):** PM thường giao việc theo thói quen *'ai giỏi nhất và đang rảnh thì giao'*, dẫn đến nhóm nhân sự chủ chốt bị quá tải nặng trong khi các thành viên khác lại dư tải.
> - **Thứ hai, chi phí chuyển đổi ngữ cảnh (Context Switching):** Một nhân sự bị kéo sang quá nhiều dự án cùng lúc sẽ bị phân mảnh sự tập trung và giảm mạnh năng suất.
> - **Thứ ba, độ phức tạp tổ hợp:** Khi số lượng công việc lên đến hơn 100 task với các ràng buộc đan xen về kỹ năng, lịch nghỉ phép, năng lực theo tuần, phụ thuộc công việc và chi phí giờ công, việc ước lượng bằng tay gần như không thể tối ưu.
> - **Thứ tư, điểm mù tải liên dự án:** Nếu chỉ phân bổ một dự án riêng lẻ mà không tính phần giờ đã cam kết ở các dự án khác — ký hiệu là `B_i(w)` — hệ thống rất dễ giao trùng gây quá tải thật ngoài thực tế.
>
> Từ đó, nhóm em đặt ra **4 mục tiêu** ở cột bên phải:
> 1. Xây dựng nền tảng hợp nhất cả **Web và Mobile** để quản lý tập trung Dự án, Kanban, Gantt đường găng (CPM), ma trận kỹ năng và lịch nghỉ phép;
> 2. Mô hình hóa **năng lực theo từng tuần (`giờ/tuần`)** thay vì cộng dồn tổng giờ cả dự án;
> 3. Thiết kế bộ giải lai **2 pha Hybrid CSP–GA** để vừa thỏa ràng buộc cứng vừa tối ưu đa mục tiêu;
> 4. Cung cấp quy trình **hỗ trợ ra quyết định an toàn**: xem trước chênh lệch phân công (Diff Preview), tác động tải tuần, giải thích lý do vô nghiệm và hoàn tác 1 chạm (Rollback)."

---

## SLIDE 4 — Cơ sở lý thuyết: Các hướng tiếp cận phân bổ (Allocation Paradigms)
- **Thời lượng:** ~50 giây
- **Hành động:** Chỉ lần lượt 4 hàng trong bảng so sánh (Greedy → Pure CSP → Pure GA → Hybrid CSP–GA), nhấn vào khung xanh ở đáy.

### Lời thuyết trình
> "Về mặt lý thuyết, bài toán phân bổ nhân lực đa kỹ năng của đề tài liên quan trực tiếp đến lớp bài toán **Generalized Assignment Problem (GAP)** và **Multi-Skill RCPSP**, đều thuộc lớp **NP-Hard**.
>
> Nhìn vào bảng so sánh 4 hướng tiếp cận:
> - **Tham lam (Greedy Heuristic):** Chạy gần như tức thời (~2 ms), nhưng chỉ nhìn cục bộ nên dồn việc cho người giỏi, gây quá tải trung bình tới **7.77 / 20 nhân sự** ở quy mô vừa.
> - **Giải thỏa mãn ràng buộc thuần (Pure CSP):** Đảm bảo chặt ràng buộc cứng `H1–H4`, nhưng thường dừng ngay ở lời giải hợp lệ đầu tiên mà không tối ưu toàn cục, và khi dữ liệu chặt thì chỉ giải được **14/30 bộ dữ liệu** ở quy mô 100×20.
> - **Thuật toán di truyền thuần (Pure GA):** Làm khá tốt ở quy mô nhỏ (20×5), nhưng khi lên 100×20 thì không gian tìm kiếm phình lên tới `20^100`, GA chỉ phạt mềm nên lãng phí rất nhiều thế hệ cho các cặp gán sai kỹ năng, khiến độ khớp kỹ năng tụt thảm xuống còn **61.7%**.
> - **Vì vậy, nhóm em áp dụng kiến trúc Lai nối tiếp (Relay Hybridization theo Talbi, 2002):** Pha 1 dùng **CSP** để lọc thu hẹp miền ứng viên hợp lệ `D_j` cho từng task và chẩn đoán nguyên nhân nếu vô nghiệm; sau đó Pha 2 chạy **GA** thuần túy bên trong miền đã lọc `D_j` này. Nhờ đó đạt **30/30 bộ dữ liệu có lời giải**, fitness đạt **0.803** trong khoảng **5.5 giây**."

---

## SLIDE 5 — Mô hình hóa bài toán, Tải theo tuần & Ràng buộc cứng H1–H4
- **Thời lượng:** ~65 giây
- **Hành động:** Chỉ khung xanh phía trên (3 công thức) rồi lướt nhanh 4 hàng `H1, H2, H3, H4` trong bảng.

### Lời thuyết trình
> "Để thuật toán bám sát thực tế doanh nghiệp, nhóm em chuẩn hóa mô hình toán học với 3 điểm cốt lõi ở khung trên:
> - **Biến quyết định `x = (x₁, ..., xₙ)`:** Mỗi phần tử `x_j` chọn một nhân sự `r_i` cho công việc `t_j`. Trong đó, năng lực tuần `C_i` được tính theo `maxCapacity × FTE` (ví dụ 40 giờ/tuần cho nhân sự toàn thời gian).
> - **Độ khớp kỹ năng `μ(j, i)` trên thang đo thống nhất 1–4:** Công thức tính trung bình có trọng số `ω_jk` giữa mức kỹ năng của nhân sự và yêu cầu task, lấy `min(S_ik, q_jk)` để không thưởng thừa cho người vượt cấp. Một phát hiện quan trọng khi nhóm xây dựng hệ thống là trước đây kỹ năng nhân sự chấm thang 1–4 nhưng yêu cầu task lại để thang 1–5, khiến ngay cả nhân sự giỏi nhất cũng bị trần ở mức `4/5 = 80%`. Khi chuẩn hóa đồng bộ về **thang 1–4**, độ khớp phản ánh đúng 100% năng lực thực.
> - **Mô hình tải theo tuần `L_i(w)`:** Giờ ước lượng `e_j` của mỗi task được rải đều theo các ngày làm việc trong khoảng `[s_j, f_j]` rồi gom theo từng tuần `w`, cộng thêm phần giờ đã cam kết ở dự án khác `B_i(w)`. Cách tính này khắc phục triệt để lỗi so tổng giờ nhiều tháng với định mức 40h/tuần — trong thử nghiệm 30 task của nhóm, lỗi quá tải giả giảm từ **6/6 người xuống còn đúng 0/6 người**.
>
> Từ mô hình tải tuần này, nhóm định nghĩa **4 ràng buộc cứng** ở bảng dưới:
> - **H1 (Năng lực tuần):** Tổng tải tuần `L_i(w) ≤ C_i` với mọi nhân sự và mọi tuần; task chưa có ngày bắt đầu/kết thúc được tính dồn bảo thủ vào 1 tuần để không bỏ lọt rủi ro.
> - **H2 (Ngưỡng kỹ năng):** Độ khớp tổng hợp `μ(j, x_j) ≥ θ` (mặc định `θ = 0.5`).
> - **H3 (Lịch nghỉ phép):** Khoảng thời gian làm task không được giao cắt với lịch nghỉ `U_i`, tính cả biên đóng (ngày nghỉ trùng ngày bắt đầu vẫn tính xung đột).
> - **H4 (Phụ thuộc công việc):** Nếu hai task có quan hệ phụ thuộc mà bị xếp lịch chồng chéo ngày thì bắt buộc phải giao cho **2 người khác nhau (`x_a ≠ x_b`)**; đồng thời lỗi xếp lịch (`end_a > start_b`) được tách ra báo cáo riêng chứ không làm bộ giải báo vô nghiệm giả."

> [!NOTE]
> **Gợi ý trả lời nhanh nếu giảng viên hỏi:**
> - *Hỏi: "Tại sao `min(S_ik, q_jk)` mà không cho người level 4 điểm cao hơn khi làm task level 2?"*
>   **Đáp:** Nếu thưởng thêm khi `S_ik > q_jk`, thuật toán sẽ có xu hướng đẩy hết các task dễ (Lv.1–2) cho Senior (Lv.4), gây lãng phí nhân lực cao cấp và tăng chi phí. Dùng `min` giúp cả nhân sự Lv.2 và Lv.4 đều đạt 100% ở task Lv.2, để hàm chi phí `f_C` và cân bằng tải `f_W` tự động ưu tiên giao task dễ cho nhân sự vừa tầm!

---

## SLIDE 6 — Hàm mục tiêu đa tiêu chí (Multi-Objective Fitness Function)
- **Thời lượng:** ~45 giây
- **Hành động:** Chỉ công thức `F(x)` ở thanh trên, rồi lướt nhanh 4 thẻ vuông bên dưới.

### Lời thuyết trình
> "Bên cạnh ràng buộc cứng, chất lượng của một phương án phân bổ được đánh giá bằng **hàm mục tiêu tổng hợp `F(x)`** nằm trong đoạn `[0, 1]`, kết hợp tuyến tính 4 thành phần với bộ trọng số mặc định `[0.30, 0.35, 0.15, 0.20]` (người dùng hoàn toàn có thể kéo thanh trượt tùy chỉnh trên giao diện):
> - **Thứ nhất, `f_W` (Cân bằng tải — trọng số 0.30):** Tính bằng `1 − σ(H) / max(H)`, tối thiểu hóa độ lệch chuẩn tổng giờ giữa các thành viên để không xảy ra cảnh người làm quá nhiều, người ngồi không.
> - **Thứ hai, `f_S` (Độ khớp kỹ năng trung bình — trọng số cao nhất 0.35):** Trung bình cộng `μ(j, x_j)` của toàn bộ task, đảm bảo ưu tiên giao đúng người đúng việc.
> - **Thứ ba, `f_C` (Chi phí chuẩn hóa — trọng số 0.15):** Chuẩn hóa tổng chi phí giờ công theo mức lương trần, giúp kiểm soát ngân sách mà không đánh đổi chất lượng chuyên môn.
> - **Thứ tư, `f_O` (Tỷ lệ không quá tải — trọng số 0.20):** Đo tỷ lệ nhân sự có tuần cao điểm không vượt ngưỡng `C_i`. Ngoài ra, nhóm còn theo dõi riêng chỉ số **Context Switches (`CS`)** — số lần chuyển đổi dự án của nhân sự — để đánh giá tác động thực tế của thuật toán.
>
> Tiếp theo, em xin chuyển sang Phần 3: Kiến trúc hệ thống và thiết kế chi tiết thuật toán."

---

## SLIDE 7 — Kiến trúc hệ thống (System Architecture)
- **Thời lượng:** ~45 giây
- **Hành động:** Chỉ từ trên xuống dưới qua 3 tầng: Xanh dương (Presentation) → Xanh lá (Application & AI) → Cam (Data).

### Lời thuyết trình
> "Hệ thống được thiết kế theo **kiến trúc 3 tầng (Three-Tier Layered Architecture)** tách biệt rõ ràng:
> - **Tầng Presentation (Web & Mobile):** Phía Web SPA xây dựng bằng **React 18, Vite 5, Ant Design 6**, hỗ trợ đa ngôn ngữ Việt/Anh (809 khóa i18n) và giao diện Sáng/Tối. Phía Mobile dùng **Expo 57 & React Native**, dùng chung hoàn toàn REST API và luật phân quyền RBAC với Web.
> - **Tầng Application & Optimization:** Xây dựng trên **Node.js, Express 4 và Socket.IO 4** với **14 module route gồm 154 REST endpoint**. Về bảo mật, hệ thống lưu JWT Access Token hoàn toàn trong bộ nhớ (in-memory) kết hợp **HTTP-only Refresh Token xoay vòng băm SHA-256 có phát hiện tái sử dụng (reuse detection)**, đi kèm Helmet và Rate Limit. Đặc biệt, **Hybrid Engine (CSP → GA)** nằm trực tiếp tại tầng này, cùng các dịch vụ thời gian thực Socket.IO theo phòng `user:<id>`, gửi email SMTP, ghi nhật ký hoạt động và Cron Job nội bộ.
> - **Tầng Data & Persistence:** Sử dụng **MongoDB 7 với Mongoose 8** gồm **15 collection**, tối ưu truy vấn bằng index và hỗ trợ transaction nguyên tử — đặc biệt collection `OptimizationResults` lưu sẵn bản chụp `rollbackSnapshot` để người dùng hoàn tác phương án bất cứ lúc nào."

---

## SLIDE 8 — Phân quyền & Sơ đồ Use Case Tổng quát (System Roles & General Use Case)
- **Thời lượng:** ~40 giây
- **Hành động:** Chỉ sơ đồ Use Case bên trái (nhấn vào mũi tên kế thừa vai trò), rồi chỉ thẻ `Access Control Model` bên phải.

### Lời thuyết trình
> "Để đảm bảo an toàn dữ liệu trong môi trường đa dự án, hệ thống áp dụng mô hình **phân quyền theo vai trò (RBAC)** với 4 nhóm tác nhân chính như trên sơ đồ Use Case:
> - **Phía bên trái là nhóm nhân sự thực thi:** **Guest / User** chỉ có quyền truy cập giới hạn trong phạm vi dự án được gán (xác thực phiên, xem task được phân công trên Kanban và nhận thông báo thời gian thực); còn **Member** kế thừa toàn bộ quyền của Guest và mở rộng thêm quyền cập nhật tiến độ, bình luận, đính kèm tệp, tự đánh giá kỹ năng và xem lịch cá nhân.
> - **Phía bên phải là nhóm quản trị:** **Project Manager** quản lý dự án mình phụ trách, phân công thành viên (6 vai trò cấp dự án), quản lý phụ thuộc/Gantt CPM, nguồn lực, lịch nghỉ phép và chạy tối ưu hóa **Hybrid CSP–GA kèm Preview/Undo**. **System Admin / Owner** kế thừa đầy đủ quyền của PM và bổ sung quyền quản trị cấp công ty như phòng ban, ma trận phân quyền `appPermissions` và nhật ký kiểm toán (`Audit Logs`).
> - Nhờ cơ chế cô lập dữ liệu chặt chẽ, tài khoản Guest không bao giờ thấy được dự án ngoài phạm vi và mặc định bị chặn tạo task trừ khi quản trị viên bật cờ `allowGuestCreateTask`."

---

## SLIDE 9 — Quy trình Tối ưu hóa Lai Hybrid CSP–GA (Optimization Pipeline)
- **Thời lượng:** ~45 giây
- **Hành động:** Chỉ theo luồng mũi tên từ trên xuống dưới: `INPUT` → `PHASE 1 (CSP)` → `Filtered Domains D_j` → `PHASE 2 (GA)` → `OUTPUT`.

### Lời thuyết trình
> "Đây là bức tranh tổng thể luồng hoạt động của động cơ tối ưu hóa **Hybrid CSP–GA** theo mô hình nối tiếp 2 pha:
> - **Đầu vào (Input):** Tập các công việc đang mở (effort, lịch, kỹ năng yêu cầu Lv.1–4, phụ thuộc) và tập nhân sự đang hoạt động (kỹ năng, năng lực tuần `C_i`, lịch nghỉ `U_i`, và tải đã cam kết `B_i(w)` ở dự án ngoài phạm vi).
> - **Pha 1 — Lọc miền bằng CSP:** Thực hiện lần lượt 3 bước lọc (lọc H2/H3 → nhất quán nút theo năng lực tuần → lan truyền cung **AC-3** trên đồ thị phụ thuộc H4). Nhờ Pha 1, không gian ứng viên cho mỗi task được cắt gọn chỉ còn khoảng **29% đến 36%** số nhân sự ban đầu, đồng thời sinh ra **Báo cáo ràng buộc** bên phải để chỉ rõ task nào bị rỗng miền hoặc bị xếp lịch sai ngày.
> - **Pha 2 — Tiến hóa GA trong miền đã lọc `D_j`:** Quần thể khởi tạo và đột biến chỉ chọn ứng viên nằm trong `D_j`, dùng chọn lọc giải đấu (`k=5`), lai ghép đồng nhất (`0.8`) và giữ ưu tú `5%` để tối ưu hàm đa mục tiêu `F(x)`.
> - **Đầu ra (Output):** Trả về phương án tối ưu `x*`, đường cong hội tụ, màn hình **xem trước chênh lệch (Diff)**, tác động tải tuần và hỗ trợ **áp dụng nguyên tử kèm hoàn tác 1 chạm**."

---

## SLIDE 10 — Cơ chế chi tiết Pha 1 (CSP + `φ`) & Pha 2 (GA + Safe Apply)
- **Thời lượng:** ~60 giây
- **Hành động:** Chỉ lần lượt thẻ xanh bên trái (Pha 1) và thẻ vàng bên phải (Pha 2).

### Lời thuyết trình
> "Đi sâu hơn vào cơ chế kỹ thuật bên trong hai pha:
> - **Ở Pha 1 (cột bên trái):** Một quyết định thiết kế có căn cứ của nhóm là chọn **AC-3** thay vì bộ lọc toàn cục Régin All-Different cho ràng buộc H4. Lý do là khi đo thực tế trên đồ thị xung đột H4 của dữ liệu dự án, kích thước clique tối đa chỉ bằng **2** (muốn có clique ≥ 3 thì phải có ít nhất 3 task phụ thuộc bị xếp lịch lỗi chồng chéo cùng lúc), nên AC-3 đã lọc đầy đủ với chi phí nhẹ hơn nhiều.
> - Bên cạnh đó, khi chạy CSP độc lập, thay vì chỉ chọn ứng viên theo giờ dư (LCV), nhóm đề xuất hàm **xếp hạng mềm `φ(j, i) = 0.35·μ(j,i) + 0.30·ρ_i + 0.15·1[p_j ∈ P_i]`** — đồng bộ trọng số kỹ năng (0.35) và tỷ lệ giờ dư tuần cao điểm `ρ_i` (0.30) với hàm GA, cộng thêm điểm thưởng **0.15** nếu nhân sự đang tham gia sẵn dự án `p_j` để giảm chuyển đổi ngữ cảnh. Bộ giải cũng có ngân sách dừng thông minh (**10.000 bước / 30 giây**) để phân biệt rõ vô nghiệm thật với hết ngân sách tìm kiếm.
> - **Ở Pha 2 (cột bên phải):** Mỗi nhiễm sắc thể là một vector độ dài `n`, trong đó mỗi gen `j` chỉ lấy giá trị trong miền đã lọc `D_j` theo cách mã hóa Chu & Beasley, giúp **không lãng phí thế hệ nào cho nghiệm vi phạm H2/H3**. GA dừng sớm khi đạt `maxGen`, đi ngang 50 thế hệ hoặc `F ≥ 0.95`. Trong trường hợp biên có task bị rỗng miền (`D_j = ∅`), hệ thống chỉ mở lại tập `R` cục bộ cho riêng task đó kèm cờ cảnh báo rõ trên giao diện thay vì im lặng thất bại.
> - Cuối cùng, khâu **Human-in-the-Loop Safe Apply** chặn áp dụng nếu không có thay đổi (No-Op Guard), hiển thị rõ tải tuần trước–sau áp dụng và lưu `rollbackSnapshot[]` để hoàn tác an toàn chỉ bằng 1 cú nhấp chuột.
>
> Tiếp theo, em xin trình bày Phần 4: Kết quả thực nghiệm chứng minh hiệu quả của thuật toán."

> [!NOTE]
> **Gợi ý trả lời nhanh nếu giảng viên hỏi:**
> - *Hỏi: "Tại sao hệ số gắn kết cùng dự án trong `φ(j,i)` lại chọn là `0.15`?"*
>   **Đáp:** Một task trung bình khoảng 8 giờ trên định mức 40 giờ/tuần làm dịch chuyển thành phần tải dư `0.30 × (8/40) = 0.06`. Chọn hệ số `0.15 > 0.06` giúp ưu tiên giữ nhân sự ở lại cùng dự án để giảm context switch, nhưng vẫn nhỏ hơn chênh lệch kỹ năng rõ rệt (`0.35 × 0.5 = 0.175`) nên không bao giờ hy sinh người đúng kỹ năng chỉ để gom dự án!

---

## SLIDE 11 — Kết quả thực nghiệm: So sánh tổng quan (Overall Benchmark Comparison)
- **Thời lượng:** ~55 giây
- **Hành động:** Chỉ vào dòng phụ đề (quy mô benchmark), sau đó chỉ 2 hàng bôi xanh (`Hybrid`) ở Small và Medium trong bảng, và nhấn vào hộp `Key Findings` bên dưới.

### Lời thuyết trình
> "Để đánh giá khách quan và **tái lập được 100%**, nhóm xây dựng bộ sinh dữ liệu tổng hợp theo **9 vai trò kỹ sư thực tế** (Fullstack, DevOps, DBA...) với hạt giống ngẫu nhiên cố định trên Node.js 22, thử nghiệm trên 2 quy mô: **Small (20 task × 5 nhân sự)** và **Medium (100 task × 20 nhân sự)**, mỗi quy mô gồm **30 bộ dữ liệu độc lập**.
>
> Nhìn vào bảng kết quả trung bình trên 30 bộ dữ liệu:
> - **Với Greedy:** Tuy đạt độ khớp kỹ năng rất cao (**94.8% ở Small, 98.0% ở Medium**) và chạy trong 1–2 ms, nhưng ở quy mô Medium lại làm **quá tải tới 7.77 trên 20 nhân sự** — tức gần 40% đội ngũ bị quá tải!
> - **Với Pure CSP:** Khi giải được thì chất lượng tốt (fitness 0.828, quá tải 0.07), nhưng ở Medium chỉ giải được **14/30 bộ dữ liệu dễ**, còn lại 16/30 bộ bị bó chặt không ra nghiệm trong ngân sách.
> - **Với Pure GA:** Ở quy mô Small đạt fitness rất cao (**0.824**), nhưng khi lên Medium thì **sụp đổ hoàn toàn**: fitness rơi xuống **0.697**, độ khớp kỹ năng tụt thê thảm chỉ còn **61.7%**.
> - **Với Hybrid CSP–GA của nhóm:** Giải thành công **30/30 bộ dữ liệu** ở cả hai quy mô; đặc biệt ở Medium đạt **fitness 0.803** (vượt Pure GA +0.106), khôi phục độ khớp kỹ năng lên **91.7%** (+30%), và cắt giảm số người quá tải của Greedy từ **7.77 xuống chỉ còn 1.60 người** với thời gian chạy khoảng **5.5 giây**, hoàn toàn phù hợp cho lập kế hoạch thực tế."

---

## SLIDE 12 — Trực quan hóa tác động lên Fitness & Skill Match
- **Thời lượng:** ~35 giây
- **Hành động:** Chỉ vào hai cột tụt sâu của `Pure GA` màu xanh đậm và cam đậm (quy mô Medium), rồi đối chiếu sang 2 cột cao ổn định của `Hybrid CSP-GA` ngay bên cạnh.

### Lời thuyết trình
> "Biểu đồ cột này cho thấy rất trực quan sự khác biệt giữa quy mô Small (cột sáng) và Medium (cột đậm):
> - Nhìn vào cụm **Pure GA**, ta thấy một cú **rơi thẳng đứng** khi mở rộng từ 20×5 lên 100×20: Fitness rớt từ `0.824` xuống `0.697`, và Skill Match rớt từ `87.0%` xuống chỉ còn `61.7%`.
> - Trong khi đó, cụm **Hybrid CSP–GA** ở ngoài cùng bên phải giữ phong độ cực kỳ ổn định ở cả hai quy mô: Fitness giữ vững **0.819 → 0.803** và Skill Match giữ vững **93.2% → 91.7%**, xóa bỏ hoàn toàn hiện tượng sụp đổ theo quy mô của GA thuần."

---

## SLIDE 13 — Nghiên cứu đối chứng 1: Tác động của việc thu hẹp miền bằng CSP
- **Thời lượng:** ~55 giây
- **Hành động:** Chỉ vào bảng so sánh Pure GA vs Hybrid (cùng tham số GA), rồi chỉ biểu đồ hội tụ ở dưới và hộp `Takeaways` bên phải.

### Lời thuyết trình
> "Để chứng minh mức cải thiện thực sự đến từ **việc thu hẹp miền của CSP** chứ không phải do khác biệt siêu tham số GA, nhóm tiến hành **thí nghiệm đối chứng có kiểm soát (Controlled Study)**: khóa cứng hoàn toàn tham số của Pure GA và Hybrid (`Pop = 80, MaxGen = 250, p_c = 0.8, p_m = 0.1`) trên cùng 30 bộ dữ liệu mỗi quy mô.
>
> Kết quả thu được rất rõ ràng:
> - **Mức cắt gọn không gian tìm kiếm:** Pha 1 CSP chỉ giữ lại trung bình **35.5%** ứng viên ở Small và **29.2%** ứng viên ở Medium (tức loại bỏ hơn 70% cặp gán vô nghĩa ngay trước khi GA chạy), với **0 lần phải mở lại miền rỗng**.
> - **Ở quy mô Medium (100×20):** Hybrid thắng tuyệt đối **30 trên 30 bộ dữ liệu** — Fitness tăng từ **0.695 ± 0.018 lên 0.810 ± 0.012**, Skill Match nhảy vọt từ **60.9% lên 91.7%**, độ lệch chuẩn giờ `σ` giảm từ 36.1h xuống 29.5h, và hội tụ sớm hơn (đạt 90% chất lượng ở thế hệ **78.2** so với 93.5).
> - **Ở quy mô Small (20×5):** Hybrid hội tụ nhanh gấp **5.3 lần** (chỉ mất **4.5 thế hệ** so với 24.0 thế hệ của Pure GA) và Skill Match cao hơn hẳn (**94.3% vs 87.5%**), chỉ đánh đổi rất nhỏ `-0.015` điểm fitness vì Pure GA được phép phá nhẹ ngưỡng kỹ năng để san bằng giờ hơn một chút."

---

## SLIDE 14 — Nghiên cứu đối chứng 2: Tác động của hàm xếp hạng mềm `φ(j, i)` trong CSP
- **Thời lượng:** ~50 giây
- **Hành động:** Chỉ vào 2 hàng `Medium, θ = 0.5` và `Medium, θ = 0` trong bảng + 2 gạch đầu dòng ở hộp `Insights` bên phải.

### Lời thuyết trình
> "Thí nghiệm đối chứng thứ hai đánh giá riêng đóng góp của hàm xếp hạng ứng viên mềm **`φ(j, i)`** so với chiến lược **LCV thuần** (chỉ ưu tiên người còn nhiều giờ trống) bên trong bộ giải CSP:
> - **Thứ nhất, cắt giảm gần một nửa Context Switches:** Tại `Medium, θ = 0.5`, nhờ hệ số gắn kết cùng dự án `0.15`, số lần chuyển đổi dự án (`CS`) giảm mạnh **44% — từ 60.6 xuống còn 33.8**, đồng thời Skill Match tăng từ **85% lên 94%**, Fitness tăng từ **0.796 lên 0.820**, và số bộ giải được cũng tăng từ **15 lên 18/30**.
> - **Thứ hai, giải cứu hoàn toàn chất lượng khi nới lỏng ngưỡng (`θ = 0`):** Khi bỏ lọc cứng kỹ năng (`θ = 0`), LCV thuần chỉ chọn người rảnh nên Skill Match sụp xuống chỉ còn **30%**. Ngược lại, có hàm `φ(j, i)` dẫn đường, Skill Match nhảy vọt từ **30% lên 93%**, Fitness tăng từ **0.604 lên 0.820**, và giải thành công trọn vẹn **30/30 bộ dữ liệu**!"

---

## SLIDE 15 — Minh họa hệ thống & Kịch bản Demo trực tiếp (System Demonstration)
- **Thời lượng:** ~25 giây giới thiệu slide + **2–3 phút Demo trực tiếp trên trình duyệt**
- **Hành động:** Chỉ 2 ảnh màn hình nổi bật trên slide (Gantt CPM bên trái, Optimization Studio bên phải), sau đó chuyển sang tab trình duyệt đã đăng nhập sẵn để demo live!

### Lời thuyết trình mở màn trước khi bật trình duyệt
> "Trên màn hình là 2 phân hệ tiêu biểu nhất của ứng dụng Web sản phẩm thực tế: bên trái là **Biểu đồ Gantt tương tác** hiển thị mũi tên phụ thuộc, cảnh báo vi phạm ngày bằng nét đứt đỏ và đường găng **CPM**; bên phải là **Optimization Studio** cho phép chỉnh trọng số, chạy **Hybrid CSP–GA**, xem bảng chênh lệch phân công và tác động tải tuần trước khi áp dụng.
>
> Sau đây, em xin phép chuyển sang trình duyệt để **Demo trực tiếp** luồng vận hành hoàn chỉnh của hệ thống từ Dashboard → Dự án/Kanban → Gantt → Nguồn lực → Chạy tối ưu hóa Hybrid CSP–GA và Báo cáo rủi ro quá tải."

### Kịch bản Live Demo 3 phút (gợi ý từng bước mượt mà)
1. **Executive Dashboard (~30s):** Cho thầy xem các KPI tổng quan, thanh tải theo phòng ban, danh sách nhân sự quá tải/còn trống và biểu đồ xu hướng tải.
2. **Tasks (Kanban) & Gantt Chart (~40s):** Mở 1 dự án → chỉ bảng Kanban có huy hiệu kỹ năng Lv.1–4 → chuyển sang **Gantt** bật toggle **Critical Path (CPM)** và **Dependency arrows**, kéo thử 1 task để minh họa phát hiện vi phạm phụ thuộc tức thì.
3. **Resources & Workload Matrix (~30s):** Mở trang Nhân sự, chỉ thanh tải tuần 3 màu (Cân bằng / Cảnh báo / Quá tải) và ma trận kỹ năng 1–4 + lịch nghỉ phép.
4. **Hybrid CSP–GA Optimization & Safe Apply (~60s — điểm nhấn chính!):**
   - Chọn thuật toán **Hybrid (CSP → GA)**, nhấn thử preset hoặc kéo thanh trượt trọng số.
   - Bấm **Run Optimization** → chỉ bảng **Preview assignment changes** (người cũ vs người đề xuất + % khớp kỹ năng) và bảng **Impact on resource workload** (Tuần này / Tuần sau đã tính cả `B_i(w)`).
   - Bấm **Apply** → sau đó bấm **Undo / Rollback** 1 chạm để chứng minh tính năng hoàn tác an toàn!
5. **Reports (~20s):** Lướt nhanh trang Báo cáo rủi ro kiệt sức (Burnout Risk) và nút xuất báo cáo, rồi quay lại Slide 16.

---

## SLIDE 16 — Kết luận, Kiểm thử 4 lớp & Công bố khoa học (Conclusion)
- **Thời lượng:** ~50 giây
- **Hành động:** Chỉ thẻ xanh bên trái (Đóng góp thuật toán) và thẻ xanh lá bên phải (Kỹ thuật, Kiểm thử 4 lớp & Bài báo SSRC-II'2026).

### Lời thuyết trình
> "Tổng kết lại, đề tài đã đạt được hai nhóm đóng góp chính:
> - **Về mặt mô hình hóa và thuật toán (cột bên trái):**
>   1. Thiết kế thành công bộ giải lai nối tiếp **Hybrid CSP–GA** giúp cắt giảm ~70% không gian tìm kiếm ở quy mô vừa, giải thích rõ nguyên nhân vô nghiệm và tối ưu đa mục tiêu bên trong miền hợp lệ;
>   2. Chuẩn hóa **mô hình năng lực theo tuần** kết hợp tải liên dự án `B_i(w)`, loại bỏ lỗi quá tải giả (từ `6/6 → 0/6`);
>   3. Chứng minh thực nghiệm thuyết phục: vượt trội Greedy trên mọi quy mô và thắng Pure GA trên **30/30 bộ dữ liệu Medium** (`+0.106` fitness, `+30%` skill match).
> - **Về mặt kỹ thuật hệ thống, kiểm thử và nghiên cứu khoa học (cột bên phải):**
>   1. Hoàn thiện nền tảng **Full-stack Multi-tenant** đầy đủ Web SPA + Mobile Expo, 154 REST endpoint, 15 MongoDB collection, Socket.IO thời gian thực và bảo mật chuẩn doanh nghiệp (in-memory JWT, rotating refresh token, RBAC, audit logs);
>   2. Kiểm chứng chất lượng nghiêm ngặt qua **4 lớp kiểm thử tự động**: 53 bộ test server (**2.797 ca kiểm thử**), Vitest web & jest-expo mobile, **95/95 kịch bản E2E chạy trình duyệt thật bằng Playwright Chromium** và **1.122 assertions** kiểm tra ranh giới bảo mật;
>   3. Đóng góp nghiên cứu của nhóm đã được viết thành bài báo khoa học tham dự hội nghị **SSRC-II'2026** (*Student Scientific Research Communication, Vol. II*, Khoa CNTT – IUH, tháng 11/2026) với tựa đề *'Combining Constraint Satisfaction and Genetic Algorithm for Multi-Project Resource Allocation'*."

---

## SLIDE 17 — Hạn chế & Hướng phát triển (Limitations & Future Work)
- **Thời lượng:** ~45 giây
- **Hành động:** Nói với giọng cầu thị, khách quan — giảng viên rất đánh giá cao sự nhìn nhận thẳng thắn ở slide này!

### Lời thuyết trình
> "Bên cạnh những kết quả đạt được, nhóm em cũng thẳng thắn nhìn nhận **3 hạn chế hiện tại** ở cột bên trái:
> 1. **Dữ liệu đánh giá:** Hiện mới đánh giá trên bộ dữ liệu tổng hợp theo vai trò, chưa có điều kiện đo trên log doanh nghiệp thực tế có chuỗi phụ thuộc H4 dày đặc;
> 2. **Độ trễ ở quy mô rất lớn:** Thời gian ~5.5 giây cho 100×20 là hoàn toàn ổn cho việc lập kế hoạch, nhưng khi mở rộng lên quy mô doanh nghiệp lớn (ví dụ 500 task × 60 nhân sự) cần tối ưu sâu hơn về hiệu năng;
> 3. **Đồng nhất hàm mục tiêu & trọng số:** Hàm cân bằng tải `f_W` hiện vẫn đo theo tổng giờ toàn giai đoạn trong khi ràng buộc H1 kiểm soát theo từng tuần, và bộ trọng số `w` đang do người dùng tự tinh chỉnh.
>
> Từ đó, nhóm đề xuất **3 hướng phát triển** tiếp theo ở cột bên phải:
> 1. Nâng cấp sang tối ưu đa mục tiêu **Pareto (NSGA-II)** để sinh ra tập biên Pareto, cho phép PM tương tác chọn trực tiếp phương án đánh đổi giữa chi phí – kỹ năng – cân bằng tải;
> 2. **Chiến lược miền thích nghi:** Tự động điều chỉnh ngưỡng `θ` theo quy mô bài toán, hoặc dùng miền CSP để khởi tạo nhưng cho phép đột biến vượt biên có kiểm soát;
> 3. Bổ sung **toán tử sửa lỗi tải tuần (Weekly Repair)** ngay trong GA và nâng cấp sang bộ lọc **Régin All-Different** nếu dữ liệu doanh nghiệp thực tế xuất hiện các cụm xung đột ≥ 3 công việc đồng thời."

---

## SLIDE 18 — Cảm ơn & Hỏi đáp (Thank You / Q&A)
- **Thời lượng:** ~15 giây
- **Hành động:** Cúi nhẹ chào giảng viên/hội đồng, giữ thái độ bình tĩnh sẵn sàng ghi chú câu hỏi.

### Lời thuyết trình
> "Phần trình bày của nhóm em đến đây là kết thúc. Nhóm em xin chân thành cảm ơn thầy hướng dẫn ThS. Bùi Đình Tiền cùng quý thầy cô đã lắng nghe. Nhóm em rất mong nhận được những ý kiến đóng góp và câu hỏi phản biện từ quý thầy cô để hoàn thiện đề tài tốt hơn ạ. Em xin cảm ơn!"

---

## PHỤ LỤC: 5 Câu Hỏi Khó Giảng Viên Hay Hỏi & Cách Trả Lời Điểm Cao

1. **Tại sao không dùng luôn Pure CSP hoặc lập trình tuyến tính (ILP/MIP) mà phải kết hợp Hybrid CSP–GA?**
   - *Trả lời:* Pure CSP rất giỏi lọc ràng buộc cứng và chỉ ra lỗi vô nghiệm, nhưng không tối ưu được hàm mục tiêu phi tuyến (như độ lệch chuẩn cân bằng tải `σ(H)`) và ở quy mô 100×20 bị nghẽn ngân sách (chỉ giải được 14/30 bộ). Còn ILP khó biểu diễn tuyến tính tự nhiên với hàm chuẩn hóa độ lệch chuẩn và khó tích hợp trực tiếp không cần cài solver native trên môi trường Node.js web. Kết hợp **CSP lọc miền + GA tiến hóa** vừa nhẹ, chạy thuần JS trong ~5.5s, giải được 30/30 bộ mà vẫn giữ chất lượng cao.

2. **Tại sao kết quả Hybrid trên Medium vẫn còn trung bình `1.60` người quá tải (`Overloaded = 1.60`) dù đã có Pha 1 CSP lọc ràng buộc?**
   - *Trả lời:* Pha 1 CSP lọc cứng **H2 (kỹ năng), H3 (nghỉ phép), H4 (phụ thuộc)** và kiểm tra **Node Consistency** cho từng task đơn lẻ (1 task không vượt quá phần dư tuần). Tuy nhiên khi Pha 2 GA gán đồng thời nhiều task trong cùng 1 tuần cho cùng 1 người, tổng cộng dồn có thể vượt nhẹ `C_i` (được kiểm soát bởi trọng số phạt `f_O = 0.20`). Đây cũng chính là lý do nhóm đề xuất bổ sung **toán tử Weekly Repair trong GA** ở Slide 17 (Hướng phát triển)!

3. **Tại sao ở quy mô Small (20×5), Pure GA lại có Fitness `0.824` nhỉnh hơn Hybrid `0.819` một chút?**
   - *Trả lời:* Vì Pure GA không bị khóa chặt ngưỡng kỹ năng `θ = 0.5`, nên với ít nhân sự (5 người), Pure GA sẵn sàng gán một vài task cho người ít phù hợp kỹ năng (Skill Match chỉ 87.0%) để đổi lấy tổng giờ chia siêu đều (`σ = 3.5h`). Ngược lại, Hybrid tôn trọng ngưỡng kỹ năng (đạt **93.2% – 94.3%**) và hội tụ nhanh hơn tới **5.3 lần** (4.5 thế hệ vs 24 thế hệ). Khi lên quy mô thực tế hơn (Medium 100×20), Pure GA lập tức sụp đổ xuống `0.697` còn Hybrid thắng tuyệt đối `30/30`.

4. **Hệ thống xử lý thế nào nếu 2 PM cùng bấm Apply phương án tối ưu hóa cùng lúc, hoặc áp dụng xong muốn quay lại?**
   - *Trả lời:* Khi Apply, hệ thống dùng cơ chế áp dụng nguyên tử và lưu toàn bộ trạng thái `assignedTo` cũ của từng task vào mảng `rollbackSnapshot[]` trong document `OptimizationResult` (kèm No-Op Guard nếu không có thay đổi nào). Người quản lý có thể bấm **Undo / Rollback** để khôi phục đúng phân công trước đó chỉ trong 1 bước, đồng thời ghi vết vào `ActivityLog`.

5. **Nếu dữ liệu thực tế có task yêu cầu kỹ năng hiếm mà không nhân sự nào đạt `μ ≥ 0.5` thì thuật toán có bị treo hay trả lỗi trắng không?**
   - *Trả lời:* Không ạ. Pha 1 CSP phát hiện ngay `D_j = ∅` và ghi rõ nguyên nhân vào báo cáo ràng buộc (task nào thiếu kỹ năng gì hoặc trùng nghỉ phép ai). Sau đó Pha 2 có cơ chế **Empty-Domain Reopening** chỉ mở lại tập ứng viên `R` cục bộ cho riêng task bị rỗng đó để vẫn trả về được phương án khả thi cho các task còn lại, kèm cờ cảnh báo `tasksReopened` hiển thị rõ trên UI để PM tự xử lý ngoại lệ (tuyển thêm, hạ ngưỡng hoặc dời lịch).
