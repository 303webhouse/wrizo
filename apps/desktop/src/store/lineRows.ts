// each logical line is its own inline-block row (`wz-row`, contain: layout style) with the '\n' left between rows, so textContent, innerText and copied text are byte-identical to one block while a keystroke lays out one row [lineRows §1]
// a long page holds its rows in chunks (`wz-chunk`), one more inline-block around them and nothing else: see [lineRows §3] below
import { isStoryKind, storyRead } from './storyDocs';
import { decorateLineForCard, EOF_GUARD, HAS_NUMBER, readEditorPlainText } from './draftDecoration';
import { listNumbers, readLead } from './markRuns';
import { outlineNumbers, outlineRows } from './outlineText';
import { joinCuts, moveSeams, placeSeams, SEAM } from './seams';
import { paintRow, type Piece } from './markDraw';
import { figureBoundsAt, figureLineAt, figureRowHtml, figureSnap } from './figureDraw';
import { turnOf, verseNumbers } from './verse';
import { applyFigureFiles } from './figureFiles';

export interface Rows {
  el: HTMLElement;
  lines: string[];
  starts: number[];
  /** One element per line; null for a row a native edit made dirty (its DOM is the browser's until the next writeRows). */
  rows: (HTMLElement | null)[];
  text: string;
  /** The line whose row was last decorated with a caret (a revealable lead token shows while the caret touches it), or -1. */
  revealLine: number;
  /** Rows a native edit mutated and the map no longer describes: [a, b] inclusive, in CURRENT line indices, or null. */
  dirty: { a: number; b: number } | null;
  /** True while the DOM may differ from the rows map (composition, or a native edit not yet re-rendered): fast paths stand down. */
  stale: boolean;
  /** The selection's lines when the pending native edit began (beforeinput / compositionstart). */
  hint: { a: number; b: number } | null;
  /** A native edit that touched ONE row and left its structure as it was (the row element still in place between its separators):
   *  that row is KEPT, and writeRows rewrites it only if its live markup differs from what it should be. */
  keep: number | null;
  /** PAGE TEMPLATES: the Outline's number / level attributes are on some rows (so a lens that goes off knows to clear them). */
  lensDrawn: boolean;
  /** THE VERSE PAGE: line numbers are on some rows (so numbers switched off are cleared). */
  verseDrawn?: boolean;
  turnDrawn?: boolean;
  storyDrawn?: boolean;
  /** N-1: some row carries a counted number (so a page that stopped being a list knows to look once more). */
  /** the rows that wore a counted number the last time it was drawn: the next draw visits these and the rows that have a number now, and no other (N-1, Fable's 9:10 pm 5) */
  numberedRows: HTMLElement[];
  /** A LONG page's rows stand in chunks of about this many (0: a short page, its rows the editor's own children). Set at mount, or at a pause once the page has grown long. */
  chunk: number;
  /** when a page is chunked (how many rows), and how big a chunk is */
  rule: { at: number; size: number };
  /** the pause's timer for evening the chunks out (null: none waiting), and whether an input method is composing */
  tidy: number | null;
  composing: boolean;
}

// LONG PAGES [lineRows §3] (FIX, Dec 23; Nick: "yes, build it"). Every row in one block meant every key lay out the whole page's line of boxes: at 50,000 words the browser spent 15 ms a key, 4 with
// the rows held in chunks. A chunk is an inline-block as wide as the editor around some rows and the '\n' between them; chunks have a '\n' between them as rows do. So the text, innerText, copy and the
// browser's own editing read what they read before; only "a row is the editor's own child" is no longer so. A short page is exactly as it was. `window.__wzChunk` lets a check set the two numbers.
const CHUNK_AT = 400, CHUNK = 128;
declare global { interface Window { __wzChunk?: { at: number; size: number } | null } }
const isChunk = (n: Node | null | undefined): n is HTMLElement => !!n && n.nodeType === 1 && (n as HTMLElement).classList.contains('wz-chunk');
const isRow = (n: Node | null | undefined): n is HTMLElement => !!n && n.nodeType === 1 && (n as HTMLElement).classList.contains('wz-row');
/** The rows in order, chunked or not, of the editor (or of one chunk). Its children and a chunk's, and nothing below them: a selector goes through every word of a Free Write page, which has no rows, at each key that asks (Fable, Dec 24). */
export function rowsIn(el: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
    if (isRow(c)) out.push(c);
    else if (isChunk(c)) for (let r = c.firstElementChild; r; r = r.nextElementSibling) if (isRow(r)) out.push(r);
  }
  return out;
}
/** Whether `n` holds rows: the editor itself, or one of its chunks. */
export const holdsRows = (el: Element, n: Node | null | undefined): boolean => !!n && (n === el || (isChunk(n) && n.parentNode === el));
// the next thing in the text after `n`, a row or a separator, stepping into and out of chunks
function nextInOrder(el: HTMLElement, n: Node | null): Node | null {
  let x: Node | null = n ? n.nextSibling ?? (n.parentNode !== el ? n.parentNode?.nextSibling ?? null : null) : el.firstChild;
  while (isChunk(x)) x = x.firstChild ?? x.nextSibling;
  return x;
}
// the last row before `n` in the text, or null
function rowBefore(el: HTMLElement, n: Node): HTMLElement | null {
  let host: Node | null = n.parentNode;
  let p: Node | null = n.previousSibling;
  for (;;) {
    for (; p; p = p.previousSibling) {
      if (isRow(p)) return p;
      if (isChunk(p)) { const rs = p.querySelectorAll<HTMLElement>(':scope > .wz-row'); if (rs.length) return rs[rs.length - 1]!; }
    }
    if (!host || host === el) return null;
    p = host.previousSibling;
    host = host.parentNode;
  }
}
// the separator before (after) a row, which for a chunk's first (last) row stands outside the chunk
const sepBeside = (row: HTMLElement, side: 'previousSibling' | 'nextSibling'): Node | null => row[side] ?? (isChunk(row.parentNode) ? row.parentNode[side] : null);
// AT HER PAUSE, NEVER IN A KEY (Fable's (i)): an edit leaves its new rows in the chunk it met, however big that makes it; 0.7 s after her last write the chunks are made and evened out, and the
// caret is put back where it was. A composition or a selection she is holding waits for the next pause.
const PAUSE = 700;
// A FIGURE'S BLOCK STANDS WHOLE IN ONE CHUNK (Fable, Dec 23, 7:59 pm; store/figureDraw.ts: a block's first row draws over all of its rows): no chunk begins on a line inside one
const insideBlock = (lines: readonly string[], i: number): boolean => { const b = lines[i] === undefined ? null : figureBoundsAt(lines, i); return !!b && b[0] < i; };
// where to part `n` rows that begin at line `from`: near equal parts of about `size`, each edge run on past the end of a block it would fall in
function partsOf(lines: readonly string[], from: number, n: number, size: number): number[] {
  const parts = Math.max(1, Math.ceil(n / size)), per = Math.ceil(n / parts);
  const at = [0];
  for (let p = 1; p < parts; p++) {
    let c = Math.max(p * per, at[at.length - 1]! + 1);
    while (c < n && insideBlock(lines, from + c)) c++;
    if (c < n && c > at[at.length - 1]!) at.push(c);
  }
  return at;
}
// a chunk an edit left beginning inside a block gives the block's rows back to the chunk it began in
function keepBlocks(R: Rows): void {
  const all = chunksOf(R.el);
  let from = 0;
  for (let c = 0; c < all.length; c++) {
    const chunk = all[c]!;
    if (c > 0 && chunk.parentNode === R.el && insideBlock(R.lines, from)) {
      let prev: Node | null = chunk.previousSibling;
      while (prev && !isChunk(prev)) prev = prev.previousSibling;
      const end = figureBoundsAt(R.lines, from)![1];
      for (let n = end - from + 1; prev && n > 0 && chunk.firstElementChild; n--) {
        const row = chunk.firstElementChild;
        prev.appendChild(document.createTextNode('\n'));
        prev.appendChild(row);
        from++;
        if (chunk.firstChild && chunk.firstChild.nodeType === 3) chunk.firstChild.remove();
      }
      if (!chunk.firstElementChild) { if (chunk.previousSibling && chunk.previousSibling.nodeType === 3) chunk.previousSibling.remove(); chunk.remove(); }
    }
    from += chunk.childElementCount;
  }
}
// whether any chunk begins inside a block (only a page with a figure is walked)
function blockCut(R: Rows): boolean {
  if (!R.text.includes('```figure:')) return false;
  let from = 0;
  return chunksOf(R.el).some((c, i) => { const cut = i > 0 && insideBlock(R.lines, from); from += c.childElementCount; return cut; });
}
const chunksOf = (el: HTMLElement): HTMLElement[] => Array.from(el.children).filter(isChunk) as HTMLElement[];
function uneven(R: Rows): boolean {
  if (!R.chunk) return R.lines.length > R.rule.at;
  const all = chunksOf(R.el);
  return all.some((c) => c.childElementCount > R.chunk * 1.5 || (all.length > 1 && c.childElementCount < R.chunk / 2)) || blockCut(R);
}
function tidyLater(R: Rows): void {
  if (R.tidy !== null) window.clearTimeout(R.tidy);
  R.tidy = window.setTimeout(() => tidyRows(R), PAUSE);
}
// a short page that has grown long: its rows are wrapped where they stand
function wrapRows(R: Rows): void {
  const { el } = R;
  const rows = rowsIn(el);
  const at = partsOf(R.lines, 0, rows.length, R.chunk);
  for (let p = 0; p < at.length; p++) {
    const fresh = document.createElement('span');
    fresh.className = 'wz-chunk';
    el.insertBefore(fresh, rows[at[p]!]!);
    const last = rows[(at[p + 1] ?? rows.length) - 1]!;
    for (let n: Node | null = rows[at[p]!]!; n;) { const after: Node | null = n.nextSibling; fresh.appendChild(n); if (n === last) break; n = after; }
  }
}
function tidyRows(R: Rows): void {
  R.tidy = null;
  const { el } = R;
  if (ROWS.get(el) !== R || !el.isConnected) return;
  const sel = window.getSelection();
  const node = sel && sel.rangeCount ? sel.anchorNode : null;
  const inside = !!node && el.contains(node);
  if (R.composing || R.stale || (inside && !sel!.isCollapsed)) { tidyLater(R); return; }
  if (!uneven(R)) return;
  const off = inside ? sel!.anchorOffset : 0;
  const at = inside ? rowsOffsetOf(R, node!, off) : null;
  if (!R.chunk) { R.chunk = R.rule.size; wrapRows(R); }
  else for (const c of chunksOf(el)) balance(R, c);
  keepBlocks(R);
  // the caret back at the very point it held, where that point still stands
  if (at !== null) {
    if (node!.isConnected && el.contains(node!) && off <= (node!.nodeType === 3 ? (node as Text).length : node!.childNodes.length)) sel!.collapse(node!, off);
    else placeRowsCaret(R, Math.min(at, R.text.length));
  }
  verifyRows(R);
}

