import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { spreadIs } from './scripts/css/spread-is.mjs';
import { laterWords } from './scripts/later-words.mjs';

// THE PHONE COMPANION'S OWN BUILD (MOBILE-B). It runs after the desk's (package.json build:web), into the same dist-web, and is separate ON PURPOSE. As a second entry of the desk's build it renamed the
// desk's bundle (assets/index-* became main-*), which the stale-tab guard (server/src/build.ts, store/clientBuild.ts) and the harness find the build by, and it split the desk's code into a shared file.
export default defineConfig({
  plugins: [laterWords({ src: fileURLToPath(new URL('./src', import.meta.url)), entry: fileURLToPath(new URL('./src/mobile/main.tsx', import.meta.url)) }), react()],   // (as vite.config.ts: what the phone never says it never fetches)
  base: './',
  css: { postcss: { plugins: [spreadIs()] } },   // (as vite.config.ts)
  publicDir: false,   // the desk's build has already copied public/, the companion's manifest and offline helper with it
  build: {
    outDir: 'dist-web',
    emptyOutDir: false,
    rollupOptions: { input: { m: fileURLToPath(new URL('./m/index.html', import.meta.url)) } },
  },
});
