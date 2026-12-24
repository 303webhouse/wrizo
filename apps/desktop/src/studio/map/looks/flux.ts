// FLUX'S MAP: LINES OF LIGHT ON THE GRID (VISUAL-B; the recipe, Dec 23: "Flux · 2D: the grid seen flat; the land is a finer mesh, the coast the brightest line · 3D: the lit wire land". Its numbers are the
// Wrizors' own drawing scripts': ways.py's flux2d for the flat one, maps.py's flux for the raised one). It keeps its night sheet by day and by night. Pure, as the other looks are: numbers in, a picture out.
// Her names, places, road and ink are live things over it and are not drawn here. Raised, the hills stand up toward the top of the sheet and the ground plan stays where it is, as in MAPS's own raised view.
import { chance } from '../../land/land';
import { clip, fill, soften, spread, type Field } from '../field';
import type { Ground } from '../ground';
import { brush, bytes, hazy, rgb, type Img, type Ink } from './pen';

export interface FluxOpts { view?: '3d' }

const CYAN = '#2AA7E0', HI = '#A9ECFF', COAST = '#8FE3FF', RIVER = '#7FD8F5', LAKE = '#0C2233', SHORE = '#5FD4FF', STEM = '#3FBF9A', DOT = '#7FF0CB';
/** a land's height on the script's own scale, about 0 to 1 */
const UNIT = 82.5;
/** how much light a standing wire has at a height on that scale: none in the lowest tenth, then rising without a step to full (in bands it showed as squares on the low land) */
export const lit = (h: number): number => clip((h - 0.1) / 0.6, 0, 1);

const mix = (a: Ink, b: Ink, t: number): Ink => { const v = clip(t, 0, 1); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; };
/** colour over point i by `a` */
const put = (img: Img, i: number, c: Ink, a: number): void => { if (a > 0) { img.r[i] += (c[0] - img.r[i]) * a; img.g[i] += (c[1] - img.g[i]) * a; img.b[i] += (c[2] - img.b[i]) * a; } };

/** the dark sheet: lighter a little left of the middle, deepest at the corners */
function pit(w: number, h: number): Img {
  const n = w * h, img: Img = { w, h, r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) };
  const mid = rgb('#0F2C40'), part = rgb('#0B1B2A'), edge = rgb('#0A1420');
  for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
    const dx = (x / w - 0.46) / 0.72, dy = (y / h - 0.5) / 0.72, t = Math.sqrt(dx * dx + dy * dy);
    const c = t < 0.62 ? mix(mid, part, t / 0.62) : mix(part, edge, (t - 0.62) / 0.38);
    img.r[i] = c[0]; img.g[i] = c[1]; img.b[i] = c[2];
  }
  return img;
}

/** a grid of the land's own, every `ex` by `ey` map units, `width` points wide; `on` says where it may stand */
function grid(img: Img, g: Ground, ex: number, ey: number, width: number, colour: Ink, a: number, on: (i: number) => number): void {
  const { w, h, k, x0, y0 } = g.win, half = width / 2, reach = Math.ceil(half + 0.5);
  const cover = new Float32Array(w * h);
  for (let X = Math.floor(x0 / ex) * ex; X <= x0 + w / k; X += ex) {
    const at = (X - x0) * k;
    for (let x = Math.max(0, Math.floor(at - reach)); x <= Math.min(w - 1, Math.ceil(at + reach)); x += 1) { const c = clip(half + 0.5 - Math.abs(x + 0.5 - at), 0, Math.min(1, width)); if (c > 0) for (let y = 0; y < h; y += 1) if (c > cover[y * w + x]) cover[y * w + x] = c; }
  }
  for (let Y = Math.floor(y0 / ey) * ey; Y <= y0 + h / k; Y += ey) {
    const at = (Y - y0) * k;
    for (let y = Math.max(0, Math.floor(at - reach)); y <= Math.min(h - 1, Math.ceil(at + reach)); y += 1) { const c = clip(half + 0.5 - Math.abs(y + 0.5 - at), 0, Math.min(1, width)); if (c > 0) for (let x = 0; x < w; x += 1) if (c > cover[y * w + x]) cover[y * w + x] = c; }
  }
  for (let i = 0; i < w * h; i += 1) if (cover[i] > 0) put(img, i, colour, cover[i] * a * on(i));
}

