// BROWSERLESS CHECK for the Map's ruler (TUTOR-B; the World room's brief, tip 4: "2.7 × one day's ride"; no scale yet: her first drag asks what the line stands for, and makes an ordinary line and a #scale label of it.
// It never invents a unit). The sources are loaded through TypeScript and run as they are. Places are in the Board's own measure: both ways a share of its width.
//   U1  no label, no line, or no unit: no scale
//   U2  a line labelled #scale is the scale: the line nearest the label, by its two ends; an eraser stroke is never it
//   U3  what a measure says: her unit, the count to one place under ten, whole above
//   U4  "Set" makes one ordinary stroke and one ordinary Card, and they read back as the scale
//   U5  what she draws and writes herself is the same scale
//   U6  whichever way she draws her first measure (flat, slanting, upright, by the sheet's edges) its label stands by the line's middle, on the sheet, and reads back as the scale (MAPS; Fable, Dec 24, 10:41 pm)
// Run (from apps/desktop): node scripts/harness/map-ruler-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail && !cond ? `  [${String(detail).slice(0, 400)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-RULER-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-RULER-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (!fs.existsSync(new URL('studio/map/ruler.ts', SRC))) { ok(false, 'U0 apps/desktop/src/studio/map/ruler.ts exists'); verdict(); process.exit(1); }
const cache = new Map();
const load = (rel) => {
  if (cache.has(rel)) return cache.get(rel).exports;
  let file = new URL(`${rel}.ts`, SRC); if (!fs.existsSync(file)) file = new URL(`${rel}/index.ts`, SRC);
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(rel, m);
  new Function('require', 'module', 'exports', out)((p) => load(path.posix.join(path.posix.dirname(rel), p)), m, m.exports);
  return m.exports;
};
const R = load('studio/map/ruler');
const card = (id, text, x, y, more = {}) => ({ id, kind: 'text', text, x, y, w: 0.16, h: 0.04, z: 1, updatedAt: '2026-12-23T10:00:00.000Z', ...more });
const line = (a, b, more = {}) => ({ points: [a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, b], ...more });
const near = (a, b) => Math.abs(a - b) < 1e-6;
const bar = line({ x: 0.7, y: 0.5 }, { x: 0.8, y: 0.5 }), far = line({ x: 0.1, y: 0.1 }, { x: 0.5, y: 0.1 });
const label = card('s', 'one day’s ride #scale', 0.67, 0.51);

ok(R.scaleOf([], [bar]) === null && R.scaleOf([label], []) === null && R.scaleOf([card('s', '#scale', 0.67, 0.51)], [bar]) === null && R.scaleOf([card('a', 'one day’s ride', 0.67, 0.51)], [bar]) === null, 'U1 no label, no line, or no unit: no scale');
ok(R.scaleOf([label], [far]) === null, 'U1b a line across the sheet from the label is not its line');
const s = R.scaleOf([card('v', 'Varn', 0.4, 0.2), label], [far, line({ x: 0.69, y: 0.5 }, { x: 0.79, y: 0.5 }, { eraser: true }), bar]);
ok(!!s && s.unit === 'one day’s ride' && near(s.length, 0.1) && s.cardId === 's', 'U2 the labelled line is the scale, measured end to end', JSON.stringify(s));
ok(R.scaleOf([card('s', 'one day’s ride #scale\nby the north road', 0.67, 0.51)], [bar])?.unit === 'one day’s ride', 'U2b the unit is the label’s first line, without the tag');
ok(R.scaleOf([{ ...label, deletedAt: '2026-12-23T11:00:00.000Z' }], [bar]) === null, 'U2c a label she deleted is no scale');
ok(!!s && R.reading(0.27, s) === '2.7 × one day’s ride' && R.reading(0.2, s) === '2 × one day’s ride' && R.reading(1.234, s) === '12 × one day’s ride' && R.reading(0.004, s) === '0 × one day’s ride', 'U3 her unit, one place under ten, whole above', s && [R.reading(0.27, s), R.reading(0.2, s), R.reading(1.234, s), R.reading(0.004, s)].join(' | '));
let n = 0; const made = R.makeScale({ x: 0.7, y: 0.5 }, { x: 0.82, y: 0.52 }, '  a week on foot ', '2026-12-23T12:00:00.000Z', () => `id${(n += 1)}`);
const read = made && R.scaleOf([made.card], [made.stroke]);
ok(!!made && made.card.kind === 'text' && made.card.text === 'a week on foot #scale' && made.stroke.points.length >= 2 && !made.stroke.eraser && !!read && read.unit === 'a week on foot' && near(read.length, Math.hypot(0.12, 0.02)), 'U4 Set makes an ordinary stroke and Card that read back as the scale', JSON.stringify([made?.card?.text, read]));
ok(!!made && made.card.x >= 0 && made.card.x + made.card.w <= 1 && made.card.y > 0.52, 'U4b the label lies under its line, on the sheet');
const edge = R.makeScale({ x: 0.96, y: 0.3 }, { x: 0.999, y: 0.3 }, 'mile', '2026-12-23T12:00:00.000Z', () => `id${(n += 1)}`);
ok(!!edge && edge.card.x + edge.card.w <= 1 && !!R.scaleOf([edge.card], [edge.stroke]), 'U4c at the sheet’s edge the label stays on it and still finds its line');
ok(R.makeScale({ x: 0.1, y: 0.1 }, { x: 0.1, y: 0.1 }, 'mile', 'x', () => 'y') === null && R.makeScale({ x: 0.1, y: 0.1 }, { x: 0.4, y: 0.1 }, '   ', 'x', () => 'y') === null, 'U4d no length or no unit: nothing is made');
ok(R.scaleOf([card('mine', 'League #scale', 0.1, 0.13)], [far])?.unit === 'League', 'U5 her own line and her own label are the same scale');
const ways = [[0.1, 0.1, 0.8, 0.5], [0.8, 0.1, 0.2, 0.55], [0.2, 0.05, 0.3, 0.55], [0.5, 0.1, 0.5, 0.5], [0.99, 0.1, 0.99, 0.4], [0.01, 0.5, 0.01, 0.1], [0.1, 0.3, 0.9, 0.3], [0.9, 0.6, 0.98, 0.1], [0.02, 0.05, 0.3, 0.6]];
const lost = ways.filter(([ax, ay, bx, by]) => { const m = R.makeScale({ x: ax, y: ay }, { x: bx, y: by }, 'mile', '2026-12-23T12:00:00.000Z', () => `id${(n += 1)}`), r = m && R.scaleOf([m.card], [m.stroke]); return !(m && r && near(r.length, Math.hypot(bx - ax, by - ay)) && m.card.x >= 0 && m.card.x + m.card.w <= 1 + 1e-9 && m.card.y >= 0); });
ok(lost.length === 0, 'U6 whichever way her first measure runs, its label stands by the line on the sheet and reads back as the scale', JSON.stringify(lost));
verdict();
process.exit(fails ? 1 : 0);
