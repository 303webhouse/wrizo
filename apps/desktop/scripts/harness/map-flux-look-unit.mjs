// BROWSERLESS CHECK for FLUX'S MAP LOOK (VISUAL-B; the recipe, Dec 23: "Flux · 2D: the grid seen flat; the land is a finer mesh, the coast the brightest line · 3D: the lit wire land"; its numbers are the
// Wrizors' drawing scripts'). apps/desktop/src/studio/map/looks/flux.ts is loaded through TypeScript and run as it is, on rolled lands.
//   F0  the look is pure: it imports only the ground, the field tools, the land's dice and the pen; no clock, no sine, cosine, power, exponent or hypot; no screen, store or network
//   F1  the same land twice gives the same picture
//   F2  flat: the coast is the brightest line, and the open sea is dark
//   F3  flat: the heights are lines of light, far brighter on a range than on the plains
//   F4  raised: the coast stays where it was
//   F5  raised: the hills stand up, showing where the flat sheet has only the low ground above them
//   F6  a wood is drawn only when she has one
//   F7  raised: the wires brighten smoothly with the height, with no steps to show as squares, and the lowest tenth has no light of its own (Fable, Dec 23, 8:41 pm)
//   F8  it offers the worker what every look offers: fluxPicture(ground, {raised}) gives the picture's bytes, four a point, with nothing clear
//   M*  each of these goes red on a look spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-flux-look-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-FLUX-LOOK-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-FLUX-LOOK-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-FLUX-LOOK-UNIT PARKED: PASS (0 records)'); process.exit(0); }

