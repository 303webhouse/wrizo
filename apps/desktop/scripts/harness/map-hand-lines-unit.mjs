// BROWSERLESS CHECK for HER RIVERS, ROADS AND BORDERS IN INK AND WASH, THE SEA CHART AND HEX (MAPS; Fable, Dec 24, 2:12 am). studio/map/looks/lines.ts and the hands it lends are loaded through TypeScript and run on a
// drawing surface that only writes down what is asked of it.
//   H1  each of the three looks lends its hand; a look that lends none keeps the plain lines
//   H2  a road is the look's own ink and dashes, along her own line
//   H3  a river has banks and water in the look's colours, wider toward the mouth
//   H4  a border is the look's own, none of them the plain one
//   H5  on the Hex map a river and a border walk the sides: every point a corner of the grid, every step one side, none taken back, never far from her line, drawn finely or with a ruler
//   H6  the grid is the Hex look's own (looks/hex.ts), and a mark too small for a side keeps her own line
//   H7  nothing under her pen costs a frame: a 4,000 point line of each kind in each look is painted in under 16 ms (best of five)
//   H8  the same line is the same strokes
//   H9  standing in 3D a Hex river and border keep her own path, and the picture laid last is the one that counts
//   H10 when the Hex picture changes under her lines, whoever painted is told (the look's name does not change from 2D to 3D)
//   M5  H5 goes red on a river that keeps her own line
// Run (from apps/desktop): node scripts/harness/map-hand-lines-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const J = JSON.stringify;

const has = (name) => fs.existsSync(new URL(`${name}.ts`, SRC));
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(lf(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = (cache[name] = { exports: {} });
  const at = name.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => {
    const parts = [...at];
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
    return load(parts.join('/'));
  }, m, m.exports);
  return m.exports;
};

const LOOKS = 'studio/map/looks';
const lines = load('store/mapLines');
if (has(`${LOOKS}/lines`)) load(`${LOOKS}/lines`);
const hex = has(`${LOOKS}/hexLines`) ? load(`${LOOKS}/hexLines`) : null;

/** a drawing surface that writes down every stroke */
const surface = (canvas) => {
  const calls = [];
  let path = [], dash = [];
  const ctx = {
    canvas,
    strokeStyle: '', fillStyle: '', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
    save() {}, restore() {}, setLineDash(d) { dash = [...d]; }, beginPath() { path = []; }, moveTo(x, y) { path.push([x, y]); }, lineTo(x, y) { path.push([x, y]); }, arc() {},
    fill() { calls.push({ fill: ctx.fillStyle }); }, stroke() { calls.push({ ink: ctx.strokeStyle, width: ctx.lineWidth, dash: [...dash], cap: ctx.lineCap, path }); },
  };
  return { ctx, calls };
};
const HERS = '#112233';
const paint = (look, line, P, sheetW = 1600, canvas) => { const s = surface(canvas); lines.paintMapLine(s.ctx, line, P, sheetW, HERS, false, look); return s.calls; };
/** a finely drawn wandering line across the sheet, a point every few units, as a pen leaves one */
const wander = (n, ax, ay, bx, by) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), w = ((i % 40) < 20 ? i % 40 : 40 - (i % 40)) - 10; return { x: ax + (bx - ax) * t + w * 0.9, y: ay + (by - ay) * t + w * 1.3 }; });
const LINE = wander(120, 300, 220, 720, 470);
const at = (P) => P.map((p) => [p.x, p.y]);

const THREE = ['ink', 'chart', 'hex'];
const PLAIN = { river: paint(undefined, 'river', LINE), road: paint(undefined, 'road', LINE), border: paint(undefined, 'border', LINE) };
ok(THREE.every((l) => ['river', 'road', 'border'].every((k) => J(paint(l, k, LINE)) !== J(PLAIN[k]))) && ['river', 'road', 'border'].every((k) => J(paint('machina', k, LINE)) === J(PLAIN[k])),
  'H1 each of Ink and Wash, the Sea Chart and Hex lends its own hand; Machina keeps the plain lines');

