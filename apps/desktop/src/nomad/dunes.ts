// NOMAD'S LAND (Nick, Dec 25, 4:35 am, of the picture this draws: "So much better on the background"). A dune sea drawn once by following light (fable-orders/nomad-redraw/dunes.c), carried as pictures; the
// night sky, the stars and her walk are painted here from the same recipe. Nothing here runs while she types: the layer (duneRoom.ts) paints when it opens, when the window or the room changes, when the
// hour has moved and she is not writing, and at her pause only the one new star or mark her words have earned.
//   NIGHT  a sky that follows the hour, painted a row at a time in linear light with the finest grain in it (a gradient this dark shows bands without), and in FRONT of her Page's foot the land.
//   DAY    the land under her words, its clear pan as wide as her Page (three widths), the hour a warmth laid over it.
//   HER WRITING CHANGES IT: her words bring out stars by night and leave one row of marks by day. It never ends, it slows. All of it is read from her word count; nothing is kept.
import DUNES from './dunes.json';

const LAND = DUNES;

export type RGB = [number, number, number];
export interface Calm { x0: number; y0: number; x1: number; y1: number; keep: number }   // a place stars stay clear of; keep: how much of a star is left there (0 none)
interface DayPic { w: number; h: number }
/** Her walk over one width of the day's land (nomad/walk/<w>.json; its picture is public/brand/nomad/land/walk-<w>.webp): where that picture lies on the land's, and each mark, near to far: x, y, half along, half across, and how it lies. */
export interface Way { box: number[]; marks: number[][] }
interface NightPic { w: number; h: number; top: number }

const lin1 = (c: number): number => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lin = (h: string): RGB => [1, 3, 5].map((i) => lin1(parseInt(h.slice(i, i + 2), 16))) as RGB;
const srgb = (v: number): number => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];
const mix = (a: number[], b: number[], t: number): number[] => a.map((v, i) => v + (b[i] - v) * t);

// ---------------------------------------------------------------- how much of it her words have brought
export const starsFor = (words: number): number => Math.floor(1000 * (1 - Math.exp(-Math.max(0, words) / 100000)));
export const marksFor = (words: number, all: number): number => Math.floor(all * (1 - Math.exp(-Math.max(0, words) / 12000)));

// ---------------------------------------------------------------- the hour
// the glow on the horizon: a tight band, a low one over it and a wide one, each its color and its strength (NOMAD's table, Dec 25). Dusk is bright in the tight band alone, which lies lower than her
// cursor ever stands, so that her words hold 7 to 1 down to 84 percent of the height. From half past eight to ten it is the picture Nick approved.
type GlowKey = [minute: number, tight: string, a: number, low: string, b: number, wide: string, c: number];
const GLOW: GlowKey[] = [
  [1140, '#FF8A3C', 0.72, '#AC341C', 0.31, '#6A1916', 0.30],   // dusk: red-orange
  [1230, '#E0702E', 0.62, '#A8341A', 0.40, '#6E1A16', 0.34],
  [1320, '#E0702E', 0.62, '#A8341A', 0.40, '#6E1A16', 0.34],
  [1440, '#8E2A1C', 0.50, '#741C16', 0.36, '#4E1214', 0.34],   // midnight: deep red
  [1590, '#5E1C2C', 0.44, '#4A1424', 0.36, '#341020', 0.36],
  [1700, '#8A5AA6', 0.42, '#4C2650', 0.36, '#33152C', 0.36],   // before dawn: a thread of violet
  [1770, '#A878A8', 0.52, '#5C3058', 0.38, '#3A1A30', 0.36],
];
// the land under it: the picture's own light, dimmer as the glow goes
const LIT: [number, number][] = [[1140, 1], [1320, 1], [1440, 0.74], [1590, 0.63], [1700, 0.70], [1770, 0.83]];
// the day's warmth, laid over the picture: peach at dawn, none at noon, amber late
const WARM: [number, RGB][] = [[330, [252, 233, 222]], [390, [255, 239, 229]], [480, [255, 248, 240]], [720, [255, 255, 255]], [900, [255, 251, 243]], [1020, [254, 242, 220]], [1100, [251, 232, 208]], [1140, [247, 223, 201]]];

