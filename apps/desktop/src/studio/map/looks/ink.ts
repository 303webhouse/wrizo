// INK AND WASH (MAPS; the Wrizors' look of Dec 23, map-looks-dec23.md, ported from their own script 8-looks/how-they-were-drawn/inkwash.py): pen, brush and three thin washes on rough paper. 2D is seen from straight
// above: ridges are brush lines, and the wash deepens with the height. 3D stands the ranges up as an illustrator would draw them, from the land's own heights, while the plan stays where it was, so a place is still
// where she put it. Pure, as ground.ts is: no screen, no clock, no dice but land.ts's, only plus, minus, times, divide and square root. It draws no names, roads or marks: those are hers and lie on top; `keep` gives
// the boxes her names take, and the drawing keeps clear of them.
import { chance } from '../../land/land';
import { clip, levels, noiseOf, rise, soften, specks, spread, type Field } from '../field';
import { slopes, type Ground } from '../ground';
import type { Choices, Keep } from './names';
import { brush, bytes, evenly, hazy, over, raised, rgb, seen, sheet, wash, wave, wobble, type Img } from './pen';

const TURN = 6.283185307179586;
const PAPER = rgb('#F5EFE1'), INK = rgb('#2B2320'), WARM = rgb('#E3C48C'), SHADE = rgb('#8D959E'), DEEP = rgb('#6F7986'), GREY = rgb('#7E8593'), COOL = rgb('#6E7A8A'), LOW = rgb('#D8CB93'), WATER = rgb('#8FB0B4'), RIM = rgb('#6F979F');
/** what grows: the paper a crown is painted on, the shade at its foot, its leaves and their shaded side */
const CROWN_PAPER = rgb('#F1EBDA'), FOOT = rgb('#7C8779'), LEAF = rgb('#97A47C'), SHADED = rgb('#6D7C63');
/** how much of a hill's height the raised view shows */
const TALL = 1.22;
/** the suns, 38° up: from the left and a little above (282°), two weaker ones beside it, and one for the broad shape (285°); right, down, up */
const SUN = { a: [-0.770791, -0.163837], b: [-0.645501, -0.451984], c: [-0.740488, 0.269515], broad: [-0.76116, -0.203952] } as const, UP = 0.615661;

/** the pieces of the mask, joined at sides or corners, that hold fewer than `least` points go */
function dropSmall(mask: Uint8Array, w: number, h: number, least: number): void {
  const seenAt = new Uint8Array(w * h), cells = new Int32Array(w * h);
  for (let s = 0; s < w * h; s += 1) {
    if (seenAt[s] || !mask[s]) continue;
    let head = 0, tail = 0;
    cells[tail++] = s; seenAt[s] = 1;
    while (head < tail) {
      const c = cells[head++], x = c % w, y = (c - x) / w;
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
        const m = c + dy * w + dx;
        if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h || seenAt[m] || !mask[m]) continue;
        seenAt[m] = 1; cells[tail++] = m;
      }
    }
    if (tail < least) for (let k = 0; k < tail; k += 1) mask[cells[k]] = 0;
  }
}

/** her names keep clear: in front of each, the ground stands no higher than the name's foot can bear */
function lower(z: Field, w: number, h: number, u: number, keep: Keep[]): void {
  for (const b of keep) {
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2 + 2 * u, hw = (b.x1 - b.x0) / 2 + 9 * u, hh = (b.y1 - b.y0) / 2 + 5 * u, reach = 200 * u;
    for (let y = Math.max(0, Math.floor(cy - hh - reach)), y2 = Math.min(h - 1, Math.ceil(cy + hh + reach)); y <= y2; y += 1) {
      const front = y > cy - 8 * u, ay = Math.max(0, Math.abs(y - cy) - hh);
      for (let x = Math.max(0, Math.floor(cx - hw - reach)), x2 = Math.min(w - 1, Math.ceil(cx + hw + reach)); x <= x2; x += 1) {
        const ax = Math.max(0, Math.abs(x - cx) - hw), lim = (front ? 0.74 : 1.25) * Math.sqrt(ax * ax + ay * ay) + u, i = y * w + x;
        if (z[i] > lim) z[i] = lim;
      }
    }
  }
}

/**
 * The crests of the ground, as lines from their junctions out to their tips: each point climbs to its highest neighbour, and where many climbs meet there is a crest. Each comes as [x0, y0, x1, y1, …] in points,
 * with `whole`: true for a main line (tapered at both ends), false for a spur (tapered at its tip)
 */