const chunkHtml = (rows: string[], size: number, lines: readonly string[]): string => {
  const at = partsOf(lines, 0, rows.length, size);
  return at.map((from, p) => `<span class="wz-chunk">${rows.slice(from, at[p + 1] ?? rows.length).join('\n')}</span>`).join('\n');
};
// keep a chunk near its size, by MOVING its rows (never remaking them: a row keeps its marks and its page seam): a small one joins its neighbour, a large one is parted. Only ever at her pause (tidy)
function balance(R: Rows, chunk: HTMLElement): void {
  const { el, chunk: size } = R;
  if (chunk.parentNode !== el) return;
  const rowCount = (c: HTMLElement) => c.childElementCount;   // a chunk's elements are its rows; the separators are text
  const beside = (c: HTMLElement, side: 'previousSibling' | 'nextSibling'): HTMLElement | null => { let n = c[side]; while (n && !isChunk(n)) n = n[side]; return n as HTMLElement | null; };
  if (rowCount(chunk) < size / 2) {
    const after = beside(chunk, 'nextSibling'), before = after ? null : beside(chunk, 'previousSibling');
    if (after) {
      after.insertBefore(document.createTextNode('\n'), after.firstChild);
      while (chunk.lastChild) after.insertBefore(chunk.lastChild, after.firstChild);
      while (chunk.nextSibling && chunk.nextSibling !== after) chunk.nextSibling.remove();
      chunk.remove();
      chunk = after;
    } else if (before) {
      before.appendChild(document.createTextNode('\n'));
      while (chunk.firstChild) before.appendChild(chunk.firstChild);
      while (chunk.previousSibling && chunk.previousSibling !== before) chunk.previousSibling.remove();
      chunk.remove();
      chunk = before;
    }
  }
  const rows = Array.from(chunk.querySelectorAll<HTMLElement>(':scope > .wz-row'));
  if (rows.length <= size * 1.5) return;
  const at = partsOf(R.lines, R.rows.indexOf(rows[0]!), rows.length, size);
  for (let p = at.length - 1; p >= 1; p--) {
    const fresh = document.createElement('span');
    fresh.className = 'wz-chunk';
    for (let n: Node | null = rows[at[p]!]!; n;) { const after: Node | null = n.nextSibling; fresh.appendChild(n); n = after; }
    if (chunk.lastChild && chunk.lastChild.nodeType === 3) chunk.lastChild.remove();   // the '\n' that now stands between the two chunks
    el.insertBefore(fresh, chunk.nextSibling);
    el.insertBefore(document.createTextNode('\n'), fresh);
  }
}

// What was last WRITTEN into each row, compared instead of the row's innerHTML: the browser's serialisation of our string is not
// guaranteed to be byte-identical to it (draftDecoration.ts's lastDecorated, for the same reason), and a false 'changed' would
// rewrite the caret's row on every caret move.
const written = new WeakMap<HTMLElement, string>();
const writeRow = (row: HTMLElement, html: string) => { if (written.get(row) !== html) { row.innerHTML = html; written.set(row, html); return true; } return false; };

const ROWS = new WeakMap<HTMLElement, Rows>();
const GUARD_HTML = `<span class="md-eof-guard" aria-hidden="true">${EOF_GUARD}</span>`;

/** The rows attached to `el`, if this editor uses them. */
export function rowsFor(el: HTMLElement): Rows | undefined { return ROWS.get(el); }
/** The rows, only when the map can be trusted right now. */
function liveRows(el: HTMLElement): Rows | undefined { const R = ROWS.get(el); return R && !R.stale ? R : undefined; }

