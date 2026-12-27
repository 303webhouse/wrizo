// PAGE BREAKS FOR PROSE (Fable, Nov 19; docs: ARBOR-pagebreaks-proposal.md, the Wrizors' spec draft 3). A page is a US Letter page at the Doc's own
// Page setup, worked out from the laid-out lines of the CLEAN text in a hidden letter page (store/pageMeasure.ts), never from the window, never
// stored. This file is the pure half: the whole-line walk, the page of an offset, and the one in-memory list every reader reads (the marks, the
// count, the page-turn sound). Nothing here persists (law 4) [pageBreaks §1]
import { LETTER_IN_BASE } from './pageScale';

/** One logical line (a row) of the clean text, as laid out on the letter page at scale 1. */
export interface LineUnit {
  /** The row's laid-out height in layout px (its computed height: the same at any depth or scale). */
  h: number;
  /** How many lines the row wraps to (a count of distinct line tops, never a position). */
  n: number;
  /** The row-local clean offsets where its lines start (starts[0] = 0). */
  starts: number[];
  /** The row's first clean offset in the section's text. */
  base: number;
  /** Space above its first line that a page's top does not keep (the file's gap between paragraphs). */
  before?: number;
  /** Space above its first line that goes with it, at a page's top too (a heading the file sets over it: it is never left at a page's foot). */
  lead?: number;
  /** The part of one line's pitch below the letters that the line spacing adds: a page's LAST line may hang it into the margin (Word and LibreOffice need only the line itself to fit). */
  hang?: number;
  /** A STANZA (the verse page): not split across two pages unless it is longer than one. */
  keep?: boolean;
  /** A HEADING of hers (the file's heading styles keep with the next paragraph): never left at a page's foot without the first two lines of what follows it. */
  next?: boolean;
  /** Its level (1 to 6): the room about it goes by its own size (components/usePageBreaks.ts headRoom). */
  head?: number;
  /** The room the footnotes cited on each of its lines take at that page's foot (store/pageNotes.ts); absent: none. */
  notes?: number[];
}

// the text height of a page on normal margins: 11 page-inches less the file's inch at the top and the bottom, at scale 1. A Doc's own setup gives its own (store/pageGeometry.ts pageBody) [pageBreaks §2]
export const PAGE_TEXT_H = LETTER_IN_BASE * 9;

