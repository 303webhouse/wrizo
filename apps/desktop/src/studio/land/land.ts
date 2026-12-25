// NEW LAND: THE ARITHMETIC (TUTOR-B; Fable's brief of Dec 22, 7:20 pm, new-land-brief-dec22.md). Pure: no screen, no saving, no AI, no network, nothing of the app's, and nothing loads it until a tray asks. The method is the public
// one Martin O'Leary describes ("Generating fantasy maps") and Red Blob Games' mapgen4 notes: a height for each point, a sea level, rain that runs downhill. Written fresh; no code copied.
//
// HOW A LAND IS HELD: its heights, not its seed, so a map she keeps in January looks the same after the roller changes. A grid of 96 by 60, row by row from the top left, one byte each; a byte under SEA is water. As text
// (hold/read) it is under 8 KB: {v: 1, shape, side, w, h, sea, z: base64}. The coast, rivers, lakes, ridges and peaks are never kept: lines.ts works them out from the heights every time.
// THE SAME SEED, THE SAME LAND, ON EVERY DEVICE: only plus, minus, times, divide and square root decide a height, and the dice are whole-number arithmetic.
// PLACES ON A LAND are 0..1 across and 0..1 down. A circle's radius r is a share of the sheet's WIDTH (the sheet is 1.6 wide for 1 high), so a circle is round on the sheet.

export const W = 96, H = 60, SEA = 100;
const WIDE = 1.6;
export const SHAPES = ['coast', 'island', 'islands', 'inlandSea', 'headland'] as const;
export type Shape = (typeof SHAPES)[number];
const SIDES = ['west', 'east', 'north', 'south'] as const;
/** coast: the side the sea is on. headland: the side the mainland is on. The other shapes keep one for the dice's sake only. */
export type Side = (typeof SIDES)[number];
/** `drawn`: a land she drew herself from open sea; the app adds no woods or marsh of its own to it (terrain-build-brief-dec23.md, part E). It is never rolled, so it is not one of SHAPES */
/** `scene`: a star chart or a town as it is held (studio/map/worlds/, MAPS). It is kept and handed back as it is, and drawn there; the land under it is open sea */
export interface Land { shape: Shape | 'drawn'; side: Side; z: Uint8Array; scene?: string }
export interface Circle { x: number; y: number; r: number }

// ---- dice and noise ----
const stir = (a: number): number => { let v = Math.imul(a ^ (a >>> 16), 0x85ebca6b); v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35); return (v ^ (v >>> 16)) >>> 0; };
/** a number in [0, 1) for a seed and a place, always the same one */
export const chance = (seed: number, x: number, y: number): number => stir((stir((seed ^ Math.imul(x, 0x27d4eb2d)) >>> 0) ^ Math.imul(y, 0x165667b1)) >>> 0) / 4294967296;
const dice = (seed: number) => { let n = 0; return (lo = 0, hi = 1): number => lo + (hi - lo) * chance(seed >>> 0, (n += 1), 0x5eed); };
const smooth = (t: number): number => t * t * (3 - 2 * t);
const unit = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const noise = (s: number, x: number, y: number): number => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  const a = chance(s, xi, yi), b = chance(s, xi + 1, yi), c = chance(s, xi, yi + 1), d = chance(s, xi + 1, yi + 1);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
};
const fbm = (s: number, x: number, y: number, octaves: number): number => {
  let sum = 0, amp = 1, all = 0;
  for (let o = 0; o < octaves; o += 1) { sum += amp * noise(s + o * 1013, x, y); all += amp; amp *= 0.5; x *= 2; y *= 2; }
  return sum / all;
};
const long = (dx: number, dy: number): number => Math.sqrt(dx * dx + dy * dy);
/** the same noise as fbm, for a sweep across the sheet: each size keeps the corners of the square it last stood in, since the next point is usually in it too */
const field = (s: number, octaves: number): ((x: number, y: number) => number) => {
  const atX = new Int32Array(octaves).fill(-99999), atY = new Int32Array(octaves).fill(-99999), k = new Float64Array(octaves * 4);
  return (x, y) => {
    let sum = 0, amp = 1, all = 0;
    for (let o = 0; o < octaves; o += 1) {
      const xi = Math.floor(x), yi = Math.floor(y), n = o * 4;
      if (xi !== atX[o] || yi !== atY[o]) { const t = s + o * 1013; atX[o] = xi; atY[o] = yi; k[n] = chance(t, xi, yi); k[n + 1] = chance(t, xi + 1, yi); k[n + 2] = chance(t, xi, yi + 1); k[n + 3] = chance(t, xi + 1, yi + 1); }
      const fx = smooth(x - xi), fy = smooth(y - yi);
      sum += amp * ((k[n] + (k[n + 1] - k[n]) * fx) * (1 - fy) + (k[n + 2] + (k[n + 3] - k[n + 2]) * fx) * fy);
      all += amp; amp *= 0.5; x *= 2; y *= 2;
    }
    return sum / all;
  };
};

