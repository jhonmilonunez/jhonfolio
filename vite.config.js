import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Where /api calls go in dev. With a RIOT_API_KEY in .env.local, they go to the
// local Express proxy (server/index.js, run via `npm run dev:full`). Without
// one, they go to the deployed site's API, so the TFT card still shows live
// data locally. Set DEV_API_TARGET to override either way.
const LOCAL_API = 'http://localhost:3000';
const DEPLOYED_API = 'https://jhonmilonunez.vercel.app';

export default defineConfig(({ mode }) => {
  // '' prefix: read every variable, not just VITE_* ones. Used only here, in
  // Node; nothing from this is exposed to the browser bundle.
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.DEV_API_TARGET || (env.RIOT_API_KEY ? LOCAL_API : DEPLOYED_API);

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
        },
      },
    },
  };
});
