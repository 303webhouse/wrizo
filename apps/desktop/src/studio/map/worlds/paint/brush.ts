// THE SMALL TOOLS OF THE SCENE PAINTERS (MAPS): paths, discs, a sampled cloud and its lines, a town wall's stretches. Canvas only, in sheet units (1600 across); the same on the page and in the worker.
import { between, centroid, dice, dist, fbm, lineDist, rayHit, type Pt } from '../geo';
import { coastAt, type Stars, type Town, type Way } from '../scene';

export type Ctx = CanvasRenderingContext2D;
export const TURN = Math.PI * 2;
export const W = 1600, H = 1000;

/** a canvas to draw on the side, on the page or in the worker */
export function side(w: number, h: number): { canvas: CanvasImageSource; ctx: Ctx } {
  if (typeof OffscreenCanvas !== 'undefined') { const c = new OffscreenCanvas(w, h); return { canvas: c, ctx: c.getContext('2d') as unknown as Ctx }; }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return { canvas: c, ctx: c.getContext('2d')! };
}
export const path = (ctx: Ctx, pts: readonly Pt[], close = false): void => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
export const line = (ctx: Ctx, pts: readonly Pt[]): void => { path(ctx, pts); ctx.stroke(); };
export const poly = (ctx: Ctx, pts: readonly Pt[]): void => path(ctx, pts, true);
export const disc = (ctx: Ctx, x: number, y: number, r: number): void => { ctx.beginPath(); ctx.arc(x, y, r, 0, TURN); };
export const dot = (ctx: Ctx, x: number, y: number, r: number): void => { disc(ctx, x, y, r); ctx.fill(); };
export const ring = (ctx: Ctx, x: number, y: number, r: number): void => { disc(ctx, x, y, r); ctx.stroke(); };
/** parallel strokes across a polygon */
export function hatch(ctx: Ctx, p: readonly Pt[], angle: number, gap: number): void {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + 2;
  const ux = Math.cos(angle), uy = Math.sin(angle);
  ctx.save(); poly(ctx, p); ctx.clip(); ctx.beginPath();
  for (let d = -R; d <= R; d += gap) { ctx.moveTo(cx - uy * d - ux * R, cy + ux * d - uy * R); ctx.lineTo(cx - uy * d + ux * R, cy + ux * d + uy * R); }
  ctx.stroke(); ctx.restore();
}

// ---- a chart's cloud ----
/** how much of a cloud stands at a point, about 0 to 1 */
const cloudAt = (s: Stars, x: number, y: number): number => {
  let v = -1;
  for (const b of s.clouds) {
    const dx = (x - b.x) / b.rx, dy = (y - b.y) / b.ry, d = 1 - Math.sqrt(dx * dx + dy * dy);
    if (d + 0.45 > v) v = Math.max(v, d + (fbm(b.seed, x / 62, y / 62) - 0.5) * 0.95);
  }
  return v;
};
export interface Grid { nx: number; ny: number; step: number; v: Float32Array; at: (x: number, y: number) => number }
/** the cloud sampled once, for its fills and its lines */
export function cloudGrid(s: Stars, step: number): Grid {
  const nx = Math.ceil(W / step) + 1, ny = Math.ceil(H / step) + 1, v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) v[j * nx + i] = cloudAt(s, i * step, j * step);
  return { nx, ny, step, v, at: (x, y) => v[Math.min(ny - 1, Math.round(y / step)) * nx + Math.min(nx - 1, Math.round(x / step))] };
}
/** the cloud above a level, washed in one colour with a soft edge */
export function wash(ctx: Ctx, g: Grid, level: number, color: string, alpha: number): void {
  const small = side(g.nx, g.ny), img = small.ctx.createImageData(g.nx, g.ny);
  small.ctx.fillStyle = color; small.ctx.fillRect(0, 0, 1, 1);
  const col = small.ctx.getImageData(0, 0, 1, 1).data;   // any way a colour is written
  for (let k = 0; k < g.v.length; k += 1) { const a = Math.max(0, Math.min(1, (g.v[k] - level) * 9 + 0.5)); img.data[k * 4] = col[0]; img.data[k * 4 + 1] = col[1]; img.data[k * 4 + 2] = col[2]; img.data[k * 4 + 3] = Math.round(a * alpha * 255); }
  small.ctx.putImageData(img, 0, 0);
  ctx.drawImage(small.canvas, -g.step / 2, -g.step / 2, g.nx * g.step, g.ny * g.step);
}
/** the line where the cloud passes a level */
export function contour(ctx: Ctx, g: Grid, level: number): void {
  const { nx, ny, step, v } = g;
  ctx.beginPath();
  for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    const a = v[j * nx + i] - level, b = v[j * nx + i + 1] - level, c = v[(j + 1) * nx + i + 1] - level, d = v[(j + 1) * nx + i] - level;
    if ((a > 0) === (b > 0) && (a > 0) === (c > 0) && (a > 0) === (d > 0)) continue;
    const px = i * step, py = j * step, cuts: Pt[] = [];
    if ((a > 0) !== (b > 0)) cuts.push([px + step * (a / (a - b)), py]);
    if ((b > 0) !== (c > 0)) cuts.push([px + step, py + step * (b / (b - c))]);
    if ((d > 0) !== (c > 0)) cuts.push([px + step * (d / (d - c)), py + step]);
    if ((a > 0) !== (d > 0)) cuts.push([px, py + step * (a / (a - d))]);
    for (let k = 0; k + 1 < cuts.length; k += 2) { ctx.moveTo(cuts[k][0], cuts[k][1]); ctx.lineTo(cuts[k + 1][0], cuts[k + 1][1]); }
  }
  ctx.stroke();
}

