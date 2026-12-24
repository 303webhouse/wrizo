// HEX (MAPS; the Wrizors' look of Dec 23, map-looks-dec23.md, ported from their own script 8-looks/how-they-were-drawn/hexmap.py): for anyone who counts a world in hexes. One hex, one kind of ground, by the average
// of the land inside it. 2D is printed: a flat tint to each hex and a few lines drawn from its own land, the true coast running across them and a river keeping to their sides. 3D: the hexes are cut from wood and
// stand at the height of the land under them, their cut sides showing. Pure, as ink.ts is: no screen, no clock, no dice but land.ts's, only plus, minus, times, divide and square root. It draws no names, roads or
// places: those are hers and lie on top; `keep` gives the boxes her names take, and the drawing keeps clear of them.
import { chance, noise } from '../../land/land';
import { clip, grain, levels, noiseOf, soften, type Field } from '../field';
import { type Ground } from '../ground';
import { floorOf, sun } from './chart';
import type { Choices, Keep } from './names';
import { brush, bytes, evenly, raised, rgb, wave, type Img, type Ink } from './pen';

/** a hex from side to side, in map units (points up, odd rows half a hex along) */
export const HEX = 54;
const SIDE = HEX / 1.7320508075688772, ROW = SIDE * 1.5;
export type Kind = 'deep' | 'shoal' | 'plain' | 'hill' | 'high' | 'top' | 'wood' | 'marsh';
const FLAT: Record<Kind, Ink> = { deep: rgb('#A8C9CE'), shoal: rgb('#C4DCDC'), plain: rgb('#EEE5C8'), hill: rgb('#DECA9C'), high: rgb('#CDB186'), top: rgb('#B99A6E'), wood: rgb('#BCC49A'), marsh: rgb('#CFD6B8') };
const WOOD: Record<Kind, Ink> = { deep: rgb('#5E8E9B'), shoal: rgb('#8DB5BB'), plain: rgb('#E2D3A6'), hill: rgb('#D0B37E'), high: rgb('#B48C5A'), top: rgb('#EDE6D6'), wood: rgb('#8E9C68'), marsh: rgb('#B0B98C') };
/** a tile's cut side, where it is not its top's colour */
const CUTSIDE: Partial<Record<Kind, Ink>> = { top: rgb('#C9BB9E'), deep: rgb('#3E6470'), shoal: rgb('#54808C') };
const INK = rgb('#2C2A24'), RULE = rgb('#5C5138'), PAPER = rgb('#F5F1E4'), FRAME = rgb('#2B241B'), ON_WOOD = rgb('#C9B894'), STREAM = rgb('#8FBAC3'), CARVED = rgb('#7FB0BB'), BANK = rgb('#3A4A48');
/** how far a tile's height lifts it up the sheet in 3D (theirs) */
const LIFT = 0.52;
const TURN = 6.283185307179586;

/** every hex the window touches: column, row and middle in map units */
export interface Cell { c: number; r: number; x: number; y: number }
export interface Hexes {
  cells: Cell[];
  /** the hex each point stands in */ id: Int32Array;
  /** points from its hex's edge, inward */ inner: Field;
}
export function hexesOf(g: Ground): Hexes {
  const { w, h, k, x0, y0 } = g.win, n = w * h;
  const r0 = Math.floor((y0 - 2 * SIDE) / ROW), r1 = Math.floor((y0 + h / k + 2 * SIDE) / ROW) + 1, c0 = Math.floor((x0 - HEX) / HEX) - 1, c1 = Math.floor((x0 + w / k + HEX) / HEX) + 1, across = c1 - c0 + 1;
  const cells: Cell[] = [];
  for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) cells.push({ c, r, x: c * HEX + (r % 2 ? HEX / 2 : 0), y: r * ROW });
  const id = new Int32Array(n), inner = new Float32Array(n);
  for (let py = 0, i = 0; py < h; py += 1) {
    const Y = y0 + (py + 0.5) / k, near = Math.round(Y / ROW);
    for (let px = 0; px < w; px += 1, i += 1) {
      const X = x0 + (px + 0.5) / k;
      let best = 1e18, bc = 0, br = 0, bx = 0, by = 0;
      for (let r = near - 1; r <= near + 1; r += 1) {
        const off = r % 2 ? HEX / 2 : 0, c = Math.round((X - off) / HEX), dx = X - c * HEX - off, dy = Y - r * ROW, d = dx * dx + dy * dy;
        if (d < best) { best = d; bc = c; br = r; bx = dx; by = dy; }
      }
      id[i] = (clip(br, r0, r1) - r0) * across + (clip(bc, c0, c1) - c0);
      const a = Math.abs(bx), b = Math.abs(bx * 0.5 + by * 0.8660254037844386), c = Math.abs(bx * 0.5 - by * 0.8660254037844386);
      inner[i] = (HEX / 2 - Math.max(a, b, c)) * k;
    }
  }
  return { cells, id, inner };
}

