// MAP LOOKS: THE TOOLS (MAPS; Fable's part of Dec 23, map-looks-dec23.md). Pure numbers: no screen, no canvas, no saving, no clock, nothing of the app's, no dice but land.ts's. A "field" is one number for each point of
// a picture, row by row from its top left. Only plus, minus, times, divide and square root decide anything, so the same land gives the same picture on every device.
import { chance } from '../land/land';

export type Field = Float32Array;
/** a picture's window on a land: `w` by `h` points, `k` points to a map unit, its top left corner at (x0, y0) in map units (the sheet is 1600 by 1000 of them) */
export interface Win { w: number; h: number; k: number; x0: number; y0: number }

export const clip = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
/** 0 at a, 1 at b, smoothly between; with a above b it falls instead */
export const rise = (a: number, b: number, x: number): number => { const t = clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** e to the minus x, in plain arithmetic: good to a few parts in a hundred, and the same everywhere */
export const fade = (x: number): number => {
  if (x <= 0) return 1;
  if (x >= 30) return 0;
  let v = 1 + x / 256;
  for (let i = 0; i < 8; i += 1) v *= v;
  return 1 / v;
};

/** a soft blur, as a Gaussian of `sigma` points: three passes of a box, its two end points taken in part. The picture's edge runs on. */
export function soften(src: Field, w: number, h: number, sigma: number, into: Field = new Float32Array(w * h)): Field {
  into.set(src);
  if (!(sigma > 0.05)) return into;
  const v = (sigma * sigma) / 3, r = Math.floor((Math.sqrt(1 + 12 * v) - 1) / 2), a = ((2 * r + 1) * (3 * v - r * (r + 1))) / (6 * ((r + 1) * (r + 1) - v));
  const each = 1 / (2 * r + 1 + 2 * a), row = new Float32Array(w + 2 * r + 2), kept = new Float32Array(w * h), col = new Float64Array(w), lastY = h - 1, over = 2 * r + 2;
  for (let pass = 0; pass < 3; pass += 1) {
    for (let y = 0; y < h; y += 1) {
      // the row with its two ends run on by the box's reach, so that no point asks where the edge is
      const o = y * w;
      row.fill(into[o], 0, r + 1);
      row.set(into.subarray(o, o + w), r + 1);
      row.fill(into[o + w - 1], r + 1 + w);
      let sum = 0;
      for (let i = 1; i < over; i += 1) sum += row[i];
      for (let x = 0; x < w; x += 1) {
        const q = row[x + over];
        into[o + x] = (sum + a * (row[x] + q)) * each;
        sum += q - row[x + 1];
      }
    }
    kept.set(into);
    col.fill(0);
    for (let i = -r; i <= r; i += 1) { const o = (i < 0 ? 0 : i > lastY ? lastY : i) * w; for (let x = 0; x < w; x += 1) col[x] += kept[o + x]; }
    for (let y = 0; y < h; y += 1) {
      const lo = Math.max(0, y - r - 1) * w, hi = Math.min(lastY, y + r + 1) * w, out = Math.max(0, y - r) * w, o = y * w;
      for (let x = 0; x < w; x += 1) {
        const q = kept[hi + x];
        into[o + x] = (col[x] + a * (kept[lo + x] + q)) * each;
        col[x] += q - kept[out + x];
      }
    }
  }
  return into;
}

/** how far each point is from the nearest point where the mask is on (0 there), exactly: down each column, then along each row (Felzenszwalb and Huttenlocher) */
export function apart(on: Uint8Array, w: number, h: number): Field {
  const FAR = 1e9, g = new Float32Array(w * h);
  for (let x = 0; x < w; x += 1) {
    let d = FAR;
    for (let y = 0; y < h; y += 1) { const i = y * w + x; d = on[i] ? 0 : d + 1; g[i] = d; }
    d = FAR;
    for (let y = h - 1; y >= 0; y -= 1) { const i = y * w + x; d = on[i] ? 0 : d + 1; if (d < g[i]) g[i] = d; }
  }
  const f = new Float64Array(w), v = new Int32Array(w), from = new Float64Array(w + 1), out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const o = y * w;
    let k = -1;
    for (let q = 0; q < w; q += 1) {
      const c = g[o + q];
      if (c >= FAR) continue;
      f[q] = c * c;
      if (k < 0) { k = 0; v[0] = q; from[0] = -FAR; from[1] = FAR; continue; }
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (k > 0 && s <= from[k]) { k -= 1; s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      if (s <= from[k]) { v[k] = q; from[k + 1] = FAR; continue; }
      k += 1; v[k] = q; from[k] = s; from[k + 1] = FAR;
    }
    if (k < 0) { out.fill(FAR, o, o + w); continue; }
    for (let q = 0, n = 0; q < w; q += 1) {
      while (from[n + 1] < q) n += 1;
      const d = q - v[n];
      out[o + q] = Math.sqrt(d * d + f[v[n]]);
    }
  }
  return out;
}

/** the closed rings filled, a hole wherever one lies inside another: a point is in when its centre is. A ring is [x0, y0, x1, y1, …] in points */
export function fill(rings: ArrayLike<number>[], w: number, h: number): Uint8Array {
  const cuts: number[][] = Array.from({ length: h }, () => []);
  for (const r of rings) for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length, ax = r[i], ay = r[i + 1], bx = r[j], by = r[j + 1];
    if (ay === by) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(ay, by) - 0.5)), end = Math.min(h - 1, Math.floor(Math.max(ay, by) - 0.5)); y <= end; y += 1) {
      const c = y + 0.5;
      if ((ay <= c && by > c) || (by <= c && ay > c)) cuts[y].push(ax + ((c - ay) * (bx - ax)) / (by - ay));
    }
  }
  const out = new Uint8Array(w * h);
  cuts.forEach((xs, y) => {
    xs.sort((a, b) => a - b);
    for (let n = 0; n + 1 < xs.length; n += 2) for (let x = Math.max(0, Math.ceil(xs[n] - 0.5)), end = Math.min(w - 1, Math.floor(xs[n + 1] - 0.5)); x <= end; x += 1) out[y * w + x] = 1;
  });
  return out;
}

