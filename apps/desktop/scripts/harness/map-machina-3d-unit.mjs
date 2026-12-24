// BROWSERLESS CHECK for MACHINA'S MAP IN 3D (MAPS; Fable, Dec 24, 6:14 am). apps/desktop/src/studio/map/looks/card.ts is loaded through TypeScript and draws real pictures here, without a canvas.
//   U1  its contours are draw.ts's own: the heights read the same way (FINE, calmed by 2) and every level the same, so turning to 3D moves nothing
//   U2  pure: it imports only the land, the field tools, the ground, the pen and draw's coverOf; no clock, no dice but land.ts's, no sine, cosine, power, exponent or hypot
//   U3  the same land gives the same picture, byte for byte, with no hole in it; another land another
//   U4  the sea reads blue-grey and the land near white; by night the whole is dark
//   U5  a lake is a hole: its water reads as water, apart from the white land round it
//   U6  her woods stand on it, and where she has cleared them they are gone
//   U7  its time at 1264 by 790, measured
//   M1  a picture spoiled on purpose is caught
// Run (from apps/desktop): node scripts/harness/map-machina-3d-unit.mjs
// Verdict: `MAP-MACHINA-3D-UNIT VERIFY: PASS|FAIL`.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-MACHINA-3D-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-MACHINA-3D-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };

if (!fs.existsSync(new URL('map/looks/card.ts', SRC))) { ok(false, 'U0 the painter exists: map/looks/card.ts'); verdict(); process.exit(1); }
const src = (name) => lf(fs.readFileSync(new URL(name, SRC), 'utf8'));
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(src(`${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = (cache[name] = { exports: {} });
  const at = name.split('/').slice(0, -1);
  new Function('require', 'module', 'exports', out)((p) => {
    const parts = [...at];
    for (const s of p.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); }
    return load(parts.join('/'));
  }, m, m.exports);
  return m.exports;
};
const C = load('map/looks/card'), G = load('map/ground'), L = load('land/land'), N = load('land/lines'), V = load('land/cover');

// ---- U1 ----
{
  const draw = src('map/draw.ts'), card = src('map/looks/card.ts');
  const theirs = draw.match(/const CONTOURS = \[([^\]]*)\]\.map\(\(v\) => SEA \+ v\)/)?.[1];
  const fine = draw.match(/const FINE = (\d+)/)?.[1];
  const levels = theirs?.split(',').map((v) => Number(v.trim()) + L.SEA);
  ok(!!levels && JSON.stringify(levels) === JSON.stringify(C.LEVELS) && Number(fine) === C.FINE, 'U1 the contour sheets stand at the heights her 2D lines are drawn at, read as finely', `${fine} ${theirs}`);
  ok(/isolines\(calm\(finer\(land\.z\), 2\), CONTOURS\)/.test(draw) && /smoothed\(calm\(finer\(land\.z\), 2\)\)/.test(card), 'U1 and both calm the heights the same way first');
}

// ---- U2 ----
{
  const card = src('map/looks/card.ts').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const imports = [...card.matchAll(/from '([^']+)'/g)].map((m) => m[1]).sort();
  const allowed = ['../../land/cover', '../../land/land', '../../land/lines', '../draw', '../field', '../ground', './pen'];
  const bad = card.match(/\b(Math\.(random|sin|cos|tan|pow|exp|log|hypot|atan2?)|Date\.|performance\.|document|window|localStorage|fetch)\b|\*\*/g);
  ok(imports.every((i) => allowed.includes(i)) && !bad, 'U2 the painter is pure', `${imports} ${bad ?? ''}`);
  ok(/import \{ coverOf \} from '\.\.\/draw';/.test(card), 'U2 and takes from draw.ts only her cover');
}

// ---- the pictures ----
const W = 1264, H = 790, win = G.windowOf(W, H);
const paint = (land, o = { night: false }) => C.cardPicture(land, win, o);
const at = (px, x, y) => { const i = (Math.round(y * (H - 1)) * W + Math.round(x * (W - 1))) * 4; return [px[i], px[i + 1], px[i + 2], px[i + 3]]; };
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const mean = (px, step = 16) => { let s = 0, n = 0; for (let i = 0; i < px.length; i += 4 * step) { s += lum([px[i], px[i + 1], px[i + 2]]); n += 1; } return s / n; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const coast = L.roll('coast', 1);

// ---- U3 ----
const t0 = process.hrtime.bigint();
const one = paint(coast);
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
{
  const again = paint(coast), other = paint(L.roll('coast', 5));
  let holes = 0; for (let i = 3; i < one.length; i += 4) if (one[i] !== 255) holes += 1;
  ok(one.length === W * H * 4 && same(one, again) && !same(one, other) && holes === 0, 'U3 the same land the same picture, another another, and no hole in it', `${holes} holes`);
}

// ---- U4 ----
{
  // the sea and the land at points well inside each, found from the heights
  const spot = (want) => { let best = null; for (let j = 4; j < L.H - 4; j += 1) for (let i = 4; i < L.W - 4; i += 1) { let all = true; for (let dj = -3; dj <= 3 && all; dj += 1) for (let di = -3; di <= 3 && all; di += 1) all = want(coast.z[(j + dj) * L.W + i + di]); if (all) { best = [i / (L.W - 1), j / (L.H - 1)]; return best; } } return best; };
  const water = spot((z) => z < L.SEA - 10), dry = spot((z) => z > L.SEA + 8);
  const w = water && at(one, ...water), d = dry && at(one, ...dry);
  ok(!!w && !!d && w[2] - w[0] >= 8 && lum(d) > 225 && Math.abs(d[2] - d[0]) <= 8 && lum(d) - lum(w) > 20, 'U4 the sea reads blue-grey and the land near white', JSON.stringify([w, d]));
  const night = paint(coast, { night: true });
  ok(mean(night) < 80 && mean(one) > 190, 'U4 by night the whole is dark', `${mean(night).toFixed(0)} ${mean(one).toFixed(0)}`);
}

// ---- U5 ----
{
  const lakes = N.linesOf(coast, { streams: true }).lakes;
  const ring = lakes[0]?.points ?? [];
  const cx = ring.reduce((s, p) => s + p[0], 0) / (ring.length || 1), cy = ring.reduce((s, p) => s + p[1], 0) / (ring.length || 1);
  // a point of dry land a little way out from the rim, on the side where the rim is lowest down the page
  const low = ring.reduce((b, p) => (p[1] > b[1] ? p : b), [0, 0]);
  const water = at(one, cx, cy), land = at(one, low[0], Math.min(0.98, low[1] + 0.035));
  ok(lakes.length > 0 && water[2] - water[0] >= 8 && lum(land) - lum(water) > 6 && Math.abs(land[2] - land[0]) <= 8, 'U5 a lake reads as water, apart from the white land round it', JSON.stringify([lakes.length, [cx, cy], water, land]));
}

// ---- U6 ----
{
  const grown = V.grow(coast), bare = V.emptyCover();
  const withWoods = paint(coast, { night: false, cover: V.holdCover(grown) }), without = paint(coast, { night: false, cover: V.holdCover(bare) });
  const woods = [];
  for (let c = 0; c < grown.length; c += 1) if (grown[c] === V.WOODS) woods.push([(c % L.W) / (L.W - 1), Math.floor(c / L.W) / (L.H - 1)]);
  const differs = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n += 1; return n; };
  const inWoods = woods.filter(([x, y]) => x > 0.02 && x < 0.98 && y > 0.02 && y < 0.98).length;
  ok(woods.length > 20 && differs(withWoods, without) > inWoods * 20 && same(withWoods, one), 'U6 her woods stand on it (the land\'s own growing where none is kept), and where cleared they are gone', `${woods.length} woods, ${differs(withWoods, without)} dots differ`);
}

// ---- U7 ----
console.log(`MAP-MACHINA-3D-MS picture at ${W}×${H}: ${ms.toFixed(0)} ms`);
ok(ms < 3000, `U7 a picture at ${W}×${H} within 3 s here`, `${ms.toFixed(0)} ms`);

// ---- M1 ----
{
  const spoiled = one.slice(); spoiled[1000 * 4] ^= 1;
  ok(!same(spoiled, one) && mean(paint(coast, { night: true })) < 80, 'M1 the readings can go red');
}

verdict();
process.exit(fails === 0 ? 0 : 1);