const ROAD = { ink: ['#6B2A1C', [9, 7.5], 2.7], chart: ['#1F2428', [8, 5], 2.1], hex: ['#8E2F1F', [10, 7], 3.2] };
const roads = THREE.map((l) => ({ l, c: paint(l, 'road', LINE) }));
ok(roads.every(({ l, c }) => c.length === 1 && c[0].ink === ROAD[l][0] && J(c[0].dash) === J(ROAD[l][1]) && c[0].width === ROAD[l][2] && J(c[0].path) === J(at(LINE))),
  'H2 a road is the look\'s own ink and dashes, along her own line', J(roads.map(({ l, c }) => [l, c.map((x) => [x.ink, x.dash, x.width, x.path.length])])));

const WATER = { ink: '#B8C9C6', chart: '#BCDADF', hex: '#8FBAC3' };
const rivers = THREE.map((l) => { const c = paint(l, 'river', LINE), water = c.filter((x) => x.ink === WATER[l]), banks = c.filter((x) => x.ink !== WATER[l]); return { l, water, banks, all: c }; });
const widens = (list) => list.length > 1 && list.every((x, i) => !i || x.width >= list[i - 1].width) && list[list.length - 1].width > list[0].width * 1.6;
ok(rivers.every((r) => widens(r.water) && widens(r.banks) && r.all.every((x) => x.dash.length === 0) && r.banks.every((x, i) => x.width > r.water[i].width)
  && r.all.indexOf(r.banks[r.banks.length - 1]) < r.all.indexOf(r.water[0])), 'H3 a river has banks, then water, in the look\'s colours, wider toward the mouth',
  J(rivers.map((r) => [r.l, r.water.map((x) => x.width.toFixed(1)), r.banks.length])));

const borders = THREE.map((l) => paint(l, 'border', LINE).map((x) => [x.ink, x.dash, x.width]));
ok(new Set(borders.map(J)).size === 3 && borders.every((b) => J(b) !== J(PLAIN.border.map((x) => [x.ink, x.dash, x.width])) && b.every(([ink]) => ink !== HERS)), 'H4 a border is the look\'s own, none of them the plain one', J(borders));

// the Hex look's grid, from its own source
const gridOf = () => { const m = /export const HEX = (\d+(?:\.\d+)?);/.exec(lf(fs.readFileSync(new URL(`${LOOKS}/hex.ts`, SRC), 'utf8'))); const H = Number(m?.[1]), S = H / Math.sqrt(3), R = S * 1.5, pts = [];
  for (let r = -2; r <= Math.ceil(1000 / R) + 2; r += 1) for (let c = -2; c <= Math.ceil(1600 / H) + 2; c += 1) { const x = c * H + (r % 2 ? H / 2 : 0), y = r * R; for (const [dx, dy] of [[0, -S], [H / 2, -S / 2], [H / 2, S / 2], [0, S], [-H / 2, S / 2], [-H / 2, -S / 2]]) pts.push([x + dx, y + dy]); }
  return { H, S, pts }; };
const G = gridOf();
const isCorner = ([x, y]) => G.pts.some(([a, b]) => Math.abs(a - x) < 0.05 && Math.abs(b - y) < 0.05);
const fromLine = ([x, y], P) => Math.min(...P.slice(1).map((b, i) => { const a = P[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t); }));
/** the whole line a set of strokes drew: the reaches laid end to end */
const whole = (strokes) => strokes.reduce((all, s) => all.concat(all.length && J(all[all.length - 1]) === J(s.path[0]) ? s.path.slice(1) : s.path), []);
const onSides = (pts, P) => pts.length > 2 && pts.every(isCorner) && pts.every((p, i) => !i || Math.abs(Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) - G.S) < 0.05)
  && pts.every((p, i) => i < 2 || J(p) !== J(pts[i - 2])) && pts.every((p) => fromLine(p, P) <= G.S * 1.1);
