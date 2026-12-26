// THE INK STUDIO 2.4, SHAPES (data D2, Nick, Nov 23: "shapes, arrows ... saved as things she can still change tomorrow"; Fable, Dec 3: line, arrow, box, circle, one optional `shape` on the stroke).
//   H1  Studio has a Shapes row after Colour: Line, Arrow, Box, Circle, none in hand
//   H2  with Line in hand the face says so, and a wandering drag draws one straight line from press to release
//   H3  Arrow has its head, Box its corners and an empty middle, Circle is round
//   H4  a tap with a shape in hand draws nothing
//   H5  another ink keeps the shape in hand; taking up a brush puts it down and the next drag draws freehand
//   H6  the eraser and Select put the shape down; a shape puts them down
//   H7  one selected line is changed by its end; the other end stays; one Undo puts it back
//   H8  a selected box's corner changes width and height each on their own; the opposite corner stays
//   H9  moved by its body, the shape goes with its ink
//   H10 the shapes are saved and stand after a reload
//   H11 Flux and Arbor have the row and draw a line
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-2-shapes.mjs   (from apps/desktop; dist-web built)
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

  const open = async (theme) => {
    await app.evalJs(PAGE);
    await app.evalJs(PAGE3);
    const id = await run(app, `const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;`);
    await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
    return id;
  };
  let id = await open('machina');

  const strokes = () => run(app, `if (window.wrizoFlushNow) window.wrizoFlushNow(); await new Promise((r) => setTimeout(r, 150)); const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const box = () => run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(700);
  };
  const { press: click, unreached } = presser(app, sleep);
  // is there ink at this point of the screen: any drawing canvas, a 3 x 3 patch
  const inkAt = (x, y) => run(app, `let a = 0; for (const c of document.querySelectorAll('canvas')) { const r = c.getBoundingClientRect(); if (!r.width || ${x} < r.left || ${x} > r.right || ${y} < r.top || ${y} > r.bottom) continue; const g = c.getContext('2d'); if (!g) continue; const d = g.getImageData(Math.round((${x} - r.left) * c.width / r.width) - 1, Math.round((${y} - r.top) * c.height / r.height) - 1, 3, 3).data; for (let i = 3; i < d.length; i += 4) a = Math.max(a, d[i]); } return a > 40;`);
  // the face's own line of shapes, as she sees it
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the choice is a picture that carries its name). The original, verbatim:
  // const face = () => run(app, "const row = document.querySelector('.wz-ink-face .wz-ink-forms'); if (!row) return null; const r = row.getBoundingClientRect(); return { seen: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth + 1, words: [...row.querySelectorAll('.wz-ink-form')].map((e) => e.textContent.trim()), on: [...row.querySelectorAll('.wz-ink-form[aria-pressed=\"true\"]')].map((e) => e.dataset.form) };");
  const face = () => run(app, "const row = document.querySelector('.wz-ink-face .wz-ink-forms'); if (!row) return null; const r = row.getBoundingClientRect(); return { seen: r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth + 1, words: [...row.querySelectorAll('.wz-ink-form')].map((e) => e.getAttribute('aria-label')), on: [...row.querySelectorAll('.wz-ink-form[aria-pressed=\"true\"]')].map((e) => e.dataset.form) };");
  const pressed = (sel) => run(app, `return document.querySelector(${JSON.stringify(sel)})?.getAttribute('aria-pressed') ?? null;`);
  const openShapes = async () => { await run(app, "await window.__vi.openRow('shapes'); await window.__vi.sleep(300);"); };
  const closeStudio = async () => { await run(app, 'await window.__vi.setStudio(false); await window.__vi.sleep(300);'); };
  const take = async (kind) => { await openShapes(); const on = await pressed(`[data-ink-row-body="shapes"] .wz-ink-form[data-form="${kind}"]`); if (on !== 'true') await click(`[data-ink-row-body="shapes"] .wz-ink-form[data-form="${kind}"]`); await closeStudio(); };

  await run(app, 'await window.__vi.setStudio(true); await window.__vi.sleep(300);');
  // PARKED (INK, Dec 25: the menus' piece N: Shapes stands under the face, above the Studio). As it stood, verbatim:
  //> const rows = await run(app, "return [...document.querySelectorAll('.wz-ink-studio-body [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
  const rows = await run(app, "return [...document.querySelectorAll('.wz-ink-tab [data-ink-row]')].map((e) => e.getAttribute('data-ink-row'));");
  await openShapes();
  // PARKED - SUPERSEDED (Nick, Dec 4: icons before words; the choice is a picture that carries its name). The original, verbatim:
  // const body = await run(app, "return [...document.querySelectorAll('[data-ink-row-body=\"shapes\"] .wz-ink-form')].map((e) => ({ w: e.textContent.trim(), on: e.getAttribute('aria-pressed') }));");
  const body = await run(app, "return [...document.querySelectorAll('[data-ink-row-body=\"shapes\"] .wz-ink-form')].map((e) => ({ w: e.getAttribute('aria-label'), on: e.getAttribute('aria-pressed') }));");
  // PARKED (INK, Dec 25: as above). As it stood, verbatim:
  //> ok('H1 a Shapes row after Colour: Line, Arrow, Box, Circle, none in hand', rows.join() === 'brushes,colour,shapes' && body.map((b) => b.w).join() === 'Line,Arrow,Box,Circle' && body.every((b) => b.on === 'false'), { rows, body });
  ok('H1 a Shapes row above the Studio\'s Brushes and Colour: Line, Arrow, Box, Circle, none in hand', rows.join() === 'shapes,brushes,colour' && body.map((b) => b.w).join() === 'Line,Arrow,Box,Circle' && body.every((b) => b.on === 'false'), { rows, body });

  await take('line');
  let b = await box();
  const X = Math.round(b.x + b.w * 0.15), Y = Math.round(b.y + b.h * 0.25);
  let f = await face();
  await drag([[X, Y], [X + 60, Y + 80], [X + 140, Y + 70], [X + 200, Y + 20]]);
  let s = await strokes();
  const L = s[0]?.shape;
  const lx = L ? { ax: b.x + L.a.x * b.w - X, bx: b.x + L.b.x * b.w - (X + 200), dy: (L.b.y - L.a.y) * b.w - 20 } : null;
  const mid = await inkAt(X + 100, Y + 10), wandered = await inkAt(X + 60, Y + 80);
  ok('H2 the face holds the shape, and a wandering drag is one straight line from press to release', !!f && f.seen && f.on.join() === 'line' && f.words.length === 4 && s.length === 1 && L?.kind === 'line' && !!lx && Math.abs(lx.ax) <= 1 && Math.abs(lx.bx) <= 1 && Math.abs(lx.dy) <= 1 && mid && !wandered, { f, n: s.length, lx, mid, wandered });
  const oy = L ? Y - L.a.y * b.w : b.y;   // the screen's y of the drawing's own zero
  const at = (p) => [b.x + p.x * b.w, oy + p.y * b.w];

  await click('.wz-ink-face .wz-ink-form[data-form="arrow"]');
  await drag([[X, Y + 120], [X + 90, Y + 135], [X + 200, Y + 120]]);
  const wingUp = await inkAt(X + 200 - 8.5, Y + 120 - 4.5), wingDown = await inkAt(X + 200 - 8.5, Y + 120 + 4.5), noWing = await inkAt(X + 8.5, Y + 120 - 4.5);
  await click('.wz-ink-face .wz-ink-form[data-form="box"]');
  await drag([[X + 300, Y], [X + 420, Y + 80]]);
  const corner = await inkAt(X + 420, Y), inside = await inkAt(X + 360, Y + 40);
  await click('.wz-ink-face .wz-ink-form[data-form="circle"]');
  await drag([[X + 300, Y + 150], [X + 420, Y + 268]]);
  const top = await inkAt(X + 360, Y + 150), outsideRound = await inkAt(X + 302, Y + 152), hollow = await inkAt(X + 360, Y + 210);
  s = await strokes();
  const O = s[3]?.shape;
  ok('H3 an arrow with its head, a box with corners and an empty middle, a round circle', s.length === 4 && s.map((x) => x.shape?.kind).join() === 'line,arrow,box,circle' && wingUp && wingDown && !noWing && corner && !inside && top && !outsideRound && !hollow && Math.abs((O.b.x - O.a.x) - (O.b.y - O.a.y)) < 0.0001, { kinds: s.map((x) => x.shape?.kind), wingUp, wingDown, noWing, corner, inside, top, outsideRound, hollow });

  await drag([[X + 150, Y + 220], [X + 151, Y + 221]]);
  s = await strokes();
  ok('H4 a tap with a shape in hand draws nothing', s.length === 4, { n: s.length });

  await click('.wz-ink-face .wz-ink-form[data-form="line"]');
  await click('.wz-sliver-inks .wz-ink-swatch:nth-of-type(2)');
  const kept = await face();
  await drag([[X, Y + 190], [X + 100, Y + 190]]);
  s = await strokes();
  const inked = s[4];
  await click('.wz-ink-brush');
  await click('.wz-ink-recent-item[data-recent-tip="pencil"]');
  const down = await face();
  await drag([[X, Y + 230], [X + 50, Y + 250], [X + 100, Y + 230]]);
  s = await strokes();
  ok('H5 another ink keeps the shape; a brush puts it down and the drag draws freehand', kept?.on.join() === 'line' && inked?.shape?.kind === 'line' && inked?.ink === 'iron' && down === null && s.length === 6 && !s[5].shape && s[5].tip === 'pencil' && s[5].points.length >= 3, { kept: kept?.on, ink: inked?.ink, down, n: s.length });

  await take('box');
  await click('.wz-ink-eraser');
  const afterEraser = await face();
  await take('box');
  const eraserUp = await pressed('.wz-ink-eraser');
  await click('.wz-ink-select');
  const afterSelect = await face();
  await take('box');
  const selectUp = await pressed('.wz-ink-select');
  ok('H6 the eraser and Select put the shape down, and a shape puts them down', afterEraser === null && eraserUp === 'false' && afterSelect === null && selectUp === 'false' && (await face())?.on.join() === 'box', { afterEraser, eraserUp, afterSelect, selectUp });

  // change by the ends
  const base = await strokes();
  await click('.wz-ink-select');
  b = await box();
  const l0 = base[0]?.shape;
  let moved = null, back = false;
  if (l0) {
    await drag([at({ x: (l0.a.x + l0.b.x) / 2, y: (l0.a.y + l0.b.y) / 2 }), at({ x: (l0.a.x + l0.b.x) / 2, y: (l0.a.y + l0.b.y) / 2 })]);
    const end = at(l0.b);
    await drag([end, [end[0] + 20, end[1] + 60]]);
    s = await strokes();
    const l1 = s[0].shape;
    moved = { ax: (l1.a.x - l0.a.x) * b.w, ay: (l1.a.y - l0.a.y) * b.w, bx: (l1.b.x - l0.b.x) * b.w, by: (l1.b.y - l0.b.y) * b.w, last: Math.abs(s[0].points.at(-1).x - l1.b.x) < 1e-6 };
    // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
    //> await click('.ink-undo');
    await click('.wz-ink-turn[data-turn=undo]');
    back = JSON.stringify(await strokes()) === JSON.stringify(base);
  }
  ok('H7 a line is changed by its end, the other stays; one Undo puts it back', !!moved && Math.abs(moved.ax) < 0.01 && Math.abs(moved.ay) < 0.01 && Math.abs(moved.bx - 20) <= 1.5 && Math.abs(moved.by - 60) <= 1.5 && moved.last && back, { moved, back });

  const bx0 = base[2]?.shape;
  let grown = null, movedBox = null;
  if (bx0) {
    const edge = at({ x: bx0.a.x, y: (bx0.a.y + bx0.b.y) / 2 });
    await drag([edge, edge]);
    const br = at(bx0.b);
    await drag([br, [br[0] + 60, br[1] + 10]]);
    s = await strokes();
    const g = s[2].shape;
    const w = (e) => (Math.max(e.a.x, e.b.x) - Math.min(e.a.x, e.b.x)) * b.w, h = (e) => (Math.max(e.a.y, e.b.y) - Math.min(e.a.y, e.b.y)) * b.w;
    grown = { dw: w(g) - w(bx0), dh: h(g) - h(bx0), left: (Math.min(g.a.x, g.b.x) - bx0.a.x) * b.w, topY: (Math.min(g.a.y, g.b.y) - bx0.a.y) * b.w, ink: await inkAt(br[0] + 60, br[1] + 10) };
    // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
    //> await click('.ink-undo');
    await click('.wz-ink-turn[data-turn=undo]');
  }
  ok('H8 a corner changes width and height each on its own; the opposite corner stays', !!grown && Math.abs(grown.dw - 60) <= 1.5 && Math.abs(grown.dh - 10) <= 1.5 && Math.abs(grown.left) < 0.5 && Math.abs(grown.topY) < 0.5 && grown.ink, grown ?? '');

  if (bx0) {
    const edge = at({ x: bx0.a.x, y: (bx0.a.y + bx0.b.y) / 2 });
    await drag([edge, edge]);
    const c = at({ x: (bx0.a.x + bx0.b.x) / 2, y: (bx0.a.y + bx0.b.y) / 2 });
    await drag([c, [c[0] + 40, c[1]]]);
    s = await strokes();
    const m = s[2].shape;
    movedBox = { a: (m.a.x - bx0.a.x) * b.w, b: (m.b.x - bx0.b.x) * b.w, ink: (s[2].points[0].x - base[2].points[0].x) * b.w };
  }
  ok('H9 moved by its body, the shape goes with its ink', !!movedBox && Math.abs(movedBox.a - 40) <= 1.5 && Math.abs(movedBox.b - 40) <= 1.5 && Math.abs(movedBox.ink - 40) <= 1.5, movedBox ?? '');

  const before = await strokes();
  await app.reload();
  await sleep(2500);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  const after = await strokes();
  ok('H10 the shapes are saved and stand after a reload', before.filter((x) => x.shape).length === 5 && JSON.stringify(after) === JSON.stringify(before), { shapes: after.filter((x) => x.shape).length });

  const themes = [];
  // parked (Arbor never ran: 'arbor' is no theme id, its id is 'plateau'): for (const theme of ['flux', 'arbor']) {
  for (const theme of ['flux', 'plateau']) {
    await app.goto('/');
    await sleep(800);
    id = await open(theme);
    const worn = await run(app, "return document.documentElement.getAttribute('data-theme');");   // setTheme ignores an unknown id: say which theme this really is
    await take('line');
    b = await box();
    const x = Math.round(b.x + b.w * 0.2), y = Math.round(b.y + b.h * 0.35);
    await drag([[x, y], [x + 60, y + 50], [x + 160, y]]);
    const one = await strokes(), line = await face();
    themes.push({ theme, worn, kind: one[0]?.shape?.kind ?? null, n: one.length, seen: !!line?.seen, ink: await inkAt(x + 80, y) });
  }
  ok('H11 Flux and Arbor have the row and draw a line', themes.every((t) => t.worn === t.theme && t.kind === 'line' && t.n === 1 && t.seen && t.ink), themes);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-SHAPES VERIFY: ${checks.length && !failed ? `PASS - ${checks.length}/${checks.length}` : `FAIL - ${failed}/${checks.length} failed`}`);
process.exit(checks.length && !failed ? 0 : 1);
