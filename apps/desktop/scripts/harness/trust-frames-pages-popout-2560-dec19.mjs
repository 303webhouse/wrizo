// TRUST: FRAMES OF THE PAGES POP-OUT'S ACTS AS BUILT (Fable, Dec 19, 12:56 pm: frames at 2560 x 1250 first, then 1366; four themes, day and night). A camera, not a check of the app. Per theme, room and size:
// acts-popout-* (the Pages pop-out open on a Page with Sections: "This Page" with Move, Copy To and Trash standing, then Recent), acts-menu-* (another Page's "..." open: Move, Copy To, Add to This Project, Trash),
// acts-pick-* (Move asks where), acts-ask-* (and asks to be sure, naming the Page, its Sections and the Project). Not for a train; run on Actions.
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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-pages-popout-2560-dec19-frames');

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
          await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
          await ev(`(() => {
            const now = Date.now(); const at = (n) => new Date(now - n * 60000).toISOString();
            const K = window.wrizoCreateDrawer('Kingdom'); const H = window.wrizoCreateDrawer('Harbour');
            const T = window.wrizoCreateBinder('Tidebreak', 'book', K.id); const S = window.wrizoCreateBinder('The Salt Road', 'book', H.id);
            const page = (id, text, projectId, n) => { window.wrizoCreateJournalPage({ id, text, createdAt: at(n), origin: projectId ? 'project' : 'loose', source: 'page', projectId, pageType: 'manuscript' }); };
            page('tide-1', 'Tide one: the water came up before dawn.', T.id, 9); page('tide-2', 'Tide two: nobody on the quay had slept.', T.id, 8); page('tide-3', 'Tide three: the boats went out anyway.', T.id, 7);
            page('solo-1', 'Salt on his coat when he came in, and the lamp already lit.', S.id, 5); page('loose-1', 'A loose page that belongs to no Project yet.', null, 4);
            window.wrizoPatchEntry('tide-1', { orderIndex: 1 }); window.wrizoPatchEntry('tide-2', { orderIndex: 2 }); window.wrizoPatchEntry('tide-3', { orderIndex: 3 });
            ['tide-1', 'tide-2', 'tide-3', 'solo-1', 'loose-1'].forEach((id) => localStorage.setItem('wrizo-mode-page-' + id, 'drafting'));
            window.wrizoFlushNow(); return null; })()`);
          await app.reload();
          await ev(`location.hash = '#/page/tide-2'; true`);
          await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 25000 }).catch(() => {});
          await room(theme, read);
          await sleep(1200);
          await ev(`document.querySelector('[data-reorg-rail] [data-category="reorg-docs"]')?.click(); true`);
          await app.waitFor("!!document.querySelector('[data-page-acts]')", { label: 'the pop-out', timeout: 8000 }).catch(() => {});
          await sleep(700);
          await app.mouseMove(w - 80, h - 60);
          const pop = await ev(`!!document.querySelector('[data-page-acts] [data-page-act="move"]')`);
          await shot(`acts-popout-${tag}.png`);
          ok(`[${tag}] the Pages pop-out stands with This Page's three acts`, pop === true, pop);
          await ev(`document.querySelector('[data-reorg-group="recent"] [data-row-more="solo-1"]')?.click(); true`);
          await sleep(500);
          const menu = await ev(`[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].length`);
          await shot(`acts-menu-${tag}.png`);
          ok(`[${tag}] a Recent row's menu stands with the new items`, menu >= 6, menu);
          await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true`);
          await sleep(300);
          await ev(`document.querySelector('[data-page-act="move"]')?.click(); true`);
          await app.waitFor("!!document.querySelector('[data-page-act-pick]')", { label: 'the pick step', timeout: 8000 }).catch(() => {});
          await sleep(500);
          await app.mouseMove(w - 80, h - 60);
          const pick = await ev(`document.querySelectorAll('[data-page-act-pick]').length`);
          await shot(`acts-pick-${tag}.png`);
          ok(`[${tag}] Move asks where, listing the other Projects`, pick >= 1, pick);
          await ev(`document.querySelector('[data-page-act-pick]')?.click(); true`);
          await app.waitFor("!!document.querySelector('[data-page-act-go]')", { label: 'the confirm step', timeout: 8000 }).catch(() => {});
          await sleep(500);
          await app.mouseMove(w - 80, h - 60);
          const ask = await ev(`(document.querySelector('[data-page-act-title]') || {}).textContent || ''`);
          await shot(`acts-ask-${tag}.png`);
          ok(`[${tag}] and asks to be sure, naming the Page and the Project`, ask.includes('Tide two'), ask);
        }
      }
    }
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 64;
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nTRUST-FRAMES-PAGES-POPOUT-2560-DEC19 VERIFY: PASS (${count} checks)` : `\nTRUST-FRAMES-PAGES-POPOUT-2560-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
