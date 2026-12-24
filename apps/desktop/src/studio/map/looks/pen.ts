// MAP LOOKS: THE PEN AND THE BRUSH (MAPS; Fable's part of Dec 23, map-looks-dec23.md). What the looks share to put colour and line on paper, without a canvas: a picture as three fields of numbers, washes that settle in
// the paper's tooth, strokes of changing width, lines walked in even steps, and the raised view. Pure, as field.ts is: no screen, no clock, no dice but land.ts's, only plus, minus, times, divide and square root.
import { noise } from '../../land/land';
import { clip, grain, noiseOf, soften, type Field, type Win } from '../field';

/** a picture being painted: red, green and blue, 0 to 255, row by row */
export interface Img { w: number; h: number; r: Float32Array; g: Float32Array; b: Float32Array }
export type Ink = readonly [number, number, number];
export const rgb = (hex: string): Ink => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];

/** a smooth wave in plain arithmetic, one turn to each 1 of t (as a sine, to about one part in a thousand) */
export const wave = (t: number): number => {
  const x = t - Math.floor(t + 0.5), y = x * (8 - 16 * Math.abs(x));
  return y * (0.775 + 0.225 * Math.abs(y));
};
/** -1 to 1, wandering along a line: one swell to each 1 of t */
export const wobble = (seed: number, t: number): number => 2 * noise(seed, t, 0.5) - 1;

/** rough paper: a warm sheet with a tooth, and the tooth itself (-1 to 1) for washes to settle in. Paper does not zoom with the map, so it is made in the picture's own points */
export function sheet(w: number, h: number, colour: Ink, u: number, seed: number): { img: Img; tooth: Field } {
  const n = w * h, flat: Win = { w, h, k: 1, x0: 0, y0: 0 };
  const fine = soften(grain(w, h, seed), w, h, Math.max(0.6, 1.25 * u)), mid = noiseOf(flat, Math.max(3, 5 * u), 1, seed + 1, 2), big = noiseOf(flat, 95, 1, seed + 2, 8), low = noiseOf(flat, 23, 1, seed + 3, 4);
  const t = new Float32Array(n), tooth = new Float32Array(n);
  for (let i = 0; i < n; i += 1) t[i] = fine[i] * 2.6 + 0.55 * 2 * mid[i];
  const img: Img = { w, h, r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) };
  for (let y = 0; y < h; y += 1) {
    const o = y * w, up = y > 0 ? o - w : o, down = y < h - 1 ? o + w : o;
    for (let x = 0; x < w; x += 1) {
      const i = o + x, lit = clip(1.6 * (t[o + (x < w - 1 ? x + 1 : x)] - t[o + (x > 0 ? x - 1 : x)] + t[down + x] - t[up + x]), -2.5, 2.5);
      const v = 1 + 0.0055 * lit + 0.02 * big[i] + 0.012 * low[i];
      img.r[i] = colour[0] * v; img.g[i] = colour[1] * v; img.b[i] = colour[2] * v;
      tooth[i] = clip(t[i] / 2.2, -1, 1);
    }
  }
  return { img, tooth };
}

/** a field made half as wide and high, blurred by `sigma` points of the full one, and brought back: a soft blur at a quarter of the work */
export function hazy(a: Field, w: number, h: number, sigma: number, into: Field = new Float32Array(w * h)): Field {
  const hw = (w + 1) >> 1, hh = (h + 1) >> 1, small = new Float32Array(hw * hh);
  for (let y = 0; y < hh; y += 1) {
    const a0 = 2 * y * w, a1 = Math.min(h - 1, 2 * y + 1) * w;
    for (let x = 0; x < hw; x += 1) { const x0 = 2 * x, x1 = Math.min(w - 1, x0 + 1); small[y * hw + x] = (a[a0 + x0] + a[a0 + x1] + a[a1 + x0] + a[a1 + x1]) * 0.25; }
  }
  soften(small, hw, hh, sigma / 2, small);
  const left = new Int32Array(w), right = new Int32Array(w), part = new Float32Array(w);
  for (let x = 0; x < w; x += 1) { const fx = clip((x - 0.5) / 2, 0, hw - 1), i = Math.floor(fx); left[x] = i; right[x] = i < hw - 1 ? i + 1 : i; part[x] = fx - i; }
  for (let y = 0; y < h; y += 1) {
    const fy = clip((y - 0.5) / 2, 0, hh - 1), j = Math.floor(fy), v = fy - j, p = j * hw, q = Math.min(hh - 1, j + 1) * hw, o = y * w;
    for (let x = 0; x < w; x += 1) {
      const i = left[x], i1 = right[x], t = part[x], a0 = small[p + i], b0 = small[q + i];
      const top = a0 + (small[p + i1] - a0) * t, foot = b0 + (small[q + i1] - b0) * t;
      into[o + x] = top + (foot - top) * v;
    }
  }
  return into;
}

