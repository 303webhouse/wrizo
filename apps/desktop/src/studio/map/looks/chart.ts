// SEA CHART (MAPS; the Wrizors' look of Dec 23, map-looks-dec23.md, ported from their own script 8-looks/how-they-were-drawn/seachart.py): the water is the subject. 2D is an engraved chart: shallow water is blue
// and deep water is bare paper, a line to each step of the floor, the land one flat buff with its hills in short strokes near the coast and left alone inland. 3D takes the sea away: its floor goes down in six
// steps and the land stands over it, in soft light. It says no depths: a number there would be the app making something up. Pure, as ink.ts is: no screen, no clock, no dice but land.ts's, only plus, minus, times,
// divide and square root. It draws no names, roads or marks: those are hers and lie on top; `keep` gives the boxes her names take, and the drawing keeps clear of them.
import { chance } from '../../land/land';
import { apart, clip, fade, grain, levels, noiseOf, rise, soften, spread, type Field } from '../field';
import { slopes, type Ground } from '../ground';
import type { Choices, Keep } from './names';
import { brush, bytes, evenly, rgb, wave, type Img, type Ink } from './pen';

const PAPER = rgb('#F6F4EA'), INK = rgb('#1F2428'), MAGENTA = rgb('#A23468'), BUFF = rgb('#E9DAB2'), SHOAL = rgb('#BCDADF'), SHOAL2 = rgb('#DDECEB'), GREEN = rgb('#C9CFA4');
const UMBER = rgb('#8C7448'), PALE = rgb('#EAF3F3');
/** the sea's floor in 3D, from the shore down */
const STEPS = ['#CFE5E4', '#A9CFD6', '#7FB1C3', '#5891AC', '#397493', '#235977'].map(rgb);
/** how far down each step of the floor begins: 0 at the shore, 1 at the deepest */
const CUT = [0.13, 0.27, 0.43, 0.6, 0.75];
/** each floor line's dashes: on, off and half its width, in u */
const DASH = [[0.6, 3.6, 0.46], [3.4, 2.6, 0.34], [8.5, 3, 0.34], [15, 3.4, 0.32], [1e6, 0, 0.28]];
const TURN = 6.283185307179586;
const sin = (turns: number): number => wave(turns);
const cos = (turns: number): number => wave(turns + 0.25);

/** colour laid over point i by `a` */
const put = (img: Img, i: number, c: Ink, a: number): void => {
  if (!(a > 0)) return;
  const v = a > 1 ? 1 : a;
  img.r[i] += (c[0] - img.r[i]) * v; img.g[i] += (c[1] - img.g[i]) * v; img.b[i] += (c[2] - img.b[i]) * v;
};
/** every point of the picture taken toward `c` by as much as `a` says */
const lay = (img: Img, c: Ink, a: (i: number) => number): void => { for (let i = 0, n = img.w * img.h; i < n; i += 1) put(img, i, c, a(i)); };

/** a field moved `d` points down and to the right, what was at the edge running on: how a thing throws its shade, the light being from the upper left */
function moved(src: Field, w: number, h: number, d: number): Field {
  const out = new Float32Array(w * h), whole = Math.floor(d), part = d - whole;
  for (let y = 0; y < h; y += 1) {
    const y0 = clip(y - whole, 0, h - 1) * w, y1 = clip(y - whole - 1, 0, h - 1) * w, o = y * w;
    for (let x = 0; x < w; x += 1) {
      const x0 = clip(x - whole, 0, w - 1), x1 = clip(x - whole - 1, 0, w - 1);
      const a = src[y0 + x0] + (src[y0 + x1] - src[y0 + x0]) * part, b = src[y1 + x0] + (src[y1 + x1] - src[y1 + x0]) * part;
      out[o + x] = a + (b - a) * part;
    }
  }
  return out;
}

/** 1 past the level, 0 short of it, smooth across one point */
function past(a: Field, steep: Field, level: number): Field {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i += 1) out[i] = clip((a[i] - level) / (steep[i] + 1e-6) + 0.5, 0, 1);
  return out;
}

/** -1 to 1, 0 on flat ground: a sun at 315°, `up` high (its sine) and `flat` out from there */
export function sun(z: Field, w: number, h: number, up: number, flat: number): Field {
  const { gx, gy } = slopes(z, w, h), out = new Float32Array(w * h), s = -flat * Math.SQRT1_2;
  for (let i = 0; i < out.length; i += 1) out[i] = ((up - gx[i] * s - gy[i] * s) / Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i] + 1) - up) / (1 - up);
  return out;
}

