// MAP LOOKS: THE GROUND (MAPS; Fable's part of Dec 23, map-looks-dec23.md and the first three rows of arbor-map-recipe-dec23.md). From a land's heights to what every look needs at a picture's size: where the shore and
// the lakes are, how the ground rises (worn by its own rain and rivers, so hills have spurs and plains are calm), where the rivers run, and how the light falls on it. Pure, as field.ts is: no screen, no saving, no
// clock, no dice but land.ts's, only plus, minus, times, divide and square root. The same land gives the same ground on every device; the shore is the app's own (lines.ts) with fine bays on it, and every look draws it.
//
// MAP UNITS: the sheet is 1600 by 1000 of them (a place (x, y) on the sheet is at (x·1600, y·1000)). HEIGHTS are in map units too, on the one scale every look reads (unitsOf): a plain under 6, the top 82. `u` is the
// recipes' unit: a point of the large picture at 2560 (1.012 points to a map unit).
//
//   const g = groundOf(land, windowOf(w, h));      // or a window of your own: {w, h, k, x0, y0}
//   const light = lightOf(g);                      // the upper-left light of the recipe; lightOf(g, { lift: 1.5 }) stands the hills up higher
//
// The slow part is the wearing of the ground (reliefOf). It does not depend on the picture, so keep it and give it back for another size: groundOf(land, win, { relief: g.relief }).
import { W, H, SEA, chance, type Land } from '../land/land';
import { linesOf, type Lines, type Ring, type River } from '../land/lines';
import { apart, clip, fade, fill, noiseOf, readGrid, rise, sampleAt, soften, specks, type Field, type Win } from './field';

export type { Field, Win };
export const SHEET_W = 1600, SHEET_H = 1000;
/** ONE SCALE OF HEIGHT (Fable, Dec 23, 7:35 pm): a land's height, 0 to 255 with the sea's level at 100, in map units. A plain stays under 6; the top, 250, is 82. Kept here and read from here */
export const unitsOf = (byte: number): number => (byte > SEA ? (byte - SEA) * 0.55 : 0);
/** the sheet filling a picture, in its middle */
export const windowOf = (w: number, h: number): Win => { const k = Math.max(w / SHEET_W, h / SHEET_H); return { w, h, k, x0: (SHEET_W - w / k) / 2, y0: (SHEET_H - h / k) / 2 }; };

/** the worn ground, in map units, on a grid of its own (its point (i, j) at (gx + i·step, gy + j·step)); 0 at sea */
export interface Relief { lines: Lines; z: Float32Array; nw: number; nh: number; gx: number; gy: number; step: number }
/** a river in picture points, source first: [x0, y0, x1, y1, …], its size where it rises and at its mouth (1 to 3), and what it ends in */
export interface GroundRiver { at: Float32Array; from: number; to: number; end: River['end'] }
export interface Ground {
  win: Win; u: number; relief: Relief; lines: Lines;
  /** points from the sea's shore, above 0 out at sea, under 0 inland */ sea: Field;
  /** 1 on land (lakes too), 0 at sea, soft at the shore */ dry: Field;
  /** 1 on a lake, 0 off it */ lake: Field;
  /** points from a lake's shore, above 0 outside it (a large number where there is no lake) */ mere: Field;
  /** how high the ground stands, in map units on the one scale: 0 at sea, plains under 6, the top 82; lakes flat */ height: Field;
  rivers: GroundRiver[];
  /** where a wood or a marsh stands, 0 to 1, only when a mask is given (none yet: they are with Nick) */ woods: Field | null; marsh: Field | null;
}
/** `woods` and `marsh`: masks on the land's own grid (96 by 60, as land.z), 0 to 255. `rivers`: the streams that are left, of the relief's own (all of them when not said) */
export interface GroundOpts { relief?: Relief; woods?: Uint8Array; marsh?: Uint8Array; rivers?: River[] }

const ROOT2 = 1.4142135623730951;

/** a shape's rings in a window's points */
export const inWindow = (rings: Ring[], win: Win): Float64Array[] => rings.map((r) => {
  const out = new Float64Array(r.points.length * 2);
  r.points.forEach((p, i) => { out[2 * i] = (p[0] * SHEET_W - win.x0) * win.k; out[2 * i + 1] = (p[1] * SHEET_H - win.y0) * win.k; });
  return out;
});