/** what each hex is, by the average of the land inside it (map-looks-dec23.md), and the numbers it was judged by */
export function kindsOf(g: Ground, hexes: Hexes, dep: Field, solid: boolean): { kind: Kind[]; high: Float64Array; deep: Float64Array; mere: Float64Array } {
  const { cells, id } = hexes, m = cells.length, n = id.length;
  const count = new Float64Array(m), land = new Float64Array(m), high = new Float64Array(m), deep = new Float64Array(m), mere = new Float64Array(m), woods = new Float64Array(m), marsh = new Float64Array(m);
  for (let i = 0; i < n; i += 1) {
    const q = id[i];
    count[q] += 1; land[q] += g.dry[i]; high[q] += Math.max(g.height[i], 0); deep[q] += dep[i]; mere[q] += g.lake[i];
    if (g.woods) woods[q] += g.woods[i];
    if (g.marsh) marsh[q] += g.marsh[i];
  }
  const kind: Kind[] = [];
  for (let q = 0; q < m; q += 1) {
    const c = count[q] || 1;
    land[q] /= c; high[q] /= c; deep[q] /= c; mere[q] /= c; woods[q] /= c; marsh[q] /= c;
    kind.push(mere[q] > 0.5 ? 'shoal' : land[q] < (solid ? 0.42 : 0.02) ? (deep[q] > 0.36 ? 'deep' : 'shoal') : marsh[q] > 0.42 ? 'marsh' : woods[q] > 0.46 ? 'wood' : high[q] > 46 ? 'top' : high[q] > 25 ? 'high' : high[q] > 9 ? 'hill' : 'plain');
  }
  return { kind, high, deep, mere };
}

/** a river kept to the sides of the hexes: the walk from corner to corner that stays nearest her river. In picture points */
export function sidesOf(g: Ground, hexes: Hexes, river: ArrayLike<number>): number[] {
  const { x0, y0, k } = g.win, key = (x: number, y: number) => `${Math.round(x * 4)} ${Math.round(y * 4)}`, at = new Map<string, number>(), pts: number[] = [], next: number[][] = [];
  const corner = (x: number, y: number) => {
    const name = key(x, y);
    let q = at.get(name);
    if (q === undefined) { q = pts.length / 2; at.set(name, q); pts.push((x - x0) * k, (y - y0) * k); next.push([]); }
    return q;
  };
  const half = HEX / 2, quarter = SIDE / 2;
  for (const cell of hexes.cells) {
    const round = [[cell.x, cell.y - SIDE], [cell.x + half, cell.y - quarter], [cell.x + half, cell.y + quarter], [cell.x, cell.y + SIDE], [cell.x - half, cell.y + quarter], [cell.x - half, cell.y - quarter]].map(([x, y]) => corner(x, y));
    for (let i = 0; i < 6; i += 1) { const a = round[i], b = round[(i + 1) % 6]; if (!next[a].includes(b)) { next[a].push(b); next[b].push(a); } }
  }
  const m = pts.length / 2, len = river.length >> 1;
  if (len < 2) return [];
  const off = (x: number, y: number) => { let v = 1e18; for (let i = 0; i < len; i += 1) { const dx = river[2 * i] - x, dy = river[2 * i + 1] - y, d = dx * dx + dy * dy; if (d < v) v = d; } return Math.sqrt(v) / k; };
  const nearest = (x: number, y: number) => { let v = 1e18, q = 0; for (let i = 0; i < m; i += 1) { const dx = pts[2 * i] - x, dy = pts[2 * i + 1] - y, d = dx * dx + dy * dy; if (d < v) { v = d; q = i; } } return q; };
  const from = nearest(river[0], river[1]), to = nearest(river[2 * len - 2], river[2 * len - 1]);
  if (from === to) return [];
  // the cheapest way, a heap of (cost so far, corner)
  const dist = new Float64Array(m).fill(1e18), prev = new Int32Array(m).fill(-1), heap: [number, number][] = [[0, from]];
  dist[from] = 0;
  const push = (d: number, q: number) => { heap.push([d, q]); for (let i = heap.length - 1; i > 0;) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = (): [number, number] => {
    const top = heap[0], last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) { let s = i; const a = 2 * i + 1, b = a + 1; if (a < heap.length && heap[a][0] < heap[s][0]) s = a; if (b < heap.length && heap[b][0] < heap[s][0]) s = b; if (s === i) break; [heap[s], heap[i]] = [heap[i], heap[s]]; i = s; }
    }
    return top;
  };
  const weight = new Map<number, number>();
  while (heap.length) {
    const [d, a] = pop();
    if (a === to) break;
    if (d > dist[a]) continue;
    for (const b of next[a]) {
      const edge = a < b ? a * m + b : b * m + a;
      let e = weight.get(edge);
      if (e === undefined) { const far = off((pts[2 * a] + pts[2 * b]) / 2, (pts[2 * a + 1] + pts[2 * b + 1]) / 2); e = 4 + far * Math.sqrt(far); weight.set(edge, e); }
      if (d + e < dist[b]) { dist[b] = d + e; prev[b] = a; push(d + e, b); }
    }
  }
  const out: number[] = [];
  for (let q = to; q >= 0; q = prev[q]) { out.push(pts[2 * q + 1], pts[2 * q]); if (q === from) break; }
  return out.reverse();
}