function crests(z: Field, w: number, h: number, step: number, is: (i: number) => boolean, least: number, spur: number, tree: number): { line: Float32Array; whole: boolean }[] {
  const gw = Math.floor((w - 1) / step) + 1, gh = Math.floor((h - 1) / step) + 1, n = gw * gh, at = (c: number) => Math.floor(c / gw) * step * w + (c % gw) * step;
  const zc = new Float32Array(n), par = new Int32Array(n).fill(-1), kids = new Int32Array(n), size = new Int32Array(n).fill(1);
  for (let c = 0; c < n; c += 1) zc[c] = z[at(c)];
  for (let j = 0; j < gh; j += 1) for (let i = 0; i < gw; i += 1) {
    const c = j * gw + i;
    let best = 0.012 * step, to = -1;
    for (let dj = -1; dj <= 1; dj += 1) for (let di = -1; di <= 1; di += 1) {
      if ((!di && !dj) || i + di < 0 || i + di >= gw || j + dj < 0 || j + dj >= gh) continue;
      const m = c + dj * gw + di, climb = (zc[m] - zc[c]) / (di && dj ? 1.4142135623730951 : 1);
      if (climb > best) { best = climb; to = m; }
    }
    par[c] = to;
    if (to >= 0) kids[to] += 1;
  }
  // in an order where every point comes before the one it climbs to
  const order = new Int32Array(n);
  let tail = 0;
  for (let c = 0; c < n; c += 1) if (!kids[c]) order[tail++] = c;
  for (let head = 0; head < tail; head += 1) { const c = order[head], p = par[c]; if (p >= 0) { size[p] += size[c]; if (--kids[p] === 0) order[tail++] = p; } }
  // `ridge`: the ground falls away on both sides of the climb there. Many climbs side by side down a flat slope are not crests, so a line of which too little is ridge is not drawn
  const on = new Uint8Array(n), ridge = new Uint8Array(n), side = step * 2;
  const level = (x: number, y: number) => z[clip(Math.round(y), 0, h - 1) * w + clip(Math.round(x), 0, w - 1)];
  for (let c = 0; c < n; c += 1) {
    if (size[c] < least || !is(at(c))) continue;
    on[c] = 1;
    const p = par[c];
    if (p < 0) { ridge[c] = 1; continue; }
    const x = (c % gw) * step, y = Math.floor(c / gw) * step, dx = (p % gw) - (c % gw), dy = Math.floor(p / gw) - Math.floor(c / gw), len = Math.sqrt(dx * dx + dy * dy);
    const ax = (-dy / len) * side, ay = (dx / len) * side, here = zc[c], one = level(x + ax, y + ay), two = level(x - ax, y - ay);
    ridge[c] = here >= one && here >= two && 2 * here - one - two > 0.03 * step ? 1 : 0;
  }
  // the crest graph: a tree of `on` points, a child being one that climbs to it
  const first = new Int32Array(n).fill(-1), next = new Int32Array(n).fill(-1), long = new Int32Array(n), all = new Int32Array(n);
  for (let head = 0; head < tail; head += 1) {
    const c = order[head], p = par[c];
    if (!on[c]) continue;
    all[c] += 1;
    if (p >= 0 && on[p]) { next[c] = first[p]; first[p] = c; if (long[c] + 1 > long[p]) long[p] = long[c] + 1; all[p] += all[c]; }
  }
  // the climb runs up to a peak, so a crest's trunk is at its summit (the child end is low, the parent end high): from each summit walk down the longest way, and every other way down is a spur
  const lines: { line: Float32Array; whole: boolean }[] = [], stack: [number, number][] = [];
  for (let c = 0; c < n; c += 1) if (on[c] && (par[c] < 0 || !on[par[c]]) && all[c] >= tree) stack.push([c, -1]);
  while (stack.length) {
    const [start, from] = stack.pop()!, pts: number[] = [], off: [number, number][] = [];
    if (from >= 0) pts.push((from % gw) * step + 0.5, Math.floor(from / gw) * step + 0.5);
    let ridged = 0, long0 = 0;
    for (let c = start; c >= 0;) {
      pts.push((c % gw) * step + 0.5, Math.floor(c / gw) * step + 0.5);
      ridged += ridge[c]; long0 += 1;
      let go = -1;
      for (let k = first[c]; k >= 0; k = next[k]) if (go < 0 || long[k] > long[go]) go = k;
      for (let k = first[c]; k >= 0; k = next[k]) if (k !== go && long[k] + 1 >= spur) off.push([k, c]);
      c = go;
    }
    if (ridged < long0 * (from < 0 ? 0.25 : 0.45)) continue;
    for (const s of off) stack.push(s);
    if (pts.length >= 6) lines.push({ line: Float32Array.from(pts), whole: from < 0 });
  }
  return lines;
}

/** twice round: each point the mean of itself and its neighbours, the two ends kept */
function calm(line: Float32Array): Float32Array {
  const m = line.length >> 1, out = line.slice();
  for (let pass = 0; pass < 2; pass += 1) {
    const from = out.slice();
    for (let i = 1; i < m - 1; i += 1) { out[2 * i] = (from[2 * i - 2] + 2 * from[2 * i] + from[2 * i + 2]) / 4; out[2 * i + 1] = (from[2 * i - 1] + 2 * from[2 * i + 1] + from[2 * i + 3]) / 4; }
  }
  return out;
}

/** one filled shape into a mask: a closed ring [x0, y0, …] in points, scanned over its own rows only, a point in when its middle is */
function blot(into: Uint8Array, w: number, h: number, p: ArrayLike<number>): void {
  const m = p.length >> 1, cuts: number[] = [];
  let top = p[1], foot = p[1];
  for (let i = 1; i < m; i += 1) { if (p[2 * i + 1] < top) top = p[2 * i + 1]; if (p[2 * i + 1] > foot) foot = p[2 * i + 1]; }
  for (let y = Math.max(0, Math.ceil(top - 0.5)), end = Math.min(h - 1, Math.floor(foot - 0.5)); y <= end; y += 1) {
    const c = y + 0.5;
    cuts.length = 0;
    for (let i = 0; i < m; i += 1) {
      const j = (i + 1) % m, ay = p[2 * i + 1], by = p[2 * j + 1];
      if ((ay <= c && by > c) || (by <= c && ay > c)) cuts.push(p[2 * i] + ((c - ay) * (p[2 * j] - p[2 * i])) / (by - ay));
    }
    cuts.sort((a, b) => a - b);
    for (let s = 0; s + 1 < cuts.length; s += 2) for (let x = Math.max(0, Math.ceil(cuts[s] - 0.5)), e = Math.min(w - 1, Math.floor(cuts[s + 1] - 0.5)); x <= e; x += 1) into[y * w + x] = 1;
  }
}

