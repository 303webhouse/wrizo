import { HEADING_POINTS, bookMargins, hersOf, isBook, noteMark, notesAt, proseDocWithNotes, smallFirst, splitCap, type Block, type DocWithNotes, type DocxPart, type PageSetup, type Seg } from './proseDoc';
import { CHAR_PT, measureText, missingGlyphs, sheetOf, writePdf, type PdfFont, type PdfImage, type PdfRule, type PdfRun } from './pdfWriter';
import type { PubAttach, PubPlan } from '../reorg/publishingText';
import type { PdfFace } from './pdfFaces';
import { placeInk } from './inkMarks';

// THE PROSE PDF (D7). Its plain face is Times New Roman, as the Word file's is (Fable, Dec 26, 4:08 am; Tinos, which has its widths), measured, at Word's single line (13.8 pt at 12). Courier Prime, the face ruled Dec 2,
// is fixed-pitch, so a line there is a count of characters (one inch is 65 a line, 0.684 is 71, 1.526 is 54): it is what she picks under Font or for a Submission. US Letter, her margins, her line spacing (times her number; a blank 12 pt between paragraphs), her page number, header and foot
// where her Page Setup puts them (Nick, Dec 19: the export honours it). A Section that differs from the one before starts a new page with its own. What goes in, and in what order, is store/proseDoc.ts, the same as the Word file's. A footnote stands at the foot of the page that cites it, under a short rule (Fable, Dec 23). Pure: the fonts are handed in (reorg/publishing.ts loads them).

/** The fonts, in this order: regular, bold, italic, bold italic - each as its Latin file then its Latin Extended file; the file's own face's eight stand first, then eight for each of hers. */
const faceOf = (s: Seg, bold: boolean): readonly number[] => {
  const k = (bold || s.bold ? 1 : 0) + (s.italic ? 2 : 0), f = famOf(s), own = [f * 8 + k * 2, f * 8 + k * 2 + 1];
  return f ? [...own, herSet!.spare * 8 + k * 2, herSet!.spare * 8 + k * 2 + 1] : own;   // a letter her face lacks is drawn from Tinos
};

// HER FACES IN ONE FILE (Fable, Dec 25, 10:16 pm; store/pdfFaces.ts): set for one file's layout alone. A stretch draws in its `font` where that is hers (her Page's, or picked in the window), never a dress face
interface HerSet { fonts: PdfFont[]; families: Map<string, number>; names: (string | undefined)[]; spare: number; css: string }
let herSet: HerSet | null = null;
let body = 12;   // the size of her words in this file: 12, or the one she picked
// THE PLAIN FACE IS SET AS THE WORD FILE IS (Fable, Dec 26, 4:52 am): each word at her Page's own size and each heading at Word's, a paragraph's first and last two lines kept together, so that both
// break their lines and pages at the same words. Courier picked for the whole file, a guide's paper and a manuscript are set at one size, as before
let sized = false;
const firstOf = (b: Block): Seg | undefined => b.lines[0]?.[0] ?? b.figure?.head[0]?.[0] ?? b.figure?.rows[0]?.[0]?.[0] ?? b.figure?.beside?.[0]?.[0] ?? b.figure?.above[0]?.[0];
const wordsOf = (b: Block): number => (sized ? firstOf(b)?.points ?? (b.heading ? HEADING_POINTS[b.heading - 1] ?? 12 : b.size ?? body) : b.size ?? body);
const famOf = (s: Seg): number => (herSet && s.font && !s.dress ? herSet.families.get(s.font) ?? 0 : 0);
function gather(base: readonly PdfFont[], hers: ReadonlyMap<string, PdfFace>): HerSet {
  const faces = [...new Set(hers.values())];
  const tinos = faces.findIndex((f) => f.name === 'Times New Roman');
  return {
    fonts: [...base, ...faces.flatMap((f) => f.fonts)],
    families: new Map([...hers].map(([name, face]) => [name, 1 + faces.indexOf(face)])),
    names: [undefined, ...faces.map((f) => f.family)],
    spare: tinos + 1,
    css: faces.map((f) => f.css).join('\n'),
  };
}
/** A face's single line, as Word measures it, against its size. */
const single = (f: PdfFont): number => (f.ascent - f.descent + (f.gap ?? 0)) / 1000;
/** How much taller or shorter this block's lines stand than the file's own, for her size and her face. */
function pitchOf(b: Block, tall: number, mono = 1): number {
  const s = firstOf(b);
  const f = s ? famOf(s) : 0, face = !f ? 1 : herSet!.fonts[f * 8]!.name === 'CourierPrime' ? mono : single(herSet!.fonts[f * 8]!) / tall;
  return ((sized ? wordsOf(b) : body) / 12) * face;
}

const SMALL = 8, GAP = 12, EDGE_SIZE = 10, EDGE_LEAD = 12;
// a page's notes: their size and line, the room of the rule above them, and the rule's length (two inches, as Word draws it)
const NOTE_SIZE = 10, NOTE_LEAD = 12, NOTE_RULE = 12, NOTE_SEP = 144;

// ---- one setup's page: the margin (the screen's own 0.684 and 1.526 inch), the line pitch, and the head and foot, which take room only when they need more than the margin has
const MARGIN: Record<PageSetup['margins'], number> = { normal: 72, narrow: 49.248, wide: 109.872 };
interface Geo { /** (the number's own size, where it stands large) */ numberSize?: number; left: number; right: number; pitch: number; top: number; foot: number; /** how far above the foot a line's baseline stops: its own single line stands whole, as in Word */ low?: number; head: Line[]; /** a printed book's left-hand pages' head, where they have one of their own */ facing?: Line[]; tail: Line[]; number: { x: (w: number) => number; y: number; lead?: string; /** it stands at a corner: a book's outside one */ corner?: true } | null; edge: number; /** the paper's height */ tall: number; /** its width */ across: number; /** a printed book: how far a left-hand page's words stand from where a right-hand page's do */ shift?: number }

// one printable stretch: its characters, look, and how far it sits off the baseline
interface Piece { /** her Index's marks standing in these characters (markPages) */ pins?: number[]; text: string; size: number; dy: number; fonts: readonly number[]; underline: boolean; strike: boolean; /** the room a justified line adds after it */ pad?: number; /** a table's cell: where it starts, from the line's own left */ at?: number; /** a note's reference: the line that holds it brings the note */ note?: Seg['note'] }
// AS A SUBMISSION in Times (store/submissionFiles.ts) is set in a face whose letters differ: it gives its own measure, for that one layout only. Every other PDF counts characters
export type Measure = (text: string, size: number, fonts?: readonly number[]) => number;
let measured: Measure | null = null;
const wide = (p: Piece): number => (measured ? measured(p.text, p.size, p.fonts) : ([...p.text].length * CHAR_PT * p.size) / 12);
interface Line { pieces: Piece[]; indent: number; /** the number that stands beside it in the margin (store/verse.ts) */ verse?: number; /** it ends her line: never justified */ end?: true }

// what the page can carry: a control character is dropped, half a surrogate pair (a broken paste) prints as "?"
const clean = (s: string): string => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '?');