/** nothing is left inside a shape: what stands behind it is hidden */
function hide(ink: Field, w: number, h: number, p: number[]): void {
  const m = p.length >> 1;
  let top = 1e9, foot = -1e9;
  for (let i = 0; i < m; i += 1) { if (p[2 * i + 1] < top) top = p[2 * i + 1]; if (p[2 * i + 1] > foot) foot = p[2 * i + 1]; }
  for (let y = Math.max(0, Math.floor(top)); y <= Math.min(h - 1, Math.ceil(foot)); y += 1) {
    const c = y + 0.5, cuts: number[] = [];
    for (let i = 0; i < m; i += 1) {
      const j = (i + 1) % m, ax = p[2 * i], ay = p[2 * i + 1], bx = p[2 * j], by = p[2 * j + 1];
      if ((ay <= c) !== (by <= c)) cuts.push(ax + ((c - ay) * (bx - ax)) / (by - ay));
    }
    cuts.sort((a, b) => a - b);
    for (let n = 0; n + 1 < cuts.length; n += 2) for (let x = Math.max(0, Math.ceil(cuts[n] - 0.5)), end = Math.min(w - 1, Math.floor(cuts[n + 1] - 0.5)); x <= end; x += 1) ink[y * w + x] = 0;
  }
}

/** y at `v` on a line given as (at, value) pairs rising in `at` */
const along = (at: number[], value: number[], v: number): number => {
  let i = 0;
  while (i < at.length - 2 && at[i + 1] < v) i += 1;
  const t = clip((v - at[i]) / (at[i + 1] - at[i] || 1), 0, 1);
  return value[i] + (value[i + 1] - value[i]) * t;
};

