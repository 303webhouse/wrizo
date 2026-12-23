import type { Box } from '../types';
import { isNomad } from '../nomad/flag';

// A CARD'S SHAPE AND ITS TURN (Nomad N3; Nick, Dec 19, 12:54 pm: yes to saving both with the Card; Fable, Dec 20, 7:33 am and Dec 22, 12:05 pm). Two optional fields on the Card itself, inside the Board's
// `boxes` jsonb (zero schema: sync stores the blob whole, as `color` and `lit`). ABSENT = today's Card: no shape, not turned. "None" and a turn of 0 REMOVE the key. Each write stamps the Card's own `updatedAt`,
// so the newer choice wins a merge (store/boxTombstones.ts mergeBoxLists). A value this build does not know is KEPT and draws as an ordinary Card. Only Nomad draws them; every other theme keeps them.

export const CARD_SHAPES = ['square', 'circle', 'triangle', 'hexagon'] as const;
export type CardShape = (typeof CARD_SHAPES)[number];

/** The Card's shape, or null: none chosen, or one this build does not know. */
export const cardShapeOf = (b: Pick<Box, 'cardShape'>): CardShape | null => CARD_SHAPES.find((s) => s === b.cardShape) ?? null;

/** Any angle as whole degrees from -179 to 180; anything that is not a number is 0. */
export function asTurn(deg: unknown): number {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) return 0;
  const d = ((Math.round(deg) % 360) + 360) % 360;
  return d > 180 ? d - 360 : d;
}
/** The Card's turn in whole degrees, clockwise; 0 when it was never turned. */
export const cardTurnOf = (b: Pick<Box, 'cardTurn'>): number => asTurn(b.cardTurn);

/** The Card in a new shape (null: None). The same list when nothing changes. */
export function withCardShape(boxes: Box[], id: string, shape: CardShape | null, now: string): Box[] {
  const at = boxes.find((b) => b.id === id);
  if (!at || (shape === null ? !('cardShape' in at) : at.cardShape === shape)) return boxes;
  return boxes.map((b) => {
    if (b.id !== id) return b;
    const { cardShape: _old, ...rest } = b;
    void _old;
    if (shape === null) return { ...rest, updatedAt: now };
    return { ...rest, updatedAt: now, cardShape: shape };
  });
}

/** The Card turned to `deg` (0, or once round: not turned). The same list when nothing changes. */
export function withCardTurn(boxes: Box[], id: string, deg: number, now: string): Box[] {
  const next = asTurn(deg);
  const at = boxes.find((b) => b.id === id);
  if (!at || (next === 0 ? !('cardTurn' in at) : at.cardTurn === next)) return boxes;
  return boxes.map((b) => {
    if (b.id !== id) return b;
    const { cardTurn: _old, ...rest } = b;
    void _old;
    if (next === 0) return { ...rest, updatedAt: now };
    return { ...rest, updatedAt: now, cardTurn: next };
  });
}

/** Both fields as they are stored, for a writer that copies a Card field by field (Copy To, a preset). */
export const keptShape = (b: Pick<Box, 'cardShape' | 'cardTurn'>): Pick<Box, 'cardShape' | 'cardTurn'> => ({
  ...(b.cardShape !== undefined ? { cardShape: b.cardShape } : {}), ...(b.cardTurn !== undefined ? { cardTurn: b.cardTurn } : {}),
});

// ---------- HOW IT STANDS ON THE BOARD (Fable, Dec 22, 12:05 pm). x, y, w and h stay the unturned box, in fractions of the Board's width. Everything below answers for the Card AS IT IS DRAWN NOW: in Nomad, with its
// turn and its shape; in every other theme, where it is drawn plain, with today's box exactly. A Card nobody turned or shaped never even asks which theme it is. ----------

export interface Point { x: number; y: number }
export interface Area { x: number; y: number; w: number; h: number }
type Unit = readonly [number, number];   // a place in the Card: 0,0 its top left, 1,1 its bottom right