/** land in a window: the coasts filled, and past the sheet what stood at its edge runs on */
export function dryIn(lines: Lines, win: Win): Uint8Array {
  const { w, h, k, x0, y0 } = win, raw = fill(inWindow(lines.coasts, win), w, h), ci = new Int32Array(w), cj = new Int32Array(h), out = new Uint8Array(w * h);
  for (let i = 0; i < w; i += 1) ci[i] = clip(Math.floor((clip(x0 + (i + 0.5) / k, 4, SHEET_W - 4) - x0) * k), 0, w - 1);
  for (let j = 0; j < h; j += 1) cj[j] = clip(Math.floor((clip(y0 + (j + 0.5) / k, 4, SHEET_H - 4) - y0) * k), 0, h - 1);
  for (let j = 0; j < h; j += 1) { const o = j * w, from = cj[j] * w; for (let i = 0; i < w; i += 1) out[o + i] = raw[from + ci[i]]; }
  return out;
}

/** points from a shape's edge, above 0 outside it: taken to the drawn lines themselves near them, so a shore is smooth at any size, and by the grid elsewhere */
export function offshore(on: Uint8Array, rings: Ring[], win: Win): Field {
  const { w, h } = win, n = w * h, BAND = 3, off = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) off[i] = on[i] ? 0 : 1;
  const toOn = apart(on, w, h), toOff = apart(off, w, h), out = new Float32Array(n), near = new Float32Array(n).fill(BAND);
  for (const r of rings) {
    const p = inWindow([r], win)[0];
    for (let s = 0, m = p.length / 2; s < m; s += 1) {
      if (r.edge[s]) continue;
      const t = (s + 1) % m, ax = p[2 * s], ay = p[2 * s + 1], dx = p[2 * t] - ax, dy = p[2 * t + 1] - ay, d2 = dx * dx + dy * dy || 1;
      const x1 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - BAND)), x2 = Math.min(w - 1, Math.ceil(Math.max(ax, ax + dx) + BAND));
      const y1 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - BAND)), y2 = Math.min(h - 1, Math.ceil(Math.max(ay, ay + dy) + BAND));
      for (let y = y1; y <= y2; y += 1) for (let x = x1; x <= x2; x += 1) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay, u = clip((px * dx + py * dy) / d2, 0, 1), ex = px - u * dx, ey = py - u * dy, d = Math.sqrt(ex * ex + ey * ey), i = y * w + x;
        if (d < near[i]) near[i] = d;
      }
    }
  }
  for (let i = 0; i < n; i += 1) { const d = near[i] < BAND ? near[i] : (on[i] ? toOff[i] : toOn[i]) - 0.5; out[i] = on[i] ? -d : d; }
  return out;
}

// ---- the wearing of the ground ----
const X0 = -48, Y0 = -48, X1 = 1648, Y1 = 1096;
/** a grid over the sheet and a little past it, seen as a window: one point to `step` map units */
const gridOf = (step: number): Win => ({ w: Math.ceil((X1 - X0) / step), h: Math.ceil((Y1 - Y0) / step), k: 1 / step, x0: X0, y0: Y0 });

/** the land's own heights, smoothly, as 0 at the sea's level and about 1 on the highest ground */
function bytesIn(land: Land, win: Win): Field {
  const z = readGrid(land.z, W, H, 0, 0, SHEET_W / (W - 1), SHEET_H / (H - 1), win);
  for (let i = 0; i < z.length; i += 1) z[i] = clip((z[i] - SEA) / 150, 0, 1.05);
  return z;
}

/** each lake stands flat, a little under the low ground round it */
function levelLakes(z: Float64Array, dry: Uint8Array, lake: Uint8Array, w: number, h: number): void {
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s += 1) {
    if (!lake[s] || seen[s]) continue;
    const cells = [s], round: number[] = [];
    seen[s] = 1;
    for (let k = 0; k < cells.length; k += 1) {
      const c = cells[k], x = c % w, y = (c - x) / w;
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        if ((!dx && !dy) || x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
        const m = c + dy * w + dx;
        if (lake[m]) { if (!seen[m]) { seen[m] = 1; cells.push(m); } } else if (dry[m]) round.push(z[m]);
      }
    }
    round.sort((a, b) => a - b);
    const level = round.length ? Math.max(0.05, round[Math.floor(0.05 * (round.length - 1))] - 0.8) : 0.05;
    for (const c of cells) z[c] = level;
  }
}