function recomputeStarts(R: Rows, from = 0): void {
  const { lines, starts } = R;
  starts.length = lines.length;
  let p = from === 0 ? 0 : starts[from - 1] + lines[from - 1].length + 1;
  for (let i = from; i < lines.length; i++) { starts[i] = p; p += lines[i].length + 1; }
}

/** The line holding plain offset `p` (a line's END belongs to it; the next line starts one past its '\n'). */
export function lineOf(R: Rows, p: number): number {
  const { starts } = R;
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= p) lo = mid; else hi = mid - 1; }
  return lo;
}

// N-1: a numbered line's counted number depends on the lines ABOVE it, so a row cannot know it from its own text. It is worked out from the run the line is in (and, for a list that carries on, the list above): the cost is the length of those runs, and nothing at all for a line that is not numbered.
const isNumbered = (line: string): boolean => line.includes('#') && readLead(line, { lists: true }).tokens.some((t) => t.kind === 'number');
const carries = (line: string): boolean => readLead(line, { lists: true }).tokens.some((t) => t.kind === 'number' && t.list?.carry === true);
export function numberLabelAt(lines: readonly string[], i: number): string | null {
  const line = lines[i] ?? '';
  if (!isNumbered(line)) return null;
  const runStart = (from: number): number => { let j = from; while (j > 0 && isNumbered(lines[j - 1])) j--; return j; };
  let j = runStart(i);
  // a list that carries on from the one above counts from where that one ended, so the window reaches back through every list it carries on from
  while (carries(lines[j])) {
    let k = j - 1;
    while (k >= 0 && !isNumbered(lines[k])) k--;
    if (k < 0) break;
    j = runStart(k);
  }
  return listNumbers(lines.slice(j, i + 1))[i - j]?.label ?? null;
}
const rowHtml = (lines: string[], i: number, local: number | null) => decorateLineForCard(lines[i] ?? '', local, numberLabelAt(lines, i));
// The trailing empty line is where Enter leaves the caret. The guard has to be IN that row: after the row, Chrome draws it at the right margin.
// HER MARKS (store/markDraw.ts): where a painter is set for an editor, each row's html carries its marks as spans, the way bold is carried; a row no mark touches is exactly what it was
type RowPaint = (start: number, len: number) => Piece[];
const PAINT = new WeakMap<HTMLElement, RowPaint>();
/** The marks painter of an editor (null: none). Set BEFORE mountRows, which draws the first rows with it. */
export function setRowPaint(el: HTMLElement, fn: RowPaint | null): void { if (fn) PAINT.set(el, fn); else PAINT.delete(el); }
const lineHtml = (lines: string[], i: number, local: number | null, R?: Rows) => {
  // A FIGURE'S LINE is drawn where it stands (store/figureDraw.ts): no caret reveal, no marks, no guard; its own line is in the row, out of sight, so the words are as they were
  const fl = lines[i] ? figureLineAt(lines, i) : null;
  if (fl) return figureRowHtml(fl, lines[i]);
  let body = rowHtml(lines, i, local);
  const paint = R ? PAINT.get(R.el) : undefined;
  if (paint) { const pcs = paint(R!.starts[i], (lines[i] ?? '').length); if (pcs.length) body = paintRow(body, pcs); }
  return i === lines.length - 1 && lines.length > 1 && lines[i] === '' ? body + GUARD_HTML : body;
};
// no content-visibility here: a skipped row carries no text for innerText, Ctrl+End left the caret off screen, and the way-back restored scroll over estimated rows [lineRows §2]
const rowSpan = (html: string) => `<span class="wz-row">${html}</span>`;
/** PAGE BREAKS: the markup row `i` of `lines` carries with no caret, so the hidden letter page (store/pageMeasure.ts) lays out the very rows the editor draws. */
export function rowMarkupFor(lines: string[], i: number): string { const t = turnMark(lines[i] ?? ''); return t ? `<span class="wz-row" data-turn="${t}">${lineHtml(lines, i, null)}</span>` : rowSpan(lineHtml(lines, i, null)); }

const localCaret = (R: Rows, i: number, caret: number | null) => {
  if (caret === null) return null;
  const l = caret - R.starts[i];
  return l >= 0 && l <= R.lines[i].length ? l : null;
};

/** A row's markup as it was written: its seam (store/seams.ts) set aside. */
function markupOf(row: HTMLElement): string {
  if (!row.getElementsByClassName(SEAM).length) return row.innerHTML;
  const c = row.cloneNode(true) as HTMLElement;
  for (const e of Array.from(c.getElementsByClassName(SEAM))) e.remove();
  joinCuts(c);
  return c.innerHTML;
}

// an input method at work: its own text node must not be moved under it
const HEARD = new WeakSet<HTMLElement>();
function hearComposition(el: HTMLElement): void {
  if (HEARD.has(el) || typeof el.addEventListener !== 'function') return;   // a stand-in editor (a check) hears nothing
  HEARD.add(el);
  el.addEventListener('compositionstart', () => { const R = ROWS.get(el); if (R) R.composing = true; });
  el.addEventListener('compositionend', () => { const R = ROWS.get(el); if (R) R.composing = false; });
}

/** Render the whole page as rows (mount, and the recovery path). The caret is placed by the caller. */
export function mountRows(el: HTMLElement, text: string, caret: number | null): Rows {
  const lines = text.split('\n');
  const rule = (typeof window !== 'undefined' && window.__wzChunk) || { at: CHUNK_AT, size: CHUNK };
  const R: Rows = { el, lines, starts: [], rows: [], text, revealLine: -1, dirty: null, stale: false, hint: null, keep: null, lensDrawn: false, numberedRows: [], chunk: lines.length > rule.at ? rule.size : 0, rule, tidy: null, composing: false };
  recomputeStarts(R);
  const at = caret === null ? -1 : lineOf(R, caret);
  const bodies = lines.map((l, i) => lineHtml(lines, i, i === at ? localCaret(R, i, caret) : null, R));
  if (R.chunk) el.innerHTML = chunkHtml(bodies.map(rowSpan), R.chunk, lines);
  else el.innerHTML = bodies.map(rowSpan).join('\n');
  R.rows = R.chunk ? rowsIn(el) : [...el.children].filter((c) => c.classList.contains('wz-row')) as HTMLElement[];
  R.rows.forEach((row, i) => written.set(row!, bodies[i]!));
  R.revealLine = at;
  hearComposition(el);
  ROWS.set(el, R);
  applyOutlineLens(R);
  applyVerseLens(R);
  applyTurnLens(R);
  applyStoryLens(R);
  applyListNumbers(R);
  placeSeams(el, R.rows, R.starts);
  verifyRows(R);
  applyFigureFiles(R.el, R.text);   // the pictures the page names (store/figureFiles.ts)
  return R;
}

