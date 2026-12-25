// GUIDES, FOR AS LONG AS SHE IS THERE (INK, Dec 24; next-wave-4-brief-dec24.md, section 2). PURE: the geometry only. Places are a Sheet's own (both ways by its width, as strokes are kept).
// A guide never changes a stroke already drawn: it only says where the one under her hand runs (the ruler's edge, a way to a vanishing point, a grid line it starts on), where a shape's corners stand (the grid's
// crossings), and what a stroke's twin across the middle is. Nothing here is saved, printed or put in a file.
import { mapStroke } from './ink';
import type { Stroke } from '../types';

export type GridKind = 'square' | 'dots' | 'slanted' | 'hex';
export interface Pt { x: number; y: number }
/** a point on it and its way, one long */
export interface Line { o: Pt; d: Pt }
export interface GuideSet { ruler: { a: Pt; b: Pt } | null; grid: GridKind | null; /** the grid's size, in the Sheet's own units */ cell: number; snap: boolean; /** none, or one, two or three vanishing points */ points: Pt[]; mirror: boolean; ghost: boolean }

export const CELLS: readonly number[] = [20, 30, 40, 60, 80, 120];
export const NO_GUIDES: GuideSet = { ruler: null, grid: null, cell: 40, snap: false, points: [], mirror: false, ghost: false };
export const anyGuide = (g: GuideSet): boolean => !!g.ruler || !!g.grid || g.points.length > 0 || g.mirror || g.ghost;

