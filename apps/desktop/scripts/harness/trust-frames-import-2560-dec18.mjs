// TRUST: FRAMES OF THE IMPORT SCREEN FOR NICK'S DECISION (Fable, Dec 18, 9:01 pm: "the import screen as it stands today (#/import signed in, reached from a typed #/drawers), 2560 x 1250 first, then 1366, four themes, day and night; and the /drawers page itself once").
// A camera, not a check of the app. Per theme, room and size: import-pick-* (step 0: which Drawer/Project), import-paste-* (the paste screen). Plus drawers-machina-night-2560 and -1366 (the island's front page). Not for a train; run on Actions.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 400)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const SIZES = [[2560, 1250], [1366, 768]];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-import-2560-dec18-frames');

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    for (const [w, h] of SIZES) {
      await app.emulateDpr(1, w, h);
      for (const [theme, name] of THEMES) {
        for (const [label, read] of ROOMS) {
          const tag = `${name}-${label}-${w}`;
          await app.goto('/');
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} true`);
          await app.reload();
          await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
          await ev(`(() => { const d = window.wrizoCreateDrawer('Kingdom'); window.wrizoCreateBinder('Tidebreak', 'book', d.id); window.wrizoCreateBinder('The Salt Road', 'book', d.id); window.wrizoFlushNow(); return null; })()`);
          await app.reload();
          await ev(`history.replaceState(null, '', '/${theme === 'nomad' ? '?nomad=1' : ''}#/import'); window.dispatchEvent(new HashChangeEvent('hashchange')); true`);
          await app.waitFor("!!document.querySelector('.import-draft')", { label: 'import', timeout: 20000 }).catch(() => {});
          await sleep(1200);
          await room(theme, read);
          await app.mouseMove(w - 60, h - 50);
          await sleep(900);
          const pick = await ev(`({ binders: document.querySelectorAll('.import-binder').length, title: (document.querySelector('.import-title') || {}).textContent || '' })`);
          await shot(`import-pick-${tag}.png`);
          ok(`[${tag}] the import screen's first step is on screen with the two Projects to pick from`, pick.binders === 2, pick);
          await ev(`document.querySelector('.import-binder') && document.querySelector('.import-binder').click(); true`);
          await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'paste step', timeout: 8000 }).catch(() => {});
          await sleep(600);
          await app.mouseMove(w - 60, h - 50);
          const paste = await ev(`({ ta: !!document.querySelector('.import-textarea'), kinds: document.querySelectorAll('.import-kind').length })`);
          await shot(`import-paste-${tag}.png`);
          ok(`[${tag}] the paste step is on screen (a text box and three kinds)`, paste.ta && paste.kinds === 3, paste);
          if (name === 'machina' && label === 'night') {
            await ev(`history.replaceState(null, '', '/#/drawers'); window.dispatchEvent(new HashChangeEvent('hashchange')); true`);
            await app.waitFor("!!document.querySelector('.dz-pagehead')", { label: 'drawers', timeout: 15000 }).catch(() => {});
            await sleep(1000);
            await app.mouseMove(w - 60, h - 50);
            const dr = await ev(`({ head: !!document.querySelector('.dz-pagehead'), importBtn: [...document.querySelectorAll('.dz-pagehead-actions button')].map((b) => b.textContent.trim()) })`);
            await shot(`drawers-${tag}.png`);
            ok(`[${tag}] the /drawers page is on screen with its "Import a draft" button`, dr.head && dr.importBtn.some((t) => /Import/.test(t)), dr);
          }
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 34;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-IMPORT-2560-DEC18 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-IMPORT-2560-DEC18 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
