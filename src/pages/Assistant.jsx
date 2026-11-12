import { useEffect, useRef, useState } from 'react';
import { SUGGEST, FOLLOW } from '../data/assistant.js';
import { USING_MOCK } from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import T from '../components/T.jsx';

export default function Assistant() {
  const { chat, typing, ask, clearChat } = useApp();
  const [text, setText] = useState('');
  const [simple, setSimple] = useState(false);
  const [listening, setListening] = useState(false);
  const boxRef = useRef(null);
  const recRef = useRef(null);
  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  useEffect(() => () => recRef.current && recRef.current.abort(), []);

  const mic = () => {
    if (!SR) return;
    if (listening && recRef.current) {
      recRef.current.stop();
      return;
    }
    const r = new SR();
    r.lang = 'en-IN';
    r.interimResults = false;
    r.onresult = (e) => setText(e.results[0][0].transcript.slice(0, 200));
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
    }
  };

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [chat, typing]);

  const asked = chat.filter((m) => m.who === 'user').map((m) => m.text.toLowerCase());
  const lastIsBot = chat.length > 0 && chat[chat.length - 1].who === 'bot';
  const follow = FOLLOW.filter((q) => !asked.includes(q.toLowerCase())).slice(0, 3);

  const submit = (e) => {
    e.preventDefault();
    ask(text, simple);
    setText('');
  };

  return (
    <div className="page">
      <div>
        <h1 className="page-title"><T>AI space assistant</T></h1>
        {USING_MOCK && (
          <div className="banner" style={{ marginTop: 8 }}>
            Sample replies from a small built-in list. The real AI service connects through the Spring Boot backend. Always check answers with reliable science.
          </div>
        )}
      </div>
      <div className="msgs" ref={boxRef} aria-live="polite">
        {chat.map((m, i) => (
          <div key={i} className={`msg ${m.who}`}>
            {m.text.split('\n').map((line, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {line}
              </span>
            ))}
          </div>
        ))}
        {typing && <div className="msg typing">Thinking…</div>}
        {!typing && lastIsBot && follow.length > 0 && (
          <div className="follow">
            {follow.map((q) => (
              <button key={q} className="btn" type="button" onClick={() => ask(q, simple)}>{q}</button>
            ))}
          </div>
        )}
      </div>
      <div className="sugg">
        {SUGGEST.map((s) => (
          <button key={s} className="btn" type="button" onClick={() => ask(s, simple)}>{s}</button>
        ))}
        {!USING_MOCK && (
          <button className="btn" type="button" aria-pressed={simple} onClick={() => setSimple((v) => !v)}>
            <T>Explain simply</T>
          </button>
        )}
        <button className="btn" type="button" onClick={clearChat} disabled={chat.length === 0}>
          <T>Clear chat</T>
        </button>
      </div>
      <form className="ask-row" onSubmit={submit} autoComplete="off">
        <label className="sr-only" htmlFor="askInput">Your question</label>
        <input
          className="field" id="askInput" type="text" maxLength={200} value={text}
          placeholder="Ask about planets, stars, galaxies…" onChange={(e) => setText(e.target.value)}
        />
        {SR && (
          <button
            className={'btn' + (listening ? ' mic-on' : '')} type="button" aria-pressed={listening}
            aria-label="Speak your question" onClick={mic}
          >
            {listening ? 'Listening…' : <T>Mic</T>}
          </button>
        )}
        <button className="btn btn-accent" type="submit"><T>Ask</T></button>
      </form>
    </div>
  );
}
