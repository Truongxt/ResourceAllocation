import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import AppLogo from '../../../components/common/AppLogo';

export default function LandingNavbar({ isAuthenticated, isDark, toggleTheme, setActiveTab }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="ow-header" onKeyDown={event => {
      if (event.key === 'Escape') setOpen(false);
    }}>
      <div className="ow-container ow-nav">
        <a href="#start" onClick={() => setOpen(false)}><AppLogo size={36} /></a>
        <nav id="landing-menu" className={open ? 'is-open' : ''} aria-label="Điều hướng chính" onClick={() => setOpen(false)}>
          <a href="#features">Tính năng</a>
          <a href="#features" onClick={() => setActiveTab('optimization')}>Thuật toán</a>
          <a href="#sandbox">Mô phỏng</a>
          <a href="#comparison">So sánh</a>
          <a href="#thesis-info">Đồ án</a>
        </nav>
        <div className="ow-actions">
          <button className="ow-icon" aria-label={isDark ? 'Chế độ sáng' : 'Chế độ tối'} onClick={toggleTheme}>
            {isDark ? <Sun /> : <Moon />}
          </button>
          {!isAuthenticated && <Link className="ow-login" to="/login">Đăng nhập</Link>}
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="ow-button ow-ink">
            {isAuthenticated ? 'Vào làm việc' : 'Đăng ký'}
          </Link>
          <button className="ow-icon ow-menu" aria-label="Menu" aria-controls="landing-menu"
            aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
