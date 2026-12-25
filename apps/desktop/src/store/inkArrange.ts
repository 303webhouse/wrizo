// VISUAL 5.3 - THE REST OF SELECT (Fable, Dec 24, next wave two, part 7): Turn, Flip, Forward and Back, Line Up. Pure, like inkSelection.ts: no DOM, the sheet's width passed in, points normalized by it.
// Each act here answers with the same strokes, moved, or in another order. Group (store/inkGroup.ts) is the one that keeps something: a short id on a stroke.
import { letterOf, shapeOf, strokeBox, strokeWidth, mapStroke, translateGroup } from './ink';
import { letterStroke } from './inkLetter';
import { shapeStroke } from './inkShape';
import { groupOf, oneGroup } from './inkGroup';
import { along, meets, selectionBox, type Pt, type SelBox } from './inkSelection';
import type { Letter, Stroke } from '../types';

export type Way = 'turn' | 'flip';
export type Order = 'back' | 'forward';
export type Edge = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type ArrangeAct = Way | Order | Edge | 'group' | 'ungroup';
/** The paper's edges in the stroke frame, and the drawing's foot. */
export interface Paper { minX: number; maxX: number; minY: number; maxY: number }

const inkOf = (strokes: Stroke[], indices: number[]) => indices.filter((i) => strokes[i] && !strokes[i].eraser);
// lettering with no tail looks the same wherever its own middle is left
const level = (s: Stroke) => { const l = letterOf(s); return !!l && !l.tail; };

// ── Turn and Flip ──

// a place turned a quarter to the right, or flipped left to right, about `c`
const place = (way: Way, c: Pt) => (p: Pt): Pt => (way === 'turn' ? { x: c.x - (p.y - c.y), y: c.y + (p.x - c.x) } : { x: 2 * c.x - p.x, y: p.y });

// Lettering stays level and its words are never mirrored: its place goes where its middle is taken, at its own size; a balloon's tail goes round the balloon, as far out as it was.
function turnedLetter(l: Letter, way: Way, at: (p: Pt) => Pt): Letter {
  const rx = (l.b.x - l.a.x) / 2, ry = (l.b.y - l.a.y) / 2;
  const was = { x: l.a.x + rx, y: l.a.y + ry }, mid = at(was);
  const out: Letter = { ...l, a: { x: mid.x - rx, y: mid.y - ry }, b: { x: mid.x + rx, y: mid.y + ry } };
  if (l.tail && rx && ry) {
    const u = (l.tail.x - was.x) / rx, v = (l.tail.y - was.y) / ry;
    out.tail = way === 'turn' ? { x: mid.x - v * rx, y: mid.y + u * ry } : { x: mid.x - u * rx, y: mid.y + v * ry };
  }
  return out;
}

function turnedStroke(s: Stroke, way: Way, c: Pt, sheetW: number): Stroke {
  const at = place(way, c);
  const letter = letterOf(s);
  if (letter) return letterStroke(s, turnedLetter(letter, way, at));
  const shape = shapeOf(s);
  if (!shape) return mapStroke(s, at);
  const a = at(shape.a), b = at(shape.b);
  // a box, a circle or a frame has its first corner at the top left, as one just drawn; a line and an arrow keep their way
  const upright = shape.kind === 'box' || shape.kind === 'circle' || shape.kind === 'frame';
  return shapeStroke(s, upright ? { kind: shape.kind, a: { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y) }, b: { x: Math.max(a.x, b.x), y: Math.max(a.y, b.y) } } : { ...shape, a, b }, sheetW);
}

/** A quarter turn to the right, or a flip left to right, about the middle of what is taken; its rubs with it. Null where it could not stand on the paper. */
export function turnSelection(strokes: Stroke[], indices: number[], way: Way, sheetW: number, paper: Paper): Stroke[] | null {
  const box = selectionBox(strokes, indices);
  if (!box) return null;
  const ink = inkOf(strokes, indices);
  const lone = ink.length === 1 ? letterOf(strokes[ink[0]]) : null;   // one balloon keeps its place: its tail goes round it
  const c = lone ? { x: (lone.a.x + lone.b.x) / 2, y: (lone.a.y + lone.b.y) / 2 } : { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 };
  const set = new Set(indices);
  const next = strokes.map((s, i) => (set.has(i) ? turnedStroke(s, way, c, sheetW) : s));
  const to = selectionBox(next, indices)!;
  // one that runs past an edge is brought back inside; a limit it was already past does not push it
  const lim = { minX: Math.min(paper.minX, box.x0), maxX: Math.max(paper.maxX, box.x1), minY: Math.min(paper.minY, box.y0), maxY: Math.max(paper.maxY, box.y1) };
  if (to.x1 - to.x0 > lim.maxX - lim.minX + 1e-9 || to.y1 - to.y0 > lim.maxY - lim.minY + 1e-9) {
    return null;   // it cannot stand on the paper
  }
  const dx = to.x0 < lim.minX ? lim.minX - to.x0 : to.x1 > lim.maxX ? lim.maxX - to.x1 : 0;
  const dy = to.y0 < lim.minY ? lim.minY - to.y0 : to.y1 > lim.maxY ? lim.maxY - to.y1 : 0;
  return dx || dy ? translateGroup(next, indices, dx, dy) : next;
}