// ---- the five shapes: how much each point of the sheet wants to be land (above 0: it does) ----
/** how far across the sheet from a side (0 at it, 1 at the far side), and how far along that side */
const from = (side: Side, u: number, v: number): [number, number] => (side === 'west' ? [u / WIDE, v] : side === 'east' ? [1 - u / WIDE, v] : side === 'north' ? [v, u / WIDE] : [1 - v, u / WIDE]);
/** and back: the point of the sheet that far across and along */
const at = (side: Side, d: number, s: number): [number, number] => (side === 'west' ? [d * WIDE, s] : side === 'east' ? [(1 - d) * WIDE, s] : side === 'north' ? [s * WIDE, d] : [s * WIDE, 1 - d]);
/** a leaning oval: under 1 inside it */
const oval = (u: number, v: number, cx: number, cy: number, a: number, b: number, lean: number): number => long((u - cx + lean * (v - cy)) / a, (v - cy) / b);
const toSegment = (u: number, v: number, a: [number, number], b: [number, number]): [number, number] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], t = unit(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy));
  return [long(u - a[0] - t * dx, v - a[1] - t * dy), t];
};
/** how near the sheet's edge: 1 on it, 0 from a tenth of the height in */
const rim = (u: number, v: number): number => { const k = unit(1 - Math.min(u, WIDE - u, v, 1 - v) / 0.11); return k * k; };

/** rough: how much the fine noise may cut into the shape. warp: how far the sheet is pulled about before the shape is read */
interface Plan { share: [number, number]; rough: number; warp: number; mask: (u: number, v: number) => number; edge: (u: number, v: number) => number }