const FILES = ['map/looks/flux.ts', 'map/looks/pen.ts', 'map/field.ts', 'map/ground.ts', 'land/land.ts', 'land/lines.ts'];
const missing = FILES.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `F0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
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
  return { L: load('land/land'), G: load('map/ground'), F: load('map/looks/flux') };
};

// ---- F0: pure ----
{
  const banned = [/Math\.(random|sin|cos|tan|atan2|pow|exp|log|hypot)\b/, /\*\*/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\./, /localStorage/, /\bfetch\(/, /from 'react/];
  const bad = [];
  const text = src('map/looks/flux.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const re of banned) if (re.test(text)) bad.push(String(re));
  for (const m of text.matchAll(/from '([^']+)'/g)) if (!['../field', '../ground', '../../land/land', './pen'].includes(m[1])) bad.push(`imports ${m[1]}`);
  ok(bad.length === 0, 'F0 the look is pure: the ground, the field tools, the land\'s dice and the pen; no clock, sine, power or exponent; no screen or store', bad.join('; '));
}

const W = 640, H = 400;
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);
const light = (p, i) => p.r[i] + p.g[i] + p.b[i];
const measure = (w) => {
  const { L, G, F } = w;
  const land = L.roll('coast', 11), g = G.groundOf(land, G.windowOf(W, H));
  const flat = F.flux(g, {}), up = F.flux(g, { view: '3d' });
  const coast = [], sea = [], plain = [], range = [], coastUp = [], above = { up: [], flat: [] };
  const step = Math.round(45 * g.win.k);
  for (let y = 2; y < H - 2; y += 1) for (let x = 2; x < W - 2; x += 1) {
    const i = y * W + x;
    if (Math.abs(g.sea[i]) < 0.6) { coast.push(light(flat, i)); coastUp.push(light(up, i)); }
    if (g.sea[i] > 90 * g.u) sea.push(light(flat, i));
    if (g.sea[i] < -12 * g.u && g.lake[i] === 0) {
      if (g.height[i] < 5) plain.push(light(flat, i));
      if (g.height[i] > 35) range.push(light(flat, i));
    }
  }
  // an island has low ground above its ranges: points of it with high ground a little way below on the sheet, where a standing hill must show over them
  const isle = G.groundOf(L.roll('island', 5), G.windowOf(W, H)), isleFlat = F.flux(isle, {}), isleUp = F.flux(isle, { view: '3d' });
  for (let y = 2; y < H - 2; y += 1) for (let x = 2; x < W - 2; x += 1) {
    const i = y * W + x;
    if (!(isle.sea[i] < -3 * isle.u)) continue;
    let under = 0;
    for (let d = 3; d <= step && y + d < H; d += 1) under = Math.max(under, isle.height[i + d * W]);
    if (isle.height[i] < 14 && under > 30) { above.up.push(light(isleUp, i)); above.flat.push(light(isleFlat, i)); }
  }
  const woods = new Uint8Array(L.W * L.H);
  // SUPERSEDED (Fable, Dec 23, the L111 join: TUTOR-B's and MOBILE-B's land.ts rolls another coast from the same number, and these squares lay half in its sea). The former line, verbatim:
  //> for (let y = 30; y < 50; y += 1) for (let x = 20; x < 44; x += 1) woods[y * L.W + x] = 255;
  // the wood stands where the land is driest: of every patch of 24 by 20 squares the one with the most dry ground
  let patch = [0, 0], most = -1;
  for (let py = 2; py + 20 < L.H - 2; py += 2) for (let px = 2; px + 24 < L.W - 2; px += 2) { let dry = 0; for (let y = py; y < py + 20; y += 1) for (let x = px; x < px + 24; x += 1) if (land.z[y * L.W + x] > L.SEA + 4) dry += 1; if (dry > most) { most = dry; patch = [px, py]; } }
  for (let y = patch[1]; y < patch[1] + 20; y += 1) for (let x = patch[0]; x < patch[0] + 24; x += 1) woods[y * L.W + x] = 255;
  const wooded = G.groundOf(land, G.windowOf(W, H), { woods }), grown = F.flux(wooded, {});
  let wood = 0, inWood = 0;
  for (let i = 0; i < W * H; i += 1) if (wooded.woods[i] > 0.9) { wood += 1; if (Math.abs(light(grown, i) - light(flat, i)) > 40) inWood += 1; }
  return { g, flat, up, coast: mean(coast), coastUp: mean(coastUp), sea: mean(sea), plain: mean(plain), range: mean(range), aboveUp: mean(above.up), aboveFlat: mean(above.flat), above: above.up.length, wood, inWood };
};
const REAL = world(null), r = measure(REAL);
{
  const again = REAL.F.flux(r.g, {});
  ok(['r', 'g', 'b'].every((c) => r.flat[c].every((v, i) => v === again[c][i])), 'F1 the same land twice gives the same picture', '');
}
const Q = {
  f2: (m) => m.coast > 480 && m.coast > m.range + 120 && m.sea < 140,
  f3: (m) => m.range > m.plain + 60,
  f4: (m) => m.coastUp > 480,
  f5: (m) => m.above > 100 && m.aboveUp > m.aboveFlat + 40,
  f6: (m) => m.wood > 1000 && m.inWood > m.wood * 0.02,
};
ok(Q.f2(r), 'F2 flat: the coast is the brightest line, and the open sea is dark', `coast ${r.coast.toFixed(0)}, range ${r.range.toFixed(0)}, sea ${r.sea.toFixed(0)} of 765`);
ok(Q.f3(r), 'F3 flat: the heights are lines of light, brighter on a range than on the plains', `range ${r.range.toFixed(0)}, plain ${r.plain.toFixed(0)}`);
ok(Q.f4(r), 'F4 raised: the coast stays where it was', `${r.coastUp.toFixed(0)} of 765 along the flat sheet's own coast`);
ok(Q.f5(r), 'F5 raised: the hills stand up over the lower ground above them', `${r.aboveUp.toFixed(0)} of 765 raised against ${r.aboveFlat.toFixed(0)} flat, over ${r.above} points`);
ok(Q.f6(r), 'F6 a wood is drawn where she has one', `${r.inWood} of ${r.wood} wooded points lit`);
/** how much light a wire has at a height (0 to about 1): walked in thousandths, so a step would show */
const ramp = (w) => {
  const lit = w.F.lit;
  if (typeof lit !== 'function') return { there: false };
  let jump = 0, back = 0, low = 0;
  for (let h = 0; h < 1; h += 0.001) {
    const step = lit(h + 0.001) - lit(h);
    jump = Math.max(jump, step); back = Math.min(back, step);
    if (h < 0.099) low = Math.max(low, lit(h));
  }
  return { there: true, jump, back, low, top: lit(1) };
};
const smooth = (m) => m.there && m.jump < 0.01 && m.back > -1e-9 && m.low === 0 && m.top === 1;
{
  const m = ramp(REAL);
  let ratio = 0;
  if (m.there) {
    // and the picture takes its light from there: with no light given, a range stands no brighter than the plain under it
    const dim = world({ file: 'map/looks/flux', from: 'const t = lit(', to: 'const t = 0 * lit(' });
    const g2 = REAL.G.groundOf(REAL.L.roll('island', 5), REAL.G.windowOf(W, H)), a = REAL.F.flux(g2, { view: '3d' }), b = dim.F.flux(g2, { view: '3d' });
    let sa = 0, sb = 0;
    for (let i = 0; i < W * H; i += 1) if (g2.height[i] > 35 && g2.dry[i] === 1) { sa += light(a, i); sb += light(b, i); }
    ratio = sa / (sb || 1);
  }
  ok(smooth(m) && ratio > 1.15, 'F7 raised: the wires brighten smoothly with the height and the lowest tenth has none of its own', m.there ? `largest step ${m.jump.toFixed(4)}, lowest tenth ${m.low}, top ${m.top}; a range is ${ratio.toFixed(2)} times as bright as unlit` : 'no ramp: the light comes in bands');
}

