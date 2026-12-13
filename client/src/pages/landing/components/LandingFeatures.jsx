import { ArrowRight } from 'lucide-react';

const features = {
  optimization: ['Thuật toán phân công', 'Ai có thể nhận thêm việc?',
    'CSP lọc các cách chia việc theo ràng buộc. Giải thuật di truyền (GA) thử kết hợp và thay đổi nhiều phương án để tìm cách chia việc phù hợp hơn. Chế độ Hybrid kết hợp hai bước này.',
    'Bạn có thể ưu tiên kỹ năng, cân bằng tải hoặc chi phí rồi kiểm tra trước khi áp dụng.'],
  gantt: ['Tiến độ dự án', 'Việc nào sẽ làm trễ cả dự án?',
    'Biểu đồ Gantt đặt các công việc và quan hệ phụ thuộc trên cùng một dòng thời gian. Đường găng cho biết những việc nào ảnh hưởng trực tiếp đến ngày hoàn thành.',
    'Nếu bước tích hợp API nằm trên đường găng, bạn có thể ưu tiên hỗ trợ nhóm này trước.'],
  skills: ['Ma trận kỹ năng', 'Ai có đúng kỹ năng cần thiết?',
    'Đối chiếu cấp độ kỹ năng của từng thành viên với yêu cầu của công việc trước khi phân công.',
    'Ví dụ, khi cần React cấp 3, bạn có thể xem những người đạt yêu cầu và kiểm tra lịch trống của họ.'],
  analytics: ['Báo cáo tải', 'Tuần nào cần thêm người?',
    'So sánh số giờ dự kiến với thời gian làm việc của từng thành viên trong tuần để nhận ra chỗ quá tải.',
    'Nếu một người có 48 giờ việc trong tuần 40 giờ, hãy cân nhắc chuyển 8 giờ sang người còn trống lịch.'],
  benchmark: ['Benchmark Studio', 'Cách chia việc nào phù hợp hơn?',
    'Chạy Greedy, CSP, GA và Hybrid trên cùng tập công việc và nhân sự. Đối chiếu tốc độ, điểm Fitness, độ khớp kỹ năng, độ lệch tải và số vi phạm.',
    'Xuất bảng CSV hoặc LaTeX để trình bày kết quả trong báo cáo.'],
};

export default function LandingFeatures({ activeTab, setActiveTab }) {
  const [, heading, description, example] = features[activeTab];
  return (
    <section id="features" className="ow-section ow-features">
      <div role="group" aria-label="Tính năng">
        {Object.entries(features).map(([key, [label]]) => (
          <button key={key} aria-pressed={key === activeTab} onClick={() => setActiveTab(key)}>
            {label}{key === activeTab && <ArrowRight size={18} />}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h2>{heading}</h2>
        <p>{description}</p>
        <p>{example}</p>
      </div>
    </section>
  );
}