function planOf(shape: Shape, side: Side, seed: number, plain = false): Plan {
  const roll = dice(seed ^ 0x1a2b3c);
  if (shape === 'coast') {
    // the shore runs at a slant, with one deep bay bitten out of it and one point pushed out
    const line = roll(0.4, 0.54), tilt = roll(-0.34, 0.34), bay = roll(0.18, 0.82), point = bay < 0.5 ? bay + roll(0.28, 0.45) : bay - roll(0.28, 0.45);
    const bayAt = at(side, line + tilt * (bay - 0.5) + 0.04, bay), bayR = roll(0.13, 0.23), tip = at(side, line + tilt * (point - 0.5) - 0.06, point), tipR = roll(0.09, 0.17);
    return {
      share: [0.46, 0.62], rough: 1.1, warp: 0.52,
      mask: (u, v) => {
        const [d, s] = from(side, u, v);
        const shore = Math.min(0.75, (d - line - tilt * (s - 0.5)) * 2.3 + (fbm(seed + 71, s * 2.7, 0.5, 3) - 0.5) * 1.5);
        return Math.min(Math.max(shore, (1 - long(u - tip[0], v - tip[1]) / tipR) * 1.1), (long(u - bayAt[0], v - bayAt[1]) / bayR - 1) * 1.3 + 0.1);
      },
      edge: (u, v) => { const [d] = from(side, u, v); return -1.8 * unit(1 - d / 0.14) + 0.12 * unit(1 - (1 - d) / 0.14); },
    };
  }
  if (shape === 'island') {
    const cx = 0.8 + roll(-0.1, 0.1), cy = 0.5 + roll(-0.05, 0.05), a = roll(0.34, 0.52), b = roll(0.21, 0.33), lean = roll(-0.9, 0.9);
    // two arms reaching out and one bite taken from the side: no two islands the same oval
    const arm = (turn: number): [[number, number], [number, number], number] => {
      const x = turn * a * roll(0.85, 1.25), y = roll(-0.3, 0.3);
      return [[cx + turn * a * 0.3, cy], [cx + x, cy + y], roll(0.09, 0.16)];
    };
    const arms = [arm(-1), arm(1)];
    const bx = cx + roll(-0.7, 0.7) * a, by = cy + (roll() < 0.5 ? -1 : 1) * b * roll(0.85, 1.15), br = roll(0.1, 0.2);
    return {
      share: [0.27, 0.4], rough: 1.05, warp: 0.56,
      mask: (u, v) => {
        let m = (1 - oval(u, v, cx, cy, a, b, lean)) * 1.4;
        for (const [p, q, w] of arms) m = Math.max(m, (1 - toSegment(u, v, p, q)[0] / w) * 0.9);
        return Math.min(m, (long(u - bx, v - by) / br - 1) * 1.2 + 0.1);
      },
      edge: (u, v) => -2 * rim(u, v),
    };
  }
  if (shape === 'islands') {
    // one roll in three is a drowned ridge (Fable, Dec 23): a broken arc, large in the middle and small at its ends
    if (roll() < 0.22 && !plain) {
      const ax = roll(0.16, 0.26), ay = roll(0.2, 0.8), cx = roll(1.34, 1.44), cy = roll(0.2, 0.8), bx = roll(0.6, 1), by = ay < 0.5 ? roll(0.62, 1.05) : roll(-0.05, 0.38), count = 5 + Math.floor(roll(0, 2));
      const beads = Array.from({ length: count }, (_, k): [[number, number], [number, number], number] => {
        const t = (k + 0.5) / count + roll(-0.045, 0.045), q = 1 - t, big = (1 - 0.55 * Math.abs(2 * t - 1)) * roll(0.7, 1.25);
        const x = q * q * ax + 2 * q * t * bx + t * t * cx, y = q * q * ay + 2 * q * t * by + t * t * cy;
        const tx = q * (bx - ax) + t * (cx - bx), ty = q * (by - ay) + t * (cy - by), n = long(tx, ty) || 1, reach = roll(0.04, 0.085) * big;
        return [[x - (tx / n) * reach, y - (ty / n) * reach], [x + (tx / n) * reach, y + (ty / n) * reach], 0.085 * big];
      });
      return {
        share: [0, 0], rough: 0.65, warp: 0.46,
        mask: (u, v) => {
          let best = -1.2, next = -1.2;
          for (const [p, q, w] of beads) { const m = (1 - toSegment(u, v, p, q)[0] / w) * 0.95; if (m > best) { next = best; best = m; } else if (m > next) next = m; }
          return best - 2 * Math.max(0, next + 0.5);
        },
        edge: (u, v) => -2 * rim(u, v),
      };
    }
    const want = 4 + Math.floor(roll(0, 4)), made: [number, number, number, number, number][] = [];
    for (let tries = 0; made.length < want && tries < 300; tries += 1) {
      const r = made.length === 0 ? roll(0.18, 0.23) : roll(0.08, 0.17);
      const x = roll(0.18 + r * 0.5, WIDE - 0.18 - r * 0.5), y = roll(0.14 + r * 0.4, 0.86 - r * 0.4), lean = roll(-1.3, 1.3);
      if (made.every(([ox, oy, or]) => long(x - ox, y - oy) > (r + or) * 1.26)) made.push([x, y, r, lean, roll(0.5, 1.05)]);
    }
    // and a few rocks and islets lying off them
    const islets = Array.from({ length: 3 + Math.floor(roll(0, 4)) }, (): [number, number, number] => {
      const [x, y, r] = made[Math.floor(roll(0, made.length))], dx = roll(-1, 1), dy = roll(-1, 1), reach = (r * roll(1.35, 1.75)) / (long(dx, dy) || 1);
      return [Math.max(0.15, Math.min(WIDE - 0.15, x + dx * reach)), Math.max(0.15, Math.min(0.85, y + dy * reach * 0.8)), roll(0.04, 0.065)];
    });
    return {
      share: [0.2, 0.29], rough: 0.95, warp: 0.46,
      // where two islands would grow into each other, the ground is cut down: a strait stays between them
      mask: (u, v) => {
        let best = -1.2, next = -1.2;
        for (const [x, y, r, lean, thin] of made) { const m = (1 - oval(u, v, x, y, r * (1.6 - 0.55 * thin), r * thin, lean)) * 0.95; if (m > best) { next = best; best = m; } else if (m > next) next = m; }
        let m = best - 1.8 * Math.max(0, next + 0.55);
        for (const [x, y, r] of islets) m = Math.max(m, (1 - long(u - x, v - y) / r) * 0.9);
        return m;
      },
      edge: (u, v) => -2 * rim(u, v),
    };
  }
  if (shape === 'inlandSea') {
    // a body of water with two or three arms running off it into the land, and now and then an island standing in it
    const cx = 0.8 + roll(-0.12, 0.12), cy = 0.5 + roll(-0.05, 0.05), a = roll(0.3, 0.46), b = roll(0.19, 0.28), lean = roll(-0.9, 0.9);
    const arms = Array.from({ length: roll() < 0.5 ? 2 : 3 }, (_, k): [[number, number], [number, number], number] => {
      const way = k === 0 ? -1 : k === 1 ? 1 : roll() < 0.5 ? -0.3 : 0.3;
      const x = cx + way * roll(0.42, 0.66), y = k === 2 ? cy + (way < 0 ? -1 : 1) * roll(0.28, 0.36) : cy + roll(-0.3, 0.3);
      return [[cx, cy], [x, y], roll(0.07, 0.13)];
    });
    const isle = roll() < 0.45 ? [cx + roll(-0.18, 0.18), cy + roll(-0.08, 0.08), roll(0.07, 0.12)] : null;
    return {
      share: [0.66, 0.76], rough: 1.05, warp: 0.58,
      mask: (u, v) => {
        let m = (oval(u, v, cx, cy, a, b, lean) - 1) * 1.4;
        for (const [p, q, w] of arms) { const [d, t] = toSegment(u, v, p, q); m = Math.min(m, (d / (w * (1.25 - 0.65 * t)) - 1) * 0.9); }
        if (isle) m = Math.max(m, (1 - long(u - isle[0], v - isle[1]) / isle[2]) * 1.3);
        return Math.min(0.75, m);
      },
      edge: (u, v) => 0.55 * rim(u, v),
    };
  }
  const s0 = roll(0.36, 0.64), s1 = s0 + roll(-0.2, 0.2), sm = (s0 + s1) / 2 + roll(-0.13, 0.13);
  const p0 = at(side, 0.14, s0), pm = at(side, 0.45, sm), p1 = at(side, roll(0.66, 0.74), s1);
  return {
    share: [0.37, 0.5], rough: 1.05, warp: 0.46,
    mask: (u, v) => {
      const [d, s] = from(side, u, v);
      const [d1, t1] = toSegment(u, v, p0, pm), [d2, t2] = toSegment(u, v, pm, p1);
      return Math.max(Math.min(0.75, (0.24 - d) * 3.2 + (fbm(seed + 71, s * 3.1, 0.5, 3) - 0.5) * 1.1), (1 - d1 / (0.17 - 0.07 * t1)) * 0.9, (1 - d2 / (0.1 + 0.02 * t2)) * 0.9, (1 - long(u - p1[0], v - p1[1]) / 0.16) * 1.1);
    },
    edge: (u, v) => { const [d, s] = from(side, u, v); return 0.35 * unit(1 - d / 0.1) - 1.8 * unit(1 - (1 - d) / 0.14) - 1.4 * unit(1 - Math.min(s, 1 - s) / 0.12) * unit((d - 0.3) / 0.1); },
  };
}

