// THE INK STUDIO 1b.3, SELECT (Fable, Dec 2, 2:08 pm: "Select: loop, box, move, resize, copy, delete"). A tool in the INK tab; every act is a step of the drawing's own Undo; no key does any of it.
//   S1  the tab offers Select with Box and Loop; taking it puts the eraser down
//   S2  with Select in hand a drag draws nothing
//   S3  a box takes what is inside, and Copy and Delete stand by it
//   S4  dragging inside the box moves what was taken, all by the same amount, and nothing else; one Undo puts it back
//   S5  dragging a corner resizes about the opposite corner, weight and all; one Undo puts it back
//   S6  a loop around one stroke, then Delete, removes that one; one Undo brings it back
//   S7  Copy adds the strokes again, offset; one Undo removes them
//   S8  an erased gap travels with its drawing
//   S9  picking an ink puts Select down: the next drag draws, and nothing stands selected
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-1b-select.mjs   (from apps/desktop; dist-web built)
import fs from 'node:fs';
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');
// Machina, Flux and Arbor (its theme id is 'plateau'); every theme's run reads back the theme the page wears
const THEMES = ['machina', 'flux', 'plateau'];

const PAGE = fs.readFileSync(new URL('./visual-ink/page.js', import.meta.url), 'utf8');
const PAGE3 = fs.readFileSync(new URL('./visual-ink/page-1a3.js', import.meta.url), 'utf8');
const checks = [];
let theme = '';
const ok = (called, pass, detail = '') => mark(`[${theme}] ${called}`, pass, detail);
const mark = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);