// her Index's mark: one private code point from U+F0000 before a word of hers (markPages). It takes no room and is never drawn
const MARK = /[\u{F0000}-\u{FFFFD}]/gu;
/** One of her lines set into printed lines: words kept whole (a word of several looks stays one word), a longer-than-a-line word broken, a line's own breaks kept. */
function wrap(segs: Seg[], bold: boolean, first: number, indent: number, room: number, base = body, notch?: { lines: number; width: number }): Line[] {
  const words: Array<{ space: Piece[]; word: Piece[] } | 'break'> = [];
  let space: Piece[] = [], word: Piece[] = [];
  const held: number[] = [];   // marks waiting for the next word
  const close = () => { if (word.length) { words.push({ space, word }); space = []; word = []; } };
  let prior: Seg | undefined;
  for (const s of segs) {
    // a real note's reference has no words of its own: it prints as its raised number, in the face of the word it follows
    const up = s.sup || !!s.note;
    const like = s.note && !s.font ? prior ?? segs.find((q) => !q.note && !!q.text.trim()) : undefined;
    if (!s.note && s.text.trim()) prior = s;
    const at = sized ? s.points ?? base : base;   // (a run of another size than its block's)
    const grow = sized && base !== NOTE_SIZE ? at / 12 : base === body && body > 12 ? body / 12 : 1;   // her bigger size: the raised and lowered marks grow with the words
    const look = { size: up || s.sub ? SMALL * grow : s.small ? at * 0.75 : at, dy: up ? 4 * grow : s.sub ? -2 * grow : 0, fonts: faceOf(like ? { ...s, font: like.font, dress: like.dress } : s, bold), underline: !!s.underline, strike: !!s.strike, ...(s.note ? { note: s.note } : {}) };
    for (const bit of clean(s.note ? noteMark(s.note) : s.text).replace(/\t/g, '     ').split(/(\n| +)/)) {
      if (!bit) continue;
      const marked = [...bit.matchAll(MARK)].map((m) => m[0].codePointAt(0)! - 0xf0000);
      const said = marked.length ? bit.replace(MARK, '') : bit;
      held.push(...marked);
      if (!said) continue;
      if (bit === '\n') { close(); space = []; words.push('break'); }
      else if (bit.startsWith(' ')) { close(); space.push({ ...look, text: bit }); }
      else word.push({ ...look, text: said, ...(held.length ? { pins: held.splice(0) } : {}) });
    }
  }
  close();
  const lines: Line[] = [];
  let line: Line = { pieces: [], indent: indent + first + (notch && notch.lines > 0 ? notch.width : 0) };
  let used = 0;
  const free = () => room - (line.indent - indent) - used;
  const next = () => { lines.push(line); line = { pieces: [], indent: indent + (notch && lines.length < notch.lines ? notch.width : 0) }; used = 0; };
  for (const w of words) {
    if (w === 'break') { line.end = true; next(); continue; }
    const gap = w.space.reduce((n, p) => n + wide(p), 0), size = w.word.reduce((n, p) => n + wide(p), 0);
    if (used > 0 && gap + size > free() + 0.01) next();
    // spaces at a line's own start are kept only on her first line (an indent she typed); a wrapped line starts at its word
    else if (w.space.length) { line.pieces.push(...w.space); used += gap; }
    for (const p of w.word) {
      let chars = [...p.text];
      while (chars.length) {
        const each = (CHAR_PT * p.size) / 12;
        let fit = Math.floor((free() + 0.01) / each);
        if (measured) { let w = 0; fit = 0; while (fit < chars.length && (w += measured(chars[fit], p.size, p.fonts)) <= free() + 0.01) fit += 1; }
        if (fit <= 0) { if (used > 0) { next(); continue; } fit = 1; }
        const take = chars.slice(0, fit);
        line.pieces.push({ ...p, text: take.join('') });
        used += measured ? measured(take.join(''), p.size, p.fonts) : take.length * each;
        chars = chars.slice(fit);
        if (chars.length) next();
      }
    }
  }
  line.end = true;
  lines.push(line);
  return lines;
}

/** A line of a justified paragraph, not its last: the room it leaves goes into the spaces between its words. */
function spread(l: Line, room: number): Line {
  if (l.end || l.pieces.some((p) => p.at !== undefined)) return l;
  const spaces = new Set(l.pieces.map((p, i) => (i && i < l.pieces.length - 1 && p.text.startsWith(' ') ? i : -1)).filter((i) => i >= 0));
  const left = room - l.indent - l.pieces.reduce((n, p) => n + wide(p), 0);
  return spaces.size && left > 0 ? { ...l, pieces: l.pieces.map((p, i) => (spaces.has(i) ? { ...p, pad: left / spaces.size } : p)) } : l;
}

interface Set { /** the size its mark is drawn at, where the block has one of its own */ size?: number; lines: Line[]; heading: boolean; tight: boolean; ends?: boolean; /** a further line of the same run of hers: no room opens above it */ cont?: true; align?: 'center' | 'right'; mark?: { text: string; x: number; fonts?: readonly number[] }; left: number; room: number; table?: Table; face?: Face; /** her Map turned: a picture alone on its page */ sheet?: Face['image']; /** her drop cap, at the left edge, its baseline the foot of the last line it stands beside (the third, or the second) */ cap?: { text: string; size: number; fonts: readonly number[]; deep: 2 | 3 } }
/** A person with their portrait: her words, set to the right of a picture `h` points tall (none: its place, empty). */
interface Face { words: Line[]; h: number; image?: { w: number; h: number; jpeg: Uint8Array; pw: number; ph: number } }
/** How many lines a person takes: the taller of the words and the picture. */
const faceRows = (f: Face, g: Geo): number => Math.max(f.words.length, imageLines(f.h, g));
interface Table { above: Line[]; head: Line[]; rows: Line[][]; below: Line[]; width: number; image?: { w: number; h: number; jpeg: Uint8Array; pw: number; ph: number; center?: true } }
// the manuscript face (Courier Prime, latin) has the en dash and no arrow or tick: the arrow is drawn ">" and the tick "+" (N-2); a number is drawn as the page counts it, right-aligned in its gutter
const BULLETS = ['•', 'o', '-', '\u2013', '>', '+'];

// A FIGURE (Figures tip 7a). The face is one width, so a column is so many characters: each cell is set by the same setter as her words, and the cells of a row stand side by side.
function setFigure(f: NonNullable<Block['figure']>, g: Geo): Set {
  const cw = (CHAR_PT * body) / 12;   // a character's width at her size
  const room = g.right - g.left, chars = Math.floor(room / cw + 0.01);
  if (f.beside) {
    // the page's own arrangement (components/CastBody.tsx): the picture at the left margin, 3 by 4, and the words to its right
    const w = 54, h = 72, gutter = 14;
    const words = f.beside.flatMap((segs) => wrap(segs, false, 0, w + gutter, room - w - gutter));
    return { lines: [], heading: false, tight: false, left: g.left, room, face: { words, h, ...(f.art ? { image: { w, h, jpeg: f.art.jpeg, pw: f.art.pw, ph: f.art.ph } } : {}) } };
  }
  const n = Math.max(f.head.length, ...f.rows.map((r) => r.length), 0);
  const long = (segs?: Seg[]) => (segs ?? []).reduce((a, s) => a + [...(s.note ? noteMark(s.note) : s.text)].length, 0);
  let gutter = 3;
  while (gutter > 1 && chars - gutter * (n - 1) < n * 6) gutter -= 1;
  const widths = Array.from({ length: n }, (_, k) => Math.max(1, ...[f.head, ...f.rows].map((r) => long(r[k]))));
  const avail = Math.max(n, chars - gutter * (n - 1));
  while (widths.reduce((a, w) => a + w, 0) > avail) { const k = widths.indexOf(Math.max(...widths)); if (widths[k] <= 1) break; widths[k] -= 1; }
  const at = widths.map((_, k) => widths.slice(0, k).reduce((a, w) => a + w + gutter, 0) * cw);
  const row = (cells: Seg[][], bold: boolean): Line[] => {
    const set = widths.map((w, k) => wrap(cells[k] ?? [], bold, 0, 0, w * cw));
    return Array.from({ length: Math.max(1, ...set.map((l) => l.length)) }, (_, j) => ({ indent: 0, pieces: set.flatMap((lines, k) => {
      const cell = lines[j]?.pieces ?? [];
      const off = at[k] + (f.right[k] ? Math.max(0, widths[k] * cw - cell.reduce((a, p) => a + wide(p), 0)) : 0);
      return cell.map((p, i) => (i ? p : { ...p, at: off }));
    }) }));
  };
  const flow = (ls: Seg[][]): Line[] => ls.flatMap((segs) => wrap(segs, false, 0, 0, room));
  const width = n ? (widths.reduce((a, w) => a + w, 0) + gutter * (n - 1)) * cw : 0;
  // her Map turned stands alone on its page, on its side, as tall as the text block takes
  const k = f.sheet ? Math.min(1, room / (f.sheet.w * 72)) : 1;   // (worked out on Letter: A4's words are narrower)
  if (f.art && f.sheet) return { lines: [], heading: false, tight: false, left: g.left, room, sheet: { w: f.sheet.w * 72 * k, h: f.sheet.h * 72 * k, jpeg: f.art.jpeg, pw: f.art.pw, ph: f.art.ph } };
  let image: Table['image'];
  if (f.art) {
    // as wide as she set it, and never so tall that its caption and note cannot stand on the page with it
    let w = room * f.art.part, h = (w * f.art.ph) / f.art.pw;
    const tallest = g.top - g.foot - (flow(f.above).length + flow(f.below).length + 1) * g.pitch;
    if (h > tallest) { w *= tallest / h; h = tallest; }
    image = { w, h, jpeg: f.art.jpeg, pw: f.art.pw, ph: f.art.ph, ...(f.art.center ? { center: true } : {}) };
  }
  return { lines: [], heading: false, tight: false, left: g.left, room, table: { above: flow(f.above), head: n && f.head.length ? row(f.head, true) : [], rows: n ? f.rows.map((r) => row(r, false)) : [], below: flow(f.below), width, ...(image ? { image } : {}) } };
}
/** How many lines a page holds, and how many of a figure's must start together: all of it when a page can hold it (it moves whole), else its caption, column names and first row. */
const pageLines = (g: Geo): number => Math.floor((g.top - g.foot) / g.pitch) + 1;
/** A picture takes whole lines, and its foot never stands under the last of them (at wider spacing, 6 points over is not enough). */
const imageLines = (h: number, g: Geo): number => Math.max(Math.ceil((h + 6) / g.pitch), Math.ceil((h - 9) / g.pitch) + 1);
const tableLines = (t: Table): Line[] => [...t.above, ...t.head, ...t.rows.flat(), ...t.below];
const keepOf = (t: Table, g: Geo, byHeight = false): number => {
  const all = t.above.length + t.head.length + t.rows.reduce((a, r) => a + r.length, 0) + t.below.length + (t.image ? (!byHeight ? imageLines(t.image.h, g) : t.below.length ? (t.image.h + 3) / g.pitch : 1 + (t.image.h - 6) / g.pitch) : 0);   // (by height: the last line's foot, or the picture's own, clears the page)
  return all <= pageLines(g) ? all : t.above.length + t.head.length + (t.rows[0]?.length ?? 0);
};

