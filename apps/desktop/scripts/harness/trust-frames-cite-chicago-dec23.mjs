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
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'trust-frames-cite-chicago-dec23-frames');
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
        await ev(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id ?? d);
          const page = (id, text, n) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + n + '.000Z', source: 'page', origin: 'project', projectId: p.id ?? p, pageType: 'manuscript' });
          page('ch-1', ${JSON.stringify('The harbour keeps two calendars. The official one runs from January, as the ledgers do.[@c-alder|p. 41] The working one runs from the first warm landing,[@c-brandt|p. 88] and two skippers agree.[^1]\n\n[^1]: Two skippers gave the same date without being asked.')}, 0);
          page('ch-2', ${JSON.stringify('A later word on the same fleet.[@c-alder|p. 88]')}, 1); window.wrizoPatchEntry('ch-1', { orderIndex: 0 }); window.wrizoPatchEntry('ch-2', { orderIndex: 1 });
          window.wrizoCreateJournalPage({ id: 'ct-src', pageType: 'board', origin: 'project', projectId: p.id ?? p, createdAt: '2026-04-01T00:00:05.000Z', text: 'References', boxes: ${JSON.stringify(CARDS)} });
          window.wrizoDocSettings.set('ch-1', { styleGuide: 'chicago' }); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
        await app.reload(); await ev("location.hash = '#/page/ch-1'; true"); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 25000 }).catch(() => {}); await room(theme, read); await sleep(1200);
        await app.mouseMove(w - 80, h - 60);
        await shot(`chicago-page-${tag}.png`);
        const n = await ev("[...document.querySelectorAll('.forward-only-editor:not(.wz-letter-measure *) .md-cite-t')].map((t) => t.dataset.t).join(' ')");
        ok(`[${tag}] Chicago numbers its two cites`, n === '1 2', n);
        await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\\\"draft\\\"]')?.click(); true"); await sleep(700);
        if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await ev("document.querySelector('.wz-sliver-grip')?.click(); true"); await sleep(700); }
        await ev("document.getElementById('wz-sliver-tab-parts')?.click(); true"); await sleep(700);
        if (!(await ev("!!document.querySelector('.wz-sliver [data-note-row]')"))) { await ev("document.querySelector('.wz-sliver [data-notes-fold]')?.click(); true"); await sleep(600); }
        await room(theme, read); await sleep(500);
        await shot(`chicago-list-${tag}.png`);
        const rows = await ev("document.querySelectorAll('.wz-sliver [data-note-row]').length");
        ok(`[${tag}] the list holds the cites with her note`, rows === 4, rows);
      }
    }
  });
} catch (e) { ok('the camera ran', false, e && e.message); }
console.log(`\nTRUST-FRAMES-CITE-CHICAGO-DEC23 VERIFY: ${fails ? `FAIL - ${fails}/${count} failed` : `PASS (${count} checks)`}`);
process.exit(fails ? 1 : 0);
