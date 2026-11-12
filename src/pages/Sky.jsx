import { useState } from 'react';
import { skyTonight } from '../data/sky.js';
import { moonInfo } from '../data/moon.js';
import T from '../components/T.jsx';

export default function Sky() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const t = Date.parse(date + 'T18:00:00Z'); // evening in India, about 23:30 IST
  const ok = !isNaN(t);
  const list = ok ? skyTonight(t) : [];
  const moon = ok ? moonInfo(t) : null;
  const vis = list.filter((p) => p.visible);
  const hid = list.filter((p) => !p.visible);
  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Tonight’s sky</T></h1>
        <p className="lede">Which planets you can look for after dark, and how bright the Moon is.</p>
      </div>
      <div className="card">
        <label className="lab" htmlFor="sDate" style={{ marginTop: 0 }}>Date</label>
        <input className="field" id="sDate" type="date" min="1950-01-01" max="2100-12-31" value={date} onChange={(e) => setDate(e.target.value)} />
        {moon && (
          <p style={{ marginTop: 12 }}>
            Moon: <b>{moon.name}</b>, {moon.illumination.toFixed(0)}% lit.{' '}
            <span className="muted">{moon.illumination > 70 ? 'Bright moonlight will wash out faint objects.' : 'Dark enough for a good view.'}</span>
          </p>
        )}
      </div>
      <div className="card">
        <h2>Planets you can look for</h2>
        {vis.length === 0 && <p className="muted">None of the planets are well placed on this date.</p>}
        <ul className="launch-list">
          {vis.map((p) => (
            <li key={p.id}>
              <b>{p.name}{p.naked ? '' : ' (needs a telescope)'}</b>
              <span>{p.when}</span>
              <span className="muted">Look {p.where}. {Math.abs(p.elong).toFixed(0)}° {p.elong > 0 ? 'east' : 'west'} of the Sun.</span>
            </li>
          ))}
        </ul>
        {hid.length > 0 && <p className="fine">Lost in the Sun’s glare: {hid.map((p) => p.name).join(', ')}.</p>}
        <p className="fine">Calculated with a simplified circular-orbit model, so treat it as a rough guide to which part of the sky, not an exact position. It does not depend on your city. Use an app like Stellarium for exact times.</p>
      </div>
    </div>
  );
}