// PAGE TEMPLATES - THE OUTLINE LENS (docs/plans/page-templates.md section 1). While the editor carries data-template="outline", every ROW element wears its derived number and
// effective level as data attributes (store/outlineText.ts: the one place the levels and numbers are derived, never stored). They are attributes on the row ELEMENT, not
// markup inside it, on purpose: `written` (what each row was last given) and the kept-row compare read innerHTML, so the lens never makes a typed letter's row look changed;
// and the number is drawn by CSS ::before from the attribute, so it is in no text. A number depends on the rows above it, so this runs over every row after each write
// (a Tab changes the numbers of rows whose own text did not change, and writeRows rewrites only what changed); it touches an attribute only when it differs, and it does
// nothing at all on a page that is not an Outline. Cheap by construction: an outline is a short document.
export function applyOutlineLens(R: Rows): void {
  if (R.el.dataset.template !== 'outline') {
    if (R.lensDrawn) { for (const row of R.rows) if (row) { delete row.dataset.ol; delete row.dataset.lvl; } R.lensDrawn = false; }
    return;
  }
  const rows = outlineRows(R.text);
  const nums = outlineNumbers(rows);
  R.rows.forEach((row, i) => {
    if (!row || !rows[i]) return;
    const lvl = String(rows[i].level);
    if (row.dataset.ol !== nums[i]) row.dataset.ol = nums[i];
    if (row.dataset.lvl !== lvl) row.dataset.lvl = lvl;
  });
  R.lensDrawn = true;
}

/** THE VERSE PAGE (store/verse.ts): while the editor carries data-verse-numbers, every fifth of her lines wears its number as an attribute on its row, drawn in the margin by CSS, so it is in no text and no
 *  typed letter's row looks changed (the Outline lens's own reasons). It touches an attribute only where it differs, and does nothing at all on any other page. */
export function applyVerseLens(R: Rows): void {
  if (R.el.dataset.verseNumbers !== 'on') {
    if (R.verseDrawn) { for (const row of R.rows) if (row) delete row.dataset.verse; R.verseDrawn = false; }
    return;
  }
  const nums = verseNumbers(R.text);
  R.rows.forEach((row, i) => {
    if (!row) return;
    const want = nums[i] == null ? undefined : String(nums[i]);
    if (row.dataset.verse === want) return;
    if (want === undefined) delete row.dataset.verse; else row.dataset.verse = want;
  });
  R.verseDrawn = true;
}

/** A LONG LINE OF VERSE TURNS OVER half an inch in (store/verse.ts turnOf; the poem's own page alone, `data-verse-turn`): the row of a stepped line says how many steps, and a row that is no line of verse says "no";
 *  a plain line says nothing, and the stylesheet hangs it. An attribute on the row, touched only where it differs, for the Outline lens's own reasons. */
const turnMark = (line: string): string => { const n = turnOf(line); return n === null ? (line.trim() ? 'no' : '') : n ? String(Math.min(n, 9)) : ''; };
export function applyTurnLens(R: Rows): void {
  if (R.el.dataset.verseTurn === undefined) {
    if (R.turnDrawn) { for (const row of R.rows) if (row) delete row.dataset.turn; R.turnDrawn = false; }
    return;
  }
  R.rows.forEach((row, i) => {
    if (!row) return;
    const want = turnMark(R.lines[i] ?? '');
    if ((row.dataset.turn ?? '') === want) return;
    if (want) row.dataset.turn = want; else delete row.dataset.turn;
  });
  R.turnDrawn = true;
}

/** AN IN-WORLD DOCUMENT (PRESETS-B; store/storyDocs.ts): while the editor carries data-template="letter" or "newspaper", every row wears its place in the document as an attribute, dressed by
 *  styles/68-story-docs.css, and the places still empty are asked under her words from the host's data-q-* (never in her text). Nothing on any other page; an attribute is touched only where it differs. */
export function applyStoryLens(R: Rows): void {
  const kind = R.el.dataset.template;
  if (!isStoryKind(kind)) {
    if (R.storyDrawn) { for (const row of R.rows) if (row) delete row.dataset.role; delete R.el.dataset.ask; R.storyDrawn = false; }
    return;
  }
  const { roles, missing } = storyRead(kind, R.text);
  R.rows.forEach((row, i) => {
    if (!row) return;
    const want = roles[i] ?? undefined;
    if (row.dataset.role === want) return;
    if (want === undefined) delete row.dataset.role; else row.dataset.role = want;
  });
  const ask = missing.map((m) => R.el.dataset[`q${m[0]!.toUpperCase()}${m.slice(1)}`] ?? '').filter(Boolean).join('\n');
  if ((R.el.dataset.ask ?? '') !== ask) R.el.dataset.ask = ask;
  R.storyDrawn = true;
}

/** N-1: after a write, a numbered row below the changed lines may need a different counted number though its own text did not change (a line inserted above, a list that ended). Only the number's attribute is set (the row's words, its caret and its markup are untouched), and only where it differs; a page with no numbered line costs one look. */
export function applyListNumbers(R: Rows): void {
  if (!HAS_NUMBER.test(R.text) && R.numberedRows.length === 0) return;
  const nums = listNumbers(R.lines);
  const now: HTMLElement[] = [];
  const draw = (row: HTMLElement | undefined, want: string | null): void => {
    if (!row) return;
    const span = row.querySelector<HTMLElement>('.md-number');
    if (!span) return;
    if (want === null) { if (span.hasAttribute('data-n')) span.removeAttribute('data-n'); }
    else { if (span.getAttribute('data-n') !== want) span.setAttribute('data-n', want); now.push(row); }
  };
  // the rows that have a number now ...
  const had = new Set(R.numberedRows);
  nums.forEach((n, i) => { if (n) { const row = R.rows[i]; if (row) had.delete(row); draw(row, n.label); } });
  // ... and the ones that had one last time and no longer do (a row that is gone from the page is only forgotten)
  for (const row of had) if (row.isConnected) draw(row, null);
  R.numberedRows = now;
}

/** The host switched a page's template under a mounted editor (the picker): draw or clear the lens now, without waiting for the next write. */
export function refreshLens(el: HTMLElement): void { const R = ROWS.get(el); if (R) { applyOutlineLens(R); applyVerseLens(R); applyTurnLens(R); applyStoryLens(R); } }

export function detachRows(el: HTMLElement): void { const R = ROWS.get(el); if (R && R.tidy !== null) window.clearTimeout(R.tidy); ROWS.delete(el); }

// Replace OLD lines [a, b] (inclusive) with `mid`, in the model and the DOM. Everything strictly between row a-1 and row b+1 is
// removed and rebuilt (the separators on both sides included), so whatever a native edit left there - a character typed into a
// separator, a merged text node - is gone.
function replaceRegion(R: Rows, a: number, b: number, mid: string[], caret: number | null): void {
  const { el } = R;
  const L = R.lines.length;
  const prev = a > 0 ? R.rows[a - 1] : null;
  const next = b < L - 1 ? R.rows[b + 1] : null;
  R.lines.splice(a, b - a + 1, ...mid);
  recomputeStarts(R, a);
  const inner = mid.map((l, k) => lineHtml(R.lines, a + k, localCaret(R, a + k, caret), R));
  const range = document.createRange();
  if (prev) range.setStartAfter(prev); else range.setStart(el, 0);
  if (next) range.setEndBefore(next); else range.setEnd(el, el.childNodes.length);
  range.deleteContents();
  // on a long page the new rows go into the chunk of the row before them (else of the row after); the deletion left the two rows' chunks standing side by side with nothing between
  const rows = inner.map(rowSpan).join('\n');
  const whole = R.chunk && !prev && !next;
  const html = whole ? chunkHtml(inner.map(rowSpan), R.chunk, R.lines) : (prev ? '\n' : '') + rows + (next && (!R.chunk || !prev || !isChunk(next.parentNode) || prev.parentNode === next.parentNode) ? '\n' : '');
  if (R.chunk && !whole) {
    if (prev) range.setStartAfter(prev); else range.setStartBefore(next!);
    range.collapse(true);
  }
  const frag = range.createContextualFragment(html);
  const fresh = Array.from(frag.querySelectorAll<HTMLElement>('.wz-row'));
  range.insertNode(frag);
  fresh.forEach((row, k) => written.set(row, inner[k]));
  R.rows.splice(a, b - a + 1, ...fresh);
  if (R.chunk && !whole) {
    const first = prev?.parentNode as HTMLElement | undefined, last = next?.parentNode as HTMLElement | undefined;
    if (first && first !== last && isChunk(last)) el.insertBefore(document.createTextNode('\n'), last);
  }
}

