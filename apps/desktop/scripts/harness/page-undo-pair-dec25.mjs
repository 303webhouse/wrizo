// ONE PAIR OF UNDO AND REDO ON A PAGE (Fable, Dec 25: the Page's pair while Ink is open, a small piece of its own). The INK tab has had its own since piece N; the pair beside the Sheet was
// still drawn with it, two of each on the screen.
//   PU1  Ink open, a stroke drawn: the tab offers Undo, and the pair beside the Sheet is not drawn
//   PU2  the tab's Undo takes the stroke back, and its Redo puts it again
//   PU3  she shuts the menu: whenever her pen is still on, a pair is in reach (never neither)
//   PU4  a Board keeps the pair at its corner, as it was
import { menuAt } from '../menu-at.mjs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); };
const EXPECTED = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  await js(app, "(() => { const W = window; const at = '2026-01-01T00:00:00.000Z'; W.wrizoCreateJournalPage({ id: 'pu-p', text: 'Tide.', createdAt: at, source: 'page', origin: 'loose' }); W.wrizoCreateJournalPage({ id: 'pu-b', text: 'Board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 40, y: 40, w: 220, h: 120, z: 1, text: 'Tide' }], strokes: [], createdAt: at, source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-pu-p', 'drafting'); W.wrizoFlushNow(); return true; })()");
  const shows = () => js(app, "(() => { const at = (s) => [...document.querySelectorAll(s)].some((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none'; }); return { tab: at('.wz-ink-turn[data-turn=\"undo\"]'), redoTab: at('.wz-ink-turn[data-turn=\"redo\"]:not([disabled])'), beside: at('.wz-ink-sheet > .ink-undo, .wz-ink-sheet > .ink-redo'), corner: at('.wz-board-ink-sheet > .ink-undo'), drawn: document.querySelectorAll('.ink-undo').length }; })()");
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const stroke = async (sel, fy) => {
    const b = await js(app, `(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, window.innerHeight - r.top) }; })()`);
    const pts = [[0.3, fy], [0.4, fy + 0.04], [0.5, fy]].map(([x, y]) => [b.x + x * b.w, b.y + y * b.h]);
    await mouse('mousePressed', ...pts[0]); for (const p of pts.slice(1)) { await mouse('mouseMoved', ...p); await sleep(20); } await mouse('mouseReleased', ...pts.at(-1)); await sleep(1200);
  };
  const press = async (sel) => { const at = await js(app, `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`); if (!at) return false; await mouse('mousePressed', at.x, at.y); await mouse('mouseReleased', at.x, at.y); await sleep(1200); return true; };
  const count = () => js(app, "(() => { window.wrizoFlushNow(); return ((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'pu-p') || {}).strokes || []).length; })()");

  await js(app, "location.hash = '#/page/pu-p'; null");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 20000 });
  await sleep(1500);
  await menuAt(app, 'left', 'ink');
  await app.waitFor("!!document.querySelector('.wz-ink-sheet') && !!document.querySelector('.wz-ink-face')", { label: 'the pen', timeout: 20000 });
  await sleep(1500);
  await stroke('.wz-ink-sheet', 0.5);
  const open = await shows(), one = await count();
  ok('PU1: Ink open, a stroke drawn: the tab offers Undo, and the pair beside the Sheet is not drawn', one === 1 && open.tab && !open.beside, { strokes: one, ...open });

  const u = await press('.wz-ink-turn[data-turn="undo"]'), none = await count(), mid = await shows();
  const r = await press('.wz-ink-turn[data-turn="redo"]'), back = await count();
  ok('PU2: the tab’s Undo takes the stroke back, and its Redo puts it again', u && r && none === 0 && back === 1 && mid.redoTab, { u, r, none, back, redoOffered: mid.redoTab });

  // shut the menu the way she does: the open tab's own icon, pressed again
  await press('#wz-sliver-tab-ink');
  const shut = await shows(), penOn = await js(app, "(() => { const b = document.querySelector('.wz-ink-sheet'); return !!b && getComputedStyle(b.querySelector('canvas') || b).pointerEvents !== 'none' && !!document.querySelector('.ink-undo'); })()");
  ok('PU3: she shuts the menu: whenever her pen is still on, a pair is in reach (never neither)', shut.tab || shut.beside || !penOn, { penOn, ...shut });

  await js(app, "location.hash = '#/page/pu-b'; null");
  await app.waitFor("!!document.querySelector('[data-board-edge=\"draw\"]')", { label: 'the Board', timeout: 20000 });
  await sleep(1500);
  await press('[data-board-edge="draw"]');
  await app.waitFor("!!document.querySelector('.wz-board-ink-sheet')", { label: 'the Board pen', timeout: 20000 });
  await sleep(1000);
  await stroke('.wz-board-ink-sheet', 0.4);
  const board = await shows();
  ok('PU4: a Board keeps the pair at its corner, as it was', board.corner, board);
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nPAGE-UNDO-PAIR VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nPAGE-UNDO-PAIR VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
