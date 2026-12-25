// BROWSERLESS CHECK for A NAME ALONG A LINE (MAPS; Nick's yes of Dec 24; Fable, 1:59 pm: "one saved word on the stroke, along: 'look' (the map's capitals) or 'typed' (hers); nothing else new"). The app's own
// modules are loaded through TypeScript; the canvas is a surface that writes down what is asked of it.
//   A1  her line becomes lettering where it lies: text of a box round it, no words yet, 34 px at the sheet's size when she drew it
//   A2  on a straight line the letters run from end to end, on the line, upright
//   A3  drawn right to left, it still reads left to right
//   A4  a line too short for the word makes its letters smaller, never under a third, and keeps them in order
//   A5  on a bent line each letter lies on the line and turns with it
//   A6  it is taken near its line, not anywhere in the box round it; it has no corners to pull
//   A7  'look' paints capitals and 'typed' hers; a look with its own paper sets a little of it round the letters; with no words yet, the line stands faint and broken
//   A8  the stroke painter takes a name to its line, and a balloon or a box to its place as before
// Run (from apps/desktop): node scripts/harness/map-name-along-unit-dec24.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const J = JSON.stringify;
const verdict = () => { console.log(fails === 0 ? `\nMAP-NAME-ALONG-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-NAME-ALONG-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); process.exitCode = fails ? 1 : 0; };

const has = (name) => fs.existsSync(new URL(`${name}.ts`, SRC));
if (!has('store/inkAlong')) { ok(false, 'A0 the file exists: store/inkAlong.ts'); verdict(); process.exit(1); }
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const file = has(name) ? name : `${name}/index`;
  const out = ts.transpileModule(lf(fs.readFileSync(new URL(`${file}.ts`, SRC), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = (cache[name] = { exports: {} });
  const at = file.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return {};
    const parts = [...at];
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
    return load(parts.join('/'));
  }, m, m.exports);
  return m.exports;
};

// a canvas that keeps what is asked of it, with the pen's own state
const surface = () => {
  const log = [], state = { fillStyle: '', strokeStyle: '', font: '', globalAlpha: 1, lineWidth: 1 };
  let dash = [];
  const ctx = new Proxy(state, {
    get: (t, k) => {
      if (k in t) return t[k];
      if (k === 'canvas') return undefined;
      if (k === 'measureText') return (s) => ({ width: s.length * parseFloat(/([\d.]+)px/.exec(t.font)?.[1] ?? '10') * 0.6 });
      return (...args) => {
        if (k === 'setLineDash') dash = args[0];
        log.push({ k, args, font: t.font, fill: t.fillStyle, stroke: t.strokeStyle, dash, alpha: t.globalAlpha });
      };
    },
    set: (t, k, v) => { t[k] = v; return true; },
  });
  return { ctx, log };
};
const glyphs = (log, how = 'fillText') => log.filter((q) => q.k === how).map((q) => q.args[0]);
const spots = (log) => { const out = []; let at = null; for (const q of log) { if (q.k === 'translate') at = { x: q.args[0], y: q.args[1], a: 0 }; else if (q.k === 'rotate' && at) at.a = q.args[0]; else if (q.k === 'fillText') out.push(at); } return out; };

const along = load('store/inkAlong');
const pts = (list) => list.map(([x, y]) => ({ x, y }));
const stroke = (points, text, how = 'look') => ({ points, along: how, letter: { ...along.alongLetter(points, 1000), text } });
const straight = pts(Array.from({ length: 11 }, (_, i) => [0.1 + i * 0.08, 0.3]));

// ---- A1 ----
{
  const l = along.alongLetter(pts([[0.2, 0.5], [0.4, 0.3], [0.7, 0.45]]), 1000);
  ok(l.kind === 'text' && l.text === '' && l.a.x === 0.2 && l.a.y === 0.3 && l.b.x === 0.7 && l.b.y === 0.5 && Math.abs(l.size - 0.034) < 1e-9, 'A1 her line becomes lettering where it lies, 34 px at her sheet\'s size', J(l));
}
// ---- A2, A3 ----
for (const [label, points] of [['A2', straight], ['A3', [...straight].reverse()]]) {
  const s = surface(); along.paintAlong(s.ctx, stroke(points, 'sea'), 1000, '#111111', 'chart');
  const got = glyphs(s.log), where = spots(s.log);
  ok(got.join('') === 'SEA' && where[0].x < 130 && where[2].x > 870 && where.every((p) => Math.abs(p.y - 300) < 0.5 && Math.abs(p.a) < 1e-6) && where[0].x < where[1].x && where[1].x < where[2].x,
    `${label} ${label === 'A2' ? 'on a straight line the letters run from end to end, on it, upright' : 'drawn right to left, it reads left to right'}`, J({ got, where: where.map((p) => [Math.round(p.x), Math.round(p.y)]) }));
}
// ---- A4 ----
{
  const s = surface(); along.paintAlong(s.ctx, stroke(pts([[0.1, 0.3], [0.19, 0.3]]), 'the salt sea'), 1000, '#111111', 'chart');
  const got = glyphs(s.log), where = spots(s.log), size = parseFloat(/([\d.]+)px/.exec(s.log.find((q) => q.k === 'fillText').font)[1]);
  ok(got.join('') === 'THE SALT SEA' && size < 34 && size >= 34 / 3 - 0.01 && where.every((p, i) => !i || p.x > where[i - 1].x), 'A4 a short line makes the letters smaller, never under a third, in order', J({ size, n: got.length }));
}
// ---- A5 ----
{
  const bow = pts(Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [0.1 + 0.8 * t, 0.4 - 0.15 * Math.sin(Math.PI * t)]; }));
  const s = surface(); along.paintAlong(s.ctx, stroke(bow, 'the salt sea'), 1000, '#111111', 'chart');
  const where = spots(s.log), line = bow.map((p) => ({ x: p.x * 1000, y: p.y * 1000 }));
  const near = (q) => Math.min(...line.slice(1).map((b, i) => { const a = line[i], dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy); }));
  ok(where.length === 12 && where.every((p) => near(p) < 0.5) && where[0].a < -0.2 && where[where.length - 1].a > 0.2, 'A5 on a bent line each letter lies on it and turns with it', J({ first: where[0]?.a.toFixed(2), last: where[where.length - 1]?.a.toFixed(2) }));
}
// ---- A6 ----
{
  const slant = stroke(pts([[0.1, 0.1], [0.5, 0.5]]), 'sea');
  const letters = load('store/inkLetter'), ink = load('store/ink');
  ok(along.onName(slant, 0.3, 0.31) && !along.onName(slant, 0.45, 0.15) && letters.letterAt([slant], 0.3, 0.31) === 0 && letters.letterAt([slant], 0.45, 0.15) === null
    && ink.strokeAt([slant], 0.3, 0.3, 1000) === 0 && ink.strokeAt([slant], 0.45, 0.15, 1000) === null && letters.handlesOf(slant) === null && letters.handlesOf({ ...slant, along: undefined })?.length === 4,
    'A6 taken near its line, not anywhere in the box round it; no corners to pull');
}
// ---- A7 ----
{
  const typed = surface(); along.paintAlong(typed.ctx, stroke(straight, 'Salt Sea', 'typed'), 1000, '#111111', 'arbor');
  const caps = surface(); along.paintAlong(caps.ctx, stroke(straight, 'Salt Sea', 'look'), 1000, '#111111', 'arbor');
  const plain = surface(); along.paintAlong(plain.ctx, stroke(straight, 'Salt Sea', 'look'), 1000, '#111111');
  const empty = surface(); along.paintAlong(empty.ctx, stroke(straight, ''), 1000, '#111111', 'arbor');
  ok(glyphs(typed.log).join('') === 'Salt Sea' && glyphs(caps.log).join('') === 'SALT SEA' && /EB Garamond/.test(caps.log.find((q) => q.k === 'fillText').font)
    && glyphs(caps.log, 'strokeText').length === 8 && caps.log.find((q) => q.k === 'strokeText').stroke === '#D5D3A6' && glyphs(plain.log, 'strokeText').length === 0
    && !glyphs(empty.log).length && empty.log.some((q) => q.k === 'stroke' && q.dash.length === 2 && q.alpha < 1), 'A7 the look\'s capitals or hers; its paper round the letters; a faint broken line with no words yet',
    J({ typed: glyphs(typed.log).join(''), caps: glyphs(caps.log).join(''), halo: glyphs(caps.log, 'strokeText').length }));
}
// ---- A8 ----
{
  const ink = load('store/ink');
  const named = surface(); ink.renderStroke(named.ctx, stroke(straight, 'sea'), 1000, '#111111');
  const boxed = surface(); ink.renderStroke(boxed.ctx, { points: straight, letter: { ...along.alongLetter(straight, 1000), text: 'sea' } }, 1000, '#111111');
  ok(glyphs(named.log).join('') === 'SEA' && glyphs(boxed.log).join('') === 'sea', 'A8 a name goes to its line; lettering with no word of this kind goes to its place, as before', J([glyphs(named.log), glyphs(boxed.log)]));
}

verdict();