/** the three faint lines that stand off the shore, out at sea */
function offshore(img: Img, g: Ground): void {
  const { w, h, k } = g.win, u = g.u, cyan = rgb(CYAN), half = 0.6 * u;
  for (const [off, a] of [[14, 0.5], [32, 0.3], [56, 0.16]] as const) for (let i = 0; i < w * h; i += 1) {
    const c = clip(half + 0.5 - Math.abs(g.sea[i] - off * k), 0, 1);
    if (c > 0) put(img, i, cyan, c * a * (1 - g.dry[i]));
  }
}

/** the coast: a soft glow and, in it, the brightest line on the sheet */
function coast(img: Img, g: Ground): void {
  const { w, h } = g.win, n = w * h, u = g.u, glow = new Float32Array(n), cyan = rgb(CYAN), line = rgb(COAST);
  for (let i = 0; i < n; i += 1) glow[i] = clip(4.5 * u + 0.5 - Math.abs(g.sea[i]), 0, 1);
  const soft = hazy(glow, w, h, 5 * u);
  for (let i = 0; i < n; i += 1) if (soft[i] > 0.004) put(img, i, cyan, Math.min(1, soft[i] * 1.25) * 0.85);
  for (let i = 0; i < n; i += 1) put(img, i, line, clip(1.15 * u + 0.5 - Math.abs(g.sea[i]), 0, 1));
}

/** one point of a picture-sized field, smoothly; past the picture its edge runs on */
const at = (f: Field, w: number, h: number, x: number, y: number): number => {
  const fx = clip(x, 0, w - 1.001), fy = clip(y, 0, h - 1.001), i = fx | 0, j = fy | 0, t = fx - i, v = fy - j, a = j * w + i;
  const top = f[a] + (f[a + 1] - f[a]) * t, foot = f[a + w] + (f[a + w + 1] - f[a + w]) * t;
  return top + (foot - top) * v;
};

/** the woods as points of light (on stems when the land stands up), the marsh as short strokes */
function growth(img: Img, g: Ground, lift: (x: number, y: number) => number): void {
  const { w, h } = g.win, n = w * h, u = g.u;
  if (g.woods) {
    const on = new Uint8Array(n), halo = new Float32Array(n), dot = new Float32Array(n), stem = new Float32Array(n);
    for (let i = 0; i < n; i += 1) on[i] = g.woods[i] > 0.3 ? 1 : 0;
    const p = spread(on, w, h, 13 * u, 61);
    for (let s = 0; s < p.length; s += 2) {
      const x = p[s], y = p[s + 1], up = lift(x, y);
      if (up > 0) { brush(stem, w, h, [x, y - up, x, y - up - 11 * u], 0.75 * u); brush(dot, w, h, [x, y - up - 12 * u, x, y - up - 12 * u], 1.9 * u); } else { brush(halo, w, h, [x, y, x, y], 5.4 * u); brush(dot, w, h, [x, y, x, y], 2.5 * u); }
    }
    const a = rgb(STEM), b = rgb(DOT);
    for (let i = 0; i < n; i += 1) { put(img, i, a, halo[i] * 0.2); put(img, i, a, stem[i]); put(img, i, b, dot[i]); }
  }
  if (g.marsh) {
    const on = new Uint8Array(n), mark = new Float32Array(n), c = rgb(RIVER);
    for (let i = 0; i < n; i += 1) on[i] = g.marsh[i] > 0.45 && g.dry[i] > 0.9 ? 1 : 0;
    const p = spread(on, w, h, 14 * u, 62);
    for (let s = 0; s < p.length; s += 2) {
      const x = p[s], y = p[s + 1] - lift(p[s], p[s + 1]), half = (4 + 3 * chance(63, s, 0)) * u;
      brush(mark, w, h, [x - half, y, x + half, y], 0.65 * u);
      brush(mark, w, h, [x - half / 2, y + 3.6 * u, x + half / 2, y + 3.6 * u], 0.65 * u);
    }
    for (let i = 0; i < n; i += 1) put(img, i, c, mark[i]);
  }
}

