import { listNumbers, readEscapes, readLead, readMarks, closeMark, breakMark, isBreakLine, type MarkRun, type NumberKind, type SceneAs } from './markRuns';
import { capOf, chosenParts, coveredTitle, paperGuide, trimTail, type PaperGuide, type PubAsset, type PubAttach, type PubNote, type PubPart, type PubPlan } from '../reorg/publishingText';
export { shortForCap, smallFirst, splitCap } from '../reorg/publishingText';   // (the Word and PDF writers read her openings by the same rule)
import { faceForSlug } from './fontRoster';
import type { OutFigure } from './figureOut';
import { layInk, type InkMark } from './inkMarks';
import type { BookPage } from '../reorg/docKinds';

// HER PROSE AS A DOCUMENT (D7): the one walk Word and the PDF both read (store/proseDocx.ts writes XML from it, store/prosePdf.ts sets it on pages), laid out as the other formats lay it
// (reorg/publishingText.ts): title, the Plan if she ticked it, each ticked Section under the name she gave it, its notes, then what she attached. Both files set a footnote at the foot of the page that cites it.
// Her marks are read by the one reader of marks (store/markRuns.ts), the same one the page paints from, so what is not a mark on the page is not one here. Pure: no store, no React.

/** A Section as a document takes it: `plain` for a screenplay, a board or a template that is not prose (its characters go as they are); `face` and `size` are the page's own, when she chose them. */
export type DocxPart = PubPart & { /** her drawing's marks, made when a file is (store/inkPlace.ts) */ ink?: readonly InkMark[]; /** her Title Page's fields, where it is the plain sheet (reorg/publishing.ts) */ sheet?: unknown; /** its Page's type is Poem: a stanza is kept whole on a page */ poem?: true; /** a Section of a collection of poems: it begins a page */ ownPage?: true; /** and what follows it begins another (her Title Page, her list of sources) */ endsPage?: true; /** she has line numbers on there: the number beside each line of `src` (store/verse.ts, counted by the caller: this file imports nothing for it) */ verse?: readonly (number | null)[]; plain?: boolean; face?: string; size?: number; /** her Index, to be written as Word's own (store/wordIndex.ts) */ wordIndex?: boolean; /** her Page Setup for this Section, as stored (any key she never wrote is the app's own default) */ page?: Partial<PageSetup>; /** its figures, each held in `src` by a marker line (store/figureOut.ts) */ figures?: readonly OutFigure[]; /** the World Pack's Board: it begins a page */ fresh?: boolean; /** ...and no Card's name stands at a page's foot away from its lines */ lead?: boolean; /** ...and its name is set this big in the PDF, its title three points bigger */ headSize?: number };
export type DocxAsset = PubAsset & { plain?: boolean; figures?: readonly OutFigure[] };

// PAGE SETUP IN THE EXPORT (Nick, Dec 19, 12:54 pm: "the export must honour Page Setup"; Fable, 1:32 pm: literal). The five keys the panel writes, read as the panel shows them: her line spacing as it stands, a page number only when the switch is on.
// A key she never wrote is the app's own default (types/page.ts PAGE_SETTINGS_FALLBACK, which a harness line keeps this table equal to). Pure: this file must not import the store.
export interface PageSetup {
  margins: 'normal' | 'narrow' | 'wide';
  lineSpacing: number;
  pageNumbers: { on: boolean; placement: 'bottom-center' | 'bottom-right' | 'top-right' };
  headers: { on: boolean; text: string };
  footers: { on: boolean; text: string };
  /** what stands before the page number: MLA's surname (never stored; the walk below) */
  lead?: string;
  /** her words stand at the foot of the page (a book's copyright page) */
  foot?: true;
  /** a printed book's pair: the head of her left-hand pages and of her right-hand ones (reorg/docFormat.ts; never stored on a Page). The one header text is not used then. */
  running?: { left: string; right: string };
  /** the file's paper where the Export window says another than US Letter (L123; never stored on a Page) */
  stock?: Stock;
  /** her margins were her own pick in this file's window (a printed book keeps hers then) */
  chosen?: true;
  /** the sheet's number stands large (To Read Aloud, reorg/docFormat.ts; never stored on a Page) */
  loud?: true;
  /** a printed book's margins, in twips, by its count of pages (bookMargins; never stored) */
  book?: BookMargins;
}
/** The papers a file can take (Fable, Dec 25 and 26): the last three are a printed book's, its pages facing each other. */
export type Stock = 'letter' | 'a4' | '5x8' | '55x85' | '6x9';
const STOCKS: readonly Stock[] = ['a4', '5x8', '55x85', '6x9'];
export const isBook = (stock?: Stock): boolean => stock === '5x8' || stock === '55x85' || stock === '6x9';
export interface BookMargins { inside: number; outside: number; head: number; foot: number }
/** A PRINTED BOOK'S MARGINS (Fable, Dec 26), in twips: the inside edge by the count of pages as the printers ask it; .6 in outside, .75 in at the head and the foot.
 *  `hers`: the margin she picked herself (null: she did not): it stands, and only the inside is widened to the rule. */
export function bookMargins(hers: number | null, pages: number): BookMargins {
  const rule = pages > 500 ? 1440 : pages > 300 ? 1260 : pages > 150 ? 1080 : 900;
  return hers ? { inside: Math.max(hers, rule), outside: hers, head: hers, foot: hers } : { inside: rule, outside: 864, head: 1080, foot: 1080 };
}
/** Which of her margins are her own pick: Narrow or Wide, or any she picked in the window (Normal on a Page is what nobody picked). */
export const hersOf = (s: PageSetup): PageSetup['margins'] | null => (s.chosen || s.margins !== 'normal' ? s.margins : null);
export const PAGE_DEFAULT: PageSetup = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const PLACES = ['bottom-center', 'bottom-right', 'top-right'] as const;
/** A Section's setup, whole and plain: what is off carries nothing (so two Sections that print alike compare equal), a header or footer text is one line, a spacing outside what a line can take is the default. */
export function pageSetupOf(p?: Partial<PageSetup> | null): PageSetup {
  const margins = p?.margins === 'narrow' || p?.margins === 'wide' ? p.margins : 'normal';
  const ls = typeof p?.lineSpacing === 'number' && Number.isFinite(p.lineSpacing) && p.lineSpacing >= 0.5 && p.lineSpacing <= 4 ? p.lineSpacing : PAGE_DEFAULT.lineSpacing;
  const num = !!p?.pageNumbers?.on;
  const place = PLACES.find((x) => x === p?.pageNumbers?.placement) ?? 'bottom-center';
  const one = (x?: string) => String(x ?? '').replace(/\s+/g, ' ').trim();
  const line = (x?: { on?: boolean; text?: string }) => (x?.on ? { on: true, text: one(x.text) } : { on: false, text: '' });
  // (a book's pair stands where the one line did: that line is left out, so Sections that differ only there stay one)
  const pair = p?.running && p.headers?.on ? { headers: { on: true, text: '' }, running: { left: one(p.running.left), right: one(p.running.right) } } : {};
  return { margins, lineSpacing: ls, pageNumbers: { on: num, placement: num ? place : 'bottom-center' }, headers: line(p?.headers), footers: line(p?.footers), ...pair, ...(p?.stock && STOCKS.includes(p.stock) ? { stock: p.stock } : {}), ...(p?.chosen ? { chosen: true as const } : {}), ...(p?.loud ? { loud: true as const } : {}), ...(p?.book ? { book: p.book } : {}) };
}
export const sameSetup = (a: PageSetup, b: PageSetup): boolean => JSON.stringify(a) === JSON.stringify(b);

// HER COMMENTS (EXPORT): each of a Comment's two ends comes in her words as two characters (store/commentAnchors.ts): one of these, then a private-use character that is the Comment's number. Only the Word
// writer is given words that carry them; it turns each into Word's own comment mark.
export const CM_OPEN = '\u000E', CM_CLOSE = '\u0010';
const CM_FIRST = 0xe000;
export const commentTag = (k: number, end: boolean): string => (end ? CM_CLOSE : CM_OPEN) + String.fromCharCode(CM_FIRST + k);
export const CM_TAGS = /[\u000E\u0010][\uE000-\uF8FF]/g;

