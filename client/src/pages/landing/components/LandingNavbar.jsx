import { t as translate } from 'i18next';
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
        <nav id="landing-menu" className={open ? 'is-open' : ''} aria-label={translate('nav.mainNavigation')} onClick={() => setOpen(false)}>
          <a href="#features">{translate('landing.features')}</a>
          <a href="#features" onClick={() => setActiveTab('optimization')}>{translate('optimization.algorithm')}</a>
          <a href="#sandbox">{translate('landing.simulation')}</a>
          <a href="#comparison">{translate('optimization.compare')}</a>
          <a href="#thesis-info">{translate('landing.research')}</a>
        </nav>
        <div className="ow-actions">
          <button className="ow-icon" aria-label={isDark ? translate('landing.lightMode') : translate('landing.darkMode')} onClick={toggleTheme}>
            {isDark ? <Sun /> : <Moon />}
          </button>
          {!isAuthenticated && <Link className="ow-login" to="/login">{translate('auth.login')}</Link>}
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="ow-button ow-ink">
            {isAuthenticated ? translate('landing.openWorkspace') : translate('landing.signUp')}
          </Link>
          <button className="ow-icon ow-menu" aria-label="Menu" aria-controls="landing-menu"
            aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  );
}