// ---- heights ----
/** the sea level is set where the shape's share of land comes out; water below it, land above, each spread over its own bytes */
/**
 * Calm ground (Fable, Dec 23, 1:51 pm): a map needs places where nothing happens. How high the dry land stands, 0 at the shore to 1 at its top, is drawn down on the low ground, so that about half of it lies under the
 * second contour a map draws (plains, valley floors, flat coasts); above that it climbs to the same top, as steeply as before or more, so a range has somewhere to stand. It only moves heights: never what is land and
 * what is water, and never which of two is the higher. `middle` is the land's own middle height, before.
 */
const HALF = 27 / 150;
const calm = (middle: number): ((t: number) => number) => {
  if (middle <= HALF) return (t) => t;
  // two straight climbs that meet at the middle height, the corner between them rounded
  const flat = HALF / middle, climb = (1 - HALF) / (1 - middle), high = middle + 0.3 * Math.min(middle, 1 - middle), from = middle - (high - middle);
  return (t) => {
    if (t <= from) return flat * t;
    if (t >= high) return HALF + climb * (t - middle);
    const u = (t - from) / (high - from);
    return (1 - u) * (1 - u) * flat * from + 2 * u * (1 - u) * HALF + u * u * (HALF + climb * (high - middle));
  };
};

function toBytes(raw: Float64Array, share: number): Uint8Array {
  const sorted = Float64Array.from(raw).sort();
  const level = sorted[Math.floor((1 - share) * (raw.length - 1))], low = sorted[0], high = sorted[raw.length - 1];
  const z = new Uint8Array(raw.length);
  // the dry heights are the top `share` of the sorted ones: the middle one of those says how the ground is calmed
  const up = (sorted[Math.min(raw.length - 1, Math.floor((1 - share / 2) * (raw.length - 1)))] - level) / (high - level || 1), lie = calm(up);
  for (let i = 0; i < raw.length; i += 1) z[i] = raw[i] > level ? SEA + Math.round(lie((raw[i] - level) / (high - level || 1)) * (250 - SEA)) : Math.round(((raw[i] - low) / (level - low || 1)) * (SEA - 2));
  return z;
}
/** specks go: an island of a few cells sinks, a puddle of a few fills. Land first. A speck with a held cell in it is left as it is. Neither change makes any step between neighbours larger. */
function clean(z: Uint8Array, held?: Uint8Array): void {
  for (const [dry, smallest, eight, to] of [[true, 12, true, SEA - 3], [false, 10, false, SEA + 1]] as const) {
    const seen = new Uint8Array(z.length);
    for (let start = 0; start < z.length; start += 1) {
      if (seen[start] || (z[start] >= SEA) !== dry) continue;
      const cells = [start]; seen[start] = 1;
      for (let k = 0; k < cells.length; k += 1) {
        const x = cells[k] % W, y = (cells[k] - x) / W;
        for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
          if ((!dx && !dy) || (!eight && dx && dy) || x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H) continue;
          const n = (y + dy) * W + x + dx;
          if (!seen[n] && (z[n] >= SEA) === dry) { seen[n] = 1; cells.push(n); }
        }
      }
      if (cells.length < smallest && !(held && cells.some((c) => held[c]))) for (const c of cells) z[c] = to;
    }
  }
}

