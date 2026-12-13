import { useState } from 'react';
import { ArrowRight, ArrowDown, CalendarDays, CodeXml, PenTool, ScanSearch, Server } from 'lucide-react';

const roles = [
  { name: 'Thiết kế', icon: PenTool, hours: 32, color: 'iris' },
  { name: 'Frontend', icon: CodeXml, hours: 48, color: 'blue' },
  { name: 'Backend', icon: Server, hours: 36, color: 'mint' },
  { name: 'Kiểm thử', icon: ScanSearch, hours: 24, color: 'apricot' },
];
const tasks = [
  { role: 0, start: 1, span: 2, title: 'Phác thảo giao diện' },
  { role: 0, start: 3, span: 2, title: 'Thiết kế màn hình' },
  { role: 1, start: 2, span: 3, title: 'Xây dựng trang thanh toán' },
  { role: 2, start: 1, span: 3, title: 'Tích hợp API thanh toán' },
  { role: 2, start: 4, span: 2, title: 'Đồng bộ đơn hàng' },
  { role: 3, start: 3, span: 2, title: 'Kiểm thử API' },
];
const review = { start: 5, span: 1, title: 'Kiểm tra UI' };

function WeekPreview() {
  const [proposed, setProposed] = useState(false);
  const plan = [...tasks, { ...review, role: proposed ? 3 : 1 }];
  return (
    <figure className="ow-preview">
      <div className="ow-plan">
        <div className="ow-plan-tools">
          <h2><CalendarDays size={21} /> Lịch phân công <span>Tuần mẫu</span></h2>
          <div className="ow-switch" role="group" aria-label="Phương án phân công">
            <button aria-pressed={!proposed} onClick={() => setProposed(false)}>Hiện tại</button>
            <button aria-pressed={proposed} onClick={() => setProposed(true)}>Đề xuất</button>
          </div>
        </div>
        <div className="ow-dates">
          <span>Vai trò</span>
          {['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu'].map(day => <span key={day}>{day}</span>)}
        </div>
        {roles.map(({ name, color, icon: Icon, hours }, index) => {
          const load = hours + (proposed ? [0, -8, 0, 8][index] : 0);
          return (
            <div key={name} className={'ow-lane ow-' + color}>
              <div className="ow-role">
                <Icon size={17} />{name}
                <span className={load > 40 ? 'is-over' : ''}>{load}/40 h</span>
              </div>
              <div className="ow-track">
                {plan.filter(task => task.role === index).map(({ title, start, span }) => (
                  <div key={title} className="ow-task" style={{ gridColumn: start + ' / span ' + span }}>
                    {title}<small>{span === 1 ? 'T' + (start + 1) : 'T' + (start + 1) + ' – T' + (start + span)}</small>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="ow-note" aria-live="polite">
          {proposed
            ? 'Đã chuyển 8 giờ kiểm tra UI sang Kiểm thử. Cả nhóm đều trong giới hạn 40 giờ.'
            : 'Frontend vượt 8 giờ. Chọn “Đề xuất” để xem cách chia lại việc trong tuần.'}
        </div>
      </div>
      <figcaption>Dữ liệu nhân sự và dự án chỉ hiển thị sau khi đăng nhập tài khoản nội bộ.</figcaption>
    </figure>
  );
}

export default function LandingHero({ isAuthenticated, navigate, scrollToSection }) {
  return (
    <section className="ow-hero">
      <div className="ow-intro">
        <h1>Điều phối nguồn lực.<br /><span>Cân bằng tải.</span></h1>
        <div>
          <p>Xem ai đang quá tải, tìm người phù hợp và thử cách chia việc mới trước khi giao cho cả nhóm.</p>
          <div className="ow-actions">
            <button className="ow-button" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}>
              {isAuthenticated ? 'Mở không gian làm việc' : 'Đăng nhập hệ thống'} <ArrowRight size={18} />
            </button>
            <button className="ow-text" onClick={() => scrollToSection('features')}>Khám phá tính năng <ArrowDown size={16} /></button>
          </div>
        </div>
      </div>
      <WeekPreview />
    </section>
  );
}
