// THE HANDS: WHAT SHE DRAWS BECOMES THE APP'S OWN LAND (MOBILE-B; Fable, Dec 23, terrain-build-brief-dec23.md part B, `studio/land/hand.ts`). Browserless: the real studio/land/hand.ts bundled with esbuild.
// Pure. Strokes are pressed into the app's own 96 by 60 heights (`land.ts`), so what comes out is an ordinary land that everything else already draws and saves. A path is points in map units, 1600 across and 1000 down.
//   H1  a dot of land: ground comes up to just over the sea, round, and no higher than 111; the sea elsewhere is as it was
//   H2  the shore lies within 10 map units of the edge of her brush, and in the middle case within 3
//   H3  fill: an outline whose ends meet is filled; one that never closes changes nothing; one that crosses itself fills each loop; the part fills less
//   H4  water takes land away: across a whole island it is gone, and a bay is cut; the land outside the brush keeps its height but for a beach
//   H5  a strait of 16 map units is told as it is: it can stand, or it can be lost between two cells, by where it falls
//   H6  raise: only land comes up, the shore never moves, the sea is untouched byte for byte; lower: no cell goes under the sea, none rises, and a plain is left a plain
//   H7  a place moves once a stroke, however long she stays on it; the stroke the other way round is the same
//   H8  a moment of a stroke is the same as the whole stroke worked out the long way, for all four tools
//   H9  it never changes the land it was given, gives the same land twice, and uses no clock and no chance
//   H10 hand-drawn plains stay under 112, and a land of plains is told so (`isPlain`); no rolled land is
//   H11 the cases: one point; no points; a line off the edge; an outline of two points; water on the sea; raise on the sea
//   H12 400 strokes leave a land of whole heights between 0 and 255 that holds and reads back
//   H13 one moment of a stroke is quick (the middle of 200 moments under 8 ms)
//   H15 a land drawn from open sea is marked `drawn`, stays so through her tools, holds and reads back; a rolled land she draws on keeps its shape (TUTOR-B, Dec 24: the looks grow nothing on a drawn land)
//
// Run:  node apps/desktop/scripts/harness/hand-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 15;
if (!fs.existsSync(path.join(SRC, 'studio', 'land', 'hand.ts'))) {
  console.log('FAIL  src/studio/land/hand.ts does not exist yet\n\nHAND-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './studio/land/hand'; export { W, H, SEA, SHAPES, noise, roll, hold, read } from './studio/land/land'; export { linesOf } from './studio/land/lines';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const { W, H, SEA } = m;
const CELL = 1600 / (W - 1);
const same = (a, b) => a.z.length === b.z.length && a.z.every((v, i) => v === b.z[i]);
const diff = (a, b) => a.z.reduce((n, v, i) => n + (v !== b.z[i] ? 1 : 0), 0);
const cellAt = (i, j) => [i * CELL, (j * 1000) / (H - 1)];
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const line = (x0, y, x1, n = 16) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y]);
const dist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = dx || dy ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const toPath = (p, path) => (path.length === 1 ? Math.hypot(p[0] - path[0][0], p[1] - path[0][1]) : Math.min(...path.slice(0, -1).map((a, i) => dist(p, a, path[i + 1]))));
const sea = () => m.blank();
const landCells = (l) => l.z.reduce((n, v) => n + (v >= SEA ? 1 : 0), 0);
const maxLand = (l) => l.z.reduce((n, v) => (v >= SEA && v > n ? v : n), 0);
// where the sea's edge lies (z = SEA - 0.5), found along the grid's own edges by the heights either side
function shoreAt(l) {
  const out = [];
  const t = SEA - 0.5;
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const a = l.z[j * W + i];
    if (i + 1 < W) { const b = l.z[j * W + i + 1]; if ((a < t) !== (b < t)) { const f = (t - a) / (b - a), [x, y] = cellAt(i + f, j); out.push([x, y]); } }
    if (j + 1 < H) { const b = l.z[(j + 1) * W + i]; if ((a < t) !== (b < t)) { const f = (t - a) / (b - a), [x, y0] = cellAt(i, j), [, y1] = cellAt(i, j + 1); out.push([x, y0 + (y1 - y0) * f]); } }
  }
  return out;
}

