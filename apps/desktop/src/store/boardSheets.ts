// HER STORYBOARD AS A FILE (EXPORT; Fable, next-wave-2-brief-dec24.md, section 2; VISUAL 4.2): which Sheets of a Board go out, in what order, with which words under each, and how many Cards stay out. Then where
// each stands on a page: frames two across and three down, upright pages three across and two down, spreads one across and three down; the Board's name at the head of page one, the page's number at the
// foot. Pure: nothing is drawn and nothing is saved here. The drawing and the three files are reorg/boardSheetsFiles.ts.
import type { Box, SheetShape, Stroke } from '../types';
import { boardStructure, flattenLane } from './boardStructure';
import { liveBoxes } from './boxTombstones';
import { sheetOf, SHEET_PX } from './inkSheet';
import { closeMark, readEscapes, readLead, readMarks } from './markRuns';

export interface BoardSheet { box: Box; shape: SheetShape; n: number; words: string[]; /** her pictures and Cards that lie on it: drawn into its picture, not written under it */ over?: Box[] }
export interface BoardSheets { sheets: BoardSheet[]; /** Cards that belong to no Sheet */ left: number }

/** The Board's order (its Storyboard and Outline order: what she set, else the order they were made in). A typed Card belongs to the Sheet it is grouped with; grouped with several, to the nearest one above it. */
export function sheetsOfBoard(boxes: Box[], pick: { /** Cards already in a Sheet's picture */ inPicture?: ReadonlySet<string> } = {}): BoardSheets {
  const live = liveBoxes(boxes);
  const byId = new Map(live.map((b) => [b.id, b]));
  const order = boardStructure(live).lanes.flatMap((l) => flattenLane(l)).map((id) => byId.get(id)).filter((b): b is Box => !!b);
  const sheets: BoardSheet[] = order.filter((b) => sheetOf(b)).map((box, i) => ({ box, shape: sheetOf(box)!, n: i + 1, words: [] }));
  let left = 0;
  for (const card of order) {
    if (sheetOf(card) || pick.inPicture?.has(card.id)) continue;
    const mine = card.kind === 'text' && card.groupId ? sheets.filter((s) => s.box.groupId === card.groupId) : [];
    if (!mine.length) { left += 1; continue; }
    const far = (s: BoardSheet): number => Math.hypot(s.box.x + s.box.w / 2 - (card.x + card.w / 2), s.box.y + s.box.h - card.y);
    const near = mine.reduce((a, b) => (far(b) < far(a) ? b : a));
    const words = (card.text ?? '').trim();
    if (words) near.words.push(words);
  }
  return { sheets, left };
}

export { holdsSheets } from './inkSheet';

/** the drawing of the Sheet before this one in the Board's order (Ghost, for a storyboard and a flip book); null on the first, or where that Sheet is empty */
export function sheetBefore(boxes: Box[], id: string): Stroke[] | null {
  const all = sheetsOfBoard(boxes).sheets, i = all.findIndex((s) => s.box.id === id);
  const before = i > 0 ? all[i - 1].box.strokes : null;
  return before?.length ? before : null;
}

// ---- on the page ----
export const SHEET_PAGE = { w: 612, h: 792, margin: 54, foot: 24, gap: 18 } as const;   // US Letter in points, three quarters of an inch all round, the number under the words
const GRID: Record<SheetShape, { across: number; down: number }> = { frame: { across: 2, down: 3 }, page: { across: 3, down: 2 }, spread: { across: 1, down: 3 } };
export const SHEET_WORDS = { size: 10, line: 12, number: 16, head: 14, headRoom: 28 } as const;
const KEPT_LINES = 3;   // every cell keeps room for this many lines under its picture: the picture is made smaller where it would not

export interface SheetCell { sheet: BoardSheet; x: number; /** its top, from the page's top */ y: number; pic: { w: number; h: number }; lines: string[]; /** the same lines, in their looks */ looks: Piece[][]; /** its words going on from the page before */ on?: true }
export interface SheetPage { head: string | null; cells: SheetCell[] }