/** the pen's few lines in one hex, drawn from the land in it: hills and peaks, a stand of trees, tufts */
function fillHex(ink: Field, w: number, h: number, kind: Kind, cx: number, cy: number, S: number, u: number, high: number, seed: number, strength = 0.82): void {
  let throws = 0;
  const rand = () => chance(seed, (throws += 1), 7), gauss = () => (rand() + rand() + rand() - 1.5) * 2;
  const line = (p: number[], r: number | number[], op = strength) => brush(ink, w, h, p, typeof r === 'number' ? Math.max(0.3, r * u) : r.map((v) => Math.max(0.3, v * u)), op);
  const taper = (a: number, b: number, count: number) => Array.from({ length: count }, (_, i) => a + ((b - a) * i) / (count - 1));
  const eighth = (x: number) => x * Math.sqrt(Math.sqrt(Math.sqrt(x)));
  /** one hill or peak in pen: what stands behind it is hidden, its right side in shade */
  const peak = (px: number, py: number, wide: number, tall: number, crag: number, hat: number) => {
    const count = 9, tl = taper(0, 1, count), jog = Array.from({ length: 2 * count }, () => gauss() * S * crag);
    const lx = tl.map((t) => px - wide * 0.5 * (1 - t)), rx = tl.map((t) => px + wide * 0.5 * t);
    const ly = tl.map((t, i) => py - tall * (crag ? eighth(t) : wave(t / 4)) + (i > 0 && i < count - 1 ? jog[i] : 0)), ry = tl.map((t, i) => py - tall * (crag ? eighth(1 - t) : wave((1 - t) / 4)) + (i > 0 && i < count - 1 ? jog[count + i] : 0));
    const under: number[] = [];
    for (let i = 0; i < count; i += 1) under.push(lx[i], ly[i]);
    for (let i = 1; i < count; i += 1) under.push(rx[i], ry[i]);
    under.push(rx[count - 1], py + S * 0.012, lx[0], py + S * 0.012);
    hide(ink, w, h, under);
    line(lx.flatMap((x, i) => [x, ly[i]]), taper(0.16, 0.46, count));
    line(rx.flatMap((x, i) => [x, ry[i]]), taper(0.58, 0.3, count));
    if (crag) {   // the ridge that comes down toward us, and strokes off its shaded side
      const q = taper(0, 1, 7);
      let sway = 0;
      const gx = q.map((t, i) => { if (i) sway += 0.006 + 0.017 * gauss(); return px + sway * S + t * wide * 0.05; }), gy = q.map((t) => py - tall * (1 - t * 0.86));
      line(gx.flatMap((x, i) => [x, gy[i]]), taper(0.46, 0.1, 7));
      for (let j = 0; j < hat; j += 1) {
        const v = 0.12 + (0.72 * j) / Math.max(1, hat - 1), x0 = along(q, gx, v), y0 = along(q, gy, v), xr = along(ry, rx, y0 + tall * 0.1), l = (xr - x0) * (0.72 + 0.2 * rand());
        line([x0 + S * 0.006, y0, x0 + l * 0.5, y0 + l * 0.34, x0 + l, y0 + l * 0.8], [0.34, 0.26, 0.06]);
      }
    } else {
      for (let j = 0; j < hat; j += 1) {
        const v = 0.3 + (0.56 * j) / Math.max(1, hat - 1), x0 = along(tl, rx, v), y0 = along(tl, ry, v), l = tall * (0.62 - 0.3 * v);
        line([x0 - S * 0.004, y0 + S * 0.012, x0 - S * 0.016, y0 + l * 0.6, x0 - S * 0.024, y0 + l], [0.3, 0.22, 0.05]);
      }
    }
  };
  const side = rand() > 0.5 ? 1 : -1, about = (v: number) => v * (1 + 0.12 * gauss());
  if (kind === 'hill') {
    const tall = clip(high / 22, 0.55, 1), base = cy + S * 0.13;
    peak(cx + side * S * about(0.13), base - S * 0.075, S * about(0.36), S * 0.125 * tall, 0, 3);
    peak(cx - side * S * about(0.08), base, S * about(0.44), S * 0.15 * tall, 0, 4);
  } else if (kind === 'high') {
    const tall = clip(high / 46, 0.62, 1), base = cy + S * 0.17;
    peak(cx + side * S * about(0.15), base - S * 0.045, S * about(0.32), S * 0.25 * tall, 0.01, 4);
    peak(cx - side * S * about(0.07), base, S * about(0.42), S * 0.35 * tall, 0.012, 6);
  } else if (kind === 'top') {
    const tall = clip(high / 66, 0.88, 1.12), base = cy + S * 0.17;
    peak(cx + side * S * about(0.17), base - S * 0.05, S * about(0.34), S * 0.33 * tall, 0.012, 5);
    peak(cx - side * S * about(0.17), base - S * 0.025, S * about(0.32), S * 0.29 * tall, 0.012, 4);
    peak(cx - side * S * about(0.01), base, S * about(0.42), S * 0.44 * tall, 0.013, 7);
  } else if (kind === 'wood') {
    const turn = rand(), trees: [number, number][] = [[0, 0]];
    for (let i = 0; i < 6; i += 1) { const a = i / 6 + turn / TURN; trees.push([wave(a + 0.25) * S * 0.2 * (0.6 + 0.5 * rand()), wave(a) * S * 0.2 * (0.6 + 0.5 * rand())]); }
    for (const [dx, dy] of trees.sort((a, b) => a[1] - b[1])) {
      const tall = S * (0.105 + 0.03 * rand()), bx = cx + dx, by = cy + dy + tall * 0.4;
      line([bx, by, bx, by - tall], [0.34, 0.22]);
      for (const v of [0.34, 0.58, 0.82]) for (const s of [-1, 1]) line([bx, by - tall * v, bx + s * tall * (0.46 - 0.38 * v), by - tall * v + tall * 0.2], [0.32, 0.1]);
    }
  } else if (kind === 'marsh') {
    for (const [dx, dy] of [[-0.17, -0.14], [0.13, -0.17], [-0.02, 0.04], [-0.2, 0.17], [0.17, 0.15]]) {
      const bx = cx + dx * S, by = cy + dy * S;
      line([bx - S * 0.085, by, bx + S * 0.085, by], 0.26);
      for (const v of [-1, 0, 1]) line([bx + v * S * 0.02, by, bx + v * S * 0.045, by - S * (v ? 0.07 : 0.095)], 0.26);
    }
  }
}

