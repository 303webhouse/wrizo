// MACHINA IN 3D (MAPS; Fable, Dec 24, 6:14 am; the Wrizors' picture of it, ways.py, card and machina3d): her own contour lines stand up, as a model cut from stacked card and lit from the upper left. The sheets are the
// contours Machina's 2D draws (TUTOR-B's draw.ts: its heights, its levels, its shore, its sway), so turning to 3D moves nothing. The sea is four steps down in blue-grey card, a lake a hole two sheets deep, every
// fourth sheet thicker; woods are small pale balls with a shadow, a marsh its reeds, a river has a pale lip. The grid, its letters and numbers, north and the neat line are not drawn here: the page lays them on top
// with Machina's own code (cardSheet.ts), so they stand exactly where the lines have them. Pure, as hex.ts is: no screen, no clock, no dice but land.ts's, only plus, minus, times, divide and square root.
import { streamsLeft, MARSH, WOODS } from '../../land/cover';
import { noise, W, H, SEA, type Land } from '../../land/land';
import { linesOf, swayed, type River } from '../../land/lines';
import { coverOf } from '../draw';
import { clip, fill, grain, specks, type Field, type Win } from '../field';
import { dryIn, inWindow, offshore, SHEET_H, SHEET_W } from '../ground';
import { brush, bytes, hazy, rgb, type Img, type Ink } from './pen';

/** the heights are read this many times finer than they are kept, and a contour stands at these heights over the sea: draw.ts's own, both of them (map-machina-3d-unit keeps them the same) */
export const FINE = 4;
export const LEVELS = [12, 27, 43, 57, 69, 79, 88, 96, 103, 110, 117, 123, 129, 135, 141, 147].map((v) => SEA + v);
const FW = (W - 1) * FINE + 1, FH = (H - 1) * FINE + 1;

interface Card {
  /** the deepest sea, its four steps up to the shore, the lowest land, the highest, the step round a lake */ deep: Ink; sea: readonly Ink[]; low: Ink; high: Ink; step: Ink;
  /** what a lit edge takes, how much of it, how much darker a shadow falls than by day */ lit: Ink; light: number; dark: number;
  lip: Ink; lipOf: number; river: Ink; core: Ink; marsh: Ink; ball: readonly [Ink, Ink, Ink]; shadow: Ink;
}
const DAY: Card = {
  deep: rgb('#BECCD5'), sea: [rgb('#C9D6DE'), rgb('#D2DEE5'), rgb('#DBE5EB'), rgb('#E3EBF0')], low: rgb('#F1F2F1'), high: rgb('#FFFFFF'), step: rgb('#DBE5EB'),
  lit: rgb('#FFFFFF'), light: 0.75, dark: 1, lip: rgb('#FFFFFF'), lipOf: 0.8, river: rgb('#4F7A98'), core: rgb('#86ABC4'), marsh: rgb('#5C86A4'), ball: [rgb('#FFFFFF'), rgb('#D3DBD0'), rgb('#8E9C8A')], shadow: rgb('#33404A'),
};
/** on a dark page, where her ink is light: Machina's own night colours (draw.ts, BY_NIGHT) */
const NIGHT: Card = {
  deep: rgb('#111920'), sea: [rgb('#151E26'), rgb('#19242D'), rgb('#1E2A34'), rgb('#23303B')], low: rgb('#2A323A'), high: rgb('#4A555F'), step: rgb('#232F39'),
  lit: rgb('#97A5B0'), light: 0.5, dark: 1.9, lip: rgb('#C4D3DC'), lipOf: 0.3, river: rgb('#5F8CAE'), core: rgb('#8FB6D0'), marsh: rgb('#5F8CAE'), ball: [rgb('#A9BBA6'), rgb('#5F735F'), rgb('#2C3A2F')], shadow: rgb('#05080B'),
};

const aa = (d: number): number => (d < -0.5 ? 0 : d > 0.5 ? 1 : d + 0.5);