/**
 * WHERE HILLS CLOSE ROUND A HOLLOW OR A FLAT TOP, THE GROUND GOES ON UP TO A CREST (Fable, Dec 23, 9:22 pm: on a small island the hills stood as a ring with a flat, bare middle, and read as a crater). A
 * place is inside such a ring when high ground stands off from it in six directions of the eight, and it is itself flat or well below that ground. There the land is raised to their height and on, the further
 * from the ring's inner side the higher, so it is hatched and lit as a crest. In map units, as the ground's own heights are
 */
export function crested(g: Ground): Field {
  const { w, h, k } = g.win, u = g.u, H = g.height, q = Math.max(2, Math.round(4 * u)), cw = Math.ceil(w / q), ch = Math.ceil(h / q), m = cw * ch;
  const z = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) z[i] = H[i] * k;
  const { gx, gy } = slopes(soften(z, w, h, 2.4 * u, z), w, h), top = new Float32Array(m), at = new Int32Array(m);
  for (let cy = 0; cy < ch; cy += 1) for (let cx = 0; cx < cw; cx += 1) { const c = cy * cw + cx; at[c] = Math.min(h - 1, cy * q + (q >> 1)) * w + Math.min(w - 1, cx * q + (q >> 1)); top[c] = H[at[c]]; }
  const WAYS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]], reach = Math.round((56 * u) / q), HILL = 34;
  const inside = new Uint8Array(m), outside = new Uint8Array(m), level = new Float32Array(m);
  for (let cy = 0; cy < ch; cy += 1) for (let cx = 0; cx < cw; cx += 1) {
    const c = cy * cw + cx, i = at[c];
    if (!(g.sea[i] < -4 * u)) continue;
    let hits = 0, sum = 0;
    for (const [dx, dy] of WAYS) {
      const far = dx && dy ? Math.round(reach * Math.SQRT1_2) : reach;
      let most = 0;
      for (let t = 2; t <= far; t += 1) {
        const x = cx + dx * t, y = cy + dy * t;
        if (x < 0 || y < 0 || x >= cw || y >= ch) break;
        if (top[y * cw + x] > most) most = top[y * cw + x];
      }
      if (most > HILL) { hits += 1; sum += most; }
    }
    if (hits < 5) continue;
    const to = Math.min(70, sum / hits), flat = Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i]) < 0.42;
    if (flat ? top[c] > HILL * 0.5 || top[c] < to - 12 : top[c] < to - 16) { inside[c] = 1; level[c] = to; }
  }
  for (let c = 0; c < m; c += 1) outside[c] = inside[c] ? 0 : 1;
  const deep = apart(outside, cw, ch), lift = new Float32Array(m);
  for (let c = 0; c < m; c += 1) if (inside[c]) lift[c] = Math.max(0, level[c] - top[c]) + (0.62 / k) * Math.min(deep[c] * q, 26 * u);
  soften(lift, cw, ch, 1.4, lift);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const fy = clip((y - (q >> 1)) / q, 0, ch - 1), y0 = Math.floor(fy), y1 = Math.min(ch - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x += 1) {
      const fx = clip((x - (q >> 1)) / q, 0, cw - 1), x0 = Math.floor(fx), x1 = Math.min(cw - 1, x0 + 1), tx = fx - x0;
      const a = lift[y0 * cw + x0] + (lift[y0 * cw + x1] - lift[y0 * cw + x0]) * tx, b = lift[y1 * cw + x0] + (lift[y1 * cw + x1] - lift[y1 * cw + x0]) * tx;
      out[y * w + x] = a + (b - a) * ty;
    }
  }
  soften(out, w, h, q * 0.7, out);   // or the small squares it was reckoned on would show in the light
  for (let i = 0; i < w * h; i += 1) out[i] = H[i] > 0 ? H[i] + out[i] : 0;
  return out;
}

