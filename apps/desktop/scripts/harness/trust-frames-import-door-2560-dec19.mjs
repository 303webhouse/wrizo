// TRUST: FRAMES OF THE IMPORT DOOR AS BUILT (Fable, Dec 19, 12:56 pm: frames at 2560 x 1250 first, then 1366; four themes, day and night). A camera, not a check of the app. Per theme, room and size:
// door-popout-* (the Projects pop-out open on a Page, the Import a Draft row under + New Project), door-pick-* (the screen's first step, under today's rail), door-paste-* (the paste step). Not for a train; run on Actions.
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
const TEXT = 'Salt on his coat when he came in, and the lamp already lit. She did not ask where he had been.';
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-import-door-2560-dec19-frames');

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
          await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
          await ev(`(() => { const d = window.wrizoCreateDrawer('Kingdom'); window.wrizoCreateBinder('Tidebreak', 'book', d.id); window.wrizoCreateBinder('The Salt Road', 'book', d.id); window.wrizoCreateJournalPage({ id: 'fd-a', text: ${JSON.stringify(TEXT)}, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-fd-a', 'drafting'); window.wrizoFlushNow(); return null; })()`);
          await app.reload();
          await ev(`location.hash = '#/page/fd-a'; true`);
          await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
          await room(theme, read);
          await sleep(1200);
          await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-projects"]')?.click(); true`);
          await app.waitFor("!!document.querySelector('[data-import-draft]')", { label: 'the pop-out', timeout: 8000 }).catch(() => {});
          await sleep(700);
          await app.mouseMove(w - 80, h - 60);
          const pop = await ev(`!!document.querySelector('[data-import-draft]')`);
          await shot(`door-popout-${tag}.png`);
          ok(`[${tag}] the Projects pop-out shows Import a Draft`, pop === true, pop);
          await ev(`document.querySelector('[data-import-draft]')?.click(); true`);
          await app.waitFor("document.querySelectorAll('.import-binder').length > 0", { label: 'step one', timeout: 10000 }).catch(() => {});
          await sleep(900);
          await app.mouseMove(w - 80, h - 60);
          const pick = await ev(`({ rail: !!document.querySelector('[data-reorg-rail]'), old: !!document.querySelector('.desk-rail'), binders: document.querySelectorAll('.import-binder').length })`);
          await shot(`door-pick-${tag}.png`);
          ok(`[${tag}] step one stands under today's rail, no old rail, with Projects to pick`, pick.rail && !pick.old && pick.binders >= 2, pick);
          await ev(`document.querySelector('.import-binder') && document.querySelector('.import-binder').click(); true`);
          await app.waitFor("!!document.querySelector('.import-textarea')", { label: 'step two', timeout: 8000 }).catch(() => {});
          await sleep(700);
          await app.mouseMove(w - 80, h - 60);
          const paste = await ev(`({ ta: !!document.querySelector('.import-textarea'), kinds: document.querySelectorAll('.import-kind').length })`);
          await shot(`door-paste-${tag}.png`);
          ok(`[${tag}] the paste step is on screen`, paste.ta && paste.kinds === 3, paste);
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 48;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-IMPORT-DOOR-2560-DEC19 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-IMPORT-DOOR-2560-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
