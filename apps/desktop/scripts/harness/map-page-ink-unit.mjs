// BROWSERLESS CHECK for HER MAP IN PAGE INK (MAPS; Fable, Dec 23, 11:19 pm: tip 5 of world-sections-build-brief-dec23.md; arbor-map-recipe-dec23.md, "On her Page": one ink on white, a place a plain ring,
// 300 dots an inch at the width it is printed, the quarter turn). studio/map/looks/pagePlan.ts (the sizes, where the names and the title stand) and pageFrame.ts (the border, the rose, the title's strap)
// are loaded through TypeScript and run as they are.
//   P0  both are pure: numbers and path words only; no clock, screen, store or network
//   P1  the picture has 300 dots an inch at its printed size, with a little cut off each side outside the border
//   P2  her names read at 8 to 13 points, upright and turned
//   P3  upright it is as wide as her words; turned its long side runs up the page; neither is larger than the text block
//   P4  what she drew goes on as it is; lettering (her typed words) does not, unless asked; an erase still erases
//   P5  every name stands inside the border, on no other name and on no ring; a place at the right edge is named on its left
//   P6  the title lies inside the border and on no name or ring; with no title there is no frame for one
//   P7  the compass rose stands where its lines are drawn
//   P8  the border is drawn inside the picture that is kept, and its inner line is where the land stops
//   P9  the frame, the rose and the strap are drawn in the one ink and white
//   P10 the door (pageMap.ts) reads and saves nothing
//   M*  each of these goes red on a file spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-page-ink-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 700)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-PAGE-INK-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-PAGE-INK-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-PAGE-INK-UNIT PARKED: PASS (0 records)'); process.exit(0); }

