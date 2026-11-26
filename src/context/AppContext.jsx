import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as api from '../services/api.js';
import { answer } from '../data/assistant.js';
import { HI } from '../data/i18n.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

function read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

// With a backend connected, signed-in users' history, favourites and best score live on the server.
// Without one (mock mode) everything stays in this browser's localStorage.
const REMOTE = !api.USING_MOCK;

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => read('cea-user', null));
  const [history, setHistory] = useState(() => read('cea-history', []));
  const [favs, setFavs] = useState(() => read('cea-favs', []));
  const [best, setBestState] = useState(() => read('cea-best', 0));
  const [prefs, setPrefs] = useState({ speed: 1, labels: true, paused: false });
  const [chat, setChat] = useState(() => [
    { who: 'user', text: 'What is an exoplanet?' },
    { who: 'bot', text: answer('What is an exoplanet?') },
  ]);
  const [theme, setThemeState] = useState(() => (read('cea-theme', 'dark') === 'light' ? 'light' : 'dark'));
  const [lang, setLangState] = useState(() => (read('cea-lang', 'en') === 'hi' ? 'hi' : 'en'));
  const [typing, setTyping] = useState(false);
  const typingRef = useRef(false);
  const userRef = useRef(user);
  userRef.current = user;
  const favsRef = useRef(favs);
  favsRef.current = favs;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f3f5fb' : '#05070f');
    write('cea-theme', theme);
    write('cea-lang', lang);
  }, [theme, lang]);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'light' ? 'dark' : 'light')), []);
  const toggleLang = useCallback(() => setLangState((l) => (l === 'hi' ? 'en' : 'hi')), []);
  const tr = useCallback((s) => (lang === 'hi' && HI[s]) || s, [lang]);

  useEffect(() => write('cea-history', history), [history]);
  useEffect(() => write('cea-favs', favs), [favs]);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem('cea-user');
      localStorage.removeItem('cea-token');
    } catch {
      /* storage unavailable */
    }
  }, []);

  // load the signed-in user's data from the server
  const sync = useCallback(async () => {
    if (!REMOTE) return;
    try {
      const [h, f, me] = await Promise.all([api.getHistory(), api.getFavourites(), api.getMe()]);
      setHistory(h);
      setFavs(f);
      setBestState(me.bestScore);
    } catch (e) {
      if (e.status === 401) logout(); // token expired or invalid
    }
  }, [logout]);

  useEffect(() => {
    if (user) sync();
  }, [user, sync]);

  const addHistory = useCallback((kind, text) => {
    setHistory((h) => {
      if (h[0] && h[0].kind === kind && h[0].text === text) return h;
      return [{ kind, text, at: Date.now() }, ...h].slice(0, 30);
    });
    if (REMOTE && userRef.current) api.addHistory(kind, text).catch(() => {});
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    if (REMOTE && userRef.current) api.clearHistory().catch(() => {});
  }, []);

  const toggleFav = useCallback((id) => {
    const has = favsRef.current.includes(id);
    setFavs((f) => (has ? f.filter((x) => x !== id) : f.includes(id) ? f : [...f, id]));
    if (REMOTE && userRef.current) (has ? api.removeFavourite(id) : api.addFavourite(id)).catch(() => {});
  }, []);

  const setBest = useCallback((n) => {
    setBestState(n);
    write('cea-best', n);
    if (REMOTE && userRef.current) api.saveBest(n).catch(() => {});
  }, []);

  const finishAuth = (r) => {
    try {
      localStorage.setItem('cea-token', r.token || '');
    } catch {
      /* storage unavailable */
    }
    setUser(r.name);
    write('cea-user', r.name);
  };

  const login = useCallback(async (email, password) => {
    finishAuth(await api.login(email, password));
  }, []);

  const register = useCallback(async (name, email, password) => {
    finishAuth(await api.register(name, email, password));
  }, []);

  const ask = useCallback(
    async (question, simple = false) => {
      const q = (question || '').trim();
      if (!q || typingRef.current) return;
      setChat((c) => [...c, { who: 'user', text: q }]);
      addHistory('Question', q);
      typingRef.current = true;
      setTyping(true);
      try {
        const text = await api.askAssistant(q, simple);
        setChat((c) => [...c, { who: 'bot', text }]);
      } catch (e) {
        setChat((c) => [...c, { who: 'bot', text: e.message || 'The assistant could not be reached. Try again in a moment.' }]);
      } finally {
        typingRef.current = false;
        setTyping(false);
      }
    },
    [addHistory]
  );

  const clearChat = useCallback(() => {
    if (!typingRef.current) setChat([]);
  }, []);

  const value = useMemo(
    () => ({
      user, login, register, logout, history, addHistory, clearHistory, favs, toggleFav,
      best, setBest, prefs, setPrefs, chat, typing, ask, clearChat,
      theme, toggleTheme, lang, toggleLang, tr,
    }),
    [user, login, register, logout, history, addHistory, clearHistory, favs, toggleFav, best, setBest, prefs, chat, typing, ask, clearChat, theme, toggleTheme, lang, toggleLang, tr]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