// ---- the heights, as draw.ts has them: a cubic spline FINE times finer, then each point the average of its neighbours ----
function finer(z: Uint8Array): Float32Array {
  const spline = (t: number): number[] => [((1 - t) * (1 - t) * (1 - t)) / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6, (t * t * t) / 6];
  const weights = Array.from({ length: FINE }, (_, k) => spline(k / FINE));
  const across = new Float32Array(FW * H), out = new Float32Array(FW * FH);
  for (let y = 0; y < H; y += 1) for (let fx = 0; fx < FW; fx += 1) {
    const x = (fx / FINE) | 0, w = weights[fx % FINE], row = y * W;
    across[y * FW + fx] = w[0] * z[row + Math.max(0, x - 1)] + w[1] * z[row + x] + w[2] * z[row + Math.min(W - 1, x + 1)] + w[3] * z[row + Math.min(W - 1, x + 2)];
  }
  for (let fy = 0; fy < FH; fy += 1) {
    const y = (fy / FINE) | 0, w = weights[fy % FINE];
    const a = Math.max(0, y - 1) * FW, b = y * FW, c = Math.min(H - 1, y + 1) * FW, d = Math.min(H - 1, y + 2) * FW;
    for (let fx = 0; fx < FW; fx += 1) out[fy * FW + fx] = w[0] * across[a + fx] + w[1] * across[b + fx] + w[2] * across[c + fx] + w[3] * across[d + fx];
  }
  return out;
}
function calm(f: Float32Array, r: number): Float32Array {
  const half = new Float32Array(f.length), out = new Float32Array(f.length);
  const run = (from: Float32Array, to: Float32Array, start: number, step: number, n: number) => {
    const at = (k: number) => from[start + Math.max(0, Math.min(n - 1, k)) * step];
    let sum = 0;
    for (let k = -r; k <= r; k += 1) sum += at(k);
    for (let i = 0; i < n; i += 1) { to[start + i * step] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); }
  };
  for (let y = 0; y < FH; y += 1) run(f, half, y * FW, 1, FW);
  for (let x = 0; x < FW; x += 1) run(half, out, x, FW, FH);
  return out;
}

/** a contour round a few steps is a wrinkle, not a hill: draw.ts drops such a line, and so no such sheet is cut here (nor a hole as small in a sheet) */
function smoothed(f: Float32Array): Float32Array {
  const mask = new Uint8Array(FW * FH);
  for (const L of LEVELS) {
    let any = false;
    for (let i = 0; i < f.length; i += 1) { mask[i] = f[i] >= L ? 1 : 0; any = any || mask[i] === 1; }
    if (!any) break;
    const was = mask.slice();
    if (!(specks(mask, FW, FH, 1, 30) + specks(mask, FW, FH, 0, 30))) continue;
    for (let i = 0; i < f.length; i += 1) if (mask[i] !== was[i]) f[i] = mask[i] ? L + 3 : L - 3;
  }
  return f;
}

