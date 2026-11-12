import { useState } from 'react';
import { SOLAR } from '../data/planets.js';
import { fmtDur, SPEEDS } from '../data/tools.js';
import { fmtN, clamp } from '../lib/format.js';
import { moonInfo } from '../data/moon.js';
import T from '../components/T.jsx';

const PL = SOLAR.filter((p) => p.id !== 'sun');

function MoonSvg({ phase }) {
  const R = 60;
  const c = Math.cos(2 * Math.PI * phase);
  const waxing = phase < 0.5;
  const limb = waxing ? 1 : 0;
  const term = waxing ? (c > 0 ? 0 : 1) : c > 0 ? 1 : 0;
  const rx = Math.abs(c) * R;
  const d = `M0 ${-R} A${R} ${R} 0 0 ${limb} 0 ${R} A${rx.toFixed(2)} ${R} 0 0 ${term} 0 ${-R} Z`;
  return (
    <svg width="140" height="140" viewBox="-70 -70 140 140" role="img" aria-label="Moon phase picture">
      <circle r={R} fill="#1b2438" stroke="#33415f" />
      <path d={d} fill="#e9e6d8" />
    </svg>
  );
}

const fmtDate = (d) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function Tools() {
  const [ageIn, setAgeIn] = useState('21');
  const [kgIn, setKgIn] = useState('60');
  const [mode, setMode] = useState('jet');
  const [moonDate, setMoonDate] = useState(() => new Date().toISOString().slice(0, 10));
  const mt = Date.parse(moonDate + 'T12:00:00Z');
  const moon = isNaN(mt) ? null : moonInfo(mt);

  const age = clamp(parseFloat(ageIn) || 0, 0, 120);
  const kg = clamp(parseFloat(kgIn) || 0, 0, 300);
  const speed = SPEEDS[mode];

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Space tools</T></h1>
        <p className="lede">See your weight and age on every world, and how long a trip would take.</p>
      </div>

      <div className="card">
        <h2>You on other worlds</h2>
        <div className="inrow">
          <div>
            <label className="lab" htmlFor="tAge">Your age (Earth years)</label>
            <input className="field" id="tAge" type="number" min="1" max="120" value={ageIn} onChange={(e) => setAgeIn(e.target.value)} />
          </div>
          <div>
            <label className="lab" htmlFor="tKg">Your weight (kg)</label>
            <input className="field" id="tKg" type="number" min="1" max="300" value={kgIn} onChange={(e) => setKgIn(e.target.value)} />
          </div>
        </div>
        <div className="tool-grid" style={{ marginTop: 14 }}>
          {PL.map((p) => {
            const a = (age * 365.25) / p.periodD;
            return (
              <div className="tile" key={p.id}>
                <div className="n"><span className="dot" style={{ '--c': p.color }} /> {p.name}</div>
                <div className="v">{((kg * p.g) / 9.8).toFixed(1)} kg</div>
                <div className="n">Age {a.toFixed(a < 10 ? 2 : 1)}</div>
              </div>
            );
          })}
        </div>
        <p className="fine">Weight shows what a scale would read there. Age is your age counted in that planet’s years.</p>
      </div>

      <div className="card">
        <h2>Moon phase</h2>
        <label className="lab" htmlFor="tMoon" style={{ marginTop: 0 }}>Date</label>
        <input className="field" id="tMoon" type="date" min="1900-01-01" max="2200-12-31" value={moonDate} onChange={(e) => setMoonDate(e.target.value)} />
        {moon && (
          <div className="moon-wrap">
            <MoonSvg phase={moon.phase} />
            <div className="moon-info">
              <b>{moon.name}</b>
              <span>{moon.illumination.toFixed(0)}% lit</span>
              <span>Next full moon: {fmtDate(moon.nextFull)}</span>
              <span>Next new moon: {fmtDate(moon.nextNew)}</span>
            </div>
          </div>
        )}
        <p className="fine">Calculated from the average lunar month, so it can be off by about a day. The picture is as seen from the northern hemisphere.</p>
      </div>

      <div className="card">
        <h2>Travel time from Earth</h2>
        <label className="lab" htmlFor="tSpeed" style={{ marginTop: 0 }}>Travel by</label>
        <select className="field" id="tSpeed" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="car">Car (100 km/h)</option>
          <option value="jet">Passenger jet (900 km/h)</option>
          <option value="voyager">Voyager 1 (17 km/s)</option>
          <option value="light">Light (299,792 km/s)</option>
        </select>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr><th scope="col">Destination</th><th scope="col">Distance</th><th scope="col">Time</th></tr>
            </thead>
            <tbody>
              {PL.filter((p) => p.id !== 'earth').map((p) => {
                const km = Math.abs(p.au - 1) * 149.6e6;
                return (
                  <tr key={p.id}>
                    <th scope="row">{p.name}</th>
                    <td className="val">{fmtN(Math.round(km / 1e6))} million km</td>
                    <td className="val">{fmtDur(km / speed)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="fine">Distance is the gap between the two orbits (a rough closest approach), travelled in a straight line.</p>
      </div>
    </div>
  );
}
