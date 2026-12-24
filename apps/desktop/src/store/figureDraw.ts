// A FIGURE DRAWN WHERE ITS LINES STAND (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 1: "drawn where its lines stand, one closed block"). PURE: lines in, a row's markup out. The page is rows, one per line (store/lineRows.ts), and a row is
// never shorter than one line of the page; so a figure is drawn IN ITS OWN FOOTPRINT. A picture's line is one row, as tall as the picture. A table's or a chart's lines stay as many rows as it has lines, each one line tall; the FIRST row carries the drawing, set
// over all of them, one line to a line of the block (the caption in the opening fence's line, the header in the header's, the divider in the rule's, a row in each row's, the closing fence's line the foot), so nothing below it moves when the figure is drawn.
// EVERY CHARACTER STAYS (the 1:1 law the caret restore stands on): a row's own line is set down in `.md-mark-hidden` (font-size:0, as every hidden mark), inside a non-editable span, so innerText, copy, Find and the saved words are the lines as they were. The drawing is
// spans with NO TEXT: the words are CSS content from data attributes (as the page seam's are, store/seams.ts), so they are in no saved text, copy, search, spelling or count.
import { readFigures, type Figure } from './figures';

/** A figure's block is never longer than this many lines (a longer run of lines is plain lines). */
const BLOCK_MAX = 400;

export interface FigLine {
  /** the figure the line belongs to, read from its own block alone */
  fig: Figure;
  /** which line of the block this is (0: the head, which carries the drawing), and how many lines the block has */
  k: number;
  n: number;
  /** the index of the block's first line in the page's lines */
  from: number;
}

/** The figure line `i` belongs to, or null: a picture's one line, or a line of a table's or chart's closed block. Read with the engine (store/figures.ts), so a block it does not take is plain lines here too. */
export function figureLineAt(lines: readonly string[], i: number): FigLine | null {
  const line = lines[i];
  if (line === undefined) return null;
  if (line.startsWith('![')) {
    const f = readFigures(line);
    return f.length === 1 && f[0].kind === 'picture' && f[0].start === 0 && f[0].end === line.length ? { fig: f[0], k: 0, n: 1, from: i } : null;
  }
  let open = -1;
  for (let j = i, s = 0; j >= 0 && s < BLOCK_MAX; j -= 1, s += 1) {
    const l = lines[j];
    if (l.startsWith('```figure:')) { open = j; break; }
    if (l === '' || (l === '```' && j !== i)) break;
  }
  if (open < 0) return null;
  let close = open + 1;
  while (close < lines.length && close - open < BLOCK_MAX && lines[close] !== '```') close += 1;
  if (close >= lines.length || lines[close] !== '```' || close < i) return null;
  const f = readFigures(lines.slice(open, close + 1).join('\n'));
  return f.length === 1 && f[0].kind !== 'picture' && f[0].start === 0 ? { fig: f[0], k: i - open, n: close - open + 1, from: open } : null;
}

