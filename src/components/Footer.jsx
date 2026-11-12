import T from './T.jsx';

const PORTFOLIO_URL = 'https://portfolio-rosy-zeta-14.vercel.app/?_vercel_share=XRz4cVkjzAQc6ni2Ke0dB4lQbY6LYetL';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <ellipse cx="12" cy="12" rx="10.5" ry="4.6" transform="rotate(-24 12 12)" stroke="#a78bfa" strokeWidth="1.2" />
            <circle cx="12" cy="12" r="4.6" fill="#22d3ee" />
            <circle cx="20.2" cy="7.6" r="1.6" fill="#e8ecf8" />
          </svg>
          <span className="footer-title">Cosmic Explorer AI</span>
          <span className="footer-tagline">• 3D Space & Astronomy Explorer</span>
        </div>

        <div className="footer-credit">
          <span className="footer-muted"><T>Developed by</T></span>
          <span className="footer-author">Mayur</span>
          <span className="footer-divider">|</span>
          <a
            className="footer-link"
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="View developer portfolio"
          >
            <span><T>Developer Portfolio</T></span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}

