// VISUAL 2.3 - LETTERING (data D2, Nick, Nov 23: "text boxes and balloons, saved as things she can still change tomorrow, not as flat ink"; slice 2's line: "text box, speech and thought balloons, caption,
// sound effect, label, upright text"). A piece of lettering is a stroke that carries `letter`: where it stands, a balloon's tail, her words and their size. Its points draw the balloon or the box, so every
// older reader shows the outline; ink.ts paints the words. Pure: no DOM, the sheet's width passed in, points normalized by it.
import { letterOf, shapeOf } from './ink';
import { isAlong, onName } from './inkAlong';
import { moveHandle, shapeHandles, shapePoints, shapeStroke } from './inkShape';
import { readLead, stripLine } from './markRuns';
import type { Letter, LetterKind, Stroke, StrokePoint } from '../types';

export { letterLayout } from './ink';
export const LETTER_KINDS: readonly LetterKind[] = ['text', 'speech', 'thought', 'caption', 'sound', 'label'];
// the size her words are written at, in the sheet's own drawing units; a sound effect fills its place instead
const LETTER_PX: Record<LetterKind, number> = { text: 22, speech: 22, thought: 22, caption: 20, label: 16, sound: 56 };
const TAIL_GAP = 0.2;     // half the mouth of a balloon's tail, in radians
const STEPS = 72;

type Pt = { x: number; y: number };
const balloon = (kind: LetterKind) => kind === 'speech' || kind === 'thought';

/** A new, empty piece of lettering in the place she dragged out. A balloon's tail starts below it, to the left. */
export function newLetter(kind: LetterKind, from: Pt, to: Pt, sheetW: number, upright: boolean): Letter {
  const a = { x: Math.min(from.x, to.x), y: Math.min(from.y, to.y) }, b = { x: Math.max(from.x, to.x), y: Math.max(from.y, to.y) };
  const out: Letter = { kind, a, b, text: '', size: LETTER_PX[kind] / (sheetW || 1) };
  if (balloon(kind)) out.tail = { x: a.x + (b.x - a.x) * 0.25, y: b.y + (b.y - a.y) * 0.4 };
  if (upright) out.upright = true;
  return out;
}

export function letterPoints(letter: Letter): StrokePoint[] {
  const { kind, a, b, tail } = letter;
  if (!balloon(kind)) return shapePoints({ kind: 'box', a, b }, 0, 1);
  const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, rx = (b.x - a.x) / 2, ry = (b.y - a.y) / 2;
  const at = (t: number, r = 1): StrokePoint => ({ x: cx + rx * r * Math.cos(t), y: cy + ry * r * Math.sin(t) });
  // a thought is a cloud: its edge swells and pinches
  if (kind === 'thought') return Array.from({ length: STEPS * 2 + 1 }, (_, i) => { const t = (i / (STEPS * 2)) * Math.PI * 2; return at(t, 0.88 + 0.12 * Math.abs(Math.sin(t * 5))); });
  const inside = !tail || !rx || !ry || ((tail.x - cx) / rx) ** 2 + ((tail.y - cy) / ry) ** 2 <= 1;
  if (inside) return Array.from({ length: STEPS + 1 }, (_, i) => at((i / STEPS) * Math.PI * 2));
  const way = Math.atan2((tail.y - cy) / ry, (tail.x - cx) / rx);
  const round = Array.from({ length: STEPS + 1 }, (_, i) => at(way + TAIL_GAP + (i / STEPS) * (Math.PI * 2 - TAIL_GAP * 2)));
  const point = { x: tail.x, y: tail.y };
  return [...round, { ...round[STEPS] }, point, { ...point }, { ...round[0] }];   // a point given twice turns sharply (inkShape.ts)
}

/** The stroke her pen would draw, as lettering: its brush, ink and width kept. */
export function letterStroke(base: Stroke, letter: Letter): Stroke {
  const out: Stroke = { ...base, letter, points: letterPoints(letter) };
  delete out.press;
  delete out.shape;
  return out;
}

/** The four corners, and a balloon's tail. */
export function letterHandles({ a, b, tail }: Letter): Pt[] {
  const corners = [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
  return tail ? [...corners, tail] : corners;
}

/** Where one shape or one piece of lettering taken alone may be held; null for plain ink. */
export function handlesOf(stroke: Stroke): Pt[] | null {
  const shape = shapeOf(stroke);
  if (shape) return shapeHandles(shape);
  const letter = letterOf(stroke);
  // a name along a line has no corners to pull: its line is hers, and corners would make a box of it (MAPS)
  return letter && !isAlong(stroke) ? letterHandles(letter) : null;
}

/** The same stroke with one handle taken to `to`: a corner keeps the corner opposite; the tail moves alone. */
export function withHandle(stroke: Stroke, handle: number, to: Pt, sheetW: number): Stroke {
  const shape = shapeOf(stroke);
  if (shape) return shapeStroke(stroke, moveHandle(shape, handle, to), sheetW);
  const letter = letterOf(stroke);
  if (!letter || isAlong(stroke)) return stroke;
  const end = { x: to.x, y: to.y };
  if (handle === 4) return letterStroke(stroke, { ...letter, tail: end });
  const stays = letterHandles(letter)[(handle + 2) % 4];
  return letterStroke(stroke, { ...letter, a: { x: Math.min(stays.x, end.x), y: Math.min(stays.y, end.y) }, b: { x: Math.max(stays.x, end.x), y: Math.max(stays.y, end.y) } });
}

/** The topmost piece of lettering whose place holds this point. */
export function letterAt(strokes: Stroke[], x: number, y: number): number | null {
  for (let i = strokes.length - 1; i >= 0; i--) {
    const l = letterOf(strokes[i]);
    if (l && isAlong(strokes[i])) { if (onName(strokes[i], x, y)) return i; continue; }   // a name along a line is opened on its line (MAPS)
    if (l && x >= l.a.x && x <= l.b.x && y >= l.a.y && y <= l.b.y) return i;
  }
  return null;
}

/** Her words as typed: the editor's bold and italic marks are not kept in a drawing, and a dash or a number of hers at a line's start stays. */
export function plainWords(raw: string): string {
  return raw.split('\n').map((line) => line.slice(0, readLead(line, { lists: true }).length) + stripLine(line, { lists: true })).join('\n');
}