/** Make the page show `text` with the caret at `caret` (plain offsets): only the lines that changed, the rows a native edit left
 *  dirty, and the rows whose caret reveal moves are rewritten. `revealAt` is the offset that decides the reveal (null: none, as for
 *  a selection the formatter leaves on its result). Returns false when no rows are attached (the caller takes today's path). */
export function writeRows(el: HTMLElement, text: string, caret: number | null, revealAt: number | null = caret): boolean {
  const R = ROWS.get(el);
  if (!R) return false;
  const old = R.text;
  const oldL = R.lines.length;
  // the changed lines, in OLD indices: a common prefix of whole lines, then a common suffix of whole lines (positions shifted by the
  // length change), without splitting the unchanged rest of the page
  let a = 0;
  while (a < oldL - 1 && text.startsWith(R.lines[a], R.starts[a]) && text.charCodeAt(R.starts[a] + R.lines[a].length) === 10) a++;
  const delta = text.length - old.length;
  let b = oldL - 1;
  const prefixEnd = R.starts[a];   // where line a starts, in both texts
  while (b > a) {
    const s = R.starts[b] + delta;
    const len = R.lines[b].length;
    if (s - 1 < prefixEnd) break;
    if (text.charCodeAt(s - 1) !== 10 || !text.startsWith(R.lines[b], s) || (b === oldL - 1 ? s + len !== text.length : text.charCodeAt(s + len) !== 10)) break;
    b--;
  }
  const unchanged = text === old;
  let touched = '';   // the words written this time, for the pictures they name (store/figureFiles.ts)
  // A FIGURE'S ROWS ARE REDRAWN AS ONE (store/figureDraw.ts): the first row of a block draws all of it, so a change to any of its lines takes the whole block, in the old lines and in the new
  if (!unchanged && (old.includes('```figure:') || text.includes('```figure:'))) {
    const fresh = text.split('\n');
    const dL = fresh.length - oldL;
    const bNew = Math.min(fresh.length - 1, Math.max(a, b + dL));
    const lo = Math.min(figureBoundsAt(R.lines, a)?.[0] ?? a, figureBoundsAt(fresh, a)?.[0] ?? a);
    const hiOld = Math.max(figureBoundsAt(R.lines, b)?.[1] ?? b, (figureBoundsAt(fresh, bNew)?.[1] ?? bNew) - dL);
    if (lo < a || hiOld > b) {
      a = lo; b = Math.min(oldL - 1, hiOld);
    }
  }
  // A KEPT row (a native edit inside one row, its structure intact - lineRows.readNativeEdit): compare its live markup with what it
  // should be, and rewrite it only if they differ. A typed letter in a plain stretch is already exactly right in the DOM, so the page is
  // neither parsed nor re-laid out by us, and the caret the browser placed is left where it is - no caret write, so no forced layout
  // (the profile's trace: one of the two full layouts per key was forced by placing the caret).
  let keptAsIs = false;
  if (unchanged && R.dirty && R.keep !== null && R.dirty.a === R.keep && R.dirty.b === R.keep && R.rows[R.keep]) {
    const i = R.keep;
    const row = R.rows[i]!;
    const atK = revealAt === null ? -1 : lineOf(R, revealAt);
    const want = lineHtml(R.lines, i, i === atK ? localCaret(R, i, revealAt) : null, R);
    if (markupOf(row) === want) { written.set(row, want); keptAsIs = true; }
    else { row.innerHTML = want; written.set(row, want); }
    R.dirty = null;
  }
  R.keep = null;
  // the rows a native edit left dirty must be rewritten even when the text matches them
  if (R.dirty) { if (unchanged) { a = R.dirty.a; b = R.dirty.b; } else { a = Math.min(a, R.dirty.a); b = Math.max(b, R.dirty.b); } }
  if (!unchanged || R.dirty) {
    const midStart = R.starts[a];
    const midEnd = b + 1 < oldL ? R.starts[b + 1] + delta - 1 : text.length;
    R.text = text;
    touched = text.slice(midStart, midEnd);
    const mid = touched.split('\n');
    if (R.revealLine > b) R.revealLine += mid.length - (b - a + 1);
    else if (R.revealLine >= a) R.revealLine = -1;
    moveSeams(el, midStart, old.slice(midStart, b + 1 < oldL ? midEnd - delta : old.length), text.slice(midStart, midEnd));
    replaceRegion(R, a, b, mid, revealAt);
  }
  R.text = text;
  R.dirty = null;
  R.stale = false;
  // the reveal: the row that carried the caret before, and the row that carries it now, if either row's decoration would change
  const at = revealAt === null ? -1 : lineOf(R, revealAt);
  for (const i of new Set([R.revealLine, at])) {
    if (i < 0 || i >= R.lines.length) continue;
    const row = R.rows[i];
    if (row) writeRow(row, lineHtml(R.lines, i, i === at ? localCaret(R, i, revealAt) : null, R));
  }
  applyFigureFiles(el, touched);   // the pictures the words just written name (store/figureFiles.ts)
  applyVerseLens(R);
  applyTurnLens(R);
  applyStoryLens(R);
  R.revealLine = at;
  applyOutlineLens(R);
  applyListNumbers(R);
  placeSeams(el, R.rows, R.starts);
  if (caret !== null && !keptAsIs) placeRowsCaret(R, caret);
  // any write puts a waiting evening-out off to her next pause; one that leaves a page or a chunk uneven asks for one
  if (R.tidy !== null || uneven(R)) tidyLater(R);
  verifyRows(R);
  return true;
}

/** REVEAL-ON-CLICK for rows: re-decorate only the row the caret left and the row it entered, when their decoration changes. */
export function revealRowsAtCaret(el: HTMLElement): boolean {
  const R = liveRows(el);
  if (!R) return false;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed || !sel.anchorNode || !el.contains(sel.anchorNode)) return false;
  const raw = rowsOffsetOf(R, sel.anchorNode, sel.anchorOffset);
  if (raw === null) return false;
  const caret = Math.min(raw, R.text.length);
  const at = lineOf(R, caret);
  let changed = false;
  for (const i of new Set([R.revealLine, at])) {
    if (i < 0 || i >= R.lines.length) continue;
    const row = R.rows[i];
    if (row && writeRow(row, lineHtml(R.lines, i, i === at ? localCaret(R, i, caret) : null, R))) changed = true;
  }
  R.revealLine = at;
  if (changed) { placeSeams(el, R.rows, R.starts); placeRowsCaret(R, caret); }
  return changed;
}

