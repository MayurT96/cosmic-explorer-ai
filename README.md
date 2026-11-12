# Cosmic Explorer AI (frontend)

React + Vite frontend for an interactive 3D Solar System explorer. It runs on built-in sample data with no backend, and connects to the Spring Boot backend (`../cosmic-explorer-backend`) by setting one environment variable.

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

## Connect the backend

1. Start the backend (see its README). It listens on http://localhost:8080.
2. Copy `.env.example` to `.env` and set:
   ```
   VITE_API_URL=http://localhost:8080
   ```
3. Restart `npm run dev`. Changes to `.env` need a restart.

With the backend connected:
- Exoplanets, missions, quiz and the AI assistant come from the API.
- You can create an account and sign in. History, favourites and the quiz best score are saved to your account.
- The Dashboard shows NASA's Astronomy Picture of the Day.

With `VITE_API_URL` empty, everything runs on sample data and the sign-in is a demo.

## Real planet textures (optional)

See `public/textures/README.txt`. Drop image files in `public/textures` and list them in `manifest.json`. No code change needed.

## Deploy

`npm run build` makes the `dist` folder. On Vercel set `VITE_API_URL` and deploy; `vercel.json` handles routing.

## Pages

| Page | Route | What it does |
| --- | --- | --- |
| Solar System | `/` | 3D Sun, 8 planets, Pluto, moons, asteroid belt, guided tour, Real date mode, True distances mode |
| Compare | `/compare` | Search planets and exoplanets, compare two side by side |
| Exoplanets | `/exoplanets` | 14 exoplanets, filters, habitable-zone diagram, size vs orbit chart |
| Missions | `/missions` | India and world mission timeline |
| Live | `/live` | ISS tracker, asteroids today, upcoming launches (public APIs, need internet) |
| Sky | `/sky` | Planets to look for tonight |
| Tools | `/tools` | Weight and age on other planets, Moon phase, travel time |
| Quiz | `/quiz` | 6 random questions from a bank of 12 |
| AI Assistant | `/assistant` | Chat, voice input, Clear chat, Explain simply (backend mode) |
| Dashboard | `/dashboard` | Sign in, history, favourites, preferences, NASA picture |

## Project structure

```
src/
  main.jsx, App.jsx        app shell, routes, navbar
  context/AppContext.jsx   user, history, favourites, quiz best score, chat
  services/api.js          ALL data access (mock or Spring Boot)
  data/                    sample data used in mock mode and by the 3D scene
  scene/solarScene.js      Three.js scene (planets, orbits, camera, picking)
  scene/textures.js        procedural planet textures (no image files needed)
  pages/                   one file per page
  components/PlanetPanel.jsx
```

## Still read from local files

- The 3D scene and planet details read `src/data/planets.js`, because the scene needs the planet list before any request finishes. The backend serves the same data at `/api/planets` (`getPlanets()` in `api.js` is ready for it).
- Compare, Tools and favourites also use `planets.js`.
- Planet textures are generated in code. For photo-real planets, add NASA or Solar System Scope texture images and load them in `src/scene/solarScene.js`.
- Real date mode uses a circular-orbit model, so positions are approximate.
