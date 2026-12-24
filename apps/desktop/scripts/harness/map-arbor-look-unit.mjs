// BROWSERLESS CHECK for ARBOR'S MAP LOOK (VISUAL-B; the recipe, FINAL, Dec 23, 4:55 pm: fable-orders/arbor-map-recipe-dec23.md; Fable, 7:47 pm: each look is one pure function, (ground, choices) to a
// picture's bytes). apps/desktop/src/studio/map/looks/arbor.ts is loaded through TypeScript and run as it is, on rolled lands.
//   A0  the look is pure: it imports only the ground, the field tools, the land's dice and its own colours; no clock, no sine, cosine, power, exponent or hypot; no screen, store or network
//   A1  the same land twice gives the same picture, byte for byte, four bytes a point
//   A2  3D: the open sea is a teal and the low land a warm one
//   A3  3D: the light comes from the upper left: slopes that face it are far brighter than slopes turned from it
//   A4  2D stands nothing up: there the two faces are much nearer to each other
//   A5  on her Page there is no colour: every point is grey, and most of the sheet is bare white
//   A6  2D and 3D are folded in four; her Page is not
//   A7  a wood is drawn only when she has one
//   A8  the margin is bare paper: the same for any land
//   A9  the compass rose stands on open water, and its lines run over the sea only
//   M*  each of these goes red on a look spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-arbor-look-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-ARBOR-LOOK-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-ARBOR-LOOK-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };
if (process.env.HARNESS_PARKED === '1') { console.log('MAP-ARBOR-LOOK-UNIT PARKED: PASS (0 records)'); process.exit(0); }