/** the land bodies (or water bodies), largest first, as lists of cells */
function bodies(z: Uint8Array, dry: boolean): number[][] {
  const seen = new Uint8Array(z.length), out: number[][] = [], nb: number[] = [];
  for (let start = 0; start < z.length; start += 1) {
    if (seen[start] || (z[start] >= SEA) !== dry) continue;
    const cells = [start]; seen[start] = 1;
    for (let k = 0; k < cells.length; k += 1) for (let j = 0, n = around(cells[k], nb); j < n; j += 1) {
      const c = nb[j];
      if (!seen[c] && (z[c] >= SEA) === dry && (dry || c % W === cells[k] % W || c - (c % W) === cells[k] - (cells[k] % W))) { seen[c] = 1; cells.push(c); }
    }
    out.push(cells);
  }
  return out.sort((a, b) => b.length - a.length);
}
/** is it the shape it is called? Now and then the noise makes one island of an archipelago, or opens an inland sea to the frame */
function holds(shape: Shape, side: Side, z: Uint8Array): boolean {
  const main = bodies(z, true), dry = main.reduce((sum, c) => sum + c.length, 0);
  // an island, or several, stands clear of the frame
  if ((shape === 'island' || shape === 'islands') && z.some((h, i) => h >= SEA && (i % W === 0 || i % W === W - 1 || i < W || i >= W * H - W))) return false;
  if (shape === 'island') return main[0].length >= 0.72 * dry;
  if (shape === 'islands') return main.filter((c) => c.length >= 21).length >= 3 && main[0].length <= 0.68 * dry;
  if (shape === 'inlandSea') { const inner = bodies(z, false).find((c) => c.every((i) => i % W > 0 && i % W < W - 1 && i >= W && i < W * H - W)); return !!inner && inner.length >= 0.72 * (W * H - dry); }
  if (shape === 'headland') {
    let far = 0, band = 0, inBand = 0;
    for (let i = 0; i < z.length; i += 1) { const d = from(side, ((i % W) / (W - 1)) * WIDE, Math.floor(i / W) / (H - 1))[0]; if (d >= 0.5 && d <= 0.6) { band += 1; if (z[i] >= SEA) inBand += 1; } }
    for (const i of main[0]) far = Math.max(far, from(side, ((i % W) / (W - 1)) * WIDE, Math.floor(i / W) / (H - 1))[0]);
    return far >= 0.62 && inBand <= 0.46 * band;
  }
  return true;
}

/** no threads (Fable, Dec 23): land or water a single cell wide, a spit, a slit or a cornerwise chain, is cut or closed. A cell stays only if it is one of a square of four of its own kind. Held cells are left. */
function unthread(z: Uint8Array, held?: Uint8Array): void {
  const dryAt = (x: number, y: number): boolean => z[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))] >= SEA;
  for (let pass = 0, moved = true; moved && pass < 6; pass += 1) {
    moved = false;
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const k = y * W + x, dry = z[k] >= SEA;
      if (held && held[k]) continue;
      const squared = [-1, 1].some((sx) => [-1, 1].some((sy) => dryAt(x + sx, y) === dry && dryAt(x, y + sy) === dry && dryAt(x + sx, y + sy) === dry));
      if (!squared) { z[k] = dry ? SEA - 3 : SEA + 1; moved = true; }
    }
    // two shores touching at a corner are a neck with no width: the water cell there is filled
    for (let y = 0; y < H - 1; y += 1) for (let x = 0; x < W - 1; x += 1) {
      const k = y * W + x, a = z[k] >= SEA, b = z[k + 1] >= SEA, c = z[k + W] >= SEA, d = z[k + W + 1] >= SEA;
      if (a !== d || b !== c || a === b) continue;
      const wet = a ? [k + 1, k + W] : [k, k + W + 1], free = wet.find((n) => !held || !held[n]);
      if (free !== undefined) { z[free] = SEA + 1; moved = true; }
    }
  }
}
/** the sheet's edge slopes down and out, so water that comes near it leaves and does not run beside it */
function spill(z: Uint8Array): void {
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const d = Math.min(x, W - 1 - x, y, H - 1 - y), k = y * W + x;
    if (d < 5 && z[k] >= SEA) z[k] = SEA + 1 + Math.round(Math.max(0, z[k] - SEA - 1) * [0.45, 0.62, 0.76, 0.87, 0.95][d]);
  }
}

