import { useCallback, useEffect, useState } from 'react';
import * as api from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import T from '../components/T.jsx';

const QN = 6;

export default function Quiz() {
  const { best, setBest } = useApp();
  const [bank, setBank] = useState(null);
  const [error, setError] = useState('');
  const [round, setRound] = useState(null);

  const load = useCallback(() => {
    setError('');
    setBank(null);
    api.getQuiz().then(setBank).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const start = useCallback((b) => {
    const order = [...b.keys()].sort(() => Math.random() - 0.5).slice(0, Math.min(QN, b.length));
    setRound({ order, i: 0, score: 0, picked: null, done: false });
  }, []);

  useEffect(() => {
    if (bank && !round) start(bank);
  }, [bank, round, start]);

  useEffect(() => {
    if (round && round.done && round.score > best) setBest(round.score);
  }, [round, best, setBest]);

  if (error) {
    return (
      <div className="page">
        <div className="banner" role="alert">
          Could not load the quiz: {error}{' '}
          <button className="btn" type="button" onClick={load}>Try again</button>
        </div>
      </div>
    );
  }
  if (!bank || !round) {
    return (
      <div className="page">
        <div className="loader" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>Loading quiz…</span>
        </div>
      </div>
    );
  }

  const total = round.order.length;

  if (round.done) {
    const msg = round.score === total ? 'Perfect score.' : round.score >= total - 2 ? 'Strong result.' : 'Good start. Run it again to improve.';
    return (
      <div className="page">
        <h1 className="page-title"><T>Space quiz</T></h1>
        <div className="card">
          <h2>You scored {round.score} out of {total}</h2>
          <p style={{ margin: 0 }}>{msg} Your best score is {Math.max(best, round.score)} out of {total}.</p>
          <div className="row"><button className="btn btn-accent" onClick={() => start(bank)}>Play again</button></div>
        </div>
      </div>
    );
  }

  const item = bank[round.order[round.i]];
  const answered = round.picked !== null;

  const pick = (k) => setRound((r) => ({ ...r, picked: k, score: r.score + (k === item.a ? 1 : 0) }));
  const next = () => setRound((r) => {
    const i = r.i + 1;
    return { ...r, picked: null, i, done: i >= total };
  });

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>Space quiz</T></h1>
        <p className="lede">{total} questions. Question {round.i + 1} of {total}. Score {round.score}.</p>
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={round.i}>
        <i style={{ width: `${(round.i / total) * 100}%` }} />
      </div>
      <div className="card" style={{ maxWidth: 640 }}>
        <h2>{item.q}</h2>
        <div className="opts">
          {item.o.map((o, k) => (
            <button
              key={o}
              className={`opt ${answered ? (k === item.a ? 'ok' : k === round.picked ? 'bad' : '') : ''}`}
              disabled={answered}
              onClick={() => pick(k)}
            >
              {o}
            </button>
          ))}
        </div>
        {answered && (
          <>
            <p className="fine" style={{ fontSize: 13, color: 'var(--fg)' }}>
              {round.picked === item.a ? 'Correct. ' : 'Not quite. '}
              {item.e}
            </p>
            <div className="row">
              <button className="btn btn-accent" onClick={next}>{round.i + 1 < total ? 'Next question' : 'See score'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
