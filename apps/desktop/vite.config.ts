import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spreadIs } from './scripts/css/spread-is.mjs';

export default defineConfig({
  plugins: [react()],
  base: './',
  css: { postcss: { plugins: [spreadIs()] } },   // a rule that ends in :is() is written out, so the browser tries it only where it belongs (scripts/css/spread-is.mjs)
  build: {
    outDir: 'dist/renderer',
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
