// THE COMPANION'S OWN ENTRY (MOBILE slice 1): /m/ on the same server, its own page and its own bundle, so today's Wrizo loads none of it. Wider than 1100 px there is nothing to offer: the desk gets today's Wrizo, untouched.
import React from 'react';
import ReactDOM from 'react-dom/client';
// the test version's faces, from the app's own files (never a web-font call)
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource-variable/source-sans-3/wght-italic.css';
import './mobile.css';
import { initTheme } from '../store/theme';
import { initThemePrefs } from '../store/themePrefs';
import { initDress } from './dress';
import { DRESS_FACES } from './dressFaces';
import { Companion } from './Companion';
import { installDropGuard } from '../store/dropGuard';
import { installCurlyFields } from '../store/curlyFields';
import { showingKept } from '../store/showingMark';
import { onStoreSlow, storageReady } from '../store/persistence/core';
import { storeAnswered, storeUnreadable } from '../storeUnreadable';
import { installed } from './panes';

import { DESK_MIN_WIDTH } from './wide';
export { DESK_MIN_WIDTH };

// STORAGE STEP 2: the companion starts once the device's copy is in the cache, as the desk does (store/persistence/core.ts)
const start = (): void => {
  installDropGuard();   // a dropped link or file never leaves the companion either
  initTheme();
  initThemePrefs();
  initDress(DRESS_FACES);
  installCurlyFields();   // the phone's own boxes curl her quotes as she types, by the desk's rule (Fable, Dec 26; store/curly.ts)
  if ('serviceWorker' in navigator) {
    // the app's own files only, so the companion opens with no signal (public/m/sw.js)
    navigator.serviceWorker.register('/m/sw.js', { scope: '/m/' }).catch(() => { /* no helper: it still works with a signal */ });
  }
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <Companion />
    </React.StrictMode>,
  );
};

// (handed to a reader, asked for Show by the desk's own door, or installed, it stays here at any width: mobile/handOver.ts, mobile/panes.ts)
if (window.matchMedia(`(min-width: ${DESK_MIN_WIDTH}px)`).matches && !showingKept() && !window.location.hash.startsWith('#/show/') && !installed()) {
  window.location.replace('/');
} else {
  (window as unknown as { wrizoReady?: Promise<void> }).wrizoReady = (onStoreSlow(storeUnreadable), storageReady.then(() => { storeAnswered(); start(); }, storeUnreadable));
}
