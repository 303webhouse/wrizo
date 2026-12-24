// THE ENGINE UNDER FIGURES, THE PURE PART (Fable, Dec 22, 1:52 pm: "F-1's engine: store/figures.ts, pure, red first, read by nothing"; plan: docs/plans/marks-and-figures-dec22.md, section 2). Nothing here imports anything and nothing reaches a page:
// a function of its arguments (checked by scripts/harness/figures-engine-dec22.mjs). NOTHING READS IT YET: no screen, no export, no count, no AI call, until the screens exist.
//   A FIGURE  is IN THE WORDS as block lines, so split, join, move, undo and the line merge carry it as they carry a paragraph:
//             a picture  `![caption](file:<id>){w=1200 h=800}`            one line; the size is in the line so the page can lay the row out before the picture loads
//             a table    ```figure:table <caption>  then  | a | b |  /  | --- | --- |  /  | 1 | 2 |  then  ```
//             a chart    ```figure:chart <bars|line|pie|dots> <caption>  then  label | number  rows, then  ```        (the drawing is worked out each time, never saved)
//   OWN PRESS NOTHING TYPED OR PASTED TURNS INTO ONE: the reader knows only these forms (a pasted pipe table, an image with a web address, a plain code fence are words); a form that is half there (no close, no size, rows that do not fit) is words.
//   NUMBERS   "Figure 1", "Table 1": worked out when read, saved in no line. Pictures and charts share a count; tables have their own.
//   THE DOOR  forEgressText: what the AI sees, "[Table 1]" and nothing inside. NAME: a Page's name, Recent, a mirrored Card and search never show a figure's raw line. FIND: captions and cells, never the `file:` name. COUNT: a figure's words
//             are left out. SEGMENTS: Free Write and the phone show a figure as one closed block. A split never lands inside one. RULE B: a picture names its file as `file:<id>` in its own row, and nothing else here writes `file:`.
export type FigureKind = 'picture' | 'table' | 'chart';
export type ChartKind = 'bars' | 'line' | 'pie' | 'dots';
export interface Span { start: number; end: number }
/** What a place Find may look at is: plain words, a caption (of a table or chart), a picture's caption (escaped for a line with a bracket), a table cell, a chart's label or its number. What goes into it is escaped for what it is. */
export type RunKind = 'plain' | 'caption' | 'picture-caption' | 'cell' | 'label' | 'value';
export interface Run extends Span { kind: RunKind }
export interface Figure {
  kind: FigureKind;
  /** the block's first character, and the end of its last line (not its newline) */
  start: number;
  end: number;
  caption: string;
  /** "Figure 1" or "Table 1", worked out when read */
  label: string;
  id?: string;
  w?: number;
  h?: number;
  header?: string[];
  rows?: unknown[];
  chart?: ChartKind;
  /** where Find may look inside it (captions and cells), as source offsets */
  runs: Run[];
  /** F4 (Fable's brief, section 1): what is saved WITH a figure besides its lines, as key and decoded value, in the order written: a picture's `alt` (its Description), `fit` (full, two-thirds, half) and `note`; any figure's `note`; a chart's `cols` (its two column names) and `colour`. A key this reader does not know is kept as it stands and written back by `setFigureAttrs`. Empty when there are none. */
  attrs: Attr[];
}
/** One saved fact of a figure: its key (lower case letters, 1 to 12) and its words, decoded. */
export type Attr = [key: string, value: string];
export interface Segment { kind: 'text' | 'figure'; text: string; label?: string; figure?: Figure }

