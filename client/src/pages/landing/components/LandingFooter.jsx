import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AppLogo from '../../../components/common/AppLogo';

export default function LandingFooter({ isAuthenticated, setActiveTab }) {
  return (
    <footer id="thesis-info" className="ow-footer">
      <div className="ow-container">
        <div className="ow-section">
          <div>
            <h2>Đồ án tốt nghiệp</h2>
            <p>Nghiên cứu và xây dựng hệ thống quản lý luồng công việc đa dự án và tự động hóa phân bổ nguồn lực bằng thuật toán di truyền kết hợp thỏa mãn ràng buộc.</p>
            <p>Trần Xuân Trường · Công nghệ thông tin</p>
            <small>React · Node.js · MongoDB · React Native Expo</small>
          </div>
          <div className="ow-actions">
            <Link className="ow-button" to={isAuthenticated ? '/dashboard' : '/register'}>
              {isAuthenticated ? 'Vào làm việc' : 'Tạo tài khoản'} <ArrowRight size={18} />
            </Link>
            <Link to="/benchmark">Benchmark Studio</Link>
          </div>
        </div>
        <nav aria-label="Chân trang">
          <a href="#start"><AppLogo size="sm" /></a>
          <a href="#features" onClick={() => setActiveTab('gantt')}>Gantt</a>
          <a href="#features" onClick={() => setActiveTab('skills')}>Kỹ năng</a>
          <a href="#features" onClick={() => setActiveTab('analytics')}>Báo cáo</a>
          <a href="#sandbox">Mô phỏng</a>
        </nav>
      </div>
    </footer>
  );
}