{
  const draw = REAL.F.fluxPicture;
  let detail = 'no fluxPicture', good = false;
  if (typeof draw === 'function') {
    const flat = draw(r.g, { raised: false }), up = draw(r.g, { raised: true });
    let off = 0, clear = 0;
    for (let i = 0; i < W * H; i += 1) { if (Math.abs(flat[4 * i] - r.flat.r[i]) > 1 || Math.abs(up[4 * i + 2] - r.up.b[i]) > 1) off += 1; if (flat[4 * i + 3] !== 255 || up[4 * i + 3] !== 255) clear += 1; }
    good = flat.length === W * H * 4 && up.length === W * H * 4 && off === 0 && clear === 0;
    detail = `${flat.length} bytes, ${off} points differ from the look, ${clear} not solid`;
  }
  ok(good, 'F8 it offers the worker what every look offers: fluxPicture(ground, {raised}) gives the bytes', detail);
}

const LOOK = 'map/looks/flux';
const mutants = [
  ['M1 no line on the coast', 'f2', { file: LOOK, from: 'coast(img, g);\n  growth(img, g, () => 0);', to: 'growth(img, g, () => 0);' }],
  ['M2 the height lines left out', 'f3', { file: LOOK, from: 'if (!seg.length) continue;', to: 'if (seg.length >= 0) continue;' }],
  ['M3 the raised coast left out', 'f4', { file: LOOK, from: 'coast(img, g);\n  growth(img, g, (x, y)', to: 'growth(img, g, (x, y)' }],
  ['M4 nothing stands up', 'f5', { file: LOOK, from: 'const lift = (x: number, y: number): number => Math.max(0, tall(x, y)) * 100 * k;', to: 'const lift = (x: number, y: number): number => 0 * tall(x, y);' }, { file: LOOK, from: 'vy[o] = y - t * 100 * k;', to: 'vy[o] = y;' }],
  ['M5 the wood forgotten', 'f6', { file: LOOK, from: 'if (g.woods) {', to: 'if (g.woods && !g.woods) {' }],
];
{
  let red = false, why = '';
  try { red = !smooth(ramp(world({ file: LOOK, from: 'clip((h - 0.1) / 0.6, 0, 1)', to: 'Math.min(1, Math.floor(h * 7.2) / 5)' }))); } catch (e) { why = e.message; }
  ok(red && !why, 'M6 the light in bands again goes red (F7)', why);
}
for (const [name, key, spoil, more] of mutants) {
  let red = false, why = '';
  try {
    let w;
    if (more) {
      const first = src(`${spoil.file}.ts`);
      if (!first.includes(spoil.from) || !first.includes(more.from)) throw new Error('nothing to spoil');
      w = world({ file: spoil.file, from: first, to: first.split(spoil.from).join(spoil.to).split(more.from).join(more.to) });
    } else w = world(spoil);
    red = !Q[key](measure(w));
  } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
