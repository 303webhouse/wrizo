// INK COMES BACK (Fable, Dec 25, 11:45 am: "when your piece is loaded late, its check comes to the place, leaves, and comes back, with no reload"). Ink's code is loaded late (InkTabSlot), and a second
// place is another road through it than the first. One load; a Page, a Board, a second Board, a second Page, and each of them again. At every visit: the tools stand, a pen stroke lands and is saved.
//   V1..V8  P1, B1, B2, P2, B1, B2, P1, B1
import { menuAt } from '../menu-at.mjs';
// the looks she has now: the driver pins the old ones unless a file asks, so ask before the driver loads
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const VISITS = ['cb-p1', 'cb-b1', 'cb-b2', 'cb-p2', 'cb-b1', 'cb-b2', 'cb-p1', 'cb-b1'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const until = async (app, expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
const strokes = (app, id) => js(app, `(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${JSON.stringify(id)}); return ((e && e.strokes) || []).length; })()`);
const press = async (app, sel) => {
  const at = await js(app, `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) return false;
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(900);
  return true;
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await js(app, `(() => {
    const W = window, at = '2026-01-01T00:00:00.000Z';
    for (const id of ['cb-p1', 'cb-p2']) { W.wrizoCreateJournalPage({ id, text: 'The coat stayed on the seat.', createdAt: at, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); }
    for (const id of ['cb-b1', 'cb-b2']) W.wrizoCreateJournalPage({ id, text: 'Sketch ' + id, pageType: 'board', boxes: [], strokes: [], createdAt: at, source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return true;
  })()`);

  let n = 0;
  for (const id of VISITS) {
    n += 1;
    const board = id.startsWith('cb-b');
    await js(app, `location.hash = '#/page/${id}'; null`);
    await sleep(600);
    let there, sheet;
    if (board) {
      there = await until(app, "!!document.querySelector('[data-board-edge=\"draw\"]')", 'the Draw square');
      await sleep(900);
      if (there && !(await js(app, "!!document.querySelector('[data-board-edge=\"draw\"][aria-pressed=\"true\"]') && document.querySelector('.wz-sliver-panel')?.getAttribute('data-open') === 'true'"))) await press(app, '[data-board-edge="draw"]');
      sheet = '.wz-board-ink-sheet';
    } else {
      there = await until(app, "!!document.querySelector('.forward-only-editor')", 'the Page');
      await sleep(900);
      await menuAt(app, 'left', 'ink');
      sheet = '.wz-ink-sheet';
    }
    const face = await until(app, "!!document.querySelector('.wz-sliver-panel[data-open=\"true\"] .wz-ink-face')", 'the Ink tools');
    const layer = await until(app, `!!document.querySelector('${sheet}')`, 'the drawing layer');
    const rows = await js(app, "[...document.querySelectorAll('.wz-sliver-panel [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'))");
    const before = await strokes(app, id);
    if (layer) await app.penStroke(sheet, board ? [{ x: 0.6, y: 0.4 }, { x: 0.68, y: 0.45 }, { x: 0.76, y: 0.4 }] : [{ x: 0.4, y: 0.3 }, { x: 0.5, y: 0.35 }, { x: 0.6, y: 0.3 }]);
    await sleep(2600);
    const after = await strokes(app, id);
    ok(`V${n} ${id}: the tools stand, with their rows, and a stroke lands and is saved`, there && face && layer && rows.length >= (board ? 5 : 3) && after === before + 1, { there, face, layer, rows, before, after });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== VISITS.length) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${VISITS.length} expected`); }
console.log(bad ? `\nINK-COMES-BACK VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINK-COMES-BACK VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
