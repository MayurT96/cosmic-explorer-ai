import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { SOLAR } from '../data/planets.js';
import { useApp } from '../context/AppContext.jsx';
import T from '../components/T.jsx';

const PORTFOLIO_URL = 'https://portfolio-rosy-zeta-14.vercel.app/?_vercel_share=XRz4cVkjzAQc6ni2Ke0dB4lQbY6LYetL';

function AuthForm() {
  const { login, register } = useApp();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const creating = mode === 'register';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (creating) await register(name, email, password);
      else await login(email, password);
    } catch (err) {
      setError(err.message || 'Something went wrong. Check your details and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Dashboard</T></h1>
        <p className="lede">Sign in to see your search history and set your preferences.</p>
      </div>
      <form className="card" style={{ maxWidth: 400 }} onSubmit={submit} autoComplete="off">
        <h2>{creating ? 'Create account' : 'Sign in'}</h2>
        {creating && (
          <>
            <label className="lab" htmlFor="lname">Name</label>
            <input className="field" id="lname" type="text" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label className="lab" htmlFor="lemail">Email</label>
        <input className="field" id="lemail" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="lab" htmlFor="lpass">Password</label>
        <input className="field" id="lpass" type="password" required minLength={creating ? 6 : 1} value={password} onChange={(e) => setPassword(e.target.value)} />
        {creating && <p className="fine">At least 6 characters.</p>}
        {error && <p className="fine" style={{ color: 'var(--amber)' }}>{error}</p>}
        <div className="row">
          <button className="btn btn-accent" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
          </button>
          <button className="btn" type="button" onClick={() => { setMode(creating ? 'login' : 'register'); setError(''); }}>
            {creating ? 'I already have an account' : 'Create account'}
          </button>
        </div>
        {api.USING_MOCK && (
          <p className="fine">
            Demo sign-in while the backend is not connected. Nothing is sent anywhere, and only your display name is kept in this browser.
          </p>
        )}
      </form>

      <section className="card creator-spotlight-card" style={{ maxWidth: 400, marginTop: 12 }}>
        <div className="creator-card-header">
          <div className="creator-avatar" aria-hidden="true">🚀</div>
          <div>
            <h2 style={{ margin: 0, fontSize: 16 }}><T>Developed by</T> Mayur</h2>
            <p className="fine" style={{ margin: 0 }}>Full-Stack & Creative Developer</p>
          </div>
        </div>
        <p className="p-blurb" style={{ fontSize: 14, margin: '12px 0 14px', color: 'var(--muted)' }}>
          Cosmic Explorer AI is built using React, Three.js 3D WebGL, and astronomy algorithms. Explore more web apps, creative designs, and interactive engineering on my portfolio.
        </p>
        <a
          className="btn btn-accent dev-portfolio-cta"
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span><T>Developer Portfolio</T></span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </section>
    </div>
  );
}

function ApodCard() {
  const [apod, setApod] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.getApod().then(setApod).catch(() => setFailed(true));
  }, []);

  const body = () => {
    if (failed) return <p className="muted" style={{ margin: 0 }}>Today’s picture could not be loaded right now.</p>;
    if (!apod)
      return (
        <div className="loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      );
    const text = apod.explanation || '';
    return (
      <>
        <p style={{ margin: '0 0 8px', fontWeight: 600 }}>{apod.title}</p>
        {apod.media_type === 'image' ? (
          <img src={apod.url} alt={apod.title} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 8 }} />
        ) : (
          <p><a href={apod.url} target="_blank" rel="noreferrer">Open today’s video</a></p>
        )}
        <p className="p-blurb">{text.length > 320 ? text.slice(0, 320) + '…' : text}</p>
        <p className="fine">
          NASA Astronomy Picture of the Day{apod.date ? ', ' + apod.date : ''}
          {apod.copyright ? '. Image credit: ' + apod.copyright.trim() : ''}
        </p>
      </>
    );
  };

  return (
    <section className="card">
      <h2>Astronomy Picture of the Day</h2>
      {body()}
    </section>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const { user, logout, history, clearHistory, favs, best, prefs, setPrefs } = useApp();

  if (!user) return <AuthForm />;

  const favPlanets = favs.map((id) => SOLAR.find((p) => p.id === id)).filter(Boolean);

  return (
    <div className="page">
      <div>
        <h1 className="page-title">Welcome, {user}</h1>
        <p className="lede">
          Your activity and preferences. {api.USING_MOCK ? 'Saved in this browser until the database is connected.' : 'Saved to your account.'} Best quiz score: {best} out of 6.
        </p>
      </div>

      <section className="card">
        <h2>Favourite planets</h2>
        {favPlanets.length ? (
          <div className="picks">
            {favPlanets.map((p) => (
              <button key={p.id} className="pick" onClick={() => nav('/', { state: { select: p.id } })}>
                <span className="dot" style={{ '--c': p.color }} />
                {p.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>Tap the star on a planet’s details panel to save it here.</p>
        )}
      </section>

      {!api.USING_MOCK && <ApodCard />}

      <div className="grid2">
        <section className="card">
          <h2>Search history</h2>
          {history.length ? (
            <ul className="hist">
              {history.slice(0, 12).map((h, i) => (
                <li key={h.at + '-' + i}>
                  <span className="k">{h.kind}</span>
                  <span className="x">{h.text}</span>
                  <span className="t">{new Date(h.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Open a planet, run a search or ask a question and it shows up here.</p>
          )}
          <div className="row"><button className="btn" onClick={clearHistory}>Clear history</button></div>
        </section>

        <section className="card">
          <h2>Preferences</h2>
          <div className="pref">
            <label htmlFor="speed" style={{ minWidth: 96 }}>Orbit speed</label>
            <input id="speed" type="range" min="0" max="3" step="0.1" value={prefs.speed} onChange={(e) => setPrefs((p) => ({ ...p, speed: parseFloat(e.target.value) }))} />
            <span className="muted" style={{ fontFamily: 'var(--font-data)', fontSize: 12 }}>{prefs.speed.toFixed(1)}×</span>
          </div>
          <div className="pref">
            <input id="prefLabels" type="checkbox" checked={prefs.labels} onChange={(e) => setPrefs((p) => ({ ...p, labels: e.target.checked }))} />
            <label htmlFor="prefLabels">Show planet labels</label>
          </div>
          <div className="pref">
            <input id="prefPause" type="checkbox" checked={prefs.paused} onChange={(e) => setPrefs((p) => ({ ...p, paused: e.target.checked }))} />
            <label htmlFor="prefPause">Pause orbits</label>
          </div>
          <div className="row"><button className="btn" onClick={logout}>Sign out</button></div>
        </section>
      </div>

      <section className="card creator-spotlight-card" style={{ marginTop: 16 }}>
        <div className="creator-card-header">
          <div className="creator-avatar" aria-hidden="true">🚀</div>
          <div>
            <h2 style={{ margin: 0, fontSize: 16 }}><T>Developed by</T> Mayur</h2>
            <p className="fine" style={{ margin: 0 }}>Creator of Cosmic Explorer AI</p>
          </div>
        </div>
        <p className="p-blurb" style={{ fontSize: 14, margin: '12px 0 14px', color: 'var(--muted)' }}>
          Thank you for exploring! This project features real-time 3D planetary physics, exoplanetary data, and space observation tools. Discover more interactive applications and engineering work on my developer portfolio.
        </p>
        <a
          className="btn btn-accent dev-portfolio-cta"
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span><T>Developer Portfolio</T></span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </section>
    </div>
  );
}