/** HER MARKS: draw again the rows that wear a mark now or should after a press, an Undo or the eye: every row that carries a mark span, and the rows the `ranges` (plain offsets, the marks' places now) lie on. The selection and the caret stay where they were (put back by offsets). Never run in a key. */
export function redrawRows(el: HTMLElement, ranges: ReadonlyArray<readonly [number, number]> = []): boolean {
  const R = liveRows(el);
  if (!R) return false;
  const want = new Set<number>();
  for (const span of el.querySelectorAll('.wz-mk')) {
    const row = (span as HTMLElement).closest('.wz-row') as HTMLElement | null;
    const i = row ? R.rows.indexOf(row) : -1;
    if (i >= 0) want.add(i);
  }
  for (const [from, to] of ranges) if (to > from) for (let i = lineOf(R, from); i < R.lines.length && R.starts[i] < to; i += 1) want.add(i);
  if (want.size === 0) return false;
  const ends = rowsSelectionEnds(el);
  const at = ends && ends.collapsed ? lineOf(R, ends.focus) : -1;
  let changed = false;
  for (const i of want) {
    const row = R.rows[i];
    if (!row) continue;
    if (writeRow(row, lineHtml(R.lines, i, i === at && ends ? localCaret(R, i, ends.focus) : null, R))) changed = true;
  }
  if (changed) placeSeams(el, R.rows, R.starts);   // a rewritten row lost its page seam (store/seams.ts)
  if (changed && ends) {
    const a = rowsPointFor(R, ends.anchor), b = rowsPointFor(R, ends.focus);
    const sel = window.getSelection();
    if (a && b && sel) sel.setBaseAndExtent(a.node, a.offset, b.node, b.offset);
  }
  return changed;
}

/** HER MARKS: where the plain offsets [start, end) are on screen: the first line's box (null when the page has no rows or the place is not drawn). A layout read: for a press or a pause, never a key. */
export function rowsRectAt(el: HTMLElement, start: number, end: number): DOMRect | null {
  const R = liveRows(el);
  if (!R) return null;
  const a = rowsPointFor(R, start), b = rowsPointFor(R, Math.max(start, end));
  if (!a || !b) return null;
  try {
    const range = document.createRange();
    range.setStart(a.node, a.offset); range.setEnd(b.node, b.offset);
    const first = range.getClientRects()[0] ?? range.getBoundingClientRect();
    return first && (first.width > 0 || first.height > 0) ? first : null;
  } catch { return null; }
}

// ---- DOM point <-> plain offset, from the edited row ----------------------------------------------------------------------------

/** The RAW offset (the EOF guard counted, as getCaretOffset always has) of a DOM point inside `el`, or null if it is not inside. */
export function rowsOffsetOf(R: Rows, node: Node, offset: number): number | null {
  const { el } = R;
  if (holdsRows(el, node)) {
    const child = node.childNodes[offset] ?? null;
    if (child !== null) return offsetBeforeTop(R, child);
    if (node === el) return R.text.length;
    const i = R.rows.indexOf(rowBefore(el, node.lastChild ?? node) ?? (node.lastChild as HTMLElement));
    return i >= 0 ? R.starts[i] + R.lines[i].length : null;
  }
  let top: Node = node;
  while (!holdsRows(el, top.parentNode)) { if (!top.parentNode) return null; top = top.parentNode; }
  const base = offsetBeforeTop(R, top);
  if (base === null) return null;
  if (top === node) return base + (node.nodeType === 3 ? offset : 0);
  const r = document.createRange();
  r.setStart(top, 0);
  r.setEnd(node, offset);
  return base + r.toString().length;
}

// the offset at which a row, a chunk or a separator begins
function offsetBeforeTop(R: Rows, top: Node): number | null {
  if (top.nodeType === 1) {
    const elt = top as HTMLElement;
    if (elt.classList.contains('md-eof-guard')) return R.text.length;
    const i = R.rows.indexOf(isChunk(elt) ? elt.querySelector<HTMLElement>(':scope > .wz-row') ?? elt : elt);
    if (i >= 0) return R.starts[i];
  }
  // a separator (or anything else beside the rows): it begins where the row before it ends
  const p = rowBefore(R.el, top);
  if (!p) return 0;
  const i = R.rows.indexOf(p);
  return i >= 0 ? R.starts[i] + R.lines[i].length : null;
}

const inHidden = (n: Node) => !!(n.parentElement && n.parentElement.closest('.md-mark-hidden') && !n.parentElement.closest('.md-mark-tall, .md-mark-ahead'));   // (those two keep the height of her letters, for the caret beside them: store/draftDecoration.ts)

/** The DOM position for plain offset `target`: inside its row, preferring a visible text position (a caret drawn inside a collapsed
 *  mark is zero-height), then the separator before the row (a line start), then a hidden one. Past the end of a page that ends in a
 *  newline, the caret lives after the EOF guard, as it always has. */
export function rowsPointFor(R: Rows, target: number): { node: Node; offset: number } | null {
  const { el } = R;
  const t = Math.max(0, Math.min(target, R.text.length));
  if (t === R.text.length && R.text.endsWith('\n')) {
    const last = R.rows[R.rows.length - 1];
    const g = last?.querySelector('.md-eof-guard');
    const gt = g?.firstChild;
    if (gt && gt.nodeType === 3) return { node: gt, offset: 0 };
  }
  const i = lineOf(R, t);
  const local = t - R.starts[i];
  const row = R.rows[i];
  if (!row) return null;
  const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  const cands: { node: Text; offset: number }[] = [];
  let acc = 0;
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const tx = n as Text;
    const len = tx.data.length;
    if (local >= acc && local <= acc + len) cands.push({ node: tx, offset: local - acc });
    if (acc > local) break;
    acc += len;
  }
  // at a page's first character (a seam stands there) the caret goes after the seam, where its line is, not at the end of the line above
  const overSeam = (c: { node: Text; offset: number }) => c.offset === c.node.data.length && c.node.nextSibling instanceof Element && c.node.nextSibling.classList.contains(SEAM);
  const visible = cands.find((c) => !inHidden(c.node) && !overSeam(c)) ?? cands.find((c) => !inHidden(c.node));
  if (visible) return visible;
  // #60: a row with NO text at all (an empty line between two others, or at the top): the caret belongs IN that row. The newline text between rows is a
  // point on the PREVIOUS line's end, and a caret put there is drawn at the writing area's right margin.
  if (cands.length === 0 && row.firstChild === null) return { node: row, offset: 0 };
  if (local === 0) {
    const sepBefore = sepBeside(row, 'previousSibling');
    if (sepBefore && sepBefore.nodeType === 3) return { node: sepBefore, offset: (sepBefore as Text).data.length };
    const sepAfter = sepBeside(row, 'nextSibling');
    if (cands.length === 0 && sepAfter && sepAfter.nodeType === 3) return { node: sepAfter, offset: 0 };
  }
  if (cands.length) return cands[0];
  const host = row.parentNode ?? el;
  return { node: host, offset: Array.prototype.indexOf.call(host.childNodes, row) };   // the empty page: before its one empty row
}