// ── where two strokes' paint meets ──

const CELL = 4;   // px
const covered = new WeakMap<Stroke, { w: number; cells: Set<number> }>();

// the small squares a stroke's paint lies in; lettering is a filled place
function cover(s: Stroke, sheetW: number): Set<number> {
  const had = covered.get(s);
  if (had && had.w === sheetW) return had.cells;
  const cells = new Set<number>();
  const fill = (x0: number, y0: number, x1: number, y1: number) => {
    for (let gx = Math.floor(x0 / CELL); gx <= Math.floor(x1 / CELL); gx++) for (let gy = Math.floor(y0 / CELL); gy <= Math.floor(y1 / CELL); gy++) cells.add(gx * 1000003 + gy);
  };
  const r = strokeWidth(s) / 2;
  if (s.points.length) for (const p of along(s.points, CELL / 2 / sheetW)) fill(p.x * sheetW - r, p.y * sheetW - r, p.x * sheetW + r, p.y * sheetW + r);
  const l = letterOf(s);
  if (l) fill(l.a.x * sheetW, l.a.y * sheetW, l.b.x * sheetW, l.b.y * sheetW);
  covered.set(s, { w: sheetW, cells });
  return cells;
}

const widened = (b: SelBox, by: number): SelBox => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by });

function meet(a: Stroke, b: Stroke, sheetW: number): boolean {
  const boxA = strokeBox(a), boxB = strokeBox(b);
  if (!boxA || !boxB || !meets(widened(boxA, (strokeWidth(a) + strokeWidth(b)) / 2 / sheetW + CELL / sheetW), boxB)) return false;
  const one = cover(a, sheetW), two = cover(b, sheetW);
  const [small, large] = one.size <= two.size ? [one, two] : [two, one];
  for (const c of small) if (large.has(c)) return true;
  return false;
}

// ── Forward and Back ──

/** One step up or down: the taken ink goes past the next ink it meets, with its own rubs. Null when nothing stands that way, or where a rub would come off or bite what it had not. */
export function stepOrder(strokes: Stroke[], indices: number[], way: Order, sheetW: number): { next: Stroke[]; indices: number[] } | null {
  const up = way === 'forward';
  const chosen = new Set(indices);
  const ink = (i: number) => !strokes[i].eraser;
  const met = (i: number, j: number) => meet(strokes[i], strokes[j], sheetW);
  const all = strokes.map((_, i) => i);
  const taken = inkOf(strokes, indices);
  const others = all.filter((j) => ink(j) && !chosen.has(j) && taken.some((t) => (up ? t < j : t > j) && met(t, j)));
  if (!others.length) return null;
  const past = up ? others[0] : others[others.length - 1];
  const moving = taken.filter((t) => (up ? t < past : t > past));
  // its own rubs: made after what moves, over it, and over no ink left behind
  const travel = indices.filter((r) => strokes[r]?.eraser && moving.some((m) => m < r && met(m, r)) && !all.some((j) => ink(j) && !chosen.has(j) && j < r && met(j, r)));
  const block = [...moving, ...travel].sort((a, b) => a - b);
  const goes = new Set(block);
  const rest = all.filter((i) => !goes.has(i));
  // in a new order, every rub still lies over what it rubbed and under what it did not, and what is taken keeps its own order
  const kept = (order: number[]) => {
    const at = new Map(order.map((i, p) => [i, p]));
    const turned = (a: number, b: number) => (a < b) !== (at.get(a)! < at.get(b)!);
    return !all.some((r) => !ink(r) && all.some((i) => ink(i) && turned(i, r) && met(i, r))) && !taken.some((a) => taken.some((b) => turned(a, b) && met(a, b)));
  };
  // beyond the one it passes, and not beyond the next it would meet
  for (let p = rest.indexOf(past) + (up ? 1 : 0); p >= 0 && p <= rest.length; p += up ? 1 : -1) {
    const order = [...rest.slice(0, p), ...block, ...rest.slice(p)];
    if (kept(order)) return { next: order.map((i) => strokes[i]), indices: indices.map((i) => order.indexOf(i)).sort((a, b) => a - b) };
    const beyond = rest[up ? p : p - 1];
    if (beyond !== undefined && ink(beyond) && !chosen.has(beyond) && moving.some((m) => met(m, beyond))) break;
  }
  return null;
}

