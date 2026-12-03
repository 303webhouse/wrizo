// VISUAL 2.2 - FRAMES (data D2, Nick, Nov 23: "frames ... saved as things she can still change tomorrow"; slice 2's line: "draw, Cut, gutters, screen shapes, reading order"). A frame is a shape of kind
// 'frame' (store/inkShape.ts): a stroke with two corners, so she changes it by its corners and a client that knows no frames paints it as ink. Nothing else is saved: the reading order is worked out.
// Pure: no DOM, the sheet's width passed in, points normalized by it.
import { shapeOf } from './ink';
import { shapeStroke } from './inkShape';
import type { Stroke } from '../types';

type Pt = { x: number; y: number };
export type ScreenShape = 'free' | '4:3' | '16:9' | '2.39:1' | '9:16';
export const SCREEN_SHAPES: readonly { id: ScreenShape; ratio: number | null }[] = [
  { id: 'free', ratio: null }, { id: '4:3', ratio: 4 / 3 }, { id: '16:9', ratio: 16 / 9 }, { id: '2.39:1', ratio: 2.39 }, { id: '9:16', ratio: 9 / 16 },
];
export const screenRatio = (id: ScreenShape): number | null => SCREEN_SHAPES.find((s) => s.id === id)?.ratio ?? null;

export type Gutter = 'narrow' | 'medium' | 'wide';
export const GUTTERS: readonly Gutter[] = ['narrow', 'medium', 'wide'];
export const GUTTER_PX: Record<Gutter, number> = { narrow: 6, medium: 14, wide: 28 };   // in the sheet's own drawing units

const SLIVER = 0.04;   // neither piece of a cut may be thinner than this, in sheet widths

/** Where a drag from `a` to `to` ends a frame: where she is, or with a screen shape the smallest frame of that shape which reaches her. */
export function frameEnd(a: Pt, to: Pt, ratio: number | null): Pt {
  if (!ratio) return { x: to.x, y: to.y };
  const w = Math.max(Math.abs(to.x - a.x), Math.abs(to.y - a.y) * ratio), h = w / ratio;
  return { x: a.x + (to.x < a.x ? -w : w), y: a.y + (to.y < a.y ? -h : h) };
}

interface Rect { x0: number; y0: number; x1: number; y1: number }
function rectOf(stroke: Stroke): Rect | null {
  const shape = stroke.eraser ? null : shapeOf(stroke);
  if (shape?.kind !== 'frame') return null;
  const { a, b } = shape;
  return { x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) };
}

/**
 * CUT: a drag across parts a frame into top and bottom, a drag down into left and right, with the gutter between. Every frame the drag covers at least half of is cut, if both pieces would be worth having.
 * Answers the same array when nothing was cut.
 */
export function cutFrames(strokes: Stroke[], from: Pt, to: Pt, gutter: number): Stroke[] {
  const across = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
  const at = across ? (from.y + to.y) / 2 : (from.x + to.x) / 2;
  const lo = across ? Math.min(from.x, to.x) : Math.min(from.y, to.y), hi = across ? Math.max(from.x, to.x) : Math.max(from.y, to.y);
  let cut = false;
  const next = strokes.flatMap((stroke) => {
    const r = rectOf(stroke);
    if (!r) return [stroke];
    const [start, stop] = across ? [r.x0, r.x1] : [r.y0, r.y1];       // the side the drag runs along
    const [near, far] = across ? [r.y0, r.y1] : [r.x0, r.x1];         // the side it parts
    const covered = Math.min(hi, stop) - Math.max(lo, start);
    const first = at - gutter / 2, second = at + gutter / 2;
    if (hi <= lo || covered < (stop - start) / 2 || first - near < SLIVER || far - second < SLIVER) return [stroke];
    cut = true;
    const piece = (a: Pt, b: Pt) => shapeStroke(stroke, { kind: 'frame', a, b }, 1);
    return across
      ? [piece({ x: r.x0, y: r.y0 }, { x: r.x1, y: first }), piece({ x: r.x0, y: second }, { x: r.x1, y: r.y1 })]
      : [piece({ x: r.x0, y: r.y0 }, { x: first, y: r.y1 }), piece({ x: second, y: r.y0 }, { x: r.x1, y: r.y1 })];
  });
  return cut ? next : strokes;
}

type Placed = Rect & { i: number };
const TOUCH = 1e-6;

// the groups a clear straight gap parts the frames into, along one way; one group when there is no such gap
function parted(list: Placed[], lo: 'x0' | 'y0', hi: 'x1' | 'y1'): Placed[][] {
  const sorted = [...list].sort((a, b) => a[lo] - b[lo]);
  const groups: Placed[][] = [];
  let reach = -Infinity;
  for (const r of sorted) {
    if (r[lo] >= reach - TOUCH) groups.push([r]);
    else groups[groups.length - 1].push(r);
    reach = Math.max(reach, r[hi]);
  }
  return groups;
}

// tiers from the top first; within a tier, columns from the left; frames that overlap, as they stand from the top
function order(list: Placed[]): Placed[] {
  if (list.length < 2) return list;
  const tiers = parted(list, 'y0', 'y1');
  if (tiers.length > 1) return tiers.flatMap(order);
  const columns = parted(list, 'x0', 'x1');
  if (columns.length > 1) return columns.flatMap(order);
  return [...list].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
}

/** The frames in reading order, as their places in the array: left to right, top to bottom, by the gutters between them. */
export function readingOrder(strokes: Stroke[]): number[] {
  return order(strokes.flatMap((s, i) => { const r = rectOf(s); return r ? [{ ...r, i }] : []; })).map((r) => r.i);
}