// THE CLOSED BLOCK (store/figureDraw.ts figureSnap): a figure's lines are never a place to type. On every move of the selection a caret on them goes off them, and the ends of a selection go out to the figure's edge, so a selection takes a figure whole or not at all.
// `lastFocus` is where the caret was last, which decides the side a caret leaves by. The figure a selection takes whole wears an attribute on its first row (never in its markup, which the rows compare), for the box drawn round it.
const lastFocus = new WeakMap<HTMLElement, number>();
const lit = new WeakMap<HTMLElement, HTMLElement[]>();
function paintFigureSelection(R: Rows, anchor: number, focus: number): void {
  const was = lit.get(R.el) ?? [];
  const now: HTMLElement[] = [];
  if (anchor !== focus && (R.text.includes('```figure:') || R.text.includes('!['))) {
    const lo = Math.min(anchor, focus), hi = Math.max(anchor, focus);
    for (let i = lineOf(R, lo); i < R.lines.length && R.starts[i] <= hi; i += 1) {
      const b = figureBoundsAt(R.lines, i);
      if (!b) continue;
      if (lo <= R.starts[b[0]] && hi >= R.starts[b[1]] + R.lines[b[1]].length) { const row = R.rows[b[0]]; if (row) now.push(row); }
      i = b[1];
    }
  }
  for (const r of was) if (!now.includes(r)) r.removeAttribute('data-fig-on');
  for (const r of now) if (!r.hasAttribute('data-fig-on')) r.setAttribute('data-fig-on', '');
  if (was.length || now.length) lit.set(R.el, now);
}
/** The selection moved: keep it off a figure's lines. Returns whether it was moved. */
export function snapFigures(el: HTMLElement): boolean {
  const R = liveRows(el);
  if (!R) return false;
  const ends = rowsSelectionEnds(el);
  if (!ends) return false;
  const from = lastFocus.get(el) ?? null;
  lastFocus.set(el, ends.focus);
  const snap = figureSnap(R.text, ends.anchor, ends.focus, from);
  if (!snap) { paintFigureSelection(R, ends.anchor, ends.focus); return false; }
  const a = rowsPointFor(R, snap.anchor), f = rowsPointFor(R, snap.focus), sel = window.getSelection();
  if (!a || !f || !sel) return false;
  lastFocus.set(el, snap.focus);
  sel.setBaseAndExtent(a.node, a.offset, f.node, f.offset);
  paintFigureSelection(R, snap.anchor, snap.focus);
  return true;
}
/** A press on a figure takes it, whole, as a selection. Returns whether the row held one. */
export function selectFigureOfRow(el: HTMLElement, row: HTMLElement): boolean {
  const R = liveRows(el);
  if (!R) return false;
  const i = R.rows.indexOf(row);
  const b = i < 0 ? null : figureBoundsAt(R.lines, i);
  if (!b) return false;
  const s = R.starts[b[0]], e = R.starts[b[1]] + R.lines[b[1]].length;
  const a = rowsPointFor(R, s), f = rowsPointFor(R, e), sel = window.getSelection();
  if (!a || !f || !sel) return false;
  sel.setBaseAndExtent(a.node, a.offset, f.node, f.offset);
  lastFocus.set(el, e);
  paintFigureSelection(R, s, e);
  return true;
}

/** After the seams are redrawn: a caret standing where one now is goes to the line after it. */
export function caretPastSeam(el: HTMLElement, at: readonly number[]): void {
  const R = liveRows(el);
  const sel = window.getSelection();
  if (!R || !sel || !sel.isCollapsed || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
  const c = rowsOffsetOf(R, sel.anchorNode, sel.anchorOffset);
  if (c !== null && at.includes(c)) placeRowsCaret(R, c);
}
function placeRowsCaret(R: Rows, caret: number): void {
  const pt = rowsPointFor(R, caret);
  const sel = window.getSelection();
  if (!pt || !sel) return;
  if (sel.rangeCount && sel.isCollapsed && sel.anchorNode === pt.node && sel.anchorOffset === pt.offset) return;
  sel.setBaseAndExtent(pt.node, pt.offset, pt.node, pt.offset);
}

// ---- the fast paths the shared helpers take (store/caretOffset.ts, store/hiddenMarksDom.ts) -------------------------------------

/** The selection start as a RAW offset (getCaretOffset's contract), or undefined when rows cannot answer (the caller walks). */
export function rowsCaretOffset(el: HTMLElement): number | null | undefined {
  const R = liveRows(el);
  if (!R) return undefined;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const r = sel.getRangeAt(0);
  if (!el.contains(r.startContainer)) return null;
  return rowsOffsetOf(R, r.startContainer, r.startOffset);
}

/** Both ends of the selection as RAW offsets (getSelectionOffsets' contract), or undefined when rows cannot answer. */
export function rowsSelectionOffsets(el: HTMLElement): { start: number; end: number } | null | undefined {
  const R = liveRows(el);
  if (!R) return undefined;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const r = sel.getRangeAt(0);
  if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) return null;
  const start = rowsOffsetOf(R, r.startContainer, r.startOffset);
  const end = rowsOffsetOf(R, r.endContainer, r.endOffset);
  return start === null || end === null ? null : { start, end };
}

/** Anchor and focus as PLAIN offsets (selectionEnds' contract), or undefined when rows cannot answer. */
export function rowsSelectionEnds(el: HTMLElement): { anchor: number; focus: number; collapsed: boolean } | null | undefined {
  const R = liveRows(el);
  if (!R) return undefined;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.anchorNode || !sel.focusNode) return null;
  if (!el.contains(sel.anchorNode) || !el.contains(sel.focusNode)) return null;
  const a = rowsOffsetOf(R, sel.anchorNode, sel.anchorOffset);
  const f = rowsOffsetOf(R, sel.focusNode, sel.focusOffset);
  if (a === null || f === null) return null;
  const max = R.text.length;
  return { anchor: Math.min(a, max), focus: Math.min(f, max), collapsed: sel.isCollapsed };
}

/** A DOM point for a plain offset (domPointFor / resolveOffset), or undefined when rows cannot answer. */
export function rowsDomPoint(el: HTMLElement, target: number): { node: Node; offset: number } | null | undefined {
  const R = liveRows(el);
  if (!R) return undefined;
  return rowsPointFor(R, target);
}

/** The editor's plain text: the shadow when it can be trusted, else today's read (the EOF guard removed either way). */
export function editorPlainText(el: HTMLElement): string {
  const R = liveRows(el);
  if (R) return R.text;
  return readEditorPlainText(el.innerText, null).plain;
}

// ---- reading a native edit ----------------------------------------------------------------------------------------------------

/** beforeinput / compositionstart: remember the lines the coming native edit can touch. */
export function noteNativeEdit(el: HTMLElement): void {
  const R = ROWS.get(el);
  if (!R) return;
  if (R.stale) return;   // an edit not yet re-rendered (a composition's inputs) keeps the hint it began with
  const o = rowsSelectionOffsets(el);
  if (!o) { R.hint = null; return; }
  const lo = Math.min(o.start, o.end, R.text.length), hi = Math.min(Math.max(o.start, o.end), R.text.length);
  R.hint = { a: lineOf(R, lo), b: lineOf(R, hi) };
}