await withHarness(async (app) => {
  for (theme of THEMES) {
  const { press: tap, unreached } = presser(app, sleep);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, 1366, 768);
  await app.evalJs(PAGE);
  await app.evalJs(PAGE3);
  const id = await run(app, "const id = await window.__vi3.buildPage('" + theme + "', 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;");
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  ok('T the page wears the theme asked for', worn === theme, { worn });

  const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const box = () => run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const drag = async (pts) => {
    await mouse('mousePressed', pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1]);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1]);
    await sleep(700);
  };
  const click = (selector) => tap(selector, 600);
  const state = () => run(app, "const q = (s) => document.querySelector(s); const bar = q('.ink-sel-bar'); return { tool: q('.wz-ink-select')?.getAttribute('aria-pressed') ?? null, eraser: q('.wz-ink-eraser')?.getAttribute('aria-pressed') ?? null, shapes: [...document.querySelectorAll('.wz-ink-shape')].map((e) => e.textContent.trim()), bar: bar ? { n: Number(bar.dataset.count), words: [...bar.querySelectorAll('button')].map((e) => e.textContent.trim()) } : null };");
  // a stroke's ink box on the screen
  const on = (s, b) => { const xs = s.points.map((p) => b.x + p.x * b.w), ys = s.points.map((p) => b.y + p.y * b.w); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  let b = await box();
  const X = b.x + b.w * 0.2, Y = b.y + b.h * 0.35;
  await drag([[X, Y], [X + 60, Y + 20], [X + 120, Y]]);                      // 0
  await drag([[X, Y + 50], [X + 60, Y + 70], [X + 120, Y + 50]]);            // 1
  await drag([[X + 300, Y + 180], [X + 360, Y + 200], [X + 420, Y + 180]]);  // 2, well away
  const base = await strokes();

  await click('.wz-ink-eraser');
  await click('.wz-ink-select');
  let st = await state();
  ok('S1 Select with Box and Loop; the eraser is put down', st.tool === 'true' && st.eraser === 'false' && st.shapes.length === 2, st);
  await click('.wz-ink-shape[data-shape="box"]');

  await drag([[X - 30, Y - 30], [X + 60, Y + 40], [X + 150, Y + 100]]);
  let s = await strokes();
  ok('S2 with Select in hand a drag draws nothing', base.length === 3 && same(s, base), { n: s.length });
  st = await state();
  ok('S3 the box takes the two inside, with Copy and Delete by it', !!st.bar && st.bar.n === 2 && st.bar.words.length === 2, st.bar);

  await drag([[X + 60, Y + 35], [X + 90, Y + 55], [X + 120, Y + 75]]);
  b = await box();
  s = await strokes();
  const moved = (i) => s[i] ? { dx: on(s[i], b).x0 - on(base[i], b).x0, dy: on(s[i], b).y0 - on(base[i], b).y0 } : { dx: 0, dy: 0 };
  const m0 = moved(0), m1 = moved(1);
  const movedOk = s.length === 3 && Math.abs(m0.dx - 60) <= 2 && Math.abs(m0.dy - 40) <= 2 && Math.abs(m1.dx - m0.dx) < 0.01 && same(s[2], base[2]);
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await click('.ink-undo');
  await click('.wz-ink-turn[data-turn=undo]');
  s = await strokes();
  ok('S4 the drag moves what was taken, together and alone; one Undo puts it back', movedOk && same(s, base), { m0, m1, back: same(s, base) });

  await drag([[X - 30, Y - 30], [X + 150, Y + 100]]);
  b = await box();
  let g = on({ points: [...base[0].points, ...base[1].points] }, b);
  await drag([[g.x1 + 6, g.y1 + 6], [g.x1 + 66, g.y1 + 40], [g.x0 + (g.x1 - g.x0) * 2 + 6, g.y0 + (g.y1 - g.y0) * 2 + 6]]);
  s = await strokes();
  const big = s.length === 3 ? on({ points: [...s[0].points, ...s[1].points] }, b) : { x0: 0, x1: 0, y0: 0, y1: 0 };
  const k = (big.x1 - big.x0) / (g.x1 - g.x0);
  const sizedOk = Math.abs(big.x0 - g.x0) <= 1 && Math.abs(big.y0 - g.y0) <= 1 && k > 1.7 && k < 2.3 && s[0].size > 2 && same(s[2], base[2]);
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await click('.ink-undo');
  await click('.wz-ink-turn[data-turn=undo]');
  s = await strokes();
  ok('S5 a corner resizes about the opposite corner, weight and all; one Undo puts it back', sizedOk && same(s, base), { k: Math.round(k * 100) / 100, size: s[0]?.size, back: same(s, base) });

  await click('.wz-ink-shape[data-shape="loop"]');
  b = await box();
  const c = on(base[2], b);
  await drag([[c.x0 - 20, c.y0 - 20], [c.x1 + 20, c.y0 - 25], [c.x1 + 25, c.y1 + 20], [c.x0 - 25, c.y1 + 25], [c.x0 - 20, c.y0 - 18]]);
  st = await state();
  await click('.ink-sel-delete');
  s = await strokes();
  const gone = s.length === 2 && same(s, base.slice(0, 2));
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await click('.ink-undo');
  await click('.wz-ink-turn[data-turn=undo]');
  s = await strokes();
  ok('S6 a loop around one stroke, then Delete, removes that one; Undo brings it back', st.bar?.n === 1 && gone && same(s, base), { n: st.bar?.n, gone, back: same(s, base) });

  await drag([[c.x0 - 20, c.y0 - 20], [c.x1 + 20, c.y0 - 25], [c.x1 + 25, c.y1 + 20], [c.x0 - 25, c.y1 + 25], [c.x0 - 20, c.y0 - 18]]);
  await click('.ink-sel-copy');
  b = await box();
  s = await strokes();
  const copy = s.length === 4 ? { dx: on(s[3], b).x0 - on(base[2], b).x0, dy: on(s[3], b).y0 - on(base[2], b).y0 } : null;
  const copied = !!copy && same(s.slice(0, 3), base) && Math.abs(copy.dx - 12) <= 1.5 && Math.abs(copy.dy - 12) <= 1.5;
  // SUPERSEDED (Dec 25, one pair on a Page: with the INK tab open its own Undo and Redo are the pair, and the one beside the Sheet is not drawn), verbatim:
  //> await click('.ink-undo');
  await click('.wz-ink-turn[data-turn=undo]');
  s = await strokes();
  ok('S7 Copy adds the stroke again, offset; Undo removes it', copied && same(s, base), { copy, back: same(s, base) });

  // an erased gap travels
  await click('.wz-ink-select');
  await click('.wz-ink-eraser');
  b = await box();
  const f = on(base[0], b);
  const ex = (f.x0 + f.x1) / 2;
  await drag([[ex, f.y0 - 12], [ex, f.y1 + 4]]);
  await click('.wz-ink-eraser');
  await click('.wz-ink-select');
  await click('.wz-ink-shape[data-shape="box"]');
  const rubbed = await strokes();
  await drag([[X - 30, Y - 30], [X + 150, Y + 30]]);
  b = await box();
  await drag([[(f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2], [(f.x0 + f.x1) / 2 + 220, (f.y0 + f.y1) / 2]]);
  s = await strokes();
  const di = (i) => (s[i] && rubbed[i] ? (s[i].points[0].x - rubbed[i].points[0].x) * b.w : 0);
  ok('S8 an erased gap travels with its drawing', rubbed.length === 4 && rubbed[3].eraser === true && s.length === 4 && Math.abs(di(0) - 220) <= 2 && Math.abs(di(3) - di(0)) < 0.01, { ink: di(0), erase: di(3) });

  await click('.wz-ink-swatch');
  st = await state();
  const n9 = (await strokes()).length;
  b = await box();
  await drag([[b.x + b.w * 0.2, b.y + b.h * 0.8], [b.x + b.w * 0.3, b.y + b.h * 0.82]]);
  ok('S9 picking an ink puts Select down: nothing selected, and the next drag draws', st.tool === 'false' && !st.bar && (await strokes()).length === n9 + 1, st);
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-1B-SELECT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
