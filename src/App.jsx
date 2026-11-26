import { useEffect, useRef } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './context/AppContext.jsx';
import Home from './pages/Home.jsx';
import Compare from './pages/Compare.jsx';
import Exoplanets from './pages/Exoplanets.jsx';
import Missions from './pages/Missions.jsx';
import Tools from './pages/Tools.jsx';
import Quiz from './pages/Quiz.jsx';
import Assistant from './pages/Assistant.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Live from './pages/Live.jsx';
import Sky from './pages/Sky.jsx';
import T from './components/T.jsx';
import Footer from './components/Footer.jsx';

const PORTFOLIO_URL = 'https://portfolio-rosy-zeta-14.vercel.app/?_vercel_share=XRz4cVkjzAQc6ni2Ke0dB4lQbY6LYetL';

const TABS = [
  ['/', 'Solar System'],
  ['/compare', 'Compare'],
  ['/exoplanets', 'Exoplanets'],
  ['/missions', 'Missions'],
  ['/live', 'Live'],
  ['/sky', 'Sky'],
  ['/tools', 'Tools'],
  ['/quiz', 'Quiz'],
  ['/assistant', 'AI Assistant'],
  ['/dashboard', 'Dashboard'],
];

function View({ children, className = '', noScroll = false, showFooter = false }) {
  return (
    <section className={`view ${className}`} style={noScroll ? { overflow: 'hidden' } : undefined}>
      {children}
      {showFooter && <Footer />}
    </section>
  );
}

export default function App() {
  const { user, theme, toggleTheme, lang, toggleLang } = useApp();
  const loc = useLocation();
  const tabsRef = useRef(null);

  useEffect(() => {
    const nav = tabsRef.current;
    if (!nav) return;
    const active = nav.querySelector('a[aria-current="page"]');
    if (!active) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    active.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [loc.pathname, lang]);

  return (
    <div className="app">
      <header className="top">
        <Link className="brand" to="/" aria-label="Cosmic Explorer AI home">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <ellipse cx="12" cy="12" rx="10.5" ry="4.6" transform="rotate(-24 12 12)" stroke="#a78bfa" strokeWidth="1.2" />
            <circle cx="12" cy="12" r="4.6" fill="#22d3ee" />
            <circle cx="20.2" cy="7.6" r="1.6" fill="#e8ecf8" />
          </svg>
          <span>Cosmic Explorer AI</span>
        </Link>
        <nav className="tabs" ref={tabsRef} aria-label="Sections">
          {TABS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              <T>{label}</T>
            </NavLink>
          ))}
        </nav>
        <div className="top-right">
          <a
            className="dev-pill"
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Developed by Mayur • View Portfolio"
            aria-label="Developer Portfolio"
          >
            <span className="dev-sparkle">✦</span>
            <span><T>Developer</T></span>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <button className="mini" type="button" onClick={toggleLang} aria-label="Switch language between English and Hindi">
            {lang === 'hi' ? 'EN' : 'हिं'}
          </button>
          <button className="mini" type="button" onClick={toggleTheme} aria-pressed={theme === 'light'} aria-label="Switch between dark and light theme">
            {theme === 'light' ? 'Dark' : 'Light'}
          </button>
          <Link className="signin" to="/dashboard">
            {user || <T>Sign in</T>}
          </Link>
        </div>
      </header>

      <main className="workspace">
        <Routes>
          <Route path="/" element={<View noScroll><Home /></View>} />
          <Route path="/compare" element={<View showFooter><Compare /></View>} />
          <Route path="/exoplanets" element={<View showFooter><Exoplanets /></View>} />
          <Route path="/missions" element={<View showFooter><Missions /></View>} />
          <Route path="/live" element={<View showFooter><Live /></View>} />
          <Route path="/sky" element={<View showFooter><Sky /></View>} />
          <Route path="/tools" element={<View showFooter><Tools /></View>} />
          <Route path="/quiz" element={<View showFooter><Quiz /></View>} />
          <Route path="/assistant" element={<View className="chat-page"><Assistant /></View>} />
          <Route path="/dashboard" element={<View showFooter><Dashboard /></View>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
