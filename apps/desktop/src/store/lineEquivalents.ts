import { readLead, readMarks, removeMarkers, withoutFontMarks } from './markRuns';
import { wordsOnly } from '../reorg/footnotes';
// CD1 S6 — the goal system's unit of measure. A "line-equivalent" is
// deterministic and viewport-independent: hard newlines split the text into
// segments, and each segment's SOFT WRAP is computed against the paper's
// CANONICAL measure (not the actual rendered viewport width), so the same
// document always yields the same count on a phone, a 32" monitor, or a
// headless harness — the brief's own "no device drift" fence.
//
// CANONICAL_MEASURE_CH mirrors the prose paper's own canonical width
// (index.css's `.mode-pagecol` — `width:min(760px,60ch)`, the 60ch half of
// that rule). Kept in step BY HAND, the same seam DeskFrame.tsx's
// DESKFRAME_MIN_WIDTH/1100px pairing already establishes ("CSS can't read
// the JS constant") — nothing here reads index.css, and nothing in
// index.css reads this constant.
export const CANONICAL_MEASURE_CH = 60;

// A poem's short line counts 1 (Math.max floors every non-empty segment at
// one line); a blank hard-newline still occupies a line of its own (an
// empty segment ALSO floors to... zero — see the guard below, an entirely
// empty document is zero lines written, not one). Prose paragraphs wrap at
// the canonical measure, ceil'd (a 61-char line at a 60ch measure is 2
// lines, not 1.02).
// A GOAL IN LINES COUNTS THE LINES SHE SEES (Nick, Dec 30, 5:26 pm: "the line goal is also all messed up": nineteen lines stood on his page and it said 3 of 10). The 60 letters above are what a line is where no page is up. While
// her page is up it says how wide its words run and in which letters (setLineMeasure, components/useLineMeasure.ts), and a paragraph's lines are counted as the browser wraps them: a line breaks at a space, after a hyphen, round a
// dash; the space at a line's end takes no room. The page is laid out in points at one scale and painted larger or smaller, so the count is the same in every window. A blank line is room between her lines, not a line written.
export interface LineMeasure { font: string; em: number; width: number; spacing: number }
let page: LineMeasure | null = null, version = 0, pen: CanvasRenderingContext2D | null = null, inked = '', rows = new Map<string, number>();
const wide = new Map<string, number>(), told = new Set<() => void>();
export function setLineMeasure(next: LineMeasure | null): void {
  if (page?.font === next?.font && page?.width === next?.width && page?.spacing === next?.spacing) return;
  page = next; forgetLines();
}
/** Every width is asked again (a face has arrived). */
export function forgetLines(): void { version += 1; asked = null; rows = new Map(); wide.clear(); told.forEach((fn) => fn()); }
export const lineMeasureVersion = (): number => version;
export const subscribeLineMeasure = (fn: () => void): (() => void) => { told.add(fn); return () => { told.delete(fn); }; };
const PIECES = /[^\s\-\u2013\u2014]*-+|[^\s\-\u2013\u2014]*\u2013+|\u2014+|[^\s\-\u2013\u2014]+|\s+/g;
/** How many lines one paragraph takes at this measure. `widthOf` is the pen's, handed in so that a check can count without a browser. */
export function wrapLines(words: string, width: number, widthOf: (s: string) => number): number {
  let n = 1, x = 0, gap = 0;
  for (const piece of words.match(PIECES) ?? []) {
    if (/^\s/.test(piece)) { gap += widthOf(piece); continue; }
    const w = widthOf(piece);
    if (x > 0 && x + gap + w > width + 0.05) { n += 1; x = 0; gap = 0; }
    x += gap + w; gap = 0;
    while (x > width + 0.05 && width > 0) { n += 1; x -= width; }   // a word longer than the line runs on into the next
  }
  return n;
}
function penWidth(s: string): number {
  let w = wide.get(s);
  if (w === undefined) { if (wide.size > 30000) wide.clear(); w = pen!.measureText(s).width + page!.spacing * s.length; wide.set(s, w); }
  return w;
}
/** One paragraph of hers: its marks take no room, a listed line is narrower by its hang, a figure or a table row is one line. */
function linesOf(line: string, at: LineMeasure): number {
  const lead = readLead(line, { lists: true }), rest = line.slice(lead.length);
  if (!rest.trim() || /^!\[|^\|/.test(rest)) return 1;
  const hang = lead.tokens.some((t) => t.kind === 'number') ? 2.4 : lead.tokens.some((t) => t.kind.startsWith('bullet')) ? 1.4 : 0;
  return wrapLines(removeMarkers(rest, readMarks(rest)), at.width - hang * at.em, penWidth);
}
function seenLines(text: string): number | null {
  if (!page || page.width <= 0) return null;
  pen ??= typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!pen) return null;
  if (inked !== page.font) { pen.font = page.font; inked = page.font; }
  const kept = new Map<string, number>();
  let total = 0;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let n = kept.get(line) ?? rows.get(line);
    if (n === undefined) n = linesOf(line, page);
    kept.set(line, n); total += n;
  }
  rows = kept;   // what this text no longer holds is let go
  return total;
}

// the last answer is kept: a goal asks twice in one render, over the whole page each time (Dec 23)
let asked: { text: string; measure: number; total: number } | null = null;
export function countLineEquivalents(text: string, measureCh: number = CANONICAL_MEASURE_CH): number {
  if (!text) return 0;
  if (asked && asked.text === text && asked.measure === measureCh) return asked.total;
  const seen = measureCh === CANONICAL_MEASURE_CH ? seenLines(wordsOnly(text)) : null;
  if (seen !== null) { asked = { text, measure: measureCh, total: seen }; return seen; }
  const segments = withoutFontMarks(text).split('\n');   // a style span's marks are not lines written [lineEquivalents §1]
  let total = 0;
  for (const seg of segments) {
    total += seg.length === 0 ? 1 : Math.max(1, Math.ceil(seg.length / measureCh));
  }
  asked = { text, measure: measureCh, total };
  return total;
}