/** The first and last line of the block (or the picture's own line) that line `i` is in, or null: where a change at `i` must be redrawn from and to. */
export function figureBoundsAt(lines: readonly string[], i: number): [number, number] | null {
  const fl = figureLineAt(lines, i);
  return fl ? [fl.from, fl.from + fl.n - 1] : null;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FIT_PERCENT: Record<string, number> = { full: 100, 'two-thirds': 66.667, half: 50 };
const fitOf = (f: Figure): number => FIT_PERCENT[f.attrs.find(([k]) => k === 'fit')?.[1] ?? 'full'] ?? 100;
/** Its own class, not `md-mark-hidden`: the hidden-marks rules (store/hiddenMarksEditing.ts) read that one as marks to step over, and a figure's line is not a mark. */
const hidden = (raw: string): string => `<span class="md-fig-raw">${esc(raw)}</span>`;
const td = (t: string): string => `<span class="md-fig-td" data-t="${esc(t)}"></span>`;

/** The line of drawing for each line of a table's block (the caption's, the saved facts', the header's, the divider's, a row's, the foot's). */
function tableLines(f: Figure, n: number): string {
  const head = f.header ?? [];
  const rows = (f.rows ?? []) as string[][];
  const out: string[] = [`<span class="md-fig-ln md-fig-cap" data-w="Table" data-t="${esc(f.caption)}"></span>`];
  if (n === rows.length + 5) out.push('<span class="md-fig-ln md-fig-facts"></span>');
  out.push(`<span class="md-fig-ln md-fig-tr md-fig-th" style="--c:${head.length}">${head.map(td).join('')}</span>`);
  out.push('<span class="md-fig-ln md-fig-rule"></span>');
  for (const r of rows) out.push(`<span class="md-fig-ln md-fig-tr" style="--c:${head.length}">${r.map(td).join('')}</span>`);
  out.push('<span class="md-fig-ln md-fig-foot"></span>');
  return out.join('');
}

/** A chart's lines, drawn as bars one to a line until the chart drawer stands (FIX's tip 0): the label, a bar by its share of the largest, the number as she typed it. */
function chartLines(f: Figure, n: number): string {
  const rows = (f.rows ?? []) as { label: string; value: number; text: string }[];
  const top = rows.reduce((m, r) => Math.max(m, r.value), 0) || 1;
  const out: string[] = [`<span class="md-fig-ln md-fig-cap" data-w="Figure" data-t="${esc(f.caption)}"></span>`];
  if (n === rows.length + 3) out.push('<span class="md-fig-ln md-fig-facts"></span>');
  for (const r of rows) out.push(`<span class="md-fig-ln md-fig-bar" style="--v:${Math.max(0, Math.min(1, r.value / top)).toFixed(4)}" data-t="${esc(r.label)}" data-v="${esc(r.text)}"><span class="md-fig-fill"></span></span>`);
  out.push('<span class="md-fig-ln md-fig-foot"></span>');
  return out.join('');
}

/** The markup of one row of a figure: `raw` is the line itself. A picture is its one row; a block's first row carries the drawing over its whole footprint and every other row is its line, set down and out of sight. */
export function figureRowHtml(fl: FigLine, raw: string): string {
  const f = fl.fig;
  if (f.kind === 'picture') {
    const ratio = `${f.w ?? 4}/${f.h ?? 3}`;
    const note = f.attrs.find(([k]) => k === 'note')?.[1] ?? '';
    // its caption and its Note under it, drawn from attributes (no text of their own): the box is the picture's own, the words stand below it, as wide as the picture
    // the number is the page's own CSS counter (styles/63-figures.css): worked out in the order the figures stand, never in the words
    const under = `<span class="md-fig md-fig-pcap" contenteditable="false" aria-hidden="true" data-fig="picture" data-w="Figure" style="--fw:${fitOf(f)}%" data-t="${esc(f.caption)}" data-n="${esc(note)}"></span>`;
    return `<span class="md-fig md-fig-picture" contenteditable="false" data-fig="picture" data-file="${esc(f.id ?? '')}" style="--fa:${ratio};--fw:${fitOf(f)}%;background-image:var(--figf-${esc(f.id ?? '')},none)">${hidden(raw)}</span>${under}`;
  }
  if (fl.k > 0) {
    // a table as a book sets it: the line of dashes and the closing fence take no height of their own (the head row carries the rule under it, the last row the rule at the foot), so the block stands n - 2 lines tall (n lines, the caption's the first)
    const zero = f.kind === 'table' && (fl.k === fl.n - 1 || fl.k === (fl.n === ((f.rows ?? []) as unknown[]).length + 5 ? 3 : 2));
    return `<span class="md-fig md-fig-body${zero ? ' md-fig-zero' : ''}" contenteditable="false" data-fig="body">${hidden(raw)}</span>`;
  }
  const art = f.kind === 'table' ? tableLines(f, fl.n) : chartLines(f, fl.n);
  return `<span class="md-fig md-fig-head md-fig-${f.kind}" contenteditable="false" data-fig="${f.kind}" data-lines="${fl.n}" style="--n:${fl.n};--fw:${fitOf(f)}%"><span class="md-fig-art" aria-hidden="true">${art}</span>${hidden(raw)}</span>`;
}

/** BACKSPACE AND DELETE AT A FIGURE'S EDGE (Fable's brief, tip 1: "one closed block, to the caret, to Undo"). A figure leaves as ONE: Backspace at the start of the line right below it, Delete at the end of the line right above it, or either key with the figure's lines
 *  (exactly) selected, takes all of its lines and one line break, and the caret stands where they were. Anything else is null, for the browser's own edit. Plain offsets, as the editor reads them. */
export function figureKeyRemoval(text: string, anchor: number, focus: number, key: 'Backspace' | 'Delete'): { text: string; caret: number } | null {
  if (!text.includes('```figure:') && !text.includes('![')) return null;
  const lines = text.split('\n');
  const starts: number[] = [];
  let pos = 0;
  for (const l of lines) { starts.push(pos); pos += l.length + 1; }
  const lineAt = (p: number): number => { let i = 0; while (i + 1 < lines.length && starts[i + 1] <= p) i += 1; return i; };
  const lo = Math.min(anchor, focus), hi = Math.max(anchor, focus);
  let b: [number, number] | null = null;
  if (lo !== hi) {
    const x = figureBoundsAt(lines, lineAt(lo));
    if (x && starts[x[0]] === lo && starts[x[1]] + lines[x[1]].length === hi) b = x;
  } else {
    const i = lineAt(lo);
    if (key === 'Backspace' && i > 0 && lo === starts[i]) { const x = figureBoundsAt(lines, i - 1); if (x && x[1] === i - 1) b = x; }
    if (key === 'Delete' && i + 1 < lines.length && lo === starts[i] + lines[i].length) { const x = figureBoundsAt(lines, i + 1); if (x && x[0] === i + 1) b = x; }
  }
  if (!b) return null;
  const s = starts[b[0]], e = starts[b[1]] + lines[b[1]].length;
  return b[0] > 0 ? { text: text.slice(0, s - 1) + text.slice(e), caret: s - 1 } : { text: text.slice(e + 1), caret: 0 };
}

/** WHERE A CARET OR A SELECTION'S END GOES OFF A FIGURE (the closed block, to the caret and to select): the figure's lines are never a place to type. A caret on them goes to the line before when it was moving back and to the line after when it was moving on; an end of a
 *  selection on them goes out to the figure's own edge, the first end to its start and the last to its end, so a selection takes a figure whole or not at all. `from` is where the caret was last (null: unknown, moving on). Plain offsets. Returns null when nothing moves. */
export function figureSnap(text: string, anchor: number, focus: number, from: number | null): { anchor: number; focus: number } | null {
  if (!text.includes('```figure:') && !text.includes('![')) return null;
  const lines = text.split('\n');
  const starts: number[] = [];
  let pos = 0;
  for (const l of lines) { starts.push(pos); pos += l.length + 1; }
  const lineAt = (p: number): number => { let i = 0; while (i + 1 < lines.length && starts[i + 1] <= p) i += 1; return i; };
  const edge = (p: number): [number, number] | null => { const b = figureBoundsAt(lines, lineAt(p)); return b ? [starts[b[0]], starts[b[1]] + lines[b[1]].length] : null; };
  if (anchor === focus) {
    let p = focus;
    const forward = from === null || focus >= from;
    for (let guard = 0; guard < 64; guard += 1) {
      const f = edge(p);
      if (!f) break;
      const before = f[0] > 0 ? f[0] - 1 : null, after = f[1] < text.length ? f[1] + 1 : null;
      const to = forward ? (after ?? before) : (before ?? after);
      if (to === null) return null;
      p = to;
    }
    return p === focus ? null : { anchor: p, focus: p };
  }
  const lo = Math.min(anchor, focus), hi = Math.max(anchor, focus);
  const a = edge(lo), z = edge(hi);
  const nlo = a ? a[0] : lo, nhi = z ? z[1] : hi;
  if (nlo === lo && nhi === hi) return null;
  return anchor <= focus ? { anchor: nlo, focus: nhi } : { anchor: nhi, focus: nlo };
}

/** FREE WRITE (Fable, Dec 23, 7:35 pm: "one quiet line, 'Table 1. Cargo landed, by port', and never a place to type"). A run's words and its html, line for line (the lines joined by a newline, as the page's runs are): a figure's lines are put in ONE quiet line whose own words are
 *  its label and caption, drawn from attributes (the number is the page's CSS counter), and its lines, newlines and all, are set down in it out of sight, so every character stays and nothing in it can be typed in. Anything else, and any run with no figure, is returned as it came. */
export function quietFigures(text: string, html: string): string {
  if (!text.includes('```figure:') && !text.includes('![')) return html;
  const lines = text.split('\n'), hl = html.split('\n');
  if (lines.length !== hl.length) return html;
  const out: string[] = [];
  for (let i = 0; i < lines.length;) {
    const fl = lines[i] ? figureLineAt(lines, i) : null;
    if (fl && fl.k === 0) {
      const raw = lines.slice(i, i + fl.n).join('\n');
      out.push(`<span class="md-fig md-fig-quiet md-fig-quiet--${fl.fig.kind === 'table' ? 'table' : 'figure'}" contenteditable="false" data-w="${fl.fig.kind === 'table' ? 'Table' : 'Figure'}" data-t="${esc(fl.fig.caption)}">${hidden(raw)}</span>`);
      i += fl.n;
    } else { out.push(hl[i]); i += 1; }
  }
  return out.join('\n');
}