/** her rivers are the lowest ground: every valley near one comes down to it, and a river only ever goes down */
function riverBeds(z: Float64Array, dry: Uint8Array, lake: Uint8Array, held: Uint8Array, lines: Lines, grid: Win, step: number): void {
  const { w, h } = grid, r = Math.max(1, Math.round(7 / step)), across = new Float64Array(w * h), low = new Float64Array(w * h), bed = new Float64Array(w * h).fill(1e9);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let v = 1e9; for (let d = Math.max(0, x - r); d <= Math.min(w - 1, x + r); d += 1) if (z[y * w + d] < v) v = z[y * w + d]; across[y * w + x] = v; }
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let v = 1e9; for (let d = Math.max(0, y - r); d <= Math.min(h - 1, y + r); d += 1) if (across[d * w + x] < v) v = across[d * w + x]; low[y * w + x] = v; }
  for (const river of lines.rivers) {
    const cells: number[] = [];
    for (let i = 0; i + 1 < river.points.length; i += 1) {
      const [ax, ay] = river.points[i], [bx, by] = river.points[i + 1], x = (ax * SHEET_W - X0) / step - 0.5, y = (ay * SHEET_H - Y0) / step - 0.5, dx = ((bx - ax) * SHEET_W) / step, dy = ((by - ay) * SHEET_H) / step;
      const parts = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) * 2));
      for (let p = 0; p <= parts; p += 1) {
        const c = clip(Math.round(y + (dy * p) / parts), 0, h - 1) * w + clip(Math.round(x + (dx * p) / parts), 0, w - 1);
        if (cells[cells.length - 1] !== c) cells.push(c);
      }
    }
    if (!cells.length) continue;
    const q = cells.map((c) => low[c] - 0.7);
    for (let i = 1; i < q.length; i += 1) if (q[i - 1] < q[i]) q[i] = q[i - 1];
    cells.forEach((c, i) => {
      let sum = 0;
      for (let k = i - 6; k <= i + 6; k += 1) sum += Math.max(0.05, q[clip(k, 0, q.length - 1)]);
      if (dry[c] && !lake[c] && sum / 13 < bed[c]) bed[c] = sum / 13;
    });
  }
  for (let i = 0; i < w * h; i += 1) if (bed[i] < 1e9) { z[i] = bed[i]; held[i] = 1; }
}

/**
 * Where the water goes. From where it leaves, each point of land is reached in order of how high water must stand to get there (a priority flood), so a hollow fills and spills. Then each takes one of the points reached
 * before it: the steeper the way down, the likelier, by the land's dice, so no valley runs straight along the grid.
 */
function router(w: number, h: number, out: Uint8Array): (z: Float64Array) => { order: Int32Array; to: Int32Array; count: number } {
  const n = w * h, order = new Int32Array(n), to = new Int32Array(n), done = new Uint8Array(n), next = new Int32Array(n), level = new Float64Array(n), seen = new Int32Array(n);
  const BINS = 8192, SPAN = 0.05, head = new Int32Array(BINS), DX = [-1, 0, 1, -1, 1, -1, 0, 1], DY = [-1, -1, -1, 0, 0, 1, 1, 1], around = DX.map((dx, a) => DY[a] * w + dx), starts: number[] = [];
  const far = DX.map((dx, a) => (dx && DY[a] ? 1 / ROOT2 : 1));
  for (let c = 0; c < n; c += 1) {
    const x = c % w, y = (c - x) / w, border = x === 0 || y === 0 || x === w - 1 || y === h - 1;
    if (!out[c]) { if (border) starts.push(c); continue; }
    if ((x > 0 && !out[c - 1]) || (x < w - 1 && !out[c + 1]) || (y > 0 && !out[c - w]) || (y < h - 1 && !out[c + w])) starts.push(c);
  }
  return (z) => {
    head.fill(-1); done.set(out); to.fill(-1); seen.fill(0);
    const push = (c: number, v: number) => { level[c] = v; const b = clip(Math.floor((v + 5) / SPAN), 0, BINS - 1); next[c] = head[b]; head[b] = c; };
    for (const c of starts) { done[c] = 1; push(c, z[c]); }
    let count = 0, reached = 0;
    for (let b = 0; b < BINS; b += 1) while (head[b] >= 0) {
      const c = head[b], x = c % w, y = (c - x) / w;
      head[b] = next[c];
      seen[c] = ++reached;
      if (to[c] >= 0) order[count++] = c;
      const inner = x > 0 && y > 0 && x < w - 1 && y < h - 1;
      for (let a = 0; a < 8; a += 1) {
        if (!inner && (x + DX[a] < 0 || y + DY[a] < 0 || x + DX[a] >= w || y + DY[a] >= h)) continue;
        const m = c + around[a];
        if (done[m]) continue;
        done[m] = 1; to[m] = c;
        push(m, z[m] > level[c] ? z[m] : level[c]);
      }
    }
    for (let k = 0; k < count; k += 1) {
      const c = order[k], x = c % w, y = (c - x) / w, inner = x > 0 && y > 0 && x < w - 1 && y < h - 1, mine = seen[c];
      let best = 0;
      for (let a = 0; a < 8; a += 1) {
        if (!inner && (x + DX[a] < 0 || y + DY[a] < 0 || x + DX[a] >= w || y + DY[a] >= h)) continue;
        const m = c + around[a];
        if (!seen[m] || seen[m] >= mine) continue;
        const drop = (level[c] - level[m]) * far[a];
        if (drop <= 0) continue;
        const weight = drop * (0.45 + chance(31, c, a));
        if (weight > best) { best = weight; to[c] = m; }
      }
    }
    return { order, to, count };
  };
}

