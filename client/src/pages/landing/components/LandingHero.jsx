import { Button } from 'antd';
import {
  ArrowRightOutlined,
  ApartmentOutlined,
  SlidersOutlined,
  SafetyCertificateOutlined,
  LoginOutlined,
} from '@ant-design/icons';

const PLATFORM_PILLARS = [
  { label: 'Động cơ giải thuật', value: 'GA · CSP · Hybrid' },
  { label: 'Ràng buộc cứng', value: '4 điều kiện' },
  { label: 'Mục tiêu tối ưu', value: '4 trọng số' },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Chuẩn hóa năng lực & định mức tuần',
    desc: 'Quản lý ma trận kỹ năng (cấp 1–4), định mức giờ/tuần (FTE) và lịch nghỉ phép của từng phòng ban.',
    tag: 'Dữ liệu đầu vào',
    icon: ApartmentOutlined,
  },
  {
    step: '02',
    title: 'Sàng lọc ràng buộc & tối ưu đa mục tiêu',
    desc: 'Kết hợp CSP Solver và Giải thuật Di truyền (GA) để cân bằng tải tuần, khớp kỹ năng và tiết kiệm chi phí.',
    tag: 'CSP + GA',
    icon: SlidersOutlined,
  },
  {
    step: '03',
    title: 'Xem trước, so sánh & áp dụng có kiểm soát',
    desc: 'Đánh giá chỉ số Fitness, đối chiếu các phương án và chỉ cập nhật phân công khi quản lý xác nhận.',
    tag: 'An toàn & hoàn tác',
    icon: SafetyCertificateOutlined,
  },
];

export default function LandingHero({ isAuthenticated, navigate, scrollToSection }) {
  return (
    <section className="product-intro">
      <div className="product-intro-copy">
        <span className="product-intro-eyebrow">
          Nền tảng Quản trị Dự án &amp; Nguồn lực
        </span>
        <h1>Điều phối nguồn lực.<br />Chính xác từng dự án.</h1>
        <p>
          Hỗ trợ lập kế hoạch dự án, cân bằng tải công việc theo từng tuần và gợi ý
          phương án phân công phù hợp với năng lực đội ngũ trước khi áp dụng thực tế.
        </p>
        <div className="product-intro-actions">
          <Button
            type="primary"
            size="large"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            {isAuthenticated ? 'Mở không gian làm việc' : 'Đăng nhập hệ thống'} <ArrowRightOutlined />
          </Button>
          <Button
            type="default"
            size="large"
            onClick={() => scrollToSection('features')}
          >
            Khám phá tính năng →
          </Button>
        </div>
        <p className="product-intro-note">
          Quản lý WBS &amp; Gantt CPM · Ma trận kỹ năng · Tối ưu phân công GA / CSP · Benchmark Studio
        </p>
      </div>

      <figure className="intro-overview-card" aria-label="Tổng quan cơ chế hoạt động của OptiWork">
        <figcaption className="intro-overview-header">
          <div>
            <strong>Tổng quan cơ chế vận hành</strong>
            <span>Giới thiệu quy trình tối ưu hóa nguồn lực trong hệ thống</span>
          </div>
          <span className="intro-overview-badge">Giới thiệu</span>
        </figcaption>

        <div className="intro-pillars-strip">
          {PLATFORM_PILLARS.map((item) => (
            <div className="intro-pillar-cell" key={item.label}>
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>

        <div className="intro-steps-list">
          {WORKFLOW_STEPS.map((item) => {
            const StepIcon = item.icon;
            return (
              <div className="intro-step-row" key={item.step}>
                <div className="intro-step-index" aria-hidden="true">
                  <StepIcon />
                </div>
                <div className="intro-step-body">
                  <div className="intro-step-top">
                    <strong>
                      <span className="intro-step-num">Bước {item.step}</span>
                      {item.title}
                    </strong>
                    <span className="intro-step-tag">{item.tag}</span>
                  </div>
                  <p>{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="intro-overview-footer">
          <span className="intro-footer-hint">
            <LoginOutlined />
            Dữ liệu nhân sự và dự án chỉ hiển thị sau khi đăng nhập tài khoản nội bộ.
          </span>
          <button
            type="button"
            className="intro-footer-link"
            onClick={() => scrollToSection('sandbox')}
          >
            Xem mô phỏng →
          </button>
        </div>
      </figure>
    </section>
  );
}