// ── Line Up ──

/** The things taken: ink lying over ink is one thing (a figure moves with its frame), and a rub goes with what it rubbed. */
export function piecesOf(strokes: Stroke[], indices: number[], sheetW: number): number[][] {
  const ink = inkOf(strokes, indices);
  const rubs = indices.filter((i) => strokes[i]?.eraser);
  const up = new Map(ink.map((i) => [i, i]));
  const root = (i: number): number => { const p = up.get(i)!; return p === i ? i : root(p); };
  const join = (a: number, b: number) => { up.set(root(a), root(b)); };
  const over = (a: number, b: number) => { const x = strokeBox(strokes[a]), y = strokeBox(strokes[b]); return !!x && !!y && meets(widened(x, CELL / sheetW), y); };
  ink.forEach((a, k) => ink.slice(k + 1).forEach((b) => {
    if (over(a, b)) join(a, b);
  }));
  // what she made one is one thing, however far apart it lies
  const first = new Map<string, number>();
  ink.forEach((i) => { const g = groupOf(strokes[i]); if (!g) return; const had = first.get(g); if (had === undefined) first.set(g, i); else join(i, had); });
  const rode: [number, number][] = [];
  for (const r of rubs) {
    const bitten = ink.filter((i) => i < r && meet(strokes[i], strokes[r], sheetW));
    bitten.forEach((i) => join(i, bitten[0]));
    if (bitten.length) rode.push([r, bitten[0]]);
  }
  const out = new Map<number, number[]>();
  const put = (of: number, i: number) => { const k = root(of); if (!out.has(k)) out.set(k, []); out.get(k)!.push(i); };
  ink.forEach((i) => put(i, i));
  rode.forEach(([r, i]) => put(i, r));
  return [...out.values()];
}

/** Each thing taken brought to one edge of them all, or to their middle. Null when there is one thing, or nothing would move. */
export function lineUp(strokes: Stroke[], indices: number[], edge: Edge, sheetW: number): Stroke[] | null {
  const pieces = piecesOf(strokes, indices, sheetW);
  const all = selectionBox(strokes, indices);
  if (!all || pieces.length < 2) return null;
  let next = strokes;
  for (const piece of pieces) {
    const b = selectionBox(strokes, piece)!;
    const dx = edge === 'left' ? all.x0 - b.x0 : edge === 'right' ? all.x1 - b.x1 : edge === 'center' ? (all.x0 + all.x1 - b.x0 - b.x1) / 2 : 0;
    const dy = edge === 'top' ? all.y0 - b.y0 : edge === 'bottom' ? all.y1 - b.y1 : edge === 'middle' ? (all.y0 + all.y1 - b.y0 - b.y1) / 2 : 0;
    if (Math.abs(dx) > 1e-9 || Math.abs(dy) > 1e-9) next = translateGroup(next, piece, dx, dy);
  }
  return next === strokes ? null : next;
}

/** Which of Select's icons have something to do, by name. */
export function canArrange(strokes: Stroke[], indices: number[], sheetW: number, paper: Paper): string {
  const ink = inkOf(strokes, indices);
  if (!ink.length) return '';
  const only = ink.length === 1 ? strokes[ink[0]] : null;
  const shape = only && shapeOf(only);
  const out: string[] = [];
  if (!(only && level(only))) {
    if (turnSelection(strokes, indices, 'turn', sheetW, paper)) out.push('turn');
    if (!shape || shape.kind === 'line' || shape.kind === 'arrow') out.push('flip');   // a box, a circle or a frame flipped is itself
  }
  for (const way of ['back', 'forward'] as const) if (stepOrder(strokes, indices, way, sheetW)) out.push(way);
  if (piecesOf(strokes, indices, sheetW).length > 1) out.push('line');
  if (oneGroup(strokes, indices)) out.push('ungroup'); else if (ink.length > 1) out.push('group');
  return out.join(' ');
}