/** the heights at every point of the picture: draw.ts sways every line a little off its grid, so each point is read from where its line would have come */
function heightsIn(land: Land, win: Win): Field {
  const fine = smoothed(calm(finer(land.z), 2)), back = new Float32Array(FW * FH);
  for (let fy = 0; fy < FH; fy += 1) for (let fx = 0; fx < FW; fx += 1) {
    const gx = fx / FINE, gy = fy / FINE, [sx, sy] = swayed(gx, gy);
    const qx = clip(gx - (sx * (W - 1) - gx), 0, W - 1) * FINE, qy = clip(gy - (sy * (H - 1) - gy), 0, H - 1) * FINE;
    const i = Math.min(FW - 2, Math.floor(qx)), j = Math.min(FH - 2, Math.floor(qy)), a = j * FW + i, tx = qx - i, ty = qy - j;
    const top = fine[a] + (fine[a + 1] - fine[a]) * tx, foot = fine[a + FW] + (fine[a + FW + 1] - fine[a + FW]) * tx;
    back[fy * FW + fx] = top + (foot - top) * ty;
  }
  const { w, h, k, x0, y0 } = win, out = new Float32Array(w * h), ax = new Int32Array(w), bx = new Float32Array(w);
  for (let px = 0; px < w; px += 1) { const q = clip((x0 + (px + 0.5) / k) / SHEET_W, 0, 1) * (FW - 1), i = Math.min(FW - 2, Math.floor(q)); ax[px] = i; bx[px] = q - i; }
  for (let py = 0; py < h; py += 1) {
    const q = clip((y0 + (py + 0.5) / k) / SHEET_H, 0, 1) * (FH - 1), j = Math.min(FH - 2, Math.floor(q)), ty = q - j, o = py * w;
    for (let px = 0; px < w; px += 1) {
      const a = j * FW + ax[px], tx = bx[px], top = back[a] + (back[a + 1] - back[a]) * tx, foot = back[a + FW] + (back[a + FW + 1] - back[a + FW]) * tx;
      out[o + px] = top + (foot - top) * ty;
    }
  }
  return out;
}

/** the mask moved down and to the right by about `d` points, at least one; from past its own edge comes nothing. Whole points, so it is only a copy: it is blurred after */
function moved(a: Field, w: number, h: number, d: number): Field {
  const out = new Float32Array(w * h), n = Math.max(1, Math.round(d));
  for (let y = n; y < h; y += 1) out.set(a.subarray((y - n) * w, (y - n) * w + w - n), y * w + n);
  return out;
}

/** each point the average of those `r` either side of it, once across and once down: enough to soften a shadow's near edge, at a third of soften's cost */
function boxed(a: Field, w: number, h: number, r: number): Field {
  const half = new Float32Array(w * h), out = new Float32Array(w * h), each = 1 / (2 * r + 1);
  for (let y = 0; y < h; y += 1) {
    const o = y * w;
    let sum = 0;
    for (let k = -r; k <= r; k += 1) sum += a[o + Math.max(0, Math.min(w - 1, k))];
    for (let x = 0; x < w; x += 1) { half[o + x] = sum * each; sum += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
  }
  const col = new Float64Array(w);
  for (let k = -r; k <= r; k += 1) { const o = Math.max(0, Math.min(h - 1, k)) * w; for (let x = 0; x < w; x += 1) col[x] += half[o + x]; }
  for (let y = 0; y < h; y += 1) {
    const o = y * w, add = Math.min(h - 1, y + r + 1) * w, drop = Math.max(0, y - r) * w;
    for (let x = 0; x < w; x += 1) { out[o + x] = col[x] * each; col[x] += half[add + x] - half[drop + x]; }
  }
  return out;
}

/** one sheet of card laid on what is there: it shades the sheet below, down and to the right, and shows its cut edge, dark at the lower right and lit at the upper left */
function lay(img: Img, M: Field, colour: Ink, t: number, edge: number, u: number, card: Card): void {
  const { w, h } = img;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) if (M[i] > 0.004) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x1 < 0) return;
  const pad = Math.ceil(2.4 * t * u) + 3;
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, sub = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y += 1) sub.set(M.subarray((y + y0) * w + x0, (y + y0) * w + x0 + bw), y * bw);
  const far = hazy(moved(sub, bw, bh, 1.15 * t * u), bw, bh, 0.62 * t * u);
  let near = moved(sub, bw, bh, 0.42 * t * u);
  if (0.24 * t * u > 0.7) near = boxed(near, bw, bh, Math.max(1, Math.round(0.36 * t * u - 0.3)));
  const [cr, cg, cb] = colour, [lr, lg, lb] = card.lit;
  for (let y = 0; y < bh; y += 1) {
    for (let x = 0; x < bw; x += 1) {
      const j = y * bw + x, i = (y + y0) * w + x + x0, m = sub[j];
      if (m <= 0.004 && near[j] <= 0.004 && far[j] <= 0.053) continue;   // nothing of this sheet, nor its shadow
      if (m >= 0.999 && x > 0 && y > 0 && x < bw - 1 && y < bh - 1 && sub[j + bw + 1] >= 0.999 && sub[j - bw - 1] >= 0.999) { img.r[i] = cr; img.g[i] = cg; img.b[i] = cb; continue; }
      const shade = Math.min(0.86, (0.23 * clip(far[j] * 1.12 - 0.06, 0, 1) + 0.24 * near[j]) * card.dark) * (1 - m);
      let r = img.r[i] * (1 - shade), g = img.g[i] * (1 - shade), b = img.b[i] * (1 - shade);
      r += (cr - r) * m; g += (cg - g) * m; b += (cb - b) * m;
      const under = x < bw - 1 && y < bh - 1 ? sub[j + bw + 1] : m, over = x > 0 && y > 0 ? sub[j - bw - 1] : m;
      const lo = m > under ? (m - under) * edge * 0.3 : 0, hi = m > over ? (m - over) * edge * card.light : 0;
      img.r[i] = r * (1 - lo) + (lr - r) * hi; img.g[i] = g * (1 - lo) + (lg - g) * hi; img.b[i] = b * (1 - lo) + (lb - b) * hi;
    }
  }
}