/** The picture's size in a cell of this shape: as wide as the column, smaller where three down would leave no room for words. */
export function sheetPicture(shape: SheetShape): { w: number; h: number; column: number } {
  const g = GRID[shape], px = SHEET_PX[shape];
  const column = (SHEET_PAGE.w - 2 * SHEET_PAGE.margin - (g.across - 1) * SHEET_PAGE.gap) / g.across;
  const body = SHEET_PAGE.h - 2 * SHEET_PAGE.margin - SHEET_PAGE.foot - SHEET_WORDS.headRoom;
  const tallest = (body - (g.down - 1) * SHEET_PAGE.gap) / g.down - SHEET_WORDS.number - KEPT_LINES * SHEET_WORDS.line;
  const w = Math.min(column, (tallest * px.w) / px.h);
  return { w, h: (w * px.h) / px.w, column };
}

// ---- her marks ----
/** A stretch of a line with one look. Her marks are read and never printed (Fable, Dec 24: "Bare... bold where the file can"): a heading's line is bold, a typed `\*` is the star she typed. */
export interface Piece { t: string; b?: true; i?: true; u?: true; s?: true; v?: 'sup' | 'sub' }
type Look = Omit<Piece, 't'>;

/** One line of her words in its looks, by the same readers her Page paints from (store/markRuns.ts). */
export function piecesOf(line: string): Piece[] {
  const lead = readLead(line, { lists: true });
  const rest = line.slice(lead.length);
  const heading = lead.tokens.some((t) => t.kind === 'heading');
  const runs = readMarks(rest);
  const cut = new Set(readEscapes(rest));
  for (const r of runs) {
    for (let k = 0; k < r.mark.length; k++) cut.add(r.open + k);
    for (let k = 0; k < closeMark(r).length; k++) cut.add(r.close + k);
  }
  const out: Array<[string, Look]> = [];
  for (let i = 0; i < rest.length; i++) {
    if (cut.has(i)) continue;
    const on = new Set(runs.filter((r) => i > r.open && i < r.close).map((r) => r.kind));
    out.push([rest[i]!, {
      ...(heading || on.has('bold') ? { b: true as const } : {}), ...(on.has('italic') ? { i: true as const } : {}), ...(on.has('underline') ? { u: true as const } : {}), ...(on.has('strike') ? { s: true as const } : {}),
      ...(on.has('sup') ? { v: 'sup' as const } : on.has('sub') ? { v: 'sub' as const } : {}),
    }]);
  }
  return joined(out);
}
const lookKey = (l: Look): string => `${l.b ? 1 : 0}${l.i ? 1 : 0}${l.u ? 1 : 0}${l.s ? 1 : 0}${l.v ?? ''}`;
/** Neighbours of one look made one piece. */
function joined(cells: ReadonlyArray<readonly [string, Look]>): Piece[] {
  const out: Piece[] = [];
  for (const [c, look] of cells) {
    const last = out[out.length - 1];
    if (last && lookKey(last) === lookKey(look)) last.t += c;
    else out.push({ t: c, ...look });
  }
  return out;
}
export const plainOf = (line: readonly Piece[]): string => line.map((p) => p.t).join('');
/** Her words as they read, for the window's list: every mark gone, her line breaks kept. */
export const bareWords = (words: readonly string[]): string[] => words.map((w) => w.split(/\r?\n/).map((l) => plainOf(piecesOf(l))).join('\n'));

/** Her words in lines of at most `chars` characters, each line in its looks; her own line breaks kept; a word longer than a line is cut. */
export function wrapPieces(words: readonly string[], chars: number): Piece[][] {
  const out: Piece[][] = [];
  for (const para of words.join('\n').split(/\r?\n/)) {
    let line: Array<[string, Look]> = [], word: Array<[string, Look]> = [];
    const place = (): void => {
      let w = word; word = [];
      if (!w.length) return;
      while (w.length > chars) { if (line.length) { out.push(joined(line)); line = []; } out.push(joined(w.slice(0, chars))); w = w.slice(chars); }
      if (!line.length) line = w;
      else if (line.length + 1 + w.length <= chars) {
        const before = line[line.length - 1]![1], after = w[0]![1];
        line = [...line, [' ', lookKey(before) === lookKey(after) ? before : {}], ...w];
      } else { out.push(joined(line)); line = w; }
    };
    for (const { t, ...look } of piecesOf(para)) for (const c of t) { if (c === ' ' || c === '\t') place(); else word.push([c, look]); }
    place();
    out.push(joined(line));
  }
  while (out.length && !out[out.length - 1]!.length) out.pop();
  return out;
}
export const wrapWords = (words: readonly string[], chars: number): string[] => wrapPieces(words, chars).map(plainOf);