const ROOT3_2 = Math.sqrt(3) / 2;
// the circle is a ring of eleven stars, as the Wrizors drew it (picture 06), its first star just left of the top
const RING: Unit[] = Array.from({ length: 11 }, (_, i) => { const a = ((i * 360) / 11 - 102.3) * (Math.PI / 180); return [0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)] as const; });
/** Each shape's stars, clockwise, in the Card's own box. */
export const SHAPE_STARS: Record<CardShape, readonly Unit[]> = {
  square: [[0, 0], [1, 0], [1, 1], [0, 1]], circle: RING, triangle: [[0.5, 0], [1, 1], [0, 1]], hexagon: [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]],
};
/** Height over width, for a shape that keeps its proportions; null: a square is the Card's own box, any size. */
export const SHAPE_ASPECT: Record<CardShape, number | null> = { square: null, circle: 1, triangle: ROOT3_2, hexagon: ROOT3_2 };
/** Where the size handle, the link's circle and the connecting arm stand: the star nearest the lower right. */
export const SHAPE_HANDLE: Record<CardShape, Unit> = { square: [1, 1], circle: RING[4], triangle: [1, 1], hexagon: [0.75, 1] };

/** Her own Cards of words take a shape; a picture, a drawing, a placed Page and a ported Card keep their own frames. */
export const canShape = (b: Box): boolean => b.kind === 'text' && !b.file && !b.sourceEntryId;
export const canTurn = (b: Box): boolean => b.kind === 'text' || b.kind === 'ink' || b.kind === 'page-pin';
export const drawnShape = (b: Box): CardShape | null => (b.cardShape !== undefined && canShape(b) && isNomad() ? cardShapeOf(b) : null);
export const drawnTurn = (b: Box): number => (b.cardTurn !== undefined && canTurn(b) && isNomad() ? cardTurnOf(b) : 0);