/** a new land of a shape. The same seed (and side) gives the same land. */
export function roll(shape: Shape, seed: number, side?: Side): Land {
  const first = dice(seed ^ 0x777);
  const way = side ?? SIDES[Math.floor(first(0, 4))];
  // a roll that is not its shape is thrown again from a seed made of hers, so it still comes out the same everywhere
  let land = cast(shape, seed, way);
  for (let again = 1; again < 10 && !holds(shape, way, land.z); again += 1) land = cast(shape, (seed + again * 7919) | 0, way, again >= 4);
  return land;
}
/** the value that would stand at `k` were these sorted; the list is left part-sorted */
function nth(v: Float64Array, k: number): number {
  let low = 0, high = v.length - 1;
  while (low < high) {
    const pivot = v[(low + high) >> 1];
    let i = low, j = high;
    while (i <= j) { while (v[i] < pivot) i += 1; while (v[j] > pivot) j -= 1; if (i <= j) { const t = v[i]; v[i] = v[j]; v[j] = t; i += 1; j -= 1; } }
    if (k <= j) high = j; else if (k >= i) low = i; else break;
  }
  return v[k];
}
/**
 * Mountains (Fable, Dec 23, 3:37 pm): two or three long ranges to a land, their hills gathered to them, high enough for a river to come out of. Each starts at ground well inland, away from the others, runs the way the
 * land runs longest there, bending as it goes, and stops short of the sea. Only dry ground is raised, so what is land and what is water stays as it was drawn.
 */
function ranges(raw: Float64Array, share: number, seed: number): void {
  const N = W * H, level = nth(Float64Array.from(raw), Math.floor((1 - share) * (N - 1)));
  // how far each point lies from water, in heights: two sweeps, straight steps and cornerwise ones
  const far = new Float64Array(N);
  for (let c = 0; c < N; c += 1) far[c] = raw[c] > level ? 999 : 0;
  const near = (c: number, x: number, y: number, dx: number, dy: number) => { if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) far[c] = Math.min(far[c], far[c + dy * W + dx] + (dx && dy ? 1.414 : 1)); };
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const c = y * W + x; near(c, x, y, -1, 0); near(c, x, y, 0, -1); near(c, x, y, -1, -1); near(c, x, y, 1, -1); }
  for (let y = H - 1; y >= 0; y -= 1) for (let x = W - 1; x >= 0; x -= 1) { const c = y * W + x; near(c, x, y, 1, 0); near(c, x, y, 0, 1); near(c, x, y, 1, 1); near(c, x, y, -1, 1); }
  const roll = dice(seed ^ 0x5a17), want = roll() < 0.5 ? 2 : 3;
  // how good a heart each height would make (below zero: none), then the best in turn, each well away from those before
  const deep = new Float64Array(N).fill(-1), lie = field(seed + 7, 1);
  for (let c = 0; c < N; c += 1) { const x = c % W, y = (c - x) / W; if (far[c] >= 3 && x > 6 && x < W - 7 && y > 5 && y < H - 6) deep[c] = Math.min(far[c], 12) + lie(x / 9, y / 9) * 14; }
  const hearts: [number, number][] = [];
  while (hearts.length < want) {
    let best = -1;
    for (let c = 0; c < N; c += 1) if (deep[c] >= 0 && (best < 0 || deep[c] > deep[best])) best = c;
    if (best < 0) break;
    const x = best % W, y = (best - x) / W;
    hearts.push([x, y]);
    // everything near it is crossed out at once, so the land is walked once a range (Fable's, Dec 23)
    for (let c = 0; c < N; c += 1) if (deep[c] >= 0) { const u = c % W, v = (c - u) / W; if (long(u - x, v - y) <= 26) deep[c] = -1; }
  }
  // a range may run right to the shore, and stands there as a cliff
  const dry = (x: number, y: number) => x >= 0 && y >= 0 && x <= W - 1 && y <= H - 1 && far[Math.round(y) * W + Math.round(x)] >= 1;
  const WAYS: [number, number][] = [[1, 0], [0.92, 0.38], [0.71, 0.71], [0.38, 0.92], [0, 1], [-0.38, 0.92], [-0.71, 0.71], [-0.92, 0.38]];
  const spines = hearts.map(([hx, hy], k) => {
    let best: [number, number] = WAYS[0], most = -1;
    for (const [dx, dy] of WAYS) { let a = 0, b = 0; while (a < 12 && dry(hx + dx * 2 * (a + 1), hy + dy * 2 * (a + 1))) a += 1; while (b < 12 && dry(hx - dx * 2 * (b + 1), hy - dy * 2 * (b + 1))) b += 1; const score = a + b + roll(0, 5); if (score > most) { most = score; best = [dx, dy]; } }
    const reach = Math.round(roll(8, 12));
    const walk = (sign: number): [number, number][] => {
      const out: [number, number][] = [];
      let x = hx, y = hy, dx = best[0] * sign, dy = best[1] * sign;
      for (let i = 0; i < reach; i += 1) {
        const turn = (noise(seed + 31 + k, x / 7, y / 7) - 0.5) * 0.9 * sign, ex = dx - dy * turn, ey = dy + dx * turn, d = long(ex, ey);
        dx = ex / d; dy = ey / d;
        if (!dry(x + dx * 2, y + dy * 2)) break;
        x += dx * 2; y += dy * 2; out.push([x, y]);
      }
      return out;
    };
    // as broad as there is room for: a range on a small island is a narrow, steep one
    return { wide: Math.max(4.2, Math.min(8.3, far[hy * W + hx] * 0.85)), line: [...walk(-1).reverse(), [hx, hy] as [number, number], ...walk(1)] };
  });
  const spur = field(seed + 53, 2), peaks = field(seed + 67, 2), folds = field(seed + 79, 2);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const c = y * W + x;
    if (raw[c] <= level) continue;
    // the foot of a range is ragged: its spurs and side valleys
    const ragged = 1 + (spur(x / 5, y / 5) - 0.5) * 1.5;
    let height = 0;
    for (const { wide, line } of spines) for (let i = 0; i + 1 < line.length; i += 1) {
      // most stretches are too far off to raise this point at all: said before any root is taken
      const [ax, ay] = line[i], reach = wide / ragged + 2;
      if (x - ax > reach || ax - x > reach || y - ay > reach || ay - y > reach) continue;
      const vx = line[i + 1][0] - ax, vy = line[i + 1][1] - ay, t = unit(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)), p = 1 - (long(x - ax - t * vx, y - ay - t * vy) * ragged) / wide;
      if (p <= 0) continue;
      // lower toward the two ends
      const along = i + t, ends = Math.min(1, 0.65 + Math.min(along, line.length - 1 - along) / 4);
      height = Math.max(height, p * p * (3 - 2 * p) * ends);
    }
    if (height <= 0) continue;
    const crease = 1 - Math.abs(2 * folds(x / 6, y / 6) - 1);
    raw[c] += height * (0.9 + 2.3 * peaks(x / 7, y / 7)) + height * crease * crease * 1.2;
  }
}