/** nothing grows in her names' boxes, nor just round them */
function bareOf(mask: Uint8Array, w: number, h: number, u: number, keep: Keep[]): void {
  for (const b of keep) for (let y = Math.max(0, Math.floor(b.y0 - 2 * u)), y2 = Math.min(h - 1, Math.ceil(b.y1 + 16 * u)); y <= y2; y += 1) for (let x = Math.max(0, Math.floor(b.x0 - 6 * u)), x2 = Math.min(w - 1, Math.ceil(b.x1 + 6 * u)); x <= x2; x += 1) mask[y * w + x] = 0;
}

/**
 * Woods and marshes (Fable, Dec 23, 9:22 pm), as the Wrizors' brush made them: a wood is crowns dabbed far ones first, paper where the light falls on them and washed darker low on the right, with one wandering line
 * round them all; a marsh is tufts of grass with the water lying level between them. They stand where the ground says, never on water or a stream, and keep clear of her names. `z`, `src`: the raised view's
 */
function growth(g: Ground, img: Img, ink: Field, tooth: Field, z: Field, src: Field | null, keep: Keep[]): void {
  if (!g.woods && !g.marsh) return;
  const { w, h } = g.win, n = w * h, u = g.u, stand = !!src;
  const px = (x: number, y: number) => clip(Math.floor(y), 0, h - 1) * w + clip(Math.floor(x), 0, w - 1);
  /** where a point of the plan stands on the sheet: itself seen from above; raised, lifted, or null where nearer ground hides it */
  const shown = (x: number, y: number): number | null => {
    if (!src) return y;
    const Y = y - TALL * z[px(x, y)];
    return Y >= 0 && Math.abs(src[px(x, Y)] + 0.5 - y) < 7 * u ? Y : null;
  };
  // the streams' beds, a little wider than they are drawn
  const beds = new Float32Array(n);
  for (const r of g.rivers) brush(beds, w, h, r.at, (5.8 + 0.75 * (r.to - 1)) * u, 1);
  const dry = (i: number) => g.sea[i] < -2 * u && g.lake[i] < 0.5 && beds[i] < 0.5;
  const nz = (size: number, seed: number, q: number) => noiseOf(g.win, size, 3, seed, q), a = new Float32Array(n);

  if (g.woods) {
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) mask[i] = g.woods[i] > 0.3 && g.sea[i] < -5 * u && dry(i) ? 1 : 0;
    bareOf(mask, w, h, u, keep);
    dropSmall(mask, w, h, 900 * u * u);
    const at = spread(mask, w, h, (stand ? 7 : 6.4) * u, 41), far = Array.from({ length: at.length >> 1 }, (_, i) => i).sort((p, q) => at[2 * p + 1] - at[2 * q + 1]);
    const under = new Uint8Array(n), shade = new Uint8Array(n), trees: [number, number, number, number, number][] = [];
    for (const t of far) {
      const x = at[2 * t], y = at[2 * t + 1], base = shown(x, y);
      if (base === null) continue;
      const i = Math.floor(x), j = Math.floor(y), R = (4.6 + 2.6 * chance(42, i, j)) * u, tall = stand ? R * (2 + 0.8 * chance(43, i, j)) : R * 1.8;
      const cy = stand ? base - tall * 0.62 : base, ry = stand ? tall * 0.5 : R, lobes = 3 + Math.floor(3 * chance(44, i, j)), p1 = chance(45, i, j), p2 = chance(46, i, j), ring: number[] = [], oval: number[] = [];
      for (let s = 0; s < 22; s += 1) {
        const round = s / 22, lob = 1 + 0.16 * wave(round * lobes + p1) + 0.09 * wave(round * 7 + p2);
        ring.push(x + wave(round + 0.25) * R * lob, cy + wave(round) * ry * lob);
      }
      blot(under, w, h, ring);
      for (let s = 0; s < 14; s += 1) oval.push(x + 1.5 * u + wave(s / 14 + 0.25) * R * 1.05, base + wave(s / 14) * R * 0.42);
      blot(shade, w, h, oval);
      trees.push([x, base, cy, R, ry]);
    }
    specks(under, w, h, 0, Math.round(1500 * u * u));   // no pinholes of paper inside a wood
    const U = new Float32Array(n), foot = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { U[i] = under[i]; foot[i] = shade[i]; }
    soften(U, w, h, 0.6 * u, U);
    const soft = hazy(foot, w, h, 1.6 * u);
    for (let i = 0; i < n; i += 1) a[i] = 0.34 * soft[i] * (1 - U[i]);
    wash(img, a, FOOT, tooth, { rim: 0 });
    over(img, U, CROWN_PAPER, 0.92);
    for (let i = 0; i < n; i += 1) ink[i] *= 1 - U[i];
    // the leaves, and their shade: what of a wood has no wood a step down and to the right
    const n26 = nz(26, 431, 3), n9 = nz(9, 432, 2), low = new Float32Array(n), dx = Math.max(1, Math.round(7 * u)), dy = Math.max(1, Math.round(8 * u));
    for (let y = 0; y < h; y += 1) { const o = y * w, down = Math.min(h - 1, y + dy) * w; for (let x = 0; x < w; x += 1) low[o + x] = clip(U[o + x] - U[down + Math.min(w - 1, x + dx)], 0, 1); }
    for (let i = 0; i < n; i += 1) a[i] = U[i] * (0.42 + 0.16 * n26[i]);
    wash(img, a, LEAF, tooth, { grain: 0.4, rim: 0.5, rr: 3 * u });
    const lows = hazy(low, w, h, 3 * u);
    for (let i = 0; i < n; i += 1) a[i] = U[i] > 0 ? 0.46 * U[i] * clip(lows[i] * 1.1 + 0.55 * rise(0.05, 0.55, n26[i] + 0.5 * n9[i]), 0, 1) : 0;
    wash(img, a, SHADED, tooth, { grain: 0.4, rim: 0.4, rr: 2 * u });
    // one line round them all, heavier away from the light
    const d = 4 * u, about = (x: number, y: number) => (U[px(x, y)] + U[px(x - u, y - u)] + U[px(x + u, y + u)]) / 3;
    for (const c of levels(U, w, h, 0.5)) {
      if (c.length / 2 < 24 * u) continue;
      const { p, t } = evenly(calm(c.map((v) => v + 0.5)), 1.6 * u), rad = new Float32Array(t.length);
      for (let i = 0; i < t.length; i += 1) {
        const x = p[2 * i], y = p[2 * i + 1], side = clip((about(x - d, y) - about(x + d, y)) * 0.8 + (about(x, y - d) - about(x, y + d)) * 0.5, -1, 1);
        rad[i] = Math.max(0.1, 0.44 + 0.3 * side + 0.22 * wobble(61, t[i] / (13 * u))) * u;
      }
      brush(ink, w, h, p, rad, 0.9);
    }
    // here and there a crown's own stroke inside; standing, a trunk and its shadow at the front edge
    const reach = 5 * u, inside = (x: number, y: number) => under[px(x - reach, y)] + under[px(x + reach, y)] + under[px(x, y - reach)] + under[px(x, y + reach)] === 4;
    for (const [x, base, cy, R, ry] of trees) {
      const i = Math.floor(x), j = Math.floor(cy), at0 = px(x, cy);
      if (chance(47, i, j) < (inside(x, cy) ? 0.2 + 0.3 * rise(0, 0.5, n26[at0]) : 0.22)) {
        const from = -0.7 + chance(48, i, j), sc = 0.8 + 0.7 * chance(49, i, j), span = 1.3 + 1.1 * chance(50, i, j), p3 = chance(51, i, j), thick = 0.24 + 0.2 * chance(52, i, j), line: number[] = [], rad: number[] = [];
        for (let s = 0; s <= 10; s += 1) {
          const turns = (from + (span * s) / 10) / TURN, wb = 1 + 0.1 * wave(3 * turns + p3), swell = Math.max(0, wave(s / 20));
          line.push(x + wave(turns + 0.25) * R * sc * wb, cy + wave(turns) * ry * sc * wb);
          rad.push((0.08 + thick * Math.sqrt(swell * Math.sqrt(swell))) * u);
        }
        brush(ink, w, h, line, rad, 0.78);
      }
      if (stand && U[px(x, base + 2.5 * u)] < 0.3) {
        brush(ink, w, h, [x + 0.2 * u, cy + ry * 0.9, x + (chance(53, i, j) - 0.5) * u, base + 1.2 * u], [0.46 * u, 0.3 * u], 0.9);
        const long = R * (0.7 + 0.5 * chance(54, i, j)), cast: number[] = [], thin: number[] = [];
        for (let s = 0; s <= 5; s += 1) { const q = s / 5; cast.push(x + R * 0.1 + long * q, base + 1.3 * u + 0.4 * u * q); thin.push(0.24 * u * (1 - q) + 0.02); }
        brush(ink, w, h, cast, thin, 0.7);
      }
    }
  }

  if (g.marsh) {
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) { mask[i] = g.marsh[i] > 0.45 && dry(i) ? 1 : 0; a[i] = g.sea[i] < -2 * u ? 0.3 * g.marsh[i] * (1 - g.lake[i]) : 0; }
    wash(img, src ? seen(a, src, w, h) : a, WATER, tooth, { rim: 0.3 });
    bareOf(mask, w, h, u, keep);
    const at = spread(mask, w, h, 11 * u, 43);
    for (let s = 0; s < at.length; s += 2) {
      const x = at[s], y = shown(x, at[s + 1]);
      if (y === null) continue;
      for (const [dx, tall] of [[-2.6, 4.6], [-0.8, 6.6], [1.2, 6], [3, 4.2]]) {
        const blade: number[] = [], rad: number[] = [];
        for (let k = 0; k <= 4; k += 1) { const q = k / 4; blade.push(x + dx * u * (0.4 + 0.8 * q), y - tall * u * q); rad.push(0.36 * u * (1 - q) + 0.06 * u); }
        brush(ink, w, h, blade, rad, 0.85);
      }
      const wide = (4 + 5 * chance(55, s, 1)) * u, level: number[] = [], rad: number[] = [];
      for (let k = 0; k <= 6; k += 1) { const q = k / 3 - 1; level.push(x + q * wide, y + 1.6 * u); rad.push(0.24 * u * Math.sqrt(Math.max(0, 1 - q * q)) + 0.01); }
      brush(ink, w, h, level, rad, 0.7);
    }
  }
}