/** the rivers, thin where they rise and wider at the mouth, lying on the ground as it is shown */
function rivers(img: Img, g: Ground, lift: (x: number, y: number) => number): void {
  const { w, h } = g.win, n = w * h, u = g.u, ink = new Float32Array(n), c = rgb(RIVER);
  for (const r of g.rivers) {
    const m = r.at.length / 2, p = new Float32Array(2 * m), radius = new Float32Array(m);
    for (let i = 0; i < m; i += 1) {
      const x = r.at[2 * i], y = r.at[2 * i + 1], t = i / Math.max(1, m - 1);
      p[2 * i] = x; p[2 * i + 1] = y - lift(x, y);
      radius[i] = ((1.7 + (1.6 + 0.8 * r.to - 1.7) * t) * u) / 2;
    }
    brush(ink, w, h, p, radius);
  }
  for (let i = 0; i < n; i += 1) put(img, i, c, ink[i]);
}

// ---- flat ----
function flat(g: Ground): Img {
  const { w, h, k } = g.win, n = w * h, u = g.u, img = pit(w, h);
  const land = rgb('#0C1F2E'), fine = rgb('#1C5E80'), coarse = rgb('#1F5878'), hi = rgb(HI);
  for (let i = 0; i < n; i += 1) put(img, i, land, g.dry[i]);
  grid(img, g, 16, 16, 0.8 * u, fine, 0.3, (i) => g.dry[i]);
  grid(img, g, 64, 64, u, coarse, 0.62, () => 1);
  offshore(img, g);
  // the heights as flat lines of light: sixteen levels, every fourth with a glow of its own, brighter the higher
  const z = soften(g.height, w, h, 4 * k), lines: number[][] = Array.from({ length: 16 }, () => []), level = (i: number) => (0.1 + (i + 1) * 0.065) * UNIT, cell = 2;
  for (let y = 0; y + cell < h; y += cell) for (let x = 0; x + cell < w; x += cell) {
    const a = z[y * w + x], b = z[y * w + x + cell], c = z[(y + cell) * w + x + cell], d = z[(y + cell) * w + x];
    const low = Math.min(a, b, c, d), high = Math.max(a, b, c, d);
    for (let i = Math.max(0, Math.ceil((low / UNIT - 0.1) / 0.065) - 1); i < 16 && level(i) <= high; i += 1) {
      const v = level(i), p: number[] = [], px = x + 0.5, py = y + 0.5;
      if ((a < v) !== (b < v)) p.push(px + (cell * (v - a)) / (b - a), py);
      if ((b < v) !== (c < v)) p.push(px + cell, py + (cell * (v - b)) / (c - b));
      if ((d < v) !== (c < v)) p.push(px + (cell * (v - d)) / (c - d), py + cell);
      if ((a < v) !== (d < v)) p.push(px, py + (cell * (v - a)) / (d - a));
      for (let s = 0; s + 3 < p.length; s += 4) lines[i].push(p[s], p[s + 1], p[s + 2], p[s + 3]);
    }
  }
  const ink = new Float32Array(n), dim = rgb('#2487B8'), deep = rgb('#22698E');
  for (let i = 0; i < 16; i += 1) {
    const seg = lines[i];
    if (!seg.length) continue;
    const t = Math.min(1, (i + 1) / 11), key = (i + 1) % 4 === 0;
    if (key) {
      ink.fill(0);
      for (let s = 0; s < seg.length; s += 4) brush(ink, w, h, [seg[s], seg[s + 1], seg[s + 2], seg[s + 3]], 2.3 * u);
      const soft = hazy(ink, w, h, 2.6 * u), c = mix(dim, hi, t);
      for (let j = 0; j < n; j += 1) if (soft[j] > 0.004) put(img, j, c, soft[j] * (0.2 + 0.22 * t));
    }
    ink.fill(0);
    for (let s = 0; s < seg.length; s += 4) brush(ink, w, h, [seg[s], seg[s + 1], seg[s + 2], seg[s + 3]], ((key ? 1.7 : 1) * u) / 2);
    const c = mix(deep, hi, t), a = 0.62 + 0.38 * t;
    for (let j = 0; j < n; j += 1) put(img, j, c, ink[j] * a);
  }
  rivers(img, g, () => 0);
  // a lake: its own dark water, a bright shore and one line inside it
  const water = rgb(LAKE), shore = rgb(SHORE);
  for (let i = 0; i < n; i += 1) {
    put(img, i, water, g.lake[i]);
    put(img, i, shore, clip(0.9 * u + 0.5 - Math.abs(g.mere[i]), 0, 1));
    put(img, i, shore, clip(0.55 * u + 0.5 - Math.abs(g.mere[i] + 10 * k), 0, 1) * 0.5);
  }
  coast(img, g);
  growth(img, g, () => 0);
  return img;
}