/** one thin wash of `colour`, as strong as `a` (0 to 1) says: it settles in the paper's tooth, and dries darker at its own edge (`rim`, within `rr` points of it) */
export function wash(img: Img, a: Field, colour: Ink, tooth: Field, o: { grain?: number; rim?: number; rr?: number } = {}): void {
  const { w, h } = img, n = w * h, g = o.grain ?? 0.34, rim = o.rim ?? 0.3, cr = 1 - colour[0] / 255, cg = 1 - colour[1] / 255, cb = 1 - colour[2] / 255;
  const near = rim > 0.02 ? hazy(a, w, h, Math.max(1, o.rr ?? 3.2)) : null;
  for (let i = 0; i < n; i += 1) {
    let v = a[i];
    if (!(v > 0.002)) continue;
    v = v > 1 ? 1 : v;
    let e = 0;
    if (near) { e = v - near[i]; e = e > 0 ? e : 0; }
    let d = v * (1 + g * tooth[i]) + rim * e * 1.6;
    d = d > 1 ? 1 : d < 0 ? 0 : d;
    img.r[i] *= 1 - d * cr; img.g[i] *= 1 - d * cg; img.b[i] *= 1 - d * cb;
  }
}

/** colour laid over, as much of it as `a` (0 to 1) says, at most `most` */
export function over(img: Img, a: Field, colour: Ink, most = 1): void {
  const n = img.w * img.h;
  for (let i = 0; i < n; i += 1) {
    let v = a[i];
    if (!(v > 0.004)) continue;
    v = (v > 1 ? 1 : v) * most;
    img.r[i] += (colour[0] - img.r[i]) * v; img.g[i] += (colour[1] - img.g[i]) * v; img.b[i] += (colour[2] - img.b[i]) * v;
  }
}

/**
 * A stroke through [x0, y0, x1, y1, …], in points (the middle of the first point of the picture is at 0.5, 0.5), laid into a field of ink that keeps the most it has been given. `radius`: one, or one for each
 * point; under half a point the line is drawn thinner and fainter, as a fine pen leaves it
 */
export function brush(ink: Field, w: number, h: number, p: ArrayLike<number>, radius: number | ArrayLike<number>, op = 1): void {
  const n = p.length >> 1;
  if (!n) return;
  const one = typeof radius === 'number' ? radius : -1, R = radius as ArrayLike<number>;
  for (let s = 0; s < Math.max(1, n - 1); s += 1) {
    const t = n > 1 ? s + 1 : s, ax = p[2 * s], ay = p[2 * s + 1], dx = p[2 * t] - ax, dy = p[2 * t + 1] - ay, ra = one >= 0 ? one : R[s], rb = one >= 0 ? one : R[t], reach = (ra > rb ? ra : rb) + 0.5;
    const x1 = Math.max(0, Math.floor(Math.min(ax, ax + dx) - reach - 0.5)), x2 = Math.min(w - 1, Math.ceil(Math.max(ax, ax + dx) + reach));
    const y1 = Math.max(0, Math.floor(Math.min(ay, ay + dy) - reach - 0.5)), y2 = Math.min(h - 1, Math.ceil(Math.max(ay, ay + dy) + reach));
    const d2 = dx * dx + dy * dy;
    for (let y = y1; y <= y2; y += 1) {
      const py = y + 0.5 - ay;
      for (let x = x1; x <= x2; x += 1) {
        const px = x + 0.5 - ax, at = d2 > 0 ? clip((px * dx + py * dy) / d2, 0, 1) : 0, ex = px - at * dx, ey = py - at * dy;
        let c = ra + (rb - ra) * at + 0.5 - Math.sqrt(ex * ex + ey * ey);
        if (c <= 0) continue;
        c = (c > 1 ? 1 : c) * op;
        const i = y * w + x;
        if (c > ink[i]) ink[i] = c;
      }
    }
  }
}