/** one size of the wearing: the ground on a grid of `step` map units, worn for `times` turns of length `dt`, going on from a coarser grid's ground when there is one */
function wear(land: Land, lines: Lines, step: number, times: number, dt: number, coarse: Relief | null): Relief {
  const grid = gridOf(step), { w, h } = grid, n = w * h, dry = dryIn(lines, grid), lake = fill(inWindow(lines.lakes, grid), w, h);
  const high = bytesIn(land, grid);
  for (let i = 0; i < n; i += 1) high[i] = dry[i] ? Math.max(high[i], 0.006) : -0.01;
  const soft = soften(high, w, h, 7 / step);
  const wide = noiseOf(grid, 55, 3, 26, 1), broad = noiseOf(grid, 80, 3, 5, 1), sharp = noiseOf(grid, 24, 4, 36, 1), bumps = noiseOf(grid, 30, 4, 8, 1), fine = noiseOf(grid, 11, 2, 43, 1);
  const before = coarse ? readGrid(coarse.z, coarse.nw, coarse.nh, coarse.gx, coarse.gy, coarse.step, coarse.step, grid) : null, finer = coarse ? noiseOf(grid, 4 * step, 2, 14, 1) : null;
  const z = new Float64Array(n), up = new Float32Array(n), steep = new Float32Array(n), creep = new Float32Array(n), out = new Uint8Array(n), held = new Uint8Array(n);
  for (let j = 0; j < h; j += 1) for (let x = 0; x < w; x += 1) {
    const i = j * w + x, m = rise(0.17, 0.66, soft[i] + 0.05 * wide[i]), low = 1 - m;
    up[i] = (0.012 + 0.84 * m * Math.sqrt(Math.sqrt(Math.sqrt(m)))) * (0.72 + 0.56 * (0.5 + 0.5 * broad[i]));
    steep[i] = (0.62 + 0.4 * (0.5 + 0.5 * sharp[i])) * (1 + 0.3 * fine[i]);
    creep[i] = 0.1 + 1.5 * low * low * low;
    // a hair of roughness, so water finds its way across flat ground
    if (dry[i]) z[i] = (before ? Math.max(before[i] + m * 2 * finer[i], 0.2) : 4 + 47 * m + 3 * bumps[i]) + 0.01 * chance(77, x, j);
    out[i] = dry[i] && !lake[i] ? 0 : 1;
    held[i] = out[i];
  }
  levelLakes(z, dry, lake, w, h);
  riverBeds(z, dry, lake, held, lines, grid, step);
  const route = router(w, h, out), area = new Float32Array(n), K = 0.05, cell = step * step;
  let order: Int32Array, to: Int32Array, count = 0;
  for (let turn = 0; turn < times; turn += 1) {
    if (turn % 3 === 0) ({ order, to, count } = route(z));
    area.fill(cell);
    for (let k = count - 1; k >= 0; k -= 1) { const c = order[k]; area[to[c]] += area[c]; }
    // lowest first: each point comes down toward the one its water goes to, the more the more water passes over it, and no slope stands steeper than it can
    for (let k = 0; k < count; k += 1) {
      const c = order[k];
      if (held[c]) continue;
      const r = to[c], d = c - r, L = d === 1 || d === -1 || d === w || d === -w ? step : step * ROOT2, f = (K * dt * Math.sqrt(area[c])) / L;
      let v = (z[c] + dt * up[c] + f * z[r]) / (1 + f);
      const most = z[r] + steep[c] * L;
      if (v > most) v = most + (v - most) * 0.25;
      z[c] = v;
    }
    // the slopes creep, most on low ground
    for (let j = 1; j < h - 1; j += 1) for (let i = j * w + 1, end = j * w + w - 1; i < end; i += 1) {
      if (held[i]) continue;
      const a = Math.min(0.2, (creep[i] * dt) / cell);
      z[i] += a * (z[i - 1] + z[i + 1] + z[i - w] + z[i + w] - 4 * z[i]);
    }
    // the far edge of the grid follows the ground just inside it
    for (let x = 0; x < w; x += 1) { if (!out[x]) z[x] = z[x + w]; const b = (h - 1) * w + x; if (!out[b]) z[b] = z[b - w]; }
    for (let j = 0; j < h; j += 1) { const a = j * w, b = a + w - 1; if (!out[a]) z[a] = z[a + 1]; if (!out[b]) z[b] = z[b - 1]; }
  }
  const worn = new Float32Array(n);
  for (let i = 0; i < n; i += 1) worn[i] = dry[i] ? z[i] : 0;
  return { lines, z: worn, nw: w, nh: h, gx: X0 + step / 2, gy: Y0 + step / 2, step };
}

