// HER STORYBOARD AS A FILE (EXPORT; Fable, next-wave-2-brief-dec24.md, section 2; VISUAL 4.2): which Sheets of a Board go out, in what order, with which words under each, and how many Cards stay out. Then where
// each stands on a page: frames two across and three down, upright pages three across and two down, spreads one across and three down; the Board's name at the head of page one, the page's number at the
// foot. Four or two to a sheet where she picks it for a PDF to pin up (L128). Pure: nothing is drawn and nothing is saved here. The drawing and the three files are reorg/boardSheetsFiles.ts.
import type { Box, SheetShape, Stroke } from '../types';
import { boardStructure, flattenLane } from './boardStructure';
import { liveBoxes } from './boxTombstones';
import { sheetOf, SHEET_PX } from './inkSheet';
import { closeMark, readEscapes, readLead, readMarks } from './markRuns';

export interface BoardSheet { box: Box; shape: SheetShape; n: number; words: string[]; /** which of `words` are her script's (a Board This Scene frame), not her own */ fromScript?: boolean[];
  /** her pictures and Cards that lie on it: drawn into its picture, not written under it */ over?: Box[] }
export interface BoardSheets { sheets: BoardSheet[]; /** Cards that belong to no Sheet */ left: number }

/** The Board's order (its Storyboard and Outline order: what she set, else the order they were made in). A typed Card belongs to the Sheet it is grouped with; grouped with several, to the nearest one above it. */
export function sheetsOfBoard(boxes: Box[], pick: { /** Cards already in a Sheet's picture */ inPicture?: ReadonlySet<string>; /** Cards whose words are her script's */ script?: ReadonlySet<string> } = {}): BoardSheets {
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
    if (!words) continue;
    near.words.push(words);
    if (pick.script) (near.fromScript ??= []).push(pick.script.has(card.id));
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
export type PerSheet = 2 | 4 | 6;
// six is as it always stood; four and two are hers to pick (L128). A spread is two pages, so it counts for two.
const GRIDS: Record<PerSheet, Record<SheetShape, { across: number; down: number }>> = {
  6: { frame: { across: 2, down: 3 }, page: { across: 3, down: 2 }, spread: { across: 1, down: 3 } },
  4: { frame: { across: 2, down: 2 }, page: { across: 2, down: 2 }, spread: { across: 1, down: 2 } },
  2: { frame: { across: 1, down: 2 }, page: { across: 2, down: 1 }, spread: { across: 1, down: 1 } },
};
export const SHEET_WORDS = { size: 10, line: 12, number: 16, head: 14, headRoom: 28 } as const;
const KEPT_LINES = 3;   // every cell keeps room for this many lines under its picture: the picture is made smaller where it would not
const MOST_LINES = 5;   // and no smaller than leaves this many, where her script's words stand there too
const APART = 6;        // between a picture and its words, and round the rule between her script's words and her own
const SIDE = 150;       // the script's words beside a picture, two to a sheet

export interface SheetCell { sheet: BoardSheet; x: number; /** its top, from the page's top */ y: number; pic: { w: number; h: number }; lines: string[]; /** the same lines, in their looks */ looks: Piece[][]; /** its words going on from the page before */ on?: true;
  /** a rule before this line of `looks`: her script's words above it, hers below */ rule?: number; /** her script's words beside the picture */ side?: { x: number; looks: Piece[][] } }
export interface SheetPage { head: string | null; cells: SheetCell[] }

/** The picture's size in a cell of this shape: as wide as the column (less what stands beside it), smaller where the rows would leave no room for words. */
export function sheetPicture(shape: SheetShape, per: PerSheet = 6, room: { lines: number; ruled?: boolean; side?: number } = { lines: KEPT_LINES }): { w: number; h: number; column: number } {
  const g = GRIDS[per][shape], px = SHEET_PX[shape];
  const column = (SHEET_PAGE.w - 2 * SHEET_PAGE.margin - (g.across - 1) * SHEET_PAGE.gap) / g.across;
  const body = SHEET_PAGE.h - 2 * SHEET_PAGE.margin - SHEET_PAGE.foot - SHEET_WORDS.headRoom;
  const tallest = (body - (g.down - 1) * SHEET_PAGE.gap) / g.down - SHEET_WORDS.number - room.lines * SHEET_WORDS.line - (room.ruled ? 2 * APART : 0);
  const w = Math.min(room.side ? column - room.side - SHEET_PAGE.gap : column, (tallest * px.w) / px.h);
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
export function sheetPages(title: string, sheets: readonly BoardSheet[], per: PerSheet = 6): SheetPage[] {
  const charW = SHEET_WORDS.size * 0.6;   // the manuscript face, one width for every letter
  const charsIn = (w: number): number => Math.max(8, Math.floor(w / charW));
  const top = SHEET_PAGE.margin, floor = SHEET_PAGE.h - SHEET_PAGE.margin - SHEET_PAGE.foot;
  const theirs = (s: BoardSheet): string[] => s.words.filter((_, i) => s.fromScript?.[i]), hers = (s: BoardSheet): string[] => s.words.filter((_, i) => !s.fromScript?.[i]);
  // one size of picture for a shape, on every page. Where her script's words come too, they stand beside it (two to a sheet) or above her own, and the picture gives up height for them
  const layouts = new Map<SheetShape, { pic: { w: number; h: number; column: number }; side: boolean }>();
  const layoutOf = (shape: SheetShape) => {
    let made = layouts.get(shape);
    if (made) return made;
    const of = sheets.filter((s) => s.shape === shape);
    if (!of.some((s) => s.fromScript?.includes(true))) made = { pic: sheetPicture(shape, per), side: false };
    else {
      const side = per === 2 && GRIDS[per][shape].across === 1;
      for (let lines = KEPT_LINES; !made; lines++) {
        const pic = sheetPicture(shape, per, { lines, ruled: true, side: side ? SIDE : 0 }), chars = charsIn(pic.w);
        const most = Math.max(...of.map((s) => (side ? 0 : wrapPieces(theirs(s), chars).length) + wrapPieces(hers(s), chars).length));
        if (most <= lines || lines >= MOST_LINES) made = { pic, side };
      }
    }
    layouts.set(shape, made);
    return made;
  };
  const pages: SheetPage[] = [{ head: title, cells: [] }];
  let y = top + SHEET_WORDS.headRoom, rows = 0, shape: SheetShape | null = null;
  const turn = () => { pages.push({ head: null, cells: [] }); y = top; rows = 0; };
  for (let i = 0; i < sheets.length;) {
    const first = sheets[i]!, g = GRIDS[per][first.shape], { pic, side } = layoutOf(first.shape);
    const row = sheets.slice(i, i + g.across);
    const cut = row.findIndex((s) => s.shape !== first.shape);
    const take = cut < 0 ? row : row.slice(0, cut);
    i += take.length;
    const chars = charsIn(pic.w);   // her words stand under their picture, as wide as it
    const set = take.map((sheet) => {
      const script = wrapPieces(theirs(sheet), side ? charsIn(SIDE) : chars), own = wrapPieces(hers(sheet), chars);
      return { sheet, looks: side ? own : [...script, ...own], rule: !side && script.length && own.length ? script.length : undefined, beside: side ? script : [] };
    });
    const under = (lines: number, ruled: boolean): number => SHEET_WORDS.number + pic.h + (lines ? APART + lines * SHEET_WORDS.line + (ruled ? APART : 0) : 0);
    const tall = Math.max(...set.map((c) => Math.max(under(c.looks.length, c.rule !== undefined), SHEET_WORDS.number + c.beside.length * SHEET_WORDS.line)));
    const used = (): boolean => pages[pages.length - 1]!.cells.length > 0;
    if (used() && (shape !== first.shape || rows >= g.down || y + Math.min(tall, floor - top) > floor)) turn();
    shape = first.shape;
    const lined = (looks: Piece[][]): { lines: string[]; looks: Piece[][] } => ({ lines: looks.map(plainOf), looks });
    type Going = { sheet: BoardSheet; x: number; looks: Piece[][]; rule: number | undefined; beside: Piece[][] };
    let rest: Going[] = set.map((c, k) => ({ ...c, x: SHEET_PAGE.margin + k * (pic.column + SHEET_PAGE.gap) + (side ? 0 : (pic.column - pic.w) / 2) }));
    // how many of a cell's lines stand on this page, under the picture and beside it, from where its words start
    const place = (at: number, c: Going, picH: number, on?: true): { used: number; rest: Going } => {
      const start = at + SHEET_WORDS.number;
      const fits = Math.max(0, Math.floor((floor - start - (picH ? picH + APART : 0) - (c.rule !== undefined ? APART : 0)) / SHEET_WORDS.line)), beside = Math.max(0, Math.floor((floor - start) / SHEET_WORDS.line));
      const now = c.looks.slice(0, fits), by = c.beside.slice(0, beside);
      pages[pages.length - 1]!.cells.push({ sheet: c.sheet, x: c.x, y: at, pic: picH ? { w: pic.w, h: picH } : { w: 0, h: 0 }, ...lined(now), ...(on ? { on } : {}),
        ...(c.rule !== undefined && c.rule < now.length ? { rule: c.rule } : {}), ...(by.length ? { side: { x: c.x + pic.w + SHEET_PAGE.gap, looks: by } } : {}) });
      const used = SHEET_WORDS.number + Math.max((picH ? picH + (now.length ? APART : 0) : 0) + now.length * SHEET_WORDS.line, by.length * SHEET_WORDS.line);
      return { used, rest: { ...c, looks: c.looks.slice(fits), rule: c.rule !== undefined && c.rule > fits ? c.rule - fits : undefined, beside: c.beside.slice(beside) } };
    };
    rest = rest.map((c) => place(y, c, pic.h).rest).filter((c) => c.looks.length || c.beside.length);
    rows += 1;
    y += Math.min(tall, floor - y) + SHEET_PAGE.gap;
    // words longer than the page: on at the top of the next, under their own number
    while (rest.length) {
      turn();
      const placed = rest.map((c) => place(top, c, 0, true));
      y = top + Math.max(...placed.map((p) => p.used)) + SHEET_PAGE.gap;
      rest = placed.map((p) => p.rest).filter((c) => c.looks.length || c.beside.length);
    }
  }
  return pages.filter((p, i) => i === 0 || p.cells.length);
}