// THE WHOLE-LINE WALK: a page holds whole line boxes while the sum of their pitches (row height / row lines) fits the page's text height; the
// break is the first character of the first line that does not fit. Nothing is decided from a deep pixel position, so a page 160 sheets down
// breaks where page 2 would (the probe's 50k one-line drift came from chaining viewport rects). `used0` is what already stands on the page it
// starts on (a Section that flows on from the one before); `used` is what stands on its last page [pageBreaks §3]
// A FOOTNOTE TAKES ITS PAGE'S FOOT: a line that cites one needs room for both on one page; the first footnote of a page needs the rule above it too (`sep`; `noted0`: the page it starts on has its rule).
export function walkRun(units: LineUnit[], H: number = PAGE_TEXT_H, used0 = 0, sep = 0, noted0 = false): { breaks: number[]; used: number; noted: boolean; /** the space left on the page each break ends */ left: number[] } {
  const br: number[] = [], left0: number[] = [];
  const EPS = 1e-6;
  let used = used0;
  let noted = noted0;
  let i = 0;
  let j = 0;   // the first line of units[i] not yet placed
  while (i < units.length) {
    const u = units[i];
    const n = Math.max(1, u.n);
    const p = u.h / n;
    const extra = j === 0 ? (u.lead ?? 0) + (used > 0 ? u.before ?? 0 : 0) : 0;
    const cited = (k: number): number => { let s = 0; if (u.notes) for (let t = j; t < j + k; t += 1) s += u.notes[t] ?? 0; return s; };
    const foot = (k: number): number => { const f = cited(k); return f > 0 && !noted ? f + sep : f; };
    const remain = extra + (n - j) * p + foot(n - j);
    const over = u.hang ?? 0;
    // A HEADING GOES WITH WHAT FOLLOWS (Word's keepNext): where it, any heading under it, and two lines of what comes after do not fit here but do on an empty page, they start the next one
    if (u.next && j === 0 && used > 0) {
      let need = remain, at = i + 1;
      for (; units[at]?.next; at += 1) need += (units[at]!.before ?? 0) + (units[at]!.lead ?? 0) + units[at]!.h;
      const v = units[at];
      if (v) {
        const vn = Math.max(1, v.n), take = v.keep || vn <= 3 ? vn : 2;   // (widow control: a paragraph of three lines is not parted)
        need += (v.before ?? 0) + (v.lead ?? 0) + (v.h / vn) * take - (v.hang ?? 0);
        if (used + need > H + EPS && need - (u.before ?? 0) <= H + EPS) { br.push(u.base); left0.push(H - used); used = 0; noted = false; continue; }
      }
    }
    // A STANZA STAYS WHOLE: where it does not fit here but fits a page, it starts the next one
    if (u.keep && j === 0 && used > 0 && used + remain - over > H + EPS && (u.lead ?? 0) + n * p + (cited(n) > 0 ? cited(n) + sep : 0) - over <= H + EPS) { br.push(u.base); left0.push(H - used); used = 0; noted = false; continue; }
    if (used + remain - over <= H + EPS) { used += remain; noted ||= cited(n - j) > 0; i++; j = 0; continue; }
    let k = p > 0 ? Math.floor((H - used - extra + over) / p + EPS) : 0;
    if (u.notes) { k = Math.max(0, Math.min(k, n - j)); while (k > 0 && used + extra + k * p + foot(k) - over > H + EPS) k -= 1; }
    // Word's widow and orphan control (on unless a file says otherwise, and ours says nothing): never one line of a paragraph alone at a page's foot or at its head
    const left = n - j;
    if (k < left) { if (left - k < 2) k = left - 2; if (k < 2) k = 0; }
    if (k <= 0) k = used === 0 ? Math.max(1, Math.min(left, Math.floor((H + over) / p + EPS))) : 0;   // at a page's top something must be taken: a line taller than a page still takes one
    const line = j + k;
    if (line >= n) { i++; j = 0; if (i < units.length) { br.push(units[i].base); left0.push(H - used); } used = 0; noted = false; continue; }   // a guard: cannot happen while k < n - j
    br.push(u.base + (u.starts[line] ?? 0));
    left0.push(H - used);
    used = 0;
    noted = false;
    j = line;
  }
  return { breaks: br, used, noted, left: left0 };
}
/** The breaks of one run of lines that starts a page. */
export function walkLines(units: LineUnit[], H: number = PAGE_TEXT_H): number[] { return walkRun(units, H).breaks; }