/** patches of `value` (0 or 1) smaller than `smallest` points turn into the other; a patch that reaches the picture's edge is left, since it may run on. Gives how many points turned */
export function specks(mask: Uint8Array, w: number, h: number, value: number, smallest: number): number {
  const seen = new Uint8Array(w * h), cells = new Int32Array(w * h);
  let turned = 0;
  for (let s = 0; s < w * h; s += 1) {
    if (seen[s] || mask[s] !== value) continue;
    let head = 0, tail = 0, edge = false;
    cells[tail++] = s; seen[s] = 1;
    while (head < tail) {
      const c = cells[head++], x = c % w, y = (c - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      if (x > 0 && !seen[c - 1] && mask[c - 1] === value) { seen[c - 1] = 1; cells[tail++] = c - 1; }
      if (x < w - 1 && !seen[c + 1] && mask[c + 1] === value) { seen[c + 1] = 1; cells[tail++] = c + 1; }
      if (y > 0 && !seen[c - w] && mask[c - w] === value) { seen[c - w] = 1; cells[tail++] = c - w; }
      if (y < h - 1 && !seen[c + w] && mask[c + w] === value) { seen[c + w] = 1; cells[tail++] = c + w; }
    }
    if (tail < smallest && !edge) { for (let k = 0; k < tail; k += 1) mask[cells[k]] = 1 - value; turned += tail; }
  }
  return turned;
}

/**
 * The land's own noise, -1 to 1: it is tied to the map, so it stays put as she zooms. `size` is the largest wave in map units; each octave halves it and counts half as much. Worked out every `q` points and filled in
 * between, so keep `q` under the smallest wave.
 */
export function noiseOf(win: Win, size: number, octaves: number, seed: number, q = 3): Field {
  const { w, h, k, x0, y0 } = win, cw = Math.ceil((w - 1) / q) + 2, ch = Math.ceil((h - 1) / q) + 2, sum = new Float64Array(cw * ch), coarse = new Float32Array(cw * ch);
  let all = 0;
  // each octave is land.ts's own `noise`, its dice thrown once for each point of its lattice and not four times for each point asked
  for (let o = 0, amp = 1, f = 1; o < octaves; o += 1, amp *= 0.5, f *= 2) {
    all += amp;
    const across = lattice(cw, (i) => ((x0 + (i * q + 0.5) / k) / size) * f), down = lattice(ch, (j) => ((y0 + (j * q + 0.5) / k) / size) * f);
    const nx = across.last - across.first + 1, die = new Float64Array(nx * (down.last - down.first + 1)), s = seed + o * 17;
    for (let b = down.first; b <= down.last; b += 1) for (let a = across.first; a <= across.last; a += 1) die[(b - down.first) * nx + (a - across.first)] = chance(s, a, b);
    for (let j = 0; j < ch; j += 1) {
      const row = down.at[j] * nx, fy = down.part[j], o2 = j * cw;
      for (let i = 0; i < cw; i += 1) {
        const p = row + across.at[i], fx = across.part[i], a = die[p], b = die[p + 1], c = die[p + nx], d = die[p + nx + 1];
        sum[o2 + i] += amp * (2 * ((a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy) - 1);
      }
    }
  }
  for (let i = 0; i < sum.length; i += 1) coarse[i] = sum[i] / all;
  if (q === 1) return cw === w && ch === h ? coarse : crop(coarse, cw, w, h);
  const out = new Float32Array(w * h), col = new Int32Array(w), along = new Float64Array(w);
  for (let x = 0; x < w; x += 1) { col[x] = Math.floor(x / q); along[x] = x / q - col[x]; }
  for (let y = 0; y < h; y += 1) {
    const j = Math.floor(y / q), v = y / q - j, a = j * cw, b = a + cw, o = y * w;
    for (let x = 0; x < w; x += 1) {
      const i = col[x], t = along[x];
      const top = coarse[a + i] + (coarse[a + i + 1] - coarse[a + i]) * t, foot = coarse[b + i] + (coarse[b + i + 1] - coarse[b + i]) * t;
      out[o + x] = top + (foot - top) * v;
    }
  }
  return out;
}
/** where `n` points (rising) fall on a lattice of whole numbers: the cell of each from the lowest one, how far across it (eased), and the span of the dice needed */
const lattice = (n: number, where: (i: number) => number): { at: Int32Array; part: Float64Array; first: number; last: number } => {
  const at = new Int32Array(n), part = new Float64Array(n), first = Math.floor(where(0));
  let last = first;
  for (let i = 0; i < n; i += 1) {
    const v = where(i), c = Math.floor(v), t = v - c;
    at[i] = c - first; part[i] = t * t * (3 - 2 * t);
    if (c > last) last = c;
  }
  return { at, part, first, last: last + 1 };
};
const crop = (from: Float32Array, stride: number, w: number, h: number): Field => {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) out.set(from.subarray(y * stride, y * stride + w), y * w);
  return out;
};

/** the grain of paper: noise from point to point, about 0 and 1 wide, in picture points (paper does not zoom with the map) */
export function grain(w: number, h: number, seed: number): Field {
  const out = new Float32Array(w * h);
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) out[j * w + i] = (chance(seed, i, j) - 0.5) * 3.4641016151377544;
  return out;
}