// her Index in a Word file (store/wordIndex.ts puts these, store/proseDocx.ts writes them): a place in her words is one private code point in a copy of them
/** One of Word's XE marks, its words already safe inside their quotes. `see`: printed where the page number would be. `none`: an entry with no place, listed all the same. */
export interface XeMark { main: string; sub?: string; see?: { lead: string; to: string }; none?: boolean }
/** `xes`: one for each place in her words, by the number its character carries. `loose`: those with no place, written before the index. */
export interface WordIndexPlan { xes: readonly XeMark[]; loose: readonly XeMark[] }
const XE_BASE = 0xf0000;
export const XE_CHARS = /[\u{F0000}-\u{FFFFD}]/gu;
export const XE_SPLIT = /([\u{F0000}-\u{FFFFD}])/u;
export const xeChar = (n: number): string => String.fromCodePoint(XE_BASE + n);
export const xeNumber = (c: string): number => (c.codePointAt(0) ?? 0) - XE_BASE;
const CM_SPLIT = /([\u000E\u0010][\uE000-\uF8FF])/;

/** A stretch of one look (`cm`: one end of a Comment, with no words of its own). `font` and `points` are hers (Word names them; the PDF keeps its own one face). A `\n` or `\t` inside `text` is a break or a tab. */
export interface Seg { cm?: CommentEnd; text: string; /** her chapter opening's first words; and, in the PDF alone, a small letter of theirs drawn as a capital three quarters tall */ smallCaps?: true; small?: true; /** not bold, under a style that would be (MLA's "Works Cited") */ light?: true; bold?: boolean; italic?: boolean; underline?: boolean; strike?: boolean; sup?: boolean; sub?: boolean; font?: string; /** `font` is an in-world document's dress, not a face she chose (the PDF keeps its own) */ dress?: true; points?: number; /** drawn in capitals, her letters kept */ caps?: true; /** a real note's reference (Word): the stretch has no text of its own */ note?: { kind: NoteKind; id: number; /** an endnote printed 1, 2 (a paper guide, with no footnotes) */ arabic?: true }; /** her changes shown (Word only, store/trackedDoc.ts): added, or taken out */ change?: 'ins' | 'del' }
type NoteKind = 'footnote' | 'endnote';
/** One end of one of her Comments: a stretch with no words of its own. */
export interface CommentEnd { k: number; end: boolean }
/** One paragraph: its lines (joined by a break), and what it is. */
export interface Block {
  heading?: number;
  quote?: boolean;
  /** 1 round, 2 hollow, 3 square, 4 dash, 5 arrow, 6 tick */
  bullet?: 1 | 2 | 3 | 4 | 5 | 6;
  /** N-2: a numbered line: the number the page counts for it ("1.", "b)", "iii.", "1.2.3.") and the level it sits at (tabs before its marker). Drawn as written, so a file and the page can never disagree. */
  num?: { label: string; level: number; /** which kind of list, the count the page made for this line, and which run of numbered lines it is in (one list is one run): Word's own list is written from these and checked against the label */ kind: NumberKind; n: number; run: number };
  /** a Newspaper's words under its head, in two columns (store/storyDocs.ts), and the rule under its masthead or its date line */
  cols?: 2;
  rule?: 'double' | 'single';
  /** no room after it: a Title Page's lines stand where she put them */
  close?: true;
  /** a Section's last paragraph, set close as the rest are: what comes after it keeps its room */
  ends?: true;
  /** a stanza of verse, one entry to each of its lines: how many half inches in it begins. A LINE THAT TURNS OVER goes on half an inch farther in than it began (Fable, Dec 26, 11:52 am), so the rest of it is never read as a line of hers */
  steps?: number[];
  /** one of those lines, as Word sets it: a paragraph of its own, hung */
  turn?: number;
  /** a poem's white space under it: the blank lines she left past the one that ends a stanza */
  more?: number;
  /** a blank line above it (Chicago's list of sources, one-spaced: `single` below) */
  blank?: true;
  /** her list of sources begins here: under a guide the page of her endnotes stands before it */
  notesBefore?: true;
  /** its first line half an inch in (MLA, APA, Chicago); `light`: a heading that is not bold */
  indent?: true;
  light?: true;
  /** a Plan row: set tight, as a list is */
  list?: boolean;
  align?: 'center' | 'right';
  /** her pick in the Export window: justified, and (`open`) with room after it even where a guide stands its paragraphs close */
  justify?: true;
  open?: true;
  /** block indents, one per level */
  block?: number;
  /** a leading tab, one per level: the first line only */
  tabs?: number;
  /** an entry of a list of sources: its later lines half an inch in (MLA, APA and Chicago), as her Page sets it */
  hang?: true;
  /** a Plan row's depth */
  depth?: number;
  /** a row of her Contents: how far under, the page its Section starts on where the file knows it, and whether it is the list's last */
  toc?: { id: string; level: number; page?: number; last?: boolean };
  /** it begins a page (the World Pack's Boards) */
  fresh?: boolean;
  /** a name that never stands at a page's foot away from what it names: 'next' keeps it with the block after it, 'self' keeps its own lines together */
  lead?: 'next' | 'self';
  /** a break between scenes: its mark, centred, or ('space') one empty line's room, where `lines` holds the mark the PDF draws at a page's head or foot */
  scene?: 'mark' | 'space';
  /** Word keeps it on the page of what follows (the room of a break never falls at a page's head or foot there) */
  keepNext?: true;
  /** THE VERSE PAGE (store/verse.ts): the number that stands beside each of `lines` (null: none). Present only where she has line numbers on. */
  verse?: (number | null)[];
  /** a heading's size in the PDF, in points, where it is not the text's own */
  size?: number;
  /** TO READ ALOUD (reorg/docFormat.ts): not split across two sheets where one holds it */
  whole?: true;
  /** A SECTION'S NAME OR A HEADING OF HERS SET AS A HEAD (Fable, Dec 27): the room over it one and a half times its size and under it half, single-spaced, none at the head of a sheet, and none of its own
   *  straight under another head (a name keeps its own). A paper guide, a poem, a Title Page and an in-world document keep their own books' rules, and so does a submission (store/submission.ts) */
  headRoom?: true;
  /** the first block of this Section (the PDF reads its page) */
  section?: string;
  /** where the Word file marks her Sections, so it comes back as the same ones (store/importFile/docx.ts): 'Title', 'Name0'..'Name2' on a Section's name, 'Start0'..'Start2' on an unnamed Section's first block */
  mark?: string;
  /** the file's title, or her Headline going out as it: the size she picked in the window goes on last, over her words' (walk) */
  titleSet?: true;
  /** where no name is printed over the Section: the name, and on a Title Page the file's title, carried out of a reader's sight for the app's own file to give back */
  said?: string;
  saidTitle?: string;
  /** which setup group of the document it sits in (DocWithNotes.pages); absent: the first, and the only one when no Section differs from the one before */
  sec?: number;
  lines: Seg[][];
  /** a figure: one block of its own, its caption, column names, cells and note (Figures tip 7a) */
  figure?: LaidFigure;
  /** her drawing's marks that lie by this paragraph, and after a Section's last block those that follow her words (store/inkMarks.ts) */
  ink?: InkMark[];
  /** the first and the last paragraph of her Index's words, where Word's own index opens and closes (Word only) */
  fieldStart?: boolean;
  fieldEnd?: boolean;
  /** her Index's marks with no place (its See lines): in this paragraph, after its words or before the field it opens */
  loose?: 'after' | 'before';
  /** AS A SUBMISSION (store/submission.ts): where it stands on its page (the title in the middle, a chapter a third down, one blank line above), and a block set single */
  place?: 'title' | 'chapter' | 'gap';
  /** her name stands a third down the page it begins (picked in the Export window); Word's room above it, in twips, is worked out from her paper (store/proseDocx.ts) */
  third?: true;
  /** her plain Title Page's title: it stands 40% down its page, as her screen draws it (styles/15-boards-connected.css .wz-ts-mid). The number of her lines above it on the sheet */
  sheetMid?: number;
  /** her chapter opening, on the first paragraph after a name that begins a page: its letter three lines deep, or its first words in small capitals */
  opening?: 'drop' | 'small';
  /** ... asked for here, until the name above it is known to begin a page */
  openable?: 'drop' | 'small';
  before?: number;
  single?: true;
  /** the widest its lines may run, in points (the PDF), and Word's own spacing and right tab, as the manuscript's writer set them */
  room?: number;
  spacing?: string;
  tabStop?: number;
  /** the PDF's own room above it and line pitch, in points, where they are not the page's */
  drop?: number;
  step?: number;
  /** her changes shown (Word only, store/trackedDoc.ts): the paragraph's own mark, or the whole figure, was added or taken out */
  change?: 'ins' | 'del';
}
export interface LaidFigure { above: Seg[][]; head: Seg[][]; rows: Seg[][][]; below: Seg[][]; right: boolean[]; /** its image: a picture, or a chart as drawn */ art?: LaidArt; /** a person with their portrait: the lines that stand beside the picture (`art`; none: its place, empty) */ beside?: Seg[][]; /** her Map turned: it stands alone on its page, this big in inches */ sheet?: { w: number; h: number } }
export interface LaidArt { jpeg: Uint8Array; pw: number; ph: number; part: number; alt: string; /** her Family Tree stands in the middle of her words' width, as on her Page */ center?: true }

