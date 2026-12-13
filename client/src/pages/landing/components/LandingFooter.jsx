import { t as translate } from 'i18next';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AppLogo from '../../../components/common/AppLogo';

export default function LandingFooter({ isAuthenticated, setActiveTab }) {
  return (
    <footer id="thesis-info" className="ow-footer">
      <div className="ow-container">
        <div className="ow-section">
          <div>
            <h2>{translate('landing.graduationProject')}</h2>
            <p>{translate('landing.researchAndDevelopmentOfAMultiProject')}</p>
            <p>{translate('landing.author')}</p>
            <small>React · Node.js · MongoDB · React Native Expo</small>
          </div>
          <div className="ow-actions">
            <Link className="ow-button" to={isAuthenticated ? '/dashboard' : '/register'}>
              {isAuthenticated ? translate('landing.openWorkspace') : translate('auth.createAccount')} <ArrowRight size={18} />
            </Link>
            <Link to="/benchmark">Benchmark Studio</Link>
          </div>
        </div>
        <nav aria-label={translate('landing.footer')}>
          <a href="#start"><AppLogo size="sm" /></a>
          <a href="#features" onClick={() => setActiveTab('gantt')}>Gantt</a>
          <a href="#features" onClick={() => setActiveTab('skills')}>{translate('workspace.skills')}</a>
          <a href="#features" onClick={() => setActiveTab('analytics')}>{translate('nav.reports')}</a>
          <a href="#sandbox">{translate('landing.simulation')}</a>
        </nav>
      </div>
    </footer>
  );
}
