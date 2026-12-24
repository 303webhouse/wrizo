// ARBOR'S MAP: WHERE ITS LIVE PIECES STAND (VISUAL-B; Fable, Dec 23, 8:04 pm: the border, the compass rose and the title's frame are live things over the picture). Pure: the same coasts and the same window
// give the same places on every device, so the compass lines drawn into the picture meet the live rose.
import { apart, fill, type Win } from '../field';
import { W, H, SEA, type Land } from '../../land/land';
import type { Lines, Point } from '../../land/lines';

/** the margin of bare paper, and the rose's reach, in u (a point of the large picture at 2560) */
export const ARBOR_MARGIN = 36, ROSE_R = 62;
export interface Spot { x: number; y: number }
export interface Box { x0: number; y0: number; x1: number; y1: number }
const CELL = 8, SHEET_W = 1600, SHEET_H = 1000;

/** the window in coarse cells of 8 map units: fine enough to stand a rose or a title, cheap enough to ask for on the page */
const cellsOf = (win: Win) => { const cell = CELL * win.k; return { cell, cols: Math.ceil(win.w / cell), rows: Math.ceil(win.h / cell), u: win.k / 1.012 }; };
const ring = (points: Point[], win: Win, cell: number): number[] => points.flatMap((p) => [((p[0] * SHEET_W - win.x0) * win.k) / cell, ((p[1] * SHEET_H - win.y0) * win.k) / cell]);

/** where the compass rose stands: the widest sea she has room on, or the upper right corner when there is none */
export function arborRose(lines: Lines, win: Win): Spot {
  const { cell, cols, rows, u } = cellsOf(win), land = fill(lines.coasts.map((r) => ring(r.points, win, cell)), cols, rows), far = apart(land, cols, rows), inset = (ARBOR_MARGIN + 70) * u;
  let best = 0, x = win.w - 158 * u, y = 190 * u;
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
    const px = (i + 0.5) * cell, py = (j + 0.5) * cell;
    // its lily stands well above it, so it keeps further from the top than from the sides
    if (px < inset || py < inset + 28 * u || px > win.w - inset || py > win.h - inset) continue;
    const clear = far[j * cols + i] * cell;
    // the widest water, and of two alike the one nearer the upper right, where old mapmakers put it
    const score = Math.min(clear, 180 * u) - (win.w - px + py) * 0.04;
    if (clear > 72 * u && score > best) { best = score; x = px; y = py; }
  }
  return { x, y };
}

/**
 * Where the title's frame lies: the widest blank ground, clear of coasts, rivers, lakes, high ground, the margin, the rose and whatever she has set down (`keep`, in picture points). `half` is the half width of its
 * panel in u. Its middle, in picture points.
 */
export function arborTitle(land: Land, lines: Lines, win: Win, rose: Spot, half: number, keep: Box[] = []): Spot {
  const { cell, cols, rows, u } = cellsOf(win), busy = new Uint8Array(cols * rows);
  const mark = (i: number, j: number) => { if (i >= 0 && j >= 0 && i < cols && j < rows) busy[j * cols + i] = 1; };
  const trace = (flat: number[], closed: boolean, skip?: boolean[]) => {
    const n = flat.length / 2;
    for (let s = 0; s < n - (closed ? 0 : 1); s += 1) {
      if (skip?.[s]) continue;
      const t = (s + 1) % n, ax = flat[2 * s], ay = flat[2 * s + 1], dx = flat[2 * t] - ax, dy = flat[2 * t + 1] - ay, steps = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) * 2));
      for (let p = 0; p <= steps; p += 1) mark(Math.floor(ax + (dx * p) / steps), Math.floor(ay + (dy * p) / steps));
    }
  };
  for (const r of lines.coasts) trace(ring(r.points, win, cell), true, r.edge);
  for (const r of lines.rivers) trace(ring(r.points, win, cell), false);
  const lakes = fill(lines.lakes.map((r) => ring(r.points, win, cell)), cols, rows);
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
    const px = (i + 0.5) * cell, py = (j + 0.5) * cell, k = j * cols + i, edge = ARBOR_MARGIN * u;
    const gi = Math.max(0, Math.min(W - 1, Math.round(((win.x0 + px / win.k) / SHEET_W) * (W - 1)))), gj = Math.max(0, Math.min(H - 1, Math.round(((win.y0 + py / win.k) / SHEET_H) * (H - 1))));
    const reach = (ROSE_R + 26) * u;
    if (lakes[k] || land.z[gj * W + gi] > SEA + 36 || px < edge || py < edge || px > win.w - edge || py > win.h - edge) busy[k] = 1;
    else if ((px - rose.x) * (px - rose.x) + (py - rose.y) * (py - rose.y) < reach * reach) busy[k] = 1;
    else if (keep.some((b) => px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1)) busy[k] = 1;
  }
  // how much is busy under a box, at any place, from running sums
  const sum = new Int32Array((cols + 1) * (rows + 1));
  for (let j = 0; j < rows; j += 1) for (let i = 0, run = 0; i < cols; i += 1) { run += busy[j * cols + i]; sum[(j + 1) * (cols + 1) + i + 1] = sum[j * (cols + 1) + i + 1] + run; }
  const a = Math.ceil(((half + 18) * u) / cell), b = Math.ceil((52 * u) / cell), far = apart(busy, cols, rows);
  let best = -1e18, x = win.w / 2, y = (ARBOR_MARGIN + 80) * u;
  for (let j = b; j < rows - b; j += 1) for (let i = a; i < cols - a; i += 1) {
    const under = sum[(j + b) * (cols + 1) + i + a] - sum[(j - b) * (cols + 1) + i + a] - sum[(j + b) * (cols + 1) + i - a] + sum[(j - b) * (cols + 1) + i - a];
    const px = (i + 0.5) * cell, py = (j + 0.5) * cell;
    // nothing under it first; then room round it, and of two alike the one nearer the upper left
    const score = -under * 1e6 + Math.min(far[j * cols + i] * cell, 200 * u) - (px + py) * 0.02;
    if (score > best) { best = score; x = px; y = py; }
  }
  return { x, y };
}