/** nothing on a mountain is a straight line: the finest ground is pulled about a little by its own noise */
function crooked(r: Relief): Relief {
  const grid = gridOf(r.step), { nw: w, nh: h, step } = r, dx = noiseOf(grid, 22, 3, 56, 1), dy = noiseOf(grid, 22, 3, 62, 1), out = new Float32Array(w * h);
  for (let j = 0, i = 0; j < h; j += 1) for (let x = 0; x < w; x += 1, i += 1) out[i] = r.z[i] > 0 ? Math.max(0, sampleAt(r.z, w, h, x + (5 * dx[i]) / step, j + (5 * dy[i]) / step)) : 0;
  return { ...r, z: out };
}

/**
 * The worn ground set on the one scale of height. Broadly, each place stands as high as the land itself keeps it there; the ridges and valleys the rain cut are laid over that, at the size it cut them, so a plain
 * stays calm and a range keeps its spurs, and a river's bed stays under its banks.
 */
function toScale(r: Relief, land: Land): Relief {
  const grid = gridOf(r.step), { nw: w, nh: h, step } = r, n = w * h, own = readGrid(land.z, W, H, 0, 0, SHEET_W / (W - 1), SHEET_H / (H - 1), grid), dry = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { own[i] = unitsOf(own[i]); dry[i] = r.z[i] > 0 ? 1 : 0; }
  const near = soften(own, w, h, 6 / step), wide = soften(own, w, h, 24 / step), broad = soften(r.z, w, h, 20 / step), share = soften(dry, w, h, 20 / step), out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    if (!dry[i]) continue;
    // low ground is taken smoothly and its cuts gently, or a plain reads as crumpled cloth; at least a hair over the sea, so land stays land to whatever reads it
    const hilly = rise(8, 30, wide[i]), v = wide[i] + (near[i] - wide[i]) * hilly + (r.z[i] - broad[i] / share[i]) * (0.5 + 0.5 * hilly);
    // and nothing stands over the top of the scale: the last of a crest is eased under it
    out[i] = v > 70 ? 70 + (12 * (v - 70)) / (v - 58) : Math.max(0.01, v);
  }
  return { ...r, z: out };
}

/** the land's ground, worn: coarse valleys first, then finer ones in them, then set on the one scale. The same for every picture of this land */
export function reliefOf(land: Land): Relief {
  // a land she drew has none of the app's streams, unseen ones too: a valley cut along one would be the app adding its own (TUTOR-B's 'drawn'; MOBILE-B's switch)
  const lines = linesOf(land, { streams: (land.shape as string) !== 'drawn' });
  return toScale(crooked(wear(land, lines, 4, 24, 1.5, wear(land, lines, 10, 60, 2.5, null))), land);
}

