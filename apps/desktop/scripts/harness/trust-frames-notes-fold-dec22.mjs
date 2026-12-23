// TRUST: FRAMES OF THE FOOTNOTES FOLD AS BUILT (Fable, Dec 22, 5:32 pm, "Build 6 now"; menus-r2-09). 2560 x 1250 first, then 1366; four themes, day and night. A camera, not a check of the app.
// Per theme, room and size: fold-* (the Sections tab with the fold under the list, Footnotes), ends-* (after the switch to Endnotes, with its line and Undo), jump-* (a note in Section 2 pressed). Not for a train.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 300)}`}`); };
const THEMES = [['plateau', 'arbor'], ['machina', 'machina'], ['flux', 'flux'], ['nomad', 'nomad']];
const ROOMS = [['day', 'light'], ['night', 'dark']];
const SIZES = [[2560, 1250], [1366, 768]];
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-notes-fold-dec22-frames');
const ONE = 'The harbour keeps two calendars. The official one runs from January, as the ledgers do.[^1] The working one runs from the first warm landing, and nobody has ever written it down.\n\n[^1]: Two skippers gave the same date without being asked.';
const TWO = 'Three harbour books survive for the period. Two agree.[^1] The third counts a boat that the others do not.[^2]\n\n[^1]: The 1841 book was rebound; its first leaf is missing.\n[^2]: Tonnage is given in the old measure throughout.';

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
          await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1');" : ''} true`);
          await app.reload();
          await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
          await ev(`(() => {
            const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id);
            const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + n + '.000Z', source: 'page', origin: 'project', projectId: p.id, pageType: 'manuscript' });
            page('ns-1', ${JSON.stringify(ONE)}, 0); page('ns-2', ${JSON.stringify(TWO)}, 1);
            window.wrizoPatchEntry('ns-1', { orderIndex: 0 }); window.wrizoPatchEntry('ns-2', { orderIndex: 1 });
            localStorage.setItem('wrizo-mode-page-ns-1', 'drafting'); localStorage.setItem('wrizo-mode-page-ns-2', 'drafting');
            window.wrizoFlushNow(); return null; })()`);
          await app.reload();
          await ev(`location.hash = '#/page/ns-1'; true`);
          await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
          await room(theme, read);
          await sleep(900);
          await ev(`document.querySelector('.desk-mode-tab[data-mode-key="draft"]')?.click(); true`);
          await sleep(600);
          if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-sliver-grip')?.click(); true"); await sleep(600); }
          await ev("document.getElementById('wz-sliver-tab-parts')?.click(); true");
          await app.waitFor("!!document.querySelector('.wz-sliver [data-notes-fold]')", { label: 'the fold', timeout: 8000 }).catch(() => {});
          await sleep(700);
          await app.mouseMove(w - 80, h - 60);
          const rows = await ev("document.querySelectorAll('.wz-sliver [data-note-row]').length");
          await shot(`fold-${tag}.png`);
          ok(`[${tag}] the fold stands under the Sections list with three notes`, rows === 3, rows);
          await ev("document.querySelector('.wz-sliver [data-notes-to=\"endnote\"]')?.click(); true");
          await sleep(900);
          await app.mouseMove(w - 80, h - 60);
          const now = await ev("(document.querySelector('.wz-sliver [data-notes-to=\"endnote\"]') || {}).getAttribute?.('aria-pressed')");
          await shot(`ends-${tag}.png`);
          ok(`[${tag}] after the switch Endnotes is the one pressed`, now === 'true', now);
          await ev("document.querySelector('.wz-sliver [data-note-row=\"2\"]')?.click(); true");
          await app.waitFor("location.hash.includes('ns-2')", { label: 'Section 2', timeout: 8000 }).catch(() => {});
          await sleep(1100);
          await room(theme, read);
          await sleep(300);
          await shot(`jump-${tag}.png`);
          ok(`[${tag}] a note pressed opens its Section`, await ev("location.hash.includes('ns-2')"), await ev('location.hash'));
        }
      }
    }
  });
} catch (e) {
  ok('the camera ran', false, e && e.message);
}
console.log(`\nTRUST-FRAMES-NOTES-FOLD-DEC22 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