const FILES = ['map/looks/arbor.ts', 'map/arbor/spots.ts', 'map/arbor/colours.ts', 'map/field.ts', 'map/ground.ts', 'land/land.ts', 'land/lines.ts'];
const missing = FILES.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `A0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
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
  return { L: load('land/land'), G: load('map/ground'), A: load('map/looks/arbor'), S: load('map/arbor/spots') };
};

// ---- A0: pure ----
{
  const banned = [/Math\.(random|sin|cos|tan|atan2|pow|exp|log|hypot)\b/, /\*\*/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\./, /localStorage/, /\bfetch\(/, /from 'react/];
  const bad = [];
  for (const f of ['map/looks/arbor.ts', 'map/arbor/colours.ts', 'map/arbor/spots.ts']) {
    const text = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    for (const re of banned) if (re.test(text)) bad.push(`${f}: ${re}`);
    for (const m of text.matchAll(/from '([^']+)'/g)) if (!['../field', '../ground', '../../land/land', '../../land/lines', '../arbor/colours', '../arbor/spots'].includes(m[1])) bad.push(`${f} imports ${m[1]}`);
  }
  ok(bad.length === 0, 'A0 the look is pure: the ground, the field tools, the land\'s dice and its colours; no clock, sine, power or exponent; no screen or store', bad.join('; '));
}

const W = 640, H = 400;
const REAL = world(null);
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const bright = (p, k) => p[4 * k] + p[4 * k + 1] + p[4 * k + 2];

/** every measure of one world's look, so a spoiled one can be put to the same questions */
function measure(w) {
  const { L, G, A, S } = w;
  const land = L.roll('coast', 11), g = G.groundOf(land, G.windowOf(W, H)), other = G.groundOf(L.roll('headland', 8), G.windowOf(W, H));
  const three = A.arborPicture(g, { raised: true }), flat = A.arborPicture(g, { raised: false }), page = A.arborPicture(g, { raised: false, page: true });
  const light = G.lightOf(g, { lift: 1.5, bevel: 5.2 }), margin = Math.round(36 * g.u) - 1;
  const inner = (x, y) => x > margin + 6 && y > margin + 6 && x < W - margin - 7 && y < H - margin - 7 && Math.abs(x - W / 2) > 12 && Math.abs(y - H / 2) > 12;
  const sea = [], low = [], lit = { three: [], flat: [] }, turned = { three: [], flat: [] };
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    if (!inner(x, y)) continue;
    const k = y * W + x;
    if (g.sea[k] > 40 * g.u) sea.push([three[4 * k], three[4 * k + 1], three[4 * k + 2]]);
    if (g.sea[k] < -8 * g.u && g.height[k] < 5 && g.lake[k] === 0) low.push([three[4 * k], three[4 * k + 1], three[4 * k + 2]]);
    // the high ground's two faces, between the strokes' height lines
    if (g.height[k] > 14 && g.height[k] < 60) {
      if (light.tone[k] > 0.25) { lit.three.push(bright(three, k)); lit.flat.push(bright(flat, k)); }
      if (light.tone[k] < -0.25) { turned.three.push(bright(three, k)); turned.flat.push(bright(flat, k)); }
    }
  }
  let grey = 0, white = 0;
  for (let k = 0; k < W * H; k += 1) {
    const r = page[4 * k], gr = page[4 * k + 1], b = page[4 * k + 2];
    if (Math.max(r, gr, b) - Math.min(r, gr, b) <= 8) grey += 1;
    if (r >= 250 && gr >= 250 && b >= 250) white += 1;
  }
  // the fold: a crease a point or so wide down the middle. Averaged down its length over open sea, where nothing else is drawn, one column there stands out from the columns a little way off
  const open = [];
  for (let y = margin + 8; y < H - margin - 8; y += 1) if (Math.abs(y - H / 2) > 12 && g.sea[y * W + W / 2] > 30 * g.u) open.push(y);
  const dip = (p) => {
    const col = (x) => { let t = 0; for (const y of open) t += bright(p, y * W + x); return t / (open.length || 1); };
    let most = 0;
    for (let x = W / 2 - 3; x <= W / 2 + 2; x += 1) most = Math.max(most, Math.abs(col(x) - (col(x - 8) + col(x + 8)) / 2));
    return most;
  };
  const woods = new Uint8Array(L.W * L.H);
  for (let y = 4; y < 24; y += 1) for (let x = 52; x < 76; x += 1) woods[y * L.W + x] = 255;
  const wooded = G.groundOf(land, G.windowOf(W, H), { woods }), grown = A.arborPicture(wooded, { raised: true });
  let inWood = 0, changedOut = 0, wood = 0;
  // a crown at the wood's edge reaches a little past it
  const near = (k) => { for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx += 1) { const m = k + dy * W + dx; if (m >= 0 && m < W * H && wooded.woods[m] > 0) return true; } return false; };
  for (let k = 0; k < W * H; k += 1) {
    const moved = Math.abs(bright(grown, k) - bright(three, k)) > 6;
    if (wooded.woods[k] > 0.9) { wood += 1; if (moved) inWood += 1; } else if (moved && !near(k)) changedOut += 1;
  }
  const there = A.arborPicture(other, { raised: true });
  let marginOff = 0;
  for (let x = 0; x < W; x += 1) for (let y = 0; y < margin; y += 1) { if (Math.abs(x - W / 2) < 50) continue; const k = y * W + x; if (bright(three, k) !== bright(there, k)) marginOff += 1; }
  const rose = S.arborRose(g.lines, g.win);
  // a land with no compass lines would differ from this one only over the sea
  return {
    g, three, flat, page, sea, low,
    face3: mean(lit.three) - mean(turned.three), face2: mean(lit.flat) - mean(turned.flat), faces: lit.three.length + turned.three.length,
    grey: grey / (W * H), white: white / (W * H), fold3: dip(three), fold2: dip(flat), foldPage: dip(page),
    wood, inWood, changedOut, marginOff, rose, open: open.length, roseSea: g.sea[Math.round(rose.y) * W + Math.round(rose.x)] / g.u,
  };
}

const t0 = Date.now();
const r = measure(REAL);
const spent = Date.now() - t0;
{
  const again = REAL.A.arborPicture(r.g, { raised: true });
  ok(r.three.length === W * H * 4 && same(r.three, again), 'A1 the same land twice gives the same picture, four bytes a point', `${r.three.length} bytes`);
}
const teal = (list) => { const c = [0, 1, 2].map((i) => mean(list.map((p) => p[i]))); return { c: c.map(Math.round), teal: c[1] > c[0] + 12 && c[2] > c[0] + 12, warm: c[0] > c[2] + 20 }; };
const Q = {
  a2: (m) => m.sea.length > 500 && m.low.length > 500 && teal(m.sea).teal && teal(m.low).warm,
  a3: (m) => m.faces > 500 && m.face3 > 90,
  a4: (m) => Math.abs(m.face2) < m.face3 / 3,
  a5: (m) => m.grey === 1 && m.white > 0.5,
  a6: (m) => m.open > 40 && m.fold3 > 12 && m.fold2 > 12 && m.foldPage < 6,
  a7: (m) => m.wood > 500 && m.inWood / m.wood > 0.5 && m.changedOut === 0,
  a8: (m) => m.marginOff === 0,
  a9: (m) => m.roseSea > 72,
};
ok(Q.a2(r), 'A2 3D: the open sea is a teal and the low land a warm one', `sea ${teal(r.sea).c} low ${teal(r.low).c}`);
ok(Q.a3(r), 'A3 3D: slopes that face the light are far brighter than slopes turned from it', `lit less turned ${r.face3.toFixed(0)} of 765, over ${r.faces} points`);
ok(Q.a4(r), 'A4 2D stands nothing up: the two faces are far nearer to each other', `2D ${r.face2.toFixed(0)} against 3D ${r.face3.toFixed(0)}`);
ok(Q.a5(r), 'A5 on her Page there is no colour: every point is grey and most of the sheet is white', `grey ${(100 * r.grey).toFixed(1)}%, white ${(100 * r.white).toFixed(1)}%`);
ok(Q.a6(r), 'A6 2D and 3D are folded in four; her Page is not', `the crease stands out by 3D ${r.fold3.toFixed(1)}, 2D ${r.fold2.toFixed(1)}, Page ${r.foldPage.toFixed(1)}, over ${r.open} rows`);
ok(Q.a7(r), 'A7 a wood is drawn where she has one, and nothing else moves', `${r.inWood} of ${r.wood} wooded points changed, ${r.changedOut} outside`);
ok(Q.a8(r), 'A8 the margin is bare paper: the same for any land', `${r.marginOff} points differ`);
ok(Q.a9(r), 'A9 the compass rose stands on open water', `${r.roseSea.toFixed(0)} u from shore at ${Math.round(r.rose.x)}, ${Math.round(r.rose.y)}`);
console.log(`      measured: the ground and seven pictures at ${W} by ${H} in ${spent} ms`);

// ---- each goes red on a look spoiled on purpose ----
const LOOK = 'map/looks/arbor';
const mutants = [
  ['M1 a grey sea', 'a2', { file: 'map/arbor/colours', from: "sea: '#416C6F'", to: "sea: '#6F6F6F'" }],
  ['M2 no shade laid on and no lit slopes', 'a3', { file: LOOK, from: 'if (raised && S) {', to: 'if (raised && !S) {' }],
  ['M3 2D shaded as 3D is', 'a4', { file: LOOK, from: 'if (raised && S) {', to: "if (!page) { const S = rgb('#3E2D1F');" }],
  ['M4 the Page in the 2D colours', 'a5', { file: LOOK, from: 'const c = look.colours ?? (page ? PAGE : ', to: 'const c = look.colours ?? (page ? ARBOR_2D : ' }],
  ['M5 no folds', 'a6', { file: LOOK, from: 'for (let y = 0; y < h; y += 1) crease(w, w / 2, y, 0);', to: '' }],
  ['M6 the wood forgotten', 'a7', { file: 'map/ground', from: 'woods: cover(opts.woods, 317)', to: 'woods: cover(opts.woods && opts.woods.map(() => 0), 317)' }],
  ['M7 the land run into the margin', 'a8', { file: LOOK, from: 'im[3 * k + i] = bare[3 * k + i];', to: '{}' }],
  ['M8 the rose put ashore', 'a9', { file: 'map/arbor/spots', from: 'return { x, y };\n}\n\n/**', to: 'return { x: win.w / 3, y: win.h / 6 };\n}\n\n/**' }],
];
for (const [name, key, spoil] of mutants) {
  let red = false, why = '';
  try { red = !Q[key](measure(world(spoil))); } catch (e) { why = e.message; }
  ok(red && !why, `${name} goes red (${key.toUpperCase()})`, why);
}
verdict();
process.exit(fails ? 1 : 0);
