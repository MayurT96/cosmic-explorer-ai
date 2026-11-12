// All data access goes through this file.
//
// With VITE_API_URL empty  -> built-in mock data (works with no backend).
// With VITE_API_URL=http://localhost:8080 -> the same functions call the Spring Boot REST API.
//
// Public endpoints (JSON):
//   GET  /api/planets                 -> [ { id, name, type, blurb, ... } ]
//   GET  /api/exoplanets              -> [ { id, name, host, star, type, radiusE, periodD, au, distLy, hz, year } ]
//   GET  /api/missions                -> [ { y, n, by, t, body?, plan? } ]
//   GET  /api/quiz                    -> [ { q, o: [..4 options], a: index, e: explanation } ]
//   POST /api/assistant/chat          body { question }  -> { answer }
//   GET  /api/nasa/apod               -> NASA Astronomy Picture of the Day
//   POST /api/auth/register           body { name, email, password } -> { name, token }
//   POST /api/auth/login              body { email, password }       -> { name, token }
// Needs "Authorization: Bearer <token>":
//   GET  /api/me                      -> { name, email, bestScore }
//   GET/POST/DELETE /api/me/history   -> [ { kind, text, at } ]
//   GET  /api/me/favourites           -> [ "earth", "mars" ]
//   PUT/DELETE /api/me/favourites/{id}
//   PUT  /api/me/best                 body { score }
import { SOLAR, EXO } from '../data/planets.js';
import { MISSIONS } from '../data/missions.js';
import { QUIZ } from '../data/quiz.js';
import { answer } from '../data/assistant.js';

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const USING_MOCK = !BASE;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function token() {
  try {
    return localStorage.getItem('cea-token');
  } catch {
    return null;
  }
}

async function http(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const t = token();
  if (t) headers.Authorization = 'Bearer ' + t;
  let res;
  try {
    res = await fetch(BASE + path, { ...options, headers });
  } catch {
    const err = new Error('Could not reach the server. Is the backend running?');
    err.status = 0;
    throw err;
  }
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    const err = new Error((data && data.message) || 'Request failed (' + res.status + ')');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---------- public data ----------
export const getPlanets = () => (USING_MOCK ? wait(100).then(() => SOLAR) : http('/api/planets'));
export const getExoplanets = () => (USING_MOCK ? wait(150).then(() => EXO) : http('/api/exoplanets'));
export const getMissions = () => (USING_MOCK ? wait(100).then(() => MISSIONS) : http('/api/missions'));
export const getQuiz = () => (USING_MOCK ? wait(100).then(() => QUIZ) : http('/api/quiz'));
export const getApod = () => http('/api/nasa/apod');

export async function askAssistant(question, simple = false) {
  if (USING_MOCK) {
    await wait(650);
    return answer(question);
  }
  const r = await http('/api/assistant/chat', { method: 'POST', body: JSON.stringify({ question, simple }) });
  return r.answer;
}

// ---------- accounts ----------
export async function login(email, password) {
  if (USING_MOCK) {
    await wait(250);
    return { name: (email.split('@')[0] || 'Explorer').slice(0, 24), token: 'demo' };
  }
  return http('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function register(name, email, password) {
  if (USING_MOCK) {
    await wait(250);
    return { name: (name || '').trim().slice(0, 24) || 'Explorer', token: 'demo' };
  }
  return http('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
}

// ---------- signed-in user data (only called when a backend is connected) ----------
export const getMe = () => http('/api/me');
export const getHistory = () => http('/api/me/history');
export const addHistory = (kind, text) => http('/api/me/history', { method: 'POST', body: JSON.stringify({ kind, text }) });
export const clearHistory = () => http('/api/me/history', { method: 'DELETE' });
export const getFavourites = () => http('/api/me/favourites');
export const addFavourite = (id) => http('/api/me/favourites/' + encodeURIComponent(id), { method: 'PUT' });
export const removeFavourite = (id) => http('/api/me/favourites/' + encodeURIComponent(id), { method: 'DELETE' });
export const saveBest = (score) => http('/api/me/best', { method: 'PUT', body: JSON.stringify({ score }) });