interface Face { font?: string; points?: number; dress?: true }
const seg = (text: string, face: Face, more: Omit<Seg, 'text' | 'font' | 'points' | 'dress'> = {}): Seg => ({ text, ...(face.font ? { font: face.font } : {}), ...(face.font && face.dress ? { dress: true as const } : {}), ...(face.points != null ? { points: face.points } : {}), ...more });
const commentEnd = (tag: string): CommentEnd => ({ k: tag.charCodeAt(1) - CM_FIRST, end: tag[0] === CM_CLOSE });

/** A note's private marker, where a line of words holds one. */
const NOTE_HELD = /(\u0001[\w-]+\u0002)/;

/** One line's words (its structure already taken off): the marks the reader accepts become the stretch's look, every marker and escape backslash is gone. A note's private marker becomes its raised number. */
export function inline(rest: string, face: Face, labels: ReadonlyMap<string, Cite>): Seg[] {
  const marks = readMarks(rest);
  const opens = new Map<number, MarkRun>(), closes = new Map<number, MarkRun>();
  for (const r of marks) { opens.set(r.open, r); closes.set(r.close, r); }
  const escapes = new Set(readEscapes(rest));
  const on: MarkRun[] = [];
  const out: Seg[] = [];
  let text = '';
  const look = (raised = false): Seg => {
    const s: Seg = seg('', face);
    for (const r of on) {
      if (r.kind === 'font') { if (r.face) { s.font = faceForSlug(r.face).name; delete s.dress; } if (r.points != null) s.points = r.points; }
      else s[r.kind] = true;
    }
    if (raised) { s.sup = true; delete s.sub; }
    return s;
  };
  const flush = () => { if (text) out.push({ ...look(), text }); text = ''; };
  for (let i = 0; i < rest.length;) {
    const c = closes.get(i);
    if (c) { flush(); const at = on.indexOf(c); if (at >= 0) on.splice(at, 1); i += closeMark(c).length; continue; }
    const o = opens.get(i);
    if (o) { flush(); on.push(o); i += o.mark.length; continue; }
    if (rest[i] === CM_OPEN || rest[i] === CM_CLOSE) { flush(); out.push({ ...look(), text: '', cm: commentEnd(rest.slice(i, i + 2)) }); i += 2; continue; }
    if (rest[i] === '\u0001') {
      const end = rest.indexOf('\u0002', i);
      if (end > i) {
        flush();
        const cite = labels.get(rest.slice(i + 1, end));
        // a real note is referenced once, where she first cites it; a second citation of it, and every citation where notes are laid as paragraphs, is its number raised
        if (cite?.ref && !cite.used) { cite.used = true; out.push({ text: '', note: cite.ref }); }
        else if (cite) out.push({ ...look(true), text: cite.k });
        i = end + 1;
        continue;
      }
    }
    if (!escapes.has(i)) text += rest[i];
    i += 1;
  }
  flush();
  return out;
}

// a figure's words as the file takes them: the caption's own bold and italic (letter for letter, but a note it cites is cited), and in each cell her marks and her notes, read as her other words are
function laidFigure(f: OutFigure, face: Face, labels: ReadonlyMap<string, Cite>): LaidFigure {
  const said = (lines: OutFigure['above']) => lines.map((l) => l.flatMap((s) => {
    const look = { ...(s.b ? { bold: true } : {}), ...(s.i ? { italic: true } : {}) };
    return s.t.split(NOTE_HELD).filter(Boolean).map((bit) => (NOTE_HELD.test(bit) ? inline(bit, face, labels)[0] ?? seg('', face, look) : seg(bit, face, look)));
  }));
  const cells = (r: readonly string[]) => r.map((c) => inline(c, face, labels));
  const art: LaidArt | undefined = f.art ? { jpeg: f.art.jpeg, pw: f.art.w, ph: f.art.h, part: f.part, alt: f.alt, ...(f.kind === 'tree' ? { center: true } : {}) } : undefined;
  if (f.kind === 'portrait') return { above: [], head: [], rows: [], below: [], right: [], ...(art ? { art } : {}), beside: (f.said ?? '').split('\n').map((l) => inline(l, face, labels)) };
  if (f.kind === 'map') return { above: [], head: [], rows: [], below: art ? [] : [[seg(f.words.missing, face, { italic: true })]], right: [], ...(art ? { art } : {}), ...(f.sheet ? { sheet: f.sheet } : {}) };
  // a picture that could not be had is its caption and one line that says so; a chart that could not be drawn keeps its numbers as a table
  const gone: Seg[][] = (f.kind === 'picture' || f.kind === 'tree') && !art ? [[seg(f.words.missing, face, { italic: true })]] : [];
  return { above: said(f.above), head: art ? [] : cells(f.head), rows: art ? [] : f.rows.map(cells), below: [...gone, ...said(f.below)], right: f.right, ...(art ? { art } : {}) };
}

