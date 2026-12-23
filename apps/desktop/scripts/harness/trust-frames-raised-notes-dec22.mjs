// TRUST: FRAMES OF THE RAISED NOTE MARKS (Fable, Dec 22, 6:45 pm: pictures before anything is named). 2560 x 1250 first, then 1366; four themes, day and night. A camera, not a check. Not for a train.
// marks-* (Draft: the marks as raised numbers, the note lines at the foot), section2-* (Section 2: the count runs on), publish-* (Publish: across Sections).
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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-raised-notes-dec22-frames');
const ONE = 'The harbour keeps two calendars. The official one runs from January, as the ledgers do.[^1] The working one runs from the first warm landing,[^2] and nobody has ever written it down.[^e1]\n\n[^1]: Two skippers gave the same date without being asked.\n[^2]: The 1841 book was rebound; its first leaf is missing.\n[^e1]: Tonnage is given in the old measure throughout.';
const TWO = 'Three harbour books survive for the period. Two agree.[^1] The third counts a boat that the others do not.[^2]\n\n[^1]: Rebound in 1902.\n[^2]: See the landing book, north quay.';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    fs.mkdirSync(FRAMES, { recursive: true });
    const shot = async (name) => { const s = await app.cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(FRAMES, name), Buffer.from(s.data, 'base64')); };
    const room = (theme, label) => ev(theme === 'flux' ? `window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${label}' }); true` : `document.documentElement.setAttribute('data-room', '${label}'); true`);
    for (const [w, h] of SIZES) {
      await app.emulateDpr(1, w, h);
      for (const [theme, name] of THEMES) for (const [label, read] of ROOMS) {
        const tag = `${name}-${label}-${w}`;
        await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad-tour-seen','1');" : ''} true`);
        await app.reload();
        await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'seams', timeout: 20000 }).catch(() => {});
        await ev(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id);
          const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + n + '.000Z', source: 'page', origin: 'project', projectId: p.id, pageType: 'manuscript' });
          page('fr-1', ${JSON.stringify(ONE)}, 0); page('fr-2', ${JSON.stringify(TWO)}, 1); window.wrizoPatchEntry('fr-1', { orderIndex: 0 }); window.wrizoPatchEntry('fr-2', { orderIndex: 1 });
          localStorage.setItem('wrizo-mode-page-fr-1', 'drafting'); localStorage.setItem('wrizo-mode-page-fr-2', 'drafting'); window.wrizoFlushNow(); return null; })()`);
        const open = async (id) => { await app.reload(); await ev(`location.hash = '#/page/${id}'; true`); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }).catch(() => {}); await room(theme, read); await sleep(1200); await app.mouseMove(w - 80, h - 60); };
        await open('fr-1');
        const n = await ev("[...document.querySelectorAll('.forward-only-editor .md-fn')].filter((m) => !m.closest('.wz-letter-measure')).length");
        await shot(`marks-${tag}.png`);
        ok(`[${tag}] the marks and note lines are drawn`, n === 6, n);
        await open('fr-2');
        await shot(`section2-${tag}.png`);
        ok(`[${tag}] Section 2 opens`, await ev("location.hash.includes('fr-2')"));
        await open('fr-1');
        await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\\\"publish\\\"]')?.click(); true");
        await app.waitFor("!!document.querySelector('.reorg-pub-words')", { label: 'publish', timeout: 8000 }).catch(() => {});
        await sleep(900);
        await shot(`publish-${tag}.png`);
        ok(`[${tag}] Publish shows the Sections`, await ev("document.querySelectorAll('.reorg-pub-words').length >= 2"));
      }
    }
  });
} catch (e) { ok('the camera ran', false, e && e.message); }
console.log(`\nTRUST-FRAMES-RAISED-NOTES-DEC22 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