/** After a native edit (input, compositionend): the page's plain text and the caret, read from the rows the edit touched only. The
 *  shadow takes the new text at once; the touched rows are marked dirty and the map stale until the next writeRows. Falls back to
 *  a read of the whole page whenever the touched region cannot be bounded. Returns null when no rows are attached. */
export function readNativeEdit(el: HTMLElement, opts: { keepHint?: boolean } = {}): { plain: string; caret: number | null } | null {
  const R = ROWS.get(el);
  if (!R) return null;
  const sel = window.getSelection();
  const caretPt = sel && sel.rangeCount && el.contains(sel.getRangeAt(0).startContainer) ? sel.getRangeAt(0) : null;
  const L = R.lines.length;
  const h = R.hint;
  if (!opts.keepHint) R.hint = null;
  let ok = false;
  let plain = '';
  let caret: number | null = null;
  if (h) {
    const a = h.a, b = h.b;
    const prev = a > 0 ? R.rows[a - 1] : null;
    const next = b < L - 1 ? R.rows[b + 1] : null;
    if ((!prev || holdsRows(el, prev.parentNode)) && (!next || holdsRows(el, next.parentNode))) {
      const range = document.createRange();
      if (prev) range.setStartAfter(prev); else range.setStart(el, 0);
      if (next) range.setEndBefore(next); else range.setEnd(el, el.childNodes.length);
      let region = range.toString();
      if (!next) region = region.split(EOF_GUARD).join('');
      const lead = prev ? region.charCodeAt(0) === 10 : true;
      const tail = next ? region.charCodeAt(region.length - 1) === 10 : true;
      if (lead && tail) {
        const body = region.slice(prev ? 1 : 0, next ? region.length - 1 : region.length);
        const mid = body.split('\n');
        const base = prev ? R.starts[a] - 1 : 0;      // where the region's text begins (its leading separator, when it has one)
        if (caretPt && range.comparePoint(caretPt.startContainer, caretPt.startOffset) === 0) {
          const pre = document.createRange();
          pre.setStart(range.startContainer, range.startOffset);
          pre.setEnd(caretPt.startContainer, caretPt.startOffset);
          caret = base + pre.toString().split(EOF_GUARD).join('').length;
        }
        // the one row a typed character lands in, its structure intact - [separator] row [separator], nothing else between its
        // neighbours - is KEPT (writeRows compares its live markup instead of rebuilding it); anything else is rebuilt
        const row = R.rows[a];
        let kept = false;
        if (a === b && mid.length === 1 && row && holdsRows(el, row.parentNode) && row.textContent === mid[0] && !opts.keepHint) {
          const seq: Node[] = [];
          for (let n: Node | null = nextInOrder(el, prev); n && n !== next && seq.length < 4; n = nextInOrder(el, n)) seq.push(n);
          const sep = (n: Node | undefined) => !!n && n.nodeType === 3 && (n as Text).data === '\n';
          const want = (prev ? 1 : 0) + 1 + (next ? 1 : 0);
          kept = seq.length === want && (!prev || sep(seq[0])) && seq[prev ? 1 : 0] === row && (!next || sep(seq[seq.length - 1]));
        }
        moveSeams(el, R.starts[a], R.lines.slice(a, b + 1).join('\n'), mid.join('\n'));
        R.lines.splice(a, b - a + 1, ...mid);
        R.rows.splice(a, b - a + 1, ...mid.map((_, k) => (kept && k === 0 ? row : null)));
        R.keep = kept ? a : null;
        recomputeStarts(R, a);
        R.text = R.lines.join('\n');
        // a dirty range already pending (the inputs of one composition) is widened, never forgotten
        const d = R.dirty;
        R.dirty = d ? { a: Math.min(a, d.a), b: Math.min(R.lines.length - 1, Math.max(a + mid.length - 1, d.b > b ? d.b + mid.length - (b - a + 1) : d.b)) } : { a, b: a + mid.length - 1 };
        if (opts.keepHint) R.hint = { a, b: a + mid.length - 1 };
        plain = R.text;
        ok = caret !== null || !caretPt;
      }
    }
  }
  if (!ok) {
    // the whole page: today's read, from the DOM (no layout, unlike innerText), and the caret by today's whole walk
    plain = readEditorPlainText(el.textContent ?? '', null).plain;
    moveSeams(el, 0, R.text, plain);
    R.lines = plain.split('\n');
    R.rows = R.lines.map(() => null);
    R.keep = null;
    recomputeStarts(R);
    R.text = plain;
    R.dirty = { a: 0, b: R.lines.length - 1 };
    if (opts.keepHint) R.hint = null;
    caret = null;
    if (caretPt) {
      const pre = document.createRange();
      pre.selectNodeContents(el);
      pre.setEnd(caretPt.startContainer, caretPt.startOffset);
      caret = Math.min(pre.toString().split(EOF_GUARD).join('').length, plain.length);
    }
  }
  R.stale = true;
  return { plain, caret };
}

// ---- the shadow-vs-DOM check (harness mode) ------------------------------------------------------------------------------------

declare global { interface Window { __wzVerifyRows?: boolean; __wzRowsChecks?: number; __wzRowsMismatches?: string[] } }

/** Harness mode only (`window.__wzVerifyRows`): the shadow must equal the DOM's own text, row by row. A mismatch is logged
 *  (`WZ-ROWS-MISMATCH`, counted on window.__wzRowsMismatches) and the shadow RESYNCS from the DOM, so typing carries on. */
export function verifyRows(R: Rows): void {
  if (typeof window === 'undefined' || !window.__wzVerifyRows) return;
  window.__wzRowsChecks = (window.__wzRowsChecks ?? 0) + 1;
  // the count the harness reports beside its verdict; sessionStorage, because a scenario's own fixtures reload the page
  try { sessionStorage.setItem('wz-rows-checks', String(Number(sessionStorage.getItem('wz-rows-checks') || 0) + 1)); } catch { /* storage refused: the count is lower, never the verdict */ }
  const dom = readEditorPlainText(R.el.textContent ?? '', null).plain;
  let why = '';
  if (dom !== R.text) why = 'text';
  else if (R.rows.length !== R.lines.length) why = `rows ${R.rows.length} vs lines ${R.lines.length}`;
  else for (let i = 0; i < R.rows.length; i++) {
    const row = R.rows[i];
    if (!row || !holdsRows(R.el, row.parentNode)) { why = `row ${i} missing or detached`; break; }
    if ((row.textContent ?? '').split(EOF_GUARD).join('') !== R.lines[i]) { why = `row ${i} text`; break; }
  }
  if (!why) return;
  const msg = `WZ-ROWS-MISMATCH ${why} (shadow ${R.text.length} chars, dom ${dom.length})`;
  (window.__wzRowsMismatches ??= []).push(msg);
  console.error(msg);
  const sel = window.getSelection();
  let caret: number | null = null;
  if (sel && sel.rangeCount && R.el.contains(sel.getRangeAt(0).startContainer)) {
    const pre = document.createRange(); pre.selectNodeContents(R.el); pre.setEnd(sel.getRangeAt(0).startContainer, sel.getRangeAt(0).startOffset);
    caret = Math.min(pre.toString().split(EOF_GUARD).join('').length, dom.length);
  }
  const fresh = mountRows(R.el, dom, caret);
  if (caret !== null) placeRowsCaret(fresh, caret);
}