// the page's text block by block, as the web export reads it (reorg/publishingHtml.ts): a blank line ends a paragraph, lines of one look are one paragraph
function prose(text: string, face: Face, labels: ReadonlyMap<string, Cite>, figures: readonly OutFigure[] = [], how: { poem?: boolean; numbers?: readonly (number | null)[]; /** her Title Page: her lines are places on a sheet */ sheet?: boolean; /** her breaks as she picked them (absent: as she typed them) */ breaks?: SceneAs } = {}): Block[] {
  const blocks: Array<{ key: string; block: Block; rests: string[]; nums: (number | null)[]; apart: boolean }> = [];
  let gap = true, white = 0;   // (white: the blank lines in a row before this one)
  const all = text.split('\n');
  const nums = how.numbers ?? null;   // THE VERSE PAGE: the number beside each of these lines
  const counted = text.includes('#') ? listNumbers(all) : [];   // N-2: the page's own count, once
  let run = 0;   // the run of numbered lines a line is in (a line that is not numbered ends it)
  for (let at = 0; at < all.length; at++) {
    const line = all[at];
    const held = /^\u0003(\d+)\u0004$/.exec(line.trim()), figure = held ? figures[Number(held[1])] : undefined;
    if (figure) { blocks.push({ key: 'figure', block: { lines: [], figure: laidFigure(figure, face, labels) }, rests: [], nums: [], apart: true }); gap = true; continue; }
    // A BREAK between her scenes (not on a Title Page, not in a poem, which keeps its own shape): a paragraph of its own, centred, its characters as typed or as she picked, never read as a list or an emphasis
    if (!how.sheet && !how.poem && isBreakLine(line)) {
      const mark = how.breaks === 'hash' ? '#' : how.breaks ? '* * *' : breakMark(line);
      // (marked for the app's own Word file to come back with its break: store/importFile)
      blocks.push({ key: 'scene', block: { align: 'center', scene: how.breaks === 'space' ? 'space' : 'mark', mark: 'Scene', lines: [[seg(mark, face)]] }, rests: [], nums: [null], apart: true });
      gap = true; continue;
    }
    const lead = readLead(line, { lists: true });
    const rest = line.slice(lead.length).replace(/\r$/, '');
    // (on a Title Page a blank line is one of her lines: without it the title would not stand where she put it)
    if (!how.sheet && !rest.trim() && lead.tokens.every((t) => t.kind === 'tab')) { gap = true; white += 1; continue; }
    if (how.poem && white > 1 && blocks.length && !blocks[blocks.length - 1]!.block.figure) blocks[blocks.length - 1]!.block.more = white - 1;
    white = 0;
    const mine = counted[at] ?? null;
    if (mine && !(at > 0 && counted[at - 1])) run += 1;
    let tabs = 0, indent = 0, level = 0, bullet: 0 | 1 | 2 | 3 | 4 | 5 | 6 = 0, quote = false, align: 'center' | 'right' | undefined;
    for (const t of lead.tokens) {
      if (t.kind === 'tab') tabs += t.text.length;
      else if (t.kind === 'block') indent += 1;
      else if (t.kind === 'align-center') align = 'center';
      else if (t.kind === 'align-right') align = 'right';
      else if (t.kind === 'quote') quote = true;
      else if (t.kind === 'heading') level = Math.max(1, Math.min(6, t.text.trim().length));
      else if (t.kind === 'number') continue;
      else bullet = t.kind === 'bullet-circle' ? 2 : t.kind === 'bullet-square' ? 3 : t.kind === 'bullet-dash' ? 4 : t.kind === 'bullet-arrow' ? 5 : t.kind === 'bullet-tick' ? 6 : 1;
    }
    if (mine) tabs = 0;   // a numbered line's tabs are its LEVEL, drawn by the number's own indent
    const block: Block = { ...(level ? { heading: level } : {}), ...(quote ? { quote } : {}), ...(bullet && !level && !mine ? { bullet } : {}), ...(mine && !level ? { num: { label: mine.label, level: mine.level, kind: mine.kind, n: mine.n, run } } : {}), ...(align ? { align } : {}), ...(indent ? { block: indent } : {}), ...(tabs ? { tabs } : {}), lines: [] };
    // a poem's own line, set to the left: its steps are its own, so a stepped stanza is one stanza
    const line_ = !!how.poem && !level && !quote && !bullet && !mine && !align && !indent;
    if (line_) { delete block.tabs; block.steps = []; }
    const key = JSON.stringify(block);
    const prev = blocks[blocks.length - 1];
    const alone = (b: Block) => !b.heading && !b.bullet && !b.num;
    if (line_) (!gap && prev && prev.key === key ? prev.block : block).steps!.push(Math.min(tabs, 9));   // (nine at the most, as her Page draws them)
    if (!gap && prev && prev.key === key && alone(block)) { prev.rests.push(rest); prev.nums.push(nums?.[at] ?? null); }
    else blocks.push({ key, block, rests: [rest], nums: [nums?.[at] ?? null], apart: gap });
    gap = false;
  }
  return blocks.map((b, i) => {
    if (b.block.scene) return b.block;
    const out: Block = { ...b.block, lines: b.rests.map((r) => inline(r, b.block.heading ? { ...face, points: undefined } : face, labels)) };
    if (nums && !b.block.figure) out.verse = b.nums;
    if (how.sheet && !b.block.figure) out.close = true;
    // A STANZA IS NOT BROKEN ACROSS TWO PAGES unless it is longer than one: its blocks keep their lines together, and each keeps with the next of the same stanza
    if (how.poem && !b.block.figure && !b.block.heading) {
      const next = blocks[i + 1], prev = blocks[i - 1], with_ = !!next && !next.apart && !next.block.figure;
      out.lead = with_ ? 'next' : 'self';
      // (a line she set to the middle is still a line of its stanza: no room between them. NOMAD, Dec 26, a poet's evening: each stood a blank line from the next, so one stanza went out as five)
      if (with_ && !next.block.heading) out.close = true;
      if (!b.apart && prev && !prev.block.figure && !prev.block.heading) out.mark = 'Line';
    }
    return out;
  });
}

// A BOOK'S PAGES (Fable, Dec 26): copyright small; dedication centred a third of the way down, in italics; epigraph a third down, set in from both sides, its last line to the right; About the Author plain
const THIRD = { third: true as const };   // a third of the way down her page, whatever its paper (store/prosePdf.ts and store/proseDocx.ts take it from the page's height)
function bookPage(words: Block[], kind: BookPage): Block[] {
  const all = words.map((b): Block => { const out = { ...b }; delete out.indent; return out; });
  const lines = (b: Block, look: Partial<Seg>): Seg[][] => b.lines.map((l) => l.map((s) => ({ ...s, ...look })));
  if (!all.length || kind === 'about') return kind === 'about' ? words : all;
  if (kind === 'copyright') return all.map((b) => ({ ...b, single: true as const, lines: lines(b, { points: 9 }) }));
  if (kind === 'dedication') return all.map((b, i) => ({ ...b, align: 'center' as const, lines: lines(b, { italic: true }), ...(i ? {} : THIRD) }));
  const set = all.map((b): Block => ({ ...b, quote: true }));
  const last = set[set.length - 1];
  if (last.lines.length > 1) set.splice(set.length - 1, 1, { ...last, lines: last.lines.slice(0, -1) }, { ...last, lines: last.lines.slice(-1), align: 'right' });
  else if (set.length > 1) set[set.length - 1] = { ...last, align: 'right' };
  Object.assign(set[0], THIRD);
  return set;
}

// text that is not prose: its characters exactly as they are, a blank line between paragraphs
function literal(text: string, face: Face): Block[] {
  const t = text.replace(/\r/g, '').replace(/\s+$/, '');
  const words = (p: string): Seg[] => (CM_SPLIT.test(p) ? p.split(CM_SPLIT).filter(Boolean).map((x) => (CM_SPLIT.test(x) ? seg('', face, { cm: commentEnd(x) }) : seg(x, face))) : [seg(p, face)]);
  return t ? t.split(/\n{2,}/).map((p) => ({ lines: [words(p)] })) : [];
}

// footnotes 1, 2, 3 in the order they are cited across the chosen Sections, endnotes i, ii, iii (reorg/publishingText.ts layNotes' own rule)
const roman = (n: number): string => { const T: Array<[number, string]> = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let r = ''; let k = n; for (const [v, s] of T) while (k >= v) { r += s; k -= v; } return r; };
/** How a real note's reference prints: footnotes 1, 2, 3, endnotes i, ii, iii. */
export const noteMark = (n: NonNullable<Seg['note']>): string => (n.kind === 'endnote' && !n.arabic ? roman(n.id) : String(n.id));
/** A note as its citations read it: its number as printed, and (where notes are real) the reference its first citation becomes. */
interface Cite { k: string; ref?: { kind: NoteKind; id: number }; used?: boolean }
function numbered(p: DocxPart, counters: { fn: number; en: number }, real: boolean, arabic = false): { labels: Map<string, Cite>; foot: Array<{ k: string; note: PubNote }>; end: Array<{ k: string; note: PubNote }>; loose: PubNote[] } {
  const notes = p.notes ?? [];
  const nums = new Map<string, { n: number; k: string; note: PubNote }>();
  const loose: PubNote[] = [];
  const give = (note: PubNote) => {
    if (nums.has(note.label)) return;
    const n = note.endnote ? ++counters.en : ++counters.fn;
    nums.set(note.label, { n, k: note.endnote && !arabic ? roman(n) : String(n), note });
  };
  for (const m of p.md.matchAll(/\u0001([\w-]+)\u0002/g)) { const note = notes.find((x) => x.label === m[1]); if (note) give(note); }
  // a real note needs a citation to hang from, and Word numbers it by where that stands: a note cited nowhere takes no number and goes out as a paragraph
  for (const note of notes) { if (!real) give(note); else if (!nums.has(note.label)) loose.push(note); }
  const all = [...nums.values()].sort((a, b) => a.n - b.n);
  const cite = (x: { n: number; k: string; note: PubNote }): Cite => (real ? { k: x.k, ref: { kind: x.note.endnote ? 'endnote' : 'footnote', id: x.n, ...(arabic && x.note.endnote ? { arabic: true as const } : {}) } } : { k: x.k });
  return { labels: new Map([...nums.entries()].map(([l, x]) => [l, cite(x)])), foot: all.filter((x) => !x.note.endnote), end: all.filter((x) => x.note.endnote), loose };
}

const noteBlock = (k: string, note: PubNote, face: Face): Block => ({ lines: [[seg(k, face, { sup: true }), seg(' ', face), ...inline(note.md, face, new Map())]] });

