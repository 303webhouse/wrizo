// PROBE (never for a train): how far a Page's and a Board's ink surface stands from the paper's and the screen's edges today. Prints rects; exits 1 so
// Actions keeps the output.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const R = `((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), 'pad ' + c.padding, 'mar ' + c.margin].join(' '); })`;
const PAGE = `(() => ({ win: innerWidth + 'x' + innerHeight, zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') || '-', k: getComputedStyle(document.querySelector('.mode-page') || document.body).getPropertyValue('--wz-k'),
  stage: ${R}('.desk-frame-stage'), page: ${R}('.mode-page'), scroll: ${R}('.mode-scroll'), sheet: ${R}('.wz-ink-sheet'), editor: ${R}('.forward-only-editor'), canvas: ${R}('.ink-committed') }))()`;
const BOARD = `(() => ({ win: innerWidth + 'x' + innerHeight, strip: ${R}('.desk-frame-strip'), top: ${R}('.chrome-top, .reorg-top'), stage: ${R}('.desk-frame-stage'), wrap: ${R}('.board-canvas-wrap'), canvas: ${R}('.board-canvas'), ink: ${R}('.wz-board-ink-sheet') }))()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    page('ip-1', 'One line.\\nTwo lines.', { origin: 'loose', strokes: [{ points: [{ x: 0.1, y: 0.2 }, { x: 0.9, y: 0.25 }], tip: 'pen', nib: 'medium', ink: 'black' }] });
    page('ip-b', 'A board', { origin: 'loose', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'Card', seq: 0 }] });
    W.wrizoFlushNow(); return true; })()`);
  for (const theme of ['plateau', 'flux', 'machina']) {
    for (const [w, h] of [[1366, 768], [1536, 706], [1920, 1080]]) {
      for (const [id, mode] of [['ip-1', 'draft'], ['ip-1', 'journal'], ['ip-b', null]]) {
        await app.emulateDpr(1, w, h);
        await app.waitFor('!!window.wrizoTheme', { label: 'theme seam', timeout: 20000 });
        await app.evalJs(`window.wrizoTheme.set('${theme}'); null`);
        await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
        await app.reload();
        await app.waitFor(id === 'ip-b' ? "!!document.querySelector('.board-canvas')" : "!!document.querySelector('.forward-only-editor')", { label: id, timeout: 15000 }).catch(() => {});
        await sleep(1000);
        if (mode) { await app.evalJs(`document.querySelector('.reorg-top .desk-mode-tab[data-mode-key="${mode}"]')?.click(); null`); await sleep(1000); }
        console.log(`PROBE ${theme} ${w}x${h} ${id} ${mode || 'board'} ${JSON.stringify(await app.evalJs(id === 'ip-b' ? BOARD : PAGE))}`);
      }
    }
  }
});
console.log('\nZZ-PROBE VERIFY: FAIL - probe only');
process.exit(1);
