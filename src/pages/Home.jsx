import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { SOLAR } from '../data/planets.js';
import { createScene } from '../scene/solarScene.js';
import { useApp } from '../context/AppContext.jsx';
import PlanetPanel from '../components/PlanetPanel.jsx';
import T from '../components/T.jsx';

const PORTFOLIO_URL = 'https://portfolio-rosy-zeta-14.vercel.app/?_vercel_share=XRz4cVkjzAQc6ni2Ke0dB4lQbY6LYetL';

export default function Home() {
  const { prefs, setPrefs, addHistory, favs, toggleFav, ask } = useApp();
  const nav = useNavigate();
  const loc = useLocation();

  const stageRef = useRef(null);
  const glRef = useRef(null);
  const labelsRef = useRef(null);
  const engine = useRef(null);
  const tourRef = useRef(null);
  const selRef = useRef(null);
  // plain object the 3D scene reads every frame
  const cfg = useRef({
    active: true, paused: prefs.paused, speed: prefs.speed,
    trueScale: false, dateMode: false, simMs: Date.now(), dateTick: 0,
  });

  const [selected, setSelected] = useState(null);
  const [glError, setGlError] = useState('');
  const [sceneReady, setSceneReady] = useState(false);
  const [tour, setTour] = useState(false);
  const [trueScale, setTrueScale] = useState(false);
  const [dateMode, setDateMode] = useState(false);
  const [dateStr, setDateStr] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const say = (m) => {
    setToast(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const select = useCallback(
    (id, fly = true, log = true) => {
      selRef.current = id;
      setSelected(id);
      if (engine.current) engine.current.focus(id, fly);
      if (id && log) {
        const p = SOLAR.find((x) => x.id === id);
        if (p) addHistory('Planet', p.name);
      }
    },
    [addHistory]
  );

  const syncDate = useCallback(() => {
    const d = new Date(cfg.current.simMs);
    if (!isNaN(d.getTime())) setDateStr(d.toISOString().slice(0, 10));
  }, []);

  useEffect(() => {
    cfg.current.paused = prefs.paused;
    cfg.current.speed = prefs.speed;
  }, [prefs.paused, prefs.speed]);

  useEffect(() => {
    if (engine.current) engine.current.setLabels(prefs.labels);
  }, [prefs.labels]);

  // create the 3D scene once, and clean it up when leaving the page
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.id = 'gl';
    canvas.setAttribute('aria-label', 'Interactive 3D model of the Solar System');
    glRef.current.appendChild(canvas);
    const labelsEl = labelsRef.current;
    const eng = createScene({
      canvas,
      stage: stageRef.current,
      labelsEl,
      cfg: cfg.current,
      onSelect: (id) => select(id, true, true),
      onDate: syncDate,
      onError: (msg) => { setGlError(msg); setSceneReady(true); },
      onReady: () => setSceneReady(true),
    });
    engine.current = eng;
    if (eng) {
      eng.setLabels(prefs.labels);
      const q = new URLSearchParams(loc.search).get('planet');
      const fromUrl = SOLAR.some((x) => x.id === q) ? q : null;
      const pre = (loc.state && loc.state.select) || fromUrl;
      if (pre) select(pre, true, false);
      else if (window.innerWidth > 760) select('earth', false, false);
    }
    return () => {
      clearInterval(tourRef.current);
      if (eng) eng.dispose();
      engine.current = null;
      canvas.remove();
      if (labelsEl) labelsEl.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopTour = () => {
    if (tourRef.current) {
      clearInterval(tourRef.current);
      tourRef.current = null;
    }
    setTour(false);
  };
  const nextBody = (step) => {
    const ids = SOLAR.map((p) => p.id);
    const i = ids.indexOf(selRef.current);
    const n = i < 0 ? (step > 0 ? 0 : ids.length - 1) : (i + step + ids.length) % ids.length;
    select(ids[n], true);
  };
  const deselect = () => {
    selRef.current = null;
    setSelected(null);
    if (engine.current) engine.current.focus(null, false);
  };
  const reset = () => {
    stopTour();
    selRef.current = null;
    setSelected(null);
    if (engine.current) engine.current.reset();
  };
  const preset = (kind) => {
    stopTour();
    selRef.current = null;
    setSelected(null);
    if (engine.current) engine.current.view(kind);
  };
  const toggleTour = () => {
    if (tour) {
      stopTour();
      return;
    }
    setTour(true);
    setPrefs((p) => ({ ...p, paused: false }));
    selRef.current = null;
    nextBody(1);
    tourRef.current = setInterval(() => nextBody(1), 7000);
  };
  const toggleScale = () => {
    const v = !trueScale;
    cfg.current.trueScale = v;
    setTrueScale(v);
    const e = engine.current;
    if (e) {
      if (selRef.current) e.focus(selRef.current, true);
      else e.reset();
    }
  };
  const toggleDate = () => {
    const v = !dateMode;
    cfg.current.dateMode = v;
    setDateMode(v);
    if (v) {
      cfg.current.simMs = Date.now();
      syncDate();
    }
  };
  const onDateChange = (e) => {
    const val = e.target.value;
    setDateStr(val);
    const t = Date.parse(val + 'T12:00:00Z');
    if (!isNaN(t)) cfg.current.simMs = t;
  };
  const saveImage = () => {
    const e = engine.current;
    if (!e) return;
    try {
      const url = e.snapshot();
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cosmic-explorer-' + (selRef.current || 'solar-system') + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      say('Image saved');
    } catch (err) {
      say('Could not save the image');
    }
  };
  const fullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => say('Fullscreen is not allowed here'));
    else say('Fullscreen is not supported in this browser');
  };
  const sharePlanet = async (id) => {
    const url = window.location.origin + (import.meta.env.BASE_URL || '/') + '?planet=' + id;
    try {
      await navigator.clipboard.writeText(url);
      say('Link copied');
    } catch (err) {
      window.prompt('Copy this link', url);
    }
  };
  const today = () => {
    cfg.current.simMs = Date.now();
    syncDate();
  };

  // keyboard shortcuts (handler always sees the latest functions)
  const fns = useRef({});
  fns.current = { nextBody, reset, togglePause: () => setPrefs((p) => ({ ...p, paused: !p.paused })) };
  useEffect(() => {
    const h = (e) => {
      const tag = e.target && e.target.tagName;
      if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        fns.current.nextBody(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        fns.current.nextBody(-1);
      } else if (e.key === ' ' && tag !== 'BUTTON') {
        e.preventDefault();
        fns.current.togglePause();
      } else if (e.key === 'Escape') {
        fns.current.reset();
      }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  const planet = SOLAR.find((p) => p.id === selected);
  const note =
    (dateMode ? 'Positions follow the chosen date (circular-orbit model, so approximate). ' : '') +
    (trueScale
      ? 'Distances are to scale. Sizes are still enlarged so planets stay visible.'
      : 'Planet sizes and distances are simplified for better viewing.');

  return (
    <>
      <h1 className="sr-only">Solar System explorer</h1>
      <div className="stage" ref={stageRef}>
        <div ref={glRef} style={{ position: 'absolute', inset: 0 }} />
        {!sceneReady && !glError && (
          <div className="stage-loader" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>Loading 3D Solar System…</span>
          </div>
        )}
        {glError && <div className="gl-error">{glError}</div>}
        <div className="labels" ref={labelsRef} />

        <div className="hud">
          <button className="btn" aria-pressed={tour} onClick={toggleTour}>
            <T>{tour ? 'Stop tour' : 'Start tour'}</T>
          </button>
          <button className="btn" aria-pressed={prefs.paused} onClick={() => setPrefs((p) => ({ ...p, paused: !p.paused }))}>
            <T>{prefs.paused ? 'Play orbits' : 'Pause orbits'}</T>
          </button>
          <button className="btn" aria-pressed={prefs.labels} onClick={() => setPrefs((p) => ({ ...p, labels: !p.labels }))}>
            <T>Labels</T>
          </button>
          <button className="btn" onClick={() => preset('top')}><T>Top view</T></button>
          <button className="btn" onClick={() => preset('side')}><T>Side view</T></button>
          <button className="btn" onClick={reset}><T>Reset view</T></button>
          <button className="btn" onClick={saveImage}><T>Save image</T></button>
          <button className="btn" onClick={fullscreen}><T>Fullscreen</T></button>
          <a
            className="btn hud-credit"
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Developed by Mayur • View Portfolio"
          >
            <span className="hud-beacon" />
            <span><T>Developed by</T> Mayur</span>
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <label className="range">
            Speed
            <input
              type="range" min="0" max="3" step="0.1" value={prefs.speed} aria-label="Orbit speed"
              onChange={(e) => setPrefs((p) => ({ ...p, speed: parseFloat(e.target.value) }))}
            />
          </label>
          <button className="btn" aria-pressed={trueScale} onClick={toggleScale}><T>True distances</T></button>
          <button className="btn" aria-pressed={dateMode} onClick={toggleDate}><T>Real date</T></button>
          {dateMode && (
            <>
              <input
                className="datein" type="date" min="1900-01-01" max="2200-12-31"
                value={dateStr} onChange={onDateChange} aria-label="Date for planet positions"
              />
              <button className="btn" onClick={today}><T>Today</T></button>
            </>
          )}
          <span className="note">{note}</span>
          <p className="hint">Drag to rotate. Scroll or pinch to zoom. Click a planet for details. Keys: ← → switch body, Space pause, Esc reset.</p>
        </div>

        {planet && (
          <PlanetPanel
            planet={planet}
            fav={favs.includes(planet.id)}
            onFav={() => toggleFav(planet.id)}
            onClose={deselect}
            onShare={() => sharePlanet(planet.id)}
            onCompare={() => nav('/compare', { state: { ids: [planet.id, planet.id === 'earth' ? 'mars' : 'earth'] } })}
            onAsk={() => {
              ask('Tell me about ' + planet.name);
              nav('/assistant');
            }}
          />
        )}

        {toast && <div className="toast" role="status">{toast}</div>}

        <div className="chips" role="group" aria-label="Select a body">
          {SOLAR.map((p) => (
            <button key={p.id} className="chip" aria-pressed={selected === p.id} onClick={() => select(p.id, true)}>
              <span className="dot" style={{ '--c': p.color }} />
              <T>{p.name}</T>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