/** The pages: rows of one shape, filled in the Board's order. A new shape starts a new page; a row that would not fit goes to the next; words longer than a page go on at the top of the next. */
export function sheetPages(title: string, sheets: readonly BoardSheet[]): SheetPage[] {
  const charW = SHEET_WORDS.size * 0.6;   // the manuscript face, one width for every letter
  const top = SHEET_PAGE.margin, floor = SHEET_PAGE.h - SHEET_PAGE.margin - SHEET_PAGE.foot;
  const pages: SheetPage[] = [{ head: title, cells: [] }];
  let y = top + SHEET_WORDS.headRoom, rows = 0, shape: SheetShape | null = null;
  const turn = () => { pages.push({ head: null, cells: [] }); y = top; rows = 0; };
  for (let i = 0; i < sheets.length;) {
    const first = sheets[i]!, g = GRID[first.shape], pic = sheetPicture(first.shape);
    const row = sheets.slice(i, i + g.across);
    const cut = row.findIndex((s) => s.shape !== first.shape);
    const take = cut < 0 ? row : row.slice(0, cut);
    i += take.length;
    const chars = Math.max(8, Math.floor(pic.w / charW));   // her words stand under their picture, as wide as it
    const set = take.map((sheet) => ({ sheet, looks: wrapPieces(sheet.words, chars) }));
    const height = (lines: number): number => SHEET_WORDS.number + pic.h + (lines ? 6 + lines * SHEET_WORDS.line : 0);
    const tall = height(Math.max(0, ...set.map((c) => c.looks.length)));
    const used = (): boolean => pages[pages.length - 1]!.cells.length > 0;
    if (used() && (shape !== first.shape || rows >= g.down || y + Math.min(tall, floor - top) > floor)) turn();
    shape = first.shape;
    const fits = Math.max(0, Math.floor((floor - y - height(0) - 6) / SHEET_WORDS.line));
    let rest = set.map((c, k) => ({ sheet: c.sheet, x: SHEET_PAGE.margin + k * (pic.column + SHEET_PAGE.gap) + (pic.column - pic.w) / 2, looks: c.looks }));
    const lined = (looks: Piece[][]): { lines: string[]; looks: Piece[][] } => ({ lines: looks.map(plainOf), looks });
    pages[pages.length - 1]!.cells.push(...rest.map((c) => ({ sheet: c.sheet, x: c.x, y, pic: { w: pic.w, h: pic.h }, ...lined(c.looks.slice(0, fits)) })));
    rows += 1;
    y += Math.min(tall, floor - y) + SHEET_PAGE.gap;
    // words longer than the page: on at the top of the next, under their own number
    rest = rest.map((c) => ({ ...c, looks: c.looks.slice(fits) })).filter((c) => c.looks.length);
    while (rest.length) {
      turn();
      const more = Math.floor((floor - top - SHEET_WORDS.number) / SHEET_WORDS.line);
      pages[pages.length - 1]!.cells.push(...rest.map((c) => ({ sheet: c.sheet, x: c.x, y: top, pic: { w: 0, h: 0 }, ...lined(c.looks.slice(0, more)), on: true as const })));
      y = top + SHEET_WORDS.number + Math.max(...rest.map((c) => Math.min(more, c.looks.length))) * SHEET_WORDS.line + SHEET_PAGE.gap;
      rest = rest.map((c) => ({ ...c, looks: c.looks.slice(more) })).filter((c) => c.looks.length);
    }
  }
  return pages.filter((p, i) => i === 0 || p.cells.length);
}
