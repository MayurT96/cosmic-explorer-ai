import { Fragment, useMemo } from 'react';
import { statsOf, randFact } from '../data/planets.js';
import T from './T.jsx';

export default function PlanetPanel({ planet: p, fav, onFav, onClose, onCompare, onAsk, onShare }) {
  const fact = useMemo(() => randFact(p.id), [p.id]);
  return (
    <aside className="panel" aria-live="polite">
      <div className="p-head">
        <div>
          <h2 className="p-title"><T>{p.name}</T></h2>
          <span className="tag">{p.type}</span>
        </div>
        <button className="icon-btn fav" aria-pressed={fav} aria-label="Save to favourites" title="Save to favourites" onClick={onFav}>
          ★
        </button>
        <button className="icon-btn" aria-label="Close details" onClick={onClose}>
          ✕
        </button>
      </div>
      <p className="p-blurb">{p.blurb}</p>
      <dl className="stats">
        {statsOf(p).map(([k, v]) => (
          <Fragment key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </Fragment>
        ))}
      </dl>
      <div className="facts">
        <b><T>Did you know</T></b>
        {fact}
      </div>
      <p className="fine">NASA images arrive once the backend is connected.</p>
      <div className="p-actions">
        {p.id !== 'sun' && (
          <button className="btn" onClick={onCompare}>
            <T>Compare</T>
          </button>
        )}
        {onShare && (
          <button className="btn" onClick={onShare}>
            <T>Share link</T>
          </button>
        )}
        <button className="btn btn-accent" onClick={onAsk}>
          <T>Ask the AI</T>
        </button>
      </div>
      {p.id !== 'sun' && <p className="fine">Moon counts change as new moons are confirmed.</p>}
    </aside>
  );
}