/** a lane from the edge of one sun's drawing to the edge of the other's: both ends, its direction and its length */
export function laneEnds(s: Stars, a: number, b: number, reach: (i: number) => number, pad: number): { from: Pt; to: Pt; ux: number; uy: number; len: number } {
  const p = s.suns[a], q = s.suns[b], d = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
  const ra = Math.min(reach(a) + pad, d * 0.4), rb = Math.min(reach(b) + pad, d * 0.4);
  return { from: [p.x + ux * ra, p.y + uy * ra], to: [q.x - ux * rb, q.y - uy * rb], ux, uy, len: d - ra - rb };
}
/** the outline of a rift's dark, both edges */
export const riftShape = (mid: (y: number) => number, width = 190): Pt[] => {
  const out: Pt[] = [];
  for (let y = -10; y <= H + 10; y += 10) out.push([mid(y) - width / 2, y]);
  for (let y = H + 10; y >= -10; y -= 10) out.push([mid(y) + width / 2, y]);
  return out;
};

// ---- a town ----
export const coastLine = (t: Town, off: number): Pt[] => { const out: Pt[] = []; for (let y = -20; y <= H + 20; y += 7) out.push([coastAt(t.coast!, y) + off, y]); return out; };
export const seaShape = (t: Town): Pt[] => [...coastLine(t, 0), [W + 40, H + 20], [W + 40, -20]];
/** a line set off to one side of a way by a share of its width */
export const beside = (w: Way, off: number): Pt[] => w.line.map((p, i, l) => { const q = l[Math.min(l.length - 1, i + 1)], o = l[Math.max(0, i - 1)], d = dist(o, q) || 1; return [p[0] - ((q[1] - o[1]) / d) * w.width * off, p[1] + ((q[0] - o[0]) / d) * w.width * off]; });
const onQuay = (t: Town, p: Pt): boolean => !!t.coast && p[0] > coastAt(t.coast, p[1]) - 30;
/** the parts of one stretch of wall that stand on dry ground */
function dry(t: Town, a: Pt, b: Pt): [Pt, Pt][] {
  if (!t.river) return [[a, b]];
  const r = t.river, n = Math.max(2, Math.ceil(dist(a, b) / 3)), ok = (p: Pt) => lineDist(p, r.line) > r.width / 2 + 6;
  const out: [Pt, Pt][] = [];
  let from: Pt | null = null, last: Pt | null = null;
  for (let i = 0; i <= n; i += 1) {
    const p: Pt = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    if (ok(p)) { from ??= p; last = p; } else if (from) { out.push([from, last!]); from = null; }
  }
  if (from) out.push([from, last!]);
  return out;
}
/** the wall's stretches: all of it but the quay, the water and the openings at the gates */
export function wallRuns(t: Town): [Pt, Pt][] {
  const out: [Pt, Pt][] = [];
  for (let i = 0; i < t.wall.length; i += 1) {
    const a = t.wall[i], b = t.wall[(i + 1) % t.wall.length];
    if (onQuay(t, a) && onQuay(t, b)) continue;
    const gate = t.gates.find((g) => g.edge === i);
    const parts: [Pt, Pt][] = gate ? [[a, [gate.at[0] - gate.along[0] * 11, gate.at[1] - gate.along[1] * 11]], [[gate.at[0] + gate.along[0] * 11, gate.at[1] + gate.along[1] * 11], b]] : [[a, b]];
    for (const [p, q] of parts) out.push(...dry(t, p, q));
  }
  return out;
}
/** the towers of the wall, with those where it meets a river; and the pair at each gate */
export function towers(t: Town, runs: [Pt, Pt][]): Pt[] {
  const r = t.river;
  const corners = t.wall.filter((p) => !onQuay(t, p) && !(r && lineDist(p, r.line) < r.width / 2 + 12) && t.gates.every((g) => dist(g.at, p) > 30));
  const water = r && !r.stream ? runs.flat().filter((p) => Math.abs(lineDist(p, r.line) - r.width / 2 - 6) < 3.5) : [];
  return [...corners, ...water];
}
export const gateTowers = (t: Town): Pt[] => t.gates.flatMap((g) => [-1, 1].map((s): Pt => [g.at[0] + g.along[0] * s * 15, g.at[1] + g.along[1] * s * 15]));
/** a boat's hull as the path to fill; the function answers points along and across it */
export function hull(ctx: Ctx, b: Town['boats'][number]): (x: number, y: number) => Pt {
  const rad = (b.a * Math.PI) / 180, ux = Math.cos(rad), uy = Math.sin(rad), l = b.len, w = l * 0.34;
  const at = (x: number, y: number): Pt => [b.at[0] + ux * x - uy * y, b.at[1] + uy * x + ux * y];
  ctx.beginPath();
  ctx.moveTo(...at(l / 2, 0)); ctx.quadraticCurveTo(...at(l * 0.12, w / 2 + 1), ...at(-l / 2, w / 2 - 1.4)); ctx.lineTo(...at(-l / 2, -w / 2 + 1.4)); ctx.quadraticCurveTo(...at(l * 0.12, -w / 2 - 1), ...at(l / 2, 0));
  ctx.closePath();
  return at;
}
export function bridgeShape(b: Town['bridges'][number]): { deck: Pt[]; rails: [Pt, Pt][]; piers: Pt[] } {
  const [ux, uy] = b.along, at = (x: number, y: number): Pt => [b.at[0] + ux * x - uy * y, b.at[1] + uy * x + ux * y];
  const w = b.width / 2, l = b.len / 2;
  return { deck: [at(-l, -w), at(l, -w), at(l, w), at(-l, w)], rails: [[at(-l - 4, -w), at(l + 4, -w)], [at(-l - 4, w), at(l + 4, w)]], piers: [at(-b.len * 0.18, -w - 4), at(-b.len * 0.18, w + 4), at(b.len * 0.18, -w - 4), at(b.len * 0.18, w + 4)] };
}
/** a hill town's ditch: the wall pushed out */
export const moat = (t: Town, off = 0): Pt[] => {
  const c = centroid(t.wall);
  return t.wall.map((p) => { const d = dist(p, c) || 1; return [p[0] + ((p[0] - c[0]) / d) * (36 + off), p[1] + ((p[1] - c[1]) / d) * (36 + off)]; });
};
/** the slope lines round a hill town, outside its wall and clear of its roads */
export function slopes(ctx: Ctx, t: Town): void {
  const c = centroid(t.wall), r = dice(t.seed + 31);
  ctx.beginPath();
  for (let i = 0; i < 1500; i += 1) {
    const a = r() * TURN, hit = rayHit(c, a, t.wall);
    if (!hit) continue;
    const d0 = dist(c, hit.at) + 68 + r() * 46, len = between(r, 9, 22);
    const p: Pt = [c[0] + Math.cos(a) * d0, c[1] + Math.sin(a) * d0];
    if (t.roads.some((w) => lineDist(p, w.line) < 14)) continue;
    ctx.moveTo(p[0], p[1]); ctx.lineTo(c[0] + Math.cos(a) * (d0 + len), c[1] + Math.sin(a) * (d0 + len));
  }
  ctx.stroke();
}