const PLAN = 'studio/map/looks/pagePlan', FRAME = 'studio/map/looks/pageFrame';
const missing = [PLAN, FRAME].filter((f) => !fs.existsSync(new URL(`${f}.ts`, SRC)));
if (missing.length) { ok(false, `P0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
const src = (name) => lf(fs.readFileSync(new URL(name, SRC), 'utf8'));
/** the files run as they are; `spoil` swaps text in one of them first, and fails loudly if the text is not there */
const world = (spoil) => {
  const cache = {};
  const load = (name) => {
    if (cache[name]) return cache[name].exports;
    let text = src(`${name}.ts`);
    if (spoil && spoil.file === name) {
      if (!text.includes(spoil.from)) throw new Error(`nothing to spoil in ${name}: ${spoil.from}`);
      text = text.split(spoil.from).join(spoil.to);
    }
    const out = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const m = (cache[name] = { exports: {} });
    const at = name.split('/').slice(0, -1);
    new Function('require', 'module', 'exports', out)((p) => {
      if (!p.startsWith('.')) throw new Error(`a pure file imports ${p}`);
      const parts = [...at];
      for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
      return load(parts.join('/'));
    }, m, m.exports);
    return m.exports;
  };
  return { P: load(PLAN), F: load(FRAME), L: load('studio/land/land'), G: load('studio/map/ground'), S: load('studio/map/arbor/spots'), N: load('studio/land/lines') };
};

const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
const inside = (a, f) => a.x0 >= f.x0 && a.y0 >= f.y0 && a.x1 <= f.x1 && a.y1 <= f.y1;

/** one land, its window at the upright size, and places on it: two close together, one hard by the right edge, one by the foot */
const scene = (w, extra = {}) => {
  const z = w.P.pageSize(6.5), land = w.L.read(w.L.hold(w.L.roll('coast', 9))), win = w.G.windowOf(z.wr, z.hr), lines = w.N.linesOf(land), size = 22 * z.u;
  const places = [
    { x: 0.40, y: 0.30, w: size * 4.4 }, { x: 0.43, y: 0.312, w: size * 3.1 }, { x: 0.955, y: 0.20, w: size * 5 }, { x: 0.30, y: 0.585, w: size * 2.6 }, { x: 0.66, y: 0.44, w: size * 4 },
  ];
  const ask = { u: z.u, places, labels: [{ x: 0.82, y: 0.50, w: size * 6 }], ink: [], title: size * 5.2, ...extra };
  return { z, land, win, lines, size, ask, plan: w.P.planPage(ask, land, lines, win) };
};

/** every rule, on one world of the files; says which fail */
const rules = (w) => {
  const out = [];
  const say = (id, cond, detail = '') => out.push({ id, pass: !!cond, detail });
  const P = w.P, F = w.F;

  const six = P.pageSize(6.5), nine = P.pageSize(9);
  say('P1', P.DPI === 300 && six.w === 1950 && nine.w === 2700 && six.wr - 2 * six.cut === six.w && six.hr - 2 * six.cut === six.h && six.cut > 0 && Math.abs(six.wr / six.hr - 1.6) < 0.002,
    JSON.stringify({ six, nine }));
  const pts = (z) => (22 * z.u * 72) / 300;
  say('P2', pts(six) >= 8 && pts(six) <= 13 && pts(nine) >= 8 && pts(nine) <= 13, `${pts(six).toFixed(2)} ${pts(nine).toFixed(2)}`);
  const inches = [P.pageMapInches(6.5, 9, false), P.pageMapInches(6.5, 9, true), P.pageMapInches(6.5, 12, true), P.pageMapInches(9, 4, false)];
  say('P3', inches[0] === 6.5 && inches[1] === 9 && Math.abs(inches[2] - 10.4) < 1e-9 && Math.abs(inches[3] - 6.4) < 1e-9, inches.join(' '));

  const drawn = [{ points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }] }, { points: [{ x: 0.1, y: 0.1 }], letter: { kind: 'label', text: 'MOVE THIS?', a: { x: 0, y: 0 }, b: { x: 1, y: 1 }, size: 0.01 } }, { points: [{ x: 0.3, y: 0.3 }], eraser: true }];
  const kept = P.inkStrokes(drawn), all = P.inkStrokes(drawn, true);
  say('P4', kept.length === 2 && kept[0] === drawn[0] && kept[1] === drawn[2] && !kept.some((s) => s.letter) && all.length === 3 && P.inkStrokes(undefined).length === 0, `${kept.length} ${all.length}`);

  const s = scene(w);
  const { plan, z } = s;
  const frame = { x0: Math.round(36 * z.u), y0: Math.round(36 * z.u), x1: z.wr - Math.round(36 * z.u), y1: z.hr - Math.round(36 * z.u) };
  const names = [...plan.names, ...plan.labels].filter(Boolean);
  const rings = plan.dots.map((d) => ({ x0: d.x - 6 * z.u, y0: d.y - 6 * z.u, x1: d.x + 6 * z.u, y1: d.y + 6 * z.u }));
  const onName = names.flatMap((a, i) => names.filter((b, j) => j > i && hit(a.box, b.box)));
  const onRing = plan.names.flatMap((a, i) => rings.filter((r, j) => j !== i && a && hit(a.box, r)));
  say('P5', plan.names.length === 5 && plan.names.every((n) => n && inside(n.box, frame)) && onName.length === 0 && onRing.length === 0 && plan.names[2].box.x1 <= plan.dots[2].x,
    JSON.stringify({ n: plan.names.map((n) => n && [n.align, Math.round(n.box.x0), Math.round(n.box.y0)]), onName: onName.length, onRing: onRing.length }));
  const t = plan.title, half = s.ask.title;
  const panel = t ? { x0: t.x - half, y0: t.y - 27 * z.u, x1: t.x + half, y1: t.y + 27 * z.u } : null;
  const none = scene(w, { title: 0 }).plan.title;
  say('P6', panel && inside(panel, frame) && !names.some((n) => hit(panel, n.box)) && !rings.some((r) => hit(panel, r)) && none === null, JSON.stringify({ t, panel, none }));
  const spot = w.S.arborRose(s.lines, s.win);
  say('P7', Math.abs(plan.rose.x - spot.x) < 1e-9 && Math.abs(plan.rose.y - spot.y) < 1e-9, JSON.stringify([plan.rose, spot]));

  const ops = F.borderOps(z.wr, z.hr, z.u, s.win.k);
  const nums = ops.flatMap((o) => o.box ?? []);
  const inner = ops.find((o) => o.inner);
  const lo = Math.min(...ops.map((o) => o.box[0])), lx = Math.max(...ops.map((o) => o.box[2])), ly = Math.max(...ops.map((o) => o.box[3]));
  say('P8', nums.length > 0 && lo >= z.cut && lx <= z.wr - z.cut && ly <= z.hr - z.cut && inner && Math.abs(inner.box[0] - (Math.round(36 * z.u) - 2.6 * z.u)) < 0.2,
    JSON.stringify({ lo, lx, ly, cut: z.cut, inner: inner && inner.box[0], e: Math.round(36 * z.u) }));
  const colours = new Set([...ops, ...F.roseOps(500, 500, 70, z.u), ...F.strapOps(160, z.u)].flatMap((o) => [o.fill, o.stroke]).filter(Boolean));
  say('P9', colours.size === 2 && colours.has(P.PAGE_INK) && colours.has('#FFFFFF'), [...colours].join(' '));
  return out;
};

{
  const banned = [/Math\.random\b/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\./, /localStorage/, /\bfetch\(/, /from 'react/, /OffscreenCanvas/, /getContext/];
  const bad = [];
  for (const f of [`${PLAN}.ts`, `${FRAME}.ts`]) {
    const text = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    for (const re of banned) if (re.test(text)) bad.push(`${f}: ${re}`);
  }
  ok(bad.length === 0, 'P0 the two files are pure: numbers and path words only', bad.join('; '));
}
// the door itself draws on canvases, and reads and keeps nothing: no store, no storage, no network
{
  // (L139, Fable, Jan 1: the door's drawing stands in pageDraw.ts, and all of her land is drawn in pageWhole.ts: the three are read as one)
  //> const door = src('studio/map/looks/pageMap.ts').replace(…)
  const door = ['pageMap', 'pageDraw', 'pageWhole'].map((f) => src(`studio/map/looks/${f}.ts`)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const kept = [/localStorage/, /sessionStorage/, /indexedDB/, /persistence/, /\/store\/(?!ink')/, /\bfetch\(/, /XMLHttpRequest/, /sendBeacon/].filter((re) => re.test(door));
  ok(door.includes('renderStroke') && kept.length === 0, 'P10 the door reads and saves nothing: no store but the ink drawing, no storage, no network', kept.join(' '));
}
const NAMES = {
  P1: 'the picture has 300 dots an inch at its printed size, with a little cut off each side', P2: 'her names read at 8 to 13 points, upright and turned',
  P3: 'upright it is as wide as her words; turned its long side runs up the page', P4: 'what she drew goes on as it is; her typed lettering does not, unless asked; an erase still erases',
  P5: 'every name stands inside the border, on no other name and no ring; a place at the right edge is named on its left', P6: 'the title lies inside the border on no name or ring; with no title, no frame',
  P7: 'the compass rose stands where its lines are drawn', P8: 'the border is inside the picture that is kept, its inner line where the land stops', P9: 'the frame, the rose and the strap are in the one ink and white',
};
for (const r of rules(world())) ok(r.pass, `${r.id} ${NAMES[r.id]}`, r.pass ? '' : r.detail);

const spoils = [
  ['M1', 'P1', { file: PLAN, from: 'export const DPI = 300', to: 'export const DPI = 200' }],
  ['M4', 'P4', { file: PLAN, from: '!s.letter', to: 'true' }],
  ['M5', 'P5', { file: PLAN, from: 'taken.some((t) => overlaps(box, t))', to: 'false' }],
  ['M8', 'P8', { file: FRAME, from: 'e - 14 * u', to: 'e - 40 * u' }],
  ['M9', 'P9', { file: FRAME, from: "const WHITE = '#FFFFFF'", to: "const WHITE = '#FFEEDD'" }],
];
for (const [id, of, spoil] of spoils) {
  let red = false, why = '';
  try { red = !rules(world(spoil)).find((r) => r.id === of).pass; } catch (e) { why = String(e.message ?? e); }
  ok(red, `${id} ${of} goes red on a file spoiled on purpose`, why);
}
verdict();
process.exit(fails ? 1 : 0);
