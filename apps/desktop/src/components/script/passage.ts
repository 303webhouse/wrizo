import { groupIntoScenes } from '../../store/scriptDoc';
import { serializeScriptDoc } from '../../store/scriptText';
import type { ScriptEl, ScriptElType } from '../../types';

// A PASSAGE OF A SCRIPT (Fable, Dec 25). Only the line she is on can be written in, so nothing past its edge could be chosen: three lines could not be cut, a speech could not be typed over, and the arrows lost her column at every line. A passage is two
// places in the script, whichever lines they are in; while there is one no line is open, and the browser's own choosing runs across the page (components/script/usePassage.ts). Here: where a place is on the page, and what each act makes of the lines.
// Pure but for the few that read the page; the unit check is script-passage-unit-dec25.mjs.

export interface Place { id: string; offset: number }
export interface Passage { anchor: Place; focus: Place }
/** The two ends in the script's own order, as line numbers. */
export interface Span { from: { i: number; offset: number }; to: { i: number; offset: number } }

const LINE = '.script-el[data-doc-index]';
export const lineOf = (n: Node | null): HTMLElement | null => (n instanceof Element ? n : n?.parentElement ?? null)?.closest<HTMLElement>(LINE) ?? null;
const cutAt = (el: HTMLElement): number => Number(el.dataset.charOffset) || 0;   // a line broken over two sheets: its later part begins further in

/** The place in the script of a point in the page's text. */
export function placeOf(n: Node | null, at: number, lines: readonly ScriptEl[]): Place | null {
  const el = lineOf(n), line = el ? lines[Number(el.dataset.docIndex)] : undefined;
  if (!el || !line || !n) return null;
  const r = document.createRange();
  r.setStart(el, 0); r.setEnd(n, at);
  return { id: line.id, offset: Math.min(line.text.length, r.toString().length + cutAt(el)) };
}
export function placeAt(x: number, y: number, lines: readonly ScriptEl[]): Place | null {
  const r = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(x, y);
  return r ? placeOf(r.startContainer, r.startOffset, lines) : null;
}
/** ... and the point in the page's text of a place. */
export function pointOf(root: ParentNode, i: number, offset: number): [Node, number] | null {
  const parts = Array.from(root.querySelectorAll<HTMLElement>(`.script-el[data-doc-index="${i}"]`));
  const el = parts.filter((p) => cutAt(p) <= offset).pop() ?? parts[0];
  if (!el) return null;
  let left = offset - cutAt(el), last: Text | null = null;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) { if (left <= n.length) return [n, Math.max(0, left)]; left -= n.length; last = n; }
  return last ? [last, last.length] : [el, 0];
}
/** Where the caret would be drawn at a place. Where a long line turns it is the start of the next row, unless her column says the end of this one. */
export function caretBox(root: ParentNode, i: number, offset: number, x?: number): DOMRect | null {
  const p = pointOf(root, i, offset);
  if (!p) return null;
  const r = document.createRange();
  r.setStart(p[0], p[1]); r.collapse(true);
  const spots = [...r.getClientRects()], last = spots[spots.length - 1];
  return (x === undefined ? last : spots.reduce((a, b) => (Math.abs(b.left - x) <= Math.abs(a.left - x) ? b : a), last!)) ?? lineOf(p[0])?.getBoundingClientRect() ?? null;
}
const rowOf = (el: HTMLElement): number => parseFloat(getComputedStyle(el).lineHeight) * (el.getBoundingClientRect().height / (el.offsetHeight || 1)) || 16;

/** One row up or down from a place, at `x`: in the same line where it has another row that way, else in the line above or below. Null: there is no row that way. */
export function rowFrom(root: HTMLElement, lines: readonly ScriptEl[], i: number, offset: number, dir: 1 | -1, x: number, show: (el: HTMLElement) => void): Place | null {
  const at = pointOf(root, i, offset), el = at && lineOf(at[0]), box = caretBox(root, i, offset, x);
  if (!el || !box) return null;
  const all = Array.from(root.querySelectorAll<HTMLElement>(LINE)), row = rowOf(el), own = el.getBoundingClientRect();
  let to = el, y = dir > 0 ? box.top + row * 1.5 : box.top - row * 0.5;
  if (y <= own.top || y >= own.bottom) {
    const next = all[all.indexOf(el) + dir];
    if (!next) return null;
    to = next; show(to);
    const b = to.getBoundingClientRect(), r = rowOf(to);
    y = dir > 0 ? b.top + r * 0.5 : b.bottom - r * 0.5;
  } else if (y > window.innerHeight || y < 0) { show(el); const again = caretBox(root, i, offset, x); if (again) y = dir > 0 ? again.top + row * 1.5 : again.top - row * 0.5; }
  const b = to.getBoundingClientRect(), got = placeAt(Math.max(b.left + 1, Math.min(b.right - 1, x)), y, lines), line = lines[Number(to.dataset.docIndex)];
  // (over a list that lies on the page, or an empty line: its start, or its end where her column was past it)
  return got && got.id === line?.id ? got : line ? { id: line.id, offset: x > b.left + b.width / 2 ? line.text.length : cutAt(to) } : null;
}

export function spanOf(p: Passage, lines: readonly ScriptEl[]): Span | null {
  const a = lines.findIndex((l) => l.id === p.anchor.id), f = lines.findIndex((l) => l.id === p.focus.id);
  if (a < 0 || f < 0) return null;
  const A = { i: a, offset: Math.min(p.anchor.offset, lines[a]!.text.length) }, F = { i: f, offset: Math.min(p.focus.offset, lines[f]!.text.length) };
  return a < f || (a === f && A.offset <= F.offset) ? { from: A, to: F } : { from: F, to: A };
}