/** the four weights of a Catmull-Rom curve, `t` of the way between its two middle points */
const curve = (t: number, out: Float64Array, at: number): void => {
  out[at] = ((2 - t) * t - 1) * t * 0.5;
  out[at + 1] = ((3 * t - 5) * t * t + 2) * 0.5;
  out[at + 2] = (((4 - 3 * t) * t + 1) * t) * 0.5;
  out[at + 3] = (t - 1) * t * t * 0.5;
};

/** where each of `n` points falls on a line of `m` grid points, and its weights */
const steps = (n: number, m: number, at: (i: number) => number): { index: Int32Array; weight: Float64Array } => {
  const index = new Int32Array(n * 4), weight = new Float64Array(n * 4);
  for (let i = 0; i < n; i += 1) {
    const p = clip(at(i), 0, m - 1), c = Math.floor(p);
    curve(p - c, weight, i * 4);
    for (let s = 0; s < 4; s += 1) index[i * 4 + s] = clip(c + s - 1, 0, m - 1);
  }
  return { index, weight };
};

/** a grid laid on the map (its point (i, j) at (gx + i·sx, gy + j·sy) in map units), read at every point of a window, smoothly; past the grid its edge runs on */
export function readGrid(grid: ArrayLike<number>, gw: number, gh: number, gx: number, gy: number, sx: number, sy: number, win: Win, into: Field = new Float32Array(win.w * win.h)): Field {
  const { w, h, k, x0, y0 } = win;
  const across = steps(w, gw, (i) => (x0 + (i + 0.5) / k - gx) / sx), down = steps(h, gh, (j) => (y0 + (j + 0.5) / k - gy) / sy);
  const used = new Uint8Array(gh), mid = new Float32Array(gh * w);
  for (let n = 0; n < h * 4; n += 1) used[down.index[n]] = 1;
  const { index: xi, weight: xw } = across;
  for (let j = 0; j < gh; j += 1) {
    if (!used[j]) continue;
    const g = j * gw, o = j * w;
    for (let x = 0, n = 0; x < w; x += 1, n += 4) mid[o + x] = xw[n] * grid[g + xi[n]] + xw[n + 1] * grid[g + xi[n + 1]] + xw[n + 2] * grid[g + xi[n + 2]] + xw[n + 3] * grid[g + xi[n + 3]];
  }
  for (let y = 0; y < h; y += 1) {
    const n = y * 4, a = down.index[n] * w, b = down.index[n + 1] * w, c = down.index[n + 2] * w, d = down.index[n + 3] * w;
    const p = down.weight[n], q = down.weight[n + 1], r = down.weight[n + 2], s = down.weight[n + 3], o = y * w;
    for (let x = 0; x < w; x += 1) into[o + x] = p * mid[a + x] + q * mid[b + x] + r * mid[c + x] + s * mid[d + x];
  }
  return into;
}