// A ROW OF HER CONTENTS, as a book sets it: the name (under its own Section's, indented), a line of dots, the page at the right edge. The page's room is kept before it is known, so knowing it moves no line.
const PAGE_ROOM = 6;   // letters kept for the dots' last space and the number
function contentsRow(b: Block, g: Geo, room: number): Set {
  const indent = b.toc!.level * 18;
  const lines = b.lines.flatMap((segs) => wrap(segs, false, 0, 0, room - indent - (PAGE_ROOM * CHAR_PT * body) / 12));
  const last = lines[lines.length - 1];
  if (last && b.toc!.page !== undefined) {
    const like = last.pieces[last.pieces.length - 1];
    const used = last.pieces.reduce((n, p) => n + wide(p), 0);
    const num = String(b.toc!.page);
    if (like) {
      const piece = (text: string, at?: number): Piece => ({ ...like, text, underline: false, strike: false, ...(at === undefined ? {} : { at }) });
      const long = measured ? measured(num, like.size, like.fonts) : num.length * CHAR_PT;
      const dot = measured ? measured('.', like.size, like.fonts) : CHAR_PT, pad = measured ? 2 * measured(' ', like.size, like.fonts) : 2 * CHAR_PT;
      const dots = Math.max(0, Math.floor((room - indent - used - long - pad) / dot));
      last.pieces.push(piece(` ${'.'.repeat(dots)}`), piece(num, room - indent - long));
    }
  }
  // every row is tight, so none stands apart from the one before it (paginate still gives the last one the paragraph's gap after it)
  return { lines, heading: false, tight: true, left: g.left + indent, room: room - indent };
}
function setBlock(b: Block, g: Geo, bold = true, notch?: { lines: number; width: number }): Set {
  if (b.figure) return setFigure(b.figure, g);
  const left = g.left + (b.block ?? 0) * 36 + (b.quote ? 36 : 0) + (b.bullet ? 36 * (1 + (b.tabs ?? 0)) : 0) + (b.num ? 36 * (b.num.level + 1) : 0) + Math.round((b.depth ?? 0) * 3) * CHAR_PT;
  const right = g.right - (b.quote ? 36 : 0);
  const room = Math.min(Math.max(CHAR_PT * 10, right - left), b.room ?? Infinity);
  const first = b.bullet ? 0 : (b.tabs ?? 0) * 36;   // a bullet's tabs are its level (its left, above), not a first line's push
  const dent = first || (b.indent ? 36 : 0);   // a paper's plain line begins half an inch in (MLA, APA, Chicago)
  const hang = b.hang ? 36 : 0;   // a list of sources: later lines half an inch in
  let set_ = 0;   // lines set so far: her drop cap narrows the first three
  const slant = sized && (b.heading ?? 0) >= 4;   // (Word's fourth level and under are italic)
  const lines = b.lines.flatMap((theirs, i) => { const hers = slant ? theirs.map((s) => ({ ...s, italic: true })) : theirs; const segs = hers.some((s) => s.caps) ? hers.map((s) => (s.caps ? { ...s, text: s.text.toUpperCase() } : s)) : hers; const over = b.steps ? (b.steps[i] ?? 0) * 36 + 36 : hang, wrapped = wrap(segs, bold && !!b.heading && !b.light, b.steps ? -36 : hang ? -hang : i ? 0 : dent, over, room - over, sized ? wordsOf(b) : b.size, notch && { ...notch, lines: notch.lines - set_ }); set_ += wrapped.length; const n = b.verse?.[i]; if (n != null && wrapped[0]) wrapped[0] = { ...wrapped[0], verse: n }; return wrapped; });
  if (b.toc) return contentsRow(b, g, room);
  if (b.justify) lines.forEach((l, i) => { lines[i] = spread(l, room); });
  const set: Set = { lines, heading: !!b.heading, tight: !!(b.bullet || b.list || b.num || b.close), ends: b.ends, ...(b.mark === 'Line' ? { cont: true as const } : {}), align: b.align, ...(b.bullet ? { mark: { text: BULLETS[b.bullet - 1], x: left - 21.6 } } : b.num ? { mark: { text: b.num.label, x: left - 7.2 - b.num.label.length * CHAR_PT } } : {}), left, room };
  if (set.mark) set.mark.fonts = faceOf(b.lines[0]?.[0] ?? { text: '' }, false);
  if (sized) set.size = wordsOf(b);
  if (measured && b.num && set.mark) set.mark.x = left - 7.2 - measured(b.num.label, set.size ?? body, set.mark.fonts);   // (a face whose letters differ in width: Times under a guide)
  return set;
}

/** Small capitals as this file can draw them: her small letters as capitals, three quarters tall. */
const inSmallCaps = (segs: Seg[]): Seg[] => segs.flatMap((s) => (s.smallCaps ? s.text.split(/(\p{Ll}+)/u).filter(Boolean).map((t): Seg => (/^\p{Ll}/u.test(t) ? { ...s, text: t.toUpperCase(), small: true } : { ...s, text: t })) : [s]));
/** Her chapter opening (store/proseDoc.ts): her first words in small capitals, or her first letter with her lines set round it: three lines deep, two for a paragraph that fills only two, and none for a single line. */
function opened(b: Block, g: Geo, bold: boolean, tall: number, mono = 1): Set {
  const { opening, ...plain } = b;
  if (opening === 'small') return setBlock({ ...plain, lines: [inSmallCaps(smallFirst(b.lines[0]!)), ...b.lines.slice(1)] }, g, bold);
  const split = splitCap(b.lines[0]!);
  if (split) {
    const fonts = faceOf(split.like, false), words = wordsOf(b), step = Math.max(g.pitch * pitchOf(b, tall, mono), sized ? 0 : (b.size ?? 0) * 1.25);
    for (const deep of [3, 2] as const) {
      // the letter's capitals stand from the first line's to the foot of the last line beside it
      const size = ((deep - 1) * step * 1000) / ((herSet?.fonts ?? paperFace)?.[fonts[0]!]?.capHeight || 660) + words;
      const width = (measured ? measured(split.cap, size, fonts) : ([...split.cap].length * CHAR_PT * size) / 12) + words / 4;
      const set = setBlock({ ...plain, indent: undefined, tabs: undefined, lines: [split.rest, ...b.lines.slice(1)] }, g, bold, { lines: deep, width });
      if (set.lines.length >= deep) return { ...set, cap: { text: split.cap, size, fonts, deep } };
    }
  }
  return setBlock(plain, g, bold);
}