const nightMinute = (m: number): number => { const t = ((m % 1440) + 1440) % 1440; return t >= 1140 ? t : t <= 330 ? t + 1440 : 1770 - ((t - 330) / 810) * 630; };   // night chosen by day: from violet back to dusk, slowly
const dayMinute = (m: number): number => { const t = ((m % 1440) + 1440) % 1440; if (t >= 330 && t <= 1140) return t; const n = t > 1140 ? t : t + 1440; return 1140 - ((n - 1140) / 630) * 810; };
function keyed<K extends [number, ...unknown[]], V>(keys: K[], m: number, at: (a: K, b: K, t: number) => V): V {
  if (m <= keys[0][0]) return at(keys[0], keys[0], 0);
  for (let i = 1; i < keys.length; i += 1) if (m <= keys[i][0]) return at(keys[i - 1], keys[i], (m - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
  const z = keys[keys.length - 1]; return at(z, z, 0);
}
export const glowAt = (minutes: number): [RGB, RGB, RGB] => keyed(GLOW, nightMinute(minutes), (a, b, t) => ([[1, 2], [3, 4], [5, 6]] as const).map(([h, k]) => mix(mul(lin(a[h] as string), a[k] as number), mul(lin(b[h] as string), b[k] as number), t)) as [RGB, RGB, RGB]);
export const litAt = (minutes: number): number => keyed(LIT, nightMinute(minutes), (a, b, t) => a[1] + (b[1] - a[1]) * t);
export const warmAt = (minutes: number): RGB => keyed(WARM, dayMinute(minutes), (a, b, t) => mix(a[1], b[1], t) as RGB);

// ---------------------------------------------------------------- which picture, and how it lies on the window
export const dayPic = (w: number): DayPic => (LAND.day as DayPic[])[w >= 2200 ? 2 : w >= 1650 ? 1 : 0];
export const nightPic = (w: number): NightPic => (LAND.night as NightPic[])[w >= 1650 ? 1 : 0];
export interface Lie { k: number; x: number; y: number }
/** THE NIGHT'S LAND STANDS LOWER (Nick, Dec 30, 6:49 am: "wondering if the horizon in night mode on Nomad should be lowered by 10-20% to make more space for the page text"; Fable, 6:52 am, e): the picture goes down past the window's
 *  foot by this share of its height, and all that stands on it or over it with it: the horizon, the glow, her stars' lowest place. TEST-ONLY PIN: window.__nomadLow, for the two frames he is shown. */
const pinned = (globalThis as unknown as { __nomadLow?: number }).__nomadLow;
export const NIGHT_LOW = typeof pinned === 'number' ? pinned : 0.08;
/** It covers the window: by day hung from the top (the horizon high), by night stood on the foot (the horizon low). */
export function lie(pic: { w: number; h: number }, W: number, H: number, from: 'top' | 'foot'): Lie { const k = Math.max(W / pic.w, H / pic.h); return { k, x: (W - pic.w * k) / 2, y: from === 'top' ? 0 : H - pic.h * k + NIGHT_LOW * H }; }
const HOR = 0.905;   // where the horizon stands in the night picture
const SUN = 0.55;   // and where along it the light is
export const nightHorizon = (W: number, H: number): number => { const p = nightPic(W), l = lie(p, W, H, 'foot'); return (l.y + HOR * p.h * l.k) / H; };

// ---------------------------------------------------------------- the night sky, in linear light
const NIGHT = { top: lin('#070405'), mid: lin('#130607'), low: lin('#2B0A0B'), up: [0.035, 0.12, 0.34] as [number, number, number] };   // (its steps toward morning: nomad/lights.ts, DAWN)
const STEPS = 8192;
let table: Float32Array | null = null;   // linear to 0..255, indexed by the square root so that the darkest tones have the most steps
const tone = (): Float32Array => { if (!table) { table = new Float32Array(STEPS + 1); for (let i = 0; i <= STEPS; i += 1) table[i] = srgb((i / STEPS) ** 2) * 255; } return table; };
let grain: Float32Array | null = null;
const GRAIN = 256;
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const noise = (): Float32Array => { if (!grain) { const r = rng(71); grain = new Float32Array(GRAIN * GRAIN); for (let i = 0; i < grain.length; i += 1) grain[i] = (r() + r() - 1) * 0.9 + 0.5; } return grain; };

/** Rows y0 to y1 of the sky, W x H pixels in all, into `out` (RGBA, those rows only). */
export function skyRows(out: Uint8ClampedArray, W: number, H: number, y0: number, y1: number, horizon: number, glow: [RGB, RGB, RGB], sky: { top: RGB; mid: RGB; low: RGB; up: [number, number, number] } = NIGHT, sunX = SUN): void {
  const T = tone(), N = noise(), asp = W / H;
  const g1 = new Float32Array(W), g2 = new Float32Array(W), g3 = new Float32Array(W);
  for (let x = 0; x < W; x += 1) { const dx = (x / W - sunX) * asp; g1[x] = Math.exp(-((dx / 1.05) ** 2)); g2[x] = Math.exp(-((dx / 1.35) ** 2)); g3[x] = Math.exp(-((dx / 1.7) ** 2)); }
  for (let y = y0; y < y1; y += 1) {
    const e = Math.min(1, Math.max(0, (horizon - y / H) / horizon));
    const p = Math.exp(-e * 3.1), q = Math.exp(-e * 1.2), v1 = Math.exp(-e / sky.up[0]), v2 = Math.exp(-e / sky.up[1]), v3 = Math.exp(-e / sky.up[2]);
    const base = [0, 1, 2].map((i) => sky.low[i] * p + sky.mid[i] * (1 - p) * q + sky.top[i] * (1 - q));
    const a = glow.map((c, j) => mul(c, [v1, v2, v3][j]));
    let o = (y - y0) * W * 4;
    // each row's grain starts somewhere else in the tile, so that no tile is seen
    const shift = (y * 97) % GRAIN, row = (y % GRAIN) * GRAIN;
    for (let x = 0; x < W; x += 1) {
      const n = N[row + ((x + shift) % GRAIN)];
      for (let i = 0; i < 3; i += 1) out[o + i] = T[Math.min(STEPS, (Math.sqrt(base[i] + a[0][i] * g1[x] + a[1][i] * g2[x] + a[2][i] * g3[x]) * STEPS) | 0)] + n - 0.5;
      out[o + 3] = 255; o += 4;
    }
  }
}

// ---------------------------------------------------------------- the stars
export interface Star { x: number; y: number; f: number; t: number; c?: number[] }   // 0..1 across and down to the horizon; how bright; how warm, or a color of its own (linear)
export const hueOf = (hex: string): number[] => lin(hex);
export const seedOf = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const SLOPE = 0.42;
/** The faint ones that are always there, the same over every Page. */
export function always(n = 2600): Star[] {
  const r = rng(5), out: Star[] = [];
  for (let i = 0; i < n; i += 1) { const x = r(), y = r() ** 1.12, m = 1.1 + Math.log10(1 + r() * (10 ** (SLOPE * 6) - 1)) / SLOPE, t = r(); out.push({ x, y, f: 10 ** (-0.4 * m) * 0.62, t }); }
  return out;
}
export const DUST = 7;   // with each star her words bring out, this many more of the faintest
/** Star k of her Page and its dust: many faint, few bright, by chance but always the same. */
export function hers(seed: number, k: number): Star[] {
  const r = rng(seed + Math.imul(k + 1, 2654435761)), out: Star[] = [{ x: r(), y: r() ** 1.12, f: Math.min(0.83, 0.04 * (1 - r()) ** (-1 / 1.08)), t: r() }];
  for (let i = 0; i < DUST; i += 1) out.push({ x: r(), y: r() ** 1.12, f: Math.min(0.04, 0.005 * (1 - r()) ** (-1 / 1.08)), t: r() });
  return out;
}
const WHITE: RGB = [1, 0.95, 0.89], WARMC: RGB = [1, 0.8, 0.62], COOL: RGB = [0.8, 0.89, 1];
/** One star, added to what is there. `dpr`: the canvas's pixels to one of the window's. */
export function drawStar(ctx: CanvasRenderingContext2D, scratch: CanvasRenderingContext2D, s: Star, W: number, H: number, horizon: number, dpr: number, keep: (x: number, y: number) => number, glow = 1): boolean {
  const x = s.x * W, y = s.y * horizon * H;
  const up = Math.min(1, Math.max(0, (horizon * H - y) / (horizon * H)));
  const f = s.f * (1 - Math.exp(-up / 0.13)) ** 1.5;   // paler and fewer toward the glow
  if (f < 0.0006) return false;
  const k = keep(x, y);
  if (k <= 0.002) return false;
  const w = Math.abs(s.t - 0.5) * 2, c = s.c ?? mix(WHITE, s.t < 0.5 ? WARMC : COOL, w);
  const sg = (0.62 + 0.36 * Math.sqrt(Math.min(1, f * 1.6))) * dpr, a = Math.min(f * k * 1.55, 1.6), halo = f > 0.22;
  const R = Math.ceil(halo ? 26 * dpr : 4 * sg) + 1, D = R * 2 + 1;
  const im = scratch.createImageData(D, D), d = im.data, T = tone();
  const h1 = 0.024 * Math.min(1.2, f) * k * glow, h2 = 0.0045 * Math.min(1.2, f) * k * glow, q1 = 2 * (3.4 * dpr) ** 2, q2 = 2 * (8 * dpr) ** 2, q0 = 2 * sg * sg;
  for (let j = 0, o = 0; j < D; j += 1) for (let i = 0; i < D; i += 1, o += 4) {
    const r2 = (i - R) ** 2 + (j - R) ** 2; let v = a * Math.exp(-r2 / q0); if (halo) v += h1 * Math.exp(-r2 / q1) + h2 * Math.exp(-r2 / q2);
    for (let n = 0; n < 3; n += 1) d[o + n] = T[Math.min(STEPS, (Math.sqrt(Math.min(1, v * c[n])) * STEPS) | 0)];
    d[o + 3] = 255;
  }
  scratch.putImageData(im, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(scratch.canvas, 0, 0, D, D, Math.round(x * dpr) - R, Math.round(y * dpr) - R, D, D);
  ctx.globalCompositeOperation = 'source-over';
  return true;
}

/** How much of a star is left at a point: none behind her words, little behind the names, the signs and the rail. All in the window's pixels. */
export function keeper(page: { l: number; r: number; t: number } | null, calm: Calm[]): (x: number, y: number) => number {
  const st = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  return (x, y) => {
    let k = 1;
    if (page) { const w = page.r - page.l, a = page.l + w * 0.06, b = page.r - w * 0.06; k *= 1 - st(a - w * 0.15, a + w * 0.027, x) * (1 - st(b - w * 0.027, b + w * 0.15, x)) * st(page.t - 64, page.t + 46, y); }
    for (const c of calm) k *= 1 - (1 - c.keep) * st(c.x0 - 34, c.x0 - 4, x) * (1 - st(c.x1 + 4, c.x1 + 34, x)) * st(c.y0 - 26, c.y0 - 2, y) * (1 - st(c.y1 + 2, c.y1 + 26, y));
    return k;
  };
}