// ---- standing up ----
function standing(g: Ground): Img {
  const { w, h, k, x0, y0 } = g.win, n = w * h, u = g.u, img = pit(w, h);
  grid(img, g, 64, 55.04, u, rgb('#1F5878'), 0.62, () => 1);
  offshore(img, g);
  const ground = rgb('#0B1826');
  for (let i = 0; i < n; i += 1) put(img, i, ground, g.dry[i]);
  // how far the wire stands up at a point: its height, brought to the ground at the shore and at a lake, or the wire would hang in the air
  const z = soften(g.height, w, h, 7 * k);
  const tall = (x: number, y: number): number => {
    const inland = -at(g.sea, w, h, x, y) / k, offlake = Math.max(at(g.mere, w, h, x, y), 0) / k, q = clip(Math.min(inland, offlake * 1.4) / 58, 0, 1);
    return (at(z, w, h, x, y) / UNIT) * q * q * (3 - 2 * q);
  };
  const lift = (x: number, y: number): number => Math.max(0, tall(x, y)) * 100 * k;
  // the mesh, far rows first, so a hill hides what stands behind it
  const ex = 16, ey = 13.76, cols = Math.ceil(w / k / ex) + 3, first = Math.floor(y0 / ey) - 1, rows = Math.ceil((h / k + 110) / ey) + 3, left = Math.floor(x0 / ex) - 1;
  const vx = new Float32Array(cols), vy = new Float32Array(cols * 2), vt = new Float32Array(cols * 2), dry = new Uint8Array(cols * 2);
  for (let i = 0; i < cols; i += 1) vx[i] = ((left + i) * ex - x0) * k;
  const row = (j: number, into: number) => {
    const y = ((first + j) * ey - y0) * k;
    for (let i = 0; i < cols; i += 1) {
      const x = vx[i], o = into * cols + i, t = tall(x, y);
      vt[o] = t; vy[o] = y - t * 100 * k;
      dry[o] = at(g.sea, w, h, x, y) < -k && y >= -ey * k && y <= h + ey * k ? 1 : 0;
    }
  };
  const low = rgb('#0B1927'), body = rgb('#12405C'), thread = rgb('#1C5E80'), bright = rgb(HI), edge = new Float32Array(n);
  row(0, 0);
  for (let j = 0; j + 1 < rows; j += 1) {
    const far = j % 2, near = 1 - far;
    row(j + 1, near);
    for (let i = 0; i + 1 < cols; i += 1) {
      const a = far * cols + i, b = a + 1, c = near * cols + i + 1, d = near * cols + i;
      if (!(dry[a] && dry[b] && dry[c] && dry[d])) continue;
      const t = lit((vt[a] + vt[b] + vt[c] + vt[d]) / 4), face = mix(low, body, t), wire = mix(thread, bright, t * Math.sqrt(Math.sqrt(Math.sqrt(t)))), half = ((0.8 + 0.6 * t) * u) / 2;
      const P = [vx[i], vy[a], vx[i + 1], vy[b], vx[i + 1], vy[c], vx[i], vy[d]];
      // the face, so it hides what is behind, then its four wires
      const top = Math.max(0, Math.floor(Math.min(P[1], P[3], P[5], P[7]))), foot = Math.min(h - 1, Math.ceil(Math.max(P[1], P[3], P[5], P[7])));
      for (let y = top; y <= foot; y += 1) {
        const yc = y + 0.5;
        let x1 = 1e9, x2 = -1e9;
        for (let s = 0; s < 4; s += 1) {
          const ax = P[2 * s], ay = P[2 * s + 1], bx = P[2 * ((s + 1) % 4)], by = P[2 * ((s + 1) % 4) + 1];
          if ((ay <= yc) !== (by <= yc)) { const x = ax + ((bx - ax) * (yc - ay)) / (by - ay); if (x < x1) x1 = x; if (x > x2) x2 = x; }
        }
        for (let x = Math.max(0, Math.ceil(x1 - 0.5)); x <= Math.min(w - 1, Math.floor(x2 - 0.5)); x += 1) { const o = y * w + x; img.r[o] = face[0]; img.g[o] = face[1]; img.b[o] = face[2]; }
      }
      for (let s = 0; s < 4; s += 1) {
        const ax = P[2 * s], ay = P[2 * s + 1], bx = P[2 * ((s + 1) % 4)], by = P[2 * ((s + 1) % 4) + 1], dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
        for (let y = Math.max(0, Math.floor(Math.min(ay, by) - half - 1)); y <= Math.min(h - 1, Math.ceil(Math.max(ay, by) + half)); y += 1) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - half - 1)); x <= Math.min(w - 1, Math.ceil(Math.max(ax, bx) + half)); x += 1) {
          const px = x + 0.5 - ax, py = y + 0.5 - ay, t = clip((px * dx + py * dy) / d2, 0, 1), qx = px - t * dx, qy = py - t * dy, cover = half + 0.5 - Math.sqrt(qx * qx + qy * qy);
          if (cover > 0) put(img, y * w + x, wire, Math.min(cover, 1, 2 * half));
        }
      }
    }
  }
  rivers(img, g, lift);
  // each lake stands flat, lifted as far as the ground at its middle
  const water = rgb(LAKE), shore = rgb(SHORE);
  for (const ring of g.lines.lakes) {
    const pts = ring.points.map((p) => [(p[0] * 1600 - x0) * k, (p[1] * 1000 - y0) * k]);
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, up = (at(z, w, h, cx, cy) / UNIT) * 100 * k * 0.5;
    const flatRing = pts.flatMap((p) => [p[0], p[1] - up]), inside = fill([flatRing], w, h);
    for (let i = 0; i < n; i += 1) if (inside[i]) put(img, i, water, 1);
    edge.fill(0);
    brush(edge, w, h, [...flatRing, flatRing[0], flatRing[1]], 0.9 * u);
    for (let i = 0; i < n; i += 1) put(img, i, shore, edge[i]);
  }
  coast(img, g);
  growth(img, g, (x, y) => lift(x, y) + 0.001);
  return img;
}

export function flux(g: Ground, opts: FluxOpts = {}): Img {
  return opts.view === '3d' ? standing(g) : flat(g);
}
/** the picture as the worker takes every look's: its bytes, four a point (the same shape as arborPicture) */
export function fluxPicture(g: Ground, look: { raised: boolean }): Uint8ClampedArray {
  return bytes(flux(g, look.raised ? { view: '3d' } : {}));
}