/** how far down the sea's floor lies, 0 at the shore to 1: from the distance out, ragged, and in places shoaling again far from land */
export function floorOf(g: Ground): Field {
  const { w, h } = g.win, n = w * h, u = g.u, D = g.sea;
  const n1 = noiseOf(g.win, 150, 4, 611, 6), n2 = noiseOf(g.win, 48, 4, 612, 4), n3 = noiseOf(g.win, 70, 3, 613, 5), dep = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const d = D[i] / u;
    if (!(d > 0)) continue;
    const far = d * (1 + 0.34 * n1[i]) + 11 * n2[i] * rise(8, 50, d) - 74 * rise(0.34, 0.72, n3[i]) * rise(60, 130, d);
    dep[i] = far > 0 ? 1 - fade(far / 118) : 0;
  }
  return soften(dep, w, h, 3 * u, dep);
}

/** a line's dashes, `on` then `off` points along, as far as it goes */
function dashes(ink: Field, w: number, h: number, line: ArrayLike<number>, step: number, on: number, off: number, r: number, op: number): void {
  const { p, t } = evenly(line, step), m = t.length;
  if (t[m - 1] < on * 2) return;
  for (let i = 0; i < m;) {
    if (!(t[i] % (on + off) < on)) { i += 1; continue; }
    let e = i;
    while (e + 1 < m && t[e + 1] % (on + off) < on) e += 1;
    brush(ink, w, h, e > i ? p.subarray(2 * i, 2 * e + 2) : [p[2 * i], p[2 * i + 1]], r, op);
    i = e + 1;
  }
}

/** a filled triangle, its edges smooth: only its own corner of the picture is looked at */
function triangle(img: Img, a: number[], b: number[], c: number[], colour: Ink): void {
  const { w, h } = img, turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (!turn) return;
  const sides = [[a, b], [b, c], [c, a]].map(([p, q]) => { const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.sqrt(dx * dx + dy * dy) || 1, way = turn > 0 ? 1 : -1; return [(-dy / len) * way, (dx / len) * way, ((dy * p[0] - dx * p[1]) / len) * way]; });
  const x1 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x2 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y1 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y2 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = y1; y <= y2; y += 1) for (let x = x1; x <= x2; x += 1) {
    let least = 1e9;
    for (const s of sides) { const d = s[0] * (x + 0.5) + s[1] * (y + 0.5) + s[2]; if (d < least) least = d; }
    put(img, y * w + x, colour, least + 0.5);
  }
}

/** an upright bar from (x0, y0) to (x1, y1), its edges as fine as they fall */
function bar(img: Img, x0: number, y0: number, x1: number, y1: number, colour: Ink, a = 1): void {
  const { w, h } = img;
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, Math.ceil(y1)); y += 1) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, Math.ceil(x1)); x += 1) {
    put(img, y * w + x, colour, a * clip(Math.min(x + 1, x1) - Math.max(x, x0), 0, 1) * clip(Math.min(y + 1, y1) - Math.max(y, y0), 0, 1));
  }
}

/** where the rose may stand: on open water, clear of the edge and of her names, the upper right for choice. Null where no water is wide enough */
function roseSpot(g: Ground, edge: number, r: number, keep: Keep[]): { x: number; y: number; r: number } | null {
  const { w, h } = g.win, step = Math.max(2, Math.round(r / 6));
  let best: { x: number; y: number; r: number } | null = null, top = -1e9;
  for (let y = step; y < h - step; y += step) for (let x = step; x < w - step; x += step) {
    let room = Math.min(g.sea[y * w + x], x - edge, w - edge - x, y - edge, h - edge - y);
    for (const b of keep) { const dx = Math.max(b.x0 - x, 0, x - b.x1), dy = Math.max(b.y0 - y, 0, y - b.y1); room = Math.min(room, Math.sqrt(dx * dx + dy * dy)); }
    const score = Math.min(room, r * 1.5) + (x / w - y / h) * r * 0.4;
    if (room >= r * 0.62 && score > top) { top = score; best = { x: x + 0.5, y: y + 0.5, r: Math.min(r, room / 1.3) }; }
  }
  return best;
}