/** One setup's page, on its paper (H tall). The first baseline is H - M - 9 from the foot (783 - M on Letter), a line stays while its baseline is at or above the foot limit M; the head and the foot (her line wrapped to the measure, then the number where she put it) stand in the margin, `edge` from the paper's edge, and move the body in only when they are taller than the margin leaves room for. */
function geometry(s: PageSetup, face?: string): Geo {
  const { w: W, h: H } = sheetOf(s.stock);
  // a printed book's page is laid as a right-hand one (its margins come on the setup, in twentieths of a point); a left-hand one is the same, moved over by `shift` (paginate, at the end)
  const m = MARGIN[s.margins], b = s.book;
  const left = b ? b.inside / 20 : m, right = b ? W - b.outside / 20 : W - m, room = b ? right - left : W - 2 * m, mt = b ? b.head / 20 : m, mb = b ? b.foot / 20 : m;
  const edge = Math.min(36, Math.min(mt, mb) - 22);
  const text = (t: string): Line[] => (t ? wrap([{ text: t, ...(face ? { font: face } : {}) }], false, 0, 0, room, EDGE_SIZE) : []);
  const numberHead = s.pageNumbers.on && s.pageNumbers.placement === 'top-right', numberFoot = s.pageNumbers.on && !numberHead;
  // (a printed book's pair: the right-hand pages' line, and the left-hand pages' beside it in 'facing')
  const head = s.headers.on ? text(s.running ? s.running.right : s.headers.text) : [], tail = s.footers.on ? text(s.footers.text) : [];
  const facing = s.headers.on && s.running ? text(s.running.left) : null, lines = Math.max(head.length, facing?.length ?? 0);
  const nh = lines + (numberHead ? 1 : 0), nf = tail.length + (numberFoot ? 1 : 0);
  const under = H - 9 - mt;   // the first baseline: a line's height under the top margin
  const top = nh ? Math.min(under, H - edge - 9 - EDGE_LEAD * (nh - 1) - 17) : under;
  const foot = nf ? Math.max(mb, edge + EDGE_LEAD * (nf - 1) + 17) : mb;
  const where = s.pageNumbers.placement, middle = b ? (left + right) / 2 : W / 2;   // a number in the middle stands in the middle of her words
  return {
    left, right, pitch: 12 * s.lineSpacing, top, foot, head, tail, edge, tall: H, across: W, ...(b ? { shift: (b.outside - b.inside) / 20 } : {}), ...(facing ? { facing } : {}),
    ...(s.loud ? { numberSize: 24 } : {}),
    number: s.pageNumbers.on ? { x: (w: number) => (where === 'bottom-center' ? middle - w / 2 : right - w), y: numberHead ? H - edge - 9 - EDGE_LEAD * lines - (s.loud ? 8 : 0) : edge, ...(s.lead ? { lead: s.lead } : {}), ...(where === 'bottom-center' ? {} : { corner: true as const }) } : null,
  };
}

interface Page { pins?: number[]; /** a Section begins at its head: in a printed book it wears no running head */ opener?: true; /** her Title Page stands on it, words or none */ held?: true; runs: PdfRun[]; rules: PdfRule[]; g: number; images?: PdfImage[]; /** the note lines at its foot */ notes: Line[]; /** its first note line runs on from the page before */ runOn?: boolean }

/** A printed line on a page, its left at `x` and its baseline at `y`: its runs, and the lines drawn under or through its words. */
function draw(p: Page, line: Line, x0: number, y: number): void {
  let x = x0;
  for (const piece of line.pieces) {
    if (piece.pins) (p.pins ??= []).push(...piece.pins);
    if (piece.at !== undefined) x = x0 + piece.at;
    const w = wide(piece);
    const last = p.runs[p.runs.length - 1];
    if (last && last.y === y + piece.dy && (last.size ?? 12) === piece.size && last.fonts?.[0] === piece.fonts[0] && Math.abs(last.x + (measured ? measured(last.text, piece.size, last.fonts) : ([...last.text].length * CHAR_PT * piece.size) / 12) - x) < 0.01) last.text += piece.text;
    else p.runs.push({ x, y: y + piece.dy, text: piece.text, fonts: piece.fonts, ...(piece.size !== 12 ? { size: piece.size } : {}) });
    for (const [on, off] of [[piece.underline, -2], [piece.strike, 3.5]] as const) {
      if (!on) continue;
      const rule = p.rules.find((r) => r.y === y + off && Math.abs(r.x2 - x) < 0.01);
      if (rule) rule.x2 = x + w + (piece.pad ?? 0); else p.rules.push({ x1: x, x2: x + w + (piece.pad ?? 0), y: y + off });
    }
    x += w + (piece.pad ?? 0);
  }
}

/** The face a note's number takes: its first word's. */
const lookOf = (segs?: Seg[]): { font?: string; dress?: true } => ({ ...(segs?.[0]?.font ? { font: segs[0].font } : {}), ...(segs?.[0]?.dress ? { dress: true as const } : {}) });

/** The room `n` lines of notes take at a page's foot, with the rule above them. */
const noteRoom = (n: number): number => (n > 0 ? NOTE_RULE + n * NOTE_LEAD : 0);

// how blocks are set: the room between paragraphs, and whether a heading is bold (a manuscript has neither)
const PLAIN: { gap: number; bold: boolean; noteIndent?: number; /** (Chicago: a blank line between footnotes) */ noteApart?: boolean; /** her face picked for the whole file: the head, the foot and the number are set in it */ face?: string; /** the file's own single line against its size (Times) */ tall?: number; /** what a Courier line of hers stands at against it */ mono?: number; /** (a style guide's paper: Word's widow and orphan control, as the plain face has it) */ widows?: boolean } = { gap: GAP, bold: true };

