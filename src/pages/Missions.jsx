import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../services/api.js';
import T from '../components/T.jsx';

const FILTERS = [['all', 'All'], ['India', 'India'], ['World', 'World']];

export default function Missions() {
  const nav = useNavigate();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.getMissions().then(setList).catch((e) => setError(e.message));
  }, []);

  const shown = (list || []).filter((m) => filter === 'all' || m.by === filter);

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Space missions</T></h1>
        <p className="lede">Milestones from India and around the world, oldest first.</p>
      </div>
      <div className="filters" role="group" aria-label="Filter missions">
        {FILTERS.map(([id, label]) => (
          <button key={id} className="btn" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      {error && <div className="banner">Could not load missions: {error}</div>}
      {!list && !error && <p className="muted">Loading missions…</p>}
      <div className="mlist">
        {shown.map((m) => (
          <article className="mis" key={m.y + m.n}>
            <div className="yr">{m.y}</div>
            <div>
              <h2>{m.n}</h2>
              <p>{m.t}</p>
              <div className="meta">
                <span className={`tag ${m.by === 'India' ? 'in' : ''}`}>{m.by}</span>
                {m.plan && <span className="badge">Planned</span>}
                {m.body && <button className="btn" onClick={() => nav('/', { state: { select: m.body } })}>View in 3D</button>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