/** colour over the picture, as much as `a` says, at most `most` */
function put(img: Img, a: Field, colour: Ink, most = 1): void {
  const [cr, cg, cb] = colour;
  for (let i = 0; i < a.length; i += 1) {
    if (!(a[i] > 0.004)) continue;
    const v = Math.min(1, a[i]) * most;
    img.r[i] += (cr - img.r[i]) * v; img.g[i] += (cg - img.g[i]) * v; img.b[i] += (cb - img.b[i]) * v;
  }
}

/** a stream's line, eased as draw.ts eases it: each point drawn toward its neighbours; where one stream ends on another both keep that point */
function easedIn(r: River, joins: ReadonlySet<string>, win: Win): number[][] {
  const at = r.points.map(([x, y]) => [(x * SHEET_W - win.x0) * win.k, (y * SHEET_H - win.y0) * win.k]);
  const held = r.points.map(([x, y]) => joins.has(`${x},${y}`));
  let from = at;
  for (let pass = 0; pass < 6; pass += 1) from = from.map((p, i) => (held[i] || i === 0 || i === from.length - 1 ? p : [(from[i - 1][0] + 2 * p[0] + from[i + 1][0]) / 4, (from[i - 1][1] + 2 * p[1] + from[i + 1][1]) / 4]));
  return from;
}