/** The blocks set on pages. A blank 12 pt stands between paragraphs (none between the rows of one list), a heading never ends a page, and a Section whose setup differs from the one before starts a new page. */
function paginate(blocks: Block[], setups: PageSetup[], footnotes: Seg[][], starts?: Map<string, number>, how = PLAIN): Page[] {
  const geos = setups.map((s) => geometry(s, how.face));
  const sets = blocks.map((b) => (b.opening ? opened(b, geos[b.sec ?? 0]!, how.bold, how.tall ?? 1, how.mono) : setBlock(b, geos[b.sec ?? 0], how.bold)));
  let g = blocks.length ? blocks[0].sec ?? 0 : 0;
  const pages: Page[] = [{ runs: [], rules: [], g, notes: [] }];
  let y = geos[g].top;
  const page = () => pages[pages.length - 1];
  const begun = new Set<string>();
  /** A Section's first line or picture is about to be set: where nothing stands on the page yet, the Section begins at its head. */
  const begins = (id?: string) => { if (!id || begun.has(id)) return; begun.add(id); if (!page().runs.length && !page().images) page().opener = true; };
  // A FOOTNOTE TAKES THE FOOT OF THE PAGE THAT CITES IT. `placed`: the notes a page holds; `carry`: what is left of a note longer than its page, which goes on at the next foot
  const placed = new Set<number>();
  const carry: Line[] = [];
  const noteLines = (id: number, geo: Geo): Line[] => {
    const lines = wrap([{ text: String(id), sup: true, ...lookOf(footnotes[id - 1]) }, { text: ' ', ...lookOf(footnotes[id - 1]) }, ...(footnotes[id - 1] ?? [])], false, how.noteIndent ?? 0, 0, geo.right - geo.left, NOTE_SIZE);
    return how.noteApart ? [{ pieces: [], indent: 0 }, ...lines] : lines;   // (Chicago: a blank line between footnotes)
  };
  /** The notes these lines cite that no page holds yet, set in this page's measure. */
  const bringing = (lines: readonly Line[], geo: Geo): Array<{ id: number; lines: Line[] }> => {
    const out: Array<{ id: number; lines: Line[] }> = [];
    for (const l of lines) for (const p of l.pieces) if (p.note?.kind === 'footnote' && !placed.has(p.note.id) && !out.some((n) => n.id === p.note!.id)) out.push({ id: p.note.id, lines: noteLines(p.note.id, geo) });
    return out;
  };
  const count = (notes: Array<{ lines: Line[] }>): number => notes.reduce((a, n) => a + n.lines.length, 0);
  /** How low her words may stand on this page when the lines to come bring `more` lines of notes: room for all of them where a page can hold them, else for the first. */
  const floor = (geo: Geo, more = 0): number => geo.foot + (geo.low ?? 0) + noteRoom(page().notes.length + (geo.top >= geo.foot + noteRoom(more) ? more : Math.min(more, 1)));
  const turn = () => {
    pages.push({ runs: [], rules: [], g, notes: [] });
    const geo = geos[g];
    y = geo.top;
    // a note running on takes this page's foot, and leaves room for a line of hers above it
    if (carry.length) { page().notes = carry.splice(0, Math.max(1, Math.floor((geo.top - geo.pitch - geo.foot - NOTE_RULE) / NOTE_LEAD))); page().runOn = true; }
  };
  // A HEAD (Fable, Dec 27): one and a half times its size over it and half under, its lines single; a heading of hers straight under a head takes none of its own
  const headAt = (j: number): number | null => (blocks[j]?.headRoom ? wordsOf(blocks[j]!) : null);
  const gapOver = (j: number): number => {
    const own = headAt(j), over = headAt(j - 1);
    if (own !== null && (over === null || blocks[j]!.mark?.startsWith('Name'))) return own * 1.5;
    return over !== null ? over * 0.5 : blocks[j - 1]?.open ? GAP : how.gap;
  };
  const gapIn = (j: number): number => (headAt(j) !== null || headAt(j - 1) !== null ? gapOver(j) : how.gap);   // (between a head and what goes with it)
  const stepOf = (j: number, pitch: number, k_: number): number => (headAt(j) !== null ? (measured ? 13.8 : 12) * (k_ === 1 ? 1 : k_) : pitch * k_);
  let before: Set | null = null;
  const gaps: Array<{ p: Page; y: number; from: number; to: number }> = [];   // where her breaks as room alone stand
  const widows = sized || !!how.widows;   // Word's widow and orphan control: the plain face's and a style guide's paper alike (the Word file says nothing, so it is on)
  for (let i = 0; i < sets.length; i += 1) {
    // (a page's last line needs its own single line above the foot; the multiple's extra may hang, as in Word and the count under her Page)
    const lowOf = (k_: number): number => (sized ? Math.max(0, 13.8 * k_ - 9) : 0);
    const s = sets[i], at = blocks[i].sec ?? 0, k = pitchOf(blocks[i], how.tall ?? 1, how.mono), geo = k === 1 && !lowOf(k) ? geos[at] : { ...geos[at], pitch: geos[at].pitch * k, low: lowOf(k) };
    if (at !== g) { g = at; if (page().runs.length || page().images || page().held) turn(); else { page().g = g; y = geo.top; } before = null; }
    if (blocks[i].fresh && (page().runs.length || page().images || page().held)) { turn(); before = null; }
    if (blocks[i].mark?.startsWith('Cover')) page().held = true;   // an empty one is a page all the same, as in Word and the count
    const one = (measured ? 13.8 : 12) * (k === 1 ? 1 : k);   // a single line, at her size
    const lead = blocks[i].lead, step = blocks[i].step ?? (blocks[i].single ? one : blocks[i].headRoom ? Math.max(one, sized ? 0 : (blocks[i].size ?? 0) * 1.25) : sized ? geo.pitch : Math.max(geo.pitch, (blocks[i].size ?? 0) * 1.25));
    if (before && !(before.tight && !before.ends && (s.tight || s.cont) && !blocks[i - 1].toc?.last) && y < geo.top) y -= gapOver(i);
    if (before && blocks[i - 1]?.more && y < geo.top) y -= blocks[i - 1]!.more! * geo.pitch;   // a poem's white space (lost at a page's top, as every room is)
    if (blocks[i].drop) y -= blocks[i].drop!;
    // a book's copyright stands at the foot of its page: its lines, and the room between its paragraphs, are counted up from the lowest place a line of hers may stand (at her size in the plain face that
    // is a little over the foot: a line set at the very foot was thrown to the next sheet, and a blank one left behind it)
    if (setups[at]?.foot && (i === 0 || (blocks[i - 1].sec ?? 0) !== at)) {
      let up = 0;
      for (let k = i; k < sets.length && (blocks[k].sec ?? 0) === at; k += 1) up += sets[k].lines.length * step + (blocks[k].blank ? one : 0) + (k > i && !(sets[k - 1].tight && !sets[k - 1].ends && (sets[k].tight || sets[k].cont)) ? how.gap : 0);
      y = Math.min(geo.top, floor(geo) + Math.max(0, up - step) + 0.01);   // (one longer than a sheet begins at its top)
    }
    if (blocks[i].third && !page().runs.length && !page().images) y = Math.min(y, (geo.tall * 2) / 3);   // her name a third down the page it begins
    if (blocks[i].blank && y < geo.top) y -= one;
    if (blocks[i].sheetMid !== undefined) y = Math.min(y, geo.tall * 0.6 - 9);   // her Title Page's title, 40% down the paper (the baseline of its first line)
    if (s.heading || lead || blocks[i].whole) {
      // the heading, a blank and the first line of what follows (with the notes they cite), or the next page
      // (headings one under another go on together, as Word keeps them: what stands under the last is looked at for the first)
      let to = i + 1, more = 0;
      if (widows && lead !== 'self') for (; sets[to]?.heading && sets[to + 1]; to += 1) more += sets[to]!.lines.length * stepOf(to, geos[at]!.pitch, pitchOf(blocks[to]!, how.tall ?? 1, how.mono)) + gapIn(to);
      const after = lead === 'self' || (blocks[i].whole && !s.heading && !lead) ? undefined : sets[to];
      // (as Word's file: two lines of what follows go with it, all of it where it has no more than three)
      const keep = after?.table ? keepOf(after.table, geo, widows) : after?.face ? Math.min(faceRows(after.face, geo), pageLines(geo)) : after?.cap ? after.cap.deep : after && (blocks[to]!.steps || blocks[to]!.whole) && s.lines.length * step + gapIn(to) + more + after.lines.length * geos[at]!.pitch <= geo.top - geo.foot ? after.lines.length : widows && after ? (after.lines.length <= 3 ? after.lines.length : 2) : 1;
      const theirs = widows && after ? pitchOf(blocks[to]!, how.tall ?? 1, how.mono) : k, under = widows && after ? { ...geo, low: lowOf(theirs) } : geo;
      const held = after?.table || after?.face || after?.cap || (widows && after) ? Math.max(0, keep - 1) * (sized ? geos[at]!.pitch * theirs : geo.pitch) : 0;
      const next = () => (after ? y - s.lines.length * step - gapIn(to) - more - held : y - (s.lines.length - 1) * step);
      const soon = [...s.lines, ...(after?.table ? tableLines(after.table) : after?.face?.words ?? after?.lines ?? []).slice(0, keep)];
      // (a page a running note fills takes no heading alone either: it goes on to a page with room)
      // (a stanza taller than a page cannot be kept whole: it runs on from where it stands, as the count has it)
      // (nor a paragraph to read aloud that is taller than a page)
      const tall = !!(blocks[i].steps || blocks[i].whole) && geo.top - (s.lines.length - 1) * step < geo.foot + (geo.low ?? 0);
      while (!tall && (y < geo.top || page().notes.length) && next() < floor(under, count(bringing(soon, under)))) turn();
    }
    let began: { page: number; top: number } | null = null;   // where her paragraph's first line stands: her marks by it are laid from there
    const put = (line: Line, k: number) => {
      const mine = bringing([line], geo);
      // her line and the note it cites go on together (a note longer than a page runs on from there)
      if (y < floor(geo, count(mine)) && y < geo.top) turn();
      const opens = blocks[i].section;
      begins(opens);
      if (starts && opens && !starts.has(opens)) starts.set(opens, pages.length);
      if (mine.length) {
        const fits = Math.max(0, Math.floor((y - geo.foot - NOTE_RULE) / NOTE_LEAD + 1e-6));
        for (const n of mine) {
          placed.add(n.id);
          const take = carry.length ? 0 : Math.max(0, fits - page().notes.length);
          page().notes.push(...n.lines.slice(0, take));
          carry.push(...n.lines.slice(take));
        }
      }
      const width = line.pieces.reduce((n, p) => n + wide(p), 0);
      const x = s.left + line.indent + (s.align === 'center' ? Math.max(0, (s.room - line.indent - width) / 2) : s.align === 'right' ? Math.max(0, s.room - line.indent - width) : 0);
      if (k === 0 && s.cap) page().runs.push({ x: s.left, y: y - (s.cap.deep - 1) * step, text: s.cap.text, fonts: s.cap.fonts, size: s.cap.size });
      if (k === 0 && s.mark) page().runs.push({ x: s.mark.x, y, text: s.mark.text, fonts: s.mark.fonts ?? [0, 1], ...((s.size ?? body) !== 12 ? { size: s.size ?? body } : {}) });
      // a poem's line number, small, in the margin, ending 12 pt short of her words (Courier: 0.6 em a figure; a measured face measures it)
      if (line.verse) { const n = String(line.verse); page().runs.push({ x: geo.left - 12 - (measured ? measured(n, 9, [0, 1]) : n.length * 5.4), y, text: n, fonts: [0, 1], size: 9 }); }
      began ??= { page: pages.length - 1, top: y + 9 };
      const from = page().runs.length;
      draw(page(), line, x, y);
      if (blocks[i].scene === 'space') gaps.push({ p: page(), y, from, to: page().runs.length });
      y -= step;
    };
    const t = s.table, face = s.face, sheet = s.sheet;
    if (sheet) {
      // alone: a page of its own, the picture in the middle of it, and what follows starts the next
      if (page().runs.length || page().images || page().notes.length) turn();
      const opens = blocks[i].section;
      if (starts && opens && !starts.has(opens)) starts.set(opens, pages.length);
      begins(opens);
      (page().images ??= []).push({ x: s.left + (s.room - sheet.w) / 2, y: geo.foot + (geo.top + 9 - geo.foot - sheet.h) / 2, ...sheet });
      y = -Infinity;
    } else if (face) {
      // a person stands whole on one page where a page can hold them, the picture level with the words
      const rows = faceRows(face, geo);
      const used = () => !!(page().runs.length || page().images || page().notes.length);
      while (y - (rows - 1) * geo.pitch < floor(geo, count(bringing(face.words, geo))) && rows <= pageLines(geo) && used()) turn();
      const top = y, sheet = pages.length;
      begins(blocks[i].section);
      if (face.image) (page().images ??= []).push({ x: s.left, y: top + 9 - face.image.h, ...face.image });
      y = top - Math.floor((rows - face.words.length) / 2) * geo.pitch;
      face.words.forEach((l) => put(l, 1));
      if (pages.length === sheet) y = top - rows * geo.pitch;
    } else if (t) {
      // F2: a figure that doesn't fit at the foot of a page moves whole to the next; one longer than a page breaks between rows and says its column names again
      const keep = keepOf(t, geo, widows);
      const used = () => !!(page().runs.length || page().images || page().notes.length);   // something stands on this page
      // (where the file is set as Word sets it, a picture stands in its height and the letters' room under it, not in whole lines of hers: the count under her Page ends the page by the same measure)
      while (y - (keep - 1) * geo.pitch < floor(geo, count(bringing(tableLines(t).slice(0, keep), geo))) && used()) turn();
      const rule = (at_: number) => page().rules.push({ x1: s.left, x2: s.left + t.width, y: at_ });
      const flow = (l: Line) => put(l, 1);
      const opens = !(page().runs.length || page().images);   // the figure is the first thing on its page
      t.above.forEach(flow);
      if (t.image) {
        let image = t.image;
        // a figure that opens its page stays with its caption: a picture that would not clear the notes under it is drawn that much smaller
        // Where that would leave less than half of it (a caption whose note takes the page), it waits for a page with room instead
        const free = Math.floor((y - floor(geo)) / geo.pitch), most = Math.min((free + 1) * geo.pitch - 6, free * geo.pitch + 9) - 0.01;
        if (opens && image.h > most && most >= image.h / 2) image = { ...image, w: (image.w * most) / image.h, h: most };
        const lines = imageLines(image.h, geo);
        while ((widows ? y + 9 - image.h : y - (lines - 1) * geo.pitch) < floor(geo) && used()) turn();   // (still so for a figure too long for one page, whose picture is not in `keep`)
        // a figure with no line of her own (her Map) still says where its Section starts, for her Contents
        const starting = blocks[i].section;
        if (starts && starting && !starts.has(starting)) starts.set(starting, pages.length);
        begins(starting);
        const { center, ...drawn } = image;
        (page().images ??= []).push({ x: s.left + (center ? (s.room - drawn.w) / 2 : 0), y: y + 9 - drawn.h, ...drawn });
        y -= widows ? image.h + 3 : lines * geo.pitch;
      }
      if (t.head.length + t.rows.length) {
        if (y < floor(geo)) turn();
        const open = () => { rule(y + 9.5); t.head.forEach(flow); if (t.head.length) rule(y + geo.pitch - 3.5); };
        open();
        for (const row of t.rows) {
          if (y - (row.length - 1) * geo.pitch < floor(geo, count(bringing(row, geo))) && row.length < pageLines(geo) && y < geo.top) { rule(y + geo.pitch - 3.5); turn(); open(); }
          // a row taller than a page runs on over it, and each page it runs on to says the column names again
          row.forEach((l) => { if (y < floor(geo, count(bringing([l], geo))) && y < geo.top) { rule(y + geo.pitch - 3.5); turn(); open(); } flow(l); });
        }
        rule(y + geo.pitch - 3.5);
      }
      t.below.forEach(flow);
    } else if (widows) {
      // Word's widow and orphan control, which its file has: never one line of a paragraph alone at a page's foot or head (her drop cap and the lines beside it stand together)
      for (let from = 0; from < s.lines.length;) {
        const left = s.lines.length - from;
        let n = 0;
        while (n < left && y - n * step >= floor(geo, count(bringing(s.lines.slice(from, from + n + 1), geo)))) n += 1;
        if (n < left) {
          n = Math.min(n, left - 2);
          if (n < (from || !s.cap ? 2 : s.cap.deep)) n = 0;
          if (!n && y < geo.top) { turn(); continue; }
          if (!n) n = left;   // (a page that cannot hold two takes them all the same)
        }
        for (let j = from; j < from + n; j += 1) put(s.lines[j]!, j);
        from += n;
        if (from < s.lines.length) turn();
      }
    } else {
      // her drop cap and the lines beside it stand on one page
      if (s.cap) while (y - (s.cap.deep - 1) * step < floor(geo, count(bringing(s.lines.slice(0, s.cap.deep), geo))) && y < geo.top) turn();
      s.lines.forEach(put);
    }
    // HER DRAWING WHERE IT STANDS (store/inkMarks.ts): by its paragraph, behind the words; a mark with no paragraph takes its own room after them
    for (const m of blocks[i].ink ?? []) {
      const room = geo.right - geo.left, at = began as { page: number; top: number } | null, drawn = { jpeg: m.jpeg, pw: m.pw, ph: m.ph, over: true as const };
      if (m.by && !m.room && at) {
        const p = placeInk(m, room, Math.max(step, (s.lines.length - 1) * step + 12));
        const w = Math.min(p.w, geo.across - 36), h = (p.h * w) / p.w;   // (inside her own paper, 18 pt from its edges)
        (pages[at.page].images ??= []).push({ x: Math.min(Math.max(geo.left + p.x, 18), geo.across - 18 - w), y: Math.min(Math.max(at.top - p.y - h, 18), geo.tall - 18 - h), w, h, ...drawn });
      } else {
        const broad = Math.min(m.w * room, room), tall = Math.min((broad * m.ph) / m.pw, geo.top - geo.foot), w = (tall * m.pw) / m.ph;
        if (y + 9 - tall < geo.foot && (page().runs.length || page().images)) turn();
        (page().images ??= []).push({ x: geo.left + Math.max(0, Math.min(m.x * room, room - w)), y: y + 9 - tall, w, h: tall, ...drawn });
        y -= tall + 6;
      }
    }
    before = s;
  }
  // what is still running on gets its own pages; so does a note whose reference no line of this file holds, so that none of her words are lost
  while (carry.length) turn();
  footnotes.forEach((_, i) => { if (!placed.has(i + 1)) carry.push(...noteLines(i + 1, geos[g])); });
  while (carry.length) turn();
  // HER "SPACE" BETWEEN SCENES (Fable, Dec 26): the room alone, but where it falls at the head or the foot of a page its mark is drawn there, or no reader would see it
  for (let n = gaps.length - 1; n >= 0; n -= 1) {
    const g_ = gaps[n]!, others = g_.p.runs.filter((_r, k) => k < g_.from || k >= g_.to);
    const above = others.some((r) => r.y > g_.y + 0.5) || !!g_.p.images?.some((m) => m.y > g_.y), below = others.some((r) => r.y < g_.y - 0.5) || !!g_.p.images?.some((m) => m.y + m.h <= g_.y + 9);
    if (above && below) g_.p.runs.splice(g_.from, g_.to - g_.from);
  }
  // the notes, then the head, the foot and the number, on every page, from its own setup; the number counts straight on across Sections
  pages.forEach((p, i) => {
    // (a printed book: page 1 is a right-hand page, so every second one is a left-hand one)
    const geo = geos[p.g], book = geo.shift !== undefined, verso = book && i % 2 === 1;
    if (p.notes.length) {
      // the last note line stands where the page's last line may; over them the short rule, and over a note running on, the whole measure
      p.notes.forEach((l, j) => draw(p, l, geo.left + l.indent, geo.foot + (p.notes.length - 1 - j) * NOTE_LEAD));
      p.rules.push({ x1: geo.left, x2: p.runOn ? geo.right : geo.left + NOTE_SEP, y: geo.foot + p.notes.length * NOTE_LEAD + 4 });
    }
    const line = (l: Line, y0: number) => { const w = l.pieces.reduce((n, q) => n + wide(q), 0); let x = geo.left + (geo.right - geo.left - w) / 2; for (const q of l.pieces) { const last = p.runs[p.runs.length - 1]; if (last && last.y === y0 && last.size === EDGE_SIZE && last.fonts?.[0] === q.fonts[0] && Math.abs(last.x + ([...last.text].length * CHAR_PT * EDGE_SIZE) / 12 - x) < 0.01) last.text += q.text; else p.runs.push({ x, y: y0, text: q.text, fonts: q.fonts, size: EDGE_SIZE }); x += wide(q); } };
    if (!(book && (i === 0 || p.opener))) (verso && geo.facing ? geo.facing : geo.head).forEach((l, j) => line(l, geo.tall - geo.edge - 9 - EDGE_LEAD * j));
    geo.tail.forEach((l, j) => line(l, geo.edge + EDGE_LEAD * (geo.tail.length - 1 - j + (geo.number && geo.number.y === geo.edge ? 1 : 0))));
    if (geo.number) { const size = geo.numberSize ?? body, text = `${geo.number.lead ? `${geo.number.lead} ` : ''}${i + 1}`; const fonts = faceOf({ text, ...(how.face ? { font: how.face } : {}) }, false); p.runs.push({ x: verso && geo.number.corner ? geo.left : geo.number.x(measured ? measured(text, size, fonts) : (text.length * CHAR_PT * size) / 12), y: geo.number.y, text, fonts, ...(size !== 12 ? { size } : {}) }); }
    // a left-hand page: its wide edge is on the right
    if (verso) { const by = geo.shift!; p.runs.forEach((r) => { r.x += by; }); p.rules.forEach((r) => { r.x1 += by; r.x2 += by; }); p.images?.forEach((m) => { m.x += by; if (m.over) m.x = Math.max(18, Math.min(m.x, geo.across - 18 - m.w)); }); }
  });
  return pages;
}

