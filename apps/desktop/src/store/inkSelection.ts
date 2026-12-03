// VISUAL 1b.3 - SELECT, the geometry alone (Fable, Dec 2, 2:08 pm: "loop, box, move, resize, copy, delete"). Pure, like ink.ts: no DOM, the sheet's width passed in, points normalized by it.
// A selection is a list of stroke indices and lives for as long as it stands on her screen; nothing about it is stored. Every act answers with a new strokes array.
import { ERASER_WIDTH, nearestNib, strokeAt, strokeBox, strokeWidth, tipOf } from './ink';
import type { Stroke } from '../types';

export interface Pt { x: number; y: number }
export interface SelBox { x0: number; y0: number; x1: number; y1: number }

export const boxShape = (a: Pt, b: Pt): Pt[] => [{ x: a.x, y: a.y }, { x: b.x, y: a.y }, { x: b.x, y: b.y }, { x: a.x, y: b.y }];

function inside(p: Pt, poly: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

// places along the line, evenly: a long straight stretch keeps few points, so counting its points would not say how much of it is inside
function along(points: Stroke['points'], step: number): Pt[] {
  const out: Pt[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

const meets = (a: SelBox, b: SelBox) => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;

/** The box of what is selected, by its ink alone. Null when no ink is among them. */
export function selectionBox(strokes: Stroke[], indices: number[]): SelBox | null {
  let out: SelBox | null = null;
  for (const i of indices) {
    const s = strokes[i];
    const b = s && !s.eraser ? strokeBox(s) : null;
    if (!b) continue;
    out = out ? { x0: Math.min(out.x0, b.x0), y0: Math.min(out.y0, b.y0), x1: Math.max(out.x1, b.x1), y1: Math.max(out.y1, b.y1) } : { ...b };
  }
  return out;
}

// the erase clause (as a move's, ink.ts strokeGroupAt): a rub that touches the taken ink goes where it goes, or the rubbed-out parts would come back
function withErasers(strokes: Stroke[], ink: number[]): number[] {
  const all = selectionBox(strokes, ink);
  if (!all) return [];
  const out = new Set(ink);
  strokes.forEach((s, i) => { const b = s.eraser ? strokeBox(s) : null; if (b && meets(b, all)) out.add(i); });
  return [...out].sort((a, b) => a - b);
}

/** A loop's or a box's catch: every ink stroke with half or more of its length inside. */
export function pickInShape(strokes: Stroke[], poly: Pt[], sheetW: number): number[] {
  if (poly.length < 3) return [];
  const step = 4 / (sheetW || 1);
  const ink: number[] = [];
  strokes.forEach((s, i) => {
    if (s.eraser || !s.points.length) return;
    const at = along(s.points, step);
    if (at.filter((p) => inside(p, poly)).length * 2 >= at.length) ink.push(i);
  });
  return withErasers(strokes, ink);
}

/** A tap's catch: the one stroke under it. */
export function pickAt(strokes: Stroke[], x: number, y: number, sheetW: number): number[] {
  const i = strokeAt(strokes, x, y, sheetW);
  return i == null ? [] : withErasers(strokes, [i]);
}

/** Resize about a fixed point: the points and the line's weight together, so a drawing made bigger looks like itself. An erase's width is kept in `size` only once it has been resized. */
export function scaleSelection(strokes: Stroke[], indices: number[], anchor: Pt, k: number): Stroke[] {
  const set = new Set(indices);
  const hundredth = (v: number) => Math.round(v * 100) / 100;
  return strokes.map((s, i) => {
    if (!set.has(i)) return s;
    const points = s.points.map((p) => ({ ...p, x: anchor.x + (p.x - anchor.x) * k, y: anchor.y + (p.y - anchor.y) * k }));
    if (s.eraser) return { ...s, points, size: hundredth(Math.min(512, Math.max(4, (strokeWidth(s) || ERASER_WIDTH) * k))) };
    const size = hundredth(Math.min(64, Math.max(0.5, strokeWidth(s) * k)));
    return { ...s, points, size, nib: nearestNib(tipOf(s), size) };
  });
}

const COPY_PX = 12;
/** Copy: the same strokes again, beside the old. With a rub among them they go clear below and to the back, so a copied rub can never bite the originals or anything drawn since. */
export function copySelection(strokes: Stroke[], indices: number[], sheetW: number): { next: Stroke[]; indices: number[] } {
  const box = selectionBox(strokes, indices);
  if (!box) return { next: strokes, indices: [] };
  const rubbed = indices.some((i) => strokes[i].eraser);
  const step = COPY_PX / (sheetW || 1);
  const dx = rubbed ? 0 : step, dy = rubbed ? box.y1 - box.y0 + step * 3 : step;
  const copies: Stroke[] = indices.map((i) => ({ ...strokes[i], points: strokes[i].points.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy })) }));
  const next = rubbed ? [...copies, ...strokes] : [...strokes, ...copies];
  const first = rubbed ? 0 : strokes.length;
  return { next, indices: copies.map((_, i) => first + i) };
}

/** Delete: the ink goes, and with it any rub that is left with no earlier ink to rub. */
export function deleteSelection(strokes: Stroke[], indices: number[]): Stroke[] {
  const gone = new Set(indices.filter((i) => !strokes[i].eraser));
  const kept: Stroke[] = [];
  const keptInk: SelBox[] = [];
  const taken = new Set(indices);
  strokes.forEach((s, i) => {
    if (gone.has(i)) return;
    const b = strokeBox(s);
    if (s.eraser) { if (taken.has(i) && !(b && keptInk.some((k) => meets(k, b)))) return; }
    else if (b) keptInk.push(b);
    kept.push(s);
  });
  return kept;
}
