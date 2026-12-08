**BỘ CÔNG THƯƠNG  
TRƯỜNG ĐẠI HỌC CÔNG NGHIỆP TP. HỒ CHÍ MINH  
KHOA CÔNG NGHỆ THÔNG TIN  
**

<img src="./media/image1.png" style="width:3.93701in;height:1.12074in" />

**TRẦN XUÂN TRƯỜNG  
LÊ MINH TIẾN  
**

**Xây dựng phần mềm quản lý luồng công việc đa dự án và tự động tối ưu hóa phân bổ nhân sự (Resource Allocation Optimization)  
  
Ngành: Kỹ thuật phần mềm**

**  
  
Giảng viên hướng dẫn: ThS. Bùi Đình Tiền**

**  
  
  
THÀNH PHỐ HỒ CHÍ MINH, THÁNG 8 NĂM 2026**

**BỘ CÔNG THƯƠNG  
TRƯỜNG ĐẠI HỌC CÔNG NGHIỆP TP. HỒ CHÍ MINH  
KHOA CÔNG NGHỆ THÔNG TIN  
**

<img src="./media/image1.png" style="width:3.93701in;height:1.12074in" />

**TRAN XUAN TRUONG  
LE MINH TIEN  
**

**Multi-Project Workflow Management System with Resource Allocation Optimization  
  
Major: Software Engineering**

**  
  
Supervisor: MSc. Bui Dinh Tien**

**  
  
  
HO CHI MINH CITY – AUG 2026**

**TÓM TẮT**

Khóa luận xây dựng hệ thống quản lý công việc đa dự án, hỗ trợ người quản lý chọn người phụ trách theo kỹ năng, tải theo tuần, lịch khả dụng và chi phí. Người quản lý có thể xem trước tác động của đề xuất trước khi áp dụng. Nghiên cứu đối chiếu phương pháp tham lam, bộ giải thỏa mãn ràng buộc (CSP), giải thuật di truyền (GA) và phương pháp lai dùng CSP lọc ứng viên trước khi chạy GA. Trên 30 bộ dữ liệu mô phỏng gồm 100 công việc và 20 nhân sự, ngưỡng khớp kỹ năng 0,5 nâng fitness trung bình từ 0,699 lên 0,819 so với GA. Trên tập nhỏ gồm 20 việc và 5 người, cùng ngưỡng lọc làm fitness giảm từ 0,831 xuống 0,812. Các kết quả cho thấy cần đánh giá ngưỡng lọc theo quy mô và đặc điểm đầu vào.

Từ khóa: phân bổ nhân sự, quản lý đa dự án, thỏa mãn ràng buộc, giải thuật di truyền.

**MULTI-PROJECT WORKFLOW MANAGEMENT SYSTEM:  
RESOURCE ALLOCATION OPTIMIZATION**

***Abstract:*** This thesis presents a multi-project workflow management system that recommends task assignments using staff skills, weekly capacity, availability and hourly rates. Managers can compare proposals and inspect changes before applying them. The study compares a greedy baseline, a constraint satisfaction solver (CSP), a genetic algorithm (GA) and a hybrid that filters candidates with CSP before running GA. In a controlled experiment on 30 simulated datasets of 100 tasks and 20 staff, a skill threshold of 0.5 increased mean fitness from 0.699 for GA to 0.819 for the hybrid. On smaller instances of 20 tasks and five staff, the same threshold reduced mean fitness from 0.831 to 0.812. The benefit of candidate filtering therefore depends on the instance and the threshold.

***Keywords:** Multi-Project Management, Workflow Management, Resource Allocation, Resource Optimization, Project Management, Workforce Planning.*

MỤC LỤC

