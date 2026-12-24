// BROWSERLESS CHECK for the MAP LOOKS' GROUND (MAPS; Fable's part of Dec 23, map-looks-dec23.md and the first three rows of arbor-map-recipe-dec23.md: "red first, no browser"). apps/desktop/src/studio/map/field.ts and
// ground.ts, with the land files they read, are loaded through TypeScript and run as they are.
//   G0  the files are pure: they import only each other and the land files; no clock, no dice but land.ts's, no sine, cosine, power, exponent or hypot; no screen, store or network
//   G1  the same land twice gives the same ground, number for number
//   G2  the shore is the land's own: away from the coast's lines, the picture is land where the land's rings say land, and sea where they say sea (no more than 5 in 1000 differ)
//   G3  the ground rises where the land is high: about as much higher on the land's high tenth than on its low two fifths as the land's own heights are; 0 at sea; and calm on the plains (rougher by 3 and more on the hills)
//   G4  a lake is flat
//   G5  rivers run from their source to their mouth: one that ends at the sea ends at the shore, and most of each runs lower than the ground beside it
//   G6  the light comes from the upper left: on a round hill the upper-left side is lit and the lower-right side shaded, and its shadow falls to the lower right
//   G7  a wood and a marsh are drawn only when a mask is given
//   G8  the time at 1264 by 1005, measured
//   G9  one scale of height for every map, and the ground stands on it
//   G10 a land she drew is worn by none of the streams the app would make, so no valley is cut where she drew none
//   M*  each of these goes red on a ground spoiled on purpose
// Run (from apps/desktop): node scripts/harness/map-ground-unit.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const SRC = new URL('../../src/studio/', import.meta.url);
let fails = 0; let checks = 0;
const ok = (cond, msg, detail = '') => { checks += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${detail ? `  [${String(detail).slice(0, 600)}]` : ''}`); if (!cond) fails += 1; };
const verdict = () => { console.log(fails === 0 ? `\nMAP-GROUND-UNIT VERIFY: PASS (${checks} checks)` : `\nMAP-GROUND-UNIT VERIFY: FAIL - ${fails}/${checks} failed`); };

const FILES = ['map/field.ts', 'map/ground.ts', 'land/land.ts', 'land/lines.ts'];
const missing = FILES.filter((f) => !fs.existsSync(new URL(f, SRC)));
if (missing.length) { ok(false, `G0 the files exist: missing ${missing.join(', ')}`); verdict(); process.exit(1); }
const src = (name) => lf(fs.readFileSync(new URL(name, SRC), 'utf8'));
const cache = {};
const load = (name) => {
  if (cache[name]) return cache[name].exports;
  const out = ts.transpileModule(src(`${name}.ts`), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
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

// ---- G0: pure ----
{
  const banned = [/Math\.(random|sin|cos|tan|atan2|pow|exp|log|hypot)\b/, /\*\*/, /\bDate\b/, /performance\./, /\bdocument\b/, /\bwindow\./, /localStorage/, /\bfetch\(/, /from 'react/, /from '\.\.\/\.\.\//];
  const bad = [];
  for (const f of ['map/field.ts', 'map/ground.ts']) {
    const text = src(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    for (const re of banned) if (re.test(text)) bad.push(`${f}: ${re}`);
    for (const m of text.matchAll(/from '([^']+)'/g)) if (!['./field', '../land/land', '../land/lines'].includes(m[1])) bad.push(`${f} imports ${m[1]}`);
  }
  ok(bad.length === 0, 'G0 the ground is pure: it imports only itself and the land; no clock, no dice of its own, no sine, power or exponent', bad.join('; '));
}

const L = load('land/land');
const { linesOf } = load('land/lines');
const G = load('map/ground');
const F = load('map/field');
const { W, H, SEA, SHAPES } = L;

/** even-odd: is the point inside the rings (in sheet places 0..1) */
const inside = (rings, x, y) => {
  let c = false;
  for (const r of rings) for (let i = 0, j = r.points.length - 1; i < r.points.length; j = i++) {
    const [ax, ay] = r.points[i], [bx, by] = r.points[j];
    if ((ay > y) !== (by > y) && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) c = !c;
  }
  return c;
};
/** the distance in map units from a point to the rings' drawn lines (not the sheet's edge) */
const fromLines = (rings, X, Y) => {
  let best = 1e9;
  for (const r of rings) for (let i = 0; i < r.points.length; i += 1) {
    if (r.edge && r.edge[i]) continue;
    const a = r.points[i], b = r.points[(i + 1) % r.points.length], ax = a[0] * 1600, ay = a[1] * 1000, bx = b[0] * 1600, by = b[1] * 1000, dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.sqrt((X - ax - t * dx) ** 2 + (Y - ay - t * dy) ** 2));
  }
  return best;
};

const W2 = 632, H2 = 395; // half the room's picture: the checks' size
const win = G.windowOf(W2, H2);
const landsOf = () => SHAPES.flatMap((shape) => [1, 2].map((seed) => ({ shape, seed, land: L.roll(shape, seed) })));
const LANDS = landsOf();
const GROUNDS = LANDS.map(({ land }) => G.groundOf(land, win));
const sameField = (a, b) => a.length === b.length && a.every((v, i) => v === b[i] || (Number.isNaN(v) && Number.isNaN(b[i])));

// ---- G1 ----
{
  const { land } = LANDS[0], a = GROUNDS[0], b = G.groundOf({ ...land, z: land.z.slice() }, win);
  const keys = ['sea', 'dry', 'lake', 'mere', 'height'];
  ok(keys.every((k) => sameField(a[k], b[k])) && a.rivers.length === b.rivers.length && a.rivers.every((r, i) => sameField(r.at, b.rivers[i].at)), 'G1 the same land twice gives the same ground, number for number');
  const other = G.groundOf(L.roll('coast', 9), win);
  ok(!sameField(a.height, other.height), 'M1 another land gives another ground');
}

// ---- G2 ----
const shoreError = (g, land) => {
  const { coasts } = linesOf(land);
  let n = 0, wrong = 0;
  for (let j = 3; j < H2; j += 7) for (let i = 3; i < W2; i += 7) {
    const X = g.win.x0 + (i + 0.5) / g.win.k, Y = g.win.y0 + (j + 0.5) / g.win.k;
    if (X < 6 || X > 1594 || Y < 6 || Y > 994 || fromLines(coasts, X, Y) < 9) continue;
    n += 1;
    if ((g.dry[j * W2 + i] > 0.5) !== inside(coasts, X / 1600, Y / 1000)) wrong += 1;
  }
  return { n, wrong };
};
{
  const bad = [], counts = [];
  LANDS.forEach(({ shape, seed, land }, k) => { const { n, wrong } = shoreError(GROUNDS[k], land); counts.push(n); if (n < 500 || wrong > n * 0.005) bad.push(`${shape} ${seed}: ${wrong}/${n}`); });
  ok(bad.length === 0, 'G2 the shore is the land\'s own: away from its lines, land is land and sea is sea', bad.join('; ') || `${Math.min(...counts)} points a land at least`);
  const g = GROUNDS[0], turned = { ...g, dry: g.dry.map((v) => 1 - v) };
  ok(shoreError(turned, LANDS[0].land).wrong > 500, 'M2 a ground with land and sea turned over is caught');
}

// ---- G3 ----
const heightStats = (g, land) => {
  const z = land.z, high = [], low = [], own = { high: [], low: [] }, rough = { hill: [], plain: [] };
  const dry = Array.from(z).filter((v) => v >= SEA).sort((a, b) => a - b);
  const hi = dry[Math.floor(dry.length * 0.9)], lo = dry[Math.floor(dry.length * 0.4)];
  let seaMax = 0;
  for (let j = 2; j < H2 - 2; j += 3) for (let i = 2; i < W2 - 2; i += 3) {
    const k = j * W2 + i, X = g.win.x0 + (i + 0.5) / g.win.k, Y = g.win.y0 + (j + 0.5) / g.win.k;
    if (g.dry[k] === 0) { seaMax = Math.max(seaMax, Math.abs(g.height[k])); continue; }
    if (g.sea[k] > -6 || X < 0 || X > 1600 || Y < 0 || Y > 1000) continue;
    const c = Math.round((Y / 1000) * (H - 1)) * W + Math.round((X / 1600) * (W - 1));
    const bend = Math.abs(g.height[k - 2] + g.height[k + 2] - 2 * g.height[k]) + Math.abs(g.height[k - 2 * W2] + g.height[k + 2 * W2] - 2 * g.height[k]);
    if (z[c] >= hi) { high.push(g.height[k]); own.high.push(Math.max(0, z[c] - SEA) * 0.55); rough.hill.push(bend); } else if (z[c] <= lo && z[c] >= SEA) { low.push(g.height[k]); own.low.push(Math.max(0, z[c] - SEA) * 0.55); rough.plain.push(bend); }
  }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
  return { high: mean(high), low: mean(low), own: mean(own.high) - mean(own.low), hill: mean(rough.hill), plain: mean(rough.plain), seaMax, n: Math.min(high.length, low.length) };
};
{
  const bad = [], seen = [];
  LANDS.forEach(({ shape, seed, land }, k) => {
    const s = heightStats(GROUNDS[k], land);
    seen.push(`${shape} ${seed}: ${s.low.toFixed(1)}/${s.high.toFixed(1)}`);
    // PARKED - SUPERSEDED by the one scale of height (Fable, Dec 23, 7:35 pm: a height in map units is the land's own, so a land with no low ground has none): the original, verbatim, no longer runs; its successor follows.
    // if (s.n < 40 || !(s.high >= 3 * s.low) || s.seaMax > 0.01 || !(s.hill >= 3 * s.plain)) bad.push(`${shape} ${seed}: low ${s.low.toFixed(1)} high ${s.high.toFixed(1)} bend ${s.plain.toFixed(2)}/${s.hill.toFixed(2)} sea ${s.seaMax.toFixed(2)} n ${s.n}`);
    if (s.n < 40 || !(s.high - s.low >= 0.6 * s.own) || s.seaMax > 0.01 || !(s.hill >= 3 * s.plain)) bad.push(`${shape} ${seed}: low ${s.low.toFixed(1)} high ${s.high.toFixed(1)} of ${s.own.toFixed(1)} bend ${s.plain.toFixed(2)}/${s.hill.toFixed(2)} sea ${s.seaMax.toFixed(2)} n ${s.n}`);
  });
  console.log(`MAP-GROUND-HEIGHTS low/high, map units: ${seen.join(', ')}`);
  ok(bad.length === 0, 'G3 the ground rises where the land is high, is 0 at sea, and is calm on the plains', bad.join('; '));
  const g = GROUNDS[0], flat = { ...g, height: g.height.map((v, i) => (g.dry[i] ? 12 : 0)) };
  const s = heightStats(flat, LANDS[0].land);
  // PARKED - SUPERSEDED with G3's line above (the same ruling), the original verbatim: ok(!(s.high >= 3 * s.low), 'M3 a ground of one height is caught');
  ok(!(s.high - s.low >= 0.6 * s.own), 'M3 a ground of one height is caught');
}

// ---- G4 ----
{
  const bad = []; let lakes = 0, spoiled = 0;
  for (let seed = 1; seed <= 60 && lakes < 3; seed += 1) {
    const land = L.roll(SHAPES[seed % SHAPES.length], seed);
    if (!linesOf(land).lakes.length) continue;
    const g = G.groundOf(land, win), inner = [];
    for (let i = 0; i < g.lake.length; i += 1) if (g.mere[i] < -4) inner.push(g.height[i]);
    if (inner.length < 20) continue;
    lakes += 1;
    // the heights within one lake: two lakes may stand at two levels, so each is read on its own
    const seen = new Uint8Array(g.lake.length); let worst = 0;
    for (let s = 0; s < g.lake.length; s += 1) {
      if (seen[s] || !(g.mere[s] < -4)) continue;
      const cells = [s]; seen[s] = 1; let lo = 1e9, hi = -1e9;
      for (let k = 0; k < cells.length; k += 1) {
        const c = cells[k]; lo = Math.min(lo, g.height[c]); hi = Math.max(hi, g.height[c]);
        for (const n of [c - 1, c + 1, c - W2, c + W2]) if (n >= 0 && n < g.lake.length && !seen[n] && g.mere[n] < -4) { seen[n] = 1; cells.push(n); }
      }
      worst = Math.max(worst, hi - lo);
    }
    if (worst > 0.5) bad.push(`seed ${seed}: ${worst.toFixed(2)}`);
    spoiled += worst <= 0.5 ? 1 : 0;
  }
  ok(lakes >= 1 && bad.length === 0, 'G4 a lake is flat', bad.join('; ') || `${lakes} lands with lakes`);
  ok(spoiled > 0, 'M4 (the lakes read were lakes: each had a middle to measure)');
}

// ---- G5 ----
const riverStats = (g) => {
  let ends = 0, offShore = 0, lower = 0, all = 0;
  for (const r of g.rivers) {
    const n = r.at.length / 2, lx = r.at[2 * n - 2], ly = r.at[2 * n - 1];
    const at = (x, y) => Math.max(0, Math.min(H2 - 1, Math.floor(y))) * W2 + Math.max(0, Math.min(W2 - 1, Math.floor(x)));
    if (r.end === 'sea' && lx > 1 && ly > 1 && lx < W2 - 1 && ly < H2 - 1) { ends += 1; if (Math.abs(g.sea[at(lx, ly)]) > 5) offShore += 1; }
    for (let i = 2; i < n - 2; i += 1) {
      const x = r.at[2 * i], y = r.at[2 * i + 1], dx = r.at[2 * i + 2] - r.at[2 * i - 2], dy = r.at[2 * i + 3] - r.at[2 * i - 1], d = Math.sqrt(dx * dx + dy * dy) || 1, off = 14 * g.win.k;
      const here = g.height[at(x, y)], a = at(x - (dy / d) * off, y + (dx / d) * off), b = at(x + (dy / d) * off, y - (dx / d) * off);
      if (g.sea[at(x, y)] > -8 || g.lake[at(x, y)] > 0 || g.height[a] + g.height[b] < 8) continue;
      all += 1; if (here <= (g.height[a] + g.height[b]) / 2 + 0.05) lower += 1;
    }
  }
  return { ends, offShore, lower, all };
};
{
  let ends = 0, offShore = 0, lower = 0, all = 0;
  GROUNDS.forEach((g) => { const s = riverStats(g); ends += s.ends; offShore += s.offShore; lower += s.lower; all += s.all; });
  ok(ends >= 5 && offShore <= Math.max(1, ends * 0.1), 'G5 a river that ends at the sea ends at the shore', `${offShore}/${ends} off it`);
  ok(all >= 100 && lower >= all * 0.8, 'G5 most of each river runs lower than the ground beside it, where the ground is hilly', `${lower}/${all}`);
  const g = GROUNDS.find((q) => q.rivers.length) || GROUNDS[0], moved = { ...g, rivers: g.rivers.map((r) => ({ ...r, at: r.at.map((v, i) => v + (i % 2 ? 40 : 25)) })) };
  const s = riverStats(moved), t = riverStats(g);
  ok(s.offShore > t.offShore || s.lower / Math.max(1, s.all) < t.lower / Math.max(1, t.all), 'M5 rivers moved off their beds are caught', `${s.offShore}/${s.ends} off, ${s.lower}/${s.all} lower`);
}

// ---- G6 ----
{
  const z = new Uint8Array(W * H).fill(SEA + 1);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const X = (i / (W - 1)) * 1600, Y = (j / (H - 1)) * 1000, d = Math.sqrt((X - 800) ** 2 + (Y - 500) ** 2);
    z[j * W + i] = SEA + 1 + Math.round(140 * Math.max(0, 1 - d / 300));
  }
  const g = G.groundOf({ shape: 'coast', side: 'west', z }, win), light = G.lightOf(g);
  const at = (X, Y) => Math.floor((Y - g.win.y0) * g.win.k) * W2 + Math.floor((X - g.win.x0) * g.win.k);
  const sum = (field, X, Y) => { let s = 0, n = 0; for (let dy = -40; dy <= 40; dy += 8) for (let dx = -40; dx <= 40; dx += 8) { s += field[at(X + dx, Y + dy)]; n += 1; } return s / n; };
  const lit = sum(light.tone, 690, 390), shaded = sum(light.tone, 910, 610);
  ok(lit > 0.02 && shaded < -0.05, 'G6 the light comes from the upper left: that side of a round hill is lit, the other shaded', `upper left ${lit.toFixed(3)}, lower right ${shaded.toFixed(3)}`);
  const turned = { tone: light.tone.map((v) => -v) };
  ok(!(sum(turned.tone, 690, 390) > 0.02), 'M6 a light from the lower right is caught');
  // A sun 40° up throws a shadow only off a slope steeper than 0.8, which the rain never leaves a round hill: the shadow is read on a steep cone laid on flat ground by hand
  const n = 200, cone = new Float32Array(n * n);
  for (let j = 0; j < n; j += 1) for (let i = 0; i < n; i += 1) cone[j * n + i] = Math.max(0, 80 - 2 * Math.sqrt((i - 100) ** 2 + (j - 100) ** 2));
  const made = G.lightOf({ win: { w: n, h: n, k: 1, x0: 0, y0: 0 }, u: 1, height: cone, sea: new Float32Array(n * n).fill(-100), dry: new Float32Array(n * n).fill(1) });
  const mean = (field, X, Y) => { let s = 0, c = 0; for (let j = Y - 3; j <= Y + 3; j += 1) for (let i = X - 3; i <= X + 3; i += 1) { s += field[j * n + i]; c += 1; } return s / c; };
  const down = mean(made.cast, 131, 131), up = mean(made.cast, 69, 69), away = mean(made.cast, 170, 170);
  ok(down > up + 0.2 && away < 0.02, 'G6 its shadow falls to the lower right, and only near it', `lower right ${down.toFixed(3)}, upper left ${up.toFixed(3)}, far off ${away.toFixed(3)}`);
  ok(!(mean(made.cast, 69, 69) > mean(made.cast, 131, 131) + 0.2), 'M6 a shadow thrown to the upper left is caught');
}

// ---- G7 ----
{
  const { land } = LANDS[0], woods = new Uint8Array(W * H), marsh = new Uint8Array(W * H);
  for (let j = 20; j < 40; j += 1) for (let i = 30; i < 60; i += 1) woods[j * W + i] = 255;
  for (let j = 10; j < 20; j += 1) for (let i = 60; i < 80; i += 1) marsh[j * W + i] = 255;
  const without = GROUNDS[0], given = G.groundOf(land, win, { woods, marsh });
  const some = (f, g) => { let n = 0; for (let i = 0; i < f.length; i += 1) if (f[i] > 0.5 && g.dry[i] > 0.5) n += 1; return n; };
  ok(without.woods === null && without.marsh === null && given.woods && given.marsh, 'G7 a wood and a marsh are drawn only when a mask is given');
  const onDry = (f) => f && f.every((v, i) => v === 0 || given.dry[i] > 0);
  ok(!!given.woods && some(given.woods, given) > 50 && onDry(given.woods) && onDry(given.marsh), 'G7 and only on dry ground', given.woods ? `${some(given.woods, given)} points of wood` : 'no wood');
}

// ---- G8 ----
{
  const big = G.windowOf(1264, 1005), ms = [];
  for (const [shape, seed] of [['coast', 3], ['islands', 4], ['inlandSea', 5]]) {
    const land = L.roll(shape, seed), t = process.hrtime.bigint();
    const g = G.groundOf(land, big); G.lightOf(g);
    ms.push(Number(process.hrtime.bigint() - t) / 1e6);
  }
  ms.sort((a, b) => a - b);
  console.log(`MAP-GROUND-MS ground and light at 1264×1005: ${ms.map((v) => v.toFixed(0)).join(', ')} ms on this machine`);
  ok(ms[1] < 1100, 'G8 the ground and its light at 1264×1005 take under 1.1 s here (the whole picture has 1.5 s)', `${ms[1].toFixed(0)} ms`);
}

// ---- G9 ----  one scale of height for all the maps (Fable, Dec 23, 7:35 pm): units = (byte − 100) × 0.55, kept in ground.ts and read there
{
  const u = G.unitsOf;
  const stands = typeof u === 'function' && u(SEA) === 0 && u(40) === 0 && Math.abs(u(250) - 82.5) < 0.01 && u(111) < 6.1;
  ok(stands, 'G9 one scale of height: the sea\'s level is 0, the top is 82, a plain stays under 6');
  const apart = (g, land) => {
    const hs = [], bs = [];
    for (let j = 2; j < H2; j += 3) for (let i = 2; i < W2; i += 3) {
      const k = j * W2 + i, X = g.win.x0 + (i + 0.5) / g.win.k, Y = g.win.y0 + (j + 0.5) / g.win.k;
      if (g.dry[k] < 1 || g.lake[k] > 0 || X < 0 || X > 1600 || Y < 0 || Y > 1000) continue;
      hs.push(g.height[k]); bs.push(u(land.z[Math.round((Y / 1000) * (H - 1)) * W + Math.round((X / 1600) * (W - 1))]));
    }
    hs.sort((a, b) => a - b); bs.sort((a, b) => a - b);
    return [0.5, 0.9, 0.98].map((q) => [hs[Math.floor((hs.length - 1) * q)], bs[Math.floor((bs.length - 1) * q)]]).filter(([a, b]) => Math.abs(a - b) > 4 + 0.12 * b).map(([a, b]) => `${a.toFixed(1)} for ${b.toFixed(1)}`);
  };
  const bad = [];
  if (stands) LANDS.forEach(({ shape, seed, land }, k) => { const off = apart(GROUNDS[k], land); if (off.length) bad.push(`${shape} ${seed}: ${off.join(', ')}`); });
  ok(stands && bad.length === 0, 'G9 the ground stands on that scale: as high at its middle, its high tenth and its tops as the land itself keeps', bad.join('; '));
  ok(!stands || apart({ ...GROUNDS[0], height: GROUNDS[0].height.map((v) => v * 1.6) }, LANDS[0].land).length > 0, 'M9 a ground half as high again is caught');
}

// ---- G10 ----  a land she drew gets nothing of the app's own (Fable, Dec 23, 7:41 pm; TUTOR-B's 'drawn'): no stream of the app's wears its ground, seen or unseen
{
  const { reliefOf } = load('map/ground');
  const rolled = LANDS[0].land, a = reliefOf(rolled), b = reliefOf({ ...rolled, shape: 'drawn' });
  let moved = 0;
  for (let i = 0; i < a.z.length; i += 1) if (Math.abs(a.z[i] - b.z[i]) > 0.5) moved += 1;
  ok(a.lines.rivers.length > 0 && b.lines.rivers.length === 0 && moved > 0, 'G10 a land she drew is worn by none of the streams the app would make; a rolled land of the same heights still is', `rolled ${a.lines.rivers.length}, drawn ${b.lines.rivers.length}, cells moved ${moved}`);
}

verdict();
process.exit(fails === 0 ? 0 : 1);