// ---- the picture ----
/** a river as a smooth line in a window's points, from its source to its mouth; one that reaches the sea goes a little past the shore, so it meets it */
function riverIn(r: River, win: Win): GroundRiver {
  const P = r.points.map(([x, y]) => [x * SHEET_W, y * SHEET_H]), d = [0];
  for (let i = 1; i < P.length; i += 1) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1]; d.push(d[i - 1] + Math.sqrt(dx * dx + dy * dy)); }
  const all = d[d.length - 1], m = Math.max(12, Math.floor(all / 5)), even: number[][] = [];
  for (let k = 0, i = 0; k <= m; k += 1) {
    const s = (all * k) / m;
    while (i < P.length - 2 && d[i + 1] < s) i += 1;
    const t = clip((s - d[i]) / (d[i + 1] - d[i] || 1), 0, 1);
    even.push([P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]);
  }
  const soft = even.map((p, i) => {
    if (i === 0 || i === even.length - 1) return p;
    let x = 0, y = 0;
    for (let k = i - 3; k <= i + 3; k += 1) { const q = even[clip(k, 0, even.length - 1)]; x += q[0]; y += q[1]; }
    return [x / 7, y / 7];
  });
  if (r.end === 'sea') {
    const [ax, ay] = soft[Math.max(0, soft.length - 4)], [bx, by] = soft[soft.length - 1], len = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) || 1;
    soft.push([bx + ((bx - ax) / len) * 6, by + ((by - ay) / len) * 6]);
  }
  const at = new Float32Array(soft.length * 2);
  soft.forEach(([x, y], i) => { at[2 * i] = (x - win.x0) * win.k; at[2 * i + 1] = (y - win.y0) * win.k; });
  return { at, from: r.widths[0], to: r.widths[r.widths.length - 1], end: r.end };
}

/** the pieces of land smaller than `smallest` points */
function isles(dry: Field, w: number, h: number, smallest: number): Uint8Array | null {
  const seen = new Uint8Array(w * h), out = new Uint8Array(w * h), cells = new Int32Array(w * h);
  let any = false;
  for (let s = 0; s < w * h; s += 1) {
    if (seen[s] || !(dry[s] > 0.5)) continue;
    let head = 0, tail = 0;
    cells[tail++] = s; seen[s] = 1;
    while (head < tail) {
      const c = cells[head++], x = c % w, y = (c - x) / w;
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        if ((!dx && !dy) || x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
        const m = c + dy * w + dx;
        if (!seen[m] && dry[m] > 0.5) { seen[m] = 1; cells[tail++] = m; }
      }
    }
    if (tail < smallest) { any = true; for (let k = 0; k < tail; k += 1) out[cells[k]] = 1; }
  }
  return any ? out : null;
}

/** each lake in the picture flat, at the height its middle stands */
function flatLakes(height: Field, mere: Field, lake: Field, w: number, h: number): void {
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s += 1) {
    if (seen[s] || !(lake[s] > 0)) continue;
    const cells = [s];
    seen[s] = 1;
    let sum = 0, n = 0;
    for (let k = 0; k < cells.length; k += 1) {
      const c = cells[k], x = c % w;
      if (mere[c] < -2) { sum += height[c]; n += 1; }
      for (const m of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (m >= 0 && m < w * h && !seen[m] && lake[m] > 0) { seen[m] = 1; cells.push(m); }
    }
    const level = n ? sum / n : height[s];
    for (const c of cells) height[c] += (level - height[c]) * clip(lake[c] * 2, 0, 1);
  }
}