const spin = (x: number, y: number, deg: number): Point => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return { x: x * c - y * s, y: x * s + y * c }; };
/** A place in the Card, on the Board, as drawn. */
export function pointOn(b: Box, [ux, uy]: Unit): Point {
  const deg = drawnTurn(b);
  if (!deg) return { x: b.x + ux * b.w, y: b.y + uy * b.h };
  const p = spin((ux - 0.5) * b.w, (uy - 0.5) * b.h, deg);
  return { x: b.x + b.w / 2 + p.x, y: b.y + b.h / 2 + p.y };
}
export const handlePoint = (b: Box): Point => pointOn(b, SHAPE_HANDLE[drawnShape(b) ?? 'square']);
/** The drawn outline's corners: the shape's stars, or the Card's own four. */
export const turnedCorners = (b: Box): Point[] => SHAPE_STARS[drawnShape(b) ?? 'square'].map((u) => pointOn(b, u));
/** The upright box round the Card as drawn. */
export function outerBox(b: Box): Area {
  if (!drawnTurn(b)) return { x: b.x, y: b.y, w: b.w, h: b.h };
  const all = turnedCorners(b), xs = all.map((p) => p.x), ys = all.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
/** What can be seen of the Board, in px down the Board. */
export interface BoardView { top: number; bottom: number }
/** The turning handle's place on the Card's own upright: px from the Card's middle toward its head (past the foot is less than nothing). Above the head; or past the foot, where above is off the Board or off
 *  the window; or, on a Card taller than what is seen, over the Card at the seen end, clear of the strip of shapes at the window's foot. */
export const TURN_OUT = 45;
export function turnPlace(b: Box, pageWidthPx: number, view: BoardView | null): number {
  const a = (drawnTurn(b) * Math.PI) / 180, half = (b.h * pageWidthPx) / 2, cx = (b.x + b.w / 2) * pageWidthPx, cy = (b.y + b.h / 2) * pageWidthPx;
  const holds = (t: number, top: number, foot: number) => { const x = cx + Math.sin(a) * t, y = cy - Math.cos(a) * t; return x >= 0 && x <= pageWidthPx && y >= 0 && (!view || (y >= view.top + top && y <= view.bottom - foot)); };
  const past = half + TURN_OUT, edge = past + 8;
  if (holds(edge, 0, 0)) return past;
  if (holds(-edge, 0, 0) || !view) return -past;
  for (let t = past; t > -past; t -= 4) if (Math.abs(t) >= 32 && holds(t, 16, 90)) return t;
  return -past;
}
/** The room it needs: as drawn, and as the other themes draw it, so what is kept clear here is clear there too. */
export function roomOf(b: Box): Area {
  const o = outerBox(b);
  if (!drawnTurn(b)) return o;
  const x = Math.min(o.x, b.x), y = Math.min(o.y, b.y);
  return { x, y, w: Math.max(o.x + o.w, b.x + b.w) - x, h: Math.max(o.y + o.h, b.y + b.h) - y };
}
/** The lowest it reaches: where the next Card may stand. */
export const lowestEdge = (b: Box): number => { if (!drawnTurn(b)) return b.y + b.h; const r = roomOf(b); return r.y + r.h; };

/** The Card moved just enough to stand whole on the Board (x from 0 to 1, y from 0 to `maxY`). */
export function keptOnBoard<B extends Box>(b: B, maxY: number): B {
  const r = roomOf(b);
  const dx = r.x < 0 ? -r.x : r.x + r.w > 1 ? Math.max(1 - r.x - r.w, -r.x) : 0, dy = r.y < 0 ? -r.y : r.y + r.h > maxY ? Math.max(maxY - r.y - r.h, -r.y) : 0;
  return dx || dy ? { ...b, x: b.x + dx, y: b.y + dy } : b;
}
/** The right-hand point of the Card's outline, half way down: where a link pulled from the Connect knob starts. */
export function rightPoint(b: Box): Point {
  const c = pointOn(b, [0.5, 0.5]), r = pointOn(b, [1, 0.5]);
  return wayOut(turnedCorners(b), c, r.x - c.x, r.y - c.y);
}
/** Almost straight is straight: within 3 degrees of a quarter turn, the quarter turn. */
export const straighten = (deg: number): number => { const near = Math.round(deg / 90) * 90; return Math.abs(deg - near) <= 3 ? near : deg; };

/** A pointer's move, in the Card's own axes. */
export const inOwnAxes = (b: Box, dx: number, dy: number): Point => (drawnTurn(b) ? spin(dx, dy, -drawnTurn(b)) : { x: dx, y: dy });
/** The Card at a new size with the corner across from the handle held where it was: a turned Card grows about its centre, so it has to be moved back. */
export function holdCorner(was: Box, now: Box): Box {
  if (!drawnTurn(was)) return now;
  const a = pointOn(was, [0, 0]), z = pointOn(now, [0, 0]);
  return { ...now, x: Math.max(0, now.x + a.x - z.x), y: Math.max(0, now.y + a.y - z.y) };
}
/** A shape that keeps its proportions, sized so its handle follows the pointer (`d` in the Card's own axes) as near as those proportions allow. */
export function shapeSizedBy(b: Box, shape: CardShape, d: Point, minW: number): { w: number; h: number } | null {
  const a = SHAPE_ASPECT[shape];
  if (a === null) return null;
  const [hx, hy] = SHAPE_HANDLE[shape], ky = hy * a;
  const w = Math.max(minW, b.w + (d.x * hx + d.y * ky) / (hx * hx + ky * ky));
  return { w, h: w * a };
}
/** Where the way from `c` toward (dx, dy) leaves a convex outline. */
export function wayOut(outline: readonly Point[], c: Point, dx: number, dy: number): Point {
  let best = 0;
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length], ex = q.x - p.x, ey = q.y - p.y, det = dx * ey - dy * ex;
    if (Math.abs(det) < 1e-12) return;
    const t = ((p.x - c.x) * ey - (p.y - c.y) * ex) / det, u = ((p.x - c.x) * dy - (p.y - c.y) * dx) / det;
    if (t > best && u >= -1e-9 && u <= 1 + 1e-9) best = t;
  });
  return { x: c.x + dx * best, y: c.y + dy * best };
}