/** the model of her land, in this window: the picture's bytes */
export function cardPicture(land: Land, win: Win, o: { night: boolean; cover?: string }): Uint8ClampedArray {
  const { w, h, k } = win, n = w * h, u = k / 1.012, card = o.night ? NIGHT : DAY;
  const drawn = land.shape === 'drawn', lines = linesOf(land, { streams: !drawn }), cover = coverOf(land, o.cover);
  const img: Img = { w, h, r: new Float32Array(n).fill(card.deep[0]), g: new Float32Array(n).fill(card.deep[1]), b: new Float32Array(n).fill(card.deep[2]) };
  // the shore and the lakes: points from them, above 0 out at sea, and outside a lake
  const round = Math.max(1, Math.round(1.6 * u));
  const sea = boxed(offshore(dryIn(lines, win), lines.coasts, win), w, h, round);
  const mere = lines.lakes.length ? boxed(offshore(fill(inWindow(lines.lakes, win), w, h), lines.lakes, win), w, h, round) : new Float32Array(n).fill(1e6);
  const mask = new Float32Array(n);
  // ---- the sea: four sheets up to the shore, then the land's own, thicker
  [51, 34, 20, 9].forEach((off, s) => { for (let i = 0; i < n; i += 1) mask[i] = aa(off * k - sea[i]); lay(img, mask, card.sea[s], 2.3, 1, u, card); });
  for (let i = 0; i < n; i += 1) mask[i] = aa(-sea[i]) * aa(mere[i]);
  lay(img, mask, card.low, 5.4, 1, u, card);
  // ---- a lake is a hole, two sheets deep: a step round it, and the shadows falling in
  if (lines.lakes.length) {
    const inner = new Float32Array(n), ring = new Float32Array(n), shore = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { inner[i] = aa(mere[i] + 10 * k); shore[i] = aa(mere[i]); ring[i] = (1 - shore[i]) * inner[i]; }
    put(img, ring, card.step);
    for (const [from, d, blur, most] of [[inner, 0.9 * 2.3 * u, 1.3 * u, 0.34], [shore, 1.1 * 4.2 * u, 2.4 * u, 0.42]] as const) {
      const cast = hazy(moved(from, w, h, d), w, h, blur);
      for (let i = 0; i < n; i += 1) {
        const a = Math.min(0.86, clip(cast[i], 0, 1) * (1 - from[i]) * most * card.dark);
        if (a > 0.003) { img.r[i] *= 1 - a; img.g[i] *= 1 - a; img.b[i] *= 1 - a; }
      }
    }
  }
  // ---- her contours, each a sheet on the one below; every fourth is thicker
  const tall = heightsIn(land, win), steep = new Float32Array(n);
  for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
    const gx = (tall[x < w - 1 ? i + 1 : i] - tall[x > 0 ? i - 1 : i]) / 2, gy = (tall[y < h - 1 ? i + w : i] - tall[y > 0 ? i - w : i]) / 2;
    steep[i] = Math.max(0.04, Math.sqrt(gx * gx + gy * gy));
  }
  const inland = new Float32Array(n);
  for (let i = 0; i < n; i += 1) inland[i] = aa(-sea[i] - 1.5) * aa(mere[i] - 2 * k);
  for (let level = 0; level < LEVELS.length; level += 1) {
    const L = LEVELS[level], thick = level % 4 === 3, part = Math.min(1, (level + 1) / 9);
    let most = 0;
    for (let i = 0; i < n; i += 1) { const m = inland[i] > 0 ? aa(clip((tall[i] - L) / steep[i], -9, 9)) * inland[i] : 0; mask[i] = m; if (m > most) most = m; }
    if (most < 0.5) break;
    const colour: Ink = [card.low[0] + (card.high[0] - card.low[0]) * part, card.low[1] + (card.high[1] - card.low[1]) * part, card.low[2] + (card.high[2] - card.low[2]) * part];
    lay(img, mask, colour, thick ? 4.2 : 2.6, thick ? 1.25 : 1, u, card);
  }
  // ---- the paper's own tooth on the card
  const tooth = boxed(grain(w, h, 5), w, h, 1);
  for (let i = 0; i < n; i += 1) { const v = 1 + 0.0172 * tooth[i]; img.r[i] *= v; img.g[i] *= v; img.b[i] *= v; }
  // ---- her streams: a pale lip, the water, a light along it
  const rivers = cover ? streamsLeft(lines.rivers, cover, false) : lines.rivers;
  const joins = new Set(rivers.filter((r) => r.end === 'river').map((r) => r.points[r.points.length - 1].join()));
  const lip = new Float32Array(n), water = new Float32Array(n), core = new Float32Array(n);
  for (const r of rivers) {
    if (r.points.length < 2) continue;
    const at = easedIn(r, joins, win), wide = r.widths.map((v) => [0, 1.5, 2.6, 4.2][v] * u), last = at.length - 1;
    const soft = wide.map((_, i) => { let sum = 0, c = 0; for (let q = Math.max(0, i - 4); q <= Math.min(last, i + 4); q += 1) { sum += wide[q]; c += 1; } return (sum / c) * Math.min(1, 0.45 + i / 14); });
    const line = (dx: number, dy: number) => at.flatMap(([x, y]) => [x + dx * u, y + dy * u]);
    brush(lip, w, h, line(0.5, 0.7), soft.map((v) => (v + 1.1 * u) / 2), 1);
    brush(water, w, h, line(0, 0), soft.map((v) => v / 2), 1);
    brush(core, w, h, line(0.35, 0.5), soft.map((v) => v * 0.22), 1);
  }
  // (into the sea or a lake it runs a little way, to the water's first step, and is lost there)
  for (let i = 0; i < n; i += 1) { const dry = aa(-sea[i]) * aa(mere[i] + 3 * u); lip[i] *= dry; water[i] *= aa(2 * u - sea[i]) * aa(mere[i] + 3 * u); core[i] *= dry; }
  put(img, lip, card.lip, card.lipOf); put(img, water, card.river); put(img, core, card.core);
  // ---- what grows: a marsh its reeds, a wood small pale balls, each throwing a shadow
  if (cover) {
    const reeds = new Float32Array(n), cast = new Float32Array(n), balls: [number, number][] = [], q = 4.8 * k;
    for (let c = 0; c < cover.length; c += 1) {
      if (cover[c] !== WOODS && cover[c] !== MARSH) continue;
      const i = c % W, j = (c - i) / W;
      const x = (((i + (j % 2 ? 0.3 : -0.15) + (noise(11, i * 0.73, j * 0.91) - 0.5) * 0.5) / (W - 1)) * SHEET_W - win.x0) * k;
      const y = (((j + (noise(23, i * 0.87, j * 0.69) - 0.5) * 0.5) / (H - 1)) * SHEET_H - win.y0) * k;
      if (cover[c] === MARSH) {
        const s = 6 * k;
        brush(reeds, w, h, [x - s, y, x + s, y], 0.55 * u, 1); brush(reeds, w, h, [x - s * 0.45, y + 3.4 * u, x + s * 0.45, y + 3.4 * u], 0.55 * u, 1); brush(reeds, w, h, [x, y, x, y - 4.6 * u], 0.55 * u, 1);
      } else {
        balls.push([x, y]);
        brush(cast, w, h, [x + q * 0.95, y + q * 0.95, x + q * 1.0, y + q * 1.0], q * 0.98, 1);
      }
    }
    put(img, reeds, card.marsh);
    put(img, boxed(cast, w, h, round), card.shadow, o.night ? 0.6 : 0.34);
    const [c0, c1, c2] = card.ball;
    for (const [a, b] of balls) {
      for (let y = Math.max(0, Math.floor(b - q - 1)); y <= Math.min(h - 1, Math.ceil(b + q + 1)); y += 1) for (let x = Math.max(0, Math.floor(a - q - 1)); x <= Math.min(w - 1, Math.ceil(a + q + 1)); x += 1) {
        const dx = x + 0.5 - a, dy = y + 0.5 - b, cov = aa(q - Math.sqrt(dx * dx + dy * dy));
        if (!(cov > 0)) continue;
        const lx = dx + 0.28 * q, ly = dy + 0.36 * q, t = clip(Math.sqrt(lx * lx + ly * ly) / (1.5 * q), 0, 1), i = y * w + x;
        const [from, to, part] = t < 0.45 ? [c0, c1, t / 0.45] : [c1, c2, (t - 0.45) / 0.55];
        img.r[i] += (from[0] + (to[0] - from[0]) * part - img.r[i]) * cov; img.g[i] += (from[1] + (to[1] - from[1]) * part - img.g[i]) * cov; img.b[i] += (from[2] + (to[2] - from[2]) * part - img.b[i]) * cov;
      }
    }
  }
  return bytes(img);
}
