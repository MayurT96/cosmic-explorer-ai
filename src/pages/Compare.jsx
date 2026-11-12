import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CATALOG, HZ, fmtR, fmtP } from '../data/planets.js';
import { fmtN } from '../lib/format.js';
import { useApp } from '../context/AppContext.jsx';
import T from '../components/T.jsx';

const ROWS = [
  ['Group', (c) => c.group],
  ['Type', (c) => c.type],
  ['Host star', (c) => c.host],
  ['Radius', (c) => fmtR(c.radiusE)],
  ['Orbital period', (c) => fmtP(c.periodD)],
  ['Distance from host star', (c) => c.au + ' AU'],
  ['Distance from Earth', (c) => (c.distLy ? 'about ' + fmtN(c.distLy) + ' light-years' : '—')],
  ['Habitable zone', (c) => HZ[c.hz]],
];

function SizeBox({ a, b }) {
  if (!a.radiusE || !b.radiusE) {
    return (
      <div className="sizes">
        <p className="fine" style={{ margin: '6px 0' }}>A size picture needs a measured radius for both objects.</p>
      </div>
    );
  }
  const big = Math.max(a.radiusE, b.radiusE);
  const R = 64;
  const ra = Math.max(3, (R * a.radiusE) / big);
  const rb = Math.max(3, (R * b.radiusE) / big);
  return (
    <div className="sizes">
      <svg viewBox="0 0 360 170" role="img" aria-label={`Relative size of ${a.name} and ${b.name}`}>
        <circle cx="95" cy="80" r={ra.toFixed(1)} fill={a.color} />
        <circle cx="265" cy="80" r={rb.toFixed(1)} fill={b.color} />
        <text className="svgtxt" x="95" y="158" textAnchor="middle">{a.name}</text>
        <text className="svgtxt" x="265" y="158" textAnchor="middle">{b.name}</text>
        <text className="svgmut" x="180" y="14" textAnchor="middle">Relative radius, drawn to scale</text>
      </svg>
    </div>
  );
}

export default function Compare() {
  const loc = useLocation();
  const { addHistory } = useApp();
  const [ids, setIds] = useState(loc.state && loc.state.ids ? loc.state.ids : ['earth', 'mars']);
  const [q, setQ] = useState('');

  const t = q.trim().toLowerCase();
  const list = CATALOG.filter((c) => !t || [c.name, c.type, c.host, c.group].join(' ').toLowerCase().includes(t));
  const sel = ids.map((id) => CATALOG.find((c) => c.id === id)).filter(Boolean);

  const toggle = (id) =>
    setIds((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      const base = cur.length >= 2 ? cur.slice(1) : cur;
      return [...base, id];
    });

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Search and compare</T></h1>
        <p className="lede">Search planets and confirmed exoplanets, then pick two to see them side by side. Exoplanet values are rounded samples.</p>
      </div>
      <div>
        <label className="sr-only" htmlFor="q">Search space objects</label>
        <input
          className="field" id="q" type="search" autoComplete="off" value={q}
          placeholder="Search: mars, hot jupiter, TRAPPIST-1…"
          onChange={(e) => setQ(e.target.value)}
          onBlur={() => q.trim() && addHistory('Search', q.trim())}
        />
      </div>
      <div className="picks">
        {list.length === 0 && <p className="muted">No match. Try a planet name, a star name or a type such as hot Jupiter.</p>}
        {list.map((c) => {
          const i = ids.indexOf(c.id);
          return (
            <button key={c.id} className="pick" aria-pressed={i > -1} onClick={() => toggle(c.id)}>
              <span className="dot" style={{ '--c': c.color }} />
              {c.name}
              {i > -1 && <span className="slot">{'AB'[i]}</span>}
            </button>
          );
        })}
      </div>

      {sel.length < 2 ? (
        <div className="table-wrap">
          <p className="muted" style={{ padding: 14, margin: 0 }}>Pick two objects above to compare them.</p>
        </div>
      ) : (
        <>
          <SizeBox a={sel[0]} b={sel[1]} />
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col"><span className="sr-only">Property</span></th>
                  {sel.map((c) => (
                    <th key={c.id} scope="col">
                      <span className="th-name"><span className="dot" style={{ '--c': c.color }} />{c.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, fn]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td className="val">{fn(sel[0])}</td>
                    <td className="val">{fn(sel[1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
