// FILL THIS SPACE, THE PURE HALF (MOBILE-B; Fable, Dec 24, figures-build-brief-dec23.md F2). Pure: her words in, her words out in a new order; nothing is read from the store and nothing new is saved.
// A figure that doesn't fit at a page's foot starts the next. The press moves the figure's own block down past the paragraphs after it that fit whole into the space left, at least one; never past a
// heading, another figure, a footnote's own line or the Section's end. Every line stays letter for letter, and the blank lines keep their places.
import { readFigures } from './figures';
import type { LineUnit } from './pageBreaks';

const HEADING = /^\s*#{1,6}\s/;
const LIST = /^\s*([-*+•○▪]\s|\d+[.)]\s)/;
const FOOTNOTE = /^\[\^[^\]]+\]:/;

/** The first and last line (both inside) of a paragraph after the figure that may be passed: plain lines that follow one another are one, a list is one. */
export function paragraphsAfter(text: string, figureStart: number): [number, number][] {
  const figures = readFigures(text);
  const figure = figures.find((f) => f.start === figureStart);
  if (!figure) return [];
  const lines = text.split('\n');
  const lineOf = (offset: number) => text.slice(0, offset).split('\n').length - 1;
  const others = new Set(figures.filter((f) => f.start > figureStart).map((f) => lineOf(f.start)));
  const stops = (i: number) => others.has(i) || HEADING.test(lines[i]!) || FOOTNOTE.test(lines[i]!);
  const out: [number, number][] = [];
  let i = lineOf(figure.end) + 1;
  for (;;) {
    while (i < lines.length && !lines[i]!.trim()) i += 1;
    if (i >= lines.length || stops(i)) return out;
    const from = i, list = LIST.test(lines[i]!);
    while (i + 1 < lines.length && lines[i + 1]!.trim() && !stops(i + 1) && LIST.test(lines[i + 1]!) === list) i += 1;
    out.push([from, i]);
    i += 1;
  }
}

/** How many paragraphs go above the figure: those whose heights together fit the space whole, and at least one. */
export function howMany(heights: readonly number[], free: number): number {
  if (!heights.length) return 0;
  let used = 0, n = 0;
  while (n < heights.length && used + heights[n]! <= free) { used += heights[n]!; n += 1; }
  return Math.max(1, n);
}

/** Her words with the figure's block after the `n` paragraphs that stood after it; null where nothing may be passed. The blank lines between stay where they were. */
export function movePast(text: string, figureStart: number, n: number): string | null {
  const paragraphs = paragraphsAfter(text, figureStart).slice(0, Math.max(0, n));
  const figure = readFigures(text).find((f) => f.start === figureStart);
  if (!figure || !paragraphs.length) return null;
  const lines = text.split('\n');
  const first = text.slice(0, figureStart).split('\n').length - 1, last = text.slice(0, figure.end).split('\n').length - 1;
  const blocks = [lines.slice(first, last + 1), ...paragraphs.map(([a, b]) => lines.slice(a, b + 1))];
  const gaps = [lines.slice(last + 1, paragraphs[0]![0]), ...paragraphs.slice(1).map(([a], k) => lines.slice(paragraphs[k]![1] + 1, a))];
  // the figure goes to the end of the run: P1 gap1 P2 ... Pn gap0 Figure
  const moved: string[] = [];
  for (let k = 1; k < blocks.length; k += 1) moved.push(...blocks[k]!, ...(k < blocks.length - 1 ? gaps[k]! : gaps[0]!));
  moved.push(...blocks[0]!);
  return [...lines.slice(0, first), ...moved, ...lines.slice(paragraphs[paragraphs.length - 1]![1] + 1)].join('\n');
}

/** How many paragraphs the press would move the figure past, where the page it left has `free` px of room; 0: no press. Not where the space is under three lines of `pitch`. `units` are the Section's as the pages are walked. */
export function offerFor(text: string, figureStart: number, free: number, units: readonly LineUnit[], pitch: number): number {
  if (free < 3 * pitch) return 0;
  const paragraphs = paragraphsAfter(text, figureStart);
  if (!paragraphs.length) return 0;
  const starts = [0];
  for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) starts.push(i + 1);
  const height = ([a, b]: [number, number]) => units.reduce((h, u) => (u.base >= starts[a]! && u.base < (starts[b + 1] ?? text.length + 1) ? h + u.h + (u.before ?? 0) + (u.lead ?? 0) : h), 0);
  return howMany(paragraphs.map(height), free);
}

/** The figure's number as it shows: figures and pictures count together, tables alone, on from the Sections before (`texts`, in order; `at` is this one). */
export function figureLabel(texts: readonly string[], at: number, figureStart: number): string | null {
  const own = readFigures(texts[at] ?? ''), f = own.find((x) => x.start === figureStart);
  if (!f) return null;
  const same = (x: { kind: string }) => (x.kind === 'table') === (f.kind === 'table');
  const before = texts.slice(0, at).reduce((n, t) => n + readFigures(t).filter(same).length, 0);
  return `${f.label.split(' ')[0]} ${before + own.filter((x) => same(x) && x.start <= figureStart).length}`;
}