function cast(shape: Shape, seed: number, way: Side, plain = false): Land {
  const first = dice(seed ^ 0x999);
  const plan = planOf(shape, way, seed, plain);
  const raw = new Float64Array(W * H);
  let drawn = 0;
  const pullX = field(seed + 11, 4), pullY = field(seed + 23, 4), broken = field(seed + 37, 4), shore = field(seed + 91, 2);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const u = (i / (W - 1)) * WIDE, v = j / (H - 1);
    // the sheet is pulled about before the shape is read from it, so a coast has bays and points rather than a compass's curve
    const uu = u + (pullX(u * 2.6, v * 2.6) - 0.5) * plan.warp, vv = v + (pullY(u * 2.6, v * 2.6) - 0.5) * plan.warp;
    const wants = plan.mask(uu, vv);
    // the shape, broken up by noise at two sizes: the finer one only crinkles the shore
    if (wants > 0) drawn += 1;
    raw[j * W + i] = wants + (broken(u * 5.2, v * 5.2) - 0.5) * plan.rough + (shore(u * 13, v * 13) - 0.5) * 0.3 + plan.edge(u, v);
  }
  const [lo, hi] = plan.share;
  // a shape with no share of its own (a drowned ridge) keeps the size it was drawn at, so the water between its islands stays
  const share = hi ? first(lo, hi) : Math.max(0.1, drawn / raw.length);
  ranges(raw, share, seed);
  const z = toBytes(raw, share);
  unthread(z);
  clean(z);
  spill(z);
  return { shape, side: way, z };
}

// ---- a locked stretch ----
const around = (i: number, out: number[]): number => {
  const x = i % W, y = (i - x) / W; let n = 0;
  for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) if ((dx || dy) && x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H) out[n++] = (y + dy) * W + x + dx;
  return n;
};
/** the largest step between two neighbouring heights */
export function steepest(z: ArrayLike<number>, among?: (a: number, b: number) => boolean): number {
  const nb: number[] = []; let most = 0;
  for (let i = 0; i < W * H; i += 1) for (let k = 0, n = around(i, nb); k < n; k += 1) if (!among || among(i, nb[k])) { const step = Math.abs(z[i] - z[nb[k]]); if (step > most) most = step; }
  return most;
}
/** two passes, forward and back: each cell takes the most (or least) its neighbours allow, a step at a time */
function spread(v: Float64Array, fixed: Uint8Array, step: number, sign: 1 | -1): void {
  const nb: number[] = [];
  for (const back of [false, true, false, true]) for (let k = 0; k < W * H; k += 1) {
    const i = back ? W * H - 1 - k : k;
    if (fixed[i]) continue;
    for (let j = 0, n = around(i, nb); j < n; j += 1) { const reach = v[nb[j]] + sign * step; if (sign * reach < sign * v[i]) v[i] = reach; }
  }
}

/**
 * Everything outside the locked circles is new; nothing inside them moves. Near them the new land is mixed into the old over an uneven band about an eighth of the sheet wide, and no step anywhere there is larger than the
 * steeper of the two lands' own, so the two meet with no cliff; the coast is read from the heights, so it cannot break.
 */