const RULER = [{ x: 200, y: 160 }, { x: 900, y: 610 }];
const walked = [LINE, RULER].map((P) => ({ river: whole(paint('hex', 'river', P).filter((x) => x.ink === WATER.hex)), border: whole(paint('hex', 'border', P)), P }));
// at half the size the same corners, at half the places
const half = whole(paint('hex', 'border', LINE.map((p) => ({ x: p.x / 2, y: p.y / 2 })), 800)).map(([x, y]) => [x * 2, y * 2]);
ok(!!hex && walked.every((w) => onSides(w.river, w.P) && onSides(w.border, w.P) && J(w.river) === J(w.border)) && onSides(half, LINE) && half.length === walked[0].border.length,
  'H5 on the Hex map a river and a border walk the sides, never far from her line', J(walked.map((w) => [w.river.length, w.border.length, w.river.filter((p) => !isCorner(p)).length])));
ok(!onSides(at(LINE), LINE), 'M5 a river that keeps her own line is caught');

const tiny = [{ x: 400, y: 300 }, { x: 403, y: 302 }];
ok(!!hex && hex.HEX === G.H && J(whole(paint('hex', 'river', tiny).filter((x) => x.ink === WATER.hex))) === J(at(tiny)), 'H6 the grid is the Hex look\'s own, and a mark too small for a side keeps her own line', `${hex?.HEX} ${G.H}`);

const LONG = wander(4000, 40, 40, 1560, 960);
const best = (fn) => Math.min(...Array.from({ length: 5 }, () => { const t = performance.now(); fn(); return performance.now() - t; }));
const cost = THREE.flatMap((l) => ['river', 'road', 'border'].map((k) => [l, k, best(() => paint(l, k, LONG))]));
ok(cost.every(([, , ms]) => ms < 16), 'H7 a 4,000 point line costs under a frame in every look', J(cost.map(([l, k, ms]) => `${l} ${k} ${ms.toFixed(2)}`)));

ok(THREE.every((l) => ['river', 'road', 'border'].every((k) => J(paint(l, k, LINE)) === J(paint(l, k, LINE)))), 'H8 the same line is the same strokes');

/** a canvas on a Board whose map pictures were laid in this order */
const onBoard = (...views) => ({ closest: (sel) => (sel === '.board-canvas' ? { querySelectorAll: (q) => (q === 'canvas[data-map-look]' ? views.map((v) => ({ getAttribute: (a) => (a === 'data-view' ? v : null) })) : []) } : null) });
const laid = (...views) => ['river', 'border'].map((k) => { const c = paint('hex', k, LINE, 1600, onBoard(...views)); return whole(k === 'river' ? c.filter((x) => x.ink === WATER.hex) : c); });
const stands = (...views) => laid(...views).every((w) => J(w) === J(at(LINE))), lies = (...views) => laid(...views).every((w) => onSides(w, LINE));
ok(stands('3d') && stands('2d', '3d') && lies('2d') && lies('3d', '2d') && lies() && J(paint('hex', 'road', LINE, 1600, onBoard('3d'))) === J(paint('hex', 'road', LINE)),
  'H9 standing in 3D a Hex river and border keep her own path; the picture laid last counts', J([stands('3d'), stands('2d', '3d'), lies('2d'), lies('3d', '2d'), lies()]));

let told = 0;
const off = lines.whenLent(() => { told += 1; });
hex?.turned?.();
off();
const picture = lf(fs.readFileSync(new URL(`${LOOKS}/MapPicture.tsx`, SRC), 'utf8'));
ok(told === 1 && picture.includes("if (laid.look === 'hex') turned();"), 'H10 when the Hex picture changes under her lines, whoever painted is told', `${told}`);

console.log(fails === 0 ? `\nMAP-HAND-LINES-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-HAND-LINES-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails === 0 ? 0 : 1);