/** one point of a grid at (fx, fy) in its own steps, smoothly */
export function sampleAt(grid: ArrayLike<number>, gw: number, gh: number, fx: number, fy: number): number {
  const x = clip(fx, 0, gw - 1), y = clip(fy, 0, gh - 1), i = Math.floor(x), j = Math.floor(y), wx = ONE_X, wy = ONE_Y;
  curve(x - i, wx, 0); curve(y - j, wy, 0);
  let sum = 0;
  for (let b = 0; b < 4; b += 1) {
    const row = clip(j + b - 1, 0, gh - 1) * gw;
    sum += wy[b] * (wx[0] * grid[row + clip(i - 1, 0, gw - 1)] + wx[1] * grid[row + i] + wx[2] * grid[row + clip(i + 1, 0, gw - 1)] + wx[3] * grid[row + clip(i + 2, 0, gw - 1)]);
  }
  return sum;
}
const ONE_X = new Float64Array(4), ONE_Y = new Float64Array(4);

/** points no nearer to each other than `gap`, wherever the mask is on: [x0, y0, x1, y1, …], thrown by the land's dice, so the same every time */
export function spread(on: Uint8Array, w: number, h: number, gap: number, seed: number): Float32Array {
  const where: number[] = [];
  for (let i = 0; i < on.length; i += 1) if (on[i]) where.push(i);
  const tries = Math.min(where.length, Math.floor((where.length / (gap * gap)) * 9)), cell = gap / 1.4142135623730951, gw = Math.floor(w / cell) + 1, gh = Math.floor(h / cell) + 1;
  const grid = new Int32Array(gw * gh).fill(-1), out: number[] = [];
  for (let t = 0; t < tries; t += 1) {
    // a shuffle as far as it is needed: each try takes one of the places not yet taken
    const pick = t + Math.floor(chance(seed, t, 1) * (where.length - t)), c = where[pick];
    where[pick] = where[t];
    const x = (c % w) + chance(seed, t, 2), y = Math.floor(c / w) + chance(seed, t, 3), gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    let free = true;
    for (let j = Math.max(0, gy - 2); free && j <= Math.min(gh - 1, gy + 2); j += 1) for (let i = Math.max(0, gx - 2); i <= Math.min(gw - 1, gx + 2); i += 1) {
      const q = grid[j * gw + i];
      if (q >= 0 && (out[q] - x) * (out[q] - x) + (out[q + 1] - y) * (out[q + 1] - y) < gap * gap) { free = false; break; }
    }
    if (!free) continue;
    grid[Math.min(gh - 1, gy) * gw + Math.min(gw - 1, gx)] = out.length;
    out.push(x, y);
  }
  return Float32Array.from(out);
}