/** One laid page as the file holds it: its runs (each with its own left, baseline and size, in points from the foot of a 612 x 792 sheet) and its rules. */
export type PdfPage = { runs: PdfRun[]; rules: PdfRule[]; images?: PdfImage[]; /** her cover: no page of the writing, and counted in none */ cover?: true; /** its paper, where it is not US Letter (612 x 792) */ box?: { w: number; h: number }; /** the face the window draws it in, where it is not the PDF's own Courier Prime */ family?: string; /** the rules declaring the faces of hers its runs name */ faces?: string };
/** The file, and the pages it was written from (the Export window draws the first of them and counts them: Fable, Dec 21); or the letters the face lacks. */
export type ProsePdf = { bytes: Uint8Array<ArrayBuffer>; pages: PdfPage[] } | { missing: string[] };

/** The document's pages. Her endnotes stand after her last words, before what she attached (as this file has always had them). */
// THE FILE'S OWN FACE: Times (Tinos, which has Times' widths) as the Word file's is, a paper guide's too (Fable, Dec 25, 8:03 pm; Dec 26, 4:08 am), handed in with the file's fonts. Courier, picked for the whole file, is counted as before
let paperFace: readonly PdfFont[] | null = null;
function layPages(doc: NonNullable<ReturnType<typeof proseDocWithNotes>>, how = PLAIN): Page[] {
  const times = doc.paper && !measured ? paperFace : null;
  const plain = !doc.paper && !measured && doc.face !== 'Courier Prime' && paperFace?.[0]?.name === 'Tinos' ? paperFace : null;   // (Times only when Times' own file is handed in: the manuscript Courier is read without a name)
  const size = doc.size ?? (plain ? doc.normal : undefined) ?? 12;   // (her Page's own size is the plain face's: a blank line of hers stands in it too)
  const fonts = measured ? null : herSet?.fonts ?? times ?? plain ?? (size !== 12 ? paperFace : null);
  if (!fonts) return lay(doc, how);
  const was = body, before = sized;
  measured = (text, s, from) => measureText(fonts, text, s, from);
  body = size;
  sized = !!plain;
  const set = { ...how, ...(doc.face ? { face: doc.face } : {}) };
  // Word's single line in Times at 12 pt is 13.8, so its double is 27.6
  const asWord = () => ({ ...doc, pages: doc.pages.map((s) => ({ ...s, lineSpacing: (s.lineSpacing * 13.8) / 12 })) });
  try {
    if (times) return lay(asWord(), { ...set, gap: 0, bold: true, noteIndent: 36, noteApart: doc.paper === 'chicago', tall: 1.15, widows: true });
    return plain ? lay(asWord(), { ...set, tall: 1.15, mono: 1 / 1.15 }) : lay(doc, set);
  } finally { measured = null; body = was; sized = before; }
}
function lay(doc: NonNullable<ReturnType<typeof proseDocWithNotes>>, how: typeof PLAIN): Page[] {
  const last = doc.pages.length > 1 ? { sec: doc.pages.length - 1 } : {};
  const notes = notesAt(doc), sec = notes ? notes.head.sec : last.sec;
  const ends: Block[] = doc.endnotes.map((segs, i) => ({ ...(sec !== undefined ? { sec } : {}), ...(doc.paper ? { indent: true as const, close: true as const } : {}), ...(doc.paper === 'chicago' ? { single: true as const, blank: true as const } : {}), lines: [[{ text: noteMark({ kind: 'endnote', id: i + 1, ...(doc.arabic ? { arabic: true as const } : {}) }), sup: true, ...lookOf(segs) }, { text: ' ', ...lookOf(segs) }, ...segs]] }));
  // under a guide the notes have a page of their own, and what follows them begins the next (store/proseDoc.ts notesAt)
  const at = notes ? notes.at : doc.tail;
  const after = notes ? [notes.head, ...ends, ...doc.blocks.slice(at).map((b, i) => (i ? b : { ...b, fresh: true as const }))] : [...ends, ...doc.blocks.slice(at)];
  // a last Section that stands alone (her list of sources): the endnotes, or what she attached, begin a page
  if (!notes && doc.ended && after.length) after[0] = { ...after[0]!, fresh: true };
  const all = [...doc.blocks.slice(0, at), ...after];
  // her Contents names the pages of this file: laid once to learn where each Section starts, then with the numbers in (their room was kept, so nothing moves)
  const starts = new Map<string, number>();
  const pages = paginate(all, doc.pages, doc.footnotes, starts, how);
  return all.some((b) => b.toc) ? paginate(all.map((b) => (b.toc && starts.has(b.toc.id) ? { ...b, toc: { ...b.toc, page: starts.get(b.toc.id)! } } : b)), doc.pages, doc.footnotes, undefined, how) : pages;
}

