// A TABLE, MADE AND CHANGED (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 3: "Table, typed where it stands; rows and columns from the tab"). PURE: words in, words out, like store/figurePicture.ts. A table is a block of her words
// (store/figures.ts); every act here rebuilds that block whole from what the engine read of it (its caption and its saved facts kept, a facts key this app does not know kept as it was) and puts it back in the same place, so a cell is never
// half written: a `|` or a backslash in a cell is made safe, a line break becomes a space. The page takes each result as ONE step of Undo through its own door (store/figureEdit.ts).
//   tableNew          a table made at her caret: three columns, three rows, empty; on a line of its own with a blank line either side
//   tableCell         one cell (row -1 is the head), typed
//   tableRows/Cols    a row or a column added before or after another, or taken out (never the last column, never the last row)
//   tablePaste        a spreadsheet's rows (tab between cells, a line break between rows) from a cell on, the table growing to take them
//   tableCaption      its caption; the Note is the engine's setFigureAttrs `note`
import { makeTable, readFigures, type Attr, type Figure } from './figures';
import { insertBlock, type Edit } from './figurePicture';

const tableAt = (text: string, start: number): Figure | null => readFigures(text).find((f) => f.start === start && f.kind === 'table') ?? null;
const shape = (f: Figure): { header: string[]; rows: string[][] } => ({ header: [...(f.header ?? [])], rows: ((f.rows ?? []) as string[][]).map((r) => [...r]) });
const MAX_COLS = 12, MAX_ROWS = 200;

function put(text: string, f: Figure, header: string[], rows: string[][], caption = f.caption, attrs: readonly Attr[] = f.attrs): string | null {
  const block = makeTable(header, rows, caption, attrs);
  return block === null ? null : text.slice(0, f.start) + block + text.slice(f.end);
}

/** A table made at `caret`: three columns and three rows, all empty (she fills them in where they stand). */
export function tableNew(text: string, caret: number, cols = 3, rows = 3): (Edit & { start: number }) | null {
  const block = makeTable(Array.from({ length: cols }, () => ''), Array.from({ length: rows }, () => Array.from({ length: cols }, () => '')), '');
  return block === null ? null : insertBlock(text, caret, block);
}

/** One cell: `row` -1 is the head. Null where there is no such cell. */
export function tableCell(text: string, start: number, row: number, col: number, value: string): string | null {
  const f = tableAt(text, start);
  if (!f) return null;
  const { header, rows } = shape(f);
  if (col < 0 || col >= header.length || row < -1 || row >= rows.length) return null;
  if (row === -1) header[col] = value; else rows[row][col] = value;
  return put(text, f, header, rows);
}

/** A row added at index `at` (0 to the number of rows), empty; or the row `at` taken out. */
export function tableRows(text: string, start: number, op: 'add' | 'delete', at: number): string | null {
  const f = tableAt(text, start);
  if (!f) return null;
  const { header, rows } = shape(f);
  if (op === 'add') {
    if (at < 0 || at > rows.length || rows.length >= MAX_ROWS) return null;
    rows.splice(at, 0, header.map(() => ''));
  } else {
    if (at < 0 || at >= rows.length || rows.length <= 1) return null;
    rows.splice(at, 1);
  }
  return put(text, f, header, rows);
}

/** A column added at index `at` (0 to the number of columns), empty; or the column `at` taken out. */
export function tableCols(text: string, start: number, op: 'add' | 'delete', at: number): string | null {
  const f = tableAt(text, start);
  if (!f) return null;
  const { header, rows } = shape(f);
  if (op === 'add') {
    if (at < 0 || at > header.length || header.length >= MAX_COLS) return null;
    header.splice(at, 0, '');
    for (const r of rows) r.splice(at, 0, '');
  } else {
    if (at < 0 || at >= header.length || header.length <= 1) return null;
    header.splice(at, 1);
    for (const r of rows) r.splice(at, 1);
  }
  return put(text, f, header, rows);
}

/** Her caption (one line). */
export function tableCaption(text: string, start: number, caption: string): string | null {
  const f = tableAt(text, start);
  if (!f) return null;
  const { header, rows } = shape(f);
  return put(text, f, header, rows, caption);
}

/** What a spreadsheet copies: rows by line break, cells by tab (a quoted cell's own tabs and line breaks are not met: such a paste is taken as it falls). Null when there is nothing in it. */
export function sheetOf(tsv: string): string[][] | null {
  const lines = tsv.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  if (lines.length === 0 || (lines.length === 1 && lines[0] === '')) return null;
  const grid = lines.map((l) => l.split('\t').map((c) => c.trim().replace(/^"(.*)"$/, '$1')));
  return grid.some((r) => r.some((c) => c !== '')) ? grid : null;
}

/** A pasted sheet laid into the table from the cell (`row`, `col`) on, the table growing by columns and rows to take it (up to its limits; the rest is left out). Row -1 is the head. */
export function tablePaste(text: string, start: number, row: number, col: number, tsv: string): { text: string; end: { row: number; col: number } } | null {
  const f = tableAt(text, start);
  const grid = sheetOf(tsv);
  if (!f || !grid || col < 0 || row < -1) return null;
  const { header, rows } = shape(f);
  const wide = Math.min(MAX_COLS, Math.max(header.length, col + Math.max(...grid.map((r) => r.length))));
  while (header.length < wide) { header.push(''); for (const r of rows) r.push(''); }
  const at = (r: number, c: number, v: string) => {
    if (c >= wide) return;
    if (r === -1) { header[c] = v; return; }
    if (r >= MAX_ROWS) return;
    while (rows.length <= r) rows.push(header.map(() => ''));
    rows[r][c] = v;
  };
  grid.forEach((cells, k) => cells.forEach((v, j) => at(row + k, col + j, v)));
  const out = put(text, f, header, rows);
  return out === null ? null : { text: out, end: { row: Math.min(row + grid.length - 1, rows.length - 1), col: Math.min(col + Math.max(...grid.map((r) => r.length)) - 1, wide - 1) } };
}
