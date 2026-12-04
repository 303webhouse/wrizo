// VISUAL 2.4 - SHAPES (data D2, Nick, Nov 23: "shapes, arrows ... saved as things she can still change tomorrow, not as flat ink"). A shape is an ordinary stroke that also says what it is: `shape`, a kind and
// two ends. Its points are made from those ends, so every painter, Select, Export and a client that knows no shapes treat it as ink; the ends are what let her change it later.
// Pure, like ink.ts: no DOM, the sheet's width passed in, points normalized by it.
import { shapeOf, strokeWidth } from './ink';
import type { Stroke, StrokePoint, StrokeShape, StrokeShapeKind } from '../types';

export { shapeOf };
export const SHAPE_KINDS: readonly StrokeShapeKind[] = ['line', 'arrow', 'box', 'circle'];

type Pt = { x: number; y: number };
const HEAD_ANGLE = (28 * Math.PI) / 180;
const HEAD_PX = 10;       // an arrow's head: at least this long, longer with a wider line, never near half the arrow
const OVAL_STEPS = 72;
const NEARLY_ROUND = 0.12;

// each turning point given twice: the ink painter curves through the middles of its points, and a doubled point is where that curve turns sharply
const sharp = (path: Pt[]): StrokePoint[] => path.flatMap((p, i) => (i === 0 || i === path.length - 1 ? [{ x: p.x, y: p.y }] : [{ x: p.x, y: p.y }, { x: p.x, y: p.y }]));

export function shapePoints({ kind, a, b }: StrokeShape, width: number, sheetW: number): StrokePoint[] {
  if (kind === 'box' || kind === 'frame') return sharp([a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }, a]);
  if (kind === 'circle') {
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, rx = Math.abs(b.x - a.x) / 2, ry = Math.abs(b.y - a.y) / 2;
    return Array.from({ length: OVAL_STEPS + 1 }, (_, i) => { const t = (i / OVAL_STEPS) * Math.PI * 2; return { x: cx + rx * Math.cos(t), y: cy + ry * Math.sin(t) }; });
  }
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  if (kind === 'line' || !length) return [{ x: a.x, y: a.y }, { x: b.x, y: b.y }];
  const head = Math.min(Math.max(HEAD_PX, width * 4) / (sheetW || 1), length * 0.45);
  const way = Math.atan2(b.y - a.y, b.x - a.x);
  const wing = (side: number): Pt => ({ x: b.x - head * Math.cos(way + side * HEAD_ANGLE), y: b.y - head * Math.sin(way + side * HEAD_ANGLE) });
  return sharp([a, b, wing(1), b, wing(-1)]);
}

/** The stroke her pen would draw, as a shape: its brush, ink and width kept. A shape has no pressure to follow. */
export function shapeStroke(base: Stroke, shape: StrokeShape, sheetW: number): Stroke {
  const out: Stroke = { ...base, shape, points: [] };
  delete out.press;
  out.points = shapePoints(shape, strokeWidth(out), sheetW);
  return out;
}

/** A circle dragged very nearly square is round. */
export function roundEnd(a: Pt, b: Pt): Pt {
  const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y), side = Math.max(w, h);
  if (!side || Math.abs(w - h) > NEARLY_ROUND * side) return { x: b.x, y: b.y };
  return { x: a.x + (b.x < a.x ? -side : side), y: a.y + (b.y < a.y ? -side : side) };
}

/** Where she can take hold of it: a line's or an arrow's two ends, a box's or a circle's four corners. */
export function shapeHandles({ kind, a, b }: StrokeShape): Pt[] {
  return kind === 'line' || kind === 'arrow' ? [a, b] : [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
}

/** The shape with one handle taken to `to`: an end moves alone; a corner keeps the corner opposite. */
export function moveHandle(shape: StrokeShape, handle: number, to: Pt): StrokeShape {
  const end = { x: to.x, y: to.y };
  if (shape.kind === 'line' || shape.kind === 'arrow') return handle === 0 ? { ...shape, a: end } : { ...shape, b: end };
  const stays = shapeHandles(shape)[(handle + 2) % 4];
  return { kind: shape.kind, a: { x: stays.x, y: stays.y }, b: end };
}