export function rollAgain(land: Land, locked: readonly Circle[], seed: number): Land {
  const fresh = roll(land.shape === 'drawn' ? 'coast' : land.shape, seed, land.side);
  if (!locked.length) return fresh;
  const cell = 1 / (W - 1), fixed = new Uint8Array(W * H), target = new Float64Array(W * H);
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const k = j * W + i;
    let away = 1e9;
    // two cells are held past the circle, so a coast drawn just inside it has nothing new to lean on
    for (const c of locked) away = Math.min(away, long(i * cell - c.x, (j / (H - 1) - c.y) / WIDE) - c.r - 3 * cell);
    if (away <= 0) { fixed[k] = 1; target[k] = land.z[k]; continue; }
    const t = smooth(unit(((away / cell) * (0.55 + 0.9 * noise(seed + 97, i / 6, j / 6))) / 11));
    target[k] = Math.round(land.z[k] * (1 - t) + fresh.z[k] * t);
  }
  const step = Math.max(steepest(land.z), steepest(fresh.z));
  // the mixed land, shaved until no step in it is larger than that; then held between the highest and lowest the locked heights allow at each distance
  const mixed = Float64Array.from(target); spread(mixed, fixed, step, 1);
  const top = new Float64Array(W * H).fill(1e9), bottom = new Float64Array(W * H).fill(-1e9);
  for (let k = 0; k < W * H; k += 1) if (fixed[k]) { top[k] = land.z[k]; bottom[k] = land.z[k]; }
  spread(top, fixed, step, 1); spread(bottom, fixed, step, -1);
  const z = new Uint8Array(W * H);
  for (let k = 0; k < W * H; k += 1) z[k] = fixed[k] ? land.z[k] : Math.max(bottom[k], Math.min(top[k], mixed[k]));
  unthread(z, fixed);
  clean(z, fixed);
  return { shape: land.shape, side: land.side, z };
}

// ---- her three tools: each changes only what is inside its circle, and gives back a new land ----
function touch(land: Land, x: number, y: number, r: number, change: (h: number, near: number, d: number) => number): Land {
  const z = land.z.slice();
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const d = long(i / (W - 1) - x, (j / (H - 1) - y) / WIDE) / r;
    if (d >= 1) continue;
    const near = (1 - d * d) * (1 - d * d), k = j * W + i;
    z[k] = Math.max(0, Math.min(255, Math.round(change(z[k], near, d))));
  }
  return { shape: land.shape, side: land.side, z };
}
/** ground comes up, out of the sea too */
export const raise = (land: Land, x: number, y: number, r: number): Land => touch(land, x, y, r, (h, near) => h + near * (Math.max(h + 45, SEA + 40) - h));
export const lower = (land: Land, x: number, y: number, r: number): Land => touch(land, x, y, r, (h, near) => h - near * 45);
/** water stands over the inner part of the circle; the outer part slopes down to it */
export const flood = (land: Land, x: number, y: number, r: number): Land => touch(land, x, y, r, (h, _near, d) => Math.min(h, SEA - 24 + (h - (SEA - 24)) * smooth(unit((d - 0.6) / 0.4))));

/** the height at a place, 0 at the sea's level: up to 1 on the highest ground, down to -1 on the deepest floor */
export function heightAt(land: Land, x: number, y: number): number {
  const px = unit(x) * (W - 1), py = unit(y) * (H - 1), i = Math.min(W - 2, Math.floor(px)), j = Math.min(H - 2, Math.floor(py)), fx = px - i, fy = py - j;
  const z = land.z, k = j * W + i;
  const h = (z[k] * (1 - fx) + z[k + 1] * fx) * (1 - fy) + (z[k + W] * (1 - fx) + z[k + W + 1] * fx) * fy;
  return h >= SEA ? (h - SEA) / (255 - SEA) : (h - SEA) / SEA;
}

// ---- as text ----
export function hold(land: Land): string {
  if (land.scene) return land.scene;
  let bytes = '';
  for (let i = 0; i < land.z.length; i += 1) bytes += String.fromCharCode(land.z[i]);
  return JSON.stringify({ v: 1, shape: land.shape, side: land.side, w: W, h: H, sea: SEA, z: btoa(bytes) });
}
export function read(text: string): Land | null {
  try {
    const o = JSON.parse(text) as { v?: number; shape?: Shape; side?: Side; w?: number; h?: number; sea?: number; z?: string };
    // a star chart or a town is kept with its kind at the head (MAPS): it is handed on whole, and what draws it reads it
    const kind = (o as { kind?: unknown }).kind;
    if (o.v === 1 && (kind === 'stars' || kind === 'town')) return { shape: 'drawn', side: 'west', z: new Uint8Array(W * H).fill(SEA - 1), scene: text };
    if (o.v !== 1 || o.w !== W || o.h !== H || o.sea !== SEA || !(o.shape === ('drawn' as string) || SHAPES.includes(o.shape as Shape)) || !SIDES.includes(o.side as Side) || typeof o.z !== 'string') return null;
    const bytes = atob(o.z);
    if (bytes.length !== W * H) return null;
    const z = new Uint8Array(W * H);
    for (let i = 0; i < z.length; i += 1) z[i] = bytes.charCodeAt(i);
    return { shape: o.shape as Land['shape'], side: o.side as Side, z };
  } catch { return null; }
}