/** The pages of a file. A printed book's inside edge goes by their own count (Fable, Dec 26: "by the count of pages as the printers ask it"): laid again while the count asks for a wider one. */
function laid(doc: NonNullable<ReturnType<typeof proseDocWithNotes>>): Page[] {
  if (!isBook(doc.pages[0]?.stock)) return layPages(doc);
  for (let n = 1; ;) {
    const pages = layPages({ ...doc, pages: doc.pages.map((s) => { const h = hersOf(s); return { ...s, book: bookMargins(h ? Math.round(MARGIN[h] * 20) : null, n) }; }) });
    if (bookMargins(null, pages.length).inside <= bookMargins(null, n).inside) return pages;
    n = pages.length;
  }
}

/** A manuscript's pages (As a Submission): the same setter with nothing between paragraphs and headings set like words, measured by `measure` when the face needs it. */
export function manuscriptPages(doc: DocWithNotes, measure: Measure | null): PdfPage[] {
  measured = measure;
  try { return layPages(doc, { gap: 0, bold: false }).map(({ runs, rules, images }) => ({ runs, rules, ...(images ? { images } : {}) })); } finally { measured = null; }
}

/** The file's face for a count made outside a file (her Index as the app shows it): handed in once it is read (reorg/IndexWindow.tsx). */
let countFace: readonly PdfFont[] | null = null;
export const countWith = (fonts: readonly PdfFont[]): void => { countFace = fonts; };