/** What an act leaves: the lines, and the line and place her caret goes to. */
export interface Left { lines: ScriptEl[]; at: number; offset: number }

/** The passage taken out: what stands before it and what stands after it meet in one line. Where nothing of hers is left before it, the line that goes on keeps its own element: a whole speech taken out never turns the next line into one. */
export function without(lines: readonly ScriptEl[], { from, to }: Span): Left {
  const head = lines[from.i]!.text.slice(0, from.offset), tail = lines[to.i]!.text.slice(to.offset);
  const line = { ...(head.trim() || !tail.trim() ? lines[from.i]! : lines[to.i]!), text: head + tail };
  return { lines: [...lines.slice(0, from.i), line, ...lines.slice(to.i + 1)], at: from.i, offset: head.length };
}
/** Her letter in its place. */
export function typedOver(lines: readonly ScriptEl[], span: Span, letter: string): Left {
  // what she types belongs to the line the passage began in, unless that line stays as it was
  const w = without(lines, span), first = lines[span.from.i]!, whole = !w.lines[w.at]!.text.slice(w.offset).trim();
  return { lines: w.lines.map((l, i) => (i === w.at ? { ...l, ...(whole ? { t: first.t } : {}), text: l.text.slice(0, w.offset) + letter + l.text.slice(w.offset) } : l)), at: w.at, offset: w.offset + letter.length };
}
/** Enter: the passage becomes the break. */
export function brokenAt(lines: readonly ScriptEl[], { from, to }: Span, after: (t: ScriptElType) => ScriptElType, make: (t: ScriptElType, text?: string) => ScriptEl): Left {
  const head = lines[from.i]!.text.slice(0, from.offset), tail = lines[to.i]!.text.slice(to.offset).trim();
  const below = tail ? (to.i === from.i ? make(lines[from.i]!.t, tail) : { ...lines[to.i]!, text: tail }) : make(after(lines[from.i]!.t));
  return { lines: [...lines.slice(0, from.i), { ...lines[from.i]!, text: head }, below, ...lines.slice(to.i + 1)], at: from.i + 1, offset: 0 };
}

/** `whole`: on the first of whole lines, chosen from the start of one to the start of another. */
export interface Piece { t: ScriptElType; text: string; whole?: true }
/** The lines of a passage, each with its element. */
export const piecesOf = (lines: readonly ScriptEl[], { from, to }: Span): Piece[] => lines.slice(from.i, to.i + 1).map((l, k, all) => ({ t: l.t, text: l.text.slice(k === 0 ? from.offset : 0, k === all.length - 1 ? to.offset : undefined), ...(k === 0 && to.i > from.i && from.offset === 0 && to.offset === 0 ? { whole: true as const } : {}) }));
/** As plain words, for anywhere else: a script's own way of writing its lines down. */
export function plainOf(pieces: readonly Piece[]): string {
  if (pieces.length === 1) return pieces[0]!.text;
  const els = pieces.map((p, i): ScriptEl => ({ id: `copied-${i}`, t: p.t, text: p.text })).filter((l) => l.text.trim());
  return serializeScriptDoc({ v: 1, scenes: groupIntoScenes(els, []) }).replace(/\n+$/, '');
}
/** Lines put in at a place, each keeping its element: the first goes on from what stands before it, and what stands after it goes on from the last. */
export function putIn(lines: readonly ScriptEl[], at: number, offset: number, pieces: readonly Piece[], make: (t: ScriptElType, text?: string) => ScriptEl): Left {
  const line = lines[at]!, head = line.text.slice(0, offset), tail = line.text.slice(offset), n = pieces.length;
  if (n === 0) return { lines: [...lines], at, offset };
  if (n === 1) return { lines: lines.map((l, i) => (i === at ? { ...l, ...(head.trim() || tail.trim() ? {} : { t: pieces[0]!.t }), text: head + pieces[0]!.text + tail } : l)), at, offset: head.length + pieces[0]!.text.length };
  const last = pieces[n - 1]!, first = { ...line, ...(head.trim() ? {} : { t: pieces[0]!.t }), text: head + pieces[0]!.text };
  const middle = pieces.slice(1, -1).map((p) => make(p.t, p.text));
  // copied to the start of a line, the passage ends in nothing: what stood here goes on as it was; put into the middle of a line, it goes on as the line the passage ended at (so what was cut and put back is what it was)
  // (whole lines are never part of the line they are put into: the rest of a speech stays a speech, where it became the name of the one who speaks next. NOMAD, Dec 26)
  const end = last.text === '' && tail.trim() ? make(head.trim() && !pieces[0]!.whole ? last.t : line.t, tail) : last.text === '' && !tail.trim() ? null : make(last.t, last.text + tail);
  const next = [...lines.slice(0, at), first, ...middle, ...(end ? [end] : []), ...lines.slice(at + 1)];
  return end ? { lines: next, at: at + 1 + middle.length, offset: last.text.length } : { lines: next, at: at + middle.length, offset: (middle[middle.length - 1] ?? first).text.length };
}
/** Every line of the passage made this element; a line it only touches at the start stays. */
export const allAs = (lines: readonly ScriptEl[], { from, to }: Span, t: ScriptElType): ScriptEl[] => lines.map((l, i) => (i >= from.i && i <= to.i && !(i === to.i && to.offset === 0 && to.i > from.i) && l.t !== t ? { ...l, t } : l));
