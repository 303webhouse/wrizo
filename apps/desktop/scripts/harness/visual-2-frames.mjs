// THE INK STUDIO 2.2, FRAMES (data D2, Nick, Nov 23: "frames ... saved as things she can still change tomorrow"; slice 2's line: "draw, Cut, gutters, screen shapes, reading order").
//   H1  a Frames row in an open Sheet's Studio, and not in the Board's own
//   H2  Free: a drag draws a frame on the sheet, corner to corner
//   H3  Cut across it: two frames, the medium gutter (14 of the sheet's own 600) between
//   H4  Wide gutter, Cut down the lower one: two side by side, 28 between
//   H5  the numbers show the reading order while a frame tool is in hand, and go when it is put down
//   H6  Undo takes one cut back, Redo gives it again
//   H7  16:9 holds the screen's shape however she drags
//   H8  Select changes a frame by its corner
//   H9  the frames are saved and stand after a reload
//   H10 Flux and Arbor: the numbers stand out on the sheet
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-2-frames.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);

  const load = async () => { await app.evalJs(PAGE); await app.evalJs(PAGE3); };
  const openBoard = async (theme) => {
    await load();
    await run(app, `await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); await window.__vi3.inkOnPaper(); await window.__vi.sleep(900); await window.__vi.setStudio(true); await window.__vi.sleep(300);`);
    return run(app, 'const b = await window.__vi3.throughTheDoor(); await window.__vi.sleep(900); return b;');
  };
  let board = await openBoard('machina');

  // a Board saves 2 s after her last change (components/board/geometry.ts AUTOSAVE_MS): wait that out, then flush
  const entry = () => run(app, `await new Promise((r) => setTimeout(r, 2400)); if (window.wrizoFlushNow) window.wrizoFlushNow(); const e = window.__vi3.entry(${JSON.stringify(board)}); return { boxes: (e && e.boxes) || [] };`);
  const strokesNow = async () => (await entry()).boxes.find((b) => b.sheet && !b.deletedAt)?.strokes ?? [];
  const rect = (sel) => run(app, `const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom };`);
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(700);
  };
  const { press: click, unreached } = presser(app, sleep);
  const studioRow = async (scope, row) => {
    const studio = `${scope} .wz-ink-studio`;
    if (await run(app, `return document.querySelector(${JSON.stringify(studio)})?.getAttribute('aria-expanded') !== 'true';`)) await click(studio);
    const open = await run(app, `return document.querySelector(${JSON.stringify(scope)} + ' [data-ink-row][aria-expanded="true"]')?.getAttribute('data-ink-row') ?? null;`);
    if (open && open !== row) await click(`${scope} [data-ink-row="${open}"]`);
    if (open !== row) await click(`${scope} [data-ink-row="${row}"]`);
  };
  const rows = (scope) => run(app, `return [...document.querySelectorAll(${JSON.stringify(scope)} + ' [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));`);
  const body = '.wz-sheet-tools [data-ink-row-body="frames"]';
  const draw = (screen) => click(`${body} .wz-ink-form[data-screen="${screen}"]`);
  const cut = () => click(`${body} .wz-ink-form[data-form="cut"]`);
  const gutter = (g) => click(`${body} .wz-frame-gutter[data-gutter="${g}"]`);
  const numbers = () => run(app, "return [...document.querySelectorAll('.wz-sheet-draw .wz-frame-no')].map((e) => { const r = e.getBoundingClientRect(), s = document.querySelector('.wz-sheet-draw').getBoundingClientRect(); return { n: e.textContent.trim(), u: (r.left - s.left) / s.width, v: (r.top - s.top) / s.width }; });");

  // the Board's own Studio first, then a page sheet
  await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(400);');
  const onBoard = await rows('.wz-sliver-panel');
  await studioRow('.wz-sliver-panel', 'sheets');
  await click('.wz-sliver-panel .wz-sheet-new[data-sheet="page"]', 1500);
  if (await run(app, "return document.querySelector('.wz-sheet-tools .wz-ink-studio')?.getAttribute('aria-expanded') !== 'true';")) await click('.wz-sheet-tools .wz-ink-studio');
  const onSheet = await rows('.wz-sheet-tools');
  ok('H1 a Frames row in an open Sheet, not on the Board', onSheet.includes('frames') && !onBoard.includes('frames'), { onSheet, onBoard });

  let d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? { x: 0, y: 0, w: 1, h: 1 };
  const at = (u, v) => [d.x + u * d.w, d.y + v * d.w];   // both in the sheet's widths, as points are saved (a page sheet is 1.5 tall)
  const r = (s) => ({ x0: Math.min(s.shape.a.x, s.shape.b.x), y0: Math.min(s.shape.a.y, s.shape.b.y), x1: Math.max(s.shape.a.x, s.shape.b.x), y1: Math.max(s.shape.a.y, s.shape.b.y) });
  const near = (a, b, e = 0.006) => Math.abs(a - b) < e;
  const isRect = (s, x0, y0, x1, y1) => !!s?.shape && near(r(s).x0, x0) && near(r(s).y0, y0) && near(r(s).x1, x1) && near(r(s).y1, y1);
  const brief = (list) => list.map((s) => (s.shape ? [r(s).x0, r(s).y0, r(s).x1, r(s).y1].map((v) => v.toFixed(3)).join() : 'ink'));

  await studioRow('.wz-sheet-tools', 'frames');
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await draw('free');
  await drag([at(0.1, 0.1), at(0.5, 0.6), at(0.9, 1.4)]);
  let s = await strokesNow();
  ok('H2 Free draws a frame corner to corner', s.length === 1 && s[0].shape?.kind === 'frame' && isRect(s[0], 0.1, 0.1, 0.9, 1.4), brief(s));

  await cut();
  await drag([at(0.03, 0.6), at(0.97, 0.6)]);
  s = await strokesNow();
  const gap3 = s.length === 2 ? r(s[1]).y0 - r(s[0]).y1 : null;
  ok('H3 Cut across: two frames, 14 of 600 between', s.length === 2 && near(gap3, 14 / 600, 0.001) && isRect(s[0], 0.1, 0.1, 0.9, 0.6 - 7 / 600) && isRect(s[1], 0.1, 0.6 + 7 / 600, 0.9, 1.4), { s: brief(s), gap3 });

  await gutter('wide');
  await drag([at(0.5, 0.55), at(0.5, 1.47)]);
  s = await strokesNow();
  const gap4 = s.length === 3 ? r(s[2]).x0 - r(s[1]).x1 : null;
  ok('H4 Wide gutter, Cut down the lower one: side by side, 28 between', s.length === 3 && near(gap4, 28 / 600, 0.001) && near(r(s[1]).y0, 0.6 + 7 / 600) && near(r(s[2]).y0, r(s[1]).y0) && isRect(s[0], 0.1, 0.1, 0.9, 0.6 - 7 / 600), { s: brief(s), gap4 });

  const held = await numbers();
  const where = held.length === 3 && held[0].n === '1' && held[1].n === '2' && held[2].n === '3' && near(held[0].u, 0.1, 0.05) && near(held[0].v, 0.1, 0.05) && near(held[1].u, 0.1, 0.05) && near(held[1].v, 0.61, 0.05) && held[2].u > 0.45 && near(held[2].v, 0.61, 0.05);
  await cut();   // pressed again: put down
  const gone = await numbers();
  ok('H5 numbers in reading order while in hand, none when put down', where && gone.length === 0, { held: held.map((n) => [n.n, +n.u.toFixed(2), +n.v.toFixed(2)]), gone: gone.length });

  await click('.wz-sheet-draw > .ink-undo', 800);
  const undone = await strokesNow();
  await click('.wz-sheet-draw > .ink-redo', 800);
  const redone = await strokesNow();
  ok('H6 Undo takes one cut back, Redo gives it', undone.length === 2 && redone.length === 3 && JSON.stringify(redone) === JSON.stringify(s), { undone: undone.length, redone: redone.length });

  await draw('16:9');
  await drag([at(0.9, 0.5), at(0.6, 0.45), at(0.3, 0.4)]);   // up and to the left, far from 16:9
  let t = await strokesNow();
  const wide = t[3] ? (r(t[3]).x1 - r(t[3]).x0) / (r(t[3]).y1 - r(t[3]).y0) : null;
  ok('H7 16:9 holds its shape however she drags', t.length === 4 && near(wide, 16 / 9, 0.01) && near(r(t[3]).x1, 0.9) && near(r(t[3]).y1, 0.5) && near(r(t[3]).x0, 0.3), { wide, s: brief(t) });
  await draw('16:9');

  await click('.wz-sheet-tools .wz-ink-select');
  await drag([at(0.1, 0.3), at(0.1, 0.3)]);   // a tap on the top frame's side: that frame only
  d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
  await drag([at(0.9, 0.6 - 7 / 600), at(0.85, 0.55), at(0.8, 0.5)]);
  const moved = await strokesNow();
  ok('H8 Select changes a frame by its corner, the others stay', moved.length === 4 && isRect(moved[0], 0.1, 0.1, 0.8, 0.5) && moved[0].shape.kind === 'frame' && JSON.stringify(moved.slice(1)) === JSON.stringify(t.slice(1)), brief(moved));
  await click('.wz-sheet-tools .wz-ink-select');

  const was = await strokesNow();
  await click('.wz-sheet-pop .board-popup-done', 900);
  await app.reload();
  await sleep(3000);
  await load();
  const after = await strokesNow();
  ok('H9 the frames are saved and stand after a reload', after.length === 4 && after.every((x) => x.shape?.kind === 'frame') && JSON.stringify(after) === JSON.stringify(was), { n: after.length });

  const themes = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['flux', 'arbor']) {
  for (const theme of ['flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    board = await openBoard(theme);
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is
    await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(300);');
    await studioRow('.wz-sliver-panel', 'sheets');
    await click('.wz-sliver-panel .wz-sheet-new[data-sheet="frame"]', 1500);
    await studioRow('.wz-sheet-tools', 'frames');
    d = (await rect('.wz-sheet-pop .wz-sheet-draw')) ?? d;
    await draw('free');
    await drag([at(0.1, 0.08), at(0.9, 0.48)]);
    const look = await run(app, "const n = document.querySelector('.wz-sheet-draw .wz-frame-no'); if (!n) return null; const c = (v) => (v.match(/[\\d.]+/g) || []).map(Number); const cs = getComputedStyle(n), r = n.getBoundingClientRect(); return { text: c(cs.color), back: c(cs.backgroundColor), sheet: c(getComputedStyle(document.querySelector('.wz-sheet-draw')).backgroundColor), h: r.height };");
    const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    themes.push(look ? { theme, worn, text: Math.round(Math.abs(lum(look.text) - lum(look.back.length === 4 && look.back[3] < 0.9 ? look.sheet : look.back))), h: Math.round(look.h) } : { theme, worn, text: null });
    await click('.wz-sheet-pop .board-popup-done', 900);
  }
  ok('H10 Flux and Arbor: the numbers stand out and are large enough to read', themes.every((x) => x.worn === x.theme && x.text > 90 && x.h >= 16), themes);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-FRAMES VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