run('H1: a dot of land is round, just over the sea, and no higher than 111', () => {
  const l = m.land(sea(), [[800, 500]], 100);
  // the sea floor shelves up toward a shore, out to four cells past the brush (still water); farther out it is as it was
  const near = [], shelf = [], far = [];
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) { const d = Math.hypot(cellAt(i, j)[0] - 800, cellAt(i, j)[1] - 500); (d < 90 ? near : d > 100 + 4 * CELL + 1 ? far : d > 120 ? shelf : []).push(l.z[j * W + i]); }
  return [near.length > 20 && near.every((v) => v >= SEA && v <= 111) && shelf.length > 0 && shelf.every((v) => v < SEA && v >= SEA - 40) && far.length > 0 && far.every((v) => v === SEA - 40) && maxLand(l) <= 111, J([near.length, Math.min(...near), Math.max(...near), shelf.length, far.length])];
});
run('H2: the shore lies within 10 map units of her brush\'s edge, and in the middle case within 3, on a straight line and on a curve', () => {
  const r = 70;
  const straight = line(300, 480, 1300, 24), curve = straight.map(([x], i) => [x, 480 + 130 * Math.sin(i / 3.5)]);
  const out = [straight, curve].map((path) => {
    const l = m.land(sea(), path, r);
    const errs = shoreAt(l).filter(([x]) => x > 420 && x < 1180).map((p) => Math.abs(toPath(p, path) - r)).sort((a, b) => a - b);
    return [errs.length, Math.round(errs[Math.floor(errs.length / 2)] * 10) / 10, Math.round(errs[errs.length - 1] * 10) / 10];
  });
  return [out.every(([n, mid, top]) => n > 20 && top <= 10 && mid <= 3), J(out)];
});
const ring = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)]);
run('H3: fill: an outline whose ends meet is filled; one that never closes, or has two points, changes nothing; a loop that crosses itself fills each loop', () => {
  const closed = [...ring(800, 500, 260), ring(800, 500, 260)[0]];
  const filled = m.fill(sea(), closed, 24);
  const centre = filled.z[Math.round(500 / 1000 * (H - 1)) * W + Math.round(800 / CELL)];
  const outside = filled.z[Math.round(60 / 1000 * (H - 1)) * W + Math.round(60 / CELL)];
  const open = ring(800, 500, 260).slice(0, 18);
  const never = m.fill(sea(), open, 24), two = m.fill(sea(), [[100, 100], [900, 400]], 24);
  const eight = [[200, 300], [700, 700], [700, 300], [200, 700], [200, 300]];
  const crossed = m.fill(sea(), eight, 24);
  const a = crossed.z[Math.round(500 / 1000 * (H - 1)) * W + Math.round(300 / CELL)], b = crossed.z[Math.round(500 / 1000 * (H - 1)) * W + Math.round(600 / CELL)];
  const half = m.fill(sea(), closed, 24, 0.25);
  return [centre >= SEA && centre <= 111 && outside < SEA && same(never, sea()) && same(two, sea()) && a >= SEA && b >= SEA && landCells(half) < landCells(filled) && landCells(half) > 0, J([centre, outside, diff(never, sea()), diff(two, sea()), a, b, landCells(half), landCells(filled)])];
});
run('H4: water takes land away: across a whole island it is gone; the land outside the brush keeps its height but for a beach', () => {
  const island = m.fill(m.land(sea(), ring(800, 500, 300), 30), [...ring(800, 500, 300), ring(800, 500, 300)[0]], 30);
  const gone = m.water(island, line(300, 500, 1300, 30), 460);
  const bay = m.water(island, [[1000, 500], [1100, 500]], 90);
  const before = landCells(island);
  const farBefore = island.z[Math.round(500 / 1000 * (H - 1)) * W + Math.round(520 / CELL)];
  return [before > 100 && landCells(gone) === 0 && landCells(bay) < before && landCells(bay) > before / 2 && bay.z[Math.round(500 / 1000 * (H - 1)) * W + Math.round(520 / CELL)] === farBefore, J([before, landCells(gone), landCells(bay)])];
});
// SUCCESSOR (Fable, Dec 23, 7:41 pm: water's thinnest brush is 20 units). The former check, verbatim:
//> run('H5: a strait of 16 map units is told as it is', () => {
//>   // two shores, a strait of 16 between them drawn as water with a brush of 8, from one end to the other, at every offset across one cell
//>   const base = m.fill(m.land(sea(), [[100, 500], [1500, 500]], 220), [...ring(800, 500, 700, 60), ring(800, 500, 700, 60)[0]], 10);
//>   const counts = [];
//>   for (let off = 0; off < CELL; off += CELL / 8) counts.push(landCells(base) - landCells(m.water(base, line(300, 500 + off, 1300, 20), 8)));
//>   const most = Math.max(...counts), least = Math.min(...counts);
//>   return [Number.isFinite(most) && most > 0 && least >= 0 && least < most, J([counts, 'water cells a strait of 16 makes, across one cell of offset'])];
//> });
run('H5: water drawn at its thinnest holds a strait at every place across a cell (a thinner brush is taken as the thinnest)', () => {
  const base = m.fill(m.land(sea(), [[100, 500], [1500, 500]], 220), [...ring(800, 500, 700, 60), ring(800, 500, 700, 60)[0]], 10);
  const counts = [8, 1, 10].map((r) => { const out = []; for (let off = 0; off < CELL; off += CELL / 16) out.push(landCells(base) - landCells(m.water(base, line(300, 500 + off, 1300, 20), r))); return out; });
  return [counts.every((c) => c.every((n) => n > 0)) && m.WATER_LEAST === 10, J(counts)];
});
run('H14: the app\'s streams are left out of a plain she drew, and nothing else of its lines changes', () => {
  const drawn = m.fill(m.land(sea(), [...ring(800, 500, 420, 40), ring(800, 500, 420, 40)[0]], 60), [...ring(800, 500, 420, 40), ring(800, 500, 420, 40)[0]], 60);
  const withThem = m.linesOf(drawn), without = m.linesOf(drawn, { streams: false }), rolled = m.roll('island', 7);
  return [m.isPlain(drawn) && without.rivers.length === 0 && without.coasts.length === withThem.coasts.length && without.lakes.length === withThem.lakes.length && J(m.linesOf(rolled)) === J(m.linesOf(rolled, { streams: true })), J([withThem.rivers.length, without.rivers.length])];
});
run('H6: raise: only land comes up and the shore never moves; the sea is untouched; lower: none goes under the sea, none rises, a plain stays a plain', () => {
  const island = m.fill(m.land(sea(), ring(800, 500, 300), 30), [...ring(800, 500, 300), ring(800, 500, 300)[0]], 30);
  const up = m.raise(island, line(500, 500, 1100, 12), 120, 80);
  const shore = (l) => J(Array.from(l.z, (v) => v >= SEA ? 1 : 0));
  const onSea = m.raise(sea(), line(200, 200, 1400, 12), 200, 80);
  const raised = Array.from(up.z).some((v, i) => v > island.z[i]);
  const noneLower = Array.from(up.z).every((v, i) => v >= island.z[i]);
  const mountain = m.raise(island, line(500, 500, 1100, 12), 120, 120);
  const down = m.lower(mountain, line(500, 500, 1100, 12), 140, 120);
  const never = Array.from(down.z).every((v, i) => (mountain.z[i] < SEA ? down.z[i] === mountain.z[i] : down.z[i] >= SEA && down.z[i] <= mountain.z[i]));
  const plain = m.lower(island, line(500, 500, 1100, 12), 140, 120);
  return [shore(up) === shore(island) && same(onSea, sea()) && raised && noneLower && never && same(plain, island) && maxLand(up) > 111, J([shore(up) === shore(island), same(onSea, sea()), raised, noneLower, never, same(plain, island), maxLand(up)])];
});
run('H7: a place moves once a stroke, however long she stays on it; the other way round is the same', () => {
  const island = m.fill(m.land(sea(), ring(800, 500, 300), 30), [...ring(800, 500, 300), ring(800, 500, 300)[0]], 30);
  const once = m.raise(island, [[800, 500]], 100, 60), many = m.raise(island, Array.from({ length: 1000 }, () => [800, 500]), 100, 60);
  const path = line(450, 420, 1150, 14);
  const fwd = m.raise(island, path, 110, 70), back = m.raise(island, [...path].reverse(), 110, 70);
  return [same(once, many) && same(fwd, back) && diff(once, island) > 0, J([diff(once, many), diff(fwd, back), diff(once, island)])];
});
// the long way: every cell against every segment of the path, nothing kept between moments
const ENC = (sd) => (sd >= 0 ? SEA + (sd < 0.45 ? sd * 10 : 4.5 + Math.min(5.4, (sd - 0.45) * 0.42)) : SEA - Math.min(40, -sd * 10));
const FBM = (s, x, y, n) => { let v = 0, a = 1, t = 0; for (let i = 0; i < n; i += 1) { v += a * m.noise(s + i * 17, x * 2 ** i, y * 2 ** i); t += a; a *= 0.5; } return v / t; };
function longWay(tool, base, path, r, much, seed) {
  const z = base.z.slice();
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const k = j * W + i, [x, y] = cellAt(i, j), h = base.z[k];
    if (tool === 'land' || tool === 'water') {
      const d = toPath([x, y], path) / CELL;
      if (tool === 'land') { const sd = r / CELL - d; if (sd > -4) z[k] = Math.max(h, Math.round(ENC(sd))); } else { const sd = d - r / CELL; if (sd < 1) z[k] = Math.min(h, Math.round(ENC(sd))); }
    } else {
      if (h < SEA) continue;
      const q = [x + (m.noise(seed + 3, i * 0.22, j * 0.22) - 0.5) * r * 0.9, y + (m.noise(seed + 4, i * 0.22, j * 0.22) - 0.5) * r * 0.9];
      const dd = toPath(q, path) / r;
      if (dd >= 1) continue;
      const near = (1 - dd * dd) * (1 - dd * dd), by = near * much * (0.45 + 1.1 * FBM(seed, i * 0.2, j * 0.2, 3));
      z[k] = tool === 'raise' ? Math.min(250, Math.round(h + by)) : Math.max(Math.min(h, SEA + 10), Math.round(h - by));
    }
  }
  return { z };
}
run('H8: a moment of a stroke is the whole stroke worked out the long way, for all four tools', () => {
  const island = m.fill(m.land(sea(), ring(800, 500, 330), 30), [...ring(800, 500, 330), ring(800, 500, 330)[0]], 30);
  const base = m.raise(island, line(400, 500, 1200, 10), 150, 120);
  const path = [[420, 380], [520, 430], [640, 520], [700, 640], [820, 660], [980, 590], [1100, 470], [1180, 380]];
  const r = 60;
  const results = ['land', 'water', 'raise', 'lower'].map((tool) => {
    const s = m.begin(tool, base, r, { much: 70, seed: 5 });
    let last = null;
    for (const p of path) last = m.add(s, p);
    const whole = m[tool](base, path, r, ...(tool === 'raise' || tool === 'lower' ? [70, 5] : []));
    const slow = longWay(tool, base, path, r, 70, 5);
    return [tool, same(last, whole), same(slow, whole), diff(whole, base)];
  });
  return [results.every(([, a, b, d]) => a && b && d > 0), J(results)];
});
run('H9: it never changes the land it was given, gives the same land twice, and uses no clock and no chance', () => {
  const l = m.roll('island', 42);
  const frozen = Uint8Array.from(l.z);
  const path = line(300, 400, 1300, 12);
  const out = ['land', 'water', 'raise', 'lower'].map((t) => m[t](l, path, 80));
  const again = ['land', 'water', 'raise', 'lower'].map((t) => m[t](l, path, 80));
  const filled = m.fill(l, [...ring(800, 500, 200), ring(800, 500, 200)[0]], 20);
  const realRandom = Math.random, realNow = Date.now;
  let used = 0;
  Math.random = () => { used += 1; return 0.5; }; Date.now = () => { used += 1; return 0; };
  try { ['land', 'water', 'raise', 'lower'].forEach((t) => m[t](l, path, 80)); m.fill(l, [...ring(800, 500, 200), ring(800, 500, 200)[0]], 20); } finally { Math.random = realRandom; Date.now = realNow; }
  return [Array.from(l.z).every((v, i) => v === frozen[i]) && out.every((o, i) => o !== l && o.z !== l.z && same(o, again[i])) && filled.z !== l.z && used === 0, J([used])];
});
run('H10: hand-drawn plains stay under 112, and a land of plains is told so; no rolled land is', () => {
  const drawn = m.fill(m.land(sea(), [...ring(800, 500, 400, 40), ring(800, 500, 400, 40)[0]], 60), [...ring(800, 500, 400, 40), ring(800, 500, 400, 40)[0]], 60);
  const hilly = m.raise(drawn, line(500, 500, 1100, 12), 100, 90);
  const rolled = [];
  for (const shape of m.SHAPES) for (let seed = 1; seed <= 8; seed += 1) rolled.push(m.isPlain(m.roll(shape, seed * 101)));
  return [maxLand(drawn) < 112 && m.isPlain(drawn) && !m.isPlain(hilly) && !m.isPlain(sea()) && rolled.every((p) => p === false), J([maxLand(drawn), m.isPlain(drawn), m.isPlain(hilly), rolled.filter(Boolean).length])];
});
run('H11: the cases: one point, no points, off the edge, an outline of two points, water and raise on the sea', () => {
  const l = m.roll('coast', 7);
  const none = ['land', 'water', 'raise', 'lower'].map((t) => same(m[t](l, [], 80), l));
  const off = m.land(sea(), [[-300, 500], [-40, 500], [200, 500]], 90), farOff = m.land(sea(), [[1900, 1300], [2400, 1400]], 90);
  const dot = m.land(sea(), [[1600, 1000]], 120);
  const wetSea = m.water(sea(), line(100, 500, 1500, 10), 200), up = m.raise(sea(), [[800, 500]], 300, 100);
  const bad = [[NaN, 5], [5, Infinity]];
  let threw = false;
  try { m.land(sea(), bad, 50); } catch { threw = true; }
  return [none.every(Boolean) && landCells(off) > 0 && landCells(farOff) === 0 && landCells(dot) > 0 && same(wetSea, sea()) && same(up, sea()) && !threw, J([none, landCells(off), landCells(farOff), landCells(dot), threw])];
});
run('H12: 400 strokes leave a land of whole heights between 0 and 255 that holds and reads back', () => {
  let l = m.roll('coast', 11);
  let seed = 3;
  const next = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  const tools = ['land', 'water', 'raise', 'lower'];
  for (let i = 0; i < 400; i += 1) {
    const x = next() * 1600, y = next() * 1000, path = Array.from({ length: 2 + Math.floor(next() * 6) }, (_, k) => [x + k * 40 * (next() - 0.3), y + k * 30 * (next() - 0.5)]);
    l = m[tools[i % 4]](l, path, 20 + next() * 90, 60, i);
  }
  const back = m.read(m.hold(l));
  const whole = Array.from(l.z).every((v) => Number.isInteger(v) && v >= 0 && v <= 255);
  return [l.z.length === W * H && whole && !!back && same(back, l), J([l.z.length, whole, !!back])];
});
run('H13: one moment of a stroke is quick', () => {
  const base = m.roll('island', 5);
  const times = [];
  for (let rep = 0; rep < 5; rep += 1) {
    const s = m.begin(rep % 2 ? 'raise' : 'land', base, 90, { much: 70, seed: 5 });
    for (let i = 0; i < 40; i += 1) { const from = performance.now(); m.add(s, [200 + i * 28, 300 + 150 * Math.sin(i / 5)]); times.push(performance.now() - from); }
  }
  const mid = times.sort((a, b) => a - b)[Math.floor(times.length / 2)];
  return [mid < 8, `${Math.round(mid * 100) / 100} ms over ${times.length} moments`];
});
run('H15: a land drawn from open sea is marked drawn, holds and reads back; a rolled land keeps its shape', () => {
  const brush = (tool, l, at) => { const s = m.begin(tool, l, 60); m.add(s, at); return m.add(s, [at[0] + 60, at[1]]); };
  let d = brush('land', m.blank(), [800, 500]);
  d = brush('water', brush('raise', d, [800, 500]), [700, 500]);
  const back = m.read(m.hold(d)), rolled = brush('raise', m.roll('island', 9), [800, 500]);
  return [m.blank().shape === 'drawn' && d.shape === 'drawn' && !!back && back.shape === 'drawn' && same(back, d) && rolled.shape === 'island' && !m.SHAPES.includes('drawn'), J([m.blank().shape, d.shape, back && back.shape, rolled.shape])];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nHAND-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
