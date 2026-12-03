// THE INK STUDIO, SLICE 1b.1, THE PART THAT SAVES NOTHING NEW (Fable, Dec 2, 2:08 pm: "pen pressure, smoothing, and the dot that shows where the pen will land; a resting hand is
// ignored"). Pressure is data D1, ruled yes Nov 23 ("how hard she pressed"): `press: true` and the points' p, for a real pen only. Smoothing is done as the points are taken, so no page already drawn moves a pixel.
//   P1  smoothing: a shaky line drawn in small steps is saved calmer than it was drawn; it starts where the pen went down and ends where it lifted
//   P2  long, deliberate steps are saved exactly as drawn
//   P3  the dot: a hovering pointer in INK shows a dot where the stroke will land, the pen's width and colour; none with the eraser in hand, none off the sheet, none in the words
//   P4  a resting hand: a finger's stroke under way is dropped when the pen arrives, and only the pen's stroke is saved
//   P5  once the pen has been seen, a finger draws nothing
//   P6  the only new thing saved is `press`: otherwise a stroke's fields and a point's fields are the old ones
//   P7  pressure: a pen pressing harder as it goes is saved with press and p, and is painted visibly thicker where she pressed harder
//   P8  only a pen: a mouse stroke carries no press and no p
//   P9  a straight pen line keeps far fewer points than the pen reported, with both ends where she put them
// THE REAL APP, trusted pointer events. Run: node scripts/harness/visual-1b-pen.mjs   (from apps/desktop; dist-web built)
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
const r1 = (v) => Math.round(v * 10) / 10;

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
  const id = await run(app, "const id = await window.__vi3.buildPage(${JSON.stringify(theme)}, 'The coat stayed on the seat.'); await window.__vi.sleep(1500); return id;");
  await run(app, 'await window.__vi3.inkOnPaper(); await window.__vi.sleep(900);');
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  ok('T the page wears the theme asked for', worn === theme, { worn });

  const strokes = () => run(app, `const e = window.__vi3.entry(${JSON.stringify(id)}); return (e && e.strokes) || [];`);
  const box = () => run(app, "const b = document.querySelector('.wz-ink-sheet').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height };");
  const mouse = (type, x, y, extra = {}) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse', ...extra });
  const drag = async (pts, extra = {}) => {
    await mouse('mousePressed', pts[0][0], pts[0][1], extra);
    for (const p of pts.slice(1)) await mouse('mouseMoved', p[0], p[1], extra);
    await mouse('mouseReleased', pts.at(-1)[0], pts.at(-1)[1], extra);
    await sleep(700);
  };
  const toPx = (s, b) => s.points.map((p) => [p.x * b.w, p.y * b.w]);   // J8: both axes by the width; the sheet has no top padding here

  let b = await box();
  const y0 = b.y + b.h * 0.5, x0 = b.x + b.w * 0.2;
  // a shaky line: 3 px steps along, 3 px up and down
  const shaky = Array.from({ length: 61 }, (_, i) => [x0 + i * 3, y0 + (i % 2 ? 3 : -3)]);
  await drag(shaky);
  let s = await strokes();
  b = await box();
  const got = s.length ? toPx(s[0], b) : [];
  const local = got.map(([x, y]) => [x + b.x, y + b.y]);
  const wobble = (list) => list.slice(1).reduce((a, p, i) => a + Math.abs(p[1] - list[i][1]), 0) / Math.max(1, list.length - 1);
  const ends = local.length > 2 ? [Math.hypot(local[0][0] - shaky[0][0], local[0][1] - shaky[0][1]), Math.hypot(local.at(-1)[0] - shaky.at(-1)[0], local.at(-1)[1] - shaky.at(-1)[1])] : [99, 99];
  ok('P1 a shaky line is saved calmer than drawn (the up-and-down at most 60%), starting where the pen went down and ending where it lifted',
    s.length === 1 && wobble(local) <= 0.6 * wobble(shaky) && ends[0] <= 1 && ends[1] <= 1, { wobbleDrawn: r1(wobble(shaky)), wobbleSaved: r1(wobble(local)), ends: ends.map(r1), n: local.length });

  const long = [[b.x + b.w * 0.2, b.y + b.h * 0.62], [b.x + b.w * 0.35, b.y + b.h * 0.7], [b.x + b.w * 0.5, b.y + b.h * 0.62]];
  await drag(long);
  s = await strokes();
  b = await box();
  const l2 = s.length > 1 ? toPx(s[1], b).map(([x, y]) => [x + b.x, y + b.y]) : [];
  ok('P2 long, deliberate steps are saved exactly as drawn', l2.length === 3 && l2.every((p, i) => Math.hypot(p[0] - long[i][0], p[1] - long[i][1]) <= 1), { l2: l2.map((p) => p.map(r1)), long: long.map((p) => p.map(r1)) });

  // the dot
  const dot = () => run(app, "const d = document.querySelector('.ink-dot'); if (!d) return null; const r = d.getBoundingClientRect(), c = getComputedStyle(d); return { on: c.display !== 'none', cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, bg: c.backgroundColor };");
  const hx = b.x + b.w * 0.4, hy = b.y + b.h * 0.4;
  await app.mouseMove(hx, hy);
  await sleep(250);
  const d1 = await dot();
  await tap('.wz-ink-eraser', 300);
  await app.mouseMove(hx + 6, hy + 6);
  await sleep(250);
  const d2 = await dot();
  await tap('.wz-ink-eraser', 300);
  await app.mouseMove(hx, hy);
  await sleep(250);
  await app.mouseMove(4, 4);
  await sleep(250);
  const d3 = await dot();
  ok('P3 the dot: under a hovering pointer, small and in the ink\'s colour; none with the eraser in hand; gone off the sheet',
    !!d1 && d1.on && Math.hypot(d1.cx - hx, d1.cy - hy) <= 1.5 && d1.w >= 2.5 && d1.w <= 12 && !/rgba\(0, 0, 0, 0\)|transparent/.test(d1.bg) && (!d2 || !d2.on) && (!d3 || !d3.on), { d1, d2: d2 && d2.on, d3: d3 && d3.on });

  // a resting hand: a finger lands and draws, then the pen arrives
  const before = (await strokes()).length;
  const fx = b.x + b.w * 0.6, fy = b.y + b.h * 0.8;
  const touch = (type, x, y) => app.cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  await touch('touchStart', fx, fy);
  await touch('touchMove', fx + 20, fy + 4);
  const px = b.x + b.w * 0.25, py = b.y + b.h * 0.85;
  await drag([[px, py], [px + 40, py + 8], [px + 80, py]], { pointerType: 'pen', force: 0.5 });
  await touch('touchMove', fx + 40, fy + 8);
  await touch('touchEnd');
  await sleep(700);
  s = await strokes();
  b = await box();
  const added = s.slice(before);
  const first = added.length ? toPx(added[0], b)[0] : null;
  ok('P4 a resting hand: the finger\'s stroke is dropped when the pen arrives, and only the pen\'s stroke is saved',
    added.length === 1 && !!first && Math.hypot(first[0] + b.x - px, first[1] + b.y - py) <= 2, { added: added.length, first: first && [r1(first[0] + b.x), r1(first[1] + b.y)], pen: [r1(px), r1(py)] });

  const n5 = (await strokes()).length;
  await touch('touchStart', fx, fy);
  await touch('touchMove', fx + 30, fy + 6);
  await touch('touchEnd');
  await sleep(700);
  ok('P5 once the pen has been seen, a finger draws nothing', (await strokes()).length === n5, { n5 });

  s = await strokes();
  const fields = [...new Set(s.flatMap((x) => Object.keys(x)))].sort();
  const pointFields = [...new Set(s.flatMap((x) => x.points.flatMap((p) => Object.keys(p))))].sort();
  ok('P6 the only new thing saved is press: otherwise the old stroke and point fields', s.length >= 3 && fields.every((k) => ['points', 'tip', 'nib', 'ink', 'hex', 'size', 'alpha', 'eraser', 'press'].includes(k)) && pointFields.every((k) => ['x', 'y', 'p'].includes(k)), { fields, pointFields });

  // pressure: one level line, pressing harder as it goes
  b = await box();
  const n7 = s.length;
  const ax = b.x + b.w * 0.2, ay = b.y + b.h * 0.28, len = 240;
  await mouse('mousePressed', ax, ay, { pointerType: 'pen', force: 0.1 });
  for (let i = 1; i <= 48; i++) await mouse('mouseMoved', ax + (len * i) / 48, ay, { pointerType: 'pen', force: 0.1 + (0.9 * i) / 48 });
  await mouse('mouseReleased', ax + len, ay, { pointerType: 'pen', force: 0 });
  await sleep(900);
  s = await strokes();
  b = await box();
  const hard = s[n7] || { points: [] };
  const thick = (sx) => run(app, `const cvs = [...document.querySelectorAll('.wz-ink-sheet canvas.ink-canvas')]; const cv = cvs[0]; const r = cv.getBoundingClientRect(); const k = cv.width / r.width; const x = Math.round((${sx} - r.left) * k), y = Math.round((${ay} - r.top) * k); const d = cv.getContext('2d').getImageData(x, y - Math.round(8 * k), 1, Math.round(16 * k)).data; let sum = 0; for (let i = 3; i < d.length; i += 4) sum += d[i] / 255; return sum / k;`);
  const t1 = await thick(ax + len * 0.15), t2 = await thick(ax + len * 0.9);
  const ps = hard.points.map((p) => p.p);
  ok('P7 a pen pressing harder is saved with press and p, and painted thicker where pressed harder',
    hard.press === true && ps.length > 2 && ps.every((v) => typeof v === 'number') && ps[ps.length - 1] > ps[0] + 0.4 && t1 > 0.3 && t2 >= t1 * 1.5, { press: hard.press, first: ps[0], last: ps[ps.length - 1], thinPx: r1(t1), thickPx: r1(t2) });
  const mouseStrokes = s.slice(0, 2);
  ok('P8 a mouse stroke carries no press and no p', mouseStrokes.length === 2 && mouseStrokes.every((x) => !('press' in x) && x.points.every((p) => !('p' in p))), { keys: mouseStrokes.map((x) => Object.keys(x)), p: mouseStrokes.map((x) => x.points[0]) });

  const n9 = s.length;
  const cx = b.x + b.w * 0.2, cy = b.y + b.h * 0.33;
  await mouse('mousePressed', cx, cy, { pointerType: 'pen', force: 0.5 });
  for (let i = 1; i <= 60; i++) await mouse('mouseMoved', cx + i * 5, cy, { pointerType: 'pen', force: 0.5 });
  await mouse('mouseReleased', cx + 300, cy, { pointerType: 'pen', force: 0 });
  await sleep(900);
  s = await strokes();
  b = await box();
  const flat = s[n9] ? toPx(s[n9], b).map(([x, y]) => [x + b.x, y + b.y]) : [];
  ok('P9 a straight pen line of 61 reports keeps 24 points or fewer, both ends where she put them',
    flat.length > 1 && flat.length <= 24 && Math.hypot(flat[0][0] - cx, flat[0][1] - cy) <= 1 && Math.hypot(flat.at(-1)[0] - (cx + 300), flat.at(-1)[1] - cy) <= 1, { n: flat.length });
  ok('R every press landed on a control she can see and reach', unreached.length === 0, unreached);
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-1B-PEN VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