/** the figures for the column and row numbers, as strokes in a box 1 wide and 1.6 high */
const FIGURES: number[][][] = [
  [[0.25, 0, 0.75, 0, 1, 0.35, 1, 1.25, 0.75, 1.6, 0.25, 1.6, 0, 1.25, 0, 0.35, 0.25, 0]],
  [[0.2, 0.35, 0.6, 0, 0.6, 1.6]],
  [[0, 0.35, 0.25, 0, 0.75, 0, 1, 0.35, 1, 0.6, 0, 1.6, 1, 1.6]],
  [[0, 0.2, 0.3, 0, 0.75, 0, 1, 0.3, 1, 0.5, 0.7, 0.75, 0.35, 0.75], [0.7, 0.75, 1, 1.05, 1, 1.3, 0.75, 1.6, 0.25, 1.6, 0, 1.4]],
  [[0.75, 1.6, 0.75, 0, 0, 1.1, 1, 1.1]],
  [[0.9, 0, 0.1, 0, 0.05, 0.75, 0.65, 0.65, 1, 0.95, 1, 1.3, 0.7, 1.6, 0.25, 1.6, 0, 1.4]],
  [[0.85, 0.05, 0.45, 0, 0.1, 0.5, 0, 1.2, 0.3, 1.6, 0.7, 1.6, 1, 1.3, 1, 1, 0.7, 0.75, 0.3, 0.75, 0, 1]],
  [[0, 0, 1, 0, 0.35, 1.6]],
  [[0.3, 0, 0.7, 0, 0.95, 0.25, 0.95, 0.5, 0.7, 0.75, 0.3, 0.75, 0.05, 0.5, 0.05, 0.25, 0.3, 0], [0.3, 0.75, 0, 1.05, 0, 1.35, 0.3, 1.6, 0.7, 1.6, 1, 1.35, 1, 1.05, 0.7, 0.75]],
  [[0.15, 1.55, 0.55, 1.6, 0.9, 1.1, 1, 0.4, 0.7, 0, 0.3, 0, 0, 0.3, 0, 0.6, 0.3, 0.85, 0.7, 0.85, 1, 0.6]],
];
/** a number of two figures with its middle at (x, y) */
function numeral(marks: Field, w: number, h: number, n: number, x: number, y: number, tall: number): void {
  const one = tall / 1.6, gap = one * 0.45, figures = [Math.floor(n / 10) % 10, n % 10];
  figures.forEach((f, i) => {
    const left = x - one - gap / 2 + i * (one + gap);
    for (const stroke of FIGURES[f]) brush(marks, w, h, stroke.map((v, j) => (j % 2 ? y - tall / 2 + (v / 1.6) * tall : left + v * one)), Math.max(0.45, tall * 0.075), 1);
  });
}

