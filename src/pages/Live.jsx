import { useCallback, useEffect, useRef, useState } from 'react';
import { getIss, getAsteroids, getLaunches } from '../services/live.js';
import { fmtN } from '../lib/format.js';
import T from '../components/T.jsx';

/* a simple latitude/longitude grid: the dot is the ISS, the line is where it has just been */
function IssMap({ trail }) {
  const pt = (p) => [p.lon + 180, 90 - p.lat];
  const segs = [];
  let cur = [];
  trail.forEach((p, i) => {
    if (i > 0 && Math.abs(p.lon - trail[i - 1].lon) > 180) {
      segs.push(cur);
      cur = [];
    }
    cur.push(pt(p));
  });
  segs.push(cur);
  const last = trail[trail.length - 1];
  const [cx, cy] = pt(last);
  return (
    <svg className="iss-map" viewBox="0 0 360 180" role="img" aria-label={`ISS position: latitude ${last.lat.toFixed(1)}, longitude ${last.lon.toFixed(1)}`}>
      <rect width="360" height="180" fill="#07102a" />
      {[...Array(11)].map((_, i) => (
        <line key={'v' + i} x1={(i + 1) * 30} y1="0" x2={(i + 1) * 30} y2="180" stroke="#1c2a4a" strokeWidth="0.5" />
      ))}
      {[...Array(5)].map((_, i) => (
        <line key={'h' + i} x1="0" y1={(i + 1) * 30} x2="360" y2={(i + 1) * 30} stroke={i === 2 ? '#2b3f6e' : '#1c2a4a'} strokeWidth={i === 2 ? 1 : 0.5} />
      ))}
      {segs.filter((s) => s.length > 1).map((s, i) => (
        <polyline key={i} points={s.map((q) => q.join(',')).join(' ')} fill="none" stroke="#a78bfa" strokeWidth="1.2" />
      ))}
      <circle cx={cx} cy={cy} r="7" fill="#22d3ee" opacity=".25" />
      <circle cx={cx} cy={cy} r="3" fill="#22d3ee" />
      <text x="4" y="88" fontSize="7" fill="#8c99ba">Equator</text>
    </svg>
  );
}

function useAsync(fn) {
  const [s, setS] = useState({ loading: true, data: null, error: '' });
  const alive = useRef(true);
  const run = useCallback(() => {
    setS((x) => ({ ...x, loading: true, error: '' }));
    fn().then(
      (data) => alive.current && setS({ loading: false, data, error: '' }),
      (e) => alive.current && setS((x) => ({ loading: false, data: x.data, error: e.message || 'Something went wrong.' }))
    );
  }, [fn]);
  useEffect(() => {
    alive.current = true;
    run();
    return () => {
      alive.current = false;
    };
  }, [run]);
  return [s, run];
}

function Status({ s, run }) {
  if (s.error)
    return (
      <div className="banner" role="alert">
        {s.error} <button className="btn" type="button" onClick={run}>Try again</button>
      </div>
    );
  if (s.loading && !s.data)
    return (
      <div className="loader" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>Loading…</span>
      </div>
    );
  return null;
}

function Iss() {
  const [trail, setTrail] = useState([]);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const p = await getIss();
        if (!alive) return;
        setInfo(p);
        setErr('');
        setTrail((t) => [...t, p].slice(-80));
      } catch (e) {
        if (alive) setErr(e.message);
      }
    };
    tick();
    const id = setInterval(tick, 6000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return (
    <div className="card">
      <h2>International Space Station, live</h2>
      {err && <div className="banner" role="alert">{err} Retrying every few seconds.</div>}
      {!info && !err && (
        <div className="loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Locating the station…</span>
        </div>
      )}
      {trail.length > 0 && <IssMap trail={trail} />}
      {info && (
        <dl className="stats" style={{ marginTop: 10 }}>
          <dt>Latitude</dt><dd>{info.lat.toFixed(2)}°</dd>
          <dt>Longitude</dt><dd>{info.lon.toFixed(2)}°</dd>
          <dt>Height</dt><dd>{isFinite(info.alt) ? fmtN(Math.round(info.alt)) + ' km' : '–'}</dd>
          <dt>Speed</dt><dd>{isFinite(info.speed) ? fmtN(Math.round(info.speed)) + ' km/h' : '–'}</dd>
          <dt>Light</dt><dd>{info.visibility === 'daylight' ? 'In sunlight' : info.visibility === 'eclipsed' ? 'In Earth’s shadow' : info.visibility || '–'}</dd>
        </dl>
      )}
      <p className="fine">Updates every 6 seconds. It circles Earth about every 92 minutes. Data: wheretheiss.at</p>
    </div>
  );
}

function Asteroids() {
  const [s, run] = useAsync(getAsteroids);
  const list = s.data || [];
  return (
    <div className="card">
      <h2>Asteroids passing Earth today</h2>
      <Status s={s} run={run} />
      {s.data && list.length === 0 && <p className="muted">NASA lists no close approaches for today.</p>}
      {list.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th scope="col">Asteroid</th><th scope="col">Size</th><th scope="col">Speed</th><th scope="col">Misses Earth by</th></tr>
            </thead>
            <tbody>
              {list.slice(0, 8).map((a) => (
                <tr key={a.name}>
                  <th scope="row">{a.name}{a.hazardous ? ' ⚠' : ''}</th>
                  <td className="val">{isFinite(a.minM) ? `${Math.round(a.minM)}–${Math.round(a.maxM)} m` : '–'}</td>
                  <td className="val">{isFinite(a.speed) ? a.speed.toFixed(1) + ' km/s' : '–'}</td>
                  <td className="val">{fmtN(Math.round(a.missKm))} km <span className="muted">({(a.missKm / 384400).toFixed(1)}× Moon)</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="fine">⚠ means NASA classes it as “potentially hazardous”, not that it will hit Earth. Data: NASA NeoWs.</p>
    </div>
  );
}

function Launches() {
  const [s, run] = useAsync(getLaunches);
  const list = s.data || [];
  return (
    <div className="card">
      <h2>Upcoming rocket launches</h2>
      <Status s={s} run={run} />
      {list.length > 0 && (
        <ul className="launch-list">
          {list.map((l, i) => (
            <li key={i}>
              <b>{l.name}</b>
              <span className="muted">
                {l.net && !isNaN(l.net.getTime()) ? l.net.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Date not set'}
                {l.status ? ' · ' + l.status : ''}
              </span>
              <span className="muted">{[l.provider, l.place].filter(Boolean).join(' · ')}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="fine">Times are shown in your local time. Data: The Space Devs (Launch Library 2).</p>
    </div>
  );
}

export default function Live() {
  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Live space</T></h1>
        <p className="lede">Where the space station is right now, asteroids passing today, and the next launches.</p>
      </div>
      <Iss />
      <Asteroids />
      <Launches />
    </div>
  );
}