/** THE PAGE EACH MARK LANDS ON (her Index; reorg/indexActs.ts): the same blocks laid by the same setter, so a page number is the file's. A mark is one private code point from U+F0000 before her word; it takes no room. */
export function markPages(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null = null, plan: PubPlan | null = null): Map<number, number> {
  const out = new Map<number, number>(), was = paperFace;
  paperFace ??= countFace;
  try {
    const doc = proseDocWithNotes(title, parts, ids, plan, null);
    if (doc) laid(doc).forEach((p, i) => p.pins?.forEach((m) => { if (!out.has(m)) out.set(m, i + 1); }));
  } finally { paperFace = was; }
  return out;
}

/** Her cover on a sheet of its own (Fable, Dec 26: "the picture alone on the first sheet, to its edges"): the whole picture, as large as the sheet lets it be and centred, so nothing of it is ever cut off. */
function coverSheet(c: Pick<PdfImage, 'jpeg' | 'pw' | 'ph'>, box: { w: number; h: number }): Sheet {
  const k = Math.min(box.w / c.pw, box.h / c.ph), w = c.pw * k, h = c.ph * k;
  return { runs: [], rules: [], images: [{ x: (box.w - w) / 2, y: (box.h - h) / 2, w, h, jpeg: c.jpeg, pw: c.pw, ph: c.ph }], cover: true };
}
type Sheet = Pick<Page, 'runs' | 'rules' | 'images'> & { cover?: true };

/** The PDF for the Sections chosen (`ids` null: every one). Nothing chosen: null. A character the face lacks: no file, and the characters (as the screenplay's PDF says). `cover`: her picture first, with no number and counted in none. */
export function prosePdf(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, fonts: PdfFont[], plan: PubPlan | null = null, attach: PubAttach | null = null, hers: ReadonlyMap<string, PdfFace> | null = null, cover: (Pick<PdfImage, 'jpeg' | 'pw' | 'ph'> & { first?: boolean }) | null = null): ProsePdf | null {
  paperFace = fonts;
  herSet = hers?.size ? gather(fonts, hers) : null;
  try {
    const doc = proseDocWithNotes(title, parts, ids, plan, attach);
    if (!doc) return null;
    const pages = laid(doc);
    const all = herSet?.fonts ?? fonts;
    const missing = herSet ? [...new Set(pages.flatMap((p) => p.runs.flatMap((r) => missingGlyphs((r.fonts ?? [0, 1]).map((i) => all[i]!), [r.text]))))] : missingGlyphs(fonts.slice(0, 2), pages.flatMap((p) => p.runs.map((r) => r.text)));
    if (missing.length) return { missing };
    const family = doc.paper || fonts[0]!.name === 'Tinos' ? { family: "'Tinos', 'Times New Roman', serif" } : {};
    const faced = herSet ? { faces: herSet.css } : {}, names = herSet?.names;
    // one paper for the whole file: what she picked in the window (L123)
    const box = sheetOf(doc.pages[0]?.stock), boxed = doc.pages[0]?.stock ? { box } : {};
    // the window and the print frame draw each of hers in the face the file holds it in
    const drawn = (runs: PdfRun[]): PdfRun[] => (names ? runs.map((r) => { const f = names[Math.floor((r.fonts?.[0] ?? 0) / 8)]; return f ? { ...r, family: f } : r; }) : runs);
    // (her cover goes in once the pages are laid: nothing on them, their numbers and her Contents' among them, moves for it)
    // (her tick "Cover First" (Fable, Dec 26): on unless she says otherwise, but off at a book size, where a printer takes the cover as its own file)
    const sheets: Sheet[] = cover && (cover.first ?? !isBook(doc.pages[0]?.stock)) ? [coverSheet(cover, box), ...pages] : pages;
    return { bytes: writePdf(sheets.map((p) => p.runs), all, sheets.map((p) => p.rules), sheets.map((p) => p.images ?? []), box), pages: sheets.map(({ runs, rules, images, cover: front }) => ({ runs: drawn(runs), rules, ...(images ? { images } : {}), ...(front ? { cover: front } : {}), ...family, ...faced, ...boxed })) };
  } finally { paperFace = null; herSet = null; }
}

/** The faces of hers a PDF of these Sections would draw in (her Page's, or picked in the window), and Times New Roman with any, for a letter hers lacks; none: an empty list, and nothing more is read. */
export function pdfFaceNames(title: string | null, parts: readonly DocxPart[], ids: readonly string[] | null, plan: PubPlan | null = null, attach: PubAttach | null = null): string[] {
  const marked = (s: string) => /\{\.font-/.test(s);
  const any = parts.some((p) => (p.face && !p.dress) || marked(p.src ?? p.md) || !!p.notes?.some((n) => marked(n.md))) || !!attach?.items.some((a) => marked(a.src ?? a.md));
  const doc = any ? proseDocWithNotes(title, parts, ids, plan, attach) : null;
  if (!doc) return [];
  const names = new Set<string>(doc.face ? [doc.face] : []);
  const see = (segs: Seg[]) => segs.forEach((s) => { if (s.font && !s.dress) names.add(s.font); });
  for (const b of doc.blocks) {
    b.lines.forEach(see);
    const f = b.figure;
    if (f) [...f.above, ...f.head, ...f.rows.flat(), ...f.below, ...(f.beside ?? [])].forEach(see);
  }
  doc.footnotes.forEach(see);
  doc.endnotes.forEach(see);
  return names.size ? [...new Set([...names, 'Times New Roman'])] : [];
}
