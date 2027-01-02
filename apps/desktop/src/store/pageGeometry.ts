// THE PAGE'S RULE (page numbers S1; Fable, Dec 20 and Dec 22, 7:05 am): the screen's page count is the WORD file's. US Letter, her margin on all four sides, her line spacing times the face's own single
// line (Times New Roman when she chose no face, as the file says), 12 pt after a paragraph, and the head and foot standing in the margin and moving the body in only when they are taller than it leaves.
// The hidden measuring page (pageMeasure.ts) and the Word file (proseDocx.ts) read the numbers here. Her page on screen keeps its look. Pure: this file imports no code.
import type { BookMargins, PageSetup, Stock } from './proseDoc';

export const PAPER_PT = { w: 612, h: 792 } as const;
/** The paper of a file (L123, Fable, Dec 25 and 26: Letter, A4, or a printed book's three sizes): in points, and in twips as Word's `w:pgSz` writes it. */
export const A4_PT = { w: 595.28, h: 841.89 } as const;
const PAPERS: Readonly<Record<Stock, readonly [number, number, number, number]>> = { letter: [612, 792, 12240, 15840], a4: [595.28, 841.89, 11906, 16838], '5x8': [360, 576, 7200, 11520], '55x85': [396, 612, 7920, 12240], '6x9': [432, 648, 8640, 12960] };
export const paperOf = (s?: { stock?: Stock }): { w: number; h: number } => { const p = PAPERS[s?.stock ?? 'letter']; return { w: p[0], h: p[1] }; };
export const paperTwips = (s?: { stock?: Stock }): { w: number; h: number } => { const p = PAPERS[s?.stock ?? 'letter']; return { w: p[2], h: p[3] }; };
/** The file's margins and the head's and foot's distance from the paper's edge, in twips (a twentieth of a point) - as `w:pgMar` writes them. */
export const WORD_MARGIN_TWIPS: Record<PageSetup['margins'], number> = { normal: 1440, narrow: 985, wide: 2197 };
export const WORD_EDGE_TWIPS = 720;
/** The file's own defaults (its docDefaults): the face and size of words she never dressed, and the gap after a paragraph. */
export const WORD_FACE = 'Times New Roman';
export const WORD_POINTS = 12;
/** A letter's room in a table's column, in twips: 120 at 12 points, and more with a larger size (at 16 a heading of two words broke over two lines of a column made to its length; Fable, Jan 2, 2027). */
export const letterRoom = (points: number): number => Math.round(10 * Math.max(WORD_POINTS, points));
export const PARA_GAP_PT = 12;
const HEAD_POINTS = 10;      // her header or footer line, as the file sets it
const NUMBER_POINTS = 12;    // the page number's own line

/** A face's single line over its em, as Word lays it, read off each face's own tables (Dec 22): win ascent + descent + the external leading, EXCEPT a face that sets USE_TYPO_METRICS, which Word lays by its
 *  typo figures (Fable, 12:50 pm; LibreOffice does the same). A face this table does not hold (one added from her computer) takes the number measured in her browser, else Times New Roman's. */
