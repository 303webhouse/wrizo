import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { spreadIs } from './scripts/css/spread-is.mjs';
import { laterWords } from './scripts/later-words.mjs';
import path from 'node:path';

export default defineConfig({
  plugins: [laterWords({ src: path.resolve(__dirname, 'src'), entry: path.resolve(__dirname, 'src/main.tsx') }), react()],   // the words of the parts that wait travel with them (scripts/later-words.mjs)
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