/** The document with its notes kept apart, as Word keeps them: `footnotes[i]` and `endnotes[i]` are the words of note i + 1, and the citing stretch in `blocks` carries that number. */
export interface DocWithNotes { /** the paper guide it is set by (MLA, APA, Chicago) */ paper?: PaperGuide; /** under a guide, the head of her endnotes' page */ notesHead?: Block; /** her endnotes are printed 1, 2 */ arabic?: true; /** the face and the size she picked for the whole document */ face?: string; size?: number; /** none picked, and her words all stand in one size that is not Word's 12 (a new Page is born at 11): the Word file's own size, and the PDF's plain face's */ normal?: number; blocks: Block[]; footnotes: Seg[][]; endnotes: Seg[][]; /** the page setups of the document, in order: a new one wherever a Section differs from the one before; the title and the Plan are the first's, the notes and the attachments the last's */ pages: PageSetup[]; /** the first block after her Sections (what she attached starts there) */ tail: number; /** the last Section stands on pages of its own, so what follows it begins another */ ended?: true }

/** The document for the Sections chosen (`ids` null: every one), in the Page's own order, its notes laid as paragraphs (the PDF). Nothing chosen: null. The arguments are Publish's own. */
export function proseDoc(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): Block[] | null {
  return walk(title, parts, ids, plan, attach, false)?.blocks ?? null;
}

/** Where the page of her endnotes goes among the blocks, and its head (a paper guide): before her list of sources, else after her last words. */
export function notesAt(doc: DocWithNotes): { at: number; head: Block } | null {
  if (!doc.notesHead || !doc.endnotes.length) return null;
  const list = doc.blocks.findIndex((b) => b.notesBefore), at = list < 0 ? doc.tail : list, sec = doc.blocks[at - 1]?.sec;
  return { at, head: { ...doc.notesHead, ...(sec !== undefined ? { sec } : {}) } };
}

/** The same document with her footnotes and endnotes as real notes (Word and the PDF): `pages[b.sec ?? 0]` is the setup of block `b`. */
export function proseDocWithNotes(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null, starts?: ReadonlyMap<string, number>): DocWithNotes | null {
  return walk(title, parts, ids, plan, attach, true, starts);
}

// THE NEWSPAPER AS A FILE (store/storyDocs.ts): its head is what she centred (or the dress centred for her); a double rule under the masthead, a single one under the date line, the words after the head in columns
function dressNewspaper(words: Block[]): void {
  const centred = words.map((b, i) => (b.align === 'center' ? i : -1)).filter((i) => i >= 0);
  if (!centred.length) return;
  words[centred[0]!]!.rule = 'double';
  const date = centred.find((i) => i > centred[0]! && !words[i]!.heading);
  if (date !== undefined) words[date]!.rule = 'single';
  let last = centred[0]!;
  while (words[last + 1]?.align === 'center') last += 1;
  for (const b of words.slice(last + 1)) b.cols = 2;
}

// MLA, APA AND CHICAGO, TO THE LETTER (Nick, Nov 20; Fable, Dec 25, 8:03 pm): no room between paragraphs and each begun half an inch in; the title centred, bold in APA alone, under MLA's heading block; APA's title
// again over the first page of text; APA's abstract and headings centred; a list of sources' name centred; MLA's surname before the page number; no number on Chicago's Title Page. Nothing is saved: her name is
// read from her heading block, or what she typed in Header
/** A line's words, past its marks for where it stands. */
const past = (line: string): string => line.slice(readLead(line, { lists: true }).length);
const isCentred = (line: string): boolean => readLead(line, { lists: true }).tokens.some((t) => t.kind === 'align-center') && !!past(line).trim();
type Headed = { md: string; src?: string; name: string; bare?: boolean; titlePage?: boolean; blockHead?: boolean };   // (a file's part, or a Section as her screen lays it)
const written = (p: Headed): string[] => (p.src ?? p.md).split('\n').filter((l) => past(l).trim());
/** A line as she reads it, its spaces single. */
const saidLine = (line: string): string => inline(past(line), {}, new Map()).map((s) => s.text).join('').replace(/\s+/g, ' ').trim();
/** She set page 1 herself: a centred line near its head (the file's title is then not printed over it). */
const setsPageOne = (p: Headed): boolean => !p.titlePage && written(p).slice(0, 6).some(isCentred);
const AFTER_NAME = /[\s,]+(jr|sr|ii|iii|iv|phd)$/i;
/** The last name on a line: past what may follow it (Jr., III), the last run of letters. */
const surnameOf = (line: string): string => {
  const tidy = (x: string): string => x.replace(/[\s,;.:]+$/, '');
  let name = tidy(saidLine(line));
  while (AFTER_NAME.test(name)) name = tidy(name.replace(AFTER_NAME, ''));
  return /\S*$/.exec(name)![0].replace(/[,;.:]+$/, '');
};
/** MLA's name before the page number: her Header where she typed one, else the last word of her heading block's first line (the files and her Page in Revise read it here). */
export function mlaName(parts: readonly Headed[], headers: readonly PageSetup['headers'][]): string {
  const typed = headers.find((h) => h.on && h.text)?.text;
  if (typed) return typed;
  const first = parts.find((p) => p.md.trim() || (!p.bare && p.name.trim()));
  const blockOf = parts.find((p) => p.blockHead) ?? (first && setsPageOne(first) && !isCentred(written(first)[0] ?? '') ? first : undefined);
  return surnameOf((blockOf?.src ?? blockOf?.md ?? '').replace(/^(?:[ \t]*\r?\n)+/, '').split('\n')[0] ?? '');
}
/** MLA's heading block is her first four lines, or what stands before her first empty one: her title goes under it, the rest of her words after. */
const splitHead = (text: string): [string, string] => {
  const all = text.replace(/^(?:[ \t]*\r?\n)+/, '').split('\n');
  let at = 0;
  while (at < all.length && at < 4 && all[at]!.trim()) at += 1;
  return [all.slice(0, at).join('\n'), all.slice(at).join('\n').replace(/^(?:[ \t]*\r?\n)+/, '')];
};
/** (the layout's last, empty, centred line is no line of a paper) */
const noEmptyEnd = (text: string): string => { const all = text.split('\n'); while (all.length && !past(all[all.length - 1]!).trim()) all.pop(); return all.join('\n'); };
/** Each of her lines a paragraph of its own: a first line half an inch in, and an entry of a list of sources hung by itself. `Line` brings them back as one run of lines (store/importFile). */
const byLine = (w: Block, indent: boolean): Block[] => (w.heading || w.figure || w.quote || w.bullet || w.num || w.list || w.toc || w.align || w.block ? [w] : w.lines.map((line, i) => {
  const { tabs, ...rest } = w;
  return { ...rest, lines: [line], ...(tabs && !i ? { tabs } : indent ? { indent: true as const } : {}), ...(i ? { mark: 'Line' } : {}), ...(i < w.lines.length - 1 ? { close: true as const } : {}) };
}));

// HER PICKS FOR A PARAGRAPH (the Export window, reorg/docFormat.ts). A paragraph's lines each a paragraph of its own, still close, where she picks how one begins or justifies them (Word would stretch a line
// broken inside a justified paragraph); a heading, a figure, a Contents row and a centred or right line keep their own
const apart = (w: Block): Block[] => w.lines.map((line, i) => {
  const { tabs, ...rest } = w;
  return { ...rest, lines: [line], ...(tabs && !i ? { tabs } : {}), ...(i ? { mark: 'Line' } : {}), ...(i < w.lines.length - 1 ? { close: true as const } : {}) };
});
function paragraph(w: Block, first: boolean | undefined, justify: boolean): Block[] {
  if (w.heading || w.figure || w.toc || w.align || (first === undefined && !justify)) return [w];
  const flows = !(w.quote || w.bullet || w.num || w.list || w.block);   // a quotation, a list and an indented block keep their own first line
  if (!justify && !flows) return [w];
  return (w.lines.length > 1 ? apart(w) : [w]).map((x) => {
    const out: Block = { ...x };
    if (first !== undefined && flows) {
      if (first) { out.indent = true; out.close = true; }
      else { delete out.indent; delete out.close; out.open = true; }
    }
    if (justify) out.justify = true;
    return out;
  });
}

/** Where she picked Indented, the first paragraph after a name, a heading of hers or a break stands flush (a list, a quotation or a centred line keeps its own). */
function flushFirst(words: Block[], named: boolean): void {
  let due = named;
  for (const w of words) {
    if (due && !(w.heading || w.figure || w.toc || w.align || w.quote || w.bullet || w.num || w.list || w.block)) delete w.indent;   // (a tab she typed herself stays: it is hers)
    due = !!(w.heading || w.scene);
  }
}