export function groundOf(land: Land, win: Win, opts: GroundOpts = {}): Ground {
  const relief = opts.relief ?? reliefOf(land), { lines } = relief, { w, h, k } = win, n = w * h, u = k / 1.012;
  // ---- the shore: the land's own, with fine bays and points on it that are always the same
  const rough = dryIn(lines, win), sea = offshore(rough, lines.coasts, win), bays = noiseOf(win, 21, 4, 301, 2);
  for (let i = 0; i < n; i += 1) sea[i] -= 2.9 * k * bays[i];
  soften(sea, w, h, 0.9 * u, sea);
  const hard = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) hard[i] = sea[i] < 0 ? 1 : 0;
  // an island or a pool too small to mean anything goes
  if (specks(hard, w, h, 1, 230 * k * k) + specks(hard, w, h, 0, 420 * k * k)) {
    const again = offshore(hard, [], win);
    for (let i = 0; i < n; i += 1) if (sea[i] < 0 !== (hard[i] === 1) || Math.abs(sea[i]) > 2.5) sea[i] = again[i];
  }
  const dry = new Float32Array(n);
  for (let i = 0; i < n; i += 1) dry[i] = clip(0.5 - sea[i], 0, 1);
  // ---- lakes
  const lake = new Float32Array(n), mere = new Float32Array(n).fill(1e6);
  if (lines.lakes.length) {
    const d = offshore(fill(inWindow(lines.lakes, win), w, h), lines.lakes, win), ripple = noiseOf(win, 17, 4, 307, 2);
    for (let i = 0; i < n; i += 1) { mere[i] = d[i] - 3.2 * k * ripple[i]; lake[i] = clip(0.5 - mere[i], 0, 1) * dry[i]; }
  }
  // ---- heights: plains are calmed, or they read as crumpled cloth; hills keep every spur
  const raw = readGrid(relief.z, relief.nw, relief.nh, relief.gx, relief.gy, relief.step, relief.step, win);
  for (let i = 0; i < n; i += 1) raw[i] = raw[i] > 0 ? raw[i] * dry[i] : 0;
  const wide = soften(raw, w, h, 6 * u), calm = soften(raw, w, h, 4.5 * u), height = soften(raw, w, h, 0.7 * u);
  for (let i = 0; i < n; i += 1) height[i] = calm[i] + (height[i] - calm[i]) * rise(4, 22, wide[i]);
  // a small island is a low hill
  const small = isles(dry, w, h, 40000 * k * k);
  if (small) {
    const deep = new Float32Array(n);
    for (let i = 0; i < n; i += 1) deep[i] = small[i] && sea[i] < 0 ? -sea[i] / u : 0;
    const hill = soften(deep, w, h, 5 * u), bumps = noiseOf(win, 26, 3, 331, 3);
    for (let i = 0; i < n; i += 1) if (small[i]) height[i] += 9 * (1 - fade(hill[i] / 20)) * (1 + 0.42 * bumps[i]) * rise(0, 5, -sea[i] / u);
  }
  for (let i = 0; i < n; i += 1) height[i] *= dry[i];
  if (lines.lakes.length) flatLakes(height, mere, lake, w, h);
  // ---- woods and marshes, if there are any
  const cover = (mask: Uint8Array | undefined, seed: number): Field | null => {
    if (!mask) return null;
    const f = readGrid(mask, W, H, 0, 0, SHEET_W / (W - 1), SHEET_H / (H - 1), win), edge = noiseOf(win, 30, 3, seed, 3), out = new Float32Array(n);
    for (let i = 0; i < n; i += 1) out[i] = rise(0.3, 0.7, f[i] / 255 + 0.25 * edge[i]) * dry[i] * (1 - lake[i]);
    return out;
  };
  return { win, u, relief, lines, sea, dry, lake, mere, height, rivers: (opts.rivers ?? lines.rivers).filter((r) => r.points.length >= 3).map((r) => riverIn(r, win)), woods: cover(opts.woods, 317), marsh: cover(opts.marsh, 319) };
}

// ---- the light ----
/** how a field of heights (in points) rises to the right and downward at each point */
export function slopes(z: Field, w: number, h: number): { gx: Field; gy: Field } {
  const gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const o = y * w, a = y > 0 ? o - w : o, b = y < h - 1 ? o + w : o;
    for (let x = 0; x < w; x += 1) {
      gx[o + x] = (z[o + (x < w - 1 ? x + 1 : x)] - z[o + (x > 0 ? x - 1 : x)]) * 0.5;
      gy[o + x] = (z[b + x] - z[a + x]) * 0.5;
    }
  }
  return { gx, gy };
}
/** how brightly a sun in the direction (sx, sy, sz), right, down and up, lights each point: sz on flat ground */
export function litBy(gx: Field, gy: Field, sx: number, sy: number, sz: number, into: Field = new Float32Array(gx.length)): Field {
  for (let i = 0; i < gx.length; i += 1) into[i] = (sz - gx[i] * sx - gy[i] * sy) / Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i] + 1);
  return into;
}
/** the recipe's suns, 40° up, at 315°, 285°, 345° (upper left) and 225° (lower left), north being up */
export const SUNS = { main: [-0.5416752204197017, -0.5416752204197017, 0.6427876096865394], west: [-0.7398942355431014, -0.1982668941627049, 0.6427876096865394], north: [-0.1982668941627049, -0.7398942355431014, 0.6427876096865394], low: [-0.5416752204197017, 0.5416752204197017, 0.6427876096865394] } as const;

