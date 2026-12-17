import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import LandingNavbar from './components/LandingNavbar';
import LandingHero from './components/LandingHero';
import LandingSandbox from './components/LandingSandbox';
import LandingFeatures from './components/LandingFeatures';
import LandingComparison from './components/LandingComparison';
import LandingFooter from './components/LandingFooter';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('optimization');

  function scrollToSection(id) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
  }

  return (
    <div className="landing-wrapper" id="start">
      <LandingNavbar {...{ isAuthenticated, isDark, toggleTheme, setActiveTab }} />
      <main className="ow-container">
        <LandingHero {...{ isAuthenticated, navigate, scrollToSection }} />
        <LandingSandbox />
        <LandingFeatures {...{ activeTab, setActiveTab }} />
        <LandingComparison />
      </main>
      <LandingFooter {...{ isAuthenticated, setActiveTab }} />
    </div>
  );
}