/** the lines where a field passes a level, as [x0, y0, x1, y1, …] in points; each closes on itself or runs to the picture's edge. `q`: read the field every q points */
export function levels(f: Field, w: number, h: number, level: number, q = 1): Float32Array[] {
  const gw = Math.floor((w - 1) / q) + 1, gh = Math.floor((h - 1) / q) + 1, at = (i: number, j: number) => f[j * q * w + i * q];
  // a crossing is named by the grid edge it lies on: 2k for the edge running right from point k, 2k+1 for the one running down. `a` and `b` hold the two it is joined to, each plus one (0: none), so that they start empty
  const a = new Int32Array(gw * gh * 2), b = new Int32Array(gw * gh * 2), found: number[] = [];
  const join = (p: number, q2: number) => {
    if (!a[p]) { a[p] = q2 + 1; found.push(p); } else b[p] = q2 + 1;
    if (!a[q2]) { a[q2] = p + 1; found.push(q2); } else b[q2] = p + 1;
  };
  for (let j = 0; j < gh - 1; j += 1) {
    let va = at(0, j), vd = at(0, j + 1);   // each corner is read once: a cell's right side is the next one's left
    for (let i = 0; i < gw - 1; i += 1) {
      const vb = at(i + 1, j), vc = at(i + 1, j + 1), A = va >= level, B = vb >= level, C = vc >= level, D = vd >= level;
      if (A !== B || B !== C || C !== D) {
        const k = j * gw + i, e: number[] = [];
        if (A !== B) e.push(2 * k);
        if (B !== C) e.push(2 * (k + 1) + 1);
        if (C !== D) e.push(2 * (k + gw));
        if (D !== A) e.push(2 * k + 1);
        if (e.length === 2) join(e[0], e[1]);
        else { const swap = ((va + vb + vc + vd) / 4 >= level) !== A; join(e[0], e[swap ? 3 : 1]); join(e[2], e[swap ? 1 : 3]); }
      }
      va = vb; vd = vc;
    }
  }
  const seen = new Uint8Array(gw * gh * 2), lines: Float32Array[] = [];
  const where = (e: number, out: number[]) => {
    const k = e >> 1, i = k % gw, j = (k - i) / gw, p = at(i, j), r = e & 1 ? at(i, j + 1) : at(i + 1, j), t = (level - p) / (r - p);
    if (e & 1) out.push(i * q, (j + t) * q); else out.push((i + t) * q, j * q);
  };
  const walk = (start: number) => {
    const line: number[] = [];
    let e = start, last = -1;
    while (e >= 0 && !seen[e]) { seen[e] = 1; where(e, line); const one = a[e] - 1, two = b[e] - 1, next = one !== last && one >= 0 && !seen[one] ? one : two >= 0 && !seen[two] ? two : -1; last = e; e = next; }
    if (b[start] && line.length > 4) line.push(line[0], line[1]); // it came round
    lines.push(Float32Array.from(line));
  };
  for (const e of found) if (!b[e] && !seen[e]) walk(e);
  for (const e of found) if (!seen[e]) walk(e);
  return lines;
}
