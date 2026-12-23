// TRUST: FRAMES OF CITES DRAWN ON THE PAGE (Cite step 4). 2560 x 1250 first, then 1366; four themes, day and night. A camera, not a check. Not for a train.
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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-cite-page-dec23-frames');
const ONE = 'The harbour keeps two calendars. The official one runs from January, as the ledgers do [@c-alder|p. 41]. The working one runs from the first warm landing [@c-brandt|p. 88], and nobody has ever written it down.\n\nAs [@c-alder|p. 88|sentence] put it, the fleet counts its own year [@c-gone].';
const card = (id, fields, text, y) => ({ id, kind: 'text', x: 40, y, w: 260, h: 120, z: 1, text, cardKind: 'source', fields });
const CARDS = [card('c-alder', { 'src-type': 'Book', 'src-authors': 'Alder, R.', 'src-year': '2019', 'src-title': 'Tide and Ledger' }, 'Tide and Ledger', 40), card('c-brandt', { 'src-type': 'Article', 'src-authors': 'Brandt, K.; Oyelaran, T.', 'src-year': '2021', 'src-title': 'Two Clocks' }, 'Two Clocks', 200)];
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
        await ev(`(() => { window.wrizoCreateJournalPage({ id: 'ct-src', pageType: 'board', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', text: 'References', boxes: ${JSON.stringify(CARDS)} });
          for (const [id, guide] of [['ct-apa', 'apa'], ['ct-mla', 'mla']]) { window.wrizoCreateJournalPage({ id, text: ${JSON.stringify(ONE)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'loose' }); window.wrizoDocSettings.set(id, { styleGuide: guide }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } window.wrizoFlushNow(); return null; })()`);
        const open = async (id) => { await app.reload(); await ev(`location.hash = '#/page/${id}'; true`); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }).catch(() => {}); await room(theme, read); await sleep(1200); await app.mouseMove(w - 80, h - 60); };
        for (const guide of ['apa', 'mla']) {
          await open('ct-' + guide);
          await shot(`cite-${guide}-${tag}.png`);
          const n = await ev("[...document.querySelectorAll('.forward-only-editor:not(.wz-letter-measure *) .md-cite-t')].map((t) => t.dataset.t).join(' ')");
          ok(`[${tag}] ${guide} draws its four cites`, n.includes('(source missing)') && n.length > 40, n);
        }
      }
    }
  });
} catch (e) { ok('the camera ran', false, e && e.message); }
console.log(`\nTRUST-FRAMES-CITE-PAGE-DEC23 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
