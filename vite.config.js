import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server: when VITE_API_URL is empty the app uses built-in mock data.
// To talk to Spring Boot locally, set VITE_API_URL=http://localhost:8080 in .env
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
