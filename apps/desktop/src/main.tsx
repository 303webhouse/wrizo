import React from 'react';
import ReactDOM from 'react-dom/client';
// Fonts bundled locally (no CDN) so the app renders fully offline.
// Wrizo brand: Figtree (titles/UI), Crimson Pro (body/writing surface).
import '@fontsource-variable/figtree';
import '@fontsource-variable/crimson-pro';
// S1 — Courier Prime, scoped to the script surface only (--font-script);
// not variable-weight, so Regular + Bold load as two explicit files.
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
// TH1 Slice 2 — Flux's chromeLabel/contentLabel font slots (canon §4). Not
// variable-weight; loaded at the exact cuts the canon table names. Unused by
// Plateau today (its slot values stay Figtree/Crimson Pro) — bundled now so
// TH2 ships zero new npm deps, per the brief's constraint.
import '@fontsource/rajdhani/500.css';
import '@fontsource/rajdhani/600.css';
import '@fontsource/rajdhani/700.css';
import '@fontsource/chakra-petch/400.css';
import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/600.css';
// THEME PICKER (theme-rules.md B.4 / the picker's own brief) - Flux's card wordmark, bundled
// locally like every other theme font here, no CDN. One weight: a wordmark is static display
// text, never a body face.
import '@fontsource/silkscreen/400.css';
import { App } from './App';
import { LastResort } from './components/Boundary';
import './index.css';
// FLUX WIRE IN - the Corridor's stylesheet and its root marker (data-wirein), for every writer; every rule in it is scoped to the Flux theme (src/flux3/wireIn.ts)
import './flux3/wireIn';
import { getTheme, initTheme } from './store/theme';
import { endFluxSittingAtBoot } from './store/fluxSitting';
import { initThemePrefs } from './store/themePrefs';
import { initThemeCast } from './store/themeCast';
// Machina's faces register here (and ONLY here - see store/themeFonts.ts); they load on the theme's first use, never at boot.
import './store/themeFontFaces';
// TH2 — registers Flux's texture/glow handlers onto TH1's effects scaffold
// (registerThemeFx side effect). Import-for-effect only; nothing here reads
// the binding. Harmless on Plateau — registration just sits unused.
import './store/fluxThemeFx';
// DELETE FOR GOOD: window.wrizoDelete + window.wrizoDestructive (store/deleteSeams.ts), registered once at start like the other seams
import './store/deleteSeams';
// THE FILE STORE (store/files.ts): window.wrizoFiles, as the other seams
import { installFileSeams } from './store/files';
// THE ROOM, SAVED TO THE ACCOUNT (Fable, Nov 19): the saved choice onto <html data-room> before either theme's room module loads, and her picks into the account
import './store/roomPref';
import './store/deskTheme';   // the theme she last chose at the desk, saved to her account for her phone (MOBILE)
// THE SESSION'S WRITING SETTINGS, SAVED TO THE ACCOUNT (Fable, Nov 20): the device key mirrored into the `writing` fact, in every theme and with the reorg's switch off
import './store/writingPref';
// FLUX3 - the redesign's styles and root mark load only under ?flux3=1 (a separate chunk, never fetched without the flag)
import { FLUX3 } from './flux3/flag';
import { isArbor2, arbor2Enabled } from './arbor2/flag';
import { isMachina2, machina2Enabled } from './machina2/flag';
import { subscribeTheme } from './store/theme';

// AN OUTSIDE DROP NEVER LEAVES WRIZO (store/dropGuard.ts): a link or a file dropped where nothing takes it is refused, never opened
import { installDropGuard } from './store/dropGuard';
import { hearSecondPress } from './store/secondPress';
// NOMAD'S ROOM (src/nomad/mount.tsx; Fable's build brief, Dec 1): loaded only on a device that asked for Nomad (?nomad=1, store/nomadGate.ts), at boot when Nomad is the theme or the first time she switches to it.
// On every other device this chunk is never fetched and nothing of Nomad runs.
import { NOMAD_GATE } from './store/nomadGate';
import { showingKept } from './store/showingMark';
import { isNomad } from './nomad/flag';
// FUGUE, the fifth look (src/fugue/mount.tsx), behind its builders' key (store/fugueGate.ts) and fetched only where it is worn
import { FUGUE_GATE } from './store/fugueGate';
import { isFugue } from './fugue/flag';
// STORAGE STEP 2: nothing of the app starts, and nothing is drawn, before the device's copy is in the cache (store/persistence/core.ts). The first boot after the move never shows an empty app.
import { onStoreSlow, storageReady } from './store/persistence/core';
import { installCurlyFields } from './store/curlyFields';
import { storeAnswered, storeUnreadable } from './storeUnreadable';
import { dressFirst, inTime } from './firstLook';
import { liftGround } from './store/ground';

// what her first screen wears, read from this device's small settings and sent for while the store is still being read (firstLook.ts)
const dress = (): Promise<void> => {
  // TH1 — apply the theme + preference attributes to <html> before the first
  // render so there is never a themeless/wrong-voice flash.
  initTheme();
  endFluxSittingAtBoot();   // D10: a later open ends her one sitting in Flux, before the first paint (store/fluxSitting.ts)
  initThemePrefs();
  initThemeCast();
  return dressFirst(getTheme());
};

const start = async (dressed: Promise<void>): Promise<void> => {
  installFileSeams();
  hearSecondPress();
installDropGuard();
  installCurlyFields();
  const look: Promise<unknown>[] = [dressed];
  if (FLUX3) look.push(import('./flux3/boot'));
  // THE ARBOR REDESIGN (src/arbor2/flag.ts): on by default in Arbor (Nick, Nov 15). Its CSS and modules load when Arbor is the theme at boot, or the
  // first time a writer switches to Arbor in the session; under the test-only ?arbor2=0 nothing is fetched.
  if (isArbor2()) look.push(import('./arbor2/mount'));
  else if (arbor2Enabled()) { const off = subscribeTheme((t) => { if (t === 'plateau') { off(); void import('./arbor2/mount'); } }); }
  // MACHINA'S LOOK (src/machina2/flag.ts): on by default in Machina (Fable, Nov 19), loaded the same way - Machina at boot, or the first switch to it;
  // under the test-only ?machina2=0 nothing is fetched.
  if (isMachina2()) look.push(import('./machina2/mount'));
  else if (machina2Enabled()) { const off = subscribeTheme((t) => { if (t === 'machina') { off(); void import('./machina2/mount'); } }); }
  if (isNomad()) look.push(import('./nomad/mount'));
  else if (NOMAD_GATE) { const off = subscribeTheme((t) => { if (t === 'nomad') { off(); void import('./nomad/mount'); } }); }
  if (isFugue()) look.push(import('./fugue/mount'));
  else if (FUGUE_GATE) { const off = subscribeTheme((t) => { if (t === 'volant') { off(); void import('./fugue/mount'); } }); }

  await inTime(Promise.all(look));
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <LastResort><App /></LastResort>
    </React.StrictMode>,
  );
  liftGround();
};

// HAND OVER (MOBILE-B; Fable, Dec 24, 4:14 pm: "a few lines, read before anything is drawn"): while this phone is in a reader's hands, the front door goes back to the reader's page (mobile/handOver.ts). Nothing of hers is opened first.
if (showingKept()) window.location.replace('/m/');
else {
  const dressed = dress();
  (window as unknown as { wrizoReady?: Promise<void> }).wrizoReady = (onStoreSlow(storeUnreadable), storageReady.then(() => { storeAnswered(); return start(dressed); }, storeUnreadable));
}