/** a line [x0, y0, …] walked in even steps of about `step` points: where each step stands, and how far along */
export function evenly(line: ArrayLike<number>, step: number): { p: Float32Array; t: Float32Array } {
  const m = line.length >> 1, d = new Float64Array(m);
  for (let i = 1; i < m; i += 1) { const dx = line[2 * i] - line[2 * i - 2], dy = line[2 * i + 1] - line[2 * i - 1]; d[i] = d[i - 1] + Math.sqrt(dx * dx + dy * dy); }
  const all = m ? d[m - 1] : 0, n = Math.max(2, Math.floor(all / step) + 1), p = new Float32Array(2 * n), t = new Float32Array(n);
  for (let k = 0, i = 0; k < n; k += 1) {
    const s = (all * k) / (n - 1);
    while (i < m - 2 && d[i + 1] < s) i += 1;
    const j = Math.min(m - 1, i + 1), at = clip((s - d[i]) / (d[j] - d[i] || 1), 0, 1);
    p[2 * k] = line[2 * i] + (line[2 * j] - line[2 * i]) * at;
    p[2 * k + 1] = line[2 * i + 1] + (line[2 * j + 1] - line[2 * i + 1]) * at;
    t[k] = s;
  }
  return { p, t };
}

/**
 * The raised view: the ground plan does not move, the hills stand up toward the top of the sheet. For each point of the picture, the row of the plan that is seen there, the nearest ground hiding what lies behind
 * it. `z` is how high the ground stands, in points; `tall` how much of that the view shows
 */
export function raised(z: Field, w: number, h: number, tall: number): Field {
  const src = new Float32Array(w * h);
  for (let x = 0; x < w; x += 1) {
    let low = h, row = h - 1, seen = h;
    for (let r = h - 1; r >= 0 && low > 0; r -= 1) {
      const Y = r - tall * z[r * w + x];
      if (Y < low) {
        const top = Math.max(0, Math.ceil(Y));
        for (let y = low - 1; y >= top; y -= 1) src[y * w + x] = seen > Y ? row + (r - row) * clip((seen - y) / (seen - Y), 0, 1) : r;
        low = top;
      }
      row = r; seen = Y;
    }
  }
  return src;
}

/** a field of the plan as the raised view shows it */
export function seen(a: Field, src: Field, w: number, h: number): Field {
  const out = new Float32Array(w * h), last = h - 1;
  for (let y = 0; y < h; y += 1) {
    const o = y * w;
    for (let x = 0; x < w; x += 1) {
      const r = clip(src[o + x], 0, last), j = Math.floor(r), v = r - j, p = j * w + x;
      out[o + x] = a[p] + (a[j < last ? p + w : p] - a[p]) * v;
    }
  }
  return out;
}

/** the picture as red, green, blue and a full alpha, ready for a canvas */
export function bytes(img: Img): Uint8ClampedArray {
  const n = img.w * img.h, out = new Uint8ClampedArray(4 * n), one = new Uint32Array(out.buffer), { r, g, b } = img;
  // one write a point (every device this runs on keeps the lowest byte first)
  for (let i = 0; i < n; i += 1) {
    const x = (r[i] + 0.5) | 0, y = (g[i] + 0.5) | 0, z = (b[i] + 0.5) | 0;
    one[i] = (0xff000000 | ((z > 255 ? 255 : z) << 16) | ((y > 255 ? 255 : y) << 8) | (x > 255 ? 255 : x)) >>> 0;
  }
  return out;
}
