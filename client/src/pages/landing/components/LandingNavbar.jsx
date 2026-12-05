/**
 * ============================================================================
 * THANH ĐIỀU HƯỚNG TRANG CHỦ (Landing Navbar Component)
 * ============================================================================
 *
 * Mục đích:
 *   - Thanh thông báo trên cùng về đề tài tốt nghiệp.
 *   - Logo thương hiệu RAO Studio, liên kết điều hướng mượt mà đến các mục:
 *     Tính năng, Phương pháp phân bổ, Mô phỏng, So sánh với Jira, Đồ án.
 *   - Nút chuyển đổi Dark/Light mode và nút Đăng nhập / Bắt đầu ngay.
 */

import { Button, Tag, Space } from 'antd';
import {
  DashboardOutlined,
  LoginOutlined,
  UserAddOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import AppLogo from '../../../components/common/AppLogo';

export default function LandingNavbar({
  isAuthenticated = false,
  user,
  isDark = false,
  toggleTheme,
  scrollToSection,
  setActiveTab,
  navigate,
}) {
  const jumpToFeatureTab = (tabKey) => {
    if (setActiveTab) setActiveTab(tabKey);
    scrollToSection('features');
  };

  return (
    <>
      {/* 1. Thanh thông báo toàn cục */}
      <div className="landing-top-announcement">
        <div className="announcement-content">
          <span className="announcement-badge">
            OptiWork v2.0
          </span>
          <span className="announcement-text">
            OptiWork - Nền tảng Quản trị Dự án &amp; Tối ưu hóa Phân bổ Nguồn lực Thông minh
          </span>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              jumpToFeatureTab('benchmark');
            }}
            className="announcement-link"
          >
            Xem Thực nghiệm Đánh giá →
          </a>
        </div>
      </div>

      {/* 2. Header Điều Hướng Chính */}
      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="landing-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <AppLogo isDark={isDark} size={36} subtitle="" />
          </div>

          <nav className="landing-nav-menu">
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('features');
              }}
              className="nav-link"
            >
              Tính năng
            </a>
            <a
              href="#features"
              onClick={(e) => {
                e.preventDefault();
                jumpToFeatureTab('optimization');
              }}
              className="nav-link"
            >
              Thuật toán
            </a>
            <a
              href="#sandbox"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('sandbox');
              }}
              className="nav-link"
            >
              Live Demo
            </a>
            <a
              href="#comparison"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('comparison');
              }}
              className="nav-link"
            >
              So sánh với Jira
            </a>
            <a
              href="#thesis-info"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('thesis-info');
              }}
              className="nav-link"
            >
              Đồ án
            </a>
          </nav>

          <div className="landing-header-actions">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              title="Chuyển đổi giao diện Sáng / Tối"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {isDark ? <SunOutlined style={{ color: '#fbbf24', fontSize: 16 }} /> : <MoonOutlined style={{ color: '#0284c7', fontSize: 16 }} />}
            </button>

            {isAuthenticated ? (
              <Button
                type="primary"
                size="large"
                icon={<DashboardOutlined />}
                onClick={() => navigate('/dashboard')}
                className="btn-primary-glow"
              >
                Vào Workspace ({user?.name || 'Dashboard'})
              </Button>
            ) : (
              <Space size="middle">
                <Button
                  type="text"
                  size="large"
                  icon={<LoginOutlined />}
                  onClick={() => navigate('/login')}
                  className="btn-text-nav"
                >
                  Đăng nhập
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<UserAddOutlined />}
                  onClick={() => navigate('/register')}
                  className="btn-primary-glow"
                >
                  Bắt đầu Ngay
                </Button>
              </Space>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
