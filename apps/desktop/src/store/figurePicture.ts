// A PICTURE, MADE AND CHANGED (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 2). PURE: words in, words out. A picture is one line of her words (`store/figures.ts`); every act here is a new text and
// where her caret goes, and the page takes it as ONE step of Undo (the same door a figure's Backspace uses, components/ForwardOnlyEditor.tsx). Nothing here touches the screen, the file store or the clock.
//   pictureInsert     a picture made at her caret: on a line of its own, a blank line between it and the words on either side; the caret goes to the line after it
//   pictureCaption / pictureFile   its caption, and Another Picture (a different file, the caption and the saved facts kept)
//   pictureFacts      its Description (`alt`), Note and Width (`fit`): the engine's setFigureAttrs, nothing else
//   figureTaken       the figure taken out whole with the blank line that stood beside it (the trash)
//   figureMoved       the figure moved above the paragraph before it, or below the one after it
import { makePicture, readFigures, setFigureAttrs, snapOutOfFigure, type Figure } from './figures';
import { noteStart } from '../reorg/footnotes';

export interface Edit { text: string; caret: number }

const figureAt = (text: string, start: number): Figure | null => readFigures(text).find((f) => f.start === start) ?? null;

/** The blank line a block needs on its head side: none at the top of the words. */
const headSep = (head: string): string => (head === '' || head.endsWith('\n\n') ? '' : head.endsWith('\n') ? '\n' : '\n\n');
/** And on its tail side: the words after it begin a paragraph, and when nothing follows there is a line to type on. */
const tailSep = (tail: string): string => (tail.startsWith('\n\n') ? '' : tail.startsWith('\n') ? '\n' : '\n\n');

/** `block` placed between `text.slice(0, at)` and `text.slice(to)`, set off by blank lines; the caret on the line after it. */
function place(text: string, at: number, to: number, block: string): Edit & { start: number } {
  const head = text.slice(0, at), tail = text.slice(to);
  const lead = headSep(head), start = head.length + lead.length;
  const after = tailSep(tail);
  return { text: head + lead + block + after + tail, caret: start + block.length + 1, start };
}

/** A picture made at `caret`: after the line she is on (in its place when that line is empty); never inside a figure. */
export function pictureInsert(text: string, caret: number, id: string, w: number, h: number): (Edit & { start: number }) | null {
  const line = makePicture(id, w, h, '');
  return line === null ? null : insertBlock(text, caret, line);
}

/** Any figure's block (a picture's line, a table's lines) put at `caret`: after the line she is on, in its place when that line is empty, never inside a figure, set off by blank lines; the caret on the line after it. */
export function insertBlock(text: string, caret: number, line: string): Edit & { start: number } {
  // her notes stay at the end of the page (a note line is a note only there, reorg/footnotes.ts): asked for from among them, a figure goes above them
  const lines = text.split('\n'), noted = noteStart(lines);
  const c0 = Math.max(0, Math.min(caret, noted < lines.length ? lines.slice(0, noted).join('\n').length : text.length));
  const inside = readFigures(text).find((f) => c0 >= f.start && c0 <= f.end);   // on or in a figure: after the whole of it
  const c = inside ? inside.end : snapOutOfFigure(text, c0);
  const lineStart = text.lastIndexOf('\n', c - 1) + 1;
  const nl = text.indexOf('\n', c);
  const lineEnd = nl < 0 ? text.length : nl;
  if (text.slice(lineStart, lineEnd).trim() === '') {
    // an empty line: the picture takes its place, and the blank lines around it are as many as were there
    const head = text.slice(0, lineStart).replace(/\n+$/, ''), tail = text.slice(lineEnd).replace(/^\n+/, '');
    const lead = head === '' ? '' : '\n\n', after = '\n\n';
    const start = head.length + lead.length;
    return { text: head + lead + line + after + tail, caret: start + line.length + 2, start };
  }
  return place(text, lineEnd, lineEnd, line);
}