const CHARTS: readonly ChartKind[] = ['bars', 'line', 'pie', 'dots'];
const ID = /^[A-Za-z0-9_-]{6,64}$/;
const PICTURE = /^!\[((?:[^\]\\]|\\.)*)\]\(file:([A-Za-z0-9_-]{6,64})\)\{w=(\d{1,5}) h=(\d{1,5})((?: [a-z]{1,12}=[^\s{}]*)*)\}$/;
/** A block's saved facts, on one line of their own right under its opening fence: `{note=Seen%20from%20the%20quay cols=Month,Sales}`. A copy of the app that does not know them shows the block as plain lines and keeps them whole. */
const ATTR_LINE = /^\{([a-z]{1,12}=[^\s{}]*(?: [a-z]{1,12}=[^\s{}]*)*)\}$/;
const enc = (s: string): string => encodeURIComponent(oneLine(s));
const dec = (s: string): string => { try { return decodeURIComponent(s); } catch { return s; } };
// `cols` is the one value kept in its WRITTEN form (Fable, Dec 23, 7:35 pm): each of the two names percent-encoded by itself, then the one comma between them (so a comma in a name is `%2C` and the one comma is always the first). Nothing else is done to it either way.
const RAW = (k: string): boolean => k === 'cols';
const attrsOf = (src: string): Attr[] => (src.match(/[a-z]{1,12}=[^\s{}]*/g) ?? []).map((kv) => { const i = kv.indexOf('='), k = kv.slice(0, i); return [k, RAW(k) ? kv.slice(i + 1) : dec(kv.slice(i + 1))] as Attr; });
const attrText = (attrs: readonly Attr[]): string => attrs.map(([k, v]) => `${k}=${RAW(k) ? v.replace(/[\s{}]/g, '') : enc(v)}`).join(' ');
/** The order the known keys are written in; a key not named here keeps its place after them. */
const ATTR_ORDER = ['fit', 'alt', 'note', 'cols', 'colour'];
const orderAttrs = (attrs: readonly Attr[]): Attr[] => [...attrs].sort((a, b) => { const x = ATTR_ORDER.indexOf(a[0]), y = ATTR_ORDER.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
const NUMBER = /^-?\d+(\.\d+)?$/;
const oneLine = (s: string): string => s.replace(/\s*[\r\n]+\s*/g, ' ').trim();
const escCell = (s: string): string => oneLine(s).replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
const escCaption = (s: string): string => oneLine(s).replace(/\\/g, '\\\\').replace(/\]/g, '\\]');
const unescCaption = (s: string): string => s.replace(/\\(.)/g, '$1');

interface Cell { text: string; start: number; end: number }
/** One line split on its unescaped pipes: each cell's words (unescaped) and where they stand in the line (trimmed). */
function cellsOf(line: string, from: number, to: number): Cell[] {
  const cells: Cell[] = [];
  let text = '', a = from;
  const push = (b: number) => {
    let s = a, e = b;
    while (s < e && line[s] === ' ') s += 1;
    while (e > s && line[e - 1] === ' ') e -= 1;
    cells.push({ text: text.trim(), start: s, end: e });
  };
  for (let i = from; i < to; i += 1) {
    const ch = line[i];
    if (ch === '\\' && i + 1 < to && (line[i + 1] === '|' || line[i + 1] === '\\')) { text += line[i + 1]; i += 1; continue; }
    if (ch === '|') { push(i); text = ''; a = i + 1; continue; }
    text += ch;
  }
  push(to);
  return cells;
}
/** `| a | b |` as its cells, or null when the line is not a row. */
function rowOf(line: string): Cell[] | null {
  const t = line.trimEnd();
  if (!t.startsWith('|') || t.length < 2 || !t.endsWith('|') || t.endsWith('\\|')) return null;
  return cellsOf(t, 1, t.length - 1);
}

function readBlock(lines: string[], starts: number[], i: number, j: number): Omit<Figure, 'start' | 'end' | 'label'> | null {
  const open = lines[i];
  const base = starts[i];
  const aline = j > i + 1 ? ATTR_LINE.exec(lines[i + 1]) : null;
  const off = aline ? 1 : 0;   // the saved facts' line, when there is one, is not a row
  const attrs: Attr[] = aline ? attrsOf(aline[1]) : [];
  const body = lines.slice(i + 1 + off, j);
  if (open.startsWith('```figure:table')) {
    const info = open.slice('```figure:table'.length);
    if (info !== '' && !info.startsWith(' ')) return null;
    const caption = info.trim();
    const capRun: Run[] = caption ? [{ start: base + open.indexOf(caption, '```figure:table'.length), end: base + open.indexOf(caption, '```figure:table'.length) + caption.length, kind: 'caption' }] : [];
    if (body.length < 2) return null;
    const head = rowOf(body[0]), rule = rowOf(body[1]);
    if (!head || !rule || head.length === 0 || rule.length !== head.length || !rule.every((c) => /^:?-{3,}:?$/.test(c.text))) return null;
    const rows: string[][] = [];
    const runs: Run[] = [...capRun];
    const at = (k: number, cs: Cell[]) => cs.forEach((c) => { if (c.end > c.start) runs.push({ start: starts[i + 1 + off + k] + c.start, end: starts[i + 1 + off + k] + c.end, kind: 'cell' }); });
    at(0, head);
    for (let k = 2; k < body.length; k += 1) {
      const r = rowOf(body[k]);
      if (!r || r.length !== head.length) return null;
      rows.push(r.map((c) => c.text));
      at(k, r);
    }
    return { kind: 'table', caption, header: head.map((c) => c.text), rows, runs, attrs };
  }
  if (open.startsWith('```figure:chart ')) {
    const rest = open.slice('```figure:chart '.length);
    const sp = rest.indexOf(' ');
    const kind = (sp < 0 ? rest : rest.slice(0, sp)) as ChartKind;
    if (!CHARTS.includes(kind) || body.length === 0) return null;
    const caption = sp < 0 ? '' : rest.slice(sp + 1).trim();
    const runs: Run[] = [];
    if (caption) { const cs = base + open.length - rest.length + sp + 1; runs.push({ start: cs, end: cs + caption.length, kind: 'caption' }); }
    const rows: { label: string; value: number; text: string }[] = [];
    for (let k = 0; k < body.length; k += 1) {
      const cs = cellsOf(body[k], 0, body[k].length);
      if (cs.length !== 2 || !NUMBER.test(cs[1].text) || cs[0].text === '') return null;
      rows.push({ label: cs[0].text, value: Number(cs[1].text), text: cs[1].text });
      cs.forEach((c, x) => { if (c.end > c.start) runs.push({ start: starts[i + 1 + off + k] + c.start, end: starts[i + 1 + off + k] + c.end, kind: x === 0 ? 'label' : 'value' }); });
    }
    return { kind: 'chart', caption, chart: kind, rows, runs, attrs };
  }
  return null;
}

/** Every figure in the words, in order, with its place and its number. Only the app's own forms count. */
export function readFigures(text: string): Figure[] {
  if (!text.includes('![') && !text.includes('```figure:')) return [];
  /*OWN*/
  const lines = text.split('\n');
  const starts: number[] = [];
  let pos = 0;
  for (const l of lines) { starts.push(pos); pos += l.length + 1; }
  const out: Figure[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const pm = PICTURE.exec(line);
    if (pm) {
      const w = Number(pm[3]), h = Number(pm[4]);
      if (w > 0 && h > 0) {
        const raw = pm[1];
        out.push({ kind: 'picture', start: starts[i], end: starts[i] + line.length, caption: unescCaption(raw), label: '', id: pm[2], w, h, runs: raw ? [{ start: starts[i] + 2, end: starts[i] + 2 + raw.length, kind: 'picture-caption' }] : [], attrs: pm[5] ? attrsOf(pm[5]) : [] });
      }
      continue;
    }
    if (line.startsWith('```figure:')) {
      let j = i + 1;
      while (j < lines.length && lines[j] !== '```') j += 1;
      if (j >= lines.length) continue;
      const b = readBlock(lines, starts, i, j);
      if (b) { out.push({ ...b, start: starts[i], end: starts[j] + 3, label: '' }); i = j; }
    }
  }
  let pictures = 0, tables = 0;
  for (const f of out) f.label = `${/*COUNT*/ f.kind === 'table' ? 'Table' : 'Figure'} ${f.kind === 'table' ? (tables += 1) : (pictures += 1)}`;
  return out;
}

export const FITS = ['full', 'two-thirds', 'half'] as const;
/** The saved facts as they go on the line, valid keys only, the known ones first in their order. Null when a key is not lower-case letters, 1 to 12. */
function attrsOut(attrs: readonly Attr[] | undefined): Attr[] | null {
  const list = (attrs ?? []).filter(([, v]) => v !== '' );
  if (list.some(([k]) => !/^[a-z]{1,12}$/.test(k))) return null;
  return orderAttrs(list);
}

/** A picture as its one line. Null when there is no file or no size. `attrs` are its saved facts (alt, fit, note...), written after the size. */
export function makePicture(id: string, w: number, h: number, caption: string, attrs?: readonly Attr[]): string | null {
  const a = attrsOut(attrs);
  if (!ID.test(id) || !(w >= 1 && w <= 99999) || !(h >= 1 && h <= 99999) || a === null) return null;
  return `![${escCaption(caption)}](file:${id}){w=${Math.round(w)} h=${Math.round(h)}${a.length ? ' ' + attrText(a) : ''}}`;
}
/** A table as its block. Null when it has no columns. */
export function makeTable(header: readonly string[], rows: readonly (readonly string[])[], caption: string, attrs?: readonly Attr[]): string | null {
  const a = attrsOut(attrs);
  if (header.length === 0 || a === null) return null;
  const row = (cells: readonly string[]) => `| ${cells.map(escCell).join(' | ')} |`;
  const body = rows.map((r) => row(Array.from({ length: header.length }, (_, k) => r[k] ?? '')));
  const cap = oneLine(caption);
  return ['```figure:table' + (cap ? ' ' + cap : ''), ...(a.length ? [`{${attrText(a)}}`] : []), row(header), `| ${header.map(() => '---').join(' | ')} |`, ...body, '```'].join('\n');
}
/** A number as plain digits, never with an exponent (0.00000012, not 1.2e-7): the same value when it is read back. */
function plain(n: number): string {
  /*EXP*/
  const str = String(n);
  const m = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(str);
  if (!m) return str;
  const digits = m[2] + (m[3] ?? ''), point = m[2].length + Number(m[4]);
  if (point <= 0) return m[1] + '0.' + '0'.repeat(-point) + digits;
  if (point >= digits.length) return m[1] + digits + '0'.repeat(point - digits.length);
  return m[1] + digits.slice(0, point) + '.' + digits.slice(point);
}

/** A chart as its block. Null when it has no rows, no such kind, or a number that is not one. A number is kept as she typed it (`text`); without it the value is written as plain digits. */
export function makeChart(kind: string, rows: readonly { label: string; value: number; text?: string }[], caption: string, attrs?: readonly Attr[]): string | null {
  const a = attrsOut(attrs);
  if (a === null || !CHARTS.includes(kind as ChartKind) || rows.length === 0 || rows.some((r) => !Number.isFinite(r.value) || oneLine(r.label) === '')) return null;
  const numbers: string[] = [];
  for (const r of rows) {
    let text = r.text ?? plain(r.value);
    /*TYPED*/
    if (!NUMBER.test(text)) return null;
    numbers.push(text);
  }
  const cap = oneLine(caption);
  return [`\`\`\`figure:chart ${kind}${cap ? ' ' + cap : ''}`, ...(a.length ? [`{${attrText(a)}}`] : []), ...rows.map((r, k) => `${escCell(r.label)} | ${numbers[k]}`), '```'].join('\n');
}

/**
 * What the AI is sent: each figure is one line, "[Figure 1]" or "[Table 1]", and nothing of what is inside. Given the WHOLE words and a range of them (the Tutor's new words, a selection), the range is read against the whole Page: a figure the range
 * touches, even from its middle, is one label, and the label is counted from the whole Page ("Table 3", not "Table 1"). A Page with no figure comes back as the same string (a slice of it, for a range).
 */
export function forEgressText(text: string, range?: { start: number; end: number }): string {
  /*SAME*/
  const a = range ? Math.max(0, Math.min(range.start, text.length)) : 0;
  const b = range ? Math.max(a, Math.min(range.end, text.length)) : text.length;
  if (a >= b && range) return '';
  const figs = readFigures(text);
  if (figs.length === 0) return range ? text.slice(a, b) : text;
  /*RANGE*/
  let out = '', pos = a;
  for (const f of figs) {
    if (f.end <= a || f.start >= b) continue;
    if (f.start > pos) out += text.slice(pos, f.start);
    out += /*DOOR*/ `[${f.label}]`;
    pos = Math.min(f.end, b);
  }
  return out + (pos < b ? text.slice(pos, b) : '');
}

/** The words with the figures taken out, and the line each stood on (no blank left where one stood). For the count, Recent, a mirrored Card and search. */
export function stripFigures(text: string): string {
  /*STRIP*/
  const figs = readFigures(text);
  if (figs.length === 0) return text;
  let out = '', pos = 0;
  for (const f of figs) {
    let from = f.start, to = f.end;
    if (text[to] === '\n') to += 1;
    else if (to === text.length && from > pos && text[from - 1] === '\n') from -= 1;
    out += text.slice(pos, from);
    pos = to;
  }
  return out + text.slice(pos);
}

/** A Page's name from its words: its first plain line; a Page that is only figures is named for its first ("Figure 1"). Never a figure's raw line. */
export function nameSource(text: string): string {
  /*NAME*/
  for (const l of stripFigures(text).split('\n')) if (l.trim()) return l.trim();
  return readFigures(text)[0]?.label ?? '';
}

/** Where Find and Replace may look: the plain words between the figures, and inside a figure its captions and cells. Never the `file:` name, the size, the fence or a pipe. Each run says what it is. */
export function searchableRuns(text: string): Run[] {
  const runs: Run[] = [];
  let pos = 0;
  for (const f of readFigures(text)) {
    if (f.start > pos) runs.push({ start: pos, end: f.start, kind: 'plain' });
    /*RUNS*/
    runs.push(...f.runs);
    pos = f.end;
  }
  if (pos < text.length) runs.push({ start: pos, end: text.length, kind: 'plain' });
  return runs;
}

/** What goes into a run, escaped for what the run is (a pipe into a cell, a bracket into a picture's caption, a line break into any of them), or null when nothing of it can go there (a chart's number that is not one). */
export function escapeFor(kind: RunKind, s: string): string | null {
  /*ESC*/
  if (kind === 'plain') return s;
  if (kind === 'picture-caption') return escCaption(s);
  if (kind === 'caption') return oneLine(s);
  if (kind === 'cell') return escCell(s);
  if (kind === 'label') return oneLine(s) === '' ? null : escCell(s);
  return NUMBER.test(s.trim()) ? s.trim() : null;
}

/** Replace [from, to) of the words with `replacement`, escaped for the one run the stretch lies in. Null (nothing changed) when the stretch spans two runs or the replacement cannot go there. */
export function applyReplace(text: string, from: number, to: number, replacement: string): string | null {
  const run = searchableRuns(text).find((r) => from >= r.start && to <= r.end);
  if (!run) return null;
  const esc = escapeFor(run.kind, replacement);
  return esc === null ? null : text.slice(0, from) + esc + text.slice(to);
}

/** The Page as text and closed blocks, in order, losslessly: the segments joined are the words exactly. For Free Write and the phone. */
export function segments(text: string): Segment[] {
  const out: Segment[] = [];
  let pos = 0;
  for (const f of readFigures(text)) {
    /*SEG*/
    if (f.start > pos) out.push({ kind: 'text', text: text.slice(pos, f.start) });
    out.push({ kind: 'figure', text: text.slice(f.start, f.end), label: f.label, figure: f });
    pos = f.end;
  }
  if (pos < text.length) out.push({ kind: 'text', text: text.slice(pos) });
  return out;
}

/** A split or a move at `offset` never lands inside a figure: inside one it goes to the figure's start. */
export function snapOutOfFigure(text: string, offset: number): number {
  /*SNAP*/
  for (const f of readFigures(text)) if (offset > f.start && offset < f.end) return f.start;
  return offset;
}

/** The files a Page names through its pictures, once each, in order (Rule B: the sweep reads every `file:<id>` in the row as text, so a picture's own row names it). */
export function filesNamed(text: string): string[] {
  const ids: string[] = [];
  for (const f of readFigures(text)) if (f.id && !ids.includes(f.id)) ids.push(f.id);
  /*FILES*/
  return ids;
}

/** A chart's two column names (F4), or null when it has none saved. */
export function colsOf(f: Figure): [string, string] | null {
  const v = f.attrs.find(([k]) => k === 'cols')?.[1];
  if (v === undefined) return null;
  const i = v.indexOf(',');
  return i < 0 ? null : [dec(v.slice(0, i)), dec(v.slice(i + 1))];
}

/** HER HALF ROWS NEVER LEAVE IN A FILE (FIX; Fable, Dec 24): the chart tab keeps a row with only a name or only a number on the chart's own line, under `half` (store/chartDraft.ts); a file takes the words without it. */
export function withoutHalf(text: string): string {
  if (!text.includes('half=')) return text;
  return readFigures(text).filter((f) => f.attrs.some(([k]) => k === 'half')).reverse().reduce((out, f) => setFigureAttrs(out, f.start, { half: null }) ?? out, text);
}

/** The columns' names as the value `setFigureAttrs` takes for `cols`: each name one line and encoded by itself, the one comma between them as it is written (a comma in a name stays a comma, as `%2C`). */
export const colsValue = (a: string, b: string): string => `${enc(a)},${enc(b)}`;

/**
 * Change a figure's saved facts (F4) and nothing else: the figure that starts at `start`, with `patch` laid over what it already holds (a value of null or '' takes the key off; a key this engine does not know and the patch does not name stays as it stands, in place). Returns the whole new words, or null (nothing changed) when no figure starts there, a key is not 1 to 12 lower-case letters, `fit` is not full, two-thirds or half (or is on a table or a chart), or `cols` is on anything but a chart.
 */
export function setFigureAttrs(text: string, start: number, patch: Readonly<Record<string, string | null>>): string | null {
  const f = readFigures(text).find((x) => x.start === start);
  if (!f) return null;
  const keys = Object.keys(patch);
  if (keys.some((k) => !/^[a-z]{1,12}$/.test(k))) return null;
  if ('fit' in patch && patch.fit && (f.kind !== 'picture' || !(FITS as readonly string[]).includes(patch.fit))) return null;
  if ('cols' in patch && patch.cols && f.kind !== 'chart') return null;
  const next: Attr[] = f.attrs.filter(([k]) => !(k in patch)).map(([k, v]) => [k, v] as Attr);
  for (const k of keys) { const v = patch[k]; if (v !== null && v !== '') next.push([k, v]); }
  const a = attrsOut(next);
  if (a === null) return null;
  const block = text.slice(f.start, f.end);
  let out: string;
  if (f.kind === 'picture') {
    out = makePicture(f.id as string, f.w as number, f.h as number, f.caption, a) as string;
  } else {
    const lines = block.split('\n');
    const had = ATTR_LINE.test(lines[1] ?? '');
    const line = a.length ? [`{${attrText(a)}}`] : [];
    out = [lines[0], ...line, ...lines.slice(had ? 2 : 1)].join('\n');
  }
  return text.slice(0, f.start) + out + text.slice(f.end);
}