export interface Light {
  /** -1 to 1, 0 on flat ground: the light from the upper left */ tone: Field;
  /** -1 to 1: the weak second light, from the lower left */ second: Field;
  /** 0 to 1: in a shadow thrown from the upper left */ cast: Field;
  /** -1 to 1: above 0 in a hollow, under 0 on a crest */ hollow: Field;
  /** 0.66 to 1: low ground takes the light more weakly */ far: Field;
}
/** `lift`: how much taller than they are the hills stand to the light (the recipe: 1.15 flat on paper, 1.5 standing up). `bevel`: a small step down to the sea, in u, so a coast catches the light */
export function lightOf(g: Ground, opts: { lift?: number; bevel?: number } = {}): Light {
  const { w, h, k } = g.win, n = w * h, u = g.u, lift = opts.lift ?? 1.15, bevel = opts.bevel ?? 0, zl = new Float32Array(n);
  for (let i = 0; i < n; i += 1) zl[i] = g.height[i] * k * lift + (bevel ? bevel * u * rise(2.6 * u, -2.2 * u, g.sea[i]) * g.dry[i] : 0);
  if (bevel) soften(zl, w, h, 0.8, zl);
  const { gx, gy } = slopes(zl, w, h), flat = SUNS.main[2], room = 1 - flat;
  const [m, west, north, low] = [SUNS.main, SUNS.west, SUNS.north, SUNS.low];
  const tone = new Float32Array(n), second = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const a = gx[i], b = gy[i], unit = 1 / Math.sqrt(a * a + b * b + 1);
    const lit = (0.56 * (m[2] - a * m[0] - b * m[1]) + 0.24 * (west[2] - a * west[0] - b * west[1]) + 0.2 * (north[2] - a * north[0] - b * north[1])) * unit;
    tone[i] = clip((lit - flat) / room, -1, 1);
    second[i] = clip(((low[2] - a * low[0] - b * low[1]) * unit - flat) / room, -1, 1);
  }
  // shadows: what stands up and to the left, no more than 8 u away, above a ray that climbs 0.8 a point toward the light
  const cast = new Float32Array(n), DROP = 0.8 * ROOT2, reach = Math.max(1, Math.round((8 * u) / ROOT2));
  for (let y = 0; y < h; y += 1) for (let x = 0, i = y * w; x < w; x += 1, i += 1) {
    const most = Math.min(reach, x, y);
    let top = 0;
    for (let s = 1, q = i - w - 1; s <= most; s += 1, q -= w + 1) { const over = zl[q] - s * DROP - zl[i]; if (over > top) top = over; }
    cast[i] = top < 1 ? top : 1;
  }
  soften(cast, w, h, 1.8 * u, cast);
  const near = soften(zl, w, h, 5 * u), far = soften(zl, w, h, 15 * u), hollow = new Float32Array(n), weight = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    hollow[i] = clip((0.55 * (near[i] - zl[i])) / (5 * u) + (0.55 * (far[i] - zl[i])) / (11 * u), -1, 1);
    weight[i] = 0.66 + 0.34 * rise(3, 46, g.height[i]);
  }
  return { tone, second, cast, hollow, far: weight };
}
/** the recipe's shade from the light's parts, 0 (lit) to 0.9 */
export function shadeOf(l: Light, relief = 0.86, cast = 0.34, hollow = 0.5, back = 0.3): Field {
  const out = new Float32Array(l.tone.length);
  for (let i = 0; i < out.length; i += 1) {
    let dark = clip(-l.tone[i] / 0.8, 0, 1);
    if (dark > 0) dark /= Math.sqrt(Math.sqrt(Math.sqrt(dark)));
    const s = 1 - (1 - relief * dark * (1 - back * l.second[i])) * (1 - cast * l.cast[i] * (1 - 0.4 * dark)) * (1 - hollow * clip(l.hollow[i], 0, 1));
    out[i] = clip(s * l.far[i], 0, 0.9);
  }
  return out;
}