/** a chart's rose: two rings marked round, a plain star, north a spearhead */
function rose(img: Img, at: { x: number; y: number; r: number }, u: number, colour: Ink, pale: Ink): void {
  const { w, h } = img, { x: cx, y: cy, r: R } = at, q = R / Math.max(1e-6, 74 * u), one = u * q;   // a smaller rose is drawn finer
  const marks = new Float32Array(w * h), reach = Math.ceil(R + 2);
  const ray = (turns: number, from: number, to: number, r: number) => brush(marks, w, h, [cx + from * sin(turns), cy - from * cos(turns), cx + to * sin(turns), cy - to * cos(turns)], r, 1);
  for (let i = 0; i < 360; i += 1) if (i % 2 === 0 || i % 5 === 0) ray(i / 360, R - (i % 10 === 0 ? 7 : i % 5 === 0 ? 4.6 : 2.6) * one, R, Math.max(0.3, 0.375 * one));
  for (let i = 0; i < 128; i += 1) ray(i / 128, R * 0.7 - (i % 16 === 0 ? 6 : i % 4 === 0 ? 4 : 2.2) * one, R * 0.7, Math.max(0.3, 0.375 * one));
  for (let y = Math.max(0, Math.floor(cy - reach)); y <= Math.min(h - 1, Math.ceil(cy + reach)); y += 1) for (let x = Math.max(0, Math.floor(cx - reach)); x <= Math.min(w - 1, Math.ceil(cx + reach)); x += 1) {
    const i = y * w + x, dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
    const ring = Math.max(clip(Math.max(0.55, 0.55 * one) + 0.5 - Math.abs(d - R), 0, 1), clip(Math.max(0.4, 0.4 * one) + 0.5 - Math.abs(d - R * 0.7), 0, 1));
    put(img, i, colour, Math.max(ring, marks[i]));
  }
  const rim = new Float32Array(w * h);
  for (let i = 0; i < 16; i += 1) {
    const turns = i / 16, long = R * (i % 4 === 0 ? 0.62 : i % 2 === 0 ? 0.5 : 0.36), wide = R * (i % 4 === 0 ? 0.075 : i % 2 === 0 ? 0.055 : 0.035);
    const tip = [cx + long * sin(turns), cy - long * cos(turns)], left = [cx + wide * sin(turns - 0.25), cy - wide * cos(turns - 0.25)], right = [cx + wide * sin(turns + 0.25), cy - wide * cos(turns + 0.25)];
    triangle(img, [cx, cy], right, tip, colour);
    triangle(img, [cx, cy], left, tip, pale);
    // the pale half's outline, over what the points before it left
    brush(rim, w, h, [cx, cy, left[0], left[1], tip[0], tip[1], cx, cy], Math.max(0.3, 0.35 * one), 1);
    for (let y = Math.max(0, Math.floor(cy - long - 2)); y <= Math.min(h - 1, Math.ceil(cy + long + 2)); y += 1) for (let x = Math.max(0, Math.floor(cx - long - 2)); x <= Math.min(w - 1, Math.ceil(cx + long + 2)); x += 1) {
      put(img, y * w + x, colour, rim[y * w + x]);
      rim[y * w + x] = 0;
    }
  }
  const y = cy - R - 5 * one;
  triangle(img, [cx, y - 17 * one], [cx + 5 * one, y], [cx, y - 4 * one], colour);
  triangle(img, [cx, y - 17 * one], [cx, y - 4 * one], [cx - 5 * one, y], colour);
}

/** a chart's border: bare paper outside, a scale of black and white bars, a tick to each fifth of a bar, three fine lines */
function border(img: Img, e: number, u: number, bare: Field): void {
  const { w, h } = img;
  for (let y = 0; y < h; y += 1) {
    const inside = y >= e && y < h - e;
    for (let x = 0; x < w; x += 1) {
      if (inside && x >= e && x < w - e) continue;
      const i = y * w + x, v = bare[i];
      img.r[i] = PAPER[0] * v; img.g[i] = PAPER[1] * v; img.b[i] = PAPER[2] * v;
    }
  }
  const a = e - 12 * u, b = e - 5 * u, line = (d: number, wide: number) => {
    const t = Math.max(0.7, wide * u), half = t / 2;
    bar(img, d - half, d - half, w - d + half, d + half, INK); bar(img, d - half, h - d - half, w - d + half, h - d + half, INK);
    bar(img, d - half, d + half, d + half, h - d - half, INK); bar(img, w - d - half, d + half, w - d + half, h - d - half, INK);
  };
  for (const [long, across] of [[w, true], [h, false]] as const) {
    const count = Math.max(2, Math.round((long - 2 * b) / (40 * u))), each = (long - 2 * b) / count;
    for (let i = 0; i < count; i += 1) {
      const from = b + i * each;
      if (i % 2) for (const d of [a + 1.6 * u, (across ? h : w) - b + 1.6 * u]) across ? bar(img, from, d, from + each, d + 3.8 * u, INK) : bar(img, d, from, d + 3.8 * u, from + each, INK);
      for (let j = 1; j < 5; j += 1) {
        const at = b + (i + j / 5) * each, t = Math.max(0.6, 0.7 * u) / 2;
        for (const d of [b, (across ? h : w) - b - 5 * u]) across ? bar(img, at - t, d, at + t, d + 5 * u, INK) : bar(img, d, at - t, d + 5 * u, at + t, INK);
      }
    }
  }
  line(a, 1.6); line(b, 0.8); line(e, 1);
}

