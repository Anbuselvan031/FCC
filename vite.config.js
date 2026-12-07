import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchTournamentPayload } from './api/tournament.js';

function tournamentDevMiddleware() {
  return {
    name: 'tournament-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/tournament', async (req, res, next) => {
        if (req.method !== 'GET') return next();
        try {
          const payload = await fetchTournamentPayload();
          res.statusCode = payload.ok ? 200 : 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tournamentDevMiddleware()],
  server: {
    port: 3000,
    host: true
  }
});