const replaceFigure = (text: string, f: Figure, block: string | null): string | null => (block === null ? null : text.slice(0, f.start) + block + text.slice(f.end));

/** Its caption (one line). */
export function pictureCaption(text: string, start: number, caption: string): string | null {
  const f = figureAt(text, start);
  if (!f || f.kind !== 'picture') return null;
  return replaceFigure(text, f, makePicture(f.id as string, f.w as number, f.h as number, caption, f.attrs));
}

/** Another Picture: a different file in the same place, its caption and its saved facts kept. */
export function pictureFile(text: string, start: number, id: string, w: number, h: number): string | null {
  const f = figureAt(text, start);
  if (!f || f.kind !== 'picture') return null;
  return replaceFigure(text, f, makePicture(id, w, h, f.caption, f.attrs));
}

/** Its Description (`alt`), Note (`note`) or Width (`fit`): a value of '' or null takes it off. */
export function pictureFacts(text: string, start: number, patch: Readonly<Record<'alt' | 'note' | 'fit', string | null>> | Readonly<Partial<Record<'alt' | 'note' | 'fit', string | null>>>): string | null {
  const f = figureAt(text, start);
  if (!f || f.kind !== 'picture') return null;
  return setFigureAttrs(text, start, patch as Record<string, string | null>);
}

/** The figure taken out with the blank line that stood on one side of it. Returns the new words and where the figure stood. */
function without(text: string, f: Figure): { text: string; at: number } {
  const after = text.slice(f.end);
  if (after.startsWith('\n\n')) return { text: text.slice(0, f.start) + after.slice(2), at: f.start };
  if (f.start >= 2 && text.slice(f.start - 2, f.start) === '\n\n') return { text: text.slice(0, f.start - 2) + after, at: f.start - 2 };
  return { text: text.slice(0, f.start) + (after.startsWith('\n') ? after.slice(1) : after), at: f.start };
}

/** The trash: the figure is gone, one step; the caret where it stood. */
export function figureTaken(text: string, start: number): Edit | null {
  const f = figureAt(text, start);
  if (!f) return null;
  const r = without(text, f);
  return { text: r.text, caret: Math.min(r.at, r.text.length) };
}

/** The start of the paragraph (a run of lines with no empty line) that ends before `p`, and the end of the one that starts at or after it. */
const paragraphBefore = (t: string, p: number): number | null => {
  let e = p;
  while (e > 0 && t[e - 1] === '\n') e -= 1;
  if (e === 0) return null;
  const gap = t.lastIndexOf('\n\n', e - 1);
  return gap < 0 ? 0 : gap + 2;
};
const paragraphAfter = (t: string, p: number): number | null => {
  let s = p;
  while (s < t.length && t[s] === '\n') s += 1;
  if (s >= t.length) return null;
  const gap = t.indexOf('\n\n', s);
  return gap < 0 ? t.length : gap;
};

/** Moved: above the paragraph before it, or below the one after it. Null at the top or the foot of the words. The caret goes to the line after the figure. */
export function figureMoved(text: string, start: number, dir: 'up' | 'down'): (Edit & { start: number }) | null {
  const f = figureAt(text, start);
  if (!f) return null;
  const block = text.slice(f.start, f.end);
  const r = without(text, f);
  if (dir === 'up') {
    const p = paragraphBefore(r.text, r.at);
    if (p === null) return null;
    return place(r.text, p, p, block);
  }
  const e = paragraphAfter(r.text, r.at);
  if (e === null) return null;
  return place(r.text, e, e, block);
}

/** Where her caret stands after a change confined to one place (`a` became `b`): before it nothing moves, after it the caret moves by what the change added; inside it, to its end. */
export function keepCaret(a: string, b: string, caret: number): number {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p += 1;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s += 1;
  if (caret <= p) return caret;
  if (caret >= a.length - s) return caret + (b.length - a.length);
  return b.length - s;
}
