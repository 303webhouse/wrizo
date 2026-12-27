// VISUAL 1b.2 - MANY-STEP UNDO AND REDO FOR DRAWING (Fable, Dec 2: apart from her words' Undo; a stack of changes for the sitting, nothing saved). Pure and import-free but for types, so
// a browserless check can load it alone. A step is the whole strokes array as it stood (the arrays share their stroke objects, so a step costs its list, not its points); a stroke, an
// erase and a move are all one step. Held in memory by drawing (a Page's or a Board's id), so it lasts while the app is open and no longer.
import type { Stroke } from '../types';

export interface InkHistory { undo: Stroke[][]; redo: Stroke[][]; now: string }

export const INK_STEPS_MAX = 200;

// what the drawing looks like, cheaply: enough to tell that ink was changed by something other than these steps (another device's round, a restore)
export function inkMark(strokes: Stroke[]): string {
  let mark = String(strokes.length);
  for (const s of strokes) {
    const a = s.points[0], z = s.points[s.points.length - 1];
    mark += `;${s.points.length}${s.eraser ? 'e' : ''}${a ? `,${a.x.toFixed(5)},${a.y.toFixed(5)},${z.x.toFixed(5)},${z.y.toFixed(5)}` : ''}`;
    if (s.letter) mark += JSON.stringify(s.letter.text) + (s.along ?? '');   // VISUAL 2.3: words changed elsewhere are changed ink too (and a name's capitals, MAPS)
    if (s.group) mark += `g${s.group}`;   // and so is grouping done elsewhere
  }
  return mark;
}

const kept = new Map<string, InkHistory>();

/** The steps for this drawing. If the ink is not as these steps left it, they start again empty: an old step must never write over newer ink. */
export function inkHistoryFor(key: string, strokes: Stroke[]): InkHistory {
  let h = kept.get(key);
  if (!h) { h = { undo: [], redo: [], now: inkMark(strokes) }; kept.set(key, h); }
  else inkMeet(h, strokes);
  return h;
}
export function inkMeet(h: InkHistory, strokes: Stroke[]): void {
  const mark = inkMark(strokes);
  if (mark === h.now) return;
  h.undo.length = 0; h.redo.length = 0; h.now = mark;
}
/** Her marks went with her words (store/inkFollow.ts): the same strokes in new places. The steps keep them there, so her Undo of the drawing is not lost to a line she wrote above it. */
export function inkMoved(key: string, before: Stroke[], after: Stroke[]): void {
  const h = kept.get(key);
  if (!h || h.now !== inkMark(before)) return;
  const to = new Map<Stroke, Stroke>();
  before.forEach((s, i) => { const now = after[i]; if (now && now !== s) to.set(s, now); });
  const carry = (list: Stroke[]) => list.map((s) => to.get(s) ?? s);
  h.undo = h.undo.map(carry); h.redo = h.redo.map(carry); h.now = inkMark(after);
}
/** A new act of hers: `before` is what Undo returns to, and what was undone is gone. */
export function inkStep(h: InkHistory, before: Stroke[], after: Stroke[]): void {
  h.undo.push(before);
  if (h.undo.length > INK_STEPS_MAX) h.undo.shift();
  h.redo.length = 0;
  h.now = inkMark(after);
}
/** VISUAL 2.3 - words typed into a drawing, outside the drawing's own acts: `before` makes them a step (the first change to words already there); without it they belong to the step that drew their balloon. */
export function inkTyped(key: string, after: Stroke[], before?: Stroke[]): void {
  const h = kept.get(key);
  if (!h) return;
  if (before) inkStep(h, before, after); else h.now = inkMark(after);
}
/** VISUAL 2.3 - a balloon just drawn and left with no words was never made: the step that drew it goes too. */
export function inkForget(key: string, after: Stroke[]): void {
  const h = kept.get(key);
  if (!h) return;
  h.undo.pop();
  h.now = inkMark(after);
}
/** One step back (or forward): the strokes to show, or null when there is none. */
export function inkTurn(h: InkHistory, current: Stroke[], way: 'undo' | 'redo'): Stroke[] | null {
  const next = (way === 'undo' ? h.undo : h.redo).pop();
  if (!next) return null;
  (way === 'undo' ? h.redo : h.undo).push(current);
  h.now = inkMark(next);
  return next;
}