/** the ways a grid's lines run, in degrees */
export const WAYS: Record<GridKind, readonly number[]> = { square: [0, 90], dots: [0, 90], slanted: [30, 90, 150], hex: [0, 60, 120] };
/** the step of a grid of size `cell`: a hex grid's is its side, half its cell across */
export const stepOf = (kind: GridKind, cell: number): number => (kind === 'hex' ? cell / 2 : cell);
/** how far apart two of a grid's parallel lines stand, for the step `s` */
export const apart = (kind: GridKind, s: number): number => (kind === 'square' || kind === 'dots' ? s : (s * Math.sqrt(3)) / 2);
const way = (deg: number): Pt => ({ x: Math.cos((deg * Math.PI) / 180), y: Math.sin((deg * Math.PI) / 180) });
const len = (x: number, y: number): number => Math.hypot(x, y);
const unit = (a: Pt, b: Pt): Pt => { const l = len(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; };

export const project = (p: Pt, l: Line): Pt => { const t = (p.x - l.o.x) * l.d.x + (p.y - l.o.y) * l.d.y; return { x: l.o.x + l.d.x * t, y: l.o.y + l.d.y * t }; };
export const offLine = (p: Pt, l: Line): number => Math.abs((p.x - l.o.x) * -l.d.y + (p.y - l.o.y) * l.d.x);
export const lineThrough = (a: Pt, b: Pt): Line => ({ o: a, d: unit(a, b) });

/** the crossing of a grid's lines nearest to `p` */
export function nearestNode(kind: GridKind, s: number, p: Pt): Pt {
  if (kind === 'square' || kind === 'dots') return { x: Math.round(p.x / s) * s, y: Math.round(p.y / s) * s };
  const u = way(kind === 'hex' ? 0 : 30), v = way(kind === 'hex' ? 60 : 90), det = u.x * v.y - u.y * v.x;
  const i = (p.x * v.y - p.y * v.x) / det / s, j = (u.x * p.y - u.y * p.x) / det / s;
  let best: Pt = { x: 0, y: 0 }, near = Infinity;
  for (const a of [Math.floor(i), Math.ceil(i)]) for (const b of [Math.floor(j), Math.ceil(j)]) {
    const q = { x: (a * u.x + b * v.x) * s, y: (a * u.y + b * v.y) * s }, d = len(q.x - p.x, q.y - p.y);
    if (d < near) { near = d; best = q; }
  }
  return best;
}

const TOWARD = Math.cos((10 * Math.PI) / 180);   // "sets off toward a point": within ten degrees of the way to it (or straight from it)
const ALONG = Math.cos((25 * Math.PI) / 180);    // and along a grid line: within twenty-five of the line's own way
/** the line a stroke that starts at `a`, and has set off toward `b`, runs along; null where it is free. `s`: the grid's step; `near`: how close is "within", in the same places. `b` null: only the ruler can say yet */
export function lineFor(g: GuideSet, s: number, near: number, a: Pt, b: Pt | null): Line | null {
  if (g.ruler) { const l = lineThrough(g.ruler.a, g.ruler.b); if (offLine(a, l) <= near) return l; }
  if (!b) return null;
  const u = unit(a, b);
  let best: Line | null = null, fit = TOWARD;
  for (const v of g.points) {
    if (len(v.x - a.x, v.y - a.y) < near) continue;
    const d = unit(a, v), f = Math.abs(u.x * d.x + u.y * d.y);
    if (f >= fit) { fit = f; best = { o: a, d }; }
  }
  if (best || !g.grid || !g.snap) return best;
  const sp = apart(g.grid, s);
  let along = ALONG;
  for (const deg of WAYS[g.grid]) {
    const d = way(deg), n = { x: -d.y, y: d.x }, at = a.x * n.x + a.y * n.y, off = at - Math.round(at / sp) * sp, f = Math.abs(u.x * d.x + u.y * d.y);
    if (Math.abs(off) <= near && f >= along) { along = f; best = { o: { x: a.x - n.x * off, y: a.y - n.y * off }, d }; }
  }
  return best;
}
/** where a shape's corner (or a piece of lettering's) stands: on the grid's crossing where Snap is on, else on the ruler where it is near, else where she put it */
export function cornerAt(g: GuideSet, s: number, near: number, p: Pt): Pt {
  if (g.grid && g.snap) return nearestNode(g.grid, s, p);
  if (g.ruler) { const l = lineThrough(g.ruler.a, g.ruler.b); if (offLine(p, l) <= near) return project(p, l); }
  return p;
}
/** a stroke's twin across the middle of the Sheet, a stroke of its own; null for lettering, which would read backwards */
export function mirrored(stroke: Stroke): Stroke | null {
  return stroke.letter ? null : mapStroke(stroke, (p) => ({ x: 1 - p.x, y: p.y }));
}
/** the parallel lines of one way across a box `w` by `h`, each from end to end (longer than the box) */
export function gridLines(kind: GridKind, s: number, deg: number, w: number, h: number): [Pt, Pt][] {
  const d = way(deg), n = { x: -d.y, y: d.x }, sp = apart(kind, s), reach = len(w, h);
  const at = [0, w * n.x, h * n.y, w * n.x + h * n.y], from = Math.ceil(Math.min(...at) / sp - 1e-9), to = Math.floor(Math.max(...at) / sp + 1e-9);
  const out: [Pt, Pt][] = [];
  for (let k = from; k <= to; k++) {
    const o = { x: n.x * k * sp, y: n.y * k * sp }, mid = o.x * d.x + o.y * d.y, c = w / 2 * d.x + h / 2 * d.y - mid;
    out.push([{ x: o.x + d.x * (c - reach), y: o.y + d.y * (c - reach) }, { x: o.x + d.x * (c + reach), y: o.y + d.y * (c + reach) }]);
  }
  return out;
}
/** flat-topped hexagons of side `s` over a box `w` by `h`: each one's six corners */
export function hexes(s: number, w: number, h: number): Pt[][] {
  const out: Pt[][] = [], high = Math.sqrt(3) * s;
  for (let i = 0; i * 1.5 * s - s <= w; i++) for (let j = 0; j * high - high <= h; j++) {
    const cx = i * 1.5 * s, cy = j * high + (i % 2 ? high / 2 : 0);
    out.push([0, 60, 120, 180, 240, 300].map((deg) => { const d = way(deg); return { x: cx + d.x * s, y: cy + d.y * s }; }));
  }
  return out;
}
/** where the vanishing points start, for one, two or three of them, on a Sheet `h` high in widths: on a low horizon, the two far pair off the Sheet, the third far below */
export function startPoints(n: number, h: number): Pt[] {
  const eye = h * 0.38;
  return n === 1 ? [{ x: 0.5, y: eye }] : n === 2 ? [{ x: -0.1, y: eye }, { x: 1.1, y: eye }] : n === 3 ? [{ x: -0.1, y: eye }, { x: 1.1, y: eye }, { x: 0.5, y: h * 1.25 }] : [];
}
export const startRuler = (h: number): { a: Pt; b: Pt } => ({ a: { x: 0.15, y: h * 0.5 }, b: { x: 0.85, y: h * 0.5 } });