/** The heading styles of the Word file, in points (store/proseDocx.ts LEVELS). */
export const HEADING_POINTS = [16, 14, 13, 12, 12, 12];
/** HER FACE AND SIZE, PICKED, GO TO EVERY STRETCH: the title, the Plan, the names, the words, the tables, the notes (at the notes' own size) and what she attached; a font or a size she set on a stretch of
 *  words goes with the rest, and a heading is no smaller than its words */
function restyle(blocks: readonly Block[], notes: readonly Seg[][], face: string | undefined, size: number | undefined, paper: boolean): void {
  const turn = (segs: Seg[], points: number | undefined) => {
    for (const s of segs) {
      if (s.note || s.cm) continue;
      if (face) { s.font = face; delete s.dress; }
      if (size) { if (points === undefined) delete s.points; else s.points = points; }
    }
  };
  for (const b of blocks) {
    if (size && b.size !== undefined && b.size < size) b.size = size;   // (a heading's own size in the PDF is never smaller than her words)
    const points = !size ? undefined : b.heading ? (paper ? size : Math.max(HEADING_POINTS[b.heading - 1]!, size)) : size;
    const f = b.figure;
    for (const l of [...b.lines, ...(f ? [...f.above, ...f.head, ...f.rows.flat(), ...f.below, ...(f.beside ?? [])] : [])]) turn(l, points);
  }
  for (const l of notes) turn(l, undefined);
}

/** A list of sources she typed: an entry to a paragraph, her italics and bold read (a book's title), and nothing taken for a list or a heading (an entry may begin with a year) */
const listed = (text: string, face: Face, labels: ReadonlyMap<string, Cite>): Block[] => text.replace(/\r/g, '').split(/\n{2,}/).filter((p) => p.trim()).map((p) => ({ lines: p.replace(/\s+$/, '').split('\n').map((l) => inline(l, face, labels)) }));

/** A block that prints no word and no picture: an empty line of hers. */
const unprinted = (b: Block): boolean => !b.figure && !b.scene && !b.toc && b.lines.every((l) => l.every((s) => !s.note && !s.text.trim()));

