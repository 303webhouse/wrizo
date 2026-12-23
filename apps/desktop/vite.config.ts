import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist/renderer',
    minify: false,   // PROBE ONLY: names kept for the profile
    emptyOutDir: false,
  },
  // Dev-only: proxy API/auth to the local server so `vite dev` can talk to it.
  // No effect on the production build (server serves the app same-origin).
  server: {
    proxy: {
      '/auth': 'http://localhost:3000',
      '/api': 'http://localhost:3000',
    },
  },
});