export function hex(g: Ground, o: { view?: '3d'; keep?: Keep[] } = {}): Img {
  const { w, h, k, x0, y0 } = g.win, n = w * h, u = g.u, solid = o.view === '3d', keep = o.keep ?? [];
  const D = g.sea, land = g.dry, lake = g.lake, dep = floorOf(g);
  const hexes = hexesOf(g), { cells, id, inner } = hexes, { kind, high, deep, mere } = kindsOf(g, hexes, dep, solid), m = cells.length;
  const water = kind.map((v) => v === 'deep' || v === 'shoal'), S = HEX * k, seedOf = (c: Cell) => 1000 + (c.r + 64) * 1024 + (c.c + 64);
  /** the pen's lines in every hex of the kinds asked for */
  const lines = (into: Field, wanted: (v: Kind) => boolean, strength: number) => cells.forEach((cell, q) => {
    const cx = (cell.x - x0) * k, cy = (cell.y - y0) * k;
    if (wanted(kind[q]) && cx > -S && cx < w + S && cy > -S && cy < h + S) fillHex(into, w, h, kind[q], cx, cy, S, u, high[q], seedOf(cell), strength);
  });
  const jig = new Float32Array(m);
  for (let q = 0; q < m; q += 1) jig[q] = (chance(11, cells[q].c, cells[q].r) + chance(12, cells[q].c, cells[q].r) + chance(13, cells[q].c, cells[q].r) - 1.5) * 2;
  const tint = (solid ? WOOD : FLAT), img: Img = { w, h, r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) };
  const flat = { w, h, k: 1, x0: 0, y0: 0 }, fine = grain(w, h, 5), broad = noiseOf(flat, 300, 1, 6, 8);
  const gap = new Float32Array(n);   // the hairline between tiles
  for (let i = 0; i < n; i += 1) gap[i] = clip(0.9 - inner[i], 0, 1);
  // the rivers' walks along the hexes' sides
  const walks = g.rivers.map((r) => ({ p: sidesOf(g, hexes, r.at), from: r.from, to: r.to })).filter((r) => r.p.length >= 4);
  const marks = new Float32Array(n);
  const ink = new Float32Array(n);
  let height: Field | null = null;
  if (!solid) {
    for (let i = 0; i < n; i += 1) {
      const q = id[i], c = tint[kind[q]], v = 1 + 0.01 * jig[q], sea = deep[q] > 0.36 ? FLAT.deep : FLAT.shoal, dry = land[i], wet = lake[i];
      let r = c[0] * v * dry + sea[0] * (1 - dry), gr = c[1] * v * dry + sea[1] * (1 - dry), b = c[2] * v * dry + sea[2] * (1 - dry);
      r += (FLAT.shoal[0] - r) * wet; gr += (FLAT.shoal[1] - gr) * wet; b += (FLAT.shoal[2] - b) * wet;
      const pap = 1 + 0.008 * fine[i] + 0.006 * broad[i];
      img.r[i] = r * pap; img.g[i] = gr * pap; img.b[i] = b * pap;
    }
    // a few lines in each hex
    lines(ink, (v) => v !== 'plain' && v !== 'deep' && v !== 'shoal', 0.82);
    if (keep.length) {
      const clear = new Float32Array(n);
      for (const b of keep) for (let y = Math.max(0, Math.floor(b.y0 - 2 * u)), y2 = Math.min(h - 1, Math.ceil(b.y1 + 2 * u)); y <= y2; y += 1) for (let x = Math.max(0, Math.floor(b.x0 - 4 * u)), x2 = Math.min(w - 1, Math.ceil(b.x1 + 4 * u)); x <= x2; x += 1) clear[y * w + x] = 1;
      soften(clear, w, h, 1.2 * u, clear);
      for (let i = 0; i < n; i += 1) ink[i] *= 1 - clip(clear[i] * 1.1, 0, 1);
    }
    // the grid, lighter over water
    for (let i = 0; i < n; i += 1) {
      const a = clip(gap[i] * 1.15, 0, 1) * (water[id[i]] || land[i] < 0.5 ? 0.34 : 0.4);
      if (!(a > 0)) continue;
      img.r[i] += (RULE[0] - img.r[i]) * a; img.g[i] += (RULE[1] - img.g[i]) * a; img.b[i] += (RULE[2] - img.b[i]) * a;
    }
    // her true coast crosses the hexes
    const shores = (field: Field): Float32Array[] => levels(field, w, h, 0).map((c) => c.map((v) => v + 0.5));
    for (const c of shores(D)) { const { p, t } = evenly(c, Math.max(0.8, 1.4 * u)); if (t[t.length - 1] > 10 * u) brush(ink, w, h, p, Math.max(0.5, 0.92 * u), 0.96); }
    if (g.lines.lakes.length) for (const c of shores(g.mere)) brush(ink, w, h, evenly(c, Math.max(0.8, 1.4 * u)).p, Math.max(0.45, 0.7 * u), 0.92);
  } else {
    // each hex stands at the height of its land; the tiles beside a river are cut down toward it, so the water is never lost behind one
    const level = new Float32Array(m);
    for (let q = 0; q < m; q += 1) level[q] = kind[q] === 'deep' ? -1.5 : kind[q] === 'shoal' ? (mere[q] > 0.5 ? -0.5 : -1) : Math.round(2 * clip(high[q] / 11, 0, 6)) / 2;
    for (const walk of walks) cells.forEach((cell, q) => {
      if (kind[q] === 'deep' || kind[q] === 'shoal') return;
      const cx = (cell.x - x0) * k, cy = (cell.y - y0) * k, reach = SIDE * 1.06 * k;
      for (let j = 0; j < walk.p.length; j += 2) {
        const dx = walk.p[j] - cx, dy = walk.p[j + 1] - cy;
        if (dx * dx + dy * dy < reach * reach) { level[q] = Math.min(level[q], kind[q] === 'high' || kind[q] === 'top' ? 1.5 : kind[q] === 'hill' ? 1 : 0.5); break; }
      }
    });
    const Z = new Float32Array(n), bev = new Float32Array(n), Zb = new Float32Array(n);
    for (let i = 0; i < n; i += 1) { Z[i] = level[id[i]] * 9 * u; bev[i] = clip(inner[i] / (2.4 * u), 0, 1); Zb[i] = Z[i] - (1 - bev[i]) * (1 - bev[i]) * 2.4 * u; }
    const lit = sun(soften(Zb, w, h, 0.8 * u), w, h, 0.6691, 0.7431);
    // the shade each tile throws down and to the right
    const reach = new Float32Array(n), cast = new Float32Array(n), drop = 0.95 * 1.4142135623730951;
    for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
      const up = x && y ? reach[i - w - 1] - drop : -1e9;
      reach[i] = up > Z[i] ? up : Z[i];
      cast[i] = clip(reach[i] - Z[i], 0, 1);
    }
    soften(cast, w, h, 1.1 * u, cast);
    const speck = noiseOf(flat, 2.2, 1, 5, 1);
    for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
      const q = id[i], c = tint[kind[q]], wet = water[q];
      // each tile has its own grain, at its own slant
      const turns = (jig[q] * 1.3 + (q % 3) * 1.05) / TURN, co = wave(turns + 0.25), si = wave(turns), X = x0 + (x + 0.5) / k, Y = y0 + (y + 0.5) / k, gx = X * co + Y * si, gy = Y * co - X * si;
      const ring = wave((gy / 1.55 + 3.2 * (2 * noise(91, gx / 46, gy / 5.5) - 1) + jig[q] * 9) / TURN) * 0.5 + 0.5;
      let v = (1 + 0.035 * jig[q]) * (1 - (0.06 * ring * ring * ring + 0.022 * speck[i]) * (wet ? 0.45 : 1));
      const t = lit[i];
      v *= 1 - 0.4 * clip(-t, 0, 1) * (1 - bev[i] * 0.4);
      let r = c[0] * v, gr = c[1] * v, b = c[2] * v;
      const light = 0.46 * clip(t, 0, 1) * (1 - bev[i]) + 0.02;
      r += (255 - r) * light; gr += (255 - gr) * light; b += (255 - b) * light;
      const dark = (1 - 0.5 * cast[i]) * (1 - 0.62 * clip(gap[i] * 1.2, 0, 1));
      img.r[i] = r * dark; img.g[i] = gr * dark; img.b[i] = b * dark;
    }
    height = Z;
    lines(ink, (v) => v === 'wood' || v === 'marsh', 0.55);
  }
  // ---- rivers, along the sides of the hexes
  const wet = new Float32Array(n), bank = new Float32Array(n);
  for (const r of walks) {
    const at = evenly(r.p, Math.max(1, 2 * u)).p, len = at.length >> 1, w0 = solid ? 4.2 + 0.4 * r.from : 1.15 + 0.15 * r.from, w1 = solid ? 5.6 + r.to : 3 + 0.8 * r.to;
    const outer = new Float32Array(len), middle = new Float32Array(len);
    for (let i = 0; i < len; i += 1) { const wide = w0 + (w1 - w0) * (i / Math.max(1, len - 1)); outer[i] = Math.max(0.75, (wide / 2 + 0.62) * u); middle[i] = Math.max(0.4, (wide / 2) * u); }
    brush(bank, w, h, at, outer, 1);
    brush(wet, w, h, at, middle, 1);
  }
  for (let i = 0; i < n; i += 1) {
    if (!(bank[i] > 0 || wet[i] > 0)) continue;
    const shore = solid ? (water[id[i]] ? 0 : 1) : clip(2 * u - D[i], 0, 1), flow = wet[i] * shore, edge = bank[i] * shore;
    if (solid) {
      const a = edge * 0.5;
      img.r[i] += (BANK[0] - img.r[i]) * a; img.g[i] += (BANK[1] - img.g[i]) * a; img.b[i] += (BANK[2] - img.b[i]) * a;
    } else ink[i] = Math.max(ink[i] * (1 - flow), edge * (1 - flow));
    const c = solid ? CARVED : STREAM;
    img.r[i] += (c[0] - img.r[i]) * flow; img.g[i] += (c[1] - img.g[i]) * flow; img.b[i] += (c[2] - img.b[i]) * flow;
  }
  for (let i = 0; i < n; i += 1) {
    if (!(ink[i] > 0)) continue;
    const a = 0.9 * Math.min(ink[i], 1);
    img.r[i] += (INK[0] - img.r[i]) * a; img.g[i] += (INK[1] - img.g[i]) * a; img.b[i] += (INK[2] - img.b[i]) * a;
  }
  // ---- 3D: the board stands up: every tile rises by its own height and its near sides come into view
  if (solid && height) {
    const Z = height, stood = Z.slice();
    for (let i = 0; i < n; i += 1) if (wet[i] > 0.3) stood[i] = Z[i] - 2.4 * u;
    const src = raised(stood, w, h, LIFT), out: Img = { w, h, r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) }, wall = new Float32Array(n);
    for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
      const at = clip(src[i], 0, h - 1), j = Math.floor(at), v = at - j, a = j * w + x, b = (j < h - 1 ? j + 1 : j) * w + x;
      out.r[i] = img.r[a] + (img.r[b] - img.r[a]) * v; out.g[i] = img.g[a] + (img.g[b] - img.g[a]) * v; out.b[i] = img.b[a] + (img.b[b] - img.b[a]) * v;
      const slope = y > 0 && y < h - 1 ? (src[i + w] - src[i - w]) / 2 : 1;
      if (!(slope < 0.45)) continue;
      // the cut side of the tile behind: in its own colour, darker on one face, with the plies of the wood
      const q = id[Math.floor(clip(at - 3 * u, 0, h - 1)) * w + x], c = CUTSIDE[kind[q]] ?? WOOD[kind[q]];
      const face = clip((x + 0.5 - (cells[q].x - x0) * k) / (1.2 * u) + 0.5, 0, 1), deepIn = (at - y) / LIFT, ply = 0.5 + 0.5 * wave(deepIn / (4.7 * u) + 0.25), shade = (0.7 - 0.2 * face) * (1 - 0.2 * ply * ply);
      wall[i] = 1; out.r[i] = c[0] * shade; out.g[i] = c[1] * shade; out.b[i] = c[2] * shade;
    }
    // the lip of each tile catches the light
    const lift = Math.max(1, Math.round(u));
    for (let y = 0; y + lift < h; y += 1) for (let x = 0, i = y * w; x < w; x += 1, i += 1) {
      if (wall[i] || !wall[i + lift * w]) continue;
      out.r[i] += (255 - out.r[i]) * 0.22; out.g[i] += (255 - out.g[i]) * 0.22; out.b[i] += (255 - out.b[i]) * 0.22;
    }
    img.r = out.r; img.g = out.g; img.b = out.b;
  }
  // ---- the frame, and the column and row numbers in it, where the columns are far enough apart to carry two figures (not on the strip's small picture)
  const numbered = HEX * k >= 18, e = Math.max(numbered ? 16 : 5, Math.round(28 * u)), frame = solid ? FRAME : PAPER;
  const board = noiseOf(flat, 4, 1, 8, 1);
  for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
    const out = Math.max(e - x - 0.5, x + 0.5 - (w - e), e - y - 0.5, y + 0.5 - (h - e));
    if (out > 0) {
      const v = solid ? 1 + 0.05 * (0.6 * board[i] + noise(8, x / (90 * u), y / (3 * u)) - 0.5) : 1 + 0.006 * fine[i];
      img.r[i] = frame[0] * v; img.g[i] = frame[1] * v; img.b[i] = frame[2] * v;
    } else if (solid && out > -8 * u) {
      const v = 1 - 0.34 * (1 + out / (8 * u));
      img.r[i] *= v; img.g[i] *= v; img.b[i] *= v;
    }
  }
  if (!solid) {
    const t = Math.max(1, 2 * u) / 2;
    for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 1) {
      const out = Math.max(e - x - 0.5, x + 0.5 - (w - e), e - y - 0.5, y + 0.5 - (h - e)), a = clip(t + 0.5 - Math.abs(out), 0, 1);
      if (!(a > 0)) continue;
      img.r[i] += (INK[0] - img.r[i]) * a; img.g[i] += (INK[1] - img.g[i]) * a; img.b[i] += (INK[2] - img.b[i]) * a;
    }
  }
  const tall = Math.max(6.5, 9 * u);
  if (numbered) {
    const columns: number[] = [], rows: number[] = [];
    for (let c = Math.floor(x0 / HEX) - 1; c <= (x0 + w / k) / HEX + 2; c += 1) { const x = (c * HEX + HEX / 4 - x0) * k; if (x > e + 8 * u && x < w - e - 8 * u) columns.push(x); }
    for (let r = Math.floor(y0 / ROW) - 1; r <= (y0 + h / k) / ROW + 2; r += 1) { const y = (r * ROW - y0) * k; if (y > e + 8 * u && y < h - e - 8 * u) rows.push(y); }
    columns.forEach((x, i) => numeral(marks, w, h, i + 1, x, e / 2, tall));
    rows.forEach((y, i) => numeral(marks, w, h, i + 1, e / 2, y, tall));
    const c = solid ? ON_WOOD : RULE;
    for (let i = 0; i < n; i += 1) {
      const a = marks[i];
      if (!(a > 0)) continue;
      img.r[i] += (c[0] - img.r[i]) * a; img.g[i] += (c[1] - img.g[i]) * a; img.b[i] += (c[2] - img.b[i]) * a;
    }
  }
  return img;
}

/** the look, as the worker asks for it: her land's ground and what she chose, in; the picture's bytes out */
export const hexPicture = (g: Ground, c: Choices): Uint8ClampedArray => bytes(hex(g, c));