/** A line of hers that is all in one pair of parentheses (a full stop after it too): her stage words. */
export function stageLine(text: string): boolean {
  const t = text.trim().replace(/[.!?,:;]+$/, '');
  if (!t.startsWith('(') || !t.endsWith(')')) return false;
  let deep = 0;
  for (let i = 0; i < t.length; i += 1) { if (t[i] === '(') deep += 1; else if (t[i] === ')') { deep -= 1; if (!deep) return i === t.length - 1; } }
  return false;
}
function walk(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null, attach: PubAttach | null, real: boolean, starts?: ReadonlyMap<string, number>): DocWithNotes | null {
  const chosen = chosenParts(parts, ids) as DocxPart[];
  if (chosen.length === 0) return null;
  const body: Block[] = [];
  const base = title === null ? 1 : 2;
  const head = (name: string, level: number, font?: string, size?: number, dress?: true): Block => ({ heading: Math.min(6, level), lines: [[seg(name, { font, dress })]], ...(size ? { size } : {}) });
  // HER WHOLE-DOCUMENT PICKS (every Section is dressed alike; what has no Section of its own takes them from the first that carries them)
  const dressed = chosen.find((p) => p.picked), shaped = chosen.find((p) => p.firstLine !== undefined || p.justify), breaks = chosen.find((p) => p.breaks)?.breaks;
  const heads = chosen.find((p) => p.nameSize || p.nameCaps || p.nameThird);
  const hers = { face: dressed?.picked?.face ? dressed.face : undefined, size: dressed?.picked?.size ? dressed.size : undefined };
  const big = chosen.reduce((m, p) => Math.max(m, p.headSize ?? 0), 0);
  const paper = paperGuide(chosen);
  // HER PAGE'S SIZE IS THE FILE'S (Fable, Dec 26): with it, her blank lines, line breaks and paragraph marks stand as tall as her words, so both files break where her Page's count does
  const sizes = chosen.filter((p) => p.md.trim() && !p.plain && !p.toc && !p.story).map((p) => p.size ?? 12);
  const normal = !paper && !hers.size && sizes.length && sizes[0] !== 12 && sizes.every((n) => n === sizes[0]) ? sizes[0] : undefined;
  const first = chosen.find((p) => p.md.trim() || (!p.bare && p.name.trim()));
  const own = !!paper && !!first && setsPageOne(first);
  const covered = title !== null && (coveredTitle(chosen) || own);   // no name is printed over a Title Page, the file's among them
  // HER TITLE ROW (Fable, Dec 27, 4:05): at the left, centred or none, its size, and "by <her author>" under it, at its side
  const set = chosen.find((p) => p.titleAt || p.titleSize || p.byline), noTitle = set?.titleAt === 'none';
  const centred = set?.titleAt === 'center' || (!set?.titleAt && chosen.some((p) => p.nameAt === 'center'));   // (over centred names the title is centred too)
  const under = paper && title !== null && !covered && !noTitle && first?.blockHead ? first : null;   // MLA: her title, when there is one, goes under the heading block
  const titled = (): Block => (paper ? { ...(set?.titleAt === 'left' ? {} : { align: 'center' as const }), lead: 'next', mark: 'Title', titleSet: true, lines: [[seg(title!, {}, paper === 'apa' ? { bold: true } : {})]] } : { ...head(title!, 1, undefined, big ? big + 3 : undefined), ...(centred ? { align: 'center' as const } : {}), mark: 'Title', titleSet: true });
  // (the by-line is marked as a paper's title said once more is: her Word file comes back without it, for it is no word of her Page)
  const byBlock = (align: Block['align']): Block => ({ ...(align ? { align } : {}), mark: 'Again', lines: [[seg(`by ${set!.byline!}`, { font: first?.face, points: first?.size })]] });
  if (title !== null && !covered && !under && !noTitle) { body.push(titled()); if (set?.byline) body.push(byBlock(centred ? 'center' : undefined)); }
  if (plan && plan.rows.length > 0) {
    body.push({ ...head(plan.label, base), ...(paper ? {} : { headRoom: true as const }) });
    for (const r of plan.rows) body.push({ list: true, ...(r.depth ? { depth: r.depth } : {}), lines: [[seg(`${r.number} ${r.title}`, {})]] });
  }
  const counters = { fn: 0, en: 0 };
  // the guides number notes 1, 2, 3; endnotes keep i, ii only where she has footnotes too, so the two cannot be taken for each other
  const arabic = !!paper && !chosen.some((p) => (p.notes ?? []).some((n) => !n.endnote));
  let listed_ = false;
  const pages: PageSetup[] = [];
  // MLA's name before the number: her Header where she typed one, else the last word of her heading block's first line. No number on Chicago's Title Page
  const surname = paper === 'mla' ? mlaName(chosen, chosen.map((p) => pageSetupOf(p.page).headers)) : '';
  const setupOf = (p: DocxPart): PageSetup => {
    const s = pageSetupOf(p.page);
    if (paper === 'chicago' && p.titlePage) return { ...s, pageNumbers: { on: false, placement: 'bottom-center' } };
    return surname && s.pageNumbers.on && s.pageNumbers.placement === 'top-right' ? { ...s, headers: { on: false, text: '' }, lead: surname } : s;
  };
  // a book's own pages carry no running head and no number (they are counted all the same); the copyright stands at the foot. Her Title Page is one of them in a book (one with such pages, or on a
  // book's paper); under a guide it is the guide's to say
  const booked = chosen.some((p) => !!p.matter);
  const bare_ = (s: PageSetup, p: DocxPart): PageSetup => (p.matter || (p.titlePage && !paper && (booked || isBook(s.stock))) ? { ...s, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, ...(p.matter === 'copyright' ? { foot: true as const } : {}) } : s);
  const open = (p: DocxPart): number => { const s = bare_(setupOf(p), p); if (!pages.length || !sameSetup(pages[pages.length - 1], s)) pages.push(s); return pages.length - 1; };
  const ends: Block[] = [];
  const footnotes: Seg[][] = [], endnotes: Seg[][] = [];
  // EVERY POEM OF A COLLECTION BEGINS A PAGE (Fable, Dec 25), as the count at the Page's foot has it (components/usePageBreaks.ts framesOf); the first Section stays under the title. A Section with a setup of its own begins one already
  let before = -1, ended = false, again = paper === 'apa' && title !== null && !noTitle && coveredTitle(chosen) && chosen.some((p) => !!p.titlePage);
  let ran: DocxPart['apart'];   // (the words last printed were a Section that stands apart, and what of hers stands at their foot)
  for (const p of chosen) {
    const face: Face = { font: p.face, points: p.size, ...(p.dress ? { dress: true as const } : {}) };
    const fontOnly: Face = { font: p.face, ...(p.dress ? { dress: true as const } : {}) };
    const n = numbered(p, counters, real, arabic);
    const running = !(p.titlePage || p.blockHead || p.hang || p.annot || p.plain || p.poem || p.toc);   // her running words
    let under_: Block[] = [];   // MLA's: her words under the title, after her heading block
    // her Contents: a row a Section, the face of the page it stands on, its page set where the file knows it
    let words: Block[] = p.toc
      ? p.toc.map((r, k) => ({ lines: [[seg(r.name, face)]], toc: { id: r.id, level: r.level, ...(starts?.has(r.id) ? { page: starts.get(r.id) } : {}), ...(k === p.toc!.length - 1 ? { last: true } : {}) } }))
      : p.hang && p.plain ? listed(p.src ?? p.md, face, n.labels) : p.plain ? literal(p.txt, face) : prose(p.blockHead ? noEmptyEnd(p.src ?? p.md) : trimTail(p.src ?? p.md), face, n.labels, p.figures, { poem: !!p.poem, numbers: p.verse, sheet: !!p.titlePage || !!p.blockHead, breaks });
    // (a layout she chose for her Title Page places itself with its own blank lines, and is no plain sheet: nothing of it is moved)
    if (p.titlePage && p.sheet) { let above = 0; for (const w of words) { if (w.align === 'center' && w.lines.some((l) => l.some((s) => s.text.trim()))) { w.sheetMid = above; break; } above += w.lines.length; } }
    // MLA's title under her heading block: her first lines, the title, then the rest of her words (unless her block holds the title itself)
    if (p === under) {
      const [top, rest] = splitHead(noEmptyEnd(p.src ?? p.md));
      under_ = rest ? prose(rest, face, n.labels, p.figures, { breaks }).flatMap((w) => byLine(w, p.firstLine ?? true)) : [];
      words = [...prose(top, face, n.labels, p.figures, { sheet: true }), titled(), ...(set?.byline ? [byBlock('center')] : []), ...under_];
    }
    if (p.hang) for (const w of words) if (!(w.heading || w.figure || w.quote || w.bullet || w.num || w.list)) w.hang = true;
    const dent = !!paper && running && !p.abstract;
    if (dent || p.hang || p.annot) words = words.flatMap((w) => byLine(w, dent));
    // AN ANNOTATED BIBLIOGRAPHY'S SOURCE (reorg/sectionAsks.ts): the citation hangs; her note stands set in under it, an inch from the margin under MLA, level with the hanging lines otherwise
    if (p.annot) { let cited = false; for (const w of words) if (!(w.heading || w.figure || w.quote || w.bullet || w.num || w.list || w.align) && w.lines.some((l) => l.some((s) => s.text.trim()))) { if (cited) w.block = (w.block ?? 0) + (paper === 'mla' ? 2 : 1); else { w.hang = true; cited = true; } } }
    if (p.firstLine !== undefined || p.justify) {
      // her picks: how a paragraph begins goes to her running words; justifying goes to her list of sources too
      const theirs = new Set(under_);
      words = words.flatMap((w) => (running || theirs.has(w) ? paragraph(w, p.firstLine, !!p.justify) : p.hang || p.annot ? paragraph(w, undefined, !!p.justify) : [w]));
      // a Section's last paragraph keeps its room before what comes next (marked, not unset: the PDF would open room above it)
      if (p.firstLine) { const end = words[words.length - 1]; if (end?.indent) end.ends = true; }
    }
    if (paper) for (const w of words) if (w.heading) w.lines = w.lines.map((l) => l.map((s) => ({ ...s, points: 12 })));
    if (p.aloud) for (const w of words) if (!(w.heading || w.figure)) w.whole = true;
    let foot: Block[];
    if (real) {
      // a note's words take Word's own note size, in the Section's face
      for (const x of n.foot) footnotes.push(inline(x.note.md, fontOnly, new Map()));
      for (const x of n.end) endnotes.push(inline(x.note.md, fontOnly, new Map()));
      foot = n.loose.map((note) => ({ lines: [inline(note.md, face, new Map())] }));
    } else {
      foot = n.foot.map((x) => noteBlock(x.k, x.note, face));
      ends.push(...n.end.map((x) => noteBlock(x.k, x.note, face)));
    }
    if (p.matter) words = bookPage(words, p.matter);
    // HER DRAWING (store/inkMarks.ts): each mark on the paragraph it lies by; a Section of a drawing alone takes an empty paragraph to hang it on
    if (p.ink?.length) { if (!words.length) words = [{ lines: [[]] }]; layInk(words, p.ink); }
    const name = p.bare || (own && p === first) ? '' : p.name.trim();
    // CHICAGO'S LIST OF SOURCES (Turabian): each entry one-spaced, a blank line between, two under its name
    if (paper === 'chicago' && p.hang) words.forEach((w, i) => { if (!w.hang) return; w.single = true; if (i || name) w.blank = true; });
    if (p.firstLine && !paper) flushFirst(words, !!name);   // (a paper's guide sets every paragraph in)
    // her break as room alone: no more than its line among close paragraphs, and in Word kept on one page with what is above and below it
    words.forEach((w, i) => { if (w.scene !== 'space') return; if (p.firstLine) w.close = true; w.keepNext = true; if (i) words[i - 1]!.keepNext = true; });
    // her chapter opening: the first thing printed after this Section's name, where that is a plain paragraph of hers (never a quote, a list, a set-apart or centred line, or a figure)
    if (p.opening) {
      const at = words.find((w) => !unprinted(w));
      const said = at && !(at.heading || at.quote || at.bullet || at.num || at.list || at.toc || at.scene || at.figure || at.hang || at.lead || at.rule || at.align || at.depth || at.block || at.single || at.tabStop || at.cols || at.spacing || at.place)
        ? at.lines[0]?.map((s) => (s.note ? '' : s.text)).join('').replace(/^\s+/, '') : undefined;
      if (at && said && (p.opening === 'small' || capOf(said))) at.openable = p.opening;
    }
    if (words.length === 0 && !name && foot.length === 0) continue;
    if (p.story === 'newspaper') dressNewspaper(words);
    const group = open(p);
    // APA: the title again, over the first page of her text (her Title Page's own words for it)
    if (again && !p.titlePage && !p.abstract && !p.hang) {
      again = false;
      const cover = chosen.find((q) => q.titlePage), said = (cover && saidLine(written(cover).find(isCentred) ?? '')) || title!;
      if (saidLine(written(p)[0] ?? '').toLowerCase() !== said.toLowerCase()) {
        body.push({ align: 'center', lead: 'next', mark: 'Again', sec: group, ...(before === group ? { fresh: true as const } : {}), lines: [[seg(said, {}, { bold: true })]] });
        ended = false; before = group;
      }
    }
    // SECTIONS THAT RUN INTO EACH OTHER (Fable, Dec 27, 4:21): no name to part them and no new page, so a break stands between: the mark she picked, or one empty line (at a page's head or foot its mark is
    // drawn, as a break of hers is). It is a paragraph of the file's own, and her Word file comes back without it (store/importFile)
    const printed = words.some((w) => !unprinted(w)) || foot.length > 0, turns = !!p.fresh || ((!!p.ownPage || ended) && before === group);
    if (p.apart && ran && printed && !name && !turns && !ran.foot && !p.apart.top) {
      const room = breaks !== 'hash' && breaks !== 'stars', last = body[body.length - 1];
      if (last) last.keepNext = true;
      body.push({ align: 'center', scene: room ? 'space' : 'mark', mark: 'Between', sec: group, keepNext: true, ...(p.firstLine ? { close: true as const } : {}), lines: [[seg(breaks === 'hash' ? '#' : '* * *', face)]] });
      if (p.firstLine && !paper) flushFirst(words, true);
    }
    if (printed || name) ran = printed ? p.apart : undefined;
    const from = body.length;
    if (p.lead) words.forEach((b, i) => {
      // a Card's name opens its block in bold; a person with a portrait is one figure already
      const opens = (x: Block) => (x.figure ? !!x.figure.beside : !!x.lines[0]?.length && x.lines[0].every((s) => s.bold));
      if (b.figure || b.heading || !opens(b)) return;
      const after = words[i + 1];
      b.lead = after && !after.heading && !opens(after) ? 'next' : 'self';
    });
    const deep = Math.max(0, Math.min(2, p.level));
    const keeps = !!(paper || p.poem || p.titlePage || p.story);   // its heads keep their own books' rules
    if (name) {
      const named = head(name, base + deep, p.face, paper ? undefined : p.headSize, p.dress);
      if (paper) {
        const light = !!p.hang && paper !== 'apa';
        named.lines = [[seg(name, { ...fontOnly, points: 12 }, light ? { light: true } : {})]];
        if (light) named.light = true;
        if (p.hang || (paper === 'apa' && (deep === 0 || p.abstract))) named.align = 'center';
      }
      if (p.nameAt) { if (p.nameAt === 'center') named.align = 'center'; else delete named.align; }
      body.push({ ...named, mark: `Name${deep}`, ...(keeps ? {} : { headRoom: true as const }) });
      if (p.lone && set?.byline) body.push(byBlock(named.align));   // (a lone Page's name is its title)
    }
    // HER HEADLINE GOES OUT AS THE TITLE: its first line at the title's size and side, the by-line under it
    const hl = p.headline ? words.findIndex((w) => w.heading === 1) : -1;
    if (hl >= 0) {
      const { align: _was, ...w } = words[hl]!;
      words[hl] = { ...w, ...(centred ? { align: 'center' as const } : set?.titleAt === 'left' || !_was ? {} : { align: _was }), titleSet: true };
      if (set?.byline) words.splice(hl + 1, 0, byBlock(words[hl]!.align));
    }
    if (p.wordIndex && words.length > 0) {
      // Word lays its two columns under a break of its own: a mark of hers in the field's own first paragraph leaves a blank line over the first letter (seen in Word), so it goes in the paragraph above
      const above = body[body.length - 1];
      if (above && !above.figure) above.loose = 'after'; else words[0].loose = 'before';
      words[0].fieldStart = true; words[words.length - 1].fieldEnd = true;
    }
    // a Heading 1 of her own, inside the words, is marked too: a reader would take an unmarked one for a new chapter added in Word
    body.push(...words.map((w) => (w.heading ? { ...w, ...(w.heading === 1 ? { mark: 'Keep' } : {}), ...(keeps ? {} : { headRoom: true as const }) } : w)), ...foot);
    if (!name && body.length > from) body[from] = { ...body[from]!, mark: `${p.titlePage ? 'Cover' : 'Start'}${deep}`, ...(p.name.trim() ? { said: p.name.trim() } : {}), ...(covered && p === first ? { saidTitle: title! } : {}) };
    for (let i = from; i < body.length; i += 1) body[i].sec = group;
    if (body.length > from) body[from] = { ...body[from]!, section: p.id, ...(p.fresh || ((p.ownPage || ended) && before === group) || (p.endsPage && before === -1 && !!plan?.rows.length) ? { fresh: true } : {}) };
    if (body.length > from) { before = group; ended = !!p.endsPage; }
    // MLA and Chicago set the notes before the list of sources; APA after it
    if (paper && paper !== 'apa' && p.hang && !listed_ && body.length > from) { body[from] = { ...body[from]!, notesBefore: true }; listed_ = true; }
  }
  const tail = body.length;
  body.push(...ends);
  if (attach && attach.items.length > 0) {
    const roomed = (w: Block): Block => (w.heading && !paper ? { ...w, headRoom: true } : w);
    body.push(roomed(head(attach.label, base)));
    for (const a of attach.items as DocxAsset[]) {
      body.push(roomed(head(a.title, base + 1)));
      const made = a.plain ? literal(a.txt, {}) : prose(trimTail(a.src ?? a.md), {}, new Map(), a.figures, { breaks }).flatMap((w) => paragraph(w, shaped?.firstLine, !!shaped?.justify));
      if (shaped?.firstLine && !paper) flushFirst(made, true);
      body.push(...made.map(roomed));
    }
  }
  if (ended && !real && body.length > tail) body[tail] = { ...body[tail]!, fresh: true };   // (the writers of real notes set this themselves: their endnotes are not in `body`)
  if (!pages.length) pages.push(setupOf(chosen[0]));
  if (paper) for (const b of body) if (!b.open) { b.close = true; delete b.ends; }
  if (hers.face || hers.size) restyle(body, [...footnotes, ...endnotes], hers.face, hers.size, !!paper);
  // TO READ ALOUD: what she put in parentheses on a line of its own is a word to herself, small and in italics
  const small = chosen.some((p) => p.aloud) ? Math.round((hers.size ?? 16) * 0.75) : 0;
  if (small) body.forEach((b) => { if (b.whole) b.lines = b.lines.map((l) => (stageLine(l.map((s) => (s.note || s.cm ? '' : s.text)).join('')) ? l.map((s) => (s.note || s.cm ? s : { ...s, italic: true, points: small })) : l)); });
  // HER SECTION NAMES AS SHE PICKED THEM: a size (never under her words'), capitals (her letters kept: they are drawn so, not rewritten), and a third down the page one begins (the first page's title with it)
  if (heads) body.forEach((b, i) => {
    const named = !!b.mark?.startsWith('Name');
    if (named && (heads.nameSize || heads.nameCaps)) {
      const points = heads.nameSize ? Math.max(heads.nameSize, hers.size ?? 0) : 0;
      if (points) b.size = points;
      for (const s of b.lines.flat()) if (!s.note && !s.cm) { if (points) s.points = points; if (heads.nameCaps) s.caps = true; }
    }
    if (heads.nameThird && ((named && b.fresh) || (i === 0 && (named || b.mark === 'Title')))) { b.third = true; delete b.headRoom; }   // (a name a third down has its own room)
  });
  // the title's size as she picked it, over whatever her words' size made of it
  for (const b of body) if (b.titleSet) { if (set?.titleSize) { b.size = set.titleSize; for (const s of b.lines.flat()) if (!s.note && !s.cm) s.points = set.titleSize; } delete b.titleSet; }
  // HER CHAPTER OPENINGS: where a name above begins a page (the file's first name among them, under its title or alone), or the title does and there is no name under it
  body.forEach((b, i) => {
    const as = b.openable;
    if (!as) return;
    delete b.openable;
    // up through the names that stand directly over it (in a Project, a Page's name and then its first Section's): a page begins with any one of them
    let k = i - 1, named = false, begins = false;
    for (; k >= 0 && (unprinted(body[k]!) || body[k]!.mark?.startsWith('Name') || body[k]!.mark === 'Again'); k -= 1) { named ||= !!body[k]!.mark?.startsWith('Name'); begins ||= !!body[k]!.fresh; }
    const top = k < 0 || (k === 0 && body[0]!.mark === 'Title');
    if (named ? begins || top : k === 0 && body[0]!.mark === 'Title') b.opening = as;
  });
  // the title and the Plan go with the first Section's setup, the notes and the attachments with the last's; one setup throughout carries no mark at all
  const last = pages.length - 1;
  body.forEach((b, i) => { if (pages.length === 1) delete b.sec; else if (b.sec === undefined) { b.sec = i >= tail ? last : 0; } });
  // THE NOTES' PAGE UNDER A GUIDE: "Notes" at its head, centred as the list's own name is; APA's is "Footnotes", bold (APA 7, 2.13)
  const bare = paper === 'apa' ? {} : { light: true as const };
  const notesHead: Block | null = paper && real && endnotes.length ? { heading: base, lines: [[seg(paper === 'apa' ? 'Footnotes' : 'Notes', { font: first?.face, points: 12 }, bare)]], ...bare, align: 'center', lead: 'next', fresh: true, close: true, mark: 'Notes' } : null;
  if (notesHead && (hers.face || hers.size)) restyle([notesHead], [], hers.face, hers.size, true);   // her picks head the notes too
  return { blocks: body, footnotes, endnotes, pages, tail, ...(ended ? { ended: true as const } : {}), ...(paper ? { paper } : {}), ...(notesHead ? { notesHead } : {}), ...(arabic && endnotes.length ? { arabic: true as const } : {}), ...(hers.face ? { face: hers.face } : {}), ...(hers.size ? { size: hers.size } : {}), ...(normal ? { normal } : {}) };
}