export function inkwash(g: Ground, o: { view?: '3d'; keep?: Keep[] } = {}): Img {
  const { w, h, k } = g.win, n = w * h, u = g.u, stand = o.view === '3d', hh = g.height;
  const px = (x: number, y: number) => clip(Math.floor(y), 0, h - 1) * w + clip(Math.floor(x), 0, w - 1);
  const nz = (size: number, seed: number, q = 3, octaves = 3) => noiseOf(g.win, size, octaves, seed, q);
  // ---- the ground, in picture points
  const z = new Float32Array(n);
  for (let i = 0; i < n; i += 1) z[i] = hh[i] * k;
  if (stand && o.keep && o.keep.length) { lower(z, w, h, u, o.keep); soften(z, w, h, 1.6 * u, z); for (let i = 0; i < n; i += 1) z[i] *= g.dry[i]; }
  const src = stand ? raised(z, w, h, TALL) : null;
  const view = (a: Field): Field => (src ? seen(a, src, w, h) : a);
  // ---- the light: from the left and a little above, so the face a reader sees is half lit and the right of every hill is in shade
  const zs = soften(z, w, h, 2.4 * u), { gx, gy } = slopes(zs, w, h);
  const tone = new Float32Array(n), slope = new Float32Array(n), high = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const a = gx[i], b = gy[i], len = Math.sqrt(a * a + b * b + 1);
    const one = Math.max(0, UP - a * SUN.a[0] - b * SUN.a[1]) / len, two = Math.max(0, UP - a * SUN.b[0] - b * SUN.b[1]) / len, three = Math.max(0, UP - a * SUN.c[0] - b * SUN.c[1]) / len;
    tone[i] = (0.62 * one + 0.22 * two + 0.16 * three - UP) / (1 - UP);
    slope[i] = Math.sqrt(a * a + b * b);
    high[i] = rise(5, 22, hh[i]);
  }
  // ---- the paper and the washes
  const { img, tooth } = sheet(w, h, PAPER, u, 5), bare = { r: img.r.slice(), g: img.g.slice(), b: img.b.slice() };
  const T = view(tone), HI = view(high), hs = view(hh), land = view(g.dry), lake = view(g.lake), D = view(g.sea);
  const n30 = nz(30, 401, 4), n9 = nz(9, 402, 3, 2), warp = new Float32Array(n), a = new Float32Array(n);
  for (let i = 0; i < n; i += 1) warp[i] = 0.22 * n30[i] + 0.1 * n9[i];
  if (stand) {
    const zb = hazy(z, w, h, 9 * u), big = slopes(zb, w, h), broad = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { const p = big.gx[i], q = big.gy[i]; broad[i] = (Math.max(0, UP - p * SUN.broad[0] - q * SUN.broad[1]) / Math.sqrt(p * p + q * q + 1) - UP) / (1 - UP); }
    const B = view(broad);
    for (let i = 0; i < n; i += 1) a[i] = hs[i] > 4 ? 0.3 * HI[i] * rise(-0.1, 0.5, T[i] + warp[i]) * rise(4, 26, hs[i]) : 0;
    wash(img, a, WARM, tooth, { rim: 0.1 });
    for (let i = 0; i < n; i += 1) a[i] = hs[i] > 5 ? 0.43 * rise(0.02, 0.3, -B[i] * 0.8 - T[i] * 0.45 + warp[i]) * rise(5, 20, hs[i]) * (0.62 + 0.38 * rise(8, 44, hs[i])) : 0;
    wash(img, a, SHADE, tooth, { rr: 3.2 * u });
    for (let i = 0; i < n; i += 1) a[i] = hs[i] > 9 ? 0.46 * rise(0.3, 0.62, -T[i] * 0.9 - B[i] * 0.25 + warp[i] * 0.8) * rise(9, 26, hs[i]) * (0.55 + 0.45 * rise(10, 46, hs[i])) : 0;
    wash(img, a, DEEP, tooth, { rim: 0.42, rr: 2.4 * u });
  } else {
    // one wash in four steps, each drying darker at its own edge
    for (let i = 0; i < n; i += 1) {
      const t = hs[i] + 7 * warp[i];
      if (!(t > 5.4 && land[i] > 0)) { a[i] = 0; continue; }
      a[i] = (0.15 * rise(-1.6, 1.6, t - 7) + 0.17 * rise(-1.6, 1.6, t - 20) + 0.19 * rise(-1.6, 1.6, t - 36) + 0.2 * rise(-1.6, 1.6, t - 56)) * land[i];
    }
    wash(img, a, GREY, tooth, { rim: 0.55, rr: 2.2 * u });
    for (let i = 0; i < n; i += 1) a[i] = 0.2 * rise(0.1, 0.6, -T[i] + warp[i]) * HI[i];
    wash(img, a, COOL, tooth, { rr: 3.2 * u });
  }
  const n90 = nz(90, 403, 8);
  for (let i = 0; i < n; i += 1) a[i] = land[i] > 0 && hs[i] < 16 ? land[i] * (1 - rise(3, 16, hs[i])) * (1 - lake[i]) * (0.13 + 0.1 * n90[i]) : 0;
  wash(img, a, LOW, tooth, { rim: 0 });
  // the sea: from the shore out about 46 u, its edge ragged; past that the paper is bare
  const n60 = nz(60, 404, 8), n14 = nz(14, 405, 3, 2), sea = new Float32Array(n);
  for (let i = 0; i < n; i += 1) { const wet = 1 - land[i]; sea[i] = wet > 0 ? wet * clip(1 - D[i] / Math.max((46 + 26 * n60[i] + 8 * n14[i]) * u, 6), 0, 1) : 0; }
  for (let i = 0; i < n; i += 1) { const s = Math.sqrt(sea[i]); a[i] = 0.62 * s * Math.sqrt(s) * (1 - land[i]); }
  wash(img, a, WATER, tooth, { grain: 0.42, rim: 0.55, rr: 5 * u });
  for (let i = 0; i < n; i += 1) a[i] = 0.34 * rise(0.55, 0.95, sea[i]) * (1 - land[i]);
  wash(img, a, RIM, tooth, { grain: 0.4, rim: 0.2, rr: 3.2 * u });
  for (let i = 0; i < n; i += 1) a[i] = 0.58 * lake[i];
  wash(img, a, WATER, tooth, { rim: 0.6, rr: 4 * u });

  // ---- the pen
  const ink = new Float32Array(n);
  /** a line on the ground, drawn where it is seen: hidden stretches are dropped. `level`: a line at the sea's height (a shore), which does not rise, and is only hidden */
  const lay = (into: Field, p: ArrayLike<number>, radius: number | ArrayLike<number>, op: number, level = false): void => {
    if (!src) { brush(into, w, h, p, radius, op); return; }
    let run: number[] = [], rad: number[] = [];
    const flush = () => { if (run.length >= 4) brush(into, w, h, run, rad, op); run = []; rad = []; };
    for (let s = 0, m = p.length >> 1; s < m; s += 1) {
      const x = p[2 * s], y = p[2 * s + 1], Y = level ? y : y - TALL * z[px(x, y)];
      if (Y >= 0 && Math.abs(src[px(x, Y)] + 0.5 - y) < 7 * u) { run.push(x, Y); rad.push(typeof radius === 'number' ? radius : radius[s]); } else flush();
    }
    flush();
  };
  /** a hatching stroke that runs downhill from (x, y) for `len` points, thin at both ends. One whose middle lies on `along` only runs down a crest, and is not drawn */
  const hatch = (x: number, y: number, len: number, r0: number, r1: number, op: number, along?: Field): void => {
    const step = Math.max(1.2, 1.6 * u), pts: number[] = [];
    for (let s = 0; s <= len; s += step) {
      const i = px(x, y), m = slope[i];
      if (m < 0.015) break;
      pts.push(x, y);
      x -= (gx[i] / m) * step; y -= (gy[i] / m) * step;
      if (x < 0 || y < 0 || x >= w || y >= h) break;
    }
    const count = pts.length >> 1;
    if (count < 3 || (along && along[px(pts[2 * (count >> 1)], pts[2 * (count >> 1) + 1])] > 0.5)) return;
    lay(ink, pts, Array.from({ length: count }, (_, j) => r0 + (r1 - r0) * Math.max(0, wave((j / (count - 1)) * 0.5))), op);
  };

  if (stand) {
    // ---- the outlines of what stands up: where near ground ends against ground far behind it, the pen goes round
    const edge = new Uint8Array(n), jump = new Float32Array(n);
    for (let y = 1; y < h; y += 1) for (let x = 1; x < w; x += 1) {
      const i = y * w + x;
      if (!(hs[i] > 5)) continue;
      const down = src![i] > 0 ? src![i] - src![i - w] : 0, side = Math.abs(src![i] - src![i - 1]);
      jump[i] = rise(7 * u, 34 * u, Math.max(down, 0.8 * side)) * rise(5, 14, hs[i]);
      edge[i] = jump[i] > 0.06 ? 1 : 0;
    }
    dropSmall(edge, w, h, 11 * u);
    for (let i = 0; i < n; i += 1) a[i] = edge[i] ? jump[i] : 0;
    const sum = hazy(a, w, h, 2 * u);
    for (let i = 0; i < n; i += 1) a[i] = edge[i];
    const some = hazy(a, w, h, 2 * u), shade = hazy(T, w, h, 3 * u), n16 = nz(16, 411);
    for (let i = 0; i < n; i += 1) {
      if (!edge[i]) continue;
      const x = i % w, y = (i - x) / w, near = sum[i] / Math.max(some[i], 0.001);
      brush(ink, w, h, [x + 0.5, y + 0.5], Math.max(0.3, (0.34 + 0.92 * near * (0.42 + 0.75 * rise(-0.2, 0.7, -shade[i])) + 0.16 * n16[i]) * u), 1);
    }
    // ---- hatching down the faces that look away from the light
    const wide = hazy(z, w, h, 8 * u), n24 = nz(24, 421), wt = new Float32Array(n), mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) wt[i] = clip(rise(0.04, 0.62, -tone[i]) * rise(0.1, 0.42, slope[i]) * high[i], 0, 1);
    for (const [gap, least, l0, l1, r0, r1, seed, broken] of [[6.6, 0.13, 16, 64, 0.14, 0.5, 27, 0], [9.5, -0.1, 7, 30, 0.12, 0.38, 30, 1]]) {
      for (let i = 0; i < n; i += 1) mask[i] = wt[i] > 0.1 && (zs[i] - wide[i]) / (6 * u) > least && (!broken || n24[i] > -0.1) ? 1 : 0;
      const pts = spread(mask, w, h, gap * u, seed);
      for (let p = 0; p < pts.length; p += 2) {
        const r = chance(seed + 1, p, 1);
        hatch(pts[p], pts[p + 1], (l0 + (l1 - l0) * r * Math.sqrt(r) * clip(hh[px(pts[p], pts[p + 1])] / 50, 0.3, 1)) * u, r0 * u, r1 * u, 0.84);
      }
    }
  } else {
    // ---- the crests, drawn with a brush that swells on the high ground and comes to a point
    const z16 = soften(z, w, h, 1.6 * u), z7 = hazy(z, w, h, 7 * u), rid = new Float32Array(n);
    for (let i = 0; i < n; i += 1) rid[i] = rise(0.06, 0.36, (z16[i] - z7[i]) / (5 * u)) * high[i];
    const soft = hazy(rid, w, h, 3 * u), n15 = nz(15, 411), near = new Float32Array(n), core = new Float32Array(n), step = Math.max(2, Math.round(2 * u));
    const found = crests(z16, w, h, step, (i) => rid[i] > 0.12, 5, (15 * u) / step, (44 * u) / step);
    for (const { line, whole } of found) {
      const p = calm(line), m = p.length >> 1, far = new Float32Array(m);
      for (let i = 1; i < m; i += 1) { const dx = p[2 * i] - p[2 * i - 2], dy = p[2 * i + 1] - p[2 * i - 1]; far[i] = far[i - 1] + Math.sqrt(dx * dx + dy * dy); }
      const rad = new Float32Array(m);
      for (let i = 0; i < m; i += 1) {
        const at = px(p[2 * i], p[2 * i + 1]), tip = Math.min(far[m - 1] - far[i], whole ? far[i] : 1e9), ends = clip(tip / (30 * u), 0.16, 1);
        rad[i] = Math.max(0.25, (0.26 + (0.3 + 0.62 * rise(14, 58, hh[at])) * soft[at] + 0.16 * n15[at]) * u * (0.3 + 0.7 * ends));
      }
      brush(ink, w, h, p, rad, 1);
      brush(near, w, h, p, 2.2 * u, 1);
      brush(core, w, h, p, 1.3 * u, 1);
    }
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) mask[i] = near[i] > 0.5 && rise(-0.1, 0.55, -tone[i]) * rise(0.1, 0.42, slope[i]) * high[i] > 0.05 ? 1 : 0;
    const pts = spread(mask, w, h, 5 * u, 23);
    for (let p = 0; p < pts.length; p += 2) hatch(pts[p], pts[p + 1], (9 + 15 * chance(24, p, 1)) * u, 0.14 * u, 0.46 * u, 0.9, core);
  }

  // ---- the shore: one loaded brush, pressed on the side away from the light. Two thin lines follow it on the water, and let go here and there
  const coast = (field: Field, level: number): Float32Array[] => levels(field, w, h, level).map((c) => c.map((v) => v + 0.5));
  for (const c of coast(g.sea, 0)) {
    const { p, t } = evenly(c, 2.2 * u), m = t.length;
    if (t[m - 1] < 14 * u) continue;
    const rad = new Float32Array(m);
    for (let i = 0; i < m; i += 1) {
      const x = p[2 * i], y = p[2 * i + 1], east = clip((g.sea[px(x + 4 * u, y)] - g.sea[px(x - 4 * u, y)]) / (8 * u), 0, 1);
      rad[i] = Math.max(0.55, (0.62 + 0.5 * east + 0.3 * wobble(5, t[i] / (34 * u)) + 0.12 * wobble(6, t[i] / (7 * u))) * u);
    }
    lay(ink, p, rad, 0.95, true);
  }
  for (const [off, op, seed, gate] of [[7.5, 0.62, 31, -0.04], [15.5, 0.44, 32, 0.2]]) {
    for (const c of coast(g.sea, off * u)) {
      const { p, t } = evenly(c, 2.5 * u), m = t.length;
      if (t[m - 1] < 24 * u) continue;
      for (let i = 0; i < m;) {
        if (!(wobble(seed, t[i] / (58 * u) + off) > gate)) { i += 1; continue; }
        let e = i;
        while (e + 1 < m && wobble(seed, t[e + 1] / (58 * u) + off) > gate) e += 1;
        if (e - i > 5) {
          const rad = new Float32Array(e - i + 1);
          for (let q = 0; q < rad.length; q += 1) rad[q] = Math.max(0.16, 0.34 * u * Math.sqrt(Math.max(0, wave(clip(q / (rad.length - 1), 0.04, 0.96) * 0.5))));
          lay(ink, p.subarray(2 * i, 2 * e + 2), rad, op, true);
        }
        i = e + 1;
      }
    }
  }
  // lakes: their shore, and a few strokes of still water
  if (g.lines.lakes.length) {
    for (const c of coast(g.mere, 0)) {
      const { p, t } = evenly(c, 2.2 * u), m = t.length, rad = new Float32Array(m);
      for (let i = 0; i < m; i += 1) rad[i] = Math.max(0.5, (0.6 + 0.24 * wobble(8, t[i] / (30 * u))) * u);
      lay(ink, p, rad, 0.92, true);
    }
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) mask[i] = g.mere[i] < -9 * u && g.dry[i] > 0.5 ? 1 : 0;
    const pts = spread(mask, w, h, 30 * u, 45);
    for (let p = 0; p < pts.length; p += 2) {
      const lw = (9 + 11 * chance(46, p, 1)) * u, line: number[] = [], rad: number[] = [];
      for (let s = 0; s < 14; s += 1) { const q = s / 6.5 - 1; line.push(pts[p] + q * lw, pts[p + 1] + 0.8 * u * wave(q * 0.48)); rad.push(0.3 * u * Math.sqrt(Math.max(0, 1 - q * q)) + 0.02); }
      if (g.mere[px(line[0], line[1])] < -3 * u && g.mere[px(line[26], line[27])] < -3 * u) lay(ink, line, rad, 0.7);
    }
  }
  // ---- rivers: two banks and a little of the sea's wash between them
  const wet = new Float32Array(n), bank = new Float32Array(n);
  for (const r of g.rivers) {
    const m = r.at.length >> 1, w0 = 0.8 + 0.1 * (r.from - 1), w1 = 3.6 + 1.5 * (r.to - 1), outer = new Float32Array(m), inner = new Float32Array(m);
    for (let i = 0; i < m; i += 1) {
      const wide = (w0 + (w1 - w0) * (i / Math.max(1, m - 1))) * (1 + 0.16 * wobble(9, i / 9));
      outer[i] = Math.max(0.8, (wide / 2 + 0.62) * u); inner[i] = Math.max(0, (wide / 2 - 0.1) * u);
    }
    lay(bank, r.at, outer, 1);
    if (inner[m - 1] > 0.3) lay(wet, r.at, inner, 1);
  }
  for (let i = 0; i < n; i += 1) {
    if (!(bank[i] > 0 || wet[i] > 0)) { a[i] = 0; continue; }
    const shore = clip(2 * u - D[i], 0, 1), open = wet[i] * shore;
    ink[i] = Math.max(ink[i] * (1 - open), bank[i] * shore * (1 - open));
    a[i] = 0.6 * open;
  }
  wash(img, a, WATER, tooth, { rim: 0 });
  growth(g, img, ink, tooth, z, src, o.keep ?? []);
  // ---- her names stay clear
  if (o.keep && o.keep.length) {
    const clear = new Float32Array(n);
    for (const b of o.keep) for (let y = Math.max(0, Math.floor(b.y0 - u)), y2 = Math.min(h - 1, Math.ceil(b.y1 + u)); y <= y2; y += 1) for (let x = Math.max(0, Math.floor(b.x0 - 3 * u)), x2 = Math.min(w - 1, Math.ceil(b.x1 + 3 * u)); x <= x2; x += 1) clear[y * w + x] = 1;
    soften(clear, w, h, 1.6 * u, clear);
    for (let i = 0; i < n; i += 1) ink[i] *= 1 - 0.96 * clip(clear[i] * 1.25, 0, 1);
  }
  // ---- pen and brush on the paper: the ink takes the tooth a little
  for (let i = 0; i < n; i += 1) a[i] = clip(ink[i] * (1 + 0.1 * tooth[i]), 0, 1);
  over(img, a, INK, 0.93);
  // ---- the sheet's edge: bare paper round it, and two hand-ruled lines
  const e = Math.max(14, Math.round(30 * u));
  for (let y = 0; y < h; y += 1) {
    const inside = y >= e && y < h - e;
    for (let x = 0; x < w; x += 1) {
      if (inside && x >= e && x < w - e) continue;
      const i = y * w + x;
      img.r[i] = bare.r[i]; img.g[i] = bare.g[i]; img.b[i] = bare.b[i];
    }
  }
  const rule = new Float32Array(n);
  for (const [d, width, floor] of [[e, 1.5, 0.6], [e - 9 * u, 0.55, 0.4]]) {
    for (const [ax, ay, bx, by] of [[d, d, w - d, d], [w - d, d, w - d, h - d], [w - d, h - d, d, h - d], [d, h - d, d, d]]) {
      const line = new Float32Array(320), rad = new Float32Array(160), flat = ay === by;
      for (let s = 0; s < 160; s += 1) {
        const t = s / 159, sway = wobble(51, t * 9 + d + ax) * 0.5 * u;
        line[2 * s] = ax + (bx - ax) * t + (flat ? 0 : sway); line[2 * s + 1] = ay + (by - ay) * t + (flat ? sway : 0);
        rad[s] = Math.max(floor, (width / 2 + 0.12 * wobble(52, t * 14)) * u);
      }
      brush(rule, w, h, line, rad, 0.92);
    }
  }
  over(img, rule, INK, 0.92);
  return img;
}

/** the look, as the worker asks for it: her land's ground and what she chose, in; the picture's bytes out */
export const inkPicture = (g: Ground, c: Choices): Uint8ClampedArray => bytes(inkwash(g, c));
