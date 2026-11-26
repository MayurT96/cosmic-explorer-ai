import { Fragment, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import { fmtR, fmtP } from '../data/planets.js';
import { fmtN } from '../lib/format.js';
import { useApp } from '../context/AppContext.jsx';
import T from '../components/T.jsx';

const FILTERS = [
  ['all', 'All'],
  ['in', 'In habitable zone'],
  ['hot', 'Close-in and hot'],
  ['small', 'Earth-sized (up to 2×)'],
];
const ZONE = {
  in: 'Inside the estimated habitable zone',
  hot: 'Closer to its star than the habitable zone',
  cold: 'Beyond the habitable zone',
};

function matches(p, f) {
  return f === 'all' || (f === 'in' && p.hz === 'in') || (f === 'hot' && p.hz === 'hot') || (f === 'small' && p.radiusE && p.radiusE <= 2);
}

function Diagram({ p }) {
  const cx = 180, cy = 112, k = 0.6;
  const ell = (r) => `M${cx - r} ${cy}a${r} ${(r * k).toFixed(1)} 0 1 0 ${2 * r} 0a${r} ${(r * k).toFixed(1)} 0 1 0 ${-2 * r} 0Z`;
  const orbitR = p.hz === 'in' ? 110 : p.hz === 'hot' ? 52 : 158;
  const ang = -0.55;
  const px = cx + orbitR * Math.cos(ang);
  const py = cy + orbitR * k * Math.sin(ang);
  return (
    <svg viewBox="0 0 360 224" role="img" aria-label={`Illustration of ${p.name} orbiting ${p.host} relative to the habitable zone`}>
      <path d={`${ell(132)} ${ell(88)}`} fill="rgba(52,211,153,.17)" fillRule="evenodd" stroke="rgba(52,211,153,.55)" strokeWidth="1" />
      <path d={ell(orbitR)} fill="none" stroke="rgba(232,236,248,.45)" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx={cx} cy={cy} r="32" fill={p.star} opacity=".22" />
      <circle cx={cx} cy={cy} r="18" fill={p.star} />
      <circle cx={px.toFixed(1)} cy={py.toFixed(1)} r="7" fill="#a78bfa" stroke="#e8ecf8" strokeWidth="1.2" />
      <text className="svgtxt" x={px.toFixed(1)} y={(py - 13).toFixed(1)} textAnchor="middle">{p.name}</text>
      <text className="svgmut" x="350" y="216" textAnchor="end">Illustration, not to scale</text>
    </svg>
  );
}

function Scatter({ list, selectedId, onPick }) {
  const W = 560, H = 300, L = 46, R = 14, T = 14, B = 42;
  const x0 = Math.log10(0.5), x1 = Math.log10(1000), y0 = Math.log10(0.8), y1 = Math.log10(25);
  const X = (v) => L + ((Math.log10(v) - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v) => H - B - ((Math.log10(v) - y0) / (y1 - y0)) * (H - T - B);
  return (
    <>
      <h2>Size and orbit of the sample</h2>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Chart of exoplanet radius against orbital period, both on log scales">
        {[1, 10, 100, 1000].map((v) => (
          <Fragment key={'x' + v}>
            <line x1={X(v)} y1={T} x2={X(v)} y2={H - B} stroke="var(--line)" />
            <text className="svgmut" x={X(v)} y={H - B + 15} textAnchor="middle">{fmtN(v)}</text>
          </Fragment>
        ))}
        {[1, 2, 5, 10, 20].map((v) => (
          <Fragment key={'y' + v}>
            <line x1={L} y1={Y(v)} x2={W - R} y2={Y(v)} stroke="var(--line)" />
            <text className="svgmut" x={L - 6} y={Y(v) + 4} textAnchor="end">{v}</text>
          </Fragment>
        ))}
        <circle cx={X(365.25)} cy={Y(1)} r="6" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
        <text className="svgtxt" x={X(365.25) + 10} y={Y(1) + 16} style={{ fill: 'var(--accent)' }}>Earth</text>
        {list.filter((p) => p.radiusE).map((p) => {
          const sel = p.id === selectedId;
          return (
            <circle
              key={p.id} className="pt" cx={X(p.periodD).toFixed(1)} cy={Y(p.radiusE).toFixed(1)} r={sel ? 7 : 5}
              style={{ fill: p.hz === 'in' ? 'var(--green)' : 'var(--amber)', stroke: sel ? 'var(--fg)' : 'none', strokeWidth: 2 }}
              onClick={() => onPick(p.id)}
            >
              <title>{`${p.name}: ${p.radiusE} Earth radii, ${p.periodD} days`}</title>
            </circle>
          );
        })}
        <text className="svgmut" x={(L + W - R) / 2} y={H - 4} textAnchor="middle">Orbital period (days, log scale)</text>
        <text className="svgmut" transform={`translate(12 ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle">Radius (Earth = 1, log scale)</text>
      </svg>
      <div className="legend" style={{ marginTop: 8 }}>
        <span><i style={{ background: 'var(--green)' }} />Inside habitable zone</span>
        <span><i style={{ background: 'var(--amber)' }} />Closer to its star</span>
        <span>Click a dot to open it. Planets without a measured radius are left out.</span>
      </div>
    </>
  );
}

export default function Exoplanets() {
  const nav = useNavigate();
  const { addHistory, ask } = useApp();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sel, setSel] = useState('proxima-b');

  const load = useCallback(() => {
    setError('');
    setList(null);
    api.getExoplanets().then(setList).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="page">
        <div className="banner" role="alert">
          Could not load exoplanets: {error}{' '}
          <button className="btn" type="button" onClick={load}>Try again</button>
        </div>
      </div>
    );
  }
  if (!list) {
    return (
      <div className="page">
        <div className="loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading exoplanets…</span>
        </div>
      </div>
    );
  }

  const shown = list.filter((p) => matches(p, filter));
  const p = list.find((x) => x.id === sel && matches(x, filter)) || shown[0] || list[0];

  const pick = (id) => {
    const target = list.find((x) => x.id === id);
    if (target && !matches(target, filter)) setFilter('all');
    setSel(id);
    if (target) addHistory('Exoplanet', target.name);
  };

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Exoplanet explorer</T></h1>
        <p className="lede">
          Confirmed planets that orbit stars beyond our Sun. <span className="badge">Sample data</span> Values are rounded. The backend will pull live records from the NASA Exoplanet Archive.
        </p>
      </div>
      <div className="filters" role="group" aria-label="Filter exoplanets">
        {FILTERS.map(([id, label]) => (
          <button key={id} className="btn" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      <div className="exo">
        <div className="exo-list" role="group" aria-label="Exoplanets">
          {shown.length === 0 && <p className="muted">No planets match this filter.</p>}
          {shown.map((x) => (
            <button key={x.id} className="exo-item" aria-pressed={p.id === x.id} onClick={() => pick(x.id)}>
              {x.name}
              <small>{x.host}</small>
            </button>
          ))}
        </div>
        <div className="exo-detail">
          <div>
            <h2>{p.name}</h2>
            <span className="tag">{p.type}</span>
          </div>
          <div className="diagram"><Diagram p={p} /></div>
          <div className="legend">
            <span><i style={{ background: 'rgba(52,211,153,.4)' }} />Habitable zone (estimated)</span>
            <span><i style={{ background: p.star }} />Host star</span>
            <span><i style={{ background: '#a78bfa' }} />Planet</span>
          </div>
          <dl className="stats card" style={{ margin: 0 }}>
            <dt>Host star</dt><dd>{p.host}</dd>
            <dt>Discovered</dt><dd>{p.year}</dd>
            <dt>Radius</dt><dd>{fmtR(p.radiusE)}</dd>
            <dt>Orbital period</dt><dd>{fmtP(p.periodD)}</dd>
            <dt>Distance from star</dt><dd>{p.au} AU</dd>
            <dt>Distance from Earth</dt><dd>about {fmtN(p.distLy)} light-years</dd>
            <dt>Habitable zone</dt><dd>{ZONE[p.hz]}</dd>
          </dl>
          <div className="banner"><strong>Habitable zone does not mean life.</strong> It only shows where liquid water may be possible.</div>
          <div className="row" style={{ marginTop: 0 }}>
            <button className="btn" onClick={() => nav('/compare', { state: { ids: [p.id, 'earth'] } })}>Compare with Earth</button>
            <button className="btn btn-accent" onClick={() => { ask('What is a habitable zone?'); nav('/assistant'); }}>Ask the AI</button>
          </div>
        </div>
      </div>
      <div className="card scatter">
        <Scatter list={list} selectedId={p.id} onPick={pick} />
      </div>
    </div>
  );
}