// a line the file sets as a paragraph of its own: a heading, a quote, a list line (store/proseDoc.ts joins only plain lines of one look)
const OWN_PARAGRAPH = /^\s*(#{1,6}\s|>|[-*+\u2022\u25cb\u25aa]\s|\d+[.)]\s)/;
const HEADING_LINE = /^\s*#{1,6}\s/;
/** The file's paragraphs over the screen's lines, one unit each: plain lines that follow one another are one paragraph (the file joins them with line breaks), a blank line ends it and several end one. A blank
 *  takes no line of its own; the first paragraph after it takes `gap` above it. A unit's line starts are offsets from its first line's. */
export function paragraphUnits(lines: readonly string[], units: readonly LineUnit[], gap: number, /** a paper guide: each of her lines is a paragraph of its own */ each = false, /** a poem: her blank lines past the first are kept, as the files keep them */ white = false): LineUnit[] {
  const out: LineUnit[] = [];
  let cur: LineUnit | null = null, blank = false, joins = false, room = 0;
  units.forEach((u, i) => {
    const line = lines[i] ?? '';
    if (line.trim() === '') { if (white && blank) room += u.h; blank = true; cur = null; return; }
    const own = each || OWN_PARAGRAPH.test(line);
    if (cur && joins && !own) {
      if (cur.notes || u.notes) cur.notes = [...(cur.notes ?? Array<number>(cur.n).fill(0)), ...(u.notes ?? Array<number>(Math.max(1, u.n)).fill(0))];
      cur.h += u.h;
      cur.n += Math.max(1, u.n);
      for (const s of u.starts) cur.starts.push(u.base - cur.base + s);
      return;
    }
    cur = { h: u.h, n: Math.max(1, u.n), starts: [...u.starts], base: u.base, ...(blank && out.length ? { before: gap + room } : {}), ...(u.notes ? { notes: [...u.notes] } : {}), ...(HEADING_LINE.test(line) ? { next: true, head: /#+/.exec(line)![0].length } : {}) };
    out.push(cur);
    blank = false; room = 0; joins = !own;
  });
  return out;
}

/** Would a caret at clean offset `at` stand on another page with `more` lines written there, under its own? The walk itself answers, so each of its rules holds. Arithmetic, no layout. */
export function wouldTurn(units: LineUnit[], at: number, more: number, H: number, used0 = 0, sep = 0): boolean {
  let k = -1;
  while (k + 1 < units.length && units[k + 1]!.base <= at) k += 1;
  const u = units[k];
  if (!u) return true;
  const own = u.starts.filter((s) => u.base + s <= at).length;   // its lines down to the caret's
  const starts = [...u.starts.slice(0, own), ...Array<number>(more).fill(at - u.base), ...u.starts.slice(own)];
  const grown = units.slice();
  grown[k] = { ...u, starts, n: u.n + more, h: (u.h / u.n) * (u.n + more), ...(u.notes ? { notes: [...u.notes.slice(0, own), ...Array<number>(more).fill(0), ...u.notes.slice(own)] } : {}) };
  return pageAt(walkRun(grown, H, used0, sep).breaks, at) !== pageAt(walkRun(units, H, used0, sep).breaks, at);
}

/** One Section of a Doc as the file sets it: its lines, its page's text height, and whether its setup differs from the one before (the file then starts a new page; Sections that print alike flow on). */
export interface RunPart { units: LineUnit[]; H: number; newPage: boolean; /** the room of the rule above a page's footnotes */ sep?: number; /** no Section of hers (a guide's "Notes" page): it takes its pages, and is left out of what `paginate` returns */ extra?: true; /** one picture (her Map): never split, it starts the next page when this one has no room for it */ whole?: boolean }
export interface PartPages {
  /** Its own breaks, as offsets in its text. */
  breaks: number[];
  /** Pages of the Doc before the one its first line stands on: a caret's page is `before + pageAt(breaks, caret)`. */
  before: number;
  /** True when its first line opens a page of its own. */
  startsPage: boolean;
  /** What stood on the page it started on before it (the per-key walk starts there). */
  used0: number;
  /** The space left on the page each of its breaks ends. */
  left: number[];
}
/** Every Section's pages, counted straight on; a Section with nothing in it takes none. */
export function paginate(parts: readonly RunPart[]): { parts: PartPages[]; total: number } {
  let page = 0, used = 0, any = false, noted = false;
  const out = parts.map((part) => {
    if (!part.units.length) return { breaks: [], before: page, startsPage: false, used0: used, left: [] };
    if (any && part.newPage) { page += 1; used = 0; noted = false; }
    let units = part.units;
    const first = units[0]!;
    // (with nothing before it but the file's title, the title keeps that page)
    if (part.whole && (used > 0 || (first.lead ?? 0) > 0) && used + (used > 0 ? first.before ?? 0 : 0) + (first.lead ?? 0) + first.h > part.H) {
      page += 1; used = 0; noted = false; units = [{ ...first, before: 0, lead: 0 }, ...units.slice(1)];
    }
    any = true;
    const used0 = used;
    const r = walkRun(units, part.H, used0, part.sep, noted);
    noted = r.noted;
    const at = { breaks: r.breaks, before: page, startsPage: used0 === 0, used0, left: r.left };
    page += r.breaks.length; used = r.used;
    return at;
  });
  return { parts: out.filter((_, i) => !parts[i]!.extra), total: page + 1 };
}

/** Keep `value` under `key` as the newest, and only the `cap` newest keys. */
export function keepLast<K, V>(kept: Map<K, V>, key: K, value: V, cap: number): void {
  kept.delete(key);
  kept.set(key, value);
  while (kept.size > cap) kept.delete(kept.keys().next().value as K);
}

/** The 1-based page (within its section) that holds clean offset `offset`: 1 + the breaks at or before it. Arithmetic, no layout. */
export function pageAt(breaks: readonly number[], offset: number): number {
  let lo = 0, hi = breaks.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (breaks[m] <= offset) lo = m + 1; else hi = m; }
  return 1 + lo;
}

// THE ONE LIST. `breaks` are the open section's clean offsets; `before` is the pages of the Doc's sections above it and `total` every section's
// pages (each section opens a fresh page, so the Doc counts on: section n's first page is before + 1). `page` is the caret's page in the Doc.
// The count, the marks and the sound all read this snapshot, so they can never disagree [pageBreaks §4]
export interface PageBreakState {
  /** The page entry this list belongs to (a list never outlives its page). */
  id: string | null;
  breaks: number[];
  /** Pages of the Doc's sections before this one (0 for a single page or the first section). */
  before: number;
  /** Pages in the whole Doc (this section's pages + every other section's). */
  total: number;
  /** The caret's page in the Doc (before + pageAt(breaks, caret)). */
  page: number;
  /** True when this section has a section above it and opens a page of its own: its first line then opens with a pair (spec §2). */
  sectionHead: boolean;
  /** On a Contents that fills itself: the page each Section of the Doc starts on, for the list she sees in Draft (components/BuiltList.tsx). */
  starts?: Readonly<Record<string, number>>;
  /** Bumped whenever the breaks themselves change (the marks redraw on it; a caret move alone does not bump it). */
  version: number;
}

const EMPTY: PageBreakState = { id: null, breaks: [], before: 0, total: 1, page: 1, sectionHead: false, version: 0 };
let state: PageBreakState = EMPTY;
const listeners = new Set<() => void>();

export function getPageBreaks(): PageBreakState { return state; }
export function setPageBreaks(next: Omit<PageBreakState, 'version'> & { version?: number }): void {
  const sameBreaks = next.id === state.id && next.breaks.length === state.breaks.length && next.breaks.every((b, k) => b === state.breaks[k])
    && next.sectionHead === state.sectionHead;
  const version = sameBreaks ? state.version : state.version + 1;
  if (sameBreaks && next.before === state.before && next.total === state.total && next.page === state.page && JSON.stringify(next.starts) === JSON.stringify(state.starts)) return;
  state = { ...next, version };
  listeners.forEach((l) => l());
}
// PUBLISH COUNTS WHAT GOES OUT: while the publishing view is up, its own pair stands over the page's (reorg/publishPages.ts)
export interface ShownPages { id: string; page: number; total: number }
let shown: ShownPages | null = null;
export function getShownPages(): ShownPages | null { return shown; }
export function setShownPages(next: ShownPages | null): void {
  if (next?.id === shown?.id && next?.page === shown?.page && next?.total === shown?.total) return;
  shown = next;
  listeners.forEach((l) => l());
}
export function clearPageBreaks(id: string | null): void { if (state.id === id) { state = { ...EMPTY, version: state.version + 1 }; listeners.forEach((l) => l()); } }
export function subscribePageBreaks(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; }

// Test/inspection seam (the pageTurnSound.ts pattern): a read of the one list, nothing writable.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoPageBreaks?: unknown }).wrizoPageBreaks = () => ({ ...state, breaks: state.breaks.slice() });
}