export function chart(g: Ground, o: { view?: '3d'; keep?: Keep[] } = {}): Img {
  const { w, h, k } = g.win, n = w * h, u = g.u, deep3 = o.view === '3d', keep = o.keep ?? [];
  const D = g.sea, land = g.dry, lake = g.lake;
  const nz = (size: number, seed: number, q = 3, octaves = 3) => noiseOf(g.win, size, octaves, seed, q);
  const dep = floorOf(g);
  const high = crested(g);
  const steep = new Float32Array(n);
  { const { gx, gy } = slopes(dep, w, h); for (let i = 0; i < n; i += 1) steep[i] = Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i]); }
  const down = CUT.map((c) => past(dep, steep, c));
  // ---- the paper, and on it the water and the land
  const flat = { w, h, k: 1, x0: 0, y0: 0 }, broad = noiseOf(flat, 87, 1, 641, 8), fine = grain(w, h, 642), pap = new Float32Array(n);
  for (let i = 0; i < n; i += 1) pap[i] = 1 + 0.006 * broad[i] + 0.004 * fine[i];
  const img: Img = { w, h, r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) };
  const base = deep3 ? STEPS[0] : PAPER;
  img.r.fill(base[0]); img.g.fill(base[1]); img.b.fill(base[2]);
  if (deep3) {
    down.forEach((a, i) => lay(img, STEPS[i + 1], (p) => a[p]));
    // the floor in the light
    const floor = soften(dep, w, h, 3 * u);
    for (let i = 0; i < n; i += 1) floor[i] *= -95 * u;
    const lit = sun(floor, w, h, 0.6691, 0.7431);
    for (let i = 0; i < n; i += 1) {
      const t = lit[i] * (1 - land[i]);
      if (t < 0) { const v = 1 + 0.34 * Math.max(t, -1); img.r[i] *= v; img.g[i] *= v; img.b[i] *= v; } else put(img, i, [255, 255, 255], 0.2 * Math.min(t, 1));
    }
    // each step shades the one below it and catches the light on its edge; the land stands over them all
    const stand = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { let v = land[i]; for (const a of down) v += 1 - a[i]; stand[i] = v; }
    const near = soften(moved(stand, w, h, 2.2 * u), w, h, 2 * u), far = soften(moved(stand, w, h, 5.5 * u), w, h, 5.5 * u), rim = moved(stand, w, h, 1.2 * u);
    for (let i = 0; i < n; i += 1) {
      const sea = 1 - land[i];
      if (!(sea > 0)) continue;
      const v = 1 - (0.3 * clip(near[i] - stand[i], 0, 1) + 0.16 * clip(far[i] - stand[i], 0, 1)) * sea;
      img.r[i] *= v; img.g[i] *= v; img.b[i] *= v;
      put(img, i, [255, 255, 255], 0.55 * clip(stand[i] - rim[i], 0, 1) * sea);
    }
    const one = soften(moved(land, w, h, 4.6 * u), w, h, 3.6 * u), two = soften(moved(land, w, h, 11 * u), w, h, 10 * u);
    for (let i = 0; i < n; i += 1) { const v = 1 - (0.42 * one[i] + 0.26 * two[i]) * (1 - land[i]); img.r[i] *= v; img.g[i] *= v; img.b[i] *= v; }
    // the land in soft light, its shore standing a little proud
    const rise6 = new Float32Array(n);
    for (let i = 0; i < n; i += 1) rise6[i] = clip(-D[i], 0, 6 * u);
    soften(rise6, w, h, 1.2 * u, rise6);
    const zl = new Float32Array(n);
    for (let i = 0; i < n; i += 1) zl[i] = high[i] * k * 0.62 + rise6[i] * 0.9;
    const tone = sun(zl, w, h, 0.6428, 0.766);
    for (let i = 0; i < n; i += 1) {
      if (!(land[i] > 0)) continue;
      const t = tone[i], dark = 0.62 * clip(-t, 0, 1), light = 0.42 * clip(t, 0, 1);
      let r = BUFF[0] * (1 - dark * (1 - UMBER[0] / 255)), gr = BUFF[1] * (1 - dark * (1 - UMBER[1] / 255)), b = BUFF[2] * (1 - dark * (1 - UMBER[2] / 255));
      r += (255 - r) * light; gr += (255 - gr) * light; b += (255 - b) * light;
      put(img, i, [r, gr, b], land[i]);
    }
    const dry1 = new Float32Array(n);
    for (let i = 0; i < n; i += 1) dry1[i] = 1 - lake[i];
    const shade = soften(moved(dry1, w, h, 3 * u), w, h, 2.4 * u);
    for (let i = 0; i < n; i += 1) { if (!(lake[i] > 0)) continue; put(img, i, STEPS[1], lake[i]); const v = 1 - 0.4 * shade[i] * lake[i]; img.r[i] *= v; img.g[i] *= v; img.b[i] *= v; }
  } else {
    lay(img, SHOAL2, (i) => (1 - down[1][i]) * (1 - land[i]));
    lay(img, SHOAL, (i) => (1 - down[0][i]) * (1 - land[i]));
    // a strip of green along the shore, ragged
    const n40 = nz(40, 631);
    lay(img, GREEN, (i) => { const d = D[i] / u; return d < 9 && d > -1 ? clip(3 * Math.sqrt(clip(1 - Math.max(d, 0) / (4.2 * Math.max(0.25, 1 + 0.8 * n40[i])), 0, 1)), 0, 1) * (1 - land[i]) : 0; });
    lay(img, BUFF, (i) => land[i]);
    lay(img, SHOAL, (i) => lake[i]);
  }
  for (let i = 0; i < n; i += 1) { img.r[i] *= pap[i]; img.g[i] *= pap[i]; img.b[i] *= pap[i]; }

  // ---- the pen
  const ink = new Float32Array(n);
  const lines = (field: Field, level: number): Float32Array[] => levels(field, w, h, level).map((c) => c.map((v) => v + 0.5));
  if (!deep3) {
    // a line to each step of the floor, each with its own dashes
    CUT.forEach((c, i) => { const [on, off, r] = DASH[i]; for (const l of lines(dep, c)) dashes(ink, w, h, l, Math.max(0.7, 1.1 * u), on * u, off * u, Math.max(0.3, r * u), 0.62); });
    // sand: dots, closest at the water's edge
    const n80 = nz(80, 621), sand = new Float32Array(n), mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) {
      const s = (1 - land[i]) > 0.5 ? clip(1 - dep[i] / (CUT[0] * 1.02), 0, 1) : 0;
      sand[i] = s * Math.sqrt(s) * (0.35 + 0.65 * rise(-0.5, 0.5, n80[i]));
      mask[i] = sand[i] > 0.03 ? 1 : 0;
    }
    const pts = spread(mask, w, h, Math.max(1.5, 2.7 * u), 61);
    for (let p = 0; p < pts.length; p += 2) {
      const i = clip(Math.floor(pts[p + 1]), 0, h - 1) * w + clip(Math.floor(pts[p]), 0, w - 1);
      if (chance(62, p, 1) < sand[i] * 1.25) brush(ink, w, h, [pts[p], pts[p + 1]], Math.max(0.3, (0.36 + 0.16 * chance(63, p, 1)) * u), 0.74);
    }
  }
  // the hills: short strokes downhill, set in rows along the land's own levels, plain near the coast and fainter the further in
  {
    const z = new Float32Array(n);
    for (let i = 0; i < n; i += 1) z[i] = high[i] * k;
    soften(z, w, h, 1.4 * u, z);
    const zs = soften(z, w, h, 1.6 * u), { gx, gy } = slopes(zs, w, h), sl = slopes(z, w, h);
    const gap = Math.max(1.6, 4.4 * u), base6 = gap * 1.6, thin = Math.max(1.5, 2.9 * u), cols = Math.ceil(w / thin) + 1, taken = new Int32Array(cols * (Math.ceil(h / thin) + 1)).fill(-1);
    const strength = deep3 ? 0.55 : 1, cell = 2, pts = new Float32Array(10), rad = new Float32Array(5);
    for (let y = 0; y + cell < h; y += cell) for (let x = 0; x + cell < w; x += cell) {
      const o = y * w + x, a = z[o], b = z[o + cell], c = z[o + cell * w + cell], d = z[o + cell * w];
      const low = Math.min(a, b, c, d), high = Math.max(a, b, c, d);
      for (let j = Math.max(0, Math.ceil((low - base6) / gap)); base6 + j * gap <= high; j += 1) {
        // one stroke to each small square of the sheet for each level that crosses it
        const sx = x + cell / 2 + (chance(65, x, y + j) - 0.5) * cell, sy = y + cell / 2 + (chance(66, x + j, y) - 0.5) * cell;
        const at = clip(Math.floor(sy), 0, h - 1) * w + clip(Math.floor(sx), 0, w - 1);
        const key = Math.floor(clip(sy, 0, h - 1) / thin) * cols + Math.floor(clip(sx, 0, w - 1) / thin);
        if (taken[key] === j) continue;
        taken[key] = j;
        const slope = Math.sqrt(sl.gx[at] * sl.gx[at] + sl.gy[at] * sl.gy[at]), weight = rise(0.26, 0.85, slope) * land[at];
        if (!(weight > 0.08)) continue;
        const inland = -D[at] / u, vis = (0.3 + 0.7 * (1 - rise(120, 430, inland))) * strength;
        let px = sx, py = sy, count = 0;
        const step = Math.max(0.8, 1.4 * u);
        for (let s = 0; s < 5; s += 1) {
          const i = clip(Math.floor(py), 0, h - 1) * w + clip(Math.floor(px), 0, w - 1), m = Math.sqrt(gx[i] * gx[i] + gy[i] * gy[i]);
          if (m < 0.015) break;
          pts[2 * count] = px; pts[2 * count + 1] = py; rad[count] = Math.max(0.25, (0.38 - 0.07 * s) * u); count += 1;
          px -= (gx[i] / m) * step; py -= (gy[i] / m) * step;
        }
        if (count > 1) brush(ink, w, h, pts.subarray(0, 2 * count), rad.subarray(0, count), vis * 0.5);
      }
    }
  }
  // the coast is the one heavy line; rivers and lakes in the same hand
  for (const c of lines(D, 0)) { const { p, t } = evenly(c, Math.max(0.8, 1.4 * u)); if (t[t.length - 1] > 10 * u) brush(ink, w, h, p, Math.max(0.5, (deep3 ? 0.6 : 0.86) * u), deep3 ? 0.7 : 0.96); }
  if (g.lines.lakes.length) for (const c of lines(g.mere, 0)) brush(ink, w, h, evenly(c, Math.max(0.8, 1.4 * u)).p, Math.max(0.45, 0.66 * u), 0.92);
  // ---- rivers: two banks and a wash between them
  const wet = new Float32Array(n), bank = new Float32Array(n);
  for (const r of g.rivers) {
    const m = r.at.length >> 1, w0 = 0.6 + 0.1 * (r.from - 1), w1 = 3 + 1.1 * (r.to - 1), outer = new Float32Array(m), inner = new Float32Array(m);
    for (let i = 0; i < m; i += 1) {
      const wide = w0 + (w1 - w0) * (i / Math.max(1, m - 1));
      outer[i] = Math.max(0.75, (wide / 2 + 0.55) * u); inner[i] = Math.max(0, (wide / 2 - 0.06) * u);
    }
    brush(bank, w, h, r.at, outer, 1);
    if (inner[m - 1] > 0.3) brush(wet, w, h, r.at, inner, 1);
  }
  for (let i = 0; i < n; i += 1) {
    if (!(bank[i] > 0 || wet[i] > 0)) continue;
    const shore = clip(1.6 * u - D[i], 0, 1), open = wet[i] * shore;
    ink[i] = Math.max(ink[i] * (1 - open), bank[i] * shore * (1 - open) * 0.9);
    put(img, i, deep3 ? STEPS[0] : SHOAL, open);
  }
  // ---- woods and marsh, by a chart's own small signs: a cluster of open curls, a tuft on a level line (they come in when the land has them)
  const beds = new Float32Array(n);   // no sign stands on a stream
  if (g.woods || g.marsh) for (const r of g.rivers) brush(beds, w, h, r.at, (4.6 + 0.6 * (r.to - 1)) * u, 1);
  const signs = (where: Field | null, least: number, gap: number, seed: number, draw: (x: number, y: number) => void) => {
    if (!where) return;
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) mask[i] = where[i] > least && D[i] < -3 * u && !(lake[i] > 0) && beds[i] < 0.5 ? 1 : 0;
    const pts = spread(mask, w, h, Math.max(2, gap * u), seed);
    for (let p = 0; p < pts.length; p += 2) draw(pts[p], pts[p + 1]);
  };
  signs(g.woods, 0.4, 9.2, 71, (x, y) => {
    const a = chance(72, Math.floor(x), Math.floor(y));
    for (let t = 0; t < 3; t += 1) {
      const from = a + (t * 2.1) / TURN, R = (2.4 + 0.5 * chance(72, Math.floor(y), t)) * u, cx = x + cos(from + 1.05 / TURN) * R * 0.55, cy = y + sin(from + 1.05 / TURN) * R * 0.55;
      const curl: number[] = [];
      for (let s = 0; s < 8; s += 1) { const th = from + (0.25 + (1.75 * s) / 7) / TURN; curl.push(cx + cos(th) * R * 0.75, cy + sin(th) * R * 0.75); }
      brush(ink, w, h, curl, Math.max(0.3, 0.28 * u), deep3 ? 0.62 : 0.8);
    }
  });
  signs(g.marsh, 0.45, 10.5, 73, (x, y) => {
    const r = Math.max(0.3, 0.26 * u);
    brush(ink, w, h, [x - 4.4 * u, y, x + 4.4 * u, y], r, 0.8);
    for (const [dx, tall] of [[-1.8, 3.2], [0, 4.6], [1.8, 3.2]]) brush(ink, w, h, [x + dx * 0.5 * u, y, x + dx * u, y - tall * u], r, 0.8);
  });
  // ---- her names stay clear
  if (keep.length) {
    const clear = new Float32Array(n);
    for (const b of keep) for (let y = Math.max(0, Math.floor(b.y0 + u)), y2 = Math.min(h - 1, Math.ceil(b.y1 - u)); y <= y2; y += 1) for (let x = Math.max(0, Math.floor(b.x0 - 2 * u)), x2 = Math.min(w - 1, Math.ceil(b.x1 + 2 * u)); x <= x2; x += 1) clear[y * w + x] = 1;
    soften(clear, w, h, 1.5 * u, clear);
    for (let i = 0; i < n; i += 1) ink[i] *= 1 - 0.97 * clip(clear[i] * 1.25, 0, 1);
  }
  // ---- lines from the rose, over the water only; the rose itself is drawn on top
  const e = Math.max(10, Math.round(34 * u)), spot = roseSpot(g, e, 74 * u, keep);
  if (spot && !deep3) {
    const rays = new Float32Array(n), far = Math.sqrt(w * w + h * h), piece = 24;
    for (let i = 0; i < 32; i += 1) {
      const dx = sin(i / 32), dy = -cos(i / 32);
      for (let s = 0; s < far; s += piece) {
        const ax = spot.x + dx * s, ay = spot.y + dy * s, bx = spot.x + dx * (s + piece), by = spot.y + dy * (s + piece);
        if (Math.min(ax, bx) > w || Math.max(ax, bx) < 0 || Math.min(ay, by) > h || Math.max(ay, by) < 0) continue;
        brush(rays, w, h, [ax, ay, bx, by], Math.max(0.25, 0.24 * u), 1);
      }
    }
    for (let i = 0; i < n; i += 1) if (rays[i] > 0) put(img, i, INK, 0.3 * rays[i] * clip(D[i] / (6 * u), 0, 1) * (1 - lake[i]));
  }
  lay(img, INK, (i) => (ink[i] > 0 ? 0.92 * Math.min(ink[i], 1) : 0));
  border(img, e, u, pap);
  if (spot) rose(img, spot, u, deep3 ? PALE : MAGENTA, deep3 ? STEPS[5] : PAPER);
  return img;
}

/** the look, as the worker asks for it: her land's ground and what she chose, in; the picture's bytes out */
export const chartPicture = (g: Ground, c: Choices): Uint8ClampedArray => bytes(chart(g, c));