export const WORD_SINGLE: Readonly<Record<string, number>> = {
  'Times New Roman': 1.150, Arial: 1.150,
  'Crimson Pro': 1.111, Lora: 1.280, 'EB Garamond': 1.305, 'Source Serif 4': 1.371,
  Figtree: 1.200, 'Source Sans 3': 1.424, 'Titillium Web': 1.521, 'Atkinson Hyperlegible': 1.240,
  'Courier Prime': 1.123, 'Chakra Petch': 1.300,
};
export const wordSingle = (face: string | undefined, measured?: number): number => WORD_SINGLE[face ?? WORD_FACE] ?? measured ?? WORD_SINGLE[WORD_FACE]!;
/** A face's capital height and its ascent over its em, off the same tables, for a drop cap in Word (Dec 26). */
export const WORD_CAP: Readonly<Record<string, { cap: number; ascent: number }>> = {
  'Times New Roman': { cap: 0.662, ascent: 0.891 }, Arial: { cap: 0.716, ascent: 0.905 },
  'Crimson Pro': { cap: 0.573, ascent: 0.896 }, Lora: { cap: 0.7, ascent: 1.006 }, 'EB Garamond': { cap: 0.65, ascent: 1.007 }, 'Source Serif 4': { cap: 0.67, ascent: 1.036 },
  Figtree: { cap: 0.7, ascent: 0.95 }, 'Source Sans 3': { cap: 0.66, ascent: 1.024 }, 'Titillium Web': { cap: 0.692, ascent: 1.133 }, 'Atkinson Hyperlegible': { cap: 0.668, ascent: 0.95 },
  'Courier Prime': { cap: 0.58, ascent: 0.781 }, 'Chakra Petch': { cap: 0.7, ascent: 0.992 },
};

const pt = (twips: number): number => twips / 20;
const oneLine = (points: number): number => points * WORD_SINGLE[WORD_FACE]!;   // the head and the foot carry no face of their own: the file's

/** A setup's margins, in twips: her margin on all four sides, or a printed book's (store/proseDoc.ts bookMargins, carried on the setup), where `inside` is the edge by the spine. */
export const marginsOf = (s: PageSetup): BookMargins => { if (s.book) return s.book; const m = WORD_MARGIN_TWIPS[s.margins]; return { inside: m, outside: m, head: m, foot: m }; };
/** Her words' width on the paper, in twips. */
export const wordsTwips = (s: PageSetup): number => { const m = marginsOf(s); return paperTwips(s).w - m.inside - m.outside; };

/** Where her words may stand on a page, in points, for one setup. `any` says whether ANY Section of the Doc has a head or a foot: the file gives every other Section an empty one (proseDocx.ts `none`). */
export function pageBody(s: PageSetup, any: { head: boolean; foot: boolean } = { head: false, foot: false }): { top: number; bottom: number; body: number } {
  const margin = marginsOf(s);
  const edge = pt(WORD_EDGE_TWIPS);
  const number = (at: 'head' | 'foot') => s.pageNumbers.on && (at === 'head') === (s.pageNumbers.placement === 'top-right');
  const height = (at: 'head' | 'foot'): number => {
    const text = at === 'head' ? s.headers : s.footers;
    let h = text.on && (at === 'head' ? headWords(s) : text.text) ? oneLine(HEAD_POINTS) : 0;
    // a foot that holds only a number keeps the paragraph's 12 pt below it (the file's first foot, written as it always was)
    if (number(at)) h += oneLine(NUMBER_POINTS) + (h || at === 'head' ? 0 : PARA_GAP_PT);
    if (!h && any[at]) h = oneLine(NUMBER_POINTS);
    return h;
  };
  const head = height('head'), foot = height('foot');
  const top = head ? Math.max(pt(margin.head), edge + head) : pt(margin.head);
  const bottom = foot ? Math.max(pt(margin.foot), edge + foot) : pt(margin.foot);
  return { top, bottom, body: paperOf(s).h - top - bottom };
}

/** The words at a setup's head: its one line, or a printed book's pair (either side of it). */
const headWords = (s: PageSetup): string => (s.running ? s.running.left || s.running.right : s.headers.text);
/** Whether a setup stands anything at the head or the foot of its pages. */
export const standsAt = (s: PageSetup): { head: boolean; foot: boolean } => ({
  head: !!(s.headers.on && headWords(s)) || (s.pageNumbers.on && s.pageNumbers.placement === 'top-right'),
  foot: !!(s.footers.on && s.footers.text) || (s.pageNumbers.on && s.pageNumbers.placement !== 'top-right'),
});

/** The file's heading sizes, in points, by level (proseDocx.ts LEVELS). */
export const headingPoints = (level: number): number => [16, 14, 13, 12][Math.max(1, Math.min(4, level)) - 1]!;