[LỜI MỞ ĐẦU [1](#lời-mở-đầu)](#lời-mở-đầu)

[CHƯƠNG 1 : GIỚI THIỆU [4](#giới-thiệu)](#giới-thiệu)

[1.1 Tổng quan [4](#tổng-quan)](#tổng-quan)

[1.2 Mục tiêu đề tài [5](#mục-tiêu-đề-tài)](#mục-tiêu-đề-tài)

[1.3 Phạm vi đề tài [5](#phạm-vi-đề-tài)](#phạm-vi-đề-tài)

[1.4 Mô tả yêu cầu chức năng [8](#mô-tả-yêu-cầu-chức-năng)](#mô-tả-yêu-cầu-chức-năng)

[*1.4.1* *Các chức năng chung* [12](#các-chức-năng-chung)](#các-chức-năng-chung)

[*1.4.2* *Quản trị viên* [12](#quản-trị-viên)](#quản-trị-viên)

[*1.4.3* *Quản lý dự án* [13](#quản-lý-dự-án)](#quản-lý-dự-án)

[*1.4.4* *Thành viên* [14](#thành-viên)](#thành-viên)

[CHƯƠNG 2 : CƠ SỞ LÝ THUYẾT [16](#cơ-sở-lý-thuyết)](#cơ-sở-lý-thuyết)

[Quản lý luồng công việc đa dự án [16](#quản-lý-luồng-công-việc-đa-dự-án)](#quản-lý-luồng-công-việc-đa-dự-án)

[Mô hình năng lực và mức sử dụng nguồn lực [16](#mô-hình-năng-lực-và-mức-sử-dụng-nguồn-lực)](#mô-hình-năng-lực-và-mức-sử-dụng-nguồn-lực)

[Bài toán phân bổ nhân sự [17](#bài-toán-phân-bổ-nhân-sự)](#bài-toán-phân-bổ-nhân-sự)

[Giải thuật di truyền [18](#giải-thuật-di-truyền)](#giải-thuật-di-truyền)

[Bài toán thỏa mãn ràng buộc [19](#bài-toán-thỏa-mãn-ràng-buộc)](#bài-toán-thỏa-mãn-ràng-buộc)

[Phương pháp lai CSP–GA [21](#phương-pháp-lai-cspga)](#phương-pháp-lai-cspga)

[Thuật toán tham lam làm mốc đối chứng [22](#thuật-toán-tham-lam-làm-mốc-đối-chứng)](#thuật-toán-tham-lam-làm-mốc-đối-chứng)

[Nền tảng công nghệ và nguyên tắc bảo mật [22](#nền-tảng-công-nghệ-và-nguyên-tắc-bảo-mật)](#nền-tảng-công-nghệ-và-nguyên-tắc-bảo-mật)

[CHƯƠNG 3 : PHÂN TÍCH – THIẾT KẾ [23](#phân-tích-thiết-kế)](#phân-tích-thiết-kế)

[Phân tích tác nhân và yêu cầu [23](#phân-tích-tác-nhân-và-yêu-cầu)](#phân-tích-tác-nhân-và-yêu-cầu)

[Các luồng nghiệp vụ chính [23](#các-luồng-nghiệp-vụ-chính)](#các-luồng-nghiệp-vụ-chính)

[Luồng quản lý dự án và công việc [23](#luồng-quản-lý-dự-án-và-công-việc)](#luồng-quản-lý-dự-án-và-công-việc)

[Luồng tối ưu hóa [24](#luồng-tối-ưu-hóa)](#luồng-tối-ưu-hóa)

[Luồng đánh giá năng lực hai chiều [24](#luồng-đánh-giá-năng-lực-hai-chiều)](#luồng-đánh-giá-năng-lực-hai-chiều)

[Luồng job định kỳ [25](#luồng-job-định-kỳ)](#luồng-job-định-kỳ)

[Kiến trúc hệ thống [25](#kiến-trúc-hệ-thống)](#kiến-trúc-hệ-thống)

[Thiết kế dữ liệu [26](#thiết-kế-dữ-liệu)](#thiết-kế-dữ-liệu)

[Thiết kế API và giao tiếp thời gian thực [28](#thiết-kế-api-và-giao-tiếp-thời-gian-thực)](#thiết-kế-api-và-giao-tiếp-thời-gian-thực)

[Thiết kế bảo mật và phân quyền [29](#thiết-kế-bảo-mật-và-phân-quyền)](#thiết-kế-bảo-mật-và-phân-quyền)

[Thiết kế giao diện [30](#thiết-kế-giao-diện)](#thiết-kế-giao-diện)

[Sơ đồ use case và phạm vi chức năng [31](#sơ-đồ-use-case-và-phạm-vi-chức-năng)](#sơ-đồ-use-case-và-phạm-vi-chức-năng)

[Danh mục use case [38](#danh-mục-use-case)](#danh-mục-use-case)

[Đặc tả các luồng nghiệp vụ trọng tâm [42](#đặc-tả-các-luồng-nghiệp-vụ-trọng-tâm)](#đặc-tả-các-luồng-nghiệp-vụ-trọng-tâm)

[UC-TH01 – Đăng nhập và làm mới phiên [43](#uc-th01-đăng-nhập-và-làm-mới-phiên)](#uc-th01-đăng-nhập-và-làm-mới-phiên)

[UC-TH02 – Tạo dự án và quản lý thành viên [46](#uc-th02-tạo-dự-án-và-quản-lý-thành-viên)](#uc-th02-tạo-dự-án-và-quản-lý-thành-viên)

[UC-TH03 – Tạo, cập nhật công việc và cộng tác [49](#uc-th03-tạo-cập-nhật-công-việc-và-cộng-tác)](#uc-th03-tạo-cập-nhật-công-việc-và-cộng-tác)

[UC-TH04 – Quản lý hồ sơ nhân sự và lịch nghỉ [52](#uc-th04-quản-lý-hồ-sơ-nhân-sự-và-lịch-nghỉ)](#uc-th04-quản-lý-hồ-sơ-nhân-sự-và-lịch-nghỉ)

[UC-TH05 – Chạy tối ưu hóa Hybrid CSP–GA [54](#uc-th05-chạy-tối-ưu-hóa-hybrid-cspga)](#uc-th05-chạy-tối-ưu-hóa-hybrid-cspga)

[UC-TH06 – Áp dụng và hoàn tác phương án [57](#uc-th06-áp-dụng-và-hoàn-tác-phương-án)](#uc-th06-áp-dụng-và-hoàn-tác-phương-án)

[UC-TH07 – Quản lý và sinh công việc lặp [60](#uc-th07-quản-lý-và-sinh-công-việc-lặp)](#uc-th07-quản-lý-và-sinh-công-việc-lặp)

[UC-TH08 – Nhận và đánh dấu thông báo [63](#uc-th08-nhận-và-đánh-dấu-thông-báo)](#uc-th08-nhận-và-đánh-dấu-thông-báo)

[UC-TH09 – Nhập công việc từ Excel [66](#uc-th09-nhập-công-việc-từ-excel)](#uc-th09-nhập-công-việc-từ-excel)

[UC-TH10 – Xem dashboard, báo cáo và xuất dữ liệu [69](#uc-th10-xem-dashboard-báo-cáo-và-xuất-dữ-liệu)](#uc-th10-xem-dashboard-báo-cáo-và-xuất-dữ-liệu)

[UC-TH11 – Xem lịch, Gantt và đường găng [72](#uc-th11-xem-lịch-gantt-và-đường-găng)](#uc-th11-xem-lịch-gantt-và-đường-găng)

[UC-TH12 – Đánh giá năng lực hai chiều [74](#uc-th12-đánh-giá-năng-lực-hai-chiều)](#uc-th12-đánh-giá-năng-lực-hai-chiều)

[UC-TH13 – Lưu trữ, nhân bản và tạo dự án từ mẫu [75](#uc-th13-lưu-trữ-nhân-bản-và-tạo-dự-án-từ-mẫu)](#uc-th13-lưu-trữ-nhân-bản-và-tạo-dự-án-từ-mẫu)

[UC-TH14 – Xem báo cáo kết quả theo người [76](#uc-th14-xem-báo-cáo-kết-quả-theo-người)](#uc-th14-xem-báo-cáo-kết-quả-theo-người)

[Sơ đồ lớp và đối chiếu hiện thực [76](#sơ-đồ-lớp-và-đối-chiếu-hiện-thực)](#sơ-đồ-lớp-và-đối-chiếu-hiện-thực)

[CHƯƠNG 4 : HIỆN THỰC – KIỂM THỬ [81](#hiện-thực-kiểm-thử)](#hiện-thực-kiểm-thử)

[Môi trường và cấu trúc hiện thực [81](#môi-trường-và-cấu-trúc-hiện-thực)](#môi-trường-và-cấu-trúc-hiện-thực)

[Hiện thực các mô-đun nghiệp vụ [82](#hiện-thực-các-mô-đun-nghiệp-vụ)](#hiện-thực-các-mô-đun-nghiệp-vụ)

[Xác thực, tài khoản và phiên đăng nhập [82](#xác-thực-tài-khoản-và-phiên-đăng-nhập)](#xác-thực-tài-khoản-và-phiên-đăng-nhập)

[Dự án, công việc và cộng tác [83](#dự-án-công-việc-và-cộng-tác)](#dự-án-công-việc-và-cộng-tác)

[Trường dữ liệu tùy chỉnh và tệp đính kèm [86](#trường-dữ-liệu-tùy-chỉnh-và-tệp-đính-kèm)](#trường-dữ-liệu-tùy-chỉnh-và-tệp-đính-kèm)

[Nhân sự, đánh giá năng lực và phân tích tải [87](#nhân-sự-đánh-giá-năng-lực-và-phân-tích-tải)](#nhân-sự-đánh-giá-năng-lực-và-phân-tích-tải)

[Lịch, Gantt, báo cáo và thông báo [88](#lịch-gantt-báo-cáo-và-thông-báo)](#lịch-gantt-báo-cáo-và-thông-báo)

[Báo cáo kết quả theo người [90](#báo-cáo-kết-quả-theo-người)](#báo-cáo-kết-quả-theo-người)

[Công việc lặp, job định kỳ và cấu hình công ty [91](#công-việc-lặp-job-định-kỳ-và-cấu-hình-công-ty)](#công-việc-lặp-job-định-kỳ-và-cấu-hình-công-ty)

[Hiện thực bộ máy tối ưu hóa [92](#hiện-thực-bộ-máy-tối-ưu-hóa)](#hiện-thực-bộ-máy-tối-ưu-hóa)

[Genetic Algorithm [92](#genetic-algorithm)](#genetic-algorithm)

[CSP Solver [93](#csp-solver)](#csp-solver)

[Hybrid và vòng đời kết quả [93](#hybrid-và-vòng-đời-kết-quả)](#hybrid-và-vòng-đời-kết-quả)

[Chiến lược kiểm thử [95](#chiến-lược-kiểm-thử)](#chiến-lược-kiểm-thử)

[Chiến lược và môi trường kiểm thử [96](#chiến-lược-và-môi-trường-kiểm-thử)](#chiến-lược-và-môi-trường-kiểm-thử)

[Kiểm thử đơn vị (Unit Testing) [97](#kiểm-thử-đơn-vị-unit-testing)](#kiểm-thử-đơn-vị-unit-testing)

[Kiểm thử tích hợp và luồng dữ liệu (Integration Testing) [98](#kiểm-thử-tích-hợp-và-luồng-dữ-liệu-integration-testing)](#kiểm-thử-tích-hợp-và-luồng-dữ-liệu-integration-testing)

[Kiểm thử chức năng chính (Functional Test) và Kiểm thử quy trình (Process Test) [99](#kiểm-thử-chức-năng-chính-functional-test-và-kiểm-thử-quy-trình-process-test)](#kiểm-thử-chức-năng-chính-functional-test-và-kiểm-thử-quy-trình-process-test)

[Kết quả kiểm thử hệ thống [100](#kết-quả-kiểm-thử-hệ-thống)](#kết-quả-kiểm-thử-hệ-thống)

[Kết quả kiểm thử bộ giải ràng buộc CSP và chấm điểm kỹ năng (Backend Node.js) [100](#kết-quả-kiểm-thử-bộ-giải-ràng-buộc-csp-và-chấm-điểm-kỹ-năng-backend-node.js)](#kết-quả-kiểm-thử-bộ-giải-ràng-buộc-csp-và-chấm-điểm-kỹ-năng-backend-node.js)

[Kết quả kiểm thử thuật toán lai Hybrid CSP–GA và xem trước phương án [102](#kết-quả-kiểm-thử-thuật-toán-lai-hybrid-cspga-và-xem-trước-phương-án)](#kết-quả-kiểm-thử-thuật-toán-lai-hybrid-cspga-và-xem-trước-phương-án)

[Kết quả kiểm thử thuật toán Đường găng CPM và Biểu đồ Gantt [103](#kết-quả-kiểm-thử-thuật-toán-đường-găng-cpm-và-biểu-đồ-gantt)](#kết-quả-kiểm-thử-thuật-toán-đường-găng-cpm-và-biểu-đồ-gantt)

[Kết quả kiểm thử Xác thực và xác thực hai lớp (2FA) và Phân lập đa công ty [104](#kết-quả-kiểm-thử-xác-thực-và-xác-thực-hai-lớp-2fa-và-phân-lập-đa-công-ty)](#kết-quả-kiểm-thử-xác-thực-và-xác-thực-hai-lớp-2fa-và-phân-lập-đa-công-ty)

[Kết quả kiểm thử Phân quyền dự án, Luồng công việc và Cộng tác [105](#kết-quả-kiểm-thử-phân-quyền-dự-án-luồng-công-việc-và-cộng-tác)](#kết-quả-kiểm-thử-phân-quyền-dự-án-luồng-công-việc-và-cộng-tác)

[Kết quả kiểm thử Đánh giá năng lực nhân sự, Tính tải theo kỳ và Báo cáo hiệu suất [106](#kết-quả-kiểm-thử-đánh-giá-năng-lực-nhân-sự-tính-tải-theo-kỳ-và-báo-cáo-hiệu-suất)](#kết-quả-kiểm-thử-đánh-giá-năng-lực-nhân-sự-tính-tải-theo-kỳ-và-báo-cáo-hiệu-suất)

[Tổng hợp các lỗi nghiệp vụ phát hiện qua kiểm thử và rà soát chéo [107](#tổng-hợp-các-lỗi-nghiệp-vụ-phát-hiện-qua-kiểm-thử-và-rà-soát-chéo)](#tổng-hợp-các-lỗi-nghiệp-vụ-phát-hiện-qua-kiểm-thử-và-rà-soát-chéo)

[Thực nghiệm thuật toán [108](#thực-nghiệm-thuật-toán)](#thực-nghiệm-thuật-toán)

[Ảnh hưởng của ngưỡng lọc kỹ năng [110](#ảnh-hưởng-của-ngưỡng-lọc-kỹ-năng)](#ảnh-hưởng-của-ngưỡng-lọc-kỹ-năng)

[So sánh với quy tắc phân công thủ công (Greedy) [110](#so-sánh-với-quy-tắc-phân-công-thủ-công-greedy)](#so-sánh-với-quy-tắc-phân-công-thủ-công-greedy)

[Đánh giá kết quả và rủi ro kỹ thuật [112](#đánh-giá-kết-quả-và-rủi-ro-kỹ-thuật)](#đánh-giá-kết-quả-và-rủi-ro-kỹ-thuật)

[CHƯƠNG 5 : KẾT LUẬN [112](#kết-luận)](#kết-luận)

[Kết quả đạt được [112](#kết-quả-đạt-được)](#kết-quả-đạt-được)

[Hạn chế của đồ án [113](#hạn-chế-của-đồ-án)](#hạn-chế-của-đồ-án)

[Hướng phát triển [115](#hướng-phát-triển)](#hướng-phát-triển)

[TÀI LIỆU THAM KHẢO [115](#tài-liệu-tham-khảo)](#tài-liệu-tham-khảo)

[PHỤ LỤC [117](#phụ-lục)](#phụ-lục)

[A. Hướng dẫn cài đặt và chạy hệ thống [117](#a.-hướng-dẫn-cài-đặt-và-chạy-hệ-thống)](#a.-hướng-dẫn-cài-đặt-và-chạy-hệ-thống)

[B. Danh mục biến môi trường chính [117](#b.-danh-mục-biến-môi-trường-chính)](#b.-danh-mục-biến-môi-trường-chính)

[C. Danh mục kiểm thử cần chạy trước nghiệm thu [119](#c.-danh-mục-kiểm-thử-cần-chạy-trước-nghiệm-thu)](#c.-danh-mục-kiểm-thử-cần-chạy-trước-nghiệm-thu)

[D. Ghi chú cập nhật mục lục trong Microsoft Word [119](#d.-ghi-chú-cập-nhật-mục-lục-trong-microsoft-word)](#d.-ghi-chú-cập-nhật-mục-lục-trong-microsoft-word)

[E. Kết quả kiểm tra tương đồng bằng Turnitin [120](#e.-kết-quả-kiểm-tra-tương-đồng-bằng-turnitin)](#e.-kết-quả-kiểm-tra-tương-đồng-bằng-turnitin)

DANH MỤC CÁC HÌNH ẢNH

Hình 2-1 Luồng tối ưu hóa phân bổ nhân sự

Hình 3-1 Kiến trúc tổng thể hệ thống

Hình 3-2 Mô hình dữ liệu khái quát

Hình 3-3 Sơ đồ use case tổng hợp của ResourceAllocation

Hình 3-4 Sơ đồ use case phân hệ Tổng quan hệ thống

Hình 3-5 Sơ đồ use case phân hệ Xác thực, tài khoản và phân quyền

Hình 3-6 Sơ đồ use case phân hệ Dự án, nhóm và công việc

Hình 3-7 Sơ đồ use case phân hệ Nhân sự, phòng ban và lịch nghỉ

Hình 3-8 Sơ đồ use case phân hệ Tối ưu hóa và benchmark

Hình 3-9 Sơ đồ use case phân hệ Lịch, báo cáo, thông báo và cấu hình

Hình 3-10 Sơ đồ activity ACT01 – Đăng nhập và làm mới phiên

Hình 3-11 Sơ đồ sequence SEQ01 – Đăng nhập và refresh token

Hình 3-12 Sơ đồ activity ACT02 – Vòng đời dự án

Hình 3-13 Sơ đồ sequence SEQ06 – Quản lý dự án và thành viên

Hình 3-14 Sơ đồ activity ACT03 – Vòng đời công việc và cộng tác

Hình 3-15 Sơ đồ sequence SEQ02 – Tạo và cập nhật công việc

Hình 3-16 Sơ đồ activity ACT04 – Quản lý nhân sự và lịch nghỉ

Hình 3-17 Sơ đồ activity ACT05 – Chạy tối ưu hóa

Hình 3-18 Sơ đồ sequence SEQ04 – Chạy Hybrid CSP–GA

Hình 3-19 Sơ đồ activity ACT06 – Áp dụng và hoàn tác phương án

*Ghi chú Hình 3-19: hình là luồng rút gọn, chưa thể hiện đầy đủ các bước xem trước phương án (từng dòng thay đổi, tải trước/sau, previewToken) và các điều kiện trả 409. Khi khác nhau, lấy đặc tả UC-TH06 (Bảng 3-10) và mã nguồn làm chuẩn.*

Hình 3-20 Sơ đồ sequence SEQ05 – Áp dụng và hoàn tác tối ưu

Hình 3-21 Sơ đồ activity ACT07 – Công việc lặp

Hình 3-22 Sơ đồ sequence SEQ08 – Sinh công việc lặp

Hình 3-23 Sơ đồ activity ACT08 – Thông báo thời gian thực

Hình 3-24 Sơ đồ sequence SEQ03 – Thông báo thời gian thực

Hình 3-25 Sơ đồ activity ACT09 – Nhập công việc từ Excel

Hình 3-26 Sơ đồ sequence SEQ07 – Import Excel công việc

*Ghi chú Hình 3-26: hình chưa thể hiện bước xem trước (POST /api/tasks/excel/preview) và việc báo lỗi theo từng dòng; nhóm công việc được tạo hoặc lấy theo tên nhóm trong tệp Excel. Khi khác nhau, lấy đặc tả UC-TH09 và mã nguồn làm chuẩn.*

Hình 3-27 Sơ đồ activity ACT10 – Báo cáo và xuất dữ liệu

Hình 3-28 Sơ đồ sequence SEQ09 – Tải dashboard và báo cáo

Hình 3-29 Sơ đồ sequence SEQ10 – Lịch và Gantt

Hình 3-30 Sơ đồ class CLS01 – Mô hình miền và dữ liệu

Hình 3-31 Sơ đồ class CLS02 – Kiến trúc lớp backend

Hình 3-32 Sơ đồ class CLS03 – Kiến trúc lớp frontend

Hình 4-1 Giao diện Đăng nhập hệ thống trên môi trường triển khai

Hình 4-2 Giao diện Quản lý xác thực hai lớp (2FA TOTP) và Phiên đăng nhập đang hoạt động

Hình 4-3 Giao diện Tổng quan hệ thống (Dashboard điều hành thời gian thực)

Hình 4-4 Giao diện Quản lý danh sách dự án và thống kê phân bố trạng thái

Hình 4-5 Giao diện Chi tiết dự án, chỉ số tiến độ SPI và các tab quản trị dự án

Hình 4-6 Giao diện Quản lý công việc theo bảng kéo thả Kanban

Hình 4-7 Giao diện Chi tiết công việc với các tab Thông tin, Checklist, Bình luận, Tệp đính kèm và Công việc con

Hình 4-8 Giao diện Quản lý nhân sự và tab Năng suất & Cân bằng tải theo kỳ

Hình 4-9 Giao diện Lịch công việc trực quan theo chế độ Tháng / Tuần / Ngày

Hình 4-10 Giao diện Sơ đồ Gantt, mũi tên phụ thuộc và phân tích Đường găng (CPM)

Hình 4-11 Giao diện Báo cáo & Thống kê mức sử dụng nguồn lực (Resource Histogram & Burnout Risk)

Hình 4-12 Giao diện Báo cáo kết quả công việc theo người (đúng hạn, trễ hạn, quá hạn và số lần gia hạn)

Hình 4-13 Giao diện Nhật ký hoạt động và truy vết kiểm toán hệ thống (Activity Logs & Audit Trail)

Hình 4-14 Giao diện Tối ưu hóa phân bổ nguồn lực, cấu hình trọng số Fitness và Xem trước thay đổi phân công

Hình 4-15 Giao diện Benchmark Studio – thực nghiệm đối chứng đa thuật toán

Hình PL-1 Kết quả kiểm tra tương đồng của bản PDF nộp ngày 01/12/2026

DANH MỤC CÁC BẢNG BIỂU

Bảng 1-1 Bảng tương quan người dùng và chức năng

Bảng 2-1 Các thành phần của hàm thích nghi

Bảng 2-2 Các ràng buộc cứng của CSP

Bảng 2-3 Các ràng buộc mềm của CSP

Bảng 3-1 Tác nhân và ranh giới quyền

Bảng 3-2 Danh mục các collection

Bảng 3-3 Thiết kế giao tiếp của hệ thống

Bảng 3-4 Danh mục 72 use case và tác nhân liên quan

*Ghi chú Bảng 3-4: cột Tác nhân chính nêu tác nhân đại diện của từng use case. Theo mã nguồn, Quản lý dự án cũng thực hiện UC-02.11 (tạo khách), UC-03.02 (tạo, sửa dự án; phạm vi dự án mình quản lý), UC-05.08 (chạy benchmark; phạm vi dự án mình quản lý) và UC-06.11 (quản lý công việc lặp trong dự án mình quản lý). Các hình use case 3-5, 3-6, 3-8 và 3-9 được vẽ từ bộ UML nên có thể chỉ nêu Quản trị viên cho các use case này; khi khác nhau, lấy bảng này và mã nguồn làm chuẩn.*

Bảng 3-5 Đặc tả UC-TH01 – Đăng nhập và làm mới phiên

Bảng 3-6 Đặc tả UC-TH02 – Tạo dự án và quản lý thành viên

Bảng 3-7 Đặc tả UC-TH03 – Tạo, cập nhật công việc và cộng tác

Bảng 3-8 Đặc tả UC-TH04 – Quản lý hồ sơ nhân sự và lịch nghỉ

Bảng 3-9 Đặc tả UC-TH05 – Chạy tối ưu hóa Hybrid CSP–GA

Bảng 3-10 Đặc tả UC-TH06 – Áp dụng và hoàn tác phương án

Bảng 3-11 Đặc tả UC-TH07 – Quản lý và sinh công việc lặp

Bảng 3-12 Đặc tả UC-TH08 – Nhận và đánh dấu thông báo

Bảng 3-13 Đặc tả UC-TH09 – Nhập công việc từ Excel

Bảng 3-14 Đặc tả UC-TH10 – Xem dashboard, báo cáo và xuất dữ liệu

Bảng 3-15 Đặc tả UC-TH11 – Xem lịch, Gantt và đường găng

Bảng 3-16 Đặc tả UC-TH12 – Đánh giá năng lực hai chiều

Bảng 3-17 Đặc tả UC-TH13 – Lưu trữ, nhân bản và tạo dự án từ mẫu

Bảng 3-18 Đặc tả UC-TH14 – Xem báo cáo kết quả theo người

Bảng 3-19 Phạm vi ba sơ đồ lớp của hệ thống

Bảng 4-1 Môi trường công nghệ

Bảng 4-2 Kết quả kiểm chứng

Bảng 4-3 Kiểm thử tích hợp hệ thống (Integration Testing)

Bảng 4-4 Kết quả kiểm thử bộ giải CSP và chấm điểm kỹ năng

Bảng 4-5 Kết quả kiểm thử thuật toán Hybrid CSP–GA và xem trước phương án

Bảng 4-6 Kết quả kiểm thử thuật toán Đường găng CPM và Biểu đồ Gantt

Bảng 4-7 Kết quả kiểm thử Xác thực và xác thực hai lớp (2FA) và Phân lập đa công ty

Bảng 4-8 Kết quả kiểm thử Phân quyền dự án, Luồng công việc và Cộng tác

Bảng 4-9 Kết quả kiểm thử Đánh giá năng lực, Tính tải theo kỳ và Báo cáo hiệu suất

Bảng 4-10 Một số lỗi tiêu biểu phát hiện nhờ kiểm thử và đã sửa

Bảng 4-11 So sánh GA và Hybrid

Bảng 4-12 Tác dụng của ràng buộc mềm S1/S3 trong CSP (trước → sau)

Bảng 4-13 So sánh Greedy, CSP, GA và Hybrid trên cùng bộ dữ liệu (trung bình 30 bộ mỗi cỡ)

Bảng 4-14 Đánh giá hệ thống

Bảng PL-1 Các biến môi trường chính

Bảng PL-2 Danh sách kiểm tra trước nghiệm thu

**LỜI CẢM ƠN**

Trong quá trình thực hiện khóa luận tốt nghiệp với đề tài “Xây dựng phần mềm quản lý luồng công việc đa dự án và tự động tối ưu hóa phân bổ nhân sự (Resource Allocation Optimization)”, nhóm nghiên cứu đã nhận được sự chỉ dẫn tận tình và những nguồn động viên vô cùng quý giá.

Trước hết, chúng em xin bày tỏ lòng biết ơn chân thành đến quý thầy cô Khoa Công nghệ Thông tin – Trường Đại học Công nghiệp TP.HCM đã truyền đạt kiến thức nền tảng vững chắc cho chúng em trong suốt bốn năm học vừa qua.

Đặc biệt, chúng em xin gửi lời tri ân sâu sắc nhất đến thầy Bùi Đình Tiền. Thầy đã dành nhiều tâm huyết hướng dẫn, định hướng chuyên môn và đóng góp những ý kiến quý báu, giúp nhóm từng bước hoàn thiện đề tài cũng như vượt qua những khó khăn trong quá trình thực hiện.

Sau cùng, chúng em xin cảm ơn gia đình cùng toàn thể các thành viên trong nhóm đã luôn đồng hành, động viên và sẻ chia khó khăn trong suốt chặng đường thực hiện khóa luận.

Dù đã cố gắng hết mình, quyển báo cáo chắc chắn không tránh khỏi những thiếu sót do hạn chế về kinh nghiệm. Nhóm rất mong nhận được những ý kiến đóng góp quý báu từ quý thầy cô để đề tài được hoàn thiện hơn.

Chúng em xin chân thành cảm ơn!

TP. Hồ Chí Minh, ngày 08 tháng 08 năm 2026

**Nhóm thực hiện đề tài**

Trần Xuân Trường

Lê Minh Tiến


# LỜI MỞ ĐẦU

**1. Tổng quan tình hình nghiên cứu thuộc lĩnh vực của đề tài**

Quản lý đồng thời nhiều dự án phần mềm trên cùng một đội ngũ nhân sự là tình huống phổ biến ở các công ty phần mềm hiện nay. Khi số dự án chạy song song tăng lên, việc quyết định giao công việc nào cho ai không còn là bài toán riêng của từng dự án mà trở thành bài toán phân bổ một nguồn lực dùng chung: cùng một nhân sự có thể được nhiều quản lý dự án cùng nhắm tới, trong khi năng lực làm việc của người đó là hữu hạn. Theo hướng dẫn của Viện Quản lý Dự án trong tài liệu PMBOK Guide \[7\], quản lý nguồn lực là một trong những lĩnh vực kiến thức cốt lõi của quản lý dự án, và mức độ sử dụng nguồn lực là một trong các chỉ số phản ánh sức khỏe của dự án.

Trên thế giới, nhóm công cụ được dùng nhiều nhất cho công việc này là các nền tảng quản lý dự án thương mại. Jira Software Cloud của hãng Atlassian \[8\] mạnh về theo dõi công việc với quy trình tùy biến, bảng Kanban, Scrum, tìm kiếm bằng ngôn ngữ JQL và một hệ sinh thái tích hợp rất rộng; tuy nhiên ở khả năng lập kế hoạch năng lực, bản gốc của Jira chỉ hỗ trợ ở mức đội và mức sprint, không mô hình hóa kỹ năng của từng cá nhân, không quản lý lịch nghỉ và không tự sinh ra phương án phân công. Muốn có những năng lực này thì phải mua thêm ứng dụng của bên thứ ba trên Marketplace. Microsoft Project \[9\] ngược lại rất mạnh về lập lịch, tính đường găng và cân bằng nguồn lực (resource leveling), nhưng cơ chế cân bằng của nó hoạt động bằng cách giãn lịch theo luật ưu tiên chứ không tối ưu hóa đồng thời nhiều mục tiêu theo kỹ năng của từng người. Các nền tảng nhẹ hơn như Asana \[10\] dễ tiếp cận và triển khai nhanh, nhưng thao tác gán người cho công việc vẫn hoàn toàn thủ công.

Điểm chung của các công cụ trên là chúng ghi nhận rất tốt câu hỏi "ai đang làm gì", nhưng để trống câu hỏi "nên giao việc này cho ai". Người quản lý vẫn phải tự nhớ ai giỏi kỹ năng nào, ai đang gánh bao nhiêu giờ trên các dự án khác và ai sắp nghỉ phép, rồi ra quyết định bằng kinh nghiệm. Khi số dự án và số nhân sự tăng lên, cách làm này vừa tốn thời gian vừa dễ dẫn tới phân bổ lệch: một số người quá tải trong khi một số người khác chưa dùng hết năng lực.

Ở hướng nghiên cứu, bài toán này thuộc lớp bài toán lập lịch dự án có ràng buộc tài nguyên (Resource-Constrained Project Scheduling Problem – RCPSP). Blazewicz và cộng sự \[1\] đã phân loại và chứng minh lớp bài toán này thuộc loại NP-hard, tức là không có thuật toán nào giải tối ưu tuyệt đối trong thời gian đa thức khi quy mô lớn. Kolisch và Hartmann \[2\] khảo sát và so sánh có hệ thống các heuristic và metaheuristic giải RCPSP, cho thấy các phương pháp gần đúng là hướng đi thực tế cho bài toán quy mô lớn. Ở dạng rút gọn, khi bỏ qua ràng buộc thời gian và thứ tự công việc, bài toán trở thành bài toán gán việc (Assignment Problem) mà Kuhn \[3\] đã đưa ra lời giải trong thời gian đa thức bằng thuật toán Hungarian. Với bài toán nhiều mục tiêu, giải thuật di truyền do Holland \[4\] đề xuất và được Deb \[5\] mở rộng cho tối ưu hóa đa mục tiêu là một trong những hướng được dùng phổ biến nhất. Hướng còn lại là mô hình hóa thành bài toán thỏa mãn ràng buộc (Constraint Satisfaction Problem), với các kỹ thuật lan truyền ràng buộc AC-3 và các heuristic chọn biến MRV, chọn giá trị LCV được trình bày hệ thống trong Russell và Norvig \[6\]. Các thư viện tối ưu hóa mã nguồn mở như Google OR-Tools \[16\] hiện cũng cung cấp sẵn solver cho lớp bài toán này.

Từ khảo sát trên có thể thấy khoảng trống nằm ở hai phía. Các công cụ thương mại quản lý công việc tốt nhưng không tự đề xuất được phương án phân công dựa trên kỹ năng, năng lực còn trống và lịch nghỉ của từng nhân sự. Ngược lại, các nghiên cứu học thuật giải bài toán tối ưu rất sâu nhưng thường dừng ở mức mô hình và thực nghiệm trên bộ dữ liệu chuẩn, chưa gắn vào một hệ thống quản lý công việc dùng được hằng ngày. Đề tài này nhắm đúng khoảng trống đó: xây dựng một hệ thống quản lý luồng công việc đa dự án hoàn chỉnh, đồng thời tích hợp vào đó một module tối ưu hóa phân bổ nhân sự tự động. Module này nhận đầu vào là kỹ năng và mức thành thạo của từng nhân sự, năng lực làm việc theo tuần, lịch nghỉ, khối lượng công việc đang gánh và yêu cầu kỹ năng của từng công việc, rồi đề xuất phương án phân công cân bằng khối lượng, khớp kỹ năng và không để ai quá tải. Kết quả đề xuất được người quản lý xem, so sánh và duyệt trước khi áp dụng, nghĩa là hệ thống hỗ trợ ra quyết định chứ không thay thế người quản lý.

**2. Ý nghĩa khoa học và thực tiễn của đề tài**

Về mặt khoa học, đề tài mô hình hóa bài toán phân bổ nhân sự trong môi trường đa dự án thành một bài toán tối ưu đa mục tiêu có ràng buộc, đồng thời hiện thực và so sánh thực nghiệm ba phương pháp giải trên cùng một bộ dữ liệu và cùng một thang chấm điểm: giải thuật di truyền, giải thuật thỏa mãn ràng buộc, và phương án lai trong đó pha thỏa mãn ràng buộc thu hẹp miền giá trị trước khi pha di truyền tối ưu trên miền đã thu hẹp. Việc đo đạc trên cùng một thang cho phép trả lời một câu hỏi cụ thể: thu hẹp miền giá trị bằng ràng buộc cứng ảnh hưởng thế nào tới tốc độ hội tụ và chất lượng lời giải của giải thuật di truyền.

Về mặt thực tiễn, hệ thống giúp người quản lý dự án rút ngắn thời gian lập kế hoạch phân công từ thao tác thủ công xuống một lần chạy đề xuất, nhìn thấy trước tuần nào ai sẽ quá tải thay vì phát hiện khi đã trễ tiến độ, và có căn cứ định lượng khi giải thích quyết định phân công. Người hưởng lợi trực tiếp là quản lý dự án và trưởng nhóm; nhân viên hưởng lợi gián tiếp nhờ khối lượng công việc được phân bổ cân bằng hơn và được giao đúng việc phù hợp với kỹ năng của mình. Ngoài ra, các báo cáo về mức sử dụng nguồn lực và chỉ số rủi ro quá tải cũng là dữ liệu đầu vào cho ban lãnh đạo khi cân nhắc nhận thêm dự án hoặc tuyển thêm nhân sự.

# CHƯƠNG 1 : GIỚI THIỆU

## 1.1 Tổng quan

Khi một công ty phần mềm chạy nhiều dự án song song trên cùng một đội ngũ, thông tin về công việc và nhân sự thường bị phân mảnh. Kế hoạch của mỗi dự án nằm trong một tệp bảng tính riêng, việc trao đổi và giao việc diễn ra trên các nhóm chat, còn thông tin về kỹ năng và lịch nghỉ của nhân sự thì nằm trong trí nhớ của người quản lý. Hệ quả là không ai nhìn thấy được tổng khối lượng công việc mà một người đang gánh trên tất cả các dự án. Người quản lý dự án A giao thêm việc cho một nhân sự mà không biết người đó đã kín lịch ở dự án B, dẫn tới trùng lịch, quá tải và trễ tiến độ. Ở chiều ngược lại, có những nhân sự chưa dùng hết năng lực nhưng không được nhắc tới đơn giản vì họ không nằm trong nhóm quen thuộc của người quản lý.

Việc phân công chủ yếu dựa vào kinh nghiệm cá nhân cũng tạo ra ba vấn đề khác. Thứ nhất, chất lượng phân công phụ thuộc vào việc người quản lý nhớ chính xác đến đâu về kỹ năng của từng người; khi đội ngũ đông lên thì trí nhớ không còn đáng tin cậy. Thứ hai, quyết định phân công khó giải thích và khó kiểm chứng vì không có tiêu chí định lượng. Thứ ba, mỗi lần kế hoạch thay đổi — thêm công việc, có người nghỉ phép, dự án đổi độ ưu tiên — thì toàn bộ việc cân nhắc phải làm lại từ đầu bằng tay. Phần khảo sát các công cụ hiện có và khoảng trống nghiên cứu đã được trình bày ở Lời mở đầu; ở đây chỉ nêu những khó khăn cụ thể mà đề tài nhắm tới.

Hệ thống được xây dựng trong đề tài này giải quyết hai vấn đề chính. Một là tập trung toàn bộ dữ liệu dự án, công việc, nhân sự, kỹ năng, năng lực và lịch nghỉ về một nơi, kèm các công cụ trực quan hóa để người quản lý nhìn thấy khối lượng công việc của từng người trên tất cả dự án và phát hiện sớm tình trạng quá tải. Hai là tự động đề xuất phương án phân bổ nhân sự bằng thuật toán tối ưu hóa, dựa trên kỹ năng yêu cầu của công việc, mức thành thạo và năng lực còn trống của nhân sự, lịch nghỉ và quan hệ phụ thuộc giữa các công việc. Phương án đề xuất được trình bày kèm các chỉ số đánh giá để người quản lý so sánh, chỉnh sửa và quyết định có áp dụng hay không.

## 1.2 Mục tiêu đề tài

Đề tài đặt ra các mục tiêu cụ thể sau:

> – Xây dựng hệ thống quản lý dự án và công việc cho môi trường nhiều dự án chạy song song, có phân quyền theo ba vai trò: quản trị viên, quản lý dự án và thành viên.
>
> – Xây dựng chức năng quản lý nhân sự gồm ma trận kỹ năng theo mức thành thạo, năng lực làm việc theo tuần và lịch nghỉ của từng người.
>
> – Xây dựng chức năng theo dõi và trực quan hóa khối lượng công việc: biểu đồ phân bổ theo nhân sự, cảnh báo quá tải, chỉ số rủi ro quá tải và biểu đồ xu hướng khối lượng theo thời gian.
>
> – Xây dựng module tối ưu hóa tự động đề xuất phương án phân bổ nhân sự, hiện thực bằng ba phương pháp: giải thuật di truyền, giải thuật thỏa mãn ràng buộc và phương án lai kết hợp hai phương pháp trên.
>
> – Xây dựng chức năng lưu lịch sử, so sánh nhiều phương án tối ưu hóa và áp dụng phương án đã chọn vào hệ thống.
>
> – Xây dựng biểu đồ Gantt cho nhiều dự án, có hiển thị quan hệ phụ thuộc và đường găng.
>
> – Thực nghiệm và đánh giá: so sánh kết quả phân bổ tự động với quy tắc phân công thủ công (mô phỏng bằng thuật toán Greedy), và so sánh ba phương pháp giải với nhau theo chất lượng lời giải lẫn thời gian chạy.

## 1.3 Phạm vi đề tài

Đối tượng người dùng của hệ thống là nhân sự trong các công ty phần mềm vừa và nhỏ có nhiều dự án chạy song song, chia thành ba nhóm:

> – Quản trị viên: người phụ trách vận hành hệ thống, quản lý tài khoản, phòng ban và dữ liệu nhân sự toàn công ty.
>
> – Quản lý dự án: người lập kế hoạch, tạo công việc, chạy chức năng đề xuất phân bổ và duyệt phương án phân công.
>
> – Thành viên: nhân viên thực hiện công việc, cập nhật tiến độ phần việc được giao và theo dõi khối lượng công việc của bản thân.

Về công cụ và công nghệ sử dụng để phát triển:

> – React 18 kết hợp Vite 5 và Ant Design 6 để xây dựng giao diện web theo mô hình SPA; các trang được tách theo route nhằm giảm tải ban đầu \[11\].
>
> – Node.js với framework Express 4 — dùng để xây dựng máy chủ và bộ API dạng REST cho toàn hệ thống \[13\].
>
> – MongoDB (phiên bản 6 trong docker-compose, 7.0 trong môi trường thử nghiệm) với thư viện Mongoose 8 — dùng để lưu trữ dữ liệu và định nghĩa lược đồ dữ liệu \[12\].
>
> – Socket.IO 4 — dùng để đẩy thông báo thời gian thực tới người dùng khi có thay đổi liên quan tới họ.
>
> – JSON Web Token kết hợp bcryptjs — dùng để xác thực người dùng và bảo vệ mật khẩu; otplib và qrcode — dùng cho xác thực hai lớp bằng mã dùng một lần theo thời gian (TOTP); Nodemailer — dùng để gửi email thông báo.
>
> – Git và GitHub — dùng để quản lý mã nguồn và theo dõi lịch sử thay đổi.
>
> – React Native kết hợp Expo — dùng để xây dựng ứng dụng di động, là client thứ hai dùng chung API với phiên bản web; ứng dụng di động phủ các nghiệp vụ chính và chưa đầy đủ bằng phiên bản web (xem phần Hạn chế của đồ án).
>
> – node:test, Vitest cùng Testing Library, jest-expo và Playwright — dùng cho bốn lớp kiểm thử (máy chủ, web, di động, toàn trình); Visual Paradigm — dùng để vẽ sơ đồ UML.

Về thuật toán, hệ thống hiện thực ba phương pháp giải cho bài toán phân bổ nhân sự:

> – Giải thuật di truyền (Genetic Algorithm) với hàm thích nghi đa mục tiêu, dùng chọn lọc theo giải đấu, lai ghép đồng nhất, đột biến gán lại ngẫu nhiên và cơ chế giữ lại cá thể ưu tú.
>
> – Giải thuật thỏa mãn ràng buộc (Constraint Satisfaction Problem) giải bằng quay lui kết hợp lan truyền ràng buộc AC-3, heuristic chọn biến MRV và thứ tự thử ứng viên theo ba ràng buộc mềm: khớp kỹ năng, cân bằng tải và hạn chế chuyển ngữ cảnh giữa các dự án.
>
> – Phương án lai (Hybrid): dùng pha thỏa mãn ràng buộc để thu hẹp miền giá trị của từng công việc, sau đó để giải thuật di truyền tối ưu trên miền đã thu hẹp.
>
> – Ngoài ba phương pháp trên, Greedy được hiện thực làm mốc đối chứng trong Benchmark Studio, mô phỏng quy tắc phân công thủ công “người hợp kỹ năng nhất, đang rảnh nhất”: xét công việc có số giờ ước tính lớn trước, chấm ứng viên theo độ khớp kỹ năng và phần năng lực còn trống.

Quy mô dữ liệu dùng để đánh giá thuật toán trong đề tài gồm hai cỡ dữ liệu sinh là 20 công việc – 5 nhân sự và 100 công việc – 20 nhân sự, cùng một kịch bản 20 công việc – 12 nhân sự có kỹ năng chuyên biệt.

Những nội dung không nằm trong phạm vi đề tài:

> – Không tính lương, không tích hợp hệ thống chấm công và không quản lý hợp đồng lao động.
>
> – Không hiện thực quy trình làm việc tùy biến theo từng dự án; hệ thống dùng một bộ trạng thái công việc cố định.
>
> – Hệ thống đã hỗ trợ bình luận, checklist, người theo dõi, công việc con và đính kèm tệp (tối đa 10 MB mỗi tệp, 20 tệp mỗi công việc, lưu trên đĩa máy chủ); chưa triển khai kho lưu trữ đám mây cho tệp dung lượng lớn và nhắc tên (@mention).
>
> – Không tích hợp với các hệ thống quản lý công việc sẵn có của bên thứ ba.

## 1.4 Mô tả yêu cầu chức năng

Hệ thống Quản lý luồng công việc đa dự án và tối ưu hóa phân bổ nhân sự là một ứng dụng web, gồm phần giao diện chạy trên trình duyệt và phần máy chủ cung cấp API. Hệ thống cho phép một tổ chức quản lý đồng thời nhiều dự án, mỗi dự án gồm nhiều công việc có thời gian bắt đầu, thời gian kết thúc, giờ công ước tính, độ ưu tiên, quan hệ phụ thuộc và danh sách kỹ năng yêu cầu. Song song với đó, hệ thống quản lý hồ sơ nhân sự gồm phòng ban, ma trận kỹ năng theo bốn mức thành thạo, năng lực làm việc tối đa theo tuần, hệ số toàn thời gian và các kỳ nghỉ đã đăng ký.

Hệ thống có ba nhóm người dùng. Quản trị viên chịu trách nhiệm vận hành: quản lý tài khoản, phòng ban, dữ liệu nhân sự toàn công ty và nhật ký hoạt động. Quản lý dự án là người dùng chính của các nghiệp vụ lập kế hoạch: tạo dự án, tạo công việc, quản lý thành viên, chạy chức năng đề xuất phân bổ và duyệt phương án. Thành viên là nhân sự thực hiện công việc, chỉ được cập nhật tiến độ những công việc giao cho chính mình và theo dõi khối lượng công việc của bản thân.

Các nhóm tính năng chính gồm:

> – Đăng ký công ty mới, xác thực (kèm xác thực hai lớp TOTP) và phân quyền theo vai trò, quyền ứng dụng, quyền phân hệ và quyền theo dự án;
>
> – Quản lý dự án, thành viên và nhóm công việc, kèm vòng đời dự án (lưu trữ chỉ đọc, nhân bản, tạo từ mẫu, chuyển đổi giữa dự án và phòng ban vận hành), bàn giao dự án hàng loạt và trường dữ liệu tùy chỉnh;
>
> – Quản lý công việc bằng bảng, Kanban, lịch, Gantt, phụ thuộc, công việc con, bình luận, checklist, người theo dõi và tệp đính kèm;
>
> – Quản lý nhân sự với ma trận kỹ năng, đánh giá năng lực hai chiều, năng lực tuần và lịch nghỉ;
>
> – Công việc lặp và job định kỳ;
>
> – Module tối ưu hóa GA/CSP/Hybrid có benchmark, lịch sử, so sánh, xem trước tác động, áp dụng và hoàn tác;
>
> – Báo cáo tải theo kỳ, báo cáo kết quả theo người, xuất CSV, thông báo thời gian thực và qua email theo tùy chọn của từng người, nhật ký hoạt động và cấu hình công ty.

Ứng dụng di động (Expo) là client thứ hai dùng chung API, phủ các nghiệp vụ chính: tổng quan, dự án, công việc (danh sách và Kanban) kèm checklist, bình luận, tệp và trường tùy chỉnh, lịch, Gantt chỉ xem, tối ưu hóa, benchmark, báo cáo và thông báo.

Bảng dưới đây mô tả tương quan giữa các nhóm người dùng và các chức năng chính của hệ thống. Trong bảng, quyền quản trị ứng dụng là quyền được cấp theo từng ứng dụng thành phần của hệ thống, tham khảo mô hình phân quyền của nền tảng Base Wework; ví dụ quyền quản trị ứng dụng Wework (phân hệ dự án và công việc) và quyền quản trị ứng dụng Tối ưu hóa.

| **Tên chức năng**                                                                                                            | **Quản trị viên** | **Quản lý dự án** | **Thành viên** |
|------------------------------------------------------------------------------------------------------------------------------|-------------------|-------------------|----------------|
| Đăng nhập, đăng xuất                                                                                                         | Có                | Có                | Có             |
| Đăng ký công ty mới, người đăng ký trở thành Owner                                                                           | – (9)             | – (9)             | – (9)          |
| Cập nhật hồ sơ cá nhân, đổi mật khẩu                                                                                         | Có                | Có                | Có             |
| Bật xác thực hai lớp, chọn thông báo nhận qua email                                                                          | Có                | Có                | Có             |
| Nhận thông báo thời gian thực                                                                                                | Có                | Có                | Có             |
| Quản lý tài khoản người dùng                                                                                                 | Có                | Không             | Không          |
| Xem danh sách và chi tiết dự án                                                                                              | Có                | Có                | Có             |
| Tạo, sửa, xóa dự án                                                                                                          | Có                | Có (2)            | Không (8)      |
| Thêm, sửa, gỡ thành viên dự án                                                                                               | Có                | Có (2)            | Không          |
| Xem danh sách và chi tiết công việc                                                                                          | Có                | Có                | Có             |
| Tạo công việc                                                                                                                | Có                | Có (2)            | Có (5)         |
| Xóa công việc                                                                                                                | Có                | Có (2)            | Không (6)      |
| Sửa toàn bộ thông tin công việc                                                                                              | Có                | Có (2)            | Không          |
| Cập nhật tiến độ công việc được giao cho mình                                                                                | Có                | Có                | Có             |
| Đính kèm tệp, bình luận, checklist trên công việc được phép truy cập                                                         | Có                | Có                | Có             |
| Thiết lập phụ thuộc và kỹ năng yêu cầu của công việc                                                                         | Có                | Có (2)            | Không          |
| Lưu trữ, mở lại dự án                                                                                                        | Có                | Có (2)            | Không          |
| Nhân bản dự án, tạo dự án từ mẫu                                                                                             | Có                | Có                | Không          |
| Khai báo trường dữ liệu tùy chỉnh của dự án                                                                                  | Có                | Có (2)            | Không          |
| Xem danh sách nhân sự và mức sử dụng năng lực                                                                                | Có                | Có                | Không (3)      |
| Thêm, sửa nhân sự và ma trận kỹ năng                                                                                         | Có                | Có                | Không          |
| Tự đánh giá năng lực kèm minh chứng (cần có hồ sơ nhân sự)                                                                   | Có                | Có                | Có             |
| Duyệt hoặc trả lại tự đánh giá năng lực của nhân sự trong phạm vi quản lý                                                    | Có                | Có                | Không          |
| Xóa nhân sự, tính lại khối lượng công việc toàn hệ thống                                                                     | Có                | Không             | Không          |
| Quản lý lịch nghỉ của nhân sự                                                                                                | Có                | Có                | Chỉ của mình (3)|
| Tạo phòng ban                                                                                                                | Có                | Không (4)         | Không (4)      |
| Sửa phòng ban                                                                                                                | Có                | Có                | Không          |
| Xóa phòng ban                                                                                                                | Có                | Không             | Không          |
| Chạy thuật toán đề xuất phân bổ nhân sự                                                                                      | Có                | Có (2)            | Không (1)      |
| So sánh các phương án tối ưu hóa đã chạy                                                                                     | Có                | Có (2)            | Không (1)      |
| Xem trước và áp dụng phương án phân bổ vào hệ thống                                                                          | Có                | Có (2)            | Không (1)      |
| Xem biểu đồ Gantt, quan hệ phụ thuộc và đường găng                                                                           | Có                | Có                | Có             |
| Kéo thả điều chỉnh lịch công việc trên biểu đồ Gantt                                                                         | Có                | Có (2)            | Không          |
| Xem báo cáo, biểu đồ tải và xuất dữ liệu ra CSV/PDF                                                                          | Có                | Có                | Có             |
| Xem tải theo kỳ của nhân sự                                                                                                  | Có                | Có                | Không          |
| Xem báo cáo kết quả theo người của cấp dưới trực tiếp                                                                        | Có                | Có                | Có (7)         |
| Xem nhật ký hoạt động hệ thống                                                                                               | Có                | Có (11)           | Có (11)        |
| Xóa nhật ký hoạt động                                                                                                        | Có                | Không             | Không          |
| Phong quản trị viên, cấp quyền quản trị ứng dụng và quyền đặc biệt, tắt xác thực hai lớp của người khác, đổi email tài khoản | Có (10)           | Không             | Không          |

Bảng 1-1 Bảng tương quan người dùng và chức năng

Ghi chú Bảng 1-1: (1) dùng được nếu được cấp quyền quản trị ứng dụng Tối ưu hóa; (2) chỉ trên dự án mình quản lý; ở dự án khác — kể cả khi có tên trong dự án — quản lý dự án chỉ có quyền như thành viên; (3) chỉ xem hồ sơ và tải của chính mình; (4) trừ khi công ty cho phép mọi người tạo phòng ban; (5) thành viên dự án, quản lý dự án tắt được công tắc này; (6) trừ việc con của mình, hoặc khi dự án cho phép; (7) nếu là quản lý trực tiếp của người khác; (8) trừ khi được cấp quyền quản trị ứng dụng Wework hoặc công ty cho phép mọi người tạo dự án; người tạo dự án trở thành quản lý của dự án đó; (9) thao tác công khai thực hiện trước khi có tài khoản, người đăng ký trở thành Owner của công ty mới; (10) chỉ Owner (quản trị viên có cờ isOwner); người được Owner cấp quyền đặc biệt cũng đổi được email tài khoản; (11) chỉ xem nhật ký thao tác của chính mình, còn Quản trị viên (gồm Owner) xem của cả công ty.

### 1.4.1 *Các chức năng chung*

Nhóm chức năng này áp dụng cho cả ba vai trò:

> – Đăng nhập và đăng xuất. Phiên đăng nhập được duy trì bằng cơ chế mã thông báo truy cập ngắn hạn kèm mã làm mới có thể thu hồi. Đăng ký công khai chỉ dùng để tạo công ty mới: người đăng ký trở thành chủ sở hữu (Owner) của công ty đó, còn tài khoản của nhân sự trong công ty do quản trị viên tạo.
>
> – Xem và cập nhật hồ sơ cá nhân, đổi mật khẩu.
>
> – Bật xác thực hai lớp bằng ứng dụng Authenticator: quét mã QR, nhập mã TOTP 6 chữ số để xác nhận và nhận 10 mã dự phòng dùng một lần; có thể sinh lại mã dự phòng hoặc tắt xác thực hai lớp.
>
> – Chọn loại thông báo muốn nhận qua email (được giao việc, chờ duyệt, công việc thất bại, deadline, phương án tối ưu được áp dụng, được thêm vào dự án), bật email tổng hợp đầu ngày và gửi thử email.
>
> – Xem danh sách dự án và danh sách công việc trong phạm vi được phép.
>
> – Xem biểu đồ Gantt, biểu đồ khối lượng công việc và các báo cáo; xuất dữ liệu ra tệp CSV hoặc in ra PDF.
>
> – Nhận thông báo thời gian thực khi được giao việc hoặc khi có thay đổi liên quan tới mình.
>
> – Chuyển đổi giao diện sáng/tối và chuyển đổi ngôn ngữ Tiếng Việt / Tiếng Anh.

### 1.4.2 *Quản trị viên*

Ngoài các chức năng chung, quản trị viên có thêm:

> – Quản lý danh sách tài khoản người dùng trong hệ thống.
>
> – Tạo, sửa và xóa phòng ban. Hệ thống chặn xóa phòng ban khi vẫn còn nhân sự đang hoạt động thuộc phòng ban đó.
>
> – Xóa hồ sơ nhân sự và chạy chức năng tính lại khối lượng công việc cho toàn hệ thống.
>
> – Xem và xóa nhật ký hoạt động của hệ thống.
>
> – Toàn quyền trên mọi chức năng của vai trò quản lý dự án.
>
> – Theo dõi trạng thái ba job định kỳ (sinh công việc lặp, chụp tải hằng ngày, gửi email tổng hợp đầu ngày) và nhận cảnh báo trên Dashboard khi job chưa từng chạy hoặc đã quá hạn.
>
> – Chủ sở hữu công ty (Owner) là quản trị viên có thêm cờ isOwner: chỉ Owner được phong quản trị viên, cấp quyền quản trị ứng dụng, cấp quyền đặc biệt, tắt xác thực hai lớp của người khác và đổi email tài khoản (hoặc người được Owner cấp quyền đặc biệt đổi email).

### 1.4.3 *Quản lý dự án*

Ngoài các chức năng chung, quản lý dự án có thêm các chức năng dưới đây trên dự án mình quản lý; ở dự án khác, kể cả khi có tên trong dự án, quản lý dự án chỉ có quyền như thành viên. Riêng nhân bản dự án và tạo dự án từ mẫu dùng được với mọi dự án trong công ty:

> – Tạo, sửa và xóa dự án; thêm, sửa và gỡ thành viên dự án kèm tỉ lệ tham gia.
>
> – Tạo, sửa và xóa công việc; thiết lập thời gian, giờ công ước tính, độ ưu tiên, quan hệ phụ thuộc và danh sách kỹ năng yêu cầu kèm mức yêu cầu và trọng số.
>
> – Gán nhân sự cho công việc và điều chỉnh lịch công việc bằng thao tác kéo thả trên biểu đồ Gantt.
>
> – Thêm và sửa hồ sơ nhân sự, cập nhật năng lực làm việc và lịch nghỉ; mức kỹ năng chính thức chỉ thay đổi qua việc duyệt đánh giá năng lực hai chiều.
>
> – Sửa phòng ban; tạo phòng ban khi công ty cho phép mọi người tạo.
>
> – Xem trước tác động của phương án phân bổ do module tối ưu hóa đề xuất (ai được giao thêm, ai bớt việc, tải tuần này và tuần sau trước và sau khi áp dụng), rồi duyệt và áp dụng vào hệ thống.
>
> – Lưu trữ hoặc mở lại dự án mình quản lý (dự án lưu trữ thành chỉ đọc); nhân bản dự án, lưu dự án thành mẫu và tạo dự án mới từ mẫu; khai báo trường dữ liệu tùy chỉnh (văn bản, số, ngày, chọn một) cho công việc hoặc cho báo cáo kết quả của dự án; chuyển dự án thành phòng ban vận hành và ngược lại.
>
> – Bàn giao hàng loạt các dự án của một nhân sự khi người đó chuyển công tác: thay người quản lý, hạ xuống thành viên, gỡ hoặc thay thành viên, sau bước xem trước danh sách dự án bị ảnh hưởng.
>
> – Chạy tối ưu hóa và benchmark trên dự án mình quản lý; áp dụng hoặc hoàn tác phương án trong phạm vi đó.
>
> – Duyệt hoặc trả lại tự đánh giá năng lực của nhân sự trong phạm vi quản lý; theo dõi tải theo kỳ, xem từng công việc đóng góp vào số giờ và san tải từ người quá tải sang người còn công suất.
>
> – Xem báo cáo kết quả theo người: số việc đúng hạn, trễ hạn, thất bại, quá hạn, chờ duyệt và số lần gia hạn deadline của cấp dưới trực tiếp.

### 1.4.4 *Thành viên*

Ngoài các chức năng chung, thành viên có thêm:

> – Cập nhật trạng thái, tiến độ và số giờ thực tế của những công việc được giao cho chính mình. Hệ thống chặn thành viên chuyển công việc sang người khác hoặc thay đổi phạm vi công việc.
>
> – Theo dõi khối lượng công việc và mức sử dụng năng lực của bản thân trên tất cả các dự án đang tham gia.
>
> – Tạo công việc trong dự án mình tham gia khi dự án cho phép (công tắc này mặc định bật).
>
> – Nếu được cấp quyền quản trị ứng dụng Wework, hoặc công ty cho phép mọi người tạo dự án, thành viên tạo được dự án và trở thành quản lý của dự án đó.
>
> – Tự đánh giá năng lực trên ma trận kỹ năng (thang 1–4) kèm minh chứng ở trang Tự đánh giá năng lực; mức chính thức dùng cho giao việc và tối ưu hóa chỉ thay đổi khi quản lý duyệt.
>
> – Đính kèm tệp, điền giá trị trường tùy chỉnh, bình luận và cập nhật checklist trên công việc được phép truy cập; xem báo cáo kết quả của chính mình.

# CHƯƠNG 2 : CƠ SỞ LÝ THUYẾT

Chương này trình bày các khái niệm và phương pháp được sử dụng để hình thành mô hình nghiệp vụ, kiến trúc phần mềm và bộ máy tối ưu hóa của hệ thống. Nội dung tập trung vào quản lý đa dự án, mô hình hóa năng lực nhân sự, bài toán phân bổ có ràng buộc và ba phương pháp giải chính đã được hiện thực, cùng một thuật toán tham lam dùng làm mốc đối chứng.

## Quản lý luồng công việc đa dự án

Quản lý đa dự án là hoạt động lập kế hoạch và điều phối đồng thời nhiều dự án sử dụng chung một tập nguồn lực. Khác với quản lý một dự án độc lập, quyết định giao việc ở dự án này có thể làm giảm năng lực sẵn có của dự án khác. Vì vậy hệ thống cần cung cấp một góc nhìn hợp nhất về thời gian, khối lượng và trách nhiệm của từng nhân sự.

Luồng công việc được mô hình hóa bằng tập các trạng thái cố định gồm Cần làm, Đang làm, Đánh giá, Hoàn thành, Bị chặn và Thất bại. Quan hệ phụ thuộc giữa các công việc tạo thành đồ thị có hướng; chu trình trong đồ thị là dữ liệu không hợp lệ. Biểu đồ Gantt dùng các mốc bắt đầu/kết thúc và quan hệ phụ thuộc để biểu diễn tiến độ; phương pháp đường găng (Critical Path Method – CPM) \[7\] xác định chuỗi công việc có tổng thời lượng dài nhất và độ dự trữ bằng không. Hệ thống hỗ trợ bốn loại phụ thuộc (hoàn thành–bắt đầu, bắt đầu–bắt đầu, hoàn thành–hoàn thành và bắt đầu–hoàn thành) và hiển thị đường găng trên biểu đồ Gantt.

## Mô hình năng lực và mức sử dụng nguồn lực

Mỗi nhân sự được mô tả bởi ma trận kỹ năng, năng lực tối đa theo tuần, hệ số toàn thời gian (FTE), trạng thái sẵn sàng, lịch nghỉ và đơn giá giờ. Mỗi công việc chứa số giờ ước tính, khoảng thời gian thực hiện, mức ưu tiên và danh sách kỹ năng yêu cầu. Cặp dữ liệu này cho phép hệ thống chấm điểm độ phù hợp và dự báo quá tải trước khi quyết định phân công.

Mức sử dụng năng lực của nhân sự r trong một kỳ được tính theo công thức:

*Utilization(r) = Workload(r) / (MaxCapacity(r) × FTE(r)) × 100%*

Trong đó Workload(r) là số giờ của tuần cao điểm trong kỳ xét và MaxCapacity(r) là số giờ làm việc tối đa mỗi tuần. Khi chỉ số vượt 100%, nhân sự bị xem là quá tải. Tuy nhiên chỉ số tải chưa đủ để kết luận phân công tốt: một phương án cân bằng nhưng giao sai chuyên môn vẫn có thể gây rủi ro chất lượng. Do đó hệ thống kết hợp cả tải, kỹ năng, chi phí và số người quá tải trong hàm thích nghi.

Màu thanh tải trên giao diện chỉ phản ánh mức sử dụng năng lực: xanh khi tải trong khoảng 50–85%, vàng khi dưới 50% hoặc từ trên 85% đến 100%, đỏ khi vượt 100%; một phòng ban cũng chuyển đỏ khi từ một nửa số nhân sự bị quá tải. Màu tải không được dùng để kết luận năng suất; kết quả đúng hạn và điểm do quản lý chấm là các chỉ số riêng.

Mức thành thạo kỹ năng được thu thập theo hai chiều. Nhân sự tự đánh giá kèm minh chứng; người quản lý đối chiếu, điều chỉnh rồi duyệt hoặc trả lại. Chỉ mức đã duyệt mới là đầu vào của kiểm tra giao việc và của bộ tối ưu; kỹ năng mới chưa được duyệt không tham gia chấm điểm. Cách làm này tránh việc một phía áp đặt mức năng lực, đồng thời bảo đảm dữ liệu đầu vào của thuật toán luôn có người chịu trách nhiệm xác nhận.

## Bài toán phân bổ nhân sự

Cho tập công việc T = {t₁, …, tₙ} và tập nhân sự R = {r₁, …, rₘ}. Biến quyết định xᵢ nhận giá trị là nhân sự được giao cho công việc tᵢ. Một phương án là véc-tơ X = \[x₁, …, xₙ\]. Không gian tìm kiếm có kích thước mⁿ, tăng theo hàm mũ; vì vậy duyệt toàn bộ chỉ phù hợp với dữ liệu rất nhỏ.

Điểm khớp kỹ năng có trọng số giữa công việc t và nhân sự r được tính như sau:

*SkillMatch(t,r) = Σ\[wₛ × min(Level(r,s), Required(t,s))\] / Σ\[wₛ × Required(t,s)\]*

Trong công thức, Level(r,s) là mức thành thạo đã duyệt của nhân sự r ở kỹ năng s, Required(t,s) là mức yêu cầu của công việc t và wₛ là trọng số của kỹ năng s (mặc định bằng 1). Công việc không khai báo kỹ năng nào có SkillMatch bằng 1. Thang kỹ năng được chuẩn hóa từ 1 đến 4. Việc dùng hàm min bảo đảm một nhân sự vượt yêu cầu không tạo điểm lớn hơn 100%, còn trọng số cho phép kỹ năng cốt lõi ảnh hưởng mạnh hơn kỹ năng phụ.

## Giải thuật di truyền

Giải thuật di truyền (Genetic Algorithm – GA) \[4\] là phương pháp tìm kiếm gần đúng mô phỏng quá trình tiến hóa. Mỗi nhiễm sắc thể là một phương án phân công; gene thứ i chứa chỉ số nhân sự thực hiện công việc i. Quần thể ban đầu được sinh ngẫu nhiên, sau đó lặp qua các bước đánh giá, chọn lọc, lai ghép, đột biến và giữ lại cá thể ưu tú.

Hàm thích nghi tổng hợp bốn mục tiêu đã chuẩn hóa (Bảng 2-1) \[5\]:

*F = 0,30·f_workload + 0,35·f_skill + 0,15·f_cost + 0,20·f_overallocation*

| **Thành phần**   | **Ý nghĩa**                                    | **Trọng số mặc định** |
|------------------|------------------------------------------------|-----------------------|
| f_workload       | Ưu tiên độ lệch tải thấp                       | 0,30                  |
| f_skill          | Ưu tiên kỹ năng phù hợp                        | 0,35                  |
| f_cost           | Ưu tiên tổng chi phí thấp                      | 0,15                  |
| f_overallocation | Phạt nhân sự quá tải hoặc bị giao vào lúc nghỉ | 0,20                  |

Bảng 2-1 Các thành phần của hàm thích nghi

Bốn thành phần đều được chuẩn hóa về đoạn \[0, 1\]. f_workload = 1 − σ / tải tuần cao điểm lớn nhất, trong đó σ là độ lệch chuẩn của tải tuần cao điểm giữa các nhân sự. f_skill là độ khớp kỹ năng trung bình của các cặp việc–người. f_cost = 1 − tổng chi phí / chi phí tối đa, với chi phí tối đa là đơn giá giờ cao nhất nhân với tổng số giờ của mọi công việc. f_overallocation = 1 − số nhân sự vi phạm / số nhân sự, trong đó nhân sự vi phạm là người có tải tuần cao điểm vượt năng lực tuần hoặc bị giao việc vào thời kỳ nghỉ hoặc không khả dụng. Hàm F nhận giá trị trong \[0, 1\] và càng lớn càng tốt.

Hệ thống sử dụng chọn lọc theo giải đấu k = 5, lai ghép đồng nhất, đột biến gán lại ngẫu nhiên và elitism 5% (quần thể mặc định của hệ thống là 100 nên giữ 5 cá thể; trong benchmark quần thể 80 giữ 4 cá thể). Thuật toán dừng khi đạt số thế hệ tối đa, fitness vượt ngưỡng mục tiêu 0,95 hoặc không cải thiện trong 50 thế hệ liên tiếp. GA có ưu điểm xử lý tốt mục tiêu mềm và dữ liệu lớn, nhưng không bảo đảm tối ưu toàn cục và cần hiệu chỉnh tham số. Tham số mặc định của bộ tối ưu là xác suất lai 0,8, xác suất đột biến 0,1 và tối đa 500 thế hệ; khi chạy qua giao diện, quần thể mặc định là 100 cá thể. Các thực nghiệm ở Chương 4 dùng quần thể 80 và tối đa 250 thế hệ.

Để so sánh tốc độ hội tụ giữa các cấu hình, hệ thống đo thế hệ hội tụ 90%, là thế hệ g nhỏ nhất thỏa mãn điều kiện:

*best(g) − best(0) ≥ 0,9 × (best(cuối) − best(0))*

trong đó best(g) là fitness tốt nhất tại thế hệ g. Chỉ số đo theo mức cải thiện chứ không theo tỉ lệ so với fitness cuối, vì fitness của thế hệ đầu thường đã vượt 90% fitness cuối và chỉ số theo nghĩa đó sẽ luôn bằng 0. Nếu thuật toán không cải thiện được gì, chỉ số bằng 0.

## Bài toán thỏa mãn ràng buộc

CSP \[6\] biểu diễn mỗi công việc như một biến, miền của biến là tập nhân sự có thể nhận việc, và tập ràng buộc mô tả điều kiện hợp lệ (Bảng 2-2). Bộ giải trong project dùng quay lui kết hợp node consistency, AC-3, heuristic chọn biến MRV và thứ tự thử giá trị theo ràng buộc mềm. MRV chọn trước biến có ít lựa chọn nhất. Vì quay lui trả về lời giải đầu tiên tìm được, thứ tự thử ứng viên chính là nơi các ràng buộc mềm phát huy tác dụng.

| **Mã** | **Ràng buộc** | **Cách kiểm tra**                                                                                           |
|--------|---------------|-------------------------------------------------------------------------------------------------------------|
| H1     | Năng lực      | Tải mỗi tuần không vượt capacity × FTE; giờ của công việc được trải lên các ngày làm việc rồi gom theo tuần |
| H2     | Kỹ năng       | Điểm khớp tổng hợp đạt ngưỡng mặc định 0,5                                                                  |
| H3     | Khả dụng      | Không giao vào thời kỳ nhân sự unavailable hoặc nghỉ                                                        |
| H4     | Phụ thuộc     | Hai công việc phụ thuộc và chồng lịch không giao cùng người                                                 |

Bảng 2-2 Các ràng buộc cứng của CSP

AC-3 duy trì tính nhất quán cung trên các cặp biến có ràng buộc nhị phân. Với quan hệ khác nhau (≠), một giá trị chỉ bị loại khi biến kề đã bị ép về đúng giá trị đó. Cơ chế này phát hiện sớm một số trường hợp vô nghiệm, nhưng không thay thế được ràng buộc all-different toàn cục. Ràng buộc all-different (thuật toán Régin \[15\]) chỉ lọc mạnh hơn AC-3 khi đồ thị xung đột H4 có clique từ ba đỉnh trở lên. Đồ thị được dựng bằng chính hàm của bộ giải CSP và đo lại ngày 07/12/2026 trên các việc đang mở: công ty ABC trong cơ sở dữ liệu phát triển có 21 việc đang mở (11 việc có phụ thuộc, 3 cạnh xung đột), công ty mặc định cùng cơ sở dữ liệu có 2 việc (1 cạnh), cơ sở dữ liệu e2e có 2 việc (1 cạnh) và cơ sở dữ liệu kiểm thử có 11 việc (1 cạnh); bộ sinh dữ liệu benchmark không tạo phụ thuộc nào. Ở mọi nơi đo, clique lớn nhất chỉ có hai đỉnh, tức chính là ràng buộc ≠ nhị phân mà AC-3 đã lọc trọn vẹn, nên đề tài ghi nhận kết quả đo và chưa hiện thực thuật toán này.

Ràng buộc mềm không loại ứng viên mà quyết định thứ tự thử. Mỗi nhân sự r ứng viên cho công việc t được chấm điểm (Bảng 2-3):

*score(r, t) = 0,35·skill(t, r) + 0,30·chỗ_trống(r) + 0,15·cùng_dự_án(r, t)*

| **Mã** | **Ràng buộc mềm**        | **Cách tính**                                                           | **Trọng số** |
|--------|--------------------------|-------------------------------------------------------------------------|--------------|
| S1     | Ưu tiên khớp kỹ năng cao | Điểm SkillMatch(t, r)                                                   | 0,35         |
| S2     | Ưu tiên cân bằng tải     | Chỗ trống của tuần nặng nhất so với capacity                            | 0,30         |
| S3     | Hạn chế chuyển ngữ cảnh  | Nhân sự đã có việc cùng dự án, trong lần chạy hoặc trong tải đã cam kết | 0,15         |

Bảng 2-3 Các ràng buộc mềm của CSP

Trong công thức trên, skill(t, r) là SkillMatch(t, r); chỗ_trống(r) là phần năng lực còn trống của tuần nặng nhất, tính theo tỉ lệ so với capacity; cùng_dự_án(r, t) bằng 1 nếu nhân sự đã có việc cùng dự án (trong lần chạy hoặc trong tải đã cam kết) và bằng 0 nếu không. Hai trọng số đầu giữ đúng tỉ lệ của thành phần kỹ năng và cân bằng tải trong hàm thích nghi, để CSP và GA cùng một quan niệm về phương án tốt. S3 không nằm trong hàm thích nghi mà chỉ được đo qua chỉ số contextSwitches, bằng tổng theo từng người của max(0, số dự án − 1). Trọng số 0,15 được chọn để thắng chênh lệch chỗ trống do một công việc thông thường (8 giờ trên năng lực tuần 40 giờ) gây ra (8/40 × 0,30 = 0,06) nhưng thua chênh lệch kỹ năng rõ rệt (0,5 × 0,35 = 0,175).

Quay lui có ngân sách tìm kiếm, mặc định 10 000 bước hoặc 30 giây. Hết ngân sách không đồng nghĩa với vô nghiệm, nên kết quả thất bại phân biệt hai trường hợp: đã duyệt hết mọi nhánh (exhaustive) và dừng vì chạm trần (stopReason là maxIterations hoặc timeout). Trường hợp thứ hai được báo là bài toán có thể vẫn có nghiệm.

## Phương pháp lai CSP–GA

Phương pháp lai kết hợp tính chặt chẽ của CSP và khả năng tối ưu đa mục tiêu của GA. CSP lọc miền theo kỹ năng, lịch nghỉ và năng lực; GA chỉ sinh gene trong miền khả thi đó. Nhờ vậy quần thể không tiêu tốn nhiều thế hệ để học lại các điều kiện chắc chắn sai. Nếu một công việc có miền rỗng, hệ thống mở lại toàn bộ nhân sự cho riêng công việc đó và ghi cảnh báo tasksReopened, tránh trả kết quả có vẻ hợp lệ nhưng che giấu việc nới ràng buộc. Toàn bộ luồng chọn thuật toán và đánh giá được minh họa ở Hình 2-1.

<img src="./media/image2.png" style="width:6.10208in;height:3.86465in" />

Hình 2-1 Luồng tối ưu hóa phân bổ nhân sự

## Thuật toán tham lam làm mốc đối chứng

Thuật toán tham lam (Greedy) không nằm trong ba phương pháp giải chính mà được hiện thực làm mốc đối chứng, mô phỏng quy tắc phân công thủ công “người hợp kỹ năng nhất, đang rảnh nhất”. Thuật toán sắp công việc theo số giờ ước tính giảm dần; với mỗi công việc, nó chấm điểm các nhân sự khả dụng bằng tổ hợp độ khớp kỹ năng (trọng số 0,6) và phần năng lực còn trống (trọng số 0,4), giao việc cho người có điểm cao nhất rồi cập nhật tải của người đó. Kết quả cuối được chấm lại bằng cùng hàm thích nghi với GA và CSP để các phương pháp so sánh được với nhau. Greedy chạy rất nhanh nhưng quyết định từng việc một, không xét ảnh hưởng tới các việc còn lại.

## Nền tảng công nghệ và nguyên tắc bảo mật

Frontend sử dụng React để xây dựng giao diện theo thành phần, React Router cho điều hướng một trang và Ant Design cho hệ thống thành phần giao diện. Backend sử dụng Express để tổ chức REST API, Mongoose ánh xạ đối tượng sang MongoDB và Socket.IO truyền sự kiện thời gian thực. Ứng dụng di động bổ trợ dùng React Native với Expo.

Xác thực sử dụng access token ngắn hạn (15 phút) giữ trong bộ nhớ phía client, kèm một bản sao trong localStorage để tải lại trang không buộc đăng nhập lại, và refresh token gửi bằng cookie httpOnly. Bản sao trong localStorage đọc được bởi script chạy trên trang, nên khi có lỗ XSS thì token bị lộ trong thời hạn sống của nó; refresh token thì script không đọc được. Refresh token chỉ lưu bản băm trong cơ sở dữ liệu, được xoay vòng và có thể thu hồi theo phiên. Mật khẩu được băm bằng bcrypt; Helmet thiết lập các header bảo mật; CORS giới hạn nguồn; rate limiter hạn chế thử đăng nhập sai và lưu lượng API. Dữ liệu đầu vào được kiểm tra ở route bằng express-validator và chuẩn hóa lỗi trước khi trả về client. Người dùng có thể bật xác thực hai lớp TOTP; khi đó đăng nhập bằng mật khẩu chỉ trả về một token tạm hiệu lực 5 phút, mang mục đích 2fa_login và chỉ dùng được cho bước nhập mã, còn REST và Socket.IO chỉ nhận access token mang mục đích access. Mã dự phòng chỉ lưu bản băm SHA-256 và mỗi mã dùng được một lần. Cấu hình an toàn mặc định là chặt: chỉ khi NODE_ENV ghi rõ development hoặc test, hệ thống mới nới giới hạn đăng nhập sai, bỏ cờ secure của cookie và cho CORS nhận địa chỉ mạng LAN; ở mọi môi trường khác, thiếu JWT_SECRET thì server từ chối khởi động. Các biện pháp này thuộc những nhóm kiểm soát về xác thực, quản lý phiên và kiểm tra dữ liệu đầu vào mà OWASP ASVS \[14\] liệt kê thành các yêu cầu kiểm chứng.

# CHƯƠNG 3 : PHÂN TÍCH – THIẾT KẾ

## Phân tích tác nhân và yêu cầu

Hệ thống phục vụ ba vai trò cơ sở: Quản trị viên, Quản lý dự án và Thành viên. Ngoài vai trò, phiên bản hiện tại bổ sung quyền ứng dụng, quyền theo dự án, quyền đặc biệt và quan hệ quản lý trực tiếp. Cách tiếp cận này giúp tránh việc gắn mọi quyết định truy cập vào một nhãn vai trò duy nhất. Trên vai trò quản trị viên còn có cờ chủ sở hữu công ty (Owner), và dữ liệu của mỗi công ty được tách riêng bằng trường companyName.

| **Tác nhân**               | **Nghiệp vụ trọng tâm**                                                                                            | **Ranh giới quyền**                                                                                              |
|----------------------------|--------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|
| Quản trị viên              | Tài khoản, phòng ban, cấu hình, nhật ký, toàn bộ nghiệp vụ                                                         | Có quyền quản trị toàn cục; các thao tác nhạy cảm được ghi log                                                   |
| Chủ sở hữu công ty (Owner) | Phong quản trị viên, cấp quyền quản trị ứng dụng và quyền đặc biệt, đổi email (hoặc người được Owner cấp quyền can_change_email), tắt xác thực hai lớp của người khác | Cờ isOwner nằm trên vai trò admin; công ty luôn phải còn ít nhất một Owner                                       |
| Quản lý dự án              | Dự án, thành viên, công việc, nhân sự, duyệt năng lực; chạy và áp dụng tối ưu trên dự án mình quản lý              | Chỉ thao tác trên dự án mình là người quản lý; ở dự án khác chỉ như thành viên; thêm giới hạn của quyền ứng dụng |
| Thành viên                 | Theo dõi công việc, cập nhật tiến độ, tự đánh giá năng lực, lịch nghỉ cá nhân, thông báo                           | Không thay đổi phạm vi công việc hoặc phân công của người khác                                                   |

Bảng 3-1 Tác nhân và ranh giới quyền

## Các luồng nghiệp vụ chính

### Luồng quản lý dự án và công việc

1.  Quản lý dự án tạo dự án, xác định thời gian, độ ưu tiên và thành viên cùng tỷ lệ tham gia.

2.  Công việc được tạo trong dự án/nhóm, kèm effort, ngày, kỹ năng, phụ thuộc, người thực hiện và trạng thái.

3.  Thành viên cập nhật trạng thái, tiến độ, giờ thực tế, kết quả, checklist và bình luận trong phạm vi được phép.

4.  Hệ thống tự tính lại tiến độ dự án, tải nhân sự, thông báo và nhật ký hoạt động.

5.  Người quản lý theo dõi trên bảng, Kanban, lịch, Gantt, dashboard và báo cáo.

### Luồng tối ưu hóa

1.  Chọn phạm vi và cấu hình bộ giải. Owner/Quản trị viên chọn toàn công ty hoặc một dự án; quản lý dự án chỉ chọn được dự án mình quản lý và được chọn sẵn dự án còn công việc mở.

2.  Server lấy các công việc chưa hoàn thành và nhân sự đang hoạt động, sau đó kiểm tra tính sẵn sàng của dữ liệu.

3.  Bộ giải GA, CSP hoặc Hybrid tạo phương án và các chỉ số định lượng.

4.  Kết quả được lưu để xem lịch sử, benchmark và so sánh nhiều phương án.

5.  Quản lý dự án hoặc quản trị viên phê duyệt để áp dụng; hệ thống lưu trạng thái trước khi áp dụng nhằm hỗ trợ hoàn tác.

### Luồng đánh giá năng lực hai chiều

1.  Nhân sự mở trang Tự đánh giá năng lực, chấm mức 1–4 cho từng kỹ năng, ghi minh chứng rồi gửi.

2.  Hệ thống lưu mức tự đánh giá như một đề xuất, ghi vào lịch sử đánh giá và thông báo cho người quản lý.

3.  Quản trị viên hoặc quản lý dự án mở tab Chờ duyệt năng lực, đối chiếu đề xuất với thực tế công việc, điều chỉnh rồi duyệt hoặc trả lại kèm nhận xét.

4.  Khi duyệt, mức chính thức được cập nhật và trở thành đầu vào cho kiểm tra giao việc và bộ tối ưu; số phiên bản đánh giá chặn hai người duyệt ghi đè lên nhau.

### Luồng job định kỳ

1.  Một cron bên ngoài (cron của hệ điều hành, Cloud Scheduler, GitHub Actions…) gọi endpoint nội bộ /api/internal/jobs/:name kèm header X-Job-Secret.

2.  Job recurring-tasks chạy mỗi giờ, sinh công việc từ các cấu hình lặp đã đến hạn, kể cả các lượt bị lỡ; job workload-snapshot chạy mỗi ngày, chụp tải của mọi nhân sự; job daily-digest chạy mỗi sáng, gửi email tổng hợp cho người dùng bật tùy chọn này.

3.  Mỗi lần chạy được ghi vào JobRun; hai job sinh dữ liệu chạy lại an toàn, gọi trùng không sinh dữ liệu trùng.

4.  Owner/Quản trị viên xem trạng thái job; job chưa từng chạy hoặc quá hạn được đánh dấu stale và cảnh báo trên Dashboard.

## Kiến trúc hệ thống

Hệ thống áp dụng kiến trúc client–server ba tầng. Tầng trình bày chịu trách nhiệm hiển thị và tương tác. Tầng dịch vụ ứng dụng cung cấp API, kiểm tra quyền, điều phối nghiệp vụ và chạy thuật toán. Tầng dữ liệu lưu trữ trạng thái bền vững. Kênh Socket.IO hoạt động song song với REST API để chuyển thông báo theo phòng user:\<id\>.

<img src="./media/image3.png" style="width:6.10208in;height:3.79685in" />

Hình 3-1 Kiến trúc tổng thể hệ thống

Trong backend, route định nghĩa URL, validation và middleware quyền; controller xử lý nghiệp vụ và phần lớn gọi trực tiếp Mongoose model; riêng controller công việc, dài hơn 3.300 dòng, được tách thành sáu file theo nhóm chức năng (core, collaboration, operations, review, reassign, shared). Thư mục services chứa các mối quan tâm dùng chung như Socket.IO, email, refresh token, nhật ký, luật quyền dự án, xác thực hai lớp, lưu trữ tệp, job định kỳ, đăng ký công ty và xem trước phương án tối ưu. Cách tổ chức này đơn giản cho quy mô đồ án, nhưng cần tách service nghiệp vụ nếu hệ thống tăng nhanh về độ phức tạp.

## Thiết kế dữ liệu

Mã nguồn hiện tại định nghĩa 15 mô hình Mongoose. Các mô hình lõi User–Project–Task–Resource mô tả tài khoản, dự án, công việc và hồ sơ năng lực. Những mô hình còn lại bổ sung phiên đăng nhập, nhóm công việc, lịch lặp, kết quả tối ưu, thông báo, nhật ký và cấu hình tổ chức, cùng ba mô hình thêm ở các giai đoạn sau: ảnh chụp tải theo ngày (WorkloadSnapshot), nhật ký chạy job (JobRun) và siêu dữ liệu tệp đính kèm (Attachment). Nội dung tệp nằm trên đĩa máy chủ trong thư mục UPLOAD_DIR; database chỉ giữ siêu dữ liệu.

<img src="./media/image4.png" style="width:6.10208in;height:4.00025in" />

Hình 3-2 Mô hình dữ liệu khái quát

| **Collection**      | **Dữ liệu chính**                                                                                              | **Quan hệ tiêu biểu**                             |
|---------------------|----------------------------------------------------------------------------------------------------------------|---------------------------------------------------|
| Users               | Tài khoản, vai trò, quyền, quản lý trực tiếp, xác thực hai lớp, tùy chọn email                                 | Tham chiếu bởi Project, Task, Resource            |
| RefreshTokens       | Băm token, chuỗi phiên, thời điểm hết hạn                                                                      | Thuộc User                                        |
| Projects            | Loại (dự án hoặc phòng ban), mục tiêu, thời gian, thành viên, quyền dự án, trường tùy chỉnh, cờ lưu trữ và mẫu | Chứa nhiều Task và TaskGroup                      |
| Tasks               | Effort, trạng thái, kỹ năng, phụ thuộc, cộng tác, giá trị trường tùy chỉnh, completedAt                        | Thuộc Project; assignee là User                   |
| TaskGroups          | Nhóm và thứ tự hiển thị công việc                                                                              | Thuộc Project                                     |
| RecurringTasks      | Quy tắc sinh công việc định kỳ                                                                                 | Tạo Task theo lịch                                |
| Resources           | Kỹ năng (mức đã duyệt và mức tự đánh giá), lịch sử đánh giá, capacity, FTE, lịch nghỉ, chi phí                 | Liên kết User và Department                       |
| Departments         | Phòng ban và thông tin quản lý                                                                                 | Được Resource tham chiếu                          |
| OptimizationResults | Phương án, fitness, metrics, hội tụ                                                                            | Tham chiếu Task và Resource                       |
| Notifications       | Nội dung, trạng thái đọc, liên kết điều hướng                                                                  | Thuộc người nhận User                             |
| ActivityLogs        | Hành động, tác nhân, địa chỉ IP, snapshot                                                                      | Phục vụ truy vết                                  |
| CompanySettings     | Cấu hình tổ chức, ngày làm việc; giữ chỗ tên công ty khi đăng ký                                               | Một bản cho mỗi công ty (companyName là duy nhất) |
| WorkloadSnapshots   | Tải đã ghi nhận của từng nhân sự theo ngày                                                                     | Thuộc Resource; do job workload-snapshot ghi      |
| JobRuns             | Tên job, thời điểm, kết quả và lỗi của mỗi lần chạy                                                            | Phục vụ cảnh báo job quá hạn                      |
| Attachments         | Tên gốc, kích thước, loại tệp, người tải lên, vị trí lưu                                                       | Thuộc Task; nội dung tệp nằm trên đĩa             |

Bảng 3-2 Danh mục các collection

## Thiết kế API và giao tiếp thời gian thực

Ứng dụng tổ chức 14 nhóm route dưới tiền tố /api: auth, projects, tasks, resources, departments, optimization, analytics, notifications, activity-logs, task-groups, recurring-tasks, company-settings, jobs và internal. Các file route hiện khai báo 151 endpoint (chưa kể endpoint kiểm tra sức khỏe /api/health), bao phủ CRUD, truy vấn thống kê, nhập/xuất Excel, tệp đính kèm, benchmark, đánh giá năng lực, phiên đăng nhập, xác thực hai lớp, tùy chọn email, xem trước phương án tối ưu và các thao tác cộng tác. Nhóm internal không dùng JWT mà khóa bằng JOB_SECRET; thiếu biến này thì endpoint trả 503.

| **Phương thức/nhóm** | **Ví dụ**                                                                          | **Mục đích**                                               |
|----------------------|------------------------------------------------------------------------------------|------------------------------------------------------------|
| GET                  | /api/projects, /api/tasks, /api/analytics/dashboard, /api/optimization/:id/preview | Đọc danh sách, chi tiết và thống kê                        |
| POST                 | /api/tasks, /api/optimization/run/hybrid, /api/auth/2fa/verify                     | Tạo dữ liệu hoặc khởi chạy xử lý                           |
| PUT/PATCH            | /api/tasks/:id, /api/tasks/:id/status                                              | Cập nhật toàn phần hoặc một trạng thái                     |
| DELETE               | /api/departments/:id, /api/tasks/:id                                               | Xóa có kiểm tra quyền và ràng buộc                         |
| POST (nội bộ)        | /api/internal/jobs/recurring-tasks                                                 | Cron bên ngoài gọi job định kỳ, xác thực bằng X-Job-Secret |
| Socket.IO            | notification:new, notification:read                                                | Đẩy thay đổi theo thời gian thực                           |

Bảng 3-3 Thiết kế giao tiếp của hệ thống

## Thiết kế bảo mật và phân quyền

Mỗi request bảo vệ đi qua xác thực JWT. Sau xác thực, middleware kiểm tra vai trò, quyền ứng dụng hoặc quyền trên bản ghi cụ thể. Đối với công việc, middleware phân biệt quyền tạo, sửa, xóa, đổi trạng thái, báo cáo kết quả, nhân bản, di chuyển, cập nhật hạn và quản lý checklist/follower. Các thao tác quan trọng được ghi ActivityLog để phục vụ kiểm tra sau sự cố.

Quyền được kiểm tra qua bốn lớp độc lập và cộng dồn. Lớp thứ nhất là vai trò: member \< project_manager \< admin, cùng cờ isOwner nằm trên admin. Lớp thứ hai là quyền quản trị theo ứng dụng, chẳng hạn chỉ người được cấp mới vào được Tối ưu hóa, còn quản lý dự án được thu hẹp theo dự án mình quản lý. Lớp thứ ba là mức none/view/manage theo phân hệ dự án, công việc và báo cáo: request đọc cần tối thiểu view, thao tác ghi cần manage. Lớp thứ tư là quyền trên từng công việc theo tư cách của người gọi trong dự án cùng các công tắc của dự án. Quản lý dự án chỉ có quyền quản lý trên dự án mình là người quản lý; ở dự án khác, kể cả khi có tên trong dự án, người đó chỉ có quyền như thành viên. Luật này dùng chung cho mọi thao tác quản lý dự án và công việc (services/projectAccess.js và middleware/taskAccess.js), và người thực hiện không bao giờ tự duyệt được kết quả việc của mình. Mọi truy vấn còn bị giới hạn theo companyName; id của công ty khác truyền qua body hoặc query bị từ chối. Dự án đã lưu trữ thành chỉ đọc: mọi thao tác ghi lên dự án và công việc của nó trả 409, kể cả với quản trị viên.

Luồng làm mới token dùng cơ chế single-flight ở client: khi nhiều request đồng thời nhận 401, chỉ một request refresh được gửi; các request còn lại chờ cùng kết quả. Nếu refresh thất bại, token ở client (bộ nhớ và localStorage) bị xóa và người dùng được đưa về màn hình đăng nhập. Ở server, refresh token được xoay vòng và phát hiện tái sử dụng để thu hồi cả chuỗi phiên.

## Thiết kế giao diện

Giao diện được tổ chức quanh sidebar và header dùng chung; nội dung trang được nạp lười theo route để giữ khung ứng dụng ổn định trong khi tải chunk. Dashboard ưu tiên chỉ số hành động: dự án hoạt động, công việc trễ/bị chặn/chưa phân công, nhân sự quá tải và công việc cập nhật gần đây. Trang Công việc hỗ trợ bảng và Kanban; trang Lịch hỗ trợ ngày/tuần/tháng; Gantt biểu diễn phụ thuộc và đường găng; trang Tối ưu hóa hiển thị cấu hình, phương án, chỉ số, khung xem trước thay đổi phân công và lịch sử. Trên màn hình hẹp, sidebar thu thành menu ngăn kéo, danh sách công việc chuyển sang dạng gọn và form tạo việc không tràn ngang.

Ngôn ngữ và định dạng được tách khỏi mã trạng thái. Hai tệp locale Việt/Anh có cùng tập khóa; nhãn enum được ánh xạ riêng để giá trị lưu trong cơ sở dữ liệu không phụ thuộc ngôn ngữ hiển thị. Theme sáng/tối dùng token thiết kế chung nhằm duy trì độ tương phản và tính nhất quán.

Trang Dự án và Công việc có khung tổng quan thu gọn được ở đầu trang. Trang Nhân sự mở mặc định tab Năng suất & Cân bằng tải, nơi người quản lý chọn kỳ (tuần này, tuần tới hoặc khoảng ngày tối đa 366 ngày) và bấm vào số giờ để xem từng công việc đóng góp bao nhiêu. Thành viên tự đánh giá năng lực ở trang tài khoản, còn người quản lý duyệt ở tab Chờ duyệt năng lực. Chi tiết công việc có thêm tab Tệp và các ô trường tùy chỉnh. Trang Cài đặt có tab bảo mật và phiên đăng nhập (gồm xác thực hai lớp) và tab tùy chọn email.

## Sơ đồ use case và phạm vi chức năng

Phần này trình bày hệ thống mô hình hóa UML của nền tảng ResourceAllocation theo trình tự từ tổng quát đến chi tiết: sơ đồ use case tổng hợp toàn hệ thống, các sơ đồ use case theo từng phân hệ chức năng, danh mục 72 use case, bảng đặc tả chi tiết theo tương tác Tác nhân – Hệ thống kết hợp sơ đồ hoạt động (Activity Diagram hai làn bơi Người dùng – Hệ thống) và sơ đồ tuần tự (Sequence Diagram theo kiến trúc Boundary – Control – Entity có khung rẽ nhánh alt Combined Fragment), cùng bộ ba sơ đồ lớp (Class Diagram) đối chiếu trực tiếp với mã nguồn hiện thực.

Sơ đồ tổng hợp UC-00 có một khung hệ thống chứa 72 use case và 6 tác nhân ở ngoài. Vì mật độ thông tin cao, các sơ đồ UC-01 đến UC-06 được kèm theo để đọc rõ từng phân hệ; các phần tử gốc có thể chỉnh sửa trong file Visual Paradigm ResourceAllocation_UML_MotKhung.vpp.

<img src="./media/image5.png" style="width:5.07863in;height:7.55906in" />

Hình 3-3 Sơ đồ use case tổng hợp của ResourceAllocation

<img src="./media/image6.png" style="width:5.96944in;height:7.28346in" />

Hình 3-4 Sơ đồ use case phân hệ Tổng quan hệ thống

<img src="./media/image7.png" style="width:4.85225in;height:7.28346in" />

Hình 3-5 Sơ đồ use case phân hệ Xác thực, tài khoản và phân quyền

<img src="./media/image8.png" style="width:3.79281in;height:7.28346in" />

Hình 3-6 Sơ đồ use case phân hệ Dự án, nhóm và công việc

<img src="./media/image9.png" style="width:5.21654in;height:7.28346in" />

Hình 3-7 Sơ đồ use case phân hệ Nhân sự, phòng ban và lịch nghỉ

<img src="./media/image10.png" style="width:5.21654in;height:7.28346in" />

Hình 3-8 Sơ đồ use case phân hệ Tối ưu hóa và benchmark

<img src="./media/image11.png" style="width:4.53552in;height:7.28346in" />

Hình 3-9 Sơ đồ use case phân hệ Lịch, báo cáo, thông báo và cấu hình

## Danh mục use case

Mã UC-01.xx đến UC-06.xx được gán theo thứ tự phần tử của từng sơ đồ chi tiết. UC-01 là tầng tổng quan, do đó một số chức năng khái quát được triển khai thành các use case cụ thể ở UC-02 đến UC-06.

| **Mã**   | **Use case**                 | **Tác nhân chính**        | **Phân hệ**                          |
|----------|------------------------------|---------------------------|--------------------------------------|
| UC‑01.01 | Đăng ký / đăng nhập          | Khách                     | Tổng quan hệ thống                   |
| UC‑01.02 | Quản lý dự án                | Quản lý dự án             | Tổng quan hệ thống                   |
| UC‑01.03 | Quản lý công việc            | Thành viên                | Tổng quan hệ thống                   |
| UC‑01.04 | Quản lý nhân sự              | Quản trị viên             | Tổng quan hệ thống                   |
| UC‑01.05 | Theo dõi lịch và Gantt       | Thành viên                | Tổng quan hệ thống                   |
| UC‑01.06 | Tối ưu phân bổ               | Quản lý dự án             | Tổng quan hệ thống                   |
| UC‑01.07 | Xem dashboard và báo cáo     | Thành viên                | Tổng quan hệ thống                   |
| UC‑01.08 | Nhận thông báo               | Thành viên                | Tổng quan hệ thống                   |
| UC‑01.09 | Quản lý cấu hình và nhật ký  | Quản trị viên             | Tổng quan hệ thống                   |
| UC‑02.01 | Đăng ký                      | Khách                     | Xác thực, tài khoản và phân quyền    |
| UC‑02.02 | Đăng nhập                    | Khách                     | Xác thực, tài khoản và phân quyền    |
| UC‑02.03 | Làm mới access token         | Người dùng                | Xác thực, tài khoản và phân quyền    |
| UC‑02.04 | Đăng xuất                    | Người dùng                | Xác thực, tài khoản và phân quyền    |
| UC‑02.05 | Cập nhật hồ sơ               | Người dùng                | Xác thực, tài khoản và phân quyền    |
| UC‑02.06 | Đổi mật khẩu                 | Người dùng                | Xác thực, tài khoản và phân quyền    |
| UC‑02.07 | Xem / thu hồi phiên          | Người dùng                | Xác thực, tài khoản và phân quyền    |
| UC‑02.08 | Quản lý tài khoản            | Quản trị viên             | Xác thực, tài khoản và phân quyền    |
| UC‑02.09 | Gán vai trò                  | Quản trị viên             | Xác thực, tài khoản và phân quyền    |
| UC‑02.10 | Cấp quyền ứng dụng           | Quản trị viên             | Xác thực, tài khoản và phân quyền    |
| UC‑02.11 | Tạo khách                    | Quản trị viên, Quản lý dự án | Xác thực, tài khoản và phân quyền    |
| UC‑02.12 | Vô hiệu hóa 2FA              | Quản trị viên             | Xác thực, tài khoản và phân quyền    |
| UC‑03.01 | Xem dự án                    | Thành viên                | Dự án, nhóm và công việc             |
| UC‑03.02 | Tạo / sửa / xóa dự án        | Quản trị viên, Quản lý dự án | Dự án, nhóm và công việc             |
| UC‑03.03 | Quản lý thành viên           | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.04 | Quản lý quyền dự án          | Quản trị viên             | Dự án, nhóm và công việc             |
| UC‑03.05 | Tạo / sắp xếp nhóm           | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.06 | Tạo / sửa / xóa công việc    | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.07 | Kanban kéo thả               | Thành viên                | Dự án, nhóm và công việc             |
| UC‑03.08 | Thiết lập phụ thuộc          | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.09 | Quản lý kỹ năng yêu cầu      | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.10 | Công việc con                | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.11 | Bình luận                    | Thành viên                | Dự án, nhóm và công việc             |
| UC‑03.12 | Checklist                    | Thành viên                | Dự án, nhóm và công việc             |
| UC‑03.13 | Follower                     | Thành viên                | Dự án, nhóm và công việc             |
| UC‑03.14 | Nhân bản / di chuyển         | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.15 | Nhập Excel                   | Quản lý dự án             | Dự án, nhóm và công việc             |
| UC‑03.16 | Báo cáo kết quả              | Thành viên                | Dự án, nhóm và công việc             |
| UC‑04.01 | Xem hồ sơ nhân sự            | Thành viên                | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.02 | Cập nhật hồ sơ               | Quản lý dự án             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.03 | Quản lý ma trận kỹ năng      | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.04 | Thiết lập capacity / FTE     | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.05 | Đăng ký lịch nghỉ cá nhân    | Thành viên                | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.06 | Quản lý lịch nghỉ            | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.07 | Theo dõi workload            | Quản lý dự án             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.08 | Import CSV nhân sự           | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.09 | Quản lý phòng ban            | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.10 | Tính lại workload            | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑04.11 | Xóa nhân sự                  | Quản trị viên             | Nhân sự, phòng ban và lịch nghỉ      |
| UC‑05.01 | Kiểm tra dữ liệu đầu vào     | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.02 | Chạy Genetic Algorithm       | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.03 | Chạy CSP                     | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.04 | Chạy Hybrid                  | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.05 | Xem chỉ số phương án         | Thành viên được cấp quyền | Tối ưu hóa và benchmark              |
| UC‑05.06 | Xem lịch sử                  | Thành viên được cấp quyền | Tối ưu hóa và benchmark              |
| UC‑05.07 | So sánh phương án            | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.08 | Chạy benchmark               | Quản trị viên, Quản lý dự án | Tối ưu hóa và benchmark              |
| UC‑05.09 | Áp dụng phương án            | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.10 | Hoàn tác phương án           | Quản lý dự án             | Tối ưu hóa và benchmark              |
| UC‑05.11 | Nhận cảnh báo ràng buộc      | Thành viên được cấp quyền | Tối ưu hóa và benchmark              |
| UC‑06.01 | Xem lịch ngày / tuần / tháng | Thành viên                | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.02 | Xem Gantt và đường găng      | Quản lý dự án             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.03 | Kéo thả lịch công việc       | Quản lý dự án             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.04 | Xem dashboard                | Quản lý dự án             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.05 | Xem báo cáo utilization      | Quản lý dự án             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.06 | Xuất CSV / PDF               | Quản lý dự án             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.07 | Đọc thông báo                | Thành viên                | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.08 | Đánh dấu đã đọc              | Thành viên                | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.09 | Xem nhật ký hoạt động        | Quản trị viên             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.10 | Xóa nhật ký                  | Quản trị viên             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.11 | Quản lý công việc lặp        | Quản trị viên, Quản lý dự án | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.12 | Xem / sửa cấu hình công ty   | Quản trị viên             | Lịch, báo cáo, thông báo và cấu hình |
| UC‑06.13 | Đổi ngôn ngữ và theme        | Thành viên                | Lịch, báo cáo, thông báo và cấu hình |

Bảng 3-4 Danh mục 72 use case và tác nhân liên quan

## Đặc tả các luồng nghiệp vụ trọng tâm

Theo mẫu báo cáo, mỗi đặc tả nêu mục tiêu, tác nhân, tiền/hậu điều kiện, luồng chính, luồng thay thế và ngoại lệ. Mười bốn luồng dưới đây bao phủ các chuỗi xử lý trọng tâm; danh mục 72 use case phía trên bao quát toàn bộ chức năng ở mức sơ đồ. Mỗi hình activity/sequence được đặt ngay sau đặc tả liên quan khi có sơ đồ tương ứng. Ba luồng UC-TH12 đến UC-TH14 mô tả các chức năng bổ sung sau khi bộ sơ đồ UML được lập, nên chưa có sơ đồ activity/sequence riêng.

### UC-TH01 – Đăng nhập và làm mới phiên

| **Mã use case**                                 | UC-TH01 (liên quan UC-02.02, UC-02.03)                                                                                                                                                                                                                     |
|-------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                | Đăng nhập và làm mới phiên                                                                                                                                                                                                                                 |
| **Mô tả sơ lược**                               | Xác thực tài khoản, cấp access token và duy trì phiên bằng refresh token xoay vòng.                                                                                                                                                                        |
| **Actor chính**                                 | Người dùng                                                                                                                                                                                                                                                 |
| **Actor phụ**                                   | Hệ thống xác thực                                                                                                                                                                                                                                          |
| **Tiền điều kiện**                              | Tài khoản tồn tại và còn hoạt động; người dùng ở màn hình đăng nhập.                                                                                                                                                                                       |
| **Hậu điều kiện**                               | Phiên hợp lệ được tạo; client nhận access token, refresh token được quản lý theo loại client.                                                                                                                                                              |
| **Luồng sự kiện chính**                         |                                                                                                                                                                                                                                                            |
| **Actor**                                       | **Hệ thống**                                                                                                                                                                                                                                               |
| 1\. Nhập email và mật khẩu.                     | 1\. Kiểm tra định dạng dữ liệu đầu vào.                                                                                                                                                                                                                    |
| 2\. Gửi yêu cầu đăng nhập.                      | 2\. Tra cứu tài khoản, so khớp mật khẩu đã băm và kiểm tra trạng thái.                                                                                                                                                                                     |
| 3\. Nhận kết quả đăng nhập.                     | 3\. Cấp access token, lưu bản băm refresh token và trả hồ sơ người dùng.                                                                                                                                                                                   |
| 4\. Tiếp tục thao tác khi access token hết hạn. | 4\. Kiểm tra refresh token, xoay vòng token và cấp access token mới.                                                                                                                                                                                       |
| **Luồng thay thế**                              | Nếu email hoặc mật khẩu sai, hệ thống từ chối đăng nhập và cho phép nhập lại. Nếu tài khoản đã bật xác thực hai lớp, bước 3 chỉ trả token tạm hiệu lực 5 phút; người dùng nhập mã TOTP 6 chữ số hoặc một mã dự phòng, hệ thống kiểm tra rồi mới cấp phiên. |
| **Luồng ngoại lệ**                              | Refresh token hết hạn, bị thu hồi hoặc bị tái sử dụng: hủy phiên và yêu cầu đăng nhập lại.                                                                                                                                                                 |
| **Đối chiếu hiện thực**                         | auth.routes.js, auth.controller.js; POST /api/auth/login, POST /api/auth/refresh, POST /api/auth/2fa/verify; twoFactor.service.js                                                                                                                          |

Bảng 3-5 Đặc tả UC-TH01 – Đăng nhập và làm mới phiên

<img src="./media/image12.png" style="width:6.10208in;height:7.14875in" />

Hình 3-10 Sơ đồ activity ACT01 – Đăng nhập và làm mới phiên

<img src="./media/image13.png" style="width:6.10208in;height:5.44602in" />

Hình 3-11 Sơ đồ sequence SEQ01 – Đăng nhập và refresh token

### UC-TH02 – Tạo dự án và quản lý thành viên

| **Mã use case**                                       | UC-TH02 (liên quan UC-03.02, UC-03.03)                                                                                                                                                                                      |
|-------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                      | Tạo dự án và quản lý thành viên                                                                                                                                                                                             |
| **Mô tả sơ lược**                                     | Khởi tạo dự án, thiết lập thông tin quản lý và bổ sung thành viên với tỷ lệ tham gia.                                                                                                                                       |
| **Actor chính**                                       | Quản lý của dự án đó / Quản trị viên                                                                                                                                                                                        |
| **Actor phụ**                                         | Thành viên dự án                                                                                                                                                                                                            |
| **Tiền điều kiện**                                    | Người thao tác đã đăng nhập và có quyền tạo hoặc quản lý dự án.                                                                                                                                                             |
| **Hậu điều kiện**                                     | Dự án và danh sách thành viên được lưu; thao tác quản trị được ghi nhận.                                                                                                                                                    |
| **Luồng sự kiện chính**                               |                                                                                                                                                                                                                             |
| **Actor**                                             | **Hệ thống**                                                                                                                                                                                                                |
| 1\. Nhập tên, thời gian, độ ưu tiên và dữ liệu dự án. | 1\. Kiểm tra dữ liệu và quyền tạo dự án.                                                                                                                                                                                    |
| 2\. Xác nhận tạo dự án.                               | 2\. Lưu Project, gắn người tạo/quản lý và trả thông tin dự án mới.                                                                                                                                                          |
| 3\. Chọn người tham gia, vai trò và tỷ lệ phân bổ.    | 3\. Kiểm tra tài khoản, cập nhật members của dự án.                                                                                                                                                                         |
| 4\. Mở lại dự án để theo dõi.                         | 4\. Hiển thị thành viên và tiến độ theo phạm vi truy cập.                                                                                                                                                                   |
| **Luồng thay thế**                                    | Có thể tạo dự án trước và thêm thành viên sau; người không thuộc dự án chỉ thấy dữ liệu theo quyền của mình.                                                                                                                |
| **Luồng ngoại lệ**                                    | Dữ liệu không hợp lệ hoặc thiếu quyền: từ chối lưu, giữ nguyên dự án/thành viên hiện tại. Người dùng không phải Owner/Quản trị viên hay quản lý của dự án: hệ thống không hiện thao tác; nếu gọi thẳng API, server trả 403. Riêng việc tạo dự án mới còn mở cho thành viên khi công ty cho phép mọi người tạo dự án (createProjectPermission = all_members) hoặc khi thành viên được cấp quyền quản trị ứng dụng Wework; người tạo trở thành quản lý của dự án đó. |
| **Đối chiếu hiện thực**                               | project.routes.js, project.controller.js; /api/projects, /api/projects/:id/members                                                                                                                                          |

Bảng 3-6 Đặc tả UC-TH02 – Tạo dự án và quản lý thành viên

<img src="./media/image14.png" style="width:6.10208in;height:7.14875in" />

Hình 3-12 Sơ đồ activity ACT02 – Vòng đời dự án

<img src="./media/image15.png" style="width:6.10208in;height:5.61767in" />

Hình 3-13 Sơ đồ sequence SEQ06 – Quản lý dự án và thành viên

### UC-TH03 – Tạo, cập nhật công việc và cộng tác

| **Mã use case**                                           | UC-TH03 (liên quan UC-03.06–UC-03.13)                                                                                                                                                                                                                                                                                                          |
|-----------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                          | Tạo, cập nhật công việc và cộng tác                                                                                                                                                                                                                                                                                                            |
| **Mô tả sơ lược**                                         | Tạo công việc, thiết lập ràng buộc, gán người thực hiện và cập nhật trạng thái trên Kanban.                                                                                                                                                                                                                                                    |
| **Actor chính**                                           | Quản lý của dự án đó / Thành viên được cấp quyền                                                                                                                                                                                                                                                                                               |
| **Actor phụ**                                             | Người được giao việc                                                                                                                                                                                                                                                                                                                           |
| **Tiền điều kiện**                                        | Dự án tồn tại; người thao tác có quyền trên dự án/công việc liên quan.                                                                                                                                                                                                                                                                         |
| **Hậu điều kiện**                                         | Task được lưu; trạng thái, tiến độ dự án và thông báo liên quan được cập nhật.                                                                                                                                                                                                                                                                 |
| **Luồng sự kiện chính**                                   |                                                                                                                                                                                                                                                                                                                                                |
| **Actor**                                                 | **Hệ thống**                                                                                                                                                                                                                                                                                                                                   |
| 1\. Nhập tiêu đề, effort, thời hạn, kỹ năng và phụ thuộc. | 1\. Kiểm tra quyền, dữ liệu và quan hệ phụ thuộc.                                                                                                                                                                                                                                                                                              |
| 2\. Xác nhận tạo/gán công việc.                           | 2\. Lưu Task, cập nhật tiến độ dự án và workload, ghi nhật ký và gửi thông báo cho người được giao.                                                                                                                                                                                                                                            |
| 3\. Kéo thả thẻ Kanban hoặc cập nhật tiến độ.             | 3\. Kiểm tra chuyển trạng thái và công việc tiền nhiệm, lưu thay đổi, ghi nhật ký và gửi thông báo.                                                                                                                                                                                                                                            |
| 4\. Bình luận, quản lý checklist hoặc báo cáo kết quả.    | 4\. Lưu nội dung cộng tác và tính lại tiến độ/workload khi cần.                                                                                                                                                                                                                                                                                |
| **Luồng thay thế**                                        | Nếu thao tác Kanban thất bại, giao diện hoàn nguyên vị trí thẻ và hiển thị lỗi.                                                                                                                                                                                                                                                                |
| **Luồng ngoại lệ**                                        | Phụ thuộc tự tham chiếu, khác dự án hoặc tạo chu trình: từ chối lưu quan hệ phụ thuộc. Người dùng không phải Owner/Quản trị viên hay quản lý của dự án: hệ thống không hiện thao tác; nếu gọi thẳng API, server trả 403. Người thực hiện không tự duyệt kết quả việc của mình, kể cả khi là quản lý dự án hoặc người đánh giá; server trả 403. |
| **Đối chiếu hiện thực**                                   | task.routes.js, controllers/task/ (sáu file theo nhóm chức năng); POST /api/tasks, PATCH /api/tasks/:id/status                                                                                                                                                                                                                                 |

Bảng 3-7 Đặc tả UC-TH03 – Tạo, cập nhật công việc và cộng tác

<img src="./media/image16.png" style="width:6.10208in;height:7.14875in" />

Hình 3-14 Sơ đồ activity ACT03 – Vòng đời công việc và cộng tác

<img src="./media/image17.png" style="width:6.10208in;height:5.36223in" />

Hình 3-15 Sơ đồ sequence SEQ02 – Tạo và cập nhật công việc

### UC-TH04 – Quản lý hồ sơ nhân sự và lịch nghỉ

| **Mã use case**                                | UC-TH04 (liên quan UC-04.02–UC-04.07)                                                                                                                                         |
|------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                               | Quản lý hồ sơ nhân sự và lịch nghỉ                                                                                                                                            |
| **Mô tả sơ lược**                              | Cập nhật năng lực, capacity/FTE và khoảng vắng mặt làm đầu vào cho phân bổ nguồn lực.                                                                                         |
| **Actor chính**                                | Quản trị viên / Quản lý được cấp quyền                                                                                                                                        |
| **Actor phụ**                                  | Nhân sự                                                                                                                                                                       |
| **Tiền điều kiện**                             | Hồ sơ nhân sự tồn tại hoặc được tạo mới; người thao tác có quyền quản lý tương ứng.                                                                                           |
| **Hậu điều kiện**                              | Hồ sơ, kỹ năng và lịch nghỉ được lưu; workload khả dụng được tính lại.                                                                                                        |
| **Luồng sự kiện chính**                        |                                                                                                                                                                               |
| **Actor**                                      | **Hệ thống**                                                                                                                                                                  |
| 1\. Tạo hoặc chọn hồ sơ nhân sự.               | 1\. Kiểm tra tài khoản liên kết và quyền truy cập.                                                                                                                            |
| 2\. Nhập phòng ban, chức danh và capacity/FTE. | 2\. Kiểm tra dữ liệu và lưu hồ sơ; mức kỹ năng chỉ đổi qua luồng duyệt năng lực.                                                                                              |
| 3\. Đăng ký hoặc quản lý kỳ nghỉ.              | 3\. Kiểm tra khoảng ngày và cập nhật thời gian không khả dụng.                                                                                                                |
| 4\. Xem tải phân công.                         | 4\. Tính lại workload; cảnh báo khi tải vượt khả năng.                                                                                                                        |
| **Luồng thay thế**                             | Nhân sự có thể đăng ký lịch nghỉ cá nhân nếu được phép; mức kỹ năng chính thức chỉ thay đổi qua luồng đánh giá năng lực hai chiều (UC-TH12), không sửa trực tiếp trong hồ sơ. |
| **Luồng ngoại lệ**                             | Khoảng ngày không hợp lệ hoặc dữ liệu capacity sai: không lưu và yêu cầu chỉnh sửa.                                                                                           |
| **Đối chiếu hiện thực**                        | resource.routes.js, resource.controller.js; /api/resources                                                                                                                    |

Bảng 3-8 Đặc tả UC-TH04 – Quản lý hồ sơ nhân sự và lịch nghỉ

<img src="./media/image18.png" style="width:6.10208in;height:7.14875in" />

Hình 3-16 Sơ đồ activity ACT04 – Quản lý nhân sự và lịch nghỉ

### UC-TH05 – Chạy tối ưu hóa Hybrid CSP–GA

| **Mã use case**                              | UC-TH05 (liên quan UC-05.01, UC-05.04, UC-05.05)                                                                                                            |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                             | Chạy tối ưu hóa Hybrid CSP–GA                                                                                                                               |
| **Mô tả sơ lược**                            | Sinh phương án phân bổ khả thi rồi cải thiện chất lượng theo mục tiêu tối ưu.                                                                               |
| **Actor chính**                              | Quản lý dự án / Quản trị viên                                                                                                                               |
| **Actor phụ**                                | Bộ giải CSP, Genetic Algorithm                                                                                                                              |
| **Tiền điều kiện**                           | Có công việc mở, nhân sự hoạt động và dữ liệu kỹ năng/capacity đủ để kiểm tra readiness; quản lý dự án chỉ chạy trên dự án mình quản lý.                    |
| **Hậu điều kiện**                            | OptimizationResult ở trạng thái hoàn tất hoặc thất bại, kèm chỉ số và lý do tương ứng.                                                                      |
| **Luồng sự kiện chính**                      |                                                                                                                                                             |
| **Actor**                                    | **Hệ thống**                                                                                                                                                |
| 1\. Chọn dự án/phạm vi và thuật toán Hybrid. | 1\. Lấy task và resource trong phạm vi được phép.                                                                                                           |
| 2\. Gửi yêu cầu chạy tối ưu.                 | 2\. Kiểm tra readiness và tạo bản ghi kết quả đang chạy.                                                                                                    |
| 3\. Theo dõi quá trình giải.                 | 3\. CSP tạo miền/phương án khả thi; GA tiến hóa và chấm điểm.                                                                                               |
| 4\. Xem phương án.                           | 4\. Lưu assignments, metrics, constraint report và trả kết quả.                                                                                             |
| **Luồng thay thế**                           | Người dùng có thể chọn chạy GA hoặc CSP riêng thay vì Hybrid để so sánh kết quả.                                                                            |
| **Luồng ngoại lệ**                           | Thiếu dữ liệu, miền rỗng hoặc không tìm được lời giải: lưu trạng thái thất bại và nêu nguyên nhân; CSP phân biệt vô nghiệm thật với hết ngân sách tìm kiếm. |
| **Đối chiếu hiện thực**                      | optimization.routes.js, optimization.controller.js; /api/optimization/run/hybrid                                                                            |

Bảng 3-9 Đặc tả UC-TH05 – Chạy tối ưu hóa Hybrid CSP–GA

<img src="./media/image19.png" style="width:6.10208in;height:7.14875in" />

Hình 3-17 Sơ đồ activity ACT05 – Chạy tối ưu hóa

<img src="./media/image20.png" style="width:6.10208in;height:5.34656in" />

Hình 3-18 Sơ đồ sequence SEQ04 – Chạy Hybrid CSP–GA

### UC-TH06 – Áp dụng và hoàn tác phương án

| **Mã use case**                         | UC-TH06 (liên quan UC-05.09, UC-05.10)                                                                                                                                                                                  |
|-----------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                        | Áp dụng và hoàn tác phương án                                                                                                                                                                                           |
| **Mô tả sơ lược**                       | Chuyển assignments từ kết quả tối ưu sang công việc thực tế và có thể khôi phục trạng thái trước áp dụng.                                                                                                               |
| **Actor chính**                         | Quản lý của dự án đó / Quản trị viên                                                                                                                                                                                    |
| **Actor phụ**                           | Người được phân công                                                                                                                                                                                                    |
| **Tiền điều kiện**                      | Kết quả tối ưu đã hoàn tất; người thao tác có quyền áp dụng trên phạm vi tương ứng.                                                                                                                                     |
| **Hậu điều kiện**                       | Task được phân công theo phương án hoặc được khôi phục từ snapshot khi hoàn tác.                                                                                                                                        |
| **Luồng sự kiện chính**                 |                                                                                                                                                                                                                         |
| **Actor**                               | **Hệ thống**                                                                                                                                                                                                            |
| 1\. Chọn kết quả và xem trước tác động. | 1\. Kiểm tra quyền, trả từng dòng thay đổi, tải tuần này và tuần sau trước/sau khi áp dụng cùng previewToken.                                                                                                           |
| 2\. Xác nhận áp dụng.                   | 2\. Đối chiếu lại phương án với dữ liệu hiện tại, lưu snapshot assignee cũ, gán resource.user cho các Task.                                                                                                             |
| 3\. Theo dõi thông báo hoàn tất.        | 3\. Tính lại workload/tiến độ, ghi log và gửi thông báo.                                                                                                                                                                |
| 4\. Nếu cần, chọn hoàn tác.             | 4\. Khôi phục snapshot và cập nhật trạng thái kết quả.                                                                                                                                                                  |
| **Luồng thay thế**                      | Người dùng có thể chỉ xem hoặc so sánh kết quả mà chưa áp dụng.                                                                                                                                                         |
| **Luồng ngoại lệ**                      | Kết quả chưa hoàn tất, đã áp dụng hoặc thiếu quyền: từ chối thao tác. Có dòng không hợp lệ, phương án không đổi phân công nào hoặc dữ liệu đã đổi từ lúc xem trước: trả 409. Mọi trường hợp đều không đổi dữ liệu Task. |
| **Đối chiếu hiện thực**                 | optimization.routes.js, optimization.controller.js; /api/optimization/:id/apply, /:id/rollback, /:id/preview; optimizationPreview.service.js                                                                            |

Bảng 3-10 Đặc tả UC-TH06 – Áp dụng và hoàn tác phương án

<img src="./media/image21.png" style="width:6.10208in;height:7.14875in" />

Hình 3-19 Sơ đồ activity ACT06 – Áp dụng và hoàn tác phương án

<img src="./media/image22.png" style="width:6.10208in;height:5.30587in" />

Hình 3-20 Sơ đồ sequence SEQ05 – Áp dụng và hoàn tác tối ưu

### UC-TH07 – Quản lý và sinh công việc lặp

| **Mã use case**                                               | UC-TH07 (liên quan UC-06.11)                                                                                                                                                                                                  |
|---------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                              | Quản lý và sinh công việc lặp                                                                                                                                                                                                 |
| **Mô tả sơ lược**                                             | Định nghĩa mẫu công việc và quy tắc lặp để hệ thống tạo occurrence theo lịch.                                                                                                                                                 |
| **Actor chính**                                               | Quản lý của dự án đó / Quản trị viên                                                                                                                                                                                          |
| **Actor phụ**                                                 | Cron bên ngoài gọi job recurring-tasks                                                                                                                                                                                        |
| **Tiền điều kiện**                                            | Dự án còn hiệu lực; người thao tác có quyền tạo công việc trong dự án.                                                                                                                                                        |
| **Hậu điều kiện**                                             | Mẫu lặp được lưu; đến hạn, task mới được tạo và mốc chạy tiếp theo được cập nhật.                                                                                                                                             |
| **Luồng sự kiện chính**                                       |                                                                                                                                                                                                                               |
| **Actor**                                                     | **Hệ thống**                                                                                                                                                                                                                  |
| 1\. Nhập mẫu task và quy tắc lặp.                             | 1\. Kiểm tra lịch, dự án và dữ liệu mẫu.                                                                                                                                                                                      |
| 2\. Xem trước rồi xác nhận lưu.                               | 2\. Lưu RecurringTask và thời điểm nextRunAt.                                                                                                                                                                                 |
| 3\. Đến chu kỳ (cron gọi job mỗi giờ) hoặc kích hoạt Run now. | 3\. Khi cron gọi job: sinh Task cho mọi lượt đến hạn, kể cả lượt bị lỡ (tối đa 31), cập nhật lastRun/nextRun và ghi JobRun. Khi chọn Run now: tạo ngay một Task từ mẫu, không ghi JobRun.                                     |
| 4\. Xem kết quả chu kỳ.                                       | 4\. Hiển thị task đã sinh và trạng thái xử lý.                                                                                                                                                                                |
| **Luồng thay thế**                                            | Mẫu có thể được tạm dừng; chu kỳ bị tạm dừng sẽ không sinh task mới.                                                                                                                                                          |
| **Luồng ngoại lệ**                                            | Quy tắc lịch không hợp lệ hoặc dự án không còn khả dụng: bỏ qua lần sinh và ghi nhận lý do. Người dùng không phải Owner/Quản trị viên hay quản lý của dự án: hệ thống không hiện thao tác; nếu gọi thẳng API, server trả 403. |
| **Đối chiếu hiện thực**                                       | recurringTask.routes.js, internal.routes.js; /api/recurring-tasks, POST /api/internal/jobs/recurring-tasks                                                                                                                    |

Bảng 3-11 Đặc tả UC-TH07 – Quản lý và sinh công việc lặp

<img src="./media/image23.png" style="width:6.10208in;height:7.14875in" />

Hình 3-21 Sơ đồ activity ACT07 – Công việc lặp

<img src="./media/image24.png" style="width:6.10208in;height:5.35047in" />

Hình 3-22 Sơ đồ sequence SEQ08 – Sinh công việc lặp

### UC-TH08 – Nhận và đánh dấu thông báo

| **Mã use case**                               | UC-TH08 (liên quan UC-06.07, UC-06.08)                                                      |
|-----------------------------------------------|---------------------------------------------------------------------------------------------|
| **Tên use case**                              | Nhận và đánh dấu thông báo                                                                  |
| **Mô tả sơ lược**                             | Đưa sự kiện liên quan công việc đến đúng người nhận và đồng bộ trạng thái đã đọc.           |
| **Actor chính**                               | Thành viên                                                                                  |
| **Actor phụ**                                 | Socket.IO, người tạo sự kiện                                                                |
| **Tiền điều kiện**                            | Người nhận có tài khoản; sự kiện nghiệp vụ được phát sinh.                                  |
| **Hậu điều kiện**                             | Notification được lưu; client đang kết nối nhận sự kiện và trạng thái đã đọc được cập nhật. |
| **Luồng sự kiện chính**                       |                                                                                             |
| **Actor**                                     | **Hệ thống**                                                                                |
| 1\. Đăng nhập và kết nối kênh thời gian thực. | 1\. Xác thực token rồi cho client tham gia room user:id.                                    |
| 2\. Có sự kiện gán/cập nhật công việc.        | 2\. Lưu Notification và emit notification:new tới người nhận.                               |
| 3\. Mở danh sách thông báo.                   | 3\. Hiển thị badge/toast và nội dung trong phạm vi người dùng.                              |
| 4\. Chọn đánh dấu đã đọc.                     | 4\. Cập nhật isRead và đồng bộ trạng thái.                                                  |
| **Luồng thay thế**                            | Nếu client không trực tuyến, thông báo vẫn nằm trong cơ sở dữ liệu để xem sau.              |
| **Luồng ngoại lệ**                            | Kết nối không có JWT hợp lệ: không tham gia room; API thông báo vẫn yêu cầu xác thực.       |
| **Đối chiếu hiện thực**                       | notification.routes.js, notification.controller.js; /api/notifications                      |

Bảng 3-12 Đặc tả UC-TH08 – Nhận và đánh dấu thông báo

<img src="./media/image25.png" style="width:6.10208in;height:7.14875in" />

Hình 3-23 Sơ đồ activity ACT08 – Thông báo thời gian thực

<img src="./media/image26.png" style="width:6.10208in;height:5.42181in" />

Hình 3-24 Sơ đồ sequence SEQ03 – Thông báo thời gian thực

### UC-TH09 – Nhập công việc từ Excel

| **Mã use case**                                  | UC-TH09 (liên quan UC-03.15)                                                                                                         |
|--------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                 | Nhập công việc từ Excel                                                                                                              |
| **Mô tả sơ lược**                                | Chuyển các dòng trong workbook thành công việc thuộc dự án, kèm thống kê nhập; giá trị trường tùy chỉnh sai được báo theo số dòng.   |
| **Actor chính**                                  | Quản lý dự án / Quản trị viên                                                                                                        |
| **Actor phụ**                                    | Hệ thống nhập dữ liệu                                                                                                                |
| **Tiền điều kiện**                               | Người thao tác có quyền tạo task; file Excel đúng định dạng và dự án mục tiêu tồn tại.                                               |
| **Hậu điều kiện**                                | Các dòng công việc được nhập (không nhập dòng nào nếu có giá trị trường tùy chỉnh sai); hệ thống trả thống kê nhập.                  |
| **Luồng sự kiện chính**                          |                                                                                                                                      |
| **Actor**                                        | **Hệ thống**                                                                                                                         |
| 1\. Tải mẫu và chọn workbook.                    | 1\. Nhận file, đọc sheet và chuẩn hóa các cột.                                                                                       |
| 2\. Gửi yêu cầu nhập.                            | 2\. Kiểm tra dự án, quyền và từng dòng dữ liệu.                                                                                      |
| 3\. Xem trước các dòng đã đọc, sửa file nếu cần. | 3\. Trả danh sách dòng đã phân tích (bỏ qua dòng trống) để người dùng đối chiếu.                                                     |
| 4\. Xác nhận nhập.                               | 4\. Kiểm tra giá trị trường tùy chỉnh của mọi dòng, rồi mới tạo Task, tính lại dữ liệu liên quan và trả thống kê.                    |
| **Luồng thay thế**                               | Nếu một dòng có giá trị trường tùy chỉnh sai, hệ thống báo đúng số dòng và không nhập dòng nào; người dùng sửa workbook rồi gửi lại. |
| **Luồng ngoại lệ**                               | File không đọc được hoặc không có dòng công việc nào: không tạo task, trả thông báo lỗi.                                             |
| **Đối chiếu hiện thực**                          | task.routes.js, task.controller.js; /api/tasks/excel/import                                                                          |

Bảng 3-13 Đặc tả UC-TH09 – Nhập công việc từ Excel

<img src="./media/image27.png" style="width:6.10208in;height:7.14875in" />

Hình 3-25 Sơ đồ activity ACT09 – Nhập công việc từ Excel

<img src="./media/image28.png" style="width:6.10208in;height:5.28862in" />

Hình 3-26 Sơ đồ sequence SEQ07 – Import Excel công việc

### UC-TH10 – Xem dashboard, báo cáo và xuất dữ liệu

| **Mã use case**                      | UC-TH10 (liên quan UC-06.04–UC-06.06)                                                              |
|--------------------------------------|----------------------------------------------------------------------------------------------------|
| **Tên use case**                     | Xem dashboard, báo cáo và xuất dữ liệu                                                             |
| **Mô tả sơ lược**                    | Tổng hợp chỉ số dự án, công việc, utilization và xu hướng workload theo quyền truy cập.            |
| **Actor chính**                      | Quản lý dự án / Quản trị viên                                                                      |
| **Actor phụ**                        | Thành viên (dữ liệu cá nhân)                                                                       |
| **Tiền điều kiện**                   | Người dùng đăng nhập; dữ liệu dự án/công việc đã có trong phạm vi nhìn thấy.                       |
| **Hậu điều kiện**                    | Dashboard/báo cáo hiển thị số liệu theo bộ lọc; dữ liệu có thể xuất theo chức năng hỗ trợ.         |
| **Luồng sự kiện chính**              |                                                                                                    |
| **Actor**                            | **Hệ thống**                                                                                       |
| 1\. Chọn khoảng thời gian và bộ lọc. | 1\. Xác định phạm vi dữ liệu theo vai trò và quyền dự án.                                          |
| 2\. Mở dashboard hoặc báo cáo.       | 2\. Tổng hợp KPI task, dự án, utilization và xu hướng tải.                                         |
| 3\. Xem biểu đồ và ngoại lệ.         | 3\. Trả số liệu/biểu đồ chỉ trong phạm vi được phép.                                               |
| 4\. Chọn xuất dữ liệu.               | 4\. Sinh CSV theo đúng bộ lọc trên mọi trang hoặc mở chế độ in/lưu PDF.                            |
| **Luồng thay thế**                   | Nếu bộ lọc không có dữ liệu, giao diện hiển thị trạng thái rỗng thay vì số liệu của phạm vi khác.  |
| **Luồng ngoại lệ**                   | API lỗi hoặc phiên hết hạn: hiển thị lỗi, không xuất dữ liệu chưa xác thực.                        |
| **Đối chiếu hiện thực**              | analytics.routes.js, analytics.controller.js; /api/analytics/dashboard, /api/analytics/performance |

Bảng 3-14 Đặc tả UC-TH10 – Xem dashboard, báo cáo và xuất dữ liệu

<img src="./media/image29.png" style="width:6.10208in;height:7.14875in" />

Hình 3-27 Sơ đồ activity ACT10 – Báo cáo và xuất dữ liệu

<img src="./media/image30.png" style="width:6.10208in;height:5.1386in" />

Hình 3-28 Sơ đồ sequence SEQ09 – Tải dashboard và báo cáo

### UC-TH11 – Xem lịch, Gantt và đường găng

| **Mã use case**                    | UC-TH11 (liên quan UC-06.01, UC-06.02)                                                                             |
|------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                   | Xem lịch, Gantt và đường găng                                                                                      |
| **Mô tả sơ lược**                  | Trực quan hóa task theo ngày, tuần, tháng và quan hệ phụ thuộc trên Gantt.                                         |
| **Actor chính**                    | Thành viên / Quản lý dự án                                                                                         |
| **Actor phụ**                      | Bộ tính đường găng CPM                                                                                             |
| **Tiền điều kiện**                 | Người dùng có quyền xem dự án/công việc trong khoảng ngày đã chọn.                                                 |
| **Hậu điều kiện**                  | Lịch và Gantt hiển thị công việc, phụ thuộc, đường găng và slack trong phạm vi truy cập.                           |
| **Luồng sự kiện chính**            |                                                                                                                    |
| **Actor**                          | **Hệ thống**                                                                                                       |
| 1\. Chọn dự án và khoảng ngày.     | 1\. Truy vấn task và mốc thời gian theo phạm vi quyền.                                                             |
| 2\. Mở chế độ Calendar hoặc Gantt. | 2\. Nạp quan hệ phụ thuộc và các cạnh liên quan.                                                                   |
| 3\. Yêu cầu phân tích đường găng.  | 3\. Tính đường găng/slack từ mạng phụ thuộc (giao diện thực hiện, không gọi thêm API).                             |
| 4\. Xem kết quả trực quan.         | 4\. Hiển thị thanh công việc, phụ thuộc và điểm cần chú ý.                                                         |
| **Luồng thay thế**                 | Có thể chuyển giữa góc nhìn ngày, tuần, tháng mà không thay đổi dữ liệu gốc.                                       |
| **Luồng ngoại lệ**                 | Không có task trong bộ lọc: hiển thị lịch rỗng; quan hệ phụ thuộc không hợp lệ cần được xử lý trước khi phân tích. |
| **Đối chiếu hiện thực**            | task.routes.js, task.controller.js; /api/tasks theo bộ lọc dự án/khoảng ngày                                       |

Bảng 3-15 Đặc tả UC-TH11 – Xem lịch, Gantt và đường găng

<img src="./media/image31.png" style="width:6.10208in;height:5.27718in" />

Hình 3-29 Sơ đồ sequence SEQ10 – Lịch và Gantt

### UC-TH12 – Đánh giá năng lực hai chiều

| **Mã use case**                                                       | UC-TH12 (bổ sung sau bộ UML; liên quan UC-04.03)                                                                                                                                                                                                              |
|-----------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                                      | Đánh giá năng lực hai chiều                                                                                                                                                                                                                                   |
| **Mô tả sơ lược**                                                     | Nhân sự tự chấm mức kỹ năng kèm minh chứng; quản lý duyệt hoặc trả lại. Mức đã duyệt là đầu vào chính thức cho giao việc và tối ưu.                                                                                                                           |
| **Actor chính**                                                       | Thành viên (tự đánh giá) / Quản trị viên, Quản lý dự án (duyệt)                                                                                                                                                                                               |
| **Actor phụ**                                                         | Hệ thống thông báo                                                                                                                                                                                                                                            |
| **Tiền điều kiện**                                                    | Nhân sự đã có hồ sơ Resource liên kết với tài khoản; người duyệt quản lý nhân sự đó.                                                                                                                                                                          |
| **Hậu điều kiện**                                                     | Mức chính thức được cập nhật hoặc đề xuất bị trả lại; mọi bước được ghi vào lịch sử đánh giá và thông báo cho hai phía.                                                                                                                                       |
| **Luồng sự kiện chính**                                               |                                                                                                                                                                                                                                                               |
| **Actor**                                                             | **Hệ thống**                                                                                                                                                                                                                                                  |
| 1\. Mở Tự đánh giá năng lực, chấm mức 1–4 và ghi minh chứng.          | 1\. Đọc hồ sơ theo tài khoản đăng nhập, không lấy từ danh sách nhân sự.                                                                                                                                                                                       |
| 2\. Gửi đánh giá.                                                     | 2\. Lưu mức tự đánh giá như đề xuất, ghi lịch sử, thông báo cho các Quản trị viên và Quản lý dự án có nhân sự này trong phạm vi duyệt.                                                                                                                        |
| 3\. Người quản lý mở tab Chờ duyệt năng lực, đối chiếu và điều chỉnh. | 3\. Chỉ liệt kê nhân sự trong phạm vi duyệt, không gồm chính người duyệt. Quản trị viên (gồm Owner) duyệt cả công ty; Quản lý dự án duyệt cấp dưới trực tiếp, thành viên dự án mình quản lý hoặc tạo, và hồ sơ do mình tạo.                                   |
| 4\. Người quản lý duyệt hoặc trả lại kèm nhận xét.                    | 4\. Cập nhật mức chính thức khi duyệt, tăng số phiên bản đánh giá, thông báo nhân sự.                                                                                                                                                                         |
| **Luồng thay thế**                                                    | Đề xuất bị trả lại: nhân sự chỉnh mức hoặc minh chứng rồi gửi lại; mức chính thức giữ nguyên.                                                                                                                                                                 |
| **Luồng ngoại lệ**                                                    | Người duyệt không duyệt được bản tự đánh giá của chính mình (403); bản của Quản trị viên do Quản trị viên khác hoặc Owner duyệt. Hai người duyệt cùng lúc: lần ghi mang phiên bản cũ bị từ chối (409). Chưa có hồ sơ Resource: giao diện báo liên hệ quản lý. |
| **Đối chiếu hiện thực**                                               | resource.routes.js, resource.controller.js; GET /api/resources/me/evaluation, PUT /api/resources/my-evaluation, GET /api/resources/evaluations/pending, PUT /api/resources/:id/skills                                                                         |

Bảng 3-16 Đặc tả UC-TH12 – Đánh giá năng lực hai chiều

### UC-TH13 – Lưu trữ, nhân bản và tạo dự án từ mẫu

| **Mã use case**                             | UC-TH13 (bổ sung sau bộ UML; liên quan UC-03.02)                                                                                                                                                                    |
|---------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                            | Lưu trữ, nhân bản và tạo dự án từ mẫu                                                                                                                                                                               |
| **Mô tả sơ lược**                           | Quản lý vòng đời dự án: đưa dự án đã xong vào lưu trữ chỉ đọc, nhân bản dự án và dùng dự án mẫu.                                                                                                                    |
| **Actor chính**                             | Quản lý dự án / Quản trị viên                                                                                                                                                                                       |
| **Actor phụ**                               | Thành viên dự án                                                                                                                                                                                                    |
| **Tiền điều kiện**                          | Lưu trữ và mở lại: người thao tác là Owner/Quản trị viên hoặc người quản lý dự án, và dự án không còn việc mở hay việc lặp đang bật. Nhân bản và tạo từ mẫu: Quản trị viên hoặc Quản lý dự án bất kỳ trong công ty. |
| **Hậu điều kiện**                           | Dự án lưu trữ rời danh sách mặc định và thành chỉ đọc; bản sao hoặc dự án tạo từ mẫu có mọi ngày dời theo ngày bắt đầu mới.                                                                                         |
| **Luồng sự kiện chính**                     |                                                                                                                                                                                                                     |
| **Actor**                                   | **Hệ thống**                                                                                                                                                                                                        |
| 1\. Chọn Lưu trữ trên dự án đã hoàn tất.    | 1\. Kiểm tra việc mở và việc lặp; đánh dấu lưu trữ, chặn mọi thao tác ghi (409).                                                                                                                                    |
| 2\. Chọn Nhân bản và nhập ngày bắt đầu mới. | 2\. Sao chép nhóm việc, việc con, checklist, phụ thuộc, giờ ước tính; dời mọi ngày; bỏ người thực hiện.                                                                                                             |
| 3\. Chọn Lưu thành mẫu.                     | 3\. Tạo bản mẫu, loại khỏi danh sách việc, thống kê, analytics và tối ưu.                                                                                                                                           |
| 4\. Chọn Tạo dự án từ mẫu.                  | 4\. Sinh dự án mới với ngày dời theo ngày bắt đầu đã chọn, công việc chưa có người thực hiện; người quản lý thêm thành viên rồi chạy tối ưu để phân công.                                                           |
| **Luồng thay thế**                          | Có thể bỏ lưu trữ để mở lại dự án cho chỉnh sửa.                                                                                                                                                                    |
| **Luồng ngoại lệ**                          | Còn việc mở hoặc việc lặp đang bật: từ chối lưu trữ để tải nhân sự không đổi ngầm. Quản lý dự án lưu trữ hoặc mở lại dự án không do mình quản lý: từ chối (403).                                                    |
| **Đối chiếu hiện thực**                     | project.routes.js, project.controller.js; POST /api/projects/:id/archive, /:id/unarchive, /:id/duplicate                                                                                                            |

Bảng 3-17 Đặc tả UC-TH13 – Lưu trữ, nhân bản và tạo dự án từ mẫu

### UC-TH14 – Xem báo cáo kết quả theo người

| **Mã use case**                                                  | UC-TH14 (bổ sung sau bộ UML; liên quan UC-06.05)                                                                                              |
|------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| **Tên use case**                                                 | Xem báo cáo kết quả theo người                                                                                                                |
| **Mô tả sơ lược**                                                | Trả lời câu hỏi “kỳ này ai làm kịp việc” bằng số việc đúng hạn, trễ hạn, thất bại, quá hạn, chờ duyệt và số lần gia hạn của từng người.       |
| **Actor chính**                                                  | Thành viên (của tôi) / Người quản lý trực tiếp, ở bất kỳ vai trò nào (cấp dưới) / Owner, Quản trị viên (toàn công ty)                         |
| **Actor phụ**                                                    | Bộ tổng hợp analytics                                                                                                                         |
| **Tiền điều kiện**                                               | Người dùng đã đăng nhập và có quyền xem phân hệ báo cáo.                                                                                      |
| **Hậu điều kiện**                                                | Bảng kết quả theo người hiển thị cho kỳ đã chọn, trong phạm vi được phép.                                                                     |
| **Luồng sự kiện chính**                                          |                                                                                                                                               |
| **Actor**                                                        | **Hệ thống**                                                                                                                                  |
| 1\. Mở Báo cáo, chọn tab Kết quả theo người.                     | 1\. Mặc định kỳ là tháng này.                                                                                                                 |
| 2\. Chọn phạm vi: của tôi, cấp dưới trực tiếp hoặc toàn công ty. | 2\. Xác định tập người theo quan hệ quản lý trực tiếp (User.manager), áp dụng cho mọi vai trò; toàn công ty chỉ dành cho Owner/Quản trị viên. |
| 3\. Chọn kỳ báo cáo.                                             | 3\. Lọc công việc theo deadline trong kỳ; đúng hạn đo bằng completedAt so với hạn.                                                            |
| 4\. Xem bảng số liệu.                                            | 4\. Trả số liệu từng người; việc xong thiếu mốc thời gian và việc mở thiếu deadline được đếm riêng.                                           |
| **Luồng thay thế**                                               | Không có công việc trong kỳ: hiển thị trạng thái rỗng.                                                                                        |
| **Luồng ngoại lệ**                                               | Giao diện không hiện phạm vi Toàn công ty với người không phải Owner/Quản trị viên; nếu vẫn gọi API với phạm vi này, server trả 403.          |
| **Đối chiếu hiện thực**                                          | analytics.routes.js, analytics.controller.js; GET /api/analytics/performance                                                                  |

Bảng 3-18 Đặc tả UC-TH14 – Xem báo cáo kết quả theo người

## Sơ đồ lớp và đối chiếu hiện thực

Ba góc nhìn lớp được tách để người đọc phân biệt mô hình dữ liệu với cấu trúc backend và frontend. Sơ đồ mô hình miền cho thấy quan hệ dữ liệu; sơ đồ backend cho thấy đường đi qua điều khiển, phân quyền, dịch vụ và bộ giải; sơ đồ frontend cho thấy các thành phần giao diện và tầng gọi API.

| **Sơ đồ** | **Phạm vi**     | **Nhóm lớp/quan hệ trọng tâm**                                                                                                                 |
|-----------|-----------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| CLS-01    | Miền và dữ liệu | User–Project–Task–Resource; Department, TaskGroup, RecurringTask, OptimizationResult, Notification, RefreshToken, ActivityLog, CompanySetting. |
| CLS-02    | Backend         | Route/controller, middleware quyền, bộ giải CSP–GA, nhập Excel, MongoDB/Mongoose, Socket.IO và nhật ký hoạt động.                              |
| CLS-03    | Frontend        | App, ProtectedRoute, context xác thực/theme/socket, các trang nghiệp vụ, API client và i18n.                                                   |

Bảng 3-19 Phạm vi ba sơ đồ lớp của hệ thống

<img src="./media/image32.png" style="width:6.10208in;height:4.12452in" />

Hình 3-30 Sơ đồ class CLS01 – Mô hình miền và dữ liệu

<img src="./media/image33.png" style="width:6.10208in;height:2.34967in" />

Hình 3-31 Sơ đồ class CLS02 – Kiến trúc lớp backend

<img src="./media/image34.png" style="width:6.10208in;height:5.49361in" />

Hình 3-32 Sơ đồ class CLS03 – Kiến trúc lớp frontend

Các sơ đồ trong chương này được xuất từ dự án Visual Paradigm 10.0 ResourceAllocation_UML_MotKhung.vpp. Khi đọc bản điện tử có thể phóng to hình để kiểm tra thuộc tính, thông điệp và quan hệ; file .vpp đi kèm cho phép chỉnh sửa trực tiếp từng phần tử.

Sơ đồ CLS-01 được lập khi hệ thống có 12 mô hình. Ba mô hình bổ sung sau đó chưa có trên sơ đồ: WorkloadSnapshot (ảnh chụp tải của một nhân sự theo ngày, tham chiếu Resource và User, khóa duy nhất theo cặp nhân sự–ngày), JobRun (lịch sử mỗi lần chạy job định kỳ gồm tên job, trạng thái, thời điểm bắt đầu và kết thúc, kết quả; tự xóa sau 90 ngày) và Attachment (siêu dữ liệu tệp đính kèm của một công việc, tham chiếu Task và User). Ba mô hình này được thể hiện ở mô hình dữ liệu khái quát và danh mục collection của mục Thiết kế dữ liệu. Tương tự, thuộc tính collections = 12 của lớp MongooseModels trong CLS-02 và services = 12 của lớp DomainServices trong CLS-03 phản ánh thời điểm lập sơ đồ; hiện mã nguồn có 15 mô hình và 14 tệp dịch vụ miền ở phía client.

# CHƯƠNG 4 : HIỆN THỰC – KIỂM THỬ

## Môi trường và cấu trúc hiện thực

| **Thành phần**          | **Công nghệ**                                               | **Phiên bản trong project**               |
|-------------------------|-------------------------------------------------------------|-------------------------------------------|
| Web frontend            | React, Vite, Ant Design, Axios, React Router, Recharts, Lucide                | 18.3; 5.4; 6.6; 1.20; 6.26; 3.11; 1.88                |
| Backend                 | Node.js, Express, Socket.IO, Nodemailer                     | Node ≥ 20; 4.x; 4.8; 10.0                 |
| Dữ liệu                 | MongoDB, Mongoose                                           | 6 (Docker), 7.0 (thử nghiệm); 8.5                                  |
| Bảo mật                 | JWT, bcryptjs, Helmet, rate-limit, otplib, qrcode           | 9.0; 2.4; 8.3; 8.6; 13.6; 1.5             |
| Tệp và Excel            | multer, SheetJS xlsx                                        | 2.3; 0.20.3                               |
| Mobile (client thứ hai) | React Native, Expo, React                                   | 0.86; 57; 19.2                            |
| Kiểm thử                | node:assert, Vitest, Testing Library, jest-expo, Playwright | Vitest 2.1; jest-expo 57; Playwright 1.63 |

Bảng 4-1 Môi trường công nghệ

Repository được tổ chức theo mô hình monorepo gồm client, server, mobile, e2e và docs. Frontend chia page, component, context, service, i18n và utility. Backend chia route, controller, model, middleware, service, algorithm, analytics, config và utility. Thư mục e2e chứa bộ kiểm thử Playwright chạy trên database và cổng riêng. Cấu trúc này làm rõ ranh giới giữa giao diện, truy cập API, nghiệp vụ server và thuật toán.

## Hiện thực các mô-đun nghiệp vụ

### Xác thực, tài khoản và phiên đăng nhập

Đăng ký công khai tạo một công ty mới cùng tài khoản Owner và không cho gia nhập công ty đã có; tên công ty được giữ chỗ qua chỉ mục unique của CompanySetting để hai yêu cầu đồng thời không cùng nhận quyền Owner. Người dùng đăng nhập, đổi mật khẩu, cập nhật hồ sơ, bật xác thực hai lớp TOTP kèm 10 mã dự phòng, chọn loại thông báo nhận qua email, xem phiên đang hoạt động, thu hồi một phiên hoặc đăng xuất mọi thiết bị. Quản trị viên quản lý trạng thái, vai trò, quản lý trực tiếp, quyền ứng dụng và đặt lại mật khẩu. Access token có thời hạn ngắn; refresh token httpOnly giảm nguy cơ bị đọc bởi mã JavaScript độc hại. Chủ sở hữu công ty (Owner) có thêm các thao tác dành riêng: phong quản trị viên, cấp quyền quản trị ứng dụng, cấp quyền đặc biệt, tắt xác thực hai lớp của người khác và đổi email (hoặc người được Owner cấp quyền đặc biệt đổi email).

<img src="./media/image35.png" style="width:6.10208in;height:3.8138in" />

Hình 4-1 Giao diện Đăng nhập hệ thống trên môi trường triển khai

<img src="./media/image36.png" style="width:6.10208in;height:3.8138in" />

Hình 4-2 Giao diện Quản lý xác thực hai lớp (2FA TOTP) và Phiên đăng nhập đang hoạt động

Hình 4-1 và Hình 4-2 minh họa giao diện xác thực và quản trị bảo mật tài khoản thực tế. Sau khi đăng nhập qua email/mật khẩu, người dùng có thể kích hoạt xác thực hai lớp TOTP (tương thích Google Authenticator kèm 10 mã dự phòng một lần) và theo dõi, thu hồi từng phiên thiết bị đang hoạt động theo địa chỉ IP và dấu thời gian đăng nhập.

### Dự án, công việc và cộng tác

Mô-đun dự án hỗ trợ lọc, tìm kiếm, thành viên, allocation và chi tiết theo tab. Công việc hỗ trợ bảng/Kanban, Excel import, nhóm, công việc con, phụ thuộc chống chu trình, nhắc việc, nhân bản (mặc định chép cả tệp đính kèm), di chuyển giữa nhóm/dự án, nâng việc con thành việc độc lập hoặc hạ việc thành việc con, cập nhật hạn, bình luận, checklist, follower và báo cáo kết quả. Tiến độ dự án được tính lại khi dữ liệu công việc thay đổi. Dự án có vòng đời đầy đủ: lưu trữ (chỉ đọc, do Admin hoặc người quản lý dự án thực hiện, chỉ khi không còn việc mở và việc lặp đang bật), nhân bản với mọi ngày dời theo ngày bắt đầu mới, lưu thành mẫu, tạo dự án từ mẫu và chuyển đổi giữa dự án với phòng ban vận hành. Khi một nhân sự chuyển công tác, quản lý có thể bàn giao hàng loạt các dự án của người đó (thay người quản lý, hạ xuống thành viên, gỡ hoặc thay thành viên) sau bước xem trước. Danh sách dự án trả kèm số việc mở để màn Tối ưu hóa chọn sẵn dự án phù hợp.

<img src="./media/image37.png" style="width:6.10208in;height:3.8138in" />

Hình 4-3 Giao diện Tổng quan hệ thống (Dashboard điều hành thời gian thực)

<img src="./media/image38.png" style="width:6.10208in;height:3.8138in" />

Hình 4-4 Giao diện Quản lý danh sách dự án và thống kê phân bố trạng thái

<img src="./media/image39.png" style="width:6.10208in;height:3.8138in" />

Hình 4-5 Giao diện Chi tiết dự án, chỉ số tiến độ SPI và các tab quản trị dự án

<img src="./media/image40.png" style="width:6.10208in;height:3.8138in" />

Hình 4-6 Giao diện Quản lý công việc theo bảng kéo thả Kanban

Hình 4-3 đến Hình 4-6 thể hiện các màn hình điều phối dự án và công việc trọng tâm: Dashboard tổng hợp tức thời tiến độ dự án, tải theo phòng ban và cảnh báo trạng thái job định kỳ; trang Quản lý dự án và Chi tiết dự án theo dõi tiến độ kế hoạch so với thực tế (chỉ số SPI); trang Quản lý công việc hỗ trợ kéo thả thẻ trực tiếp trên bảng Kanban hoặc lọc theo phân hệ.

### Trường dữ liệu tùy chỉnh và tệp đính kèm

Mỗi dự án khai được các trường tùy chỉnh kiểu văn bản, số, ngày và chọn một, gắn vào thông tin công việc hoặc vào báo cáo kết quả nghiệm thu. Giá trị bám theo khóa cố định (key) nên đổi tên trường không mất dữ liệu. Trường xuất hiện trong form tạo/sửa việc, chi tiết việc, bộ lọc (với kiểu chọn một), cột CSV, mẫu Excel theo dự án và được đọc khi nhập. Nhân bản dự án chép cả định nghĩa lẫn giá trị; chuyển việc sang dự án khác thì bỏ giá trị.

Tệp đính kèm được tải lên tab Tệp của chi tiết công việc, tối đa 10 MB mỗi tệp và 20 tệp mỗi việc, chỉ nhận tài liệu, PDF, văn bản, ảnh và tệp nén. Nội dung lưu trên đĩa qua lớp fileStorage để có thể chuyển sang S3 mà không phải sửa controller; database chỉ giữ siêu dữ liệu. Quyền tải lên theo quyền bình luận; quyền xóa thuộc người tải lên, quản lý dự án hoặc quản trị viên. Khi ghi bản ghi lỗi, tệp vừa ghi được xóa để không thành tệp mồ côi. Khi nhân bản công việc, tệp được chép sang khóa lưu mới thành bản riêng, nên xóa tệp của bản sao không làm mất tệp của bản gốc. Ứng dụng mobile có cùng tab Tệp.

<img src="./media/image41.png" style="width:6.10208in;height:3.8138in" />

Hình 4-7 Giao diện Chi tiết công việc với các tab Thông tin, Checklist, Bình luận, Tệp đính kèm và Công việc con

Hình 4-7 minh họa ngăn kéo (Drawer) chi tiết công việc khi chọn một thẻ trên bảng Kanban, nơi tích hợp đồng bộ các trường dữ liệu tùy chỉnh theo dự án, danh sách kiểm tra (Checklist), luồng thảo luận, kho tệp đính kèm (tối đa 10 MB/tệp qua tầng lưu trữ fileStorage) và thao tác nộp/nghiệm thu kết quả.

### Nhân sự, đánh giá năng lực và phân tích tải

Hồ sơ Resource liên kết với User, chứa mã nhân viên tự sinh, phòng ban, chức danh, kỹ năng mức 1–4, năng lực tuần, FTE, đơn giá, trạng thái và các kỳ nghỉ. Người dùng tự quản lý lịch nghỉ của mình; quản lý có thể cập nhật dữ liệu trong phạm vi quyền. Workload trend trải số giờ theo ngày làm việc, xét FTE và lịch nghỉ rồi gộp theo tuần để phát hiện quá tải. Kỹ năng được cập nhật qua luồng đánh giá hai chiều: PUT /resources/:id từ chối trường skills, còn PUT /resources/:id/skills là một lần duyệt; số phiên bản đánh giá chặn hai lần duyệt ghi đè lên nhau. Tab Năng suất & Cân bằng tải tính tải theo kỳ do người dùng chọn (tối đa 366 ngày, theo giờ Việt Nam) và cho xem từng việc đóng góp bao nhiêu giờ. Khi capacity bằng 0 mà nhân sự vẫn có việc, utilizationRate trả 101 để người đó được xếp vào nhóm quá tải thay vì 0.

<img src="./media/image42.png" style="width:6.10208in;height:3.8138in" />

Hình 4-8 Giao diện Quản lý nhân sự và tab Năng suất & Cân bằng tải theo kỳ

Hình 4-8 thể hiện giao diện Quản lý nhân sự mở mặc định tại tab Năng suất & Cân bằng tải, cho phép người quản lý chọn kỳ tính tải (tuần này, tuần tới hoặc khoảng ngày tùy chọn theo múi giờ Việt Nam), phân loại trực quan nhóm nhân sự quá tải (\>100%), tải cân bằng (50%–85%) và còn công suất, đồng thời hỗ trợ xem chi tiết số giờ đóng góp của từng công việc.

### Lịch, Gantt, báo cáo và thông báo

Lịch hỗ trợ ba chế độ ngày, tuần và tháng. Gantt tính thời lượng, mốc, đồ thị phụ thuộc, chu trình và đường găng. Báo cáo tổng hợp utilization, burnout risk, phân bố trạng thái, số giờ và cho phép xuất dữ liệu. Khi giao việc hoặc thay đổi liên quan, server lưu Notification rồi phát sự kiện Socket.IO đến đúng phòng người dùng; giao hàng loạt được gộp thông báo theo người nhận để tránh spam. Màn Công việc xuất CSV theo đúng bộ lọc đang áp dụng và đi hết mọi trang; tiện ích CSV bọc các ô chuỗi trong ngoặc kép, chặn ô bắt đầu bằng = + - @ (hoặc ký tự tab, xuống dòng) để không thành công thức Excel và thêm BOM UTF-8. Bản in Gantt giữ trọn trục thời gian và màu thanh. Hệ thống gửi thêm thông báo khi công việc bị đánh Thất bại (kèm lý do) và khi đổi deadline (ngày cũ sang ngày mới) cho người thực hiện và người theo dõi.

<img src="./media/image43.png" style="width:6.10208in;height:3.8138in" />

Hình 4-9 Giao diện Lịch công việc trực quan theo chế độ Tháng / Tuần / Ngày

<img src="./media/image44.png" style="width:6.10208in;height:3.8138in" />

Hình 4-10 Giao diện Sơ đồ Gantt, mũi tên phụ thuộc và phân tích Đường găng (CPM)

<img src="./media/image45.png" style="width:6.10208in;height:3.8138in" />

Hình 4-11 Giao diện Báo cáo & Thống kê mức sử dụng nguồn lực (Resource Histogram & Burnout Risk)

Hình 4-9 đến Hình 4-11 minh họa bộ ba góc nhìn theo dõi tiến độ và phân tích tải: Lịch công việc phân bổ theo ngày trong tháng; Sơ đồ Gantt vẽ trục thời gian kèm mũi tên phụ thuộc và tùy chọn làm nổi bật Đường găng (CPM); màn hình Báo cáo & Thống kê nguồn lực hiển thị biểu đồ Resource Histogram, mức sử dụng (Utilization) và cảnh báo nguy cơ kiệt sức (Burnout Risk).

### Báo cáo kết quả theo người

Endpoint GET /analytics/performance trả cho từng người số việc đúng hạn, trễ hạn, thất bại, quá hạn, chờ duyệt và số lần gia hạn deadline trong kỳ (mặc định tháng này, lọc theo deadline). Đúng hạn đo bằng completedAt chứ không bằng thời điểm duyệt. Có ba phạm vi: của tôi, cấp dưới trực tiếp theo quan hệ quản lý và toàn công ty (chỉ Owner/Quản trị viên). Vì báo cáo dựa vào completedAt, mọi đường đổi trạng thái sang Hoàn thành, kể cả kéo thẻ Kanban, đều ghi mốc này; dữ liệu cũ được khôi phục bằng script migrate:completed-at.

<img src="./media/image46.png" style="width:6.10208in;height:3.8138in" />

Hình 4-12 Giao diện Báo cáo kết quả công việc theo người (đúng hạn, trễ hạn, quá hạn và số lần gia hạn)

Hình 4-12 thể hiện tab Kết quả theo người trong phân hệ Báo cáo, cho phép lọc theo ba phạm vi (Của tôi, Cấp dưới trực tiếp, Toàn công ty) và khoảng ngày deadline để thống kê chính xác số việc đúng hạn, trễ hạn, quá hạn, thất bại, chờ duyệt và số lần lùi hạn hoàn thành dựa trên dấu thời gian completedAt.

### Công việc lặp, job định kỳ và cấu hình công ty

RecurringTask lưu mẫu công việc và quy tắc lặp, hỗ trợ xem trước lịch sinh, kích hoạt ngay và quản lý vòng đời. Server không tự hẹn giờ: ba job recurring-tasks (mỗi giờ), workload-snapshot và daily-digest (mỗi ngày) được một cron bên ngoài gọi qua endpoint nội bộ khóa bằng JOB_SECRET. Một lần gọi sinh bù mọi lượt đến hạn (tối đa 31 lượt mỗi cấu hình) và gọi song song không sinh việc trùng. Ảnh chụp tải hằng ngày được đọc qua GET /api/analytics/workload-history; đây là tải đã ghi nhận, khác với xu hướng tải suy ra từ lịch hiện tại. Mỗi lần chạy ghi một JobRun; GET /api/jobs/status đánh dấu stale khi job chưa từng chạy hoặc quá hạn và Dashboard cảnh báo Owner/Quản trị viên. CompanySetting tập trung cấu hình tổ chức và ngày làm việc.

<img src="./media/image47.png" style="width:6.10208in;height:3.8138in" />

Hình 4-13 Giao diện Nhật ký hoạt động và truy vết kiểm toán hệ thống (Activity Logs & Audit Trail)

Hình 4-13 minh họa màn hình Nhật ký hoạt động (Activity Logs & Audit Trail), nơi ghi lại toàn bộ lịch sử thao tác quản trị, khởi tạo dự án, cập nhật công việc và chạy tối ưu hóa kèm địa chỉ IP và dấu thời gian phục vụ công tác kiểm toán, truy vết.

## Hiện thực bộ máy tối ưu hóa

### Genetic Algorithm

Lớp GeneticAlgorithm nhận danh sách task/resource và cấu hình. Quần thể được sinh trong miền hợp lệ nếu có; mỗi vòng lặp đánh giá fitness, sắp xếp, giữ elite, chọn cha mẹ theo tournament, lai ghép uniform và đột biến. Lịch sử hội tụ được lấy mẫu để hiển thị; kết quả cuối bao gồm assignments, fitness, workload variance, utilization, skill match, overallocation, total cost và execution time. Kết quả lưu thêm convergenceGeneration (thế hệ hội tụ 90%) và contextSwitches. Số thế hệ báo cáo là thế hệ dừng thật; trước bản sửa ngày 08/10/2026, trường này lấy mốc ghi lịch sử cuối (bội số của 10), làm sai số thế hệ trong các so sánh cũ.

### CSP Solver

CSPSolver xây đồ thị xung đột từ các cặp công việc phụ thuộc và chồng lịch. Miền được lọc bởi kỹ năng và lịch nghỉ, sau đó node consistency loại lựa chọn không đủ năng lực cho riêng công việc. AC-3 lan truyền trên đồ thị ràng buộc; backtracking dùng MRV để chọn biến và điểm ràng buộc mềm S1–S3 để xếp thứ tự ứng viên, kiểm H1 theo tuần, cập nhật workload tạm thời và hoàn tác khi nhánh thất bại. Bộ giải giới hạn 10 000 bước hoặc 30 giây; kết quả thất bại ghi rõ stopReason và exhaustive để phân biệt vô nghiệm với hết ngân sách. Trước bản sửa, chạm trần xong các tầng trên vẫn thử tiếp nên một lượt “10 000 bước” thực tế dừng ở khoảng 10 250 bước.

### Hybrid và vòng đời kết quả

Ở chế độ Hybrid, miền khả thi do CSP tạo được truyền vào GA. Kết quả ghi số cặp task–resource trước/sau lọc và số task phải mở lại miền. OptimizationResult trải qua các trạng thái running, completed hoặc failed; phương án hoàn thành có thể so sánh, xem trước, áp dụng và rollback. Màn xem trước (GET /api/optimization/:id/preview) liệt kê từng dòng giao mới, đổi người, giữ nguyên hoặc không hợp lệ, cùng tải tuần này và tuần sau của những người bị ảnh hưởng trước và sau khi áp dụng, kèm previewToken băm từ dữ liệu nguồn. POST /:id/apply trả 409 khi có dòng không hợp lệ, khi phương án không đổi phân công nào, hoặc khi previewToken không còn khớp vì công việc, lịch hay năng lực đã thay đổi từ lúc xem trước. Khi áp dụng, hệ thống gán assignee theo resource.user, gửi thông báo và ghi nhật ký. Quản lý dự án chạy, xem lịch sử, so sánh, áp dụng và hoàn tác trong phạm vi dự án mình quản lý; mọi lối vào đều kiểm dự án. Luật này áp dụng chung cho mọi thao tác quản lý dự án và công việc (services/projectAccess.js và middleware/taskAccess.js), không chỉ tối ưu hóa.

<img src="./media/image48.png" style="width:6.10208in;height:4.02568in" />

Hình 4-14 Giao diện Tối ưu hóa phân bổ nguồn lực, cấu hình trọng số Fitness và Xem trước thay đổi phân công

<img src="./media/image49.png" style="width:6.10208in;height:4.02568in" />

Hình 4-15 Giao diện Benchmark Studio – thực nghiệm đối chứng đa thuật toán

Hình 4-14 và Hình 4-15 thể hiện giao diện thực thi bộ máy tối ưu hóa và Benchmark Studio đối chứng thuật toán: người quản lý cấu hình tham số tiến hóa, trọng số bốn mục tiêu (Cân bằng tải 30%, Khớp kỹ năng 35%, Chi phí 15%, Quá tải 20%) và kiểm tra bảng Xem trước thay đổi phân công kèm biến động tải tuần này/tuần tới trước khi áp dụng; trong khi Experimental Benchmark Studio cho phép chạy đối chứng trực tiếp bốn giải thuật (Greedy, CSP Solver, GA và Hybrid CSP→GA) trên các tập dữ liệu chuẩn hoặc dữ liệu thực tế.

Greedy là mốc đối chứng: thuật toán xét việc có số giờ ước tính lớn trước, chấm ứng viên theo độ khớp kỹ năng và phần năng lực còn trống, trừ điểm khi vượt tải hoặc trùng lịch nghỉ. Ví dụ, hai người đều làm được giao diện nhưng chỉ một người biết SQL. Nếu giao việc giao diện cho người biết SQL trước, nhóm có thể thiếu người cho việc còn lại. CSP có thể ưu tiên việc SQL vì có ít ứng viên, còn GA đánh giá cả phương án theo bốn mục tiêu.

Khi đọc bảng đối chứng cần xét số việc đã gán trước khi so fitness. Skill Match là mức đáp ứng trung bình của các cặp việc–người. Công việc chưa khai báo kỹ năng được tính là khớp hoàn toàn. StdDev trong bảng đo độ lệch chuẩn của tổng giờ được giao, còn hàm fitness xét tải tuần cao điểm. Cột vi phạm trong Benchmark Studio hiện ghi 0 cố định cho Hybrid nên không đủ để kết luận phương án thỏa mọi ràng buộc.

## Chiến lược kiểm thử

Quá trình kiểm thử phần mềm được thiết kế và thực hiện xuyên suốt nhằm xác minh tính đúng đắn của các thuật toán tối ưu hóa phân bổ nguồn lực, kiểm chứng tính chặt chẽ của ma trận phân quyền đa tầng – đa công ty và đánh giá độ ổn định của hệ thống truyền thông thời gian thực. Hệ thống được kiểm chứng qua các cấp độ từ thấp đến cao: Kiểm thử đơn vị (Unit Testing) cho các thuật toán lõi và quy tắc nghiệp vụ thuần, Kiểm thử tích hợp (Integration Testing) cho luồng dữ liệu liên tầng và RESTful API/Socket.IO, Kiểm thử giao diện thành phần (Component & UI Testing) trên cả hai nền tảng Web và Mobile, cùng Kiểm thử hệ thống toàn trình (End-to-End System Testing) dựa trên các kịch bản người dùng thực tế.

### Chiến lược và môi trường kiểm thử

**Phương pháp kiểm thử:** Kết hợp giữa Kiểm thử hộp trắng (White-box Testing) đối với các hàm tính toán và thuật toán cốt lõi (Giải thuật di truyền GA, Bộ giải thỏa mãn ràng buộc CSP với AC-3/MRV/LCV, Bộ giải lai Hybrid CSP–GA, Thuật toán đường găng CPM trên biểu đồ Gantt, hàm chấm điểm kỹ năng có trọng số và phân bổ tải theo kỳ) và Kiểm thử hộp đen (Black-box Testing) đối với các giao diện lập trình ứng dụng RESTful API, cơ chế phân quyền theo vai trò – dự án, ranh giới phân lập dữ liệu đa công ty (Multi-tenant isolation) và hành vi tương tác trên giao diện người dùng.

**Công cụ và hạ tầng kiểm thử cô lập:** Để đảm bảo quá trình kiểm thử tự động có tính khả lập (reproducible) và tuyệt đối không làm biến đổi dữ liệu phát triển, dự án thiết lập bốn bộ công cụ kiểm thử chuyên biệt hoạt động trên các cổng và cơ sở dữ liệu tách biệt:

- **node:test & node:assert/strict (Backend Test Runner):** Thực thi tự động 50 bộ kiểm thử đơn vị và tích hợp API trên cơ sở dữ liệu kiểm thử riêng (resource_allocation_test) và cổng HTTP 5099. Trình chạy tests/run.mjs tự động nạp lại dữ liệu mẫu chuẩn (seeder.js) và dọn sạch thư mục tệp đính kèm tạm trước mỗi bộ kiểm thử.

- **Vitest 2.1 & React Testing Library (Web Frontend):** Thực thi 8 bộ kiểm thử logic thuần phía client và 25 tệp kiểm thử component giao diện React 18 / Ant Design 6 trong môi trường DOM giả lập (jsdom), kiểm chứng cả cơ chế làm mới token đơn luồng (single-flight refresh) và bảo vệ route theo quyền.

- **jest-expo 57 & React Native Testing Library (Mobile Client):** Kiểm thử 4 bộ quy tắc phân quyền và tính lịch dùng chung với Web cùng 11 tệp kiểm thử màn hình di động React Native / Expo.

- **Playwright 1.63 (Chromium End-to-End):** Điều khiển trình duyệt Chromium thật thực thi 13 tệp kịch bản toàn trình (95 bài kiểm thử) kết nối trực tiếp giữa Web Client (cổng 5174), Backend Server (cổng 5098) và cơ sở dữ liệu resource_allocation_e2e.

| **Lớp kiểm thử**          | **Phạm vi kiểm chứng**                                                                                                                                                                                   | **Quy mô và kết quả thực thi**                                           | **Trạng thái** |
|---------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------|----------------|
| Server: Đơn vị + API      | GA, CSP, Hybrid, scoring, REST API, phân quyền dự án/công việc, phân lập đa công ty, Socket.IO, job định kỳ, 2FA TOTP, ranh giới đăng ký & token, xem trước phương án, tệp đính kèm và trường tùy chỉnh. | 50/50 bộ đạt (2.723 ca kiểm thử, chạy lại ngày 07/12/2026).          | **Pass**       |
| Web: Logic + Component    | Đường găng Gantt/CPM, đa ngôn ngữ i18n, xuất CSV chống công thức độc, quy tắc quyền, trường tùy chỉnh; kiểm thử component bằng Vitest và Testing Library.                                                | 8/8 bộ logic (152/152 ca) và 27/27 file component (129/129 ca) đạt.      | **Pass**       |
| Mobile: Logic + Giao diện | Quy tắc quyền dùng chung với Web, tính lịch Gantt, phạm vi tối ưu, ô nhập trường tùy chỉnh; kiểm thử giao diện màn hình bằng jest-expo.                                                                  | 4/4 bộ logic (70/70 ca) và 11/11 file jest-expo (63/63 ca) đạt.          | **Pass**       |
| End-to-End (Playwright)   | 13 file kịch bản điều khiển trình duyệt Chromium thật kiểm thử xuyên suốt từ đăng nhập, dự án, Kanban, Gantt, tối ưu hóa đến thông báo Socket.IO.                                                        | 13/13 file kịch bản (95/95 bài kiểm thử toàn trình) đạt; lần chạy trọn bộ ngày 07/12/2026 mất 14,8 phút, trong đó 4 bài được chạy lại sau khi cập nhật nhãn giao diện cho khớp bản mới. | **Pass**       |
| Build Production          | Biên dịch, đóng gói và kiểm tra phân tách chunk ứng dụng Web bằng Vite 5.                                                                                                                                | Biên dịch thành công 4.254 module trong 49,5 giây, đo khi máy đang chạy song song các bộ kiểm thử khác (0 lỗi biên dịch).     | **Pass**       |

Bảng 4-2 Kết quả kiểm chứng

### Kiểm thử đơn vị (Unit Testing)

Mục tiêu của kiểm thử đơn vị là xác minh tính chính xác toán học và tính tất định của từng hàm xử lý logic tách biệt trước khi ghép nối vào tầng điều khiển HTTP. Nhóm tập trung kiểm thử sâu hai nhóm thành phần đóng vai trò "bộ não" của hệ thống:

- **Bộ giải tối ưu hóa phân bổ nguồn lực (CSPSolver, GeneticAlgorithm chạy trên miền do CSP lọc – chế độ Hybrid – và Scoring):** Sử dụng bộ kiểm thử tự động để kiểm chứng hàm chấm điểm khớp kỹ năng có trọng số trong khoảng \[0; 1\], quy tắc tính năng lực khả dụng theo tuần (Capacity = MaxCapacity × FTE), cơ chế lan truyền tính nhất quán cung AC-3 và thuật toán quay lui MRV/LCV trên đồ thị xung đột công việc. Đối với chế độ lai Hybrid, các ca kiểm thử khóa chặt việc bàn giao chính xác miền khả thi đã lọc từ CSP sang quần thể khởi tạo của GA, cơ chế tự động mở lại miền (tasksReopened) cho riêng công việc có miền rỗng để thuật toán không bị treo, cũng như phép đo chính xác thế hệ dừng thực tế (generations) và thế hệ đạt 90% mức cải thiện (convergenceGeneration).

- **Bộ tính toán Đường găng (CPM), Phân bổ tải theo kỳ và Xác thực hai lớp (Gantt, Workload Period, TwoFactor):** Kiểm chứng thuật toán tìm đường găng trên đồ thị mạng công việc có hướng với cả bốn loại quan hệ phụ thuộc (Finish-to-Start, Start-to-Start, Finish-to-Finish, Start-to-Finish), phát hiện chu trình phụ thuộc và lọc danh sách tiền nhiệm hợp lệ để ngăn người dùng tạo vòng lặp ngay trên giao diện. Các hàm tính tải theo kỳ được kiểm thử với các biên ngày nghỉ phép, hệ số FTE bằng 0, công việc trải dài qua nhiều tuần theo múi giờ Việt Nam (UTC+7) và cơ chế sinh/xác minh mã TOTP 6 chữ số kèm 10 mã dự phòng băm một chiều.

### Kiểm thử tích hợp và luồng dữ liệu (Integration Testing)

Kiểm thử tích hợp đảm bảo sự phối hợp chính xác và toàn vẹn dữ liệu giữa các tầng kiến trúc (Client/Mobile → REST API & Middleware Phân quyền → Bộ giải CSP–GA & Dịch vụ nghiệp vụ → Cơ sở dữ liệu MongoDB → Kênh thông báo thời gian thực Socket.IO và dịch vụ Email). Bảng 4-3 tổng hợp các kịch bản kiểm thử tích hợp trọng tâm của hệ thống.

| **STT** | **Chức năng kiểm thử**                             | **Quy trình thực hiện**                                                                                                                                            | **Tiêu chí đánh giá**                                                                                                                            | **Trạng thái** |
|---------|----------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|----------------|
| 1       | Xác thực đa lớp & xoay vòng phiên                  | Đăng nhập tài khoản bật 2FA → Xác minh TOTP cấp Access Token & cookie Refresh Token httpOnly → Gọi /api/auth/refresh xoay vòng token và giả lập phát lại token cũ. | Tách biệt hoàn toàn tempToken và accessToken; phát lại refresh token cũ ngoài thời gian ân hạn lập tức thu hồi toàn bộ chuỗi phiên.              | **Pass**       |
| 2       | Phân lập dữ liệu đa công ty (Multi-tenant)         | Đăng ký hai công ty độc lập; dùng JWT của công ty A truy vấn danh sách, thống kê hoặc chèn ID dự án, công việc, phòng ban, nhân sự của công ty B vào payload.      | Mọi truy vấn tự động khóa theo companyId của phiên; toàn bộ tham chiếu chéo công ty trong body và query đều bị chặn với mã 403/404.              | **Pass**       |
| 3       | Luồng tối ưu hóa Hybrid → Xem trước → Áp dụng      | Gửi yêu cầu POST /api/optimization/run/hybrid → Gọi GET /:id/preview lấy bảng so sánh tải kèm previewToken → Gọi POST /:id/apply và POST /:id/rollback.            | Lưu OptimizationResult; kiểm khớp previewToken chống áp dụng trên dữ liệu đã biến đổi (409); gán assignee, lưu snapshot hoàn tác và đồng bộ tải. | **Pass**       |
| 4       | Cập nhật Kanban & đồng bộ Socket.IO thời gian thực | Kéo thả thẻ công việc sang Chờ đánh giá / Hoàn thành, thêm bình luận và tải lên tệp đính kèm từ trình duyệt người thực hiện.                                       | Ghi nhận đúng mốc completedAt, tính lại tiến độ dự án và currentWorkload; đẩy sự kiện notification:new qua Socket.IO tới đúng room user:\<id\>.  | **Pass**       |
| 5       | Đánh giá năng lực nhân sự hai chiều                | Nhân sự gửi bản tự đánh giá kỹ năng kèm minh chứng → Người quản lý phê duyệt hoặc trả lại qua PUT /api/resources/:id/skills.                                       | Khóa phiên bản evaluationVersion chống ghi đè đồng thời; khi trả lại hoặc gửi lại vẫn bảo toàn mức kỹ năng đã phê duyệt trước đó.                | **Pass**       |
| 6       | Thực thi Job định kỳ & Ảnh chụp tải                | Gọi endpoint nội bộ POST /api/internal/jobs/:name (recurring-tasks, workload-snapshot, daily-digest) kèm header X-Job-Secret.                                      | Sinh bù đầy đủ các lượt việc lặp đến hạn (chống sinh trùng khi gọi song song), lưu bản ghi WorkloadSnapshot, JobRun và gửi email tổng hợp.       | **Pass**       |

Bảng 4-3 Kiểm thử tích hợp hệ thống (Integration Testing)

### Kiểm thử chức năng chính (Functional Test) và Kiểm thử quy trình (Process Test)

Ở cấp độ kiểm thử cao nhất, hệ thống được kiểm chứng thông qua các kịch bản quy trình nghiệp vụ khép kín (End-to-End Process Testing) mô phỏng chuỗi thao tác liên tiếp của nhiều vai trò người dùng trong cùng một tổ chức:

**1. Khởi tạo dự án và cấu trúc dữ liệu:** Quản lý dự án (PM) tạo dự án mới, khai báo các nhóm công việc (TaskGroup), cấu hình trường dữ liệu tùy chỉnh bắt buộc và thêm thành viên kèm tỷ lệ tham gia.

**2. Lập kế hoạch và nhập lô công việc:** PM nhập danh sách công việc từ tệp Excel theo mẫu dự án, thiết lập các yêu cầu kỹ năng (mức độ 1–4, trọng số) và mạng phụ thuộc chống chu trình; hệ thống tự động dựng biểu đồ Gantt và xác định đường găng CPM.

**3. Cập nhật năng lực và lịch nghỉ:** Các thành viên đăng ký kỳ nghỉ phép cá nhân và gửi bản tự đánh giá kỹ năng; người quản lý phê duyệt ma trận kỹ năng để làm đầu vào chuẩn cho bộ giải.

**4. Tối ưu hóa phân bổ bằng thuật toán Hybrid CSP–GA:** PM khởi chạy bộ giải Hybrid trong phạm vi dự án; CSP loại bỏ các nhân sự trùng lịch nghỉ, vượt năng lực tuần hoặc thiếu kỹ năng, sau đó GA tiến hóa tìm phương án tối ưu đa mục tiêu.

**5. Xem trước tác động, phê duyệt áp dụng và hoàn tác:** PM đối chiếu chênh lệch tải tuần này/tuần sau trên màn hình xem trước, xác nhận áp dụng phương án (kèm previewToken); hệ thống cập nhật người thực hiện, gửi thông báo thời gian thực qua Socket.IO và hỗ trợ hoàn tác về snapshot ban đầu nếu cần điều chỉnh.

**6. Cộng tác thực hiện và nghiệm thu kết quả:** Thành viên kéo thả thẻ Kanban, đính kèm tệp tài liệu, nộp báo cáo kết quả; PM nghiệm thu phê duyệt, hệ thống ghi nhận completedAt, giải phóng tải và tổng hợp vào báo cáo hiệu suất theo người.

## Kết quả kiểm thử hệ thống

Dưới đây là các bảng kết quả kiểm thử chi tiết theo từng kịch bản Test Case của các thuật toán cốt lõi và các phân hệ nghiệp vụ trọng yếu, trích xuất trực tiếp từ kết quả thực thi tự động trên mã nguồn hiện tại của hệ thống. Mỗi bảng chỉ trích các ca tiêu biểu của bộ kiểm thử tương ứng; tổng số ca của từng bộ nằm ở phần tổng hợp phía trên và toàn bộ ca nằm trong thư mục server/tests.

### Kết quả kiểm thử bộ giải ràng buộc CSP và chấm điểm kỹ năng (Backend Node.js)

<table>
<colgroup>
<col style="width: 10%" />
<col style="width: 12%" />
<col style="width: 18%" />
<col style="width: 11%" />
<col style="width: 22%" />
<col style="width: 17%" />
<col style="width: 7%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — BỘ GIẢI RÀNG BUỘC CSP &amp; CHẤM ĐIỂM KỸ NĂNG (BACKEND NODE.JS)</strong></p>
<p>Tổng: 86 test (57 CSP + 29 Scoring) • Đạt: 86 • Không đạt: 0 • Thời gian: 1,01s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_CSP01</strong></td>
<td>Điểm khớp kỹ năng có trọng số (H2)</td>
<td><p>1. Khởi tạo task yêu cầu 2 kỹ năng (Lv.4, weight=1.0 và weight=0.2).</p>
<p>2. Gọi computeSkillMatch với nhân sự đạt Lv.4 và Lv.1.</p></td>
<td>reqSkills: [{React, 4, w:1}, {SQL, 4, w:0.2}]; resSkills: [{React, 4}, {SQL, 1}]</td>
<td>Trọng số 1,0 đều → 0,625; hạ trọng số kỹ năng phụ xuống 0,2 → điểm tăng lên 0,875,</td>
<td>score(w=1.0) = 0.625; score(w=0.2) = 0.875 (khớp công thức).</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CSP02</strong></td>
<td>Quy đổi tải tuần so với Capacity × FTE (H1)</td>
<td><p>1. Tạo task 80h dồn trong 1 tuần và task 80h trải đều 4 tuần.</p>
<p>2. Gọi computePeakLoads rồi so với nhân sự có maxCapacity=40h, FTE=1,0.</p></td>
<td>Task A: 80h / 5 ngày; Task B: 80h / 20 ngày; capacity = 40h/tuần</td>
<td>Task A báo vượt tải tuần (80h &gt; 40h); Task B đạt (20h/tuần ≤ 40h), totalHours giữ 80h.</td>
<td>Task A: weekly=80h (quá tải); Task B: weekly=20h (hợp lệ).</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CSP03</strong></td>
<td>Đếm số lần chuyển ngữ cảnh dự án (S3)</td>
<td><p>1. Gán cho nhân sự R1 các công việc thuộc 3 dự án khác nhau và 1 việc không gắn dự án.</p>
<p>2. Gọi computeMetrics và đọc contextSwitches.</p></td>
<td>R1 nhận việc thuộc Project P1, P2, P3 và 1 task rời</td>
<td>Số lần chuyển ngữ cảnh = số dự án thừa = 3 - 1 = 2; việc không gắn dự án không tính.</td>
<td>contextSwitches = 2; task rời = 0.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CSP04</strong></td>
<td>Ràng buộc H4 — Hai việc phụ thuộc chồng lịch</td>
<td><p>1. Tạo Task A và Task B phụ thuộc nhau, khoảng ngày giao nhau.</p>
<p>2. Chạy CSPSolver.solve với 2 nhân sự R1, R2 rồi với 1 nhân sự R1.</p></td>
<td>Task B phụ thuộc Task A; lịch trùng 5 ngày; ngưỡng H2 = 0,5</td>
<td>Khi có 2 người: giao A→R1, B→R2; khi chỉ có 1 người: báo vô nghiệm do ràng buộc chặt.</td>
<td>2 người: A→R1, B→R2; 1 người: success=false, báo đúng lý do.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CSP05</strong></td>
<td>Ràng buộc H4 — Hai việc phụ thuộc nối tiếp</td>
<td><p>1. Tạo Task A (01–10/03) và Task B phụ thuộc A, bắt đầu đúng ngày A kết thúc (không chồng lịch).</p>
<p>2. Chạy CSPSolver.solve với 1 nhân sự duy nhất R1.</p></td>
<td>Task A: 01–10/03; Task B (FS từ A): 10–20/03; 1 nhân sự R1</td>
<td>Cho phép giao cả A và B cho cùng nhân sự R1; không báo vi phạm phụ thuộc.</td>
<td>A→R1, B→R1; violated = 0, satisfied = 1.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CSP06</strong></td>
<td>Cảnh báo vi phạm thứ tự ngày finish_to_start</td>
<td><p>1. Đặt ngày bắt đầu của Task B sớm hơn ngày kết thúc của tiền nhiệm Task A 5 ngày.</p>
<p>2. Chạy CSPSolver.solve và đọc constraintReport.</p></td>
<td>Task A kết thúc 10/03; Task B bắt đầu 05/03 (quan hệ FS)</td>
<td>Ghi nhận đúng 1 cảnh báo vi phạm thứ tự ngày (lệch 5 ngày) nhưng vẫn tìm phương án phân công.</td>
<td>violations=1 ('Task A → Task B bị vi phạm 5 ngày'); vẫn trả lời giải.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CSP07</strong></td>
<td>Ràng buộc H3 — Loại nhân sự trùng lịch nghỉ</td>
<td><p>1. Khai báo kỳ nghỉ phép cho R1 giao với Task A; thêm ca biên: kỳ nghỉ chạm đúng ngày bắt đầu của Task A.</p>
<p>2. Chạy CSPSolver.solve với R1 và R2 (ca biên chỉ có R1).</p></td>
<td>Task A: 05–15/03; R1 nghỉ 10–12/03; R2 sẵn sàng. Ca biên: Task A 10–15/03, R1 nghỉ 05–10/03</td>
<td>Loại R1 khỏi miền của Task A, giao Task A cho R2; ở ca biên, ngày chạm vẫn tính là bận (biên đóng) nên Task A không có người nhận.</td>
<td>A→R2; ca biên: success=false, infeasibleTasks = 1.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CSP08</strong></td>
<td>Ràng buộc H1 — Cộng dồn tải tuần trong Backtracking</td>
<td><p>1. Tạo 3 việc cùng tuần (mỗi việc 30h) và 2 nhân sự (mỗi người capacity 40h/tuần).</p>
<p>2. Chạy CSPSolver.solve.</p></td>
<td>3 task × 30h cùng tuần; R1 (40h), R2 (40h)</td>
<td>Mỗi người chỉ nhận được 1 việc (2 việc là 60h > 40h) nên việc thứ 3 không xếp được: vô nghiệm thật, chỉ backtracking phát hiện vì từng việc riêng lẻ đều vừa.</td>
<td>success=false, exhaustive=true; tách hai việc 30h sang hai tuần khác nhau thì xếp được.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CSP09</strong></td>
<td>Ràng buộc mềm S1/S3 — Ưu tiên kỹ năng &amp; cùng dự án</td>
<td><p>1. Hai ứng viên R1, R2 cùng thỏa H1–H4 nhưng R2 khớp kỹ năng cao hơn; thêm ca hai việc cùng dự án.</p>
<p>2. Chạy CSPSolver.solve với ngưỡng kỹ năng 0, chỉ còn thứ tự thử ứng viên (LCV) quyết định.</p></td>
<td>R1: React Lv.2 (khớp 67%); R2: React Lv.4 (khớp 100%); hai việc cùng dự án P</td>
<td>Điểm mềm S1+S2+S3 cao hơn cho R2 nên chọn R2; hai việc cùng dự án về cùng một người; người đang có tải cam kết cùng dự án được ưu tiên.</td>
<td>Việc A→R2; hai việc cùng dự án cùng một người; việc mới về người có tải cam kết dự án P.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CSP10</strong></td>
<td>Phân biệt vô nghiệm thật và chạm trần maxIterations</td>
<td><p>1. Chạy bài toán vô nghiệm thật (exhaustive).</p>
<p>2. Chạy bài toán có nghiệm với maxIterations = 1.</p></td>
<td>TH1: 3 việc 30h cùng tuần / 2 người 40h; TH2: 3 việc nhẹ / 2 người, maxIterations = 1</td>
<td>TH1: exhaustive=true, stopReason=null; TH2: exhaustive=false, stopReason='maxIterations'.</td>
<td>TH1: exhaustive=true, stopReason=null; TH2: exhaustive=false, câu báo "chưa tìm xong"; với maxIterations = 50 dừng khi iterations ≤ 51.</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-4 Kết quả kiểm thử bộ giải CSP và chấm điểm kỹ năng

### Kết quả kiểm thử thuật toán lai Hybrid CSP–GA và xem trước phương án

<table>
<colgroup>
<col style="width: 11%" />
<col style="width: 12%" />
<col style="width: 20%" />
<col style="width: 13%" />
<col style="width: 18%" />
<col style="width: 16%" />
<col style="width: 7%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — THUẬT TOÁN LAI HYBRID CSP–GA &amp; XEM TRƯỚC PHƯƠNG ÁN</strong></p>
<p>Tổng: 35 test (30 Hybrid + 5 Preview) • Đạt: 35 • Không đạt: 0 • Thời gian: 0,38s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_HYB01</strong></td>
<td>Bàn giao miền khả thi từ CSP sang GA</td>
<td><p>1. Tạo 4 công việc cùng yêu cầu React và 4 nhân sự (chỉ 2 người biết React).</p>
<p>2. Chạy GA với miền do CSP lọc (buildFeasibleDomains) và đọc domainReduction.</p></td>
<td>4 tasks × 4 resources (16 cặp tổng); chỉ R0, R2 đạt ngưỡng H2 = 0,5</td>
<td>CSP thu hẹp không gian từ 16 cặp xuống đúng 8 cặp khả thi; mọi phân công của GA chỉ nằm trong miền này.</td>
<td>restricted=true, totalPairs=16, feasiblePairs=8, tasksReopened=0.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HYB02</strong></td>
<td>Mở lại miền khi một công việc bị rỗng miền</td>
<td><p>1. Tạo 1 công việc yêu cầu kỹ năng không ai đạt và 1 công việc bình thường.</p>
<p>2. Chạy GA với miền do CSP lọc.</p></td>
<td>Task 1: miền CSP rỗng []; Task 2: miền [R0, R1]</td>
<td>GA không bị treo; mở lại toàn bộ nhân sự cho riêng Task 1 và ghi nhận tasksReopened = 1.</td>
<td>Cả 2 task đều được phân công; tasksReopened = 1.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_HYB03</strong></td>
<td>Ghi nhận chính xác thế hệ dừng và tốc độ hội tụ</td>
<td><p>1. Chạy GeneticAlgorithm với bài toán 1 việc × 1 người, không thể cải thiện nên dừng vì trì trệ ở thế hệ 3.</p>
<p>2. Đối chiếu trường generations và convergenceGeneration.</p></td>
<td>maxGenerations = 100, stagnationLimit = 3; 1 việc × 1 người</td>
<td>Trường generations báo đúng thế hệ dừng thật (3), không làm tròn lên bội số của 10; không cải thiện nên cg = 0; bài có cải thiện thì 1 ≤ cg ≤ generations.</td>
<td>generations = 3, convergenceHistory kết thúc ở 3, cg = 0; bài 12 việc × 4 người: cg nằm trong [0, generations].</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HYB04</strong></td>
<td>Benchmark Studio chạy cột Hybrid trên miền CSP</td>
<td><p>1. Gọi dịch vụ benchmark cho cả 3 chế độ GA, CSP, Hybrid.</p>
<p>2. Kiểm tra cấu hình miền truyền vào cột Hybrid.</p></td>
<td>2 việc × 4 nhân sự, mỗi việc chỉ 1 người đạt kỹ năng; ngưỡng mặc định 0,5</td>
<td>Cột Hybrid nhận miền đã lọc từ CSP ở ngưỡng 0,5 và trả đầy đủ convergenceGeneration, contextSwitches.</td>
<td>restricted=true, feasiblePairs = 2 trên 8 (giảm 75%); đầy đủ chỉ số hội tụ.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_HYB05</strong></td>
<td>Xem trước phương án — Tính chênh lệch tải 2 tuần</td>
<td><p>1. Phương án chuyển Task 8h (trải 2 tuần) từ nhân sự A sang nhân sự B.</p>
<p>2. Gọi buildOptimizationPreview.</p></td>
<td>Task 8h qua 7 ngày làm việc; chuyển từ Assignee A sang B</td>
<td>Tải của A giảm và tải của B tăng đúng số giờ tương ứng ở cả tuần này (2,29h) và tuần sau (5,71h).</td>
<td>Delta tải tuần 1 và tuần 2 của A và B khớp tuyệt đối (-/+2,29h, -/+5,71h).</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HYB06</strong></td>
<td>Xem trước phương án — Phân loại dòng thay đổi</td>
<td><p>1. Đưa vào phương án gồm việc giao mới, việc đổi người, việc giữ nguyên và việc gán cho người đang nghỉ.</p>
<p>2. Gọi buildOptimizationPreview.</p></td>
<td>4 tình huống: chưa có người, đổi người, giữ nguyên, nhân sự unavailable</td>
<td>Phân loại chính xác assigned, reassigned, unchanged và báo invalid khi nhân sự unavailable.</td>
<td>Gắn nhãn đúng assigned, reassigned, unchanged; blockedCount = 1 khi nhân sự unavailable; canApply=false khi không có gì thay đổi hoặc có dòng bị chặn.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_HYB07</strong></td>
<td>Chặn áp dụng khi công việc đã đóng hoặc bị xóa</td>
<td><p>1. Hoàn thành hoặc xóa 1 công việc nằm trong kết quả tối ưu.</p>
<p>2. Gọi preview/apply phương án đó.</p></td>
<td>Task trong phương án chuyển sang status='done' hoặc bị xóa</td>
<td>Báo dòng không hợp lệ và từ chối áp dụng (HTTP 409) để không ghi đè công việc đã hoàn tất.</td>
<td>canApply = false; POST /:id/apply trả mã 409 Conflict.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HYB08</strong></td>
<td>Khóa previewToken chống áp dụng dữ liệu cũ</td>
<td><p>1. Lấy previewToken từ GET /:id/preview.</p>
<p>2. Thay đổi estimatedHours hoặc capacity nhân sự rồi gọi POST /:id/apply với token cũ.</p></td>
<td>previewToken cũ sau khi estimatedHours của task tăng từ 8h lên 16h</td>
<td>Mã băm freshness token thay đổi; server phát hiện lệch token và trả lỗi 409 yêu cầu xem trước lại.</td>
<td>Token mới ≠ token cũ; POST /:id/apply trả 409 (stale previewToken).</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-5 Kết quả kiểm thử thuật toán Hybrid CSP–GA và xem trước phương án

### Kết quả kiểm thử thuật toán Đường găng CPM và Biểu đồ Gantt

<table style="width:100%;">
<colgroup>
<col style="width: 11%" />
<col style="width: 10%" />
<col style="width: 22%" />
<col style="width: 10%" />
<col style="width: 15%" />
<col style="width: 20%" />
<col style="width: 7%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — THUẬT TOÁN ĐƯỜNG GĂNG CPM &amp; BIỂU ĐỒ GANTT (CLIENT &amp; MOBILE)</strong></p>
<p>Tổng: 44 test • Đạt: 44 • Không đạt: 0 • Thời gian: 0,15s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_CPM01</strong></td>
<td>Tính thời lượng, mốc (Milestone) và ước lượng giờ</td>
<td><p>1. Gọi durationOf cho task 5 ngày, task cùng ngày và task thiếu ngày (estimatedHours=20h).</p>
<p>2. Kiểm tra cờ isMilestone.</p></td>
<td>Task A: 5 ngày; Task B: start=end; Task C: không ngày, 20h</td>
<td>Task A: duration=5; Task B: duration=0, isMilestone=true; Task C: ước lượng 3 ngày, isMilestone=false.</td>
<td>duration(A)=5; duration(B)=0 (milestone); duration(C)=3.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CPM02</strong></td>
<td>Đường găng trên chuỗi công việc tuần tự</td>
<td><p>1. Dựng chuỗi A (3 ngày) → B (5 ngày) → C (2 ngày) nối tiếp.</p>
<p>2. Gọi computeCriticalPath.</p></td>
<td>Chuỗi tuần tự A → B → C (3d, 5d, 2d)</td>
<td>Cả 3 công việc đều nằm trên đường găng (slack = 0); tổng độ dài dự án = 10 ngày; không có chu trình.</td>
<td>critical = {A, B, C}; length = 10; cyclic = false.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CPM03</strong></td>
<td>Hai nhánh song song — Chỉ nhánh dài là găng</td>
<td><p>1. Dựng đồ thị A (1d) rẽ 2 nhánh B (2d) và C (6d) cùng hội tụ về D (1d).</p>
<p>2. Gọi computeCriticalPath.</p></td>
<td>A(1d) → {B(2d), C(6d)} → D(1d)</td>
<td>Đường găng chỉ chứa [A, C, D] với độ dài 1+6+1 = 8 ngày; nhánh ngắn B có slack = 4 ngày.</td>
<td>critical = {A, C, D}; length = 8; B không găng.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CPM04</strong></td>
<td>Hỗ trợ 4 loại quan hệ phụ thuộc (FS, SS, FF, SF)</td>
<td><p>1. Thiết lập quan hệ start_to_start, finish_to_finish và start_to_finish giữa các cặp việc.</p>
<p>2. Tính đường găng và kiểm tra độ dài.</p></td>
<td>Các cặp công việc với type = FS / SS / FF / SF và loại lạ</td>
<td>Tính đúng mốc sớm/muộn cho từng loại quan hệ; loại không hợp lệ tự động rơi về mặc định finish_to_start.</td>
<td>FS: 3+5 = 8; SS: 5 (A và B cùng găng); FF: 6; SF: 4; loại lạ → FS (3+2 = 5); dạng phụ thuộc cũ (mảng id) cho kết quả y hệt FS.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CPM05</strong></td>
<td>Phát hiện chu trình phụ thuộc (Cycle Detection)</td>
<td><p>1. Tạo đồ thị có vòng lặp A → B → A (cả khi hai quan hệ khác loại: SS và FF).</p>
<p>2. Gọi computeCriticalPath.</p></td>
<td>Mạng phụ thuộc có chu trình khép kín A → B → A</td>
<td>Phát hiện chính xác chu trình (cyclic = true) và trả tập đường găng rỗng thay vì lặp vô hạn.</td>
<td>cyclic = true; critical = {}; không treo luồng.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_CPM06</strong></td>
<td>Lọc danh sách tiền nhiệm hợp lệ chống tạo vòng lặp</td>
<td><p>1. Với chuỗi A → B → C, mở hộp chọn tiền nhiệm cho công việc A.</p>
<p>2. Gọi invalidPredecessors(tasks, 'A').</p></td>
<td>Chuỗi A → B → C (B và C là hậu duệ trực tiếp/gián tiếp của A)</td>
<td>Loại chính A và toàn bộ hậu duệ (B, C) khỏi danh sách tiền nhiệm được phép chọn của A; với C chỉ loại C, với B loại B và C.</td>
<td>invalidPredecessors('A') = {A, B, C}; hai nhánh độc lập không loại nhau.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_CPM07</strong></td>
<td>Xử lý tiền nhiệm ngoài tập lọc và dữ liệu đã populate</td>
<td><p>1. Lọc danh sách công việc theo bộ lọc khiến tiền nhiệm nằm ngoài tập đang hiển thị.</p>
<p>2. Gọi computeCriticalPath.</p></td>
<td>Task có dependency trỏ tới ID ngoài mảng hoặc object đã populate</td>
<td>Tự động bỏ qua cạnh trỏ ra ngoài tập mà không ném lỗi; đọc đúng cả dạng ObjectId lẫn object.</td>
<td>Không lỗi runtime; tính đúng độ dài đường găng của tập hiện tại.</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-6 Kết quả kiểm thử thuật toán Đường găng CPM và Biểu đồ Gantt

### Kết quả kiểm thử Xác thực và xác thực hai lớp (2FA) và Phân lập đa công ty

<table style="width:100%;">
<colgroup>
<col style="width: 9%" />
<col style="width: 9%" />
<col style="width: 18%" />
<col style="width: 22%" />
<col style="width: 11%" />
<col style="width: 21%" />
<col style="width: 6%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — XÁC THỰC, BẢO MẬT 2FA &amp; PHÂN LẬP ĐA CÔNG TY (MULTI-TENANT)</strong></p>
<p>Tổng: 68 test • Đạt: 68 • Không đạt: 0 • Thời gian: 1,85s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_SEC01</strong></td>
<td>Đăng ký công khai chỉ tạo công ty mới &amp; Owner</td>
<td><p>1. Gửi 4 request POST /api/auth/register đồng thời với cùng tên công ty mới (một số có dấu cách thừa).</p>
<p>2. Kiểm tra chỉ mục unique và quyền Owner.</p></td>
<td>4 request song song cùng companyName (có hoặc không có dấu cách thừa)</td>
<td>Chỉ 1 request tạo được công ty và nhận quyền Owner; các request còn lại bị chặn bởi reservation duy nhất (409).</td>
<td>1 request trả 201 (Owner), 3 request trả 409; đúng 1 Owner, 1 Resource, 1 CompanySetting; request bị chặn không nhận token.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_SEC02</strong></td>
<td>Chặn dùng tempToken chờ 2FA làm Access Token</td>
<td><p>1. Đăng nhập tài khoản đã bật 2FA để nhận tempToken (purpose: 2fa_login).</p>
<p>2. Dùng tempToken gọi GET /api/auth/me.</p></td>
<td>Header Authorization: Bearer &lt;tempToken_2fa&gt;</td>
<td>Middleware protect từ chối token chờ 2FA với mã HTTP 401; chỉ chấp nhận sau khi verify TOTP.</td>
<td>GET /api/auth/me trả 401 (đổi mật khẩu và mở Socket.IO bằng tempToken cũng bị từ chối); verify TOTP xong, access token mới trả 200.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_SEC03</strong></td>
<td>Xác minh TOTP và tiêu hủy mã dự phòng (Backup Code)</td>
<td><p>1. Sinh secret TOTP và 10 mã dự phòng.</p>
<p>2. Dùng 1 mã dự phòng hai lần liên tiếp (consumeBackupCode).</p></td>
<td>Mã TOTP 6 số và mảng 10 backupCodes đã băm SHA-256</td>
<td>Lần 1 xác minh thành công và xóa mã dự phòng đó; lần 2 dùng lại cùng mã bị từ chối.</td>
<td>Lần 1: valid=true (còn 9 mã); Lần 2: valid=false.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_SEC04</strong></td>
<td>Xoay vòng Refresh Token &amp; thu hồi khi tái sử dụng</td>
<td><p>1. Gọi /api/auth/refresh để nhận cặp token mới.</p>
<p>2. Chờ qua thời gian ân hạn (1s trong test) rồi gửi lại refresh token cũ.</p></td>
<td>RefreshToken cũ đã xoay vòng sau khoảng REFRESH_GRACE_SECONDS</td>
<td>Server phát hiện hành vi đánh cắp/tái sử dụng token và thu hồi toàn bộ chuỗi token (family) của phiên đó.</td>
<td>Trả 401 (reason = reused); token mới trong cùng chuỗi cũng bị thu hồi, phải đăng nhập lại.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_SEC05</strong></td>
<td>Thu hồi phiên tức thời khi vô hiệu hóa tài khoản</td>
<td><p>1. Admin đổi trạng thái tài khoản nhân sự sang isActive=false.</p>
<p>2. Tài khoản đó gọi API hoặc làm mới token.</p></td>
<td>PUT /api/auth/users/:id/status { isActive: false }</td>
<td>Thu hồi toàn bộ RefreshToken đang hoạt động của tài khoản bị khóa và ngắt Socket.IO đang mở; mọi kết nối tiếp theo đều bị chặn.</td>
<td>PUT trả 200; socket đang mở bị ngắt ngay; token cũ không mở được socket mới (Authentication error).</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_SEC06</strong></td>
<td>Phân lập đa công ty trên Dự án, Công việc, Nhân sự</td>
<td><p>1. Dùng tài khoản Admin của Công ty A gọi GET/PUT/DELETE tới bản ghi của Công ty B.</p>
<p>2. Kiểm tra bộ lọc danh sách và thống kê.</p></td>
<td>Token Công ty A; ID dự án/công việc/nhân sự của Công ty B</td>
<td>Không rò rỉ bất kỳ bản ghi hay con số thống kê nào của Công ty B sang Công ty A.</td>
<td>Danh sách chỉ chứa dữ liệu Công ty A; truy cập bằng ID của Công ty B đều trả 403 (bộ kiểm thử chỉ chấp nhận 403).</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_SEC07</strong></td>
<td>Chặn chèn ID chéo công ty trong Body và Query</td>
<td><p>1. Công ty A gửi POST /api/tasks hoặc /api/projects kèm assignedTo/departmentId thuộc Công ty B.</p>
<p>2. Kiểm tra phản hồi.</p></td>
<td>Payload tạo task/project tại Công ty A chứa ObjectId của Công ty B</td>
<td>Tầng kiểm tra tham chiếu phát hiện ID không thuộc Công ty A và từ chối (mã 4xx) hoặc không lưu ID đó vào bản ghi.</td>
<td>Request bị từ chối (4xx) hoặc bản ghi trả về không chứa ID của Công ty B (kiểm task, subtask, checklist, người theo dõi, giao lại hàng loạt).</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-7 Kết quả kiểm thử Xác thực và xác thực hai lớp (2FA) và Phân lập đa công ty

### Kết quả kiểm thử Phân quyền dự án, Luồng công việc và Cộng tác

<table>
<colgroup>
<col style="width: 10%" />
<col style="width: 11%" />
<col style="width: 17%" />
<col style="width: 18%" />
<col style="width: 17%" />
<col style="width: 16%" />
<col style="width: 7%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — PHÂN QUYỀN DỰ ÁN, LUỒNG CÔNG VIỆC &amp; CỘNG TÁC</strong></p>
<p>Tổng: 84 test • Đạt: 84 • Không đạt: 0 • Thời gian: 2,14s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_WF01</strong></td>
<td>Ranh giới quyền Quản lý dự án (PM) theo từng dự án</td>
<td><p>1. PM1 (quản lý Dự án 1, chỉ là thành viên ở Dự án 2) gọi API sửa/xóa/lưu trữ Dự án 2.</p>
<p>2. Gọi trên Dự án 1.</p></td>
<td>User có role='pm', là manager của P1 nhưng chỉ là member của P2</td>
<td>Trên P2: bị chặn (403) như thành viên thường; trên P1: toàn quyền sửa, thêm thành viên và chạy tối ưu.</td>
<td>Thao tác quản trị trên P2 trả 403; trên P1 trả 200 OK.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_WF02</strong></td>
<td>Chặn người thực hiện tự phê duyệt kết quả công việc</td>
<td><p>1. Người thực hiện (assignee) đồng thời nằm trong danh sách reviewers của dự án nộp báo cáo kết quả.</p>
<p>2. Tự gọi POST /api/tasks/:id/review.</p></td>
<td>req.user._id === task.assignee (dù có tên trong reviewConfig.reviewers)</td>
<td>Hệ thống từ chối tự duyệt (403 Forbidden); bắt buộc PM hoặc người đánh giá khác phê duyệt.</td>
<td>canApproveReview = false; POST /api/tasks/:id/review trả 403; người thực hiện cũng không tự chuyển sang done qua PATCH /status (400).</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_WF03</strong></td>
<td>Đồng bộ mốc completedAt trên mọi đường đổi trạng thái</td>
<td><p>1. Kéo thẻ Kanban hoặc gọi PATCH /api/tasks/:id/status sang 'done'.</p>
<p>2. Đổi ngược về 'in_progress'.</p></td>
<td>Task chuyển trạng thái sang 'done' rồi mở lại 'in_progress'</td>
<td>Khi sang 'done': tự động gán completedAt và progress=100; khi mở lại: xóa completedAt về null.</td>
<td>Sang done: completedAt=Date, progress=100; mở lại: completedAt=null.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_WF04</strong></td>
<td>Kiểm tra trường dữ liệu tùy chỉnh bắt buộc của dự án</td>
<td><p>1. Khai báo trường tùy chỉnh bắt buộc (required=true, kiểu number/select) cho Dự án P1.</p>
<p>2. Tạo hoặc sửa công việc thiếu trường này hoặc sai kiểu.</p></td>
<td>Project có customField 'Kênh' (required=true, type='select') và 'Ngân sách' (type='number')</td>
<td>Từ chối tạo/sửa công việc (400 Bad Request) khi bỏ trống trường bắt buộc, chọn giá trị ngoài danh sách hoặc truyền số/ngày không hợp lệ.</td>
<td>Thiếu trường, không gửi customValues, giá trị ngoài lựa chọn, số hoặc ngày không hợp lệ, xóa giá trị trường bắt buộc đều trả 400; gửi đúng giá trị trả 201.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_WF05</strong></td>
<td>Nhân bản dự án và công việc kèm tệp đính kèm</td>
<td><p>1. Nhân bản công việc có tệp đính kèm.</p>
<p>2. Xóa tệp trên bản sao và kiểm tra tệp trên bản gốc.</p></td>
<td>POST /api/tasks/:id/duplicate { keepAttachments: true } (mặc định bật)</td>
<td>Tệp đính kèm được chép thành tệp riêng trên đĩa (storageKey mới, không lộ ra client); xóa tệp bản sao không mất tệp bản gốc.</td>
<td>POST /duplicate trả 201; số tệp trên đĩa tăng 1; xóa tệp bản sao trả 200, tải bản gốc vẫn 200 và đúng từng byte; keepAttachments=false thì bản sao không có tệp.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_WF06</strong></td>
<td>Chặn lưu trữ khi còn việc mở và đồng bộ lại tải khi xóa dự án</td>
<td><p>1. Tạo dự án P1 có 1 việc đang mở rồi gọi lưu trữ.</p>
<p>2. Đóng việc, lưu trữ lại; khi xóa dự án với force=true, server gọi syncResourceWorkload.</p></td>
<td>Dự án P1 có 1 việc mở; sau đó mọi việc đã đóng</td>
<td>Còn việc mở thì không lưu trữ được (409), nên tải nhân sự không đổi ngầm; khi dự án bị xóa, tải của các nhân sự liên quan được tính lại.</td>
<td>Còn việc mở → 409 (nêu rõ số việc); mọi việc đã đóng → 200, isArchived=true, có archivedAt.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_WF07</strong></td>
<td>Tạo và truy cập công việc con (Subtask) theo quyền</td>
<td><p>1. Thành viên được giao công việc cha tạo công việc con và cập nhật checklist.</p>
<p>2. Người ngoài dự án không có quyền gọi tạo việc con.</p></td>
<td>POST /api/tasks/:id/subtasks bởi assignee và bởi người ngoài dự án</td>
<td>Người thực hiện việc cha tạo được việc con; người ngoài dự án bị middleware canCreateSubtask chặn (403).</td>
<td>Assignee trả 201 Created; người ngoài dự án trả 403 Forbidden.</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-8 Kết quả kiểm thử Phân quyền dự án, Luồng công việc và Cộng tác

### Kết quả kiểm thử Đánh giá năng lực nhân sự, Tính tải theo kỳ và Báo cáo hiệu suất

<table style="width:100%;">
<colgroup>
<col style="width: 10%" />
<col style="width: 12%" />
<col style="width: 19%" />
<col style="width: 15%" />
<col style="width: 15%" />
<col style="width: 18%" />
<col style="width: 7%" />
</colgroup>
<thead>
<tr class="header">
<th colspan="7"><p><strong>BẢNG KẾT QUẢ KIỂM THỬ — ĐÁNH GIÁ NĂNG LỰC, TÍNH TẢI THEO KỲ &amp; BÁO CÁO HIỆU SUẤT</strong></p>
<p>Tổng: 26 test • Đạt: 26 • Không đạt: 0 • Thời gian: 0,24s</p></th>
</tr>
<tr class="odd">
<th><strong>Mã TC</strong></th>
<th><strong>Test Case</strong></th>
<th><strong>Các bước thực hiện</strong></th>
<th><strong>Dữ liệu đầu vào</strong></th>
<th><strong>Kết quả mong đợi</strong></th>
<th><strong>Kết quả thực tế</strong></th>
<th><strong>Trạng thái</strong></th>
</tr>
</thead>
<tbody>
<tr class="odd">
<td><strong>TC_HR01</strong></td>
<td>Phân bổ giờ công theo kỳ có xét FTE và ngày nghỉ</td>
<td><p>1. Tạo công việc 8h trải qua 7 ngày làm việc nằm giữa 2 tuần.</p>
<p>2. Tính tải tuần này và tuần tới bằng workloadInPeriod (ca FTE và ngày nghỉ kiểm riêng).</p></td>
<td>Task 8h qua 7 ngày làm việc (2 ngày tuần 1, 5 ngày tuần 2)</td>
<td>Giờ công phân bổ chính xác theo số ngày làm việc thực tế: tuần 1 nhận 2,29h, tuần 2 nhận 5,71h (tổng 8,00h).</td>
<td>week1 = 2.29h, week2 = 5.71h; tổng đóng góp khớp 8.00h.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HR02</strong></td>
<td>Tách biệt công việc chưa có lịch, đã hoàn thành và FTE=0</td>
<td><p>1. Giao việc không có ngày bắt đầu/kết thúc và việc đã hoàn thành cho nhân sự FTE=0.</p>
<p>2. Gọi tính tải theo kỳ.</p></td>
<td>Resource có FTE = 0; 1 task unscheduled, 1 task done, 1 task active</td>
<td>Năng lực định mức = 0; việc chưa xếp lịch và việc đã xong được tách riêng; utilizationRate = 101% (quá tải).</td>
<td>capacity=0, noCapacity=true, workload=40h, unscheduled=80h (tách riêng), việc done không tính; utilizationRate=101%.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_HR03</strong></td>
<td>Bảo toàn mức kỹ năng đã duyệt khi trả lại hoặc gửi lại</td>
<td><p>1. Nhân sự đang có kỹ năng React ở mức đã duyệt Lv.2 gửi tự đánh giá lên Lv.4.</p>
<p>2. Quản lý trả lại (return) rồi nhân sự gửi lại.</p></td>
<td>Kỹ năng đã duyệt level=2; selfLevel nâng lên 4</td>
<td>Trong suốt thời gian chờ duyệt hoặc bị trả lại, mức kỹ năng chính thức phục vụ thuật toán vẫn giữ Lv.2; khi quản lý duyệt Lv.3, lịch sử ghi previousLevel=2 và approvedLevel=3.</td>
<td>Sau khi gửi: managerLevel=2; sau khi bị trả lại: level=2; duyệt xong: level=3; lịch sử giữ minh chứng 'Module A + test report'.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HR04</strong></td>
<td>Chặn tự phê duyệt năng lực và khóa phiên bản đồng thời</td>
<td><p>1. Người quản lý tự gọi PUT /api/resources/:id/manager-evaluation cho hồ sơ của chính mình (duyệt và trả lại).</p>
<p>2. Hai quản lý cùng gửi duyệt với cùng evaluationVersion.</p></td>
<td>TH1: reviewer === resource.user; TH2: 2 request cùng evaluationVersion</td>
<td>TH1: bị chặn 403; TH2: request thứ hai bị từ chối 409 Conflict do evaluationVersion đã tăng.</td>
<td>Tự duyệt trả 403; duyệt trùng phiên bản trả 409 Conflict.</td>
<td><strong>P</strong></td>
</tr>
<tr class="odd">
<td><strong>TC_HR05</strong></td>
<td>Thống kê tỷ lệ hoàn thành đúng hạn (onTimeRate)</td>
<td><p>1. Đưa vào 9 công việc thuộc đầy đủ các trạng thái (đúng hạn, trễ hạn, không mốc, thất bại, chờ duyệt, quá hạn, còn hạn).</p>
<p>2. Gọi summarizePerformance.</p></td>
<td>9 tasks: 2 đúng hạn, 1 trễ, 1 done không mốc, 1 failed, 1 review, 2 overdue, 1 open</td>
<td>5 nhóm trạng thái phủ kín 9 việc không chồng lấp; onTimeRate = 2 / (2 + 1) = 67% (bỏ việc thiếu mốc).</td>
<td>onTime=2, late=1, done=4, failed=1, overdue=2; onTimeRate=67%.</td>
<td><strong>P</strong></td>
</tr>
<tr class="even">
<td><strong>TC_HR06</strong></td>
<td>Đếm chính xác số lần lùi hạn hoàn thành (Extensions)</td>
<td><p>1. Thay đổi endDate của công việc: lùi ra sau 2 lần và kéo sớm lên 1 lần.</p>
<p>2. Kiểm tra chỉ số extensions trong báo cáo hiệu suất.</p></td>
<td>Lịch sử deadline: lùi +5 ngày, lùi +5 ngày, kéo sớm -2 ngày</td>
<td>Chỉ đếm những lần lùi hạn hoàn thành ra sau ngày cũ (extensions = 2); kéo hạn sớm lên không tính là gia hạn.</td>
<td>extensions = 2 (khớp quy tắc nghiệp vụ).</td>
<td><strong>P</strong></td>
</tr>
</tbody>
</table>

Bảng 4-9 Kết quả kiểm thử Đánh giá năng lực, Tính tải theo kỳ và Báo cáo hiệu suất

### Tổng hợp các lỗi nghiệp vụ phát hiện qua kiểm thử và rà soát chéo

Kiểm thử tự động và rà soát đối chiếu mã nguồn không chỉ xác nhận các luồng chức năng chuẩn mà còn giúp phát hiện sớm những lỗi nghiệp vụ tinh vi không làm hỏng giao diện hay trả mã lỗi 500. Bảng 4-10 liệt kê các lỗi tiêu biểu đã được phát hiện, khắc phục triệt để và bổ sung bài kiểm thử khóa hồi quy.

| **Lỗi phát hiện**                                                                                             | **Hậu quả nghiệp vụ trước khi sửa**                                                                                      | **Commit khắc phục** |
|---------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------|----------------------|
| Cột Hybrid của Benchmark Studio truyền miền CSP vào constructor của GA nơi không đọc tham số này              | Cột Hybrid trong Benchmark Studio thực chất chạy GA thuần; số liệu so sánh cũ không phản ánh việc thu hẹp miền.          | 1c73ee0              |
| GA báo số thế hệ theo mốc ghi lịch sử (bội số của 10) thay vì thế hệ dừng thực tế                             | Số thế hệ dừng trong bảng đối chiếu cũ (119 và 90) bị làm tròn sai lệch so với quá trình tiến hóa thật.                  | 1c73ee0              |
| CSP báo vô nghiệm khi chỉ vừa chạm ngưỡng maxIterations hoặc timeout                                          | Người dùng không phân biệt được bài toán vô nghiệm thật với trường hợp hết ngân sách tìm kiếm.                           | 72d31a4              |
| Bộ sinh dữ liệu Benchmark bốc kỹ năng công việc độc lập với kỹ năng của đội ngũ nhân sự                       | 26% công việc ở cỡ small không có nhân sự nào đạt ngưỡng H2 (0,5); khiến CSP giải được 0/30 bộ.                          | edd9847              |
| Công việc định kỳ chưa tự động kích hoạt và có nguy cơ sinh trùng khi hai tiến trình gọi song song            | Mẫu công việc lặp không tự sinh việc đúng hạn hoặc tạo bản ghi trùng lặp khi cron gọi chồng lấp.                         | 0bae0f4              |
| Kéo thẻ Kanban sang Hoàn thành không ghi nhận dấu thời gian completedAt                                       | Báo cáo hiệu suất theo người bị thiếu mốc hoàn thành để đối chiếu đúng hạn / trễ hạn.                                    | 152df0e              |
| Trang Công việc, Lịch và Gantt chỉ tải trang đầu tiên (50–100 bản ghi)                                        | Dự án quy mô lớn bị hiển thị thiếu công việc trên lịch/Gantt; bộ đếm thẻ Bị chặn bị sai lệch.                            | 51f0d5f              |
| Màn Tối ưu hóa trên Mobile gọi route cũ và nút Phê duyệt gửi lệch mã trạng thái                               | Chức năng chạy tối ưu và phê duyệt kết quả trên ứng dụng di động không hoàn tất được thao tác.                           | 86ae1db / 56d729e    |
| Nhân bản công việc có tệp đính kèm thiếu khóa storageKey riêng biệt                                           | Xóa tệp trên bản sao có nguy cơ làm mất tệp vật lý của công việc gốc trên ổ đĩa máy chủ.                                 | de0339b              |
| Server không kiểm tra phương án tối ưu có thực sự thay đổi phân công nào hay không                            | Áp dụng phương án trùng hệt phân công hiện tại vẫn đánh dấu 'Đã áp dụng' và khóa thao tác hoàn tác.                      | a86bf24              |
| Xóa hoặc lưu trữ dự án chưa kích hoạt tính lại currentWorkload; tạo việc chưa kiểm trường tùy chỉnh bắt buộc  | Tải nhân sự giữ nguyên số giờ của dự án đã xóa/lưu trữ; công việc tạo mới có thể bỏ sót trường bắt buộc.                 | 3d714c0 / 783ad8b    |
| Gửi lại bản tự đánh giá kỹ năng ghi đè mức kỹ năng đã duyệt; vô hiệu hóa tài khoản chưa thu hồi Refresh Token | Mức kỹ năng phục vụ tối ưu bị lệch khi đang chờ duyệt lại; tài khoản bị khóa vẫn làm mới được token cho tới khi hết hạn. | 95185ba / 783ad8b    |

Bảng 4-10 Một số lỗi tiêu biểu phát hiện nhờ kiểm thử và đã sửa

Bên cạnh đó, đợt rà soát chéo giữa đặc tả báo cáo và mã nguồn đã phát hiện, khắc phục triệt để các lỗ hổng phân quyền và toàn vẹn nghiệp vụ: chỉ Chủ sở hữu công ty (Owner) mới được cấp quyền đặc biệt đổi email (41d9fc6); chặn người duyệt tự phê duyệt bản đánh giá năng lực của chính mình (db2b875) hoặc người thực hiện tự duyệt kết quả công việc của mình qua API (b127a04); khóa chặt quy tắc Quản lý dự án (PM) chỉ có quyền quản trị trên chính dự án mình quản lý ở cả tầng dự án, thành viên, nhóm công việc, công việc con và tối ưu hóa (d7bacda, aa3aac3, 752c95b, 8ec776b); đồng thời bổ sung cơ chế đồng bộ tức thời tải nhân sự, cô lập phạm vi thống kê theo companyId và tự động khôi phục giao diện khi tải lại trang (F5) trên môi trường triển khai (b390ff2, 3d714c0, 95185ba, 783ad8b). Mọi bản sửa đều đi kèm ca kiểm thử tự động để ngăn lỗi tái phát.

## Thực nghiệm thuật toán

Thực nghiệm thứ nhất dùng bộ dữ liệu 20 công việc × 12 nhân sự, mỗi người chỉ thạo một kỹ năng (năm kỹ năng, chia cho 3, 3, 2, 2, 2 người; mỗi kỹ năng có 4 việc). CSP giảm số cặp có thể gán từ 240 xuống 48, tương đương giảm 80% không gian miền. Bảng dưới đây là kết quả trung bình 40 lần chạy mỗi chế độ, đo ngày 07/12/2026 bằng lệnh npm run measure:ga-hybrid (seed cố định).

| **Phương pháp** | **Fitness trung bình** | **Thế hệ dừng** | **Hội tụ 90% (thế hệ)** | **Nhận xét**                                                        |
|-----------------|------------------------|-----------------|-------------------------|---------------------------------------------------------------------|
| GA              | 0,8070                 | 90,3            | 16,9                    | Tự học tránh nhân sự thiếu kỹ năng nhưng tốn nhiều thế hệ           |
| Hybrid          | 0,8075                 | 59,3            | 9,2                     | Fitness như GA; dừng sớm hơn khoảng 34%, hội tụ nhanh hơn gần một nửa số thế hệ|

Bảng 4-11 So sánh GA và Hybrid

Trong kịch bản 20 việc và 12 nhân sự chuyên biệt này, GA và Hybrid đạt fitness tương đương (0,8070 và 0,8075). Hybrid dừng sau trung bình 59,3 thế hệ so với 90,3 của GA (giảm khoảng 34%) và đạt 90% phần cải thiện ở thế hệ 9,2 so với 16,9. Kết quả mô tả tốc độ hội tụ trên kịch bản đang xét.

Thực nghiệm thứ hai đo tác dụng của ràng buộc mềm S1/S3 trong CSP. Ba mươi bộ dữ liệu mỗi cỡ được sinh một lần với seed cố định bằng bộ sinh gắn kỹ năng theo vai trò (lệnh npm run measure:csp-soft), chạy cả bản cũ (chỉ xét chỗ trống) và bản mới trên cùng dữ liệu, rồi lấy trung bình trên những bộ mà cả hai bản cùng giải được. Số liệu đo lại ngày 07/12/2026 bằng mã nguồn hiện tại; bộ sinh lấy ngày chạy làm mốc cho lịch công việc, nên chạy vào ngày khác sẽ cho số hơi khác.

| **Cấu hình**       | **Khớp kỹ năng (%)** | **Chuyển ngữ cảnh** | **Fitness**   | **σ tải (giờ)** | **Giải được** |
|--------------------|----------------------|---------------------|---------------|-----------------|---------------|
| medium, ngưỡng 0,5 | 85 → 94              | 60,6 → 33,8         | 0,817 → 0,838 | 16,4 → 18,3     | 15 → 18/30    |
| small, ngưỡng 0,5  | 92 → 95              | 3,9 → 2,9           | 0,814 → 0,815 | 14,8 → 18,0     | 15 → 15/30    |
| medium, ngưỡng 0   | 30 → 93              | 60,6 → 34,4         | 0,633 → 0,836 | 15,7 → 16,5     | 25 → 30/30    |
| small, ngưỡng 0    | 38 → 87              | 4,3 → 3,4           | 0,643 → 0,800 | 12,5 → 14,4     | 29 → 30/30    |

Bảng 4-12 Tác dụng của ràng buộc mềm S1/S3 trong CSP (trước → sau)

Ràng buộc mềm nâng khớp kỹ năng và giảm gần một nửa số lần chuyển ngữ cảnh ở cỡ medium; fitness tăng ở cả bốn cấu hình. Cái giá là tải kém cân hơn (σ tăng 0,8–3,2 giờ), hệ quả trực tiếp của việc cân bằng tải không còn là tiêu chí duy nhất. Độ lệch tăng không gây quá tải vì H1 vẫn chặn vượt capacity theo tuần, và trọng số chỉ tác động khi chạy CSP riêng: Hybrid lấy miền của CSP chứ không lấy thứ tự, nên khi cần cân tải người dùng chọn GA hoặc Hybrid. Nhóm quyết định giữ nguyên trọng số.

Bộ sinh dữ liệu cũ bốc kỹ năng của người và của việc độc lập trong 15 kỹ năng, khiến 26% việc ở cỡ small không ai đạt ngưỡng H2 và CSP giải được 0/30 bộ ở ngưỡng 0,5. Bộ sinh mới gắn kỹ năng vào vai trò, mỗi việc thuộc vai trò của một người có thật trong đội, nên luôn có ít nhất một người khớp từ 2/3 trở lên; trong lần đo so sánh riêng hai bộ sinh (khác lần đo của bảng trên), số bộ CSP giải được ở ngưỡng 0,5 tăng từ 0/30 lên 16/30 (small) và từ 5/30 lên 19/30 (medium). Các bộ còn lại thất bại vì vô nghiệm thật do capacity (small) hoặc chạm trần 10 000 bước (medium).

### Ảnh hưởng của ngưỡng lọc kỹ năng

Để tách ảnh hưởng của bước lọc khỏi cấu hình tiến hóa, nhóm so sánh GA và Hybrid trên cùng 30 bộ dữ liệu ở mỗi quy mô. Hai phương pháp cùng sử dụng quần thể 80, tối đa 250 thế hệ, xác suất lai 0,80 và xác suất đột biến 0,10. Ngưỡng θ là mức khớp kỹ năng tối thiểu của một cặp việc–người tại bước lọc. Các số dưới đây trích từ dữ liệu thực nghiệm đã lưu.

Quy mô 20 việc, 5 người. Fitness trung bình của GA là 0,831. Với Hybrid, fitness lần lượt là 0,834, 0,827 và 0,812 ở các ngưỡng θ = 0, 0,25 và 0,5.

Quy mô 100 việc, 20 người. Fitness trung bình của GA là 0,699. Với Hybrid, fitness lần lượt là 0,695, 0,785 và 0,819 ở các ngưỡng θ = 0, 0,25 và 0,5.

Ở tập vừa, lọc bỏ các ứng viên thiếu kỹ năng giúp tăng điểm tổng hợp. Ở tập nhỏ, cùng ngưỡng 0,5 hạn chế lựa chọn cân bằng tải và làm giảm điểm trung bình. Thời gian Hybrid lưu trong thí nghiệm này chỉ bao gồm pha GA. Đo riêng trên 30 bộ dữ liệu benchmark mỗi cỡ (cùng bộ với Bảng 4-13), bước CSP lọc miền mất trung bình 0,9 ms ở cỡ small và 3,7 ms ở cỡ medium, nên độ trễ toàn quy trình chỉ cao hơn số ghi ở đây không đáng kể. Kịch bản và dữ liệu dùng để đối chiếu nằm trong thư mục docs/paper của kho mã nguồn (theta.js, theta.json và analyze.py).

### So sánh với quy tắc phân công thủ công (Greedy)

Thực nghiệm thứ ba đặt các phương pháp cạnh một mốc mô phỏng cách phân công thủ công: Greedy giao từng việc cho người có điểm khớp kỹ năng và năng lực còn trống cao nhất. Cả bốn phương pháp chạy trên cùng 30 bộ dữ liệu sinh ngẫu nhiên ở mỗi cỡ (lệnh npm run measure:baselines, chạy ngày 07/12/2026, ngày mốc dữ liệu 08/10/2026). Mỗi bộ có seed riêng nên chạy lại ra cùng kết quả; riêng thời gian chạy phụ thuộc máy (các đoạn dữ liệu được chạy song song trên máy 4 nhân nên cột thời gian chỉ có giá trị tham khảo). Quần thể GA có 80 cá thể, tối đa 250 thế hệ, xác suất lai 0,8 và xác suất đột biến 0,1; cột Hybrid dùng cùng các tham số này nên chênh lệch giữa hai cột chỉ do bước lọc miền. Số trung bình của CSP chỉ lấy trên những bộ nó giải được (22/30 bộ ở cỡ small, 17/30 bộ ở cỡ medium); ba phương pháp còn lại luôn gán đủ việc nên lấy trên cả 30 bộ.

| **Cỡ** | **Phương pháp**     | **Fitness** | **Khớp kỹ năng (%)** | **σ tải (giờ)** | **Người quá tải** | **Chuyển ngữ cảnh** | **Thời gian (ms)** |
|--------|---------------------|-------------|----------------------|-----------------|-------------------|---------------------|--------------------|
| small  | Greedy (mốc)        | 0,798       | 89,1                 | 15,1            | 0,07              | 4,3                 | 3                  |
| small  | CSP (giải 22/30 bộ) | 0,809       | 94,0                 | 17,4            | 0,00              | 3,0                 | 8                  |
| small  | GA                  | 0,827       | 86,7                 | 12,9            | 0,00              | 4,1                 | 2.461              |
| small  | Hybrid              | 0,811       | 94,0                 | 18,3            | 0,30              | 4,2                 | 1.383              |
| medium | Greedy (mốc)        | 0,858       | 95,4                 | 16,5            | 0,33              | 60,1                | 42                 |
| medium | CSP (giải 17/30 bộ) | 0,848       | 94,0                 | 18,5            | 0,12              | 34,9                | 66                 |
| medium | GA                  | 0,700       | 61,1                 | 38,3            | 1,63              | 58,7                | 19.857             |
| medium | Hybrid              | 0,817       | 91,9                 | 32,1            | 1,13              | 58,5                | 19.625             |

Bảng 4-13 So sánh Greedy, CSP, GA và Hybrid trên cùng bộ dữ liệu (trung bình 30 bộ mỗi cỡ)

Ở cỡ small, GA đạt fitness cao nhất (0,827), tiếp theo là Hybrid (0,811), CSP (0,809) và Greedy (0,798); chênh lệch giữa các phương pháp nhỏ. Ở cỡ medium, Greedy đạt 0,858, cao hơn CSP (0,848, nhưng chỉ giải được 17/30 bộ), Hybrid (0,817) và GA (0,700), với thời gian khoảng 42 ms so với khoảng 19,6 giây của Hybrid và 19,9 giây của GA. Hybrid cải thiện rõ so với GA thuần ở cỡ medium (0,817 so với 0,700; khớp kỹ năng 91,9% so với 61,1%) nhưng chưa vượt Greedy.

Như vậy, ở cỡ medium với cấu hình GA mặc định, quy tắc phân công thủ công mô phỏng bằng Greedy là một mốc khó vượt về fitness tổng hợp, còn ở cỡ small lợi thế rõ nhất của GA là cân bằng tải tốt hơn (σ tải 12,9 giờ so với 15,1 giờ của Greedy). Kết quả dựa trên 30 bộ dữ liệu mỗi cỡ với cấu hình GA mặc định; việc hiệu chỉnh tham số GA chưa được thực hiện và có thể thay đổi thứ hạng ở cỡ medium.

## Đánh giá kết quả và rủi ro kỹ thuật

| **Nội dung**         | **Đánh giá**                                                                                                                                                                                                                                           |
|----------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Độ bao phủ nghiệp vụ | Bao phủ chu trình từ lập dự án, công việc, nhân sự đến tối ưu, báo cáo và truy vết.                                                                                                                                                                    |
| Tính giải thích      | Phương án kèm skill match, tải, chi phí, quá tải và báo cáo ràng buộc.                                                                                                                                                                                 |
| Khả năng mở rộng     | Route-level lazy loading và module hóa tốt; controller còn gọi model trực tiếp; tệp lưu trên đĩa cục bộ và job cần cron bên ngoài.                                                                                                                     |
| Bảo mật              | Có token rotation, httpOnly cookie, Helmet, CORS, rate limit, validation và activity log.                                                                                                                                                              |
| Chất lượng           | Bốn lớp kiểm thử (50/50 bộ server với 2.723 ca; web gồm 8 bộ logic với 152 ca và 27 file component với 129 ca; mobile gồm 4 bộ logic với 70 ca và 11 file jest-expo với 63 ca; 95/95 bài e2e Playwright) đều đạt 100% sau đợt rà soát ngày 24/11/2026. |
| Thuật toán           | Giải gần đúng phù hợp quy mô đồ án; Hybrid hội tụ nhanh hơn GA, ràng buộc mềm cải thiện CSP; chưa chứng minh tối ưu toàn cục.                                                                                                                          |
| Khả năng tái lập     | Số đo thuật toán dùng seed cố định và script đo riêng; chạy lại cho ra cùng kết quả.                                                                                                                                                                   |

Bảng 4-14 Đánh giá hệ thống

# CHƯƠNG 5 : KẾT LUẬN

## Kết quả đạt được

Đồ án đã xây dựng được hệ thống quản lý luồng công việc đa dự án có khả năng tập trung dữ liệu dự án, công việc, nhân sự, kỹ năng, lịch nghỉ và mức sử dụng nguồn lực. Hệ thống cung cấp nhiều góc nhìn gồm dashboard, bảng, Kanban, lịch, Gantt và báo cáo; hỗ trợ phân quyền, thông báo thời gian thực, nhật ký hoạt động, đa ngôn ngữ và giao diện sáng/tối.

Hệ thống tích hợp GA, CSP và Hybrid vào quy trình đề xuất, xem trước, áp dụng và hoàn tác phân công. Trên kịch bản 20 việc và 12 nhân sự chuyên biệt, Hybrid đạt fitness tương đương GA (0,8075 so với 0,8070) và dừng sớm hơn GA khoảng 34% số thế hệ. Trong thực nghiệm kiểm soát tham số, bước lọc ở ngưỡng 0,5 nâng fitness trung bình trên tập vừa nhưng làm giảm điểm trên tập nhỏ. Vì vậy, lựa chọn phương pháp cần xét đồng thời quy mô, độ phù hợp kỹ năng và tải của từng nhân sự.

So với phiên bản báo cáo trước, hệ thống được hoàn thiện thêm chín giai đoạn: dự án loại team cho việc thường ngày của phòng ban, báo cáo kết quả theo người, xuất CSV và in Gantt, thông báo khi thất bại hoặc đổi deadline, vòng đời dự án (lưu trữ, nhân bản, mẫu), ràng buộc mềm và chỉ số hội tụ, job định kỳ với ảnh chụp tải, trường dữ liệu tùy chỉnh, đính kèm tệp, Gantt và kiểm thử giao diện trên mobile; cùng với đó là luồng đánh giá năng lực hai chiều và tải theo kỳ. Sau đó, lần gộp nhánh ngày 10/11/2026 bổ sung xác thực hai lớp TOTP, đăng ký công ty mới, tùy chọn email và email tổng hợp đầu ngày, xem trước tác động của phương án tối ưu, bàn giao dự án hàng loạt và giao diện làm việc mới, cùng đợt rà soát để cấu hình triển khai mặc định an toàn.

Về kỹ thuật phần mềm, project có cấu trúc client/server/mobile rõ ràng, API theo REST, mô hình dữ liệu Mongoose, refresh token có thể thu hồi, kiểm tra quyền theo vai trò và bản ghi, bộ test nhiều lớp và quy trình build production. Báo cáo đã được cập nhật dựa trực tiếp trên trạng thái mã nguồn hiện tại, khắc phục nhiều mô tả cũ không còn đúng.

## Hạn chế của đồ án

- Kết quả tối ưu là nghiệm gần đúng; GA không bảo đảm tối ưu toàn cục và nhạy với tham số/quy mô dữ liệu.

- Ràng buộc kỹ năng CSP dùng điểm tổng hợp ≥ 0,5, nên có thể chấp nhận nhân sự thiếu một kỹ năng nếu các kỹ năng khác bù điểm.

- AC-3 trên ràng buộc ≠ không phát hiện được mọi trường hợp vô nghiệm kiểu chuồng bồ câu; trên dữ liệu hiện tại all-different không lọc thêm được gì nên chưa được hiện thực. Lịch của công việc là dữ liệu cố định, thuật toán chưa đồng thời tối ưu thời gian.

- Chất lượng phương án phụ thuộc dữ liệu kỹ năng, effort, capacity và lịch nghỉ do người dùng nhập.

- Ứng dụng mobile mới có test giao diện cho 10/16 màn, và hộp chọn tệp cùng ô trường tùy chỉnh chưa được thử trên điện thoại thật.

- Frontend còn chunk chính khoảng 776 kB, vượt ngưỡng cảnh báo 500 kB; App.jsx dựng lại cả trang mỗi khi chuỗi truy vấn đổi nên trạng thái cục bộ của trang mất khi đổi bộ lọc hay tab qua URL; backend chưa tách tầng service nghiệp vụ hoàn chỉnh; triển khai quy mô lớn cần hàng đợi xử lý thuật toán và quan sát hệ thống tốt hơn.

- Ứng dụng mobile phủ ít hơn web: chưa có nhập/xuất Excel, bàn giao hàng loạt và bước nhập mã xác thực hai lớp (tài khoản đã bật xác thực hai lớp chưa đăng nhập được trên mobile); Gantt chỉ xem; trường tùy chỉnh chỉ khai báo được trên web.

- Trường tùy chỉnh mới có bốn kiểu (văn bản, số, ngày, chọn một), chưa có công thức và nhiều lựa chọn; việc con và việc lặp chưa kiểm trường bắt buộc.

- Tệp đính kèm lưu trên đĩa máy chủ và ba job định kỳ phụ thuộc cron bên ngoài; triển khai thiếu UPLOAD_DIR, JOB_SECRET hoặc cron thì tính năng không báo lỗi ngay mà chỉ được cảnh báo trên Dashboard.

- Server chỉ chạy đúng một instance: giới hạn tần suất và Socket.IO nằm trong bộ nhớ tiến trình, tệp đính kèm nằm trên đĩa của chính máy đó; muốn chạy nhiều instance cần kho dùng chung (ví dụ Redis cho rate limit và Socket.IO, S3 cho tệp).

- Ảnh chụp tải hằng ngày đã được job ghi lại nhưng chưa màn hình nào hiển thị; GET /api/analytics/workload-history hiện chưa có client gọi.

- Đánh giá năng lực hai chiều cần ít nhất hai người duyệt: nếu công ty chỉ có một Quản trị viên (là Owner), bản tự đánh giá năng lực của người này không có ai duyệt.

- Dự án chỉ có một người quản lý và không khai người đánh giá thì việc người quản lý tự làm không có ai duyệt, trừ Quản trị viên.

## Hướng phát triển

- Mở rộng mô hình thành bài toán đồng tối ưu người thực hiện, lịch bắt đầu/kết thúc và phụ thuộc; nghiên cứu NSGA-II hoặc tối ưu Pareto để không ép mọi mục tiêu vào một trọng số cố định.

- Bổ sung kỹ năng bắt buộc theo từng mục và cơ chế giải thích nguyên nhân một nhân sự bị loại khỏi miền; đo lại clique của đồ thị xung đột khi dữ liệu thật lớn hơn để quyết định có cần all-different.

- Xây dựng hàng đợi tác vụ nền cho benchmark/optimization, cache kết quả và giám sát thời gian, bộ nhớ, lỗi theo lần chạy.

- Đưa bốn lớp kiểm thử hiện có vào pipeline CI/CD, bổ sung kiểm thử tải và kiểm thử bảo mật; đặt ngưỡng chất lượng bắt buộc trước khi hợp nhất mã nguồn.

- Giảm bundle bằng tách nhỏ thành phần Ant Design, đo Core Web Vitals và tối ưu trải nghiệm mobile; đồng bộ thêm nghiệp vụ vào ứng dụng React Native.

- Chuyển lưu trữ tệp sang S3 (chỉ thay lớp fileStorage), đưa rate limit và Socket.IO sang Redis để chạy nhiều instance, bổ sung bước xác thực hai lớp cho mobile, bổ sung @mention, kiểu trường công thức và nhiều lựa chọn, audit bất biến, tích hợp lịch/nhân sự của bên thứ ba và nâng cấp react-router lên v7.

# TÀI LIỆU THAM KHẢO

\[1\] J. Błażewicz, J. K. Lenstra và A. H. G. Rinnooy Kan. Scheduling subject to resource constraints: classification and complexity. Discrete Applied Mathematics, 1983.

\[2\] R. Kolisch và S. Hartmann. Experimental investigation of heuristics for resource-constrained project scheduling. European Journal of Operational Research, 2006.

\[3\] H. W. Kuhn. The Hungarian method for the assignment problem. Naval Research Logistics Quarterly, 1955.

\[4\] J. H. Holland. Adaptation in Natural and Artificial Systems. University of Michigan Press, 1975.

\[5\] K. Deb. Multi-Objective Optimization Using Evolutionary Algorithms. Wiley, 2001.

\[6\] S. Russell và P. Norvig. Artificial Intelligence: A Modern Approach, 4th Edition. Pearson, 2020.

\[7\] Project Management Institute. A Guide to the Project Management Body of Knowledge (PMBOK Guide), 7th Edition. PMI, 2021.

\[8\] Atlassian. Jira Software Cloud Documentation. https://support.atlassian.com/jira-software-cloud/ (truy cập tháng 8/2026).

\[9\] Microsoft. Microsoft Project Documentation. https://support.microsoft.com/project (truy cập tháng 8/2026).

\[10\] Asana. Workload and Resource Management. https://asana.com/resources/resource-management (truy cập tháng 8/2026).

\[11\] Meta Open Source. React Documentation. https://react.dev/ (truy cập tháng 8/2026).

\[12\] MongoDB Inc. MongoDB Manual. https://www.mongodb.com/docs/manual/ (truy cập tháng 8/2026).

\[13\] OpenJS Foundation. Node.js Documentation. https://nodejs.org/docs/ (truy cập tháng 8/2026).

\[14\] OWASP Foundation. OWASP Application Security Verification Standard. https://owasp.org/www-project-application-security-verification-standard/ (truy cập tháng 8/2026).

\[15\] J.-C. Régin. A filtering algorithm for constraints of difference in CSPs. Proceedings of the Twelfth National Conference on Artificial Intelligence (AAAI-94), 1994.

\[16\] Google. OR-Tools Documentation. https://developers.google.com/optimization (truy cập tháng 12/2026).

# PHỤ LỤC

## A. Hướng dẫn cài đặt và chạy hệ thống

Yêu cầu Node.js từ phiên bản 20, MongoDB đang hoạt động và các biến môi trường phù hợp. Quy trình tham khảo:

1.  Cài dependency cho toàn bộ workspace bằng lệnh npm run install:all tại thư mục gốc.

2.  Sao chép .env.example thành .env; thiết lập NODE_ENV (development trên máy phát triển), MONGODB_URI, JWT_SECRET, CLIENT_URL và các biến email nếu sử dụng.

3.  Tạo dữ liệu mẫu bằng npm run seed --prefix server. Seed xóa sạch 14 collection của database mà MONGODB_URI trỏ tới, nên lệnh từ chối chạy khi NODE_ENV=production hoặc database không nằm trên máy này, trừ khi thêm -- --force; chỉ dùng trên cơ sở dữ liệu phát triển.

4.  Chạy đồng thời web và server bằng npm run dev; web mặc định ở cổng 5173, API ở cổng 5000.

5.  Kiểm tra build production bằng npm run build; chạy kiểm thử ở server, client và mobile, rồi chạy kiểm thử end-to-end bằng npm run test:e2e (tải trình duyệt một lần bằng npm run test:e2e:install).

6.  Khi triển khai: đặt NODE_ENV=production và JWT_SECRET; chạy sau reverse proxy thì đặt TRUST_PROXY bằng số lớp proxy; chạy HTTP thường thì đặt COOKIE_SECURE=false; đặt JOB_SECRET và cấu hình cron gọi ba job định kỳ; đặt UPLOAD_DIR vào thư mục được sao lưu, không bị xóa khi deploy lại; với dữ liệu có từ trước, chạy npm run migrate:completed-at (chạy khô trước, sau đó thêm -- --apply).

## B. Danh mục biến môi trường chính

| **Biến**            | **Mục đích**                                           | **Ghi chú**                                                                                                                                                                         |
|---------------------|--------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| PORT                | Cổng HTTP backend                                      | Mặc định 5000                                                                                                                                                                       |
| NODE_ENV            | Môi trường chạy                                        | Chỉ development/test mới nới cấu hình an toàn; bỏ trống hoặc ghi sai đều coi như production                                                                                         |
| MONGODB_URI         | Chuỗi kết nối MongoDB                                  | Nên tách database dev/test/prod                                                                                                                                                     |
| JWT_SECRET          | Khóa ký token                                          | Bắt buộc trừ khi NODE_ENV là development/test; không lưu khóa thật trong repository                                                                                                 |
| CLIENT_URL          | Danh sách origin được CORS chấp nhận                   | Có thể ngăn cách bằng dấu phẩy                                                                                                                                                      |
| AUTH_RATE_LIMIT_MAX | Giới hạn đăng nhập sai                                 | Mặc định 10/15 phút/IP (200 khi development/test)                                                                                                                                   |
| API_RATE_LIMIT_MAX  | Giới hạn request API                                   | Mặc định 1000/15 phút/IP                                                                                                                                                            |
| TRUST_PROXY         | Số lớp proxy (hoặc dải IP của proxy) đứng trước server | Cần khi chạy sau reverse proxy; giá trị true bị từ chối                                                                                                                             |
| COOKIE_SECURE       | Cờ secure của cookie refresh                           | Bỏ trống: bật trừ khi development/test; false cho triển khai HTTP nội bộ                                                                                                            |
| VITE_API_URL        | Base URL từ web đến API                                | Có thể dùng /api qua Vite proxy; khi API ở host/cổng khác phải đặt kèm VITE_SOCKET_URL (không có /api), nếu không thông báo thời gian thực không kết nối và giao diện không báo lỗi |
| JOB_SECRET          | Khóa gọi endpoint job nội bộ                           | Thiếu thì endpoint trả 503                                                                                                                                                          |
| UPLOAD_DIR          | Thư mục lưu tệp đính kèm                               | Mặc định server/uploads; phải được sao lưu                                                                                                                                          |

Bảng PL-1 Các biến môi trường chính

## C. Danh mục kiểm thử cần chạy trước nghiệm thu

| **Bước** | **Lệnh/hoạt động**                                                 | **Tiêu chí**                                                                                                                                        |
|----------|--------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------|
| 1        | Build web production                                               | Không có lỗi biên dịch                                                                                                                              |
| 2        | Kiểm thử logic và component client                                 | Tất cả ca đạt; không bỏ qua ca thất bại                                                                                                             |
| 3        | Khởi động MongoDB test và chạy server test                         | Cả 50 bộ đạt, gồm CSP, Hybrid, scoring, job, đánh giá năng lực, xác thực hai lớp và xem trước phương án                                             |
| 4        | Kiểm thử mobile (node thuần và jest-expo)                          | Tất cả ca đạt; thử tab Tệp và trường tùy chỉnh trên điện thoại thật                                                                                 |
| 5        | Kiểm thử end-to-end bằng Playwright                                | Trọn bộ đạt                                                                                                                                         |
| 6        | Kiểm thử thủ công theo vai trò Owner/Quản trị viên, PM, Thành viên | Đúng ranh giới quyền, luồng áp dụng/rollback và duyệt năng lực                                                                                      |
| 7        | Kiểm tra cấu hình triển khai                                       | Có NODE_ENV=production, JWT_SECRET, JOB_SECRET, cron cho ba job, UPLOAD_DIR và TRUST_PROXY nếu chạy sau proxy; /api/jobs/status không còn job stale |
| 8        | Rà soát tài liệu, mục lục, caption                                 | Ctrl+A, F9; không còn Error! Bookmark                                                                                                               |

Bảng PL-2 Danh sách kiểm tra trước nghiệm thu

## D. Ghi chú cập nhật mục lục trong Microsoft Word

Tài liệu chứa các trường tự động cho Mục lục, Danh mục hình ảnh và Danh mục bảng biểu. Khi mở file bằng Microsoft Word, chọn toàn bộ tài liệu bằng Ctrl+A, nhấn F9 và chọn Update entire table. Sau khi cập nhật, kiểm tra lại số trang, ngắt trang và mọi tham chiếu trước khi in hoặc nộp.

## E. Kết quả kiểm tra tương đồng bằng Turnitin

Bản PDF nộp ngày 01/12/2026 có độ tương đồng tổng thể 5%. Báo cáo đã loại danh mục tài liệu tham khảo và phần trích dẫn trực tiếp. Kết quả gắn với bản PDF của lần nộp này.

<img src="./media/image50.png" style="width:4.27949in;height:6.06299in" />

Hình PL-1 Kết quả kiểm tra tương đồng của bản PDF nộp ngày 01/12/2026
