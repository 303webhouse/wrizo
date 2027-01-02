// PAGE BREAKS - THE HIDDEN LETTER PAGE (the DOM half; the pure walk is store/pageBreaks.ts). The page's text is laid out in an off-screen copy of
// the editor's own class chain: the framed letter stage on top (desk-frame-stage--prose, so the page is the letter page at scale 1 even under
// the 1,100 px gate), then the live chain from .mode-pagecol down to the editor (its classes, its inline dress, face and size), holding the
// very rows Draft draws (lineRows.rowMarkupFor) of the CLEAN text. A bare copy that only took the editor's font was measured NOT to be enough
// (the live rows carry line-break and unicode-bidi a bare block lacks), so the copy carries the chain. --wz-k and --wz-zoom are pinned to 1:
// nothing in it reads the window, so a resize or the Typewriter zoom never moves a break. It is hidden, inert and aria-hidden; nothing in it
// is ever stored [pageMeasure §1]
// PAGE NUMBERS S1: over that chain the copy wears the FILE's face, size and line (dressOf), so its pages are the Word file's; the chain still gives it the page's width, margins and row styles [pageMeasure §1c]
import { bookDepth, buildsContents, buildsItself, contentsRows, isCollection, withBuilt } from './builtSources';
import { bookPageOf } from '../reorg/docKinds';
import { breaksBetween, herNames, sourcesOf, takesHerTitle } from '../reorg/sectionAsks';
import { asTitleText, goesAsTitle, titleLine } from '../reorg/headline';
import { firstLine } from './entryText';
import type { PageType } from '../reorg/pageTypes';
import type { JournalEntry } from '../types';
import { EOF_GUARD } from './draftDecoration';
import { lineOf, rowMarkupFor, rowsFor, rowsCaretOffset, rowsDomPoint } from './lineRows';
import { breakEnds, readLead } from './markRuns';
import { keepLast, type LineUnit } from './pageBreaks';
import { mlaName, pageSetupOf, type PageSetup } from './proseDoc';
import { WORD_FACE, WORD_POINTS, WORD_SINGLE, headingPoints, marginsOf, paperOf, wordSingle } from './pageGeometry';
import { rosterFace } from './fontRoster';
import { fileSize } from './pageDefaults';
import { LETTER_IN_BASE } from './pageScale';
import { numberNotes } from './noteMarks';
import { numberFigures } from './figureNumbers';
import { printCites } from './citeMarks';
import { getJournalEntries, getJournalEntry, getProject, getSystemKind, isAutoSet, isPairedPlanBoard } from './persistence';
import { compareSections } from './place';
import { isMapSection, mapStands } from './worldMapOut';
import { isTreeSection, treeStands } from './worldTreeOut';
import { menuTypeOf, styleGuideOf } from '../reorg/docSettings';
import { unnamedDoc } from './docName';

interface Level { tag: string; cls: string; style: string; data: Record<string, string> }

// the letter stage above the page column: what the framed prose page sits in, so its CSS (the letter width, margins in page-inches, type in
// points) lays the copy out exactly as the framed page, at any window [pageMeasure §2]
export const TOP: Level[] = [
  { tag: 'div', cls: 'desk-frame-stage desk-frame-stage--prose', style: '', data: {} },
  { tag: 'div', cls: 'mode-stage', style: '', data: {} },
  { tag: 'div', cls: 'mode-row', style: '', data: { 'data-framed': 'true' } },
];
// the live chain's stand-in where no writing surface is up (her Title Page's five fields, an Index or a list that builds itself, a Project's own screen): the same boxes by the same names
// (components/ModeStage.tsx, ForwardOnlyEditor.tsx), so a count made there is the count made on her Page [Fable, Dec 27: Word's Contents had no page numbers from such a screen]
export const STAND: Level[] = [
  { tag: 'div', cls: 'mode-pagecol', style: '', data: {} },
  { tag: 'div', cls: 'mode-page', style: '', data: {} },
  { tag: 'div', cls: 'mode-scroll', style: '', data: { 'data-typewriter': 'false' } },
  { tag: 'div', cls: 'wz-ink-sheet', style: '', data: {} },
  { tag: 'div', cls: 'forward-only-editor-wrap', style: 'position: relative; display: flex; flex-direction: column', data: {} },
  { tag: 'div', cls: 'forward-only-editor', style: 'white-space: pre-wrap', data: {} },
];
// attributes of the live chain that say where the page is (zoomed, which sheet), never how its lines lay out
const DROP = new Set(['data-zoom', 'data-page', 'data-scrolled', 'data-writing', 'contenteditable', 'data-sheet', 'data-sheet-under', 'data-sheet-runs']);

// what changes while she writes but never lays a line out: the Typewriter's own variables (written on the scroller and the column per key) and
// the page's focus class. Left in, they would re-key the copy and rebuild it at every pause [pageMeasure §1b]
const VOLATILE_CLASS = new Set(['focused']);
const steadyStyle = (s: string) => s.split(';').map((d) => d.trim()).filter((d) => d && !d.startsWith('--tw') && !d.startsWith('--wz-sheet')).join('; ');

/** The live chain from .mode-pagecol down to the editor (outermost first). Null when the editor is not in a page column. */
export function liveChain(ed: HTMLElement): Level[] | null {
  const out: Level[] = [];
  for (let e: HTMLElement | null = ed; e; e = e.parentElement) {
    const data: Record<string, string> = {};
    for (const a of Array.from(e.attributes)) if (a.name.startsWith('data-') && !DROP.has(a.name)) data[a.name] = a.value;
    const cls = (e.getAttribute('class') || '').split(/\s+/).filter((c) => c && !VOLATILE_CLASS.has(c)).join(' ');
    out.push({ tag: e.tagName.toLowerCase(), cls, style: steadyStyle(e.getAttribute('style') || ''), data });
    if (e.classList.contains('mode-pagecol')) return out.reverse();
  }
  return null;
}

/** What decides the copy's layout: the chain and the root's theme attributes (a theme or page tone can change the face). */
export function chainKey(chain: Level[]): string {
  const r = document.documentElement;
  const root = ['data-theme', 'data-arbor2', 'data-arbor2-room', 'data-cast', 'data-page'].map((k) => r.getAttribute(k) ?? '').join('|');
  return root + '#' + JSON.stringify(chain);
}

// ---- lines of one row: distinct line tops (a count) and where each line starts (by a character's line, never a deep position) ----
const NL = '\n';
const range = (): Range => document.createRange();
function textNodes(root: Node): { nodes: Text[]; starts: number[]; total: number } {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [], starts: number[] = [];
  let p = 0, n: Node | null;
  while ((n = w.nextNode())) { nodes.push(n as Text); starts.push(p); p += (n as Text).data.length; }
  return { nodes, starts, total: p };
}
function locate(T: { nodes: Text[]; starts: number[] }, o: number): [Text, number] {
  let lo = 0, hi = T.starts.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (T.starts[m] <= o) lo = m; else hi = m - 1; }
  return [T.nodes[lo], o - T.starts[lo]];
}
function rectAt(T: { nodes: Text[]; starts: number[]; total: number }, o: number, R: Range): DOMRect | null {
  for (let k = 0; k < 40 && o + k < T.total; k++) {
    const [n, off] = locate(T, o + k);
    const ch = n.data[off];
    if (ch === NL || ch === EOF_GUARD) continue;
    R.setStart(n, off); R.setEnd(n, off + 1);
    for (const q of Array.from(R.getClientRects())) if (q.height >= 4) return q;
  }
  return null;
}
/** A row's unit (its base is filled in by the caller). */
export function unitOfRow(row: HTMLElement): LineUnit {
  const h = parseFloat(getComputedStyle(row).height) || 0;
  const T = textNodes(row);
  if (T.total === 0) return { h, n: 1, starts: [0], base: 0 };
  const R = range();
  const [a, ao] = locate(T, 0);
  const [b, bo] = locate(T, T.total - 1);
  R.setStart(a, ao); R.setEnd(b, Math.min(b.data.length, bo + 1));
  const tops = Array.from(R.getClientRects()).filter((q) => q.height >= 4).map((q) => q.top).sort((x, y) => x - y);
  const lt: number[] = [];
  for (const t of tops) if (!lt.length || t - lt[lt.length - 1] > 3) lt.push(t);
  if (lt.length <= 1) return { h, n: 1, starts: [0], base: 0 };
  const starts = [0];
  for (let k = 1; k < lt.length; k++) {
    const there = (m: number): boolean => { const q = rectAt(T, m, R); return !!q && q.top >= lt[k] - 3; };
    // the next line starts near the last one: it is looked for from there, a hundred letters at a time, and not in the whole paragraph again
    let c = starts[k - 1], d = c + 128;
    while (d < T.total && !there(d)) { c = d + 1; d += 128; }
    d = Math.min(d, T.total);
    while (c < d) { const m = (c + d) >> 1; if (there(m)) d = m; else c = m + 1; }
    starts.push(c);
  }
  return { h, n: lt.length, starts, base: 0 };
}

// ---- the file's dress over the copy (page numbers S1): the screen keeps her page's look; the copy is set in the face, size and line the Word file will have, so its pages are the file's ----
/** A point of the file in the copy's px (scale 1). */
export const PT_PX = LETTER_IN_BASE / 72;
export interface Dress { family: string; sizePx: number; lineHeight: number; widthPx: number; /** a paper guide's first line (MLA, APA, Chicago) */ indentPx?: number; /** an annotated bibliography's note, set in; its citation hangs half an inch */ notePx?: number; /** her headings' sizes, by level */ headsPx?: readonly number[] }
// the copy is laid this many times larger and its heights read back divided: at 11 px a browser rounds each letter's width, and a line wraps a word early; the file wraps by the face's own widths
const FINE = 8;
// a face the table does not know (one added from her computer) is read once, off her browser's own `line-height: normal`
const measured = new Map<string, number>();
function singleOf(face: string, family: string): number {
  if (WORD_SINGLE[face]) return wordSingle(face);
  let v = measured.get(face);
  if (v === undefined) {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:pre;font-size:100px;line-height:normal';
    d.style.fontFamily = family;
    d.textContent = 'Hg';
    document.body.appendChild(d);
    v = d.getBoundingClientRect().height / 100;
    d.remove();
    measured.set(face, v);
  }
  return wordSingle(face, v > 0.5 ? v : undefined);
}
/** The CSS family the file's face draws with here (Times New Roman when she chose none: the file says so). */
export const familyOf = (face: string): string => rosterFace(face)?.stack ?? `'${face.replace(/['\\]/g, '')}', 'Times New Roman', serif`;
/** How the file sets one Section: its face, size and line. */
export function dressOf(setup: PageSetup, face: string, points: number): Dress {
  const family = familyOf(face), m = marginsOf(setup);   // (a printed book's two sides differ)
  return { family, sizePx: points * PT_PX, lineHeight: setup.lineSpacing * singleOf(face, family), widthPx: (paperOf(setup).w - (m.inside + m.outside) / 20) * PT_PX };
}
export const dressKey = (d: Dress): string => `${d.family}|${d.sizePx}|${d.lineHeight}|${d.widthPx}${d.indentPx ? `|${d.indentPx}` : ''}${d.notePx ? `|n${d.notePx}` : ''}${d.headsPx ? `|${d.headsPx.join()}` : ''}`;
/** A Section's dress: a paper guide begins each of her plain lines half an inch in, as its file does (store/proseDoc.ts). */
export const dressFor = (p: DocPart): Dress => ({ ...dressOf(oneSpaced(p) ? { ...p.setup, lineSpacing: 1 } : p.setup, p.face, p.points), ...(p.indent ? { indentPx: 36 * PT_PX } : {}), ...(p.annot ? { notePx: (p.paper === 'mla' ? 72 : 36) * PT_PX } : {}), headsPx: headsOfFile(p) });
// her headings as the file sets them, whatever the screen gives them (her page's are larger): the file's own sizes, never under a size she picked in the window; under a paper guide, the words' size
const headsOfFile = (p: DocPart): number[] => [1, 2, 3, 4, 5, 6].map((level) => (level === 1 && p.headline && p.titleSize ? p.titleSize : p.paper ? p.points : Math.max(headingPoints(level), p.picked ? p.points : 0)) * PT_PX);
/** Chicago's list of sources is one-spaced where its text is double, a blank line between its entries (store/proseDoc.ts). */
export const oneSpaced = (p: DocPart): boolean => p.paper === 'chicago' && !!p.hang;

const fineUnit = (row: HTMLElement): LineUnit => { const u = unitOfRow(row); return { ...u, h: u.h / FINE }; };

// ---- the copy ----
export class LetterPage {
  readonly key: string;
  /** The live chain's key alone (the dress aside): a resize asks whether the chain changed. */
  readonly chain: string;
  /** The letters that always fill a line of it: as many as are an em wide, and a fifth fewer. */
  readonly least: number;
  private root: HTMLElement;
  private host: HTMLElement;
  private rows: HTMLElement[] = [];
  private lines: string[] = [];
  private units: (LineUnit | null)[] = [];
  private readonly indent: number;
  private readonly note: number;

  constructor(chain: Level[], key: string, dress: Dress) {
    this.indent = (dress.indentPx ?? 0) * FINE;
    this.note = (dress.notePx ?? 0) * FINE;
    this.chain = key;
    this.key = `${key}|${dressKey(dress)}`;
    this.least = Math.max(1, Math.floor(dress.widthPx / (dress.sizePx * 1.2)));
    let root: HTMLElement | null = null, cur: HTMLElement | null = null;
    for (const [i, c] of [...TOP, ...chain].entries()) {
      const el = document.createElement(c.tag);
      if (c.cls) el.setAttribute('class', c.cls);
      if (c.style) el.setAttribute('style', c.style);
      for (const k of Object.keys(c.data)) el.setAttribute(k, c.data[k]);
      if (i === 0) {
        root = el;
        el.classList.add('wz-letter-measure');
        el.setAttribute('aria-hidden', 'true');
        el.setAttribute('inert', '');
        Object.assign(el.style, { position: 'fixed', left: '-30000px', top: '0px', width: '1400px', height: '900px', visibility: 'hidden', pointerEvents: 'none', overflow: 'hidden', contentVisibility: 'hidden' });   // (out of every restyle of the window until it is measured: it is her whole Page over again; Fable, Dec 26)
        el.style.setProperty('--wz-k', '1');
        el.style.setProperty('--wz-zoom', '1');
      }
      if (cur) cur.appendChild(el);
      cur = el;
    }
    this.root = root!;
    this.host = cur!;
    const wide = `${dress.widthPx * FINE}px`;
    // the file's own defaults where it says nothing: no kerning, no ligatures
    Object.assign(this.host.style, { position: 'relative', fontFamily: dress.family, fontSize: `${dress.sizePx * FINE}px`, lineHeight: String(dress.lineHeight), width: wide, minWidth: wide, maxWidth: wide,
      flex: 'none', padding: '0px', margin: '0px', boxSizing: 'border-box', fontKerning: 'none', fontVariantLigatures: 'none' });
    (dress.headsPx ?? []).forEach((px, k) => this.host.style.setProperty(`--wz-h${k + 1}`, `${px * FINE}px`));
    this.host.style.setProperty('--wz-in', `${36 * PT_PX * FINE}px`);   // (15-boards-connected.css)
    document.body.appendChild(this.root);
  }

  destroy(): void { this.root.remove(); this.rows = []; this.units = []; this.lines = []; }
  /** The family its lines are laid in, as her browser resolves it. */
  get family(): string { return getComputedStyle(this.host).fontFamily; }

  /** Make the copy hold `lines`: only the rows between the unchanged head and tail are rebuilt, and only their units are forgotten. */
  setLines(lines: string[]): void {
    const old = this.lines;
    if (!this.rows.length) {
      this.host.innerHTML = lines.map((_, i) => rowMarkupFor(lines, i)).join(NL);
      this.rows = Array.from(this.host.children).filter((c) => c.classList.contains('wz-row')) as HTMLElement[];
      this.units = lines.map(() => null);
      this.lines = lines.slice();
      this.rows.forEach((_, i) => this.dent(i));
      this.number();
      return;
    }
    let a = 0;
    const minLen = Math.min(old.length, lines.length);
    while (a < minLen && old[a] === lines[a]) a++;
    let bo = old.length - 1, bn = lines.length - 1;
    while (bo >= a && bn >= a && old[bo] === lines[bn]) { bo--; bn--; }
    if (a > bo && a > bn) { this.lines = lines.slice(); return; }
    const mid: string[] = [];
    for (let i = a; i <= bn; i++) mid.push(rowMarkupFor(lines, i));
    const prev = a > 0 ? this.rows[a - 1] : null;
    const next = bo < old.length - 1 ? this.rows[bo + 1] : null;
    const R = range();
    if (prev) R.setStartAfter(prev); else R.setStart(this.host, 0);
    if (next) R.setEndBefore(next); else R.setEnd(this.host, this.host.childNodes.length);
    R.deleteContents();
    const html = mid.length ? (prev ? NL : '') + mid.join(NL) + (next ? NL : '') : (prev && next ? NL : '');
    const frag = R.createContextualFragment(html);
    const fresh = Array.from(frag.children).filter((c) => c.classList.contains('wz-row')) as HTMLElement[];
    R.insertNode(frag);
    this.rows.splice(a, bo - a + 1, ...fresh);
    this.units.splice(a, bo - a + 1, ...fresh.map(() => null));
    this.lines = lines.slice();
    for (let i = a; i < a + fresh.length; i += 1) this.dent(i);
    // a last row's markup depends on its being last (the end guard): when the count changes, the row that was last and the row now last are redrawn
    if (old.length !== lines.length) for (const i of new Set([old.length - 1, lines.length - 1])) if (i >= 0 && i < lines.length) this.redraw(i);
    this.number();
  }

  /** Note marks are measured as they print: as their numbers, never their labels (noteMarks.ts). Counted from this Section's own start. */
  private number(): void { if (this.lines.some((l) => l.includes('[^') || l.includes('[@'))) { printCites(this.host); numberNotes(this.host, { fn: 0, en: 0 }); } if (this.lines.some((l) => l.startsWith('![') || l.startsWith('```figure:'))) numberFigures(this.host, { f: 0, t: 0 }); }   // no mark, no walk; a figure's caption has its number (store/figureNumbers.ts)

  private redraw(i: number): void {
    const html = rowMarkupFor(this.lines, i);
    if (this.rows[i].outerHTML === html) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    const fresh = tmp.firstElementChild as HTMLElement;
    this.rows[i].replaceWith(fresh);
    this.rows[i] = fresh;
    this.units[i] = null;
    this.dent(i);
  }
  /** A plain line's first screen line half an inch in (a paper guide); a marked one (heading, list, quote, its own tab) as its row draws it. Her heading's row stands at the heading's own size: at her
   *  words' size the row itself kept a smaller heading a line of hers tall, which no file does (an 18 pt Page's headings are the file's 14 pt: the count said 6 pages where the PDF had 5) */
  private dent(i: number): void {
    const line = this.lines[i] ?? '', row = this.rows[i];
    if (!row) return;
    const heading = line.includes('#') ? row.querySelector('.md-h1, .md-h2, .md-h3, .md-h4, .md-h5, .md-h6') : null;
    if (heading) row.style.fontSize = `var(--wz-h${heading.className.slice(-1)})`;
    if (this.note) {   // (a source: her citation, the Section's first plain line, hangs half an inch; her note stands set in under it, as the files have it)
      const isPlain = (l: string): boolean => !!l.trim() && !readLead(l, { lists: true }).tokens.length, plain = isPlain(line), first = plain && this.lines.findIndex(isPlain) === i, hung = 36 * PT_PX * FINE;
      row.style.paddingLeft = plain ? `${first ? hung : this.note}px` : '';
      row.style.textIndent = first ? `-${hung}px` : '';
      return;
    }
    if (this.indent) row.style.textIndent = line.trim() && !readLead(line, { lists: true }).tokens.length ? `${this.indent}px` : '';
  }

  /** Measure up to `budget` rows still unmeasured; true when every row has its unit. */
  measureSome(budget: number): boolean {
    let left = budget;
    for (let i = 0; i < this.units.length; i++) {
      if (this.units[i]) continue;
      if (left-- <= 0) return false;
      this.units[i] = fineUnit(this.rows[i]);
    }
    return true;
  }

  /** Re-measure one row now (the per-key path: one contained row's layout). */
  remeasure(i: number, line: string): boolean {
    if (i < 0 || i >= this.rows.length || this.lines.length !== this.rows.length) return false;
    if (this.lines[i] !== line) {
      const marked = /\[[\^@]/.test(line) || /\[[\^@]/.test(this.lines[i]);
      this.lines[i] = line; this.redraw(i);
      if (marked) this.number();
    }
    this.units[i] = fineUnit(this.rows[i]);
    return true;
  }

  get lineCount(): number { return this.lines.length; }
  /** Line `i` as the copy holds it. */
  lineAt(i: number): string { return this.lines[i] ?? ''; }
  /** The clean offset where line `i` starts. */
  offsetOfLine(i: number): number { let p = 0; for (let k = 0; k < i && k < this.lines.length; k++) p += this.lines[k].length + 1; return p; }
  complete(): boolean { return this.units.every(Boolean); }

  /** The lines it holds, each with its clean offset. Only when every row is measured. */
  laid(): { lines: readonly string[]; units: LineUnit[] } | null {
    if (!this.complete()) return null;
    let base = 0;
    const units = this.units.map((u, i) => { const v = { ...(u as LineUnit), base }; base += this.lines[i].length + 1; return v; });
    return { lines: this.lines, units };
  }
}

// ---- the open editor's clean text, caret and points ----
const struck = (t: Text): boolean => !!(t.parentElement && t.parentElement.closest('.fo-struck'));

/** The editor's CLEAN text: Draft and Revise from their rows; Free Write without its struck runs and the end guard (its derived text). */
export function cleanText(ed: HTMLElement): string {
  const R = rowsFor(ed);
  if (R && !R.stale) return R.text;
  let s = '';
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = w.nextNode())) { const t = n as Text; if (!struck(t)) s += t.data; }
  return s.split(EOF_GUARD).join('');
}

/** The caret as a clean offset, or null. */
export function cleanCaret(ed: HTMLElement): number | null {
  const r = rowsCaretOffset(ed);
  if (r !== undefined) return r;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.focusNode || !ed.contains(sel.focusNode)) return null;
  const node = sel.focusNode, off = sel.focusOffset;
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
  let p = 0, t: Node | null;
  const probe = range();
  while ((t = w.nextNode())) {
    const x = t as Text;
    const live = (k: number) => k - (x.data.slice(0, k).split(EOF_GUARD).length - 1);
    if (x === node) return struck(x) ? p : p + live(off);
    probe.setStart(node, off);
    if (probe.comparePoint(x, 0) >= 0) return p;   // the caret sits before this node
    if (!struck(x)) p += live(x.data.length);
  }
  return p;
}

/** A DOM point for clean offset `o` on the live page (the mark's character). */
export function cleanPoint(ed: HTMLElement, o: number): { node: Node; offset: number } | null {
  // Draft and Revise: the row that holds the offset, and the character inside it - a page opens at a row's start, which a plain DOM point
  // resolves to the '\n' between rows (no box to measure); an empty row answers with the row itself
  const R = rowsFor(ed);
  if (R && !R.stale) {
    const i = lineOf(R, o);
    const row = R.rows[i];
    if (row) {
      const local = o - R.starts[i];
      const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      let p = 0, t: Node | null;
      while ((t = w.nextNode())) { const x = t as Text; if (local < p + x.data.length) return { node: x, offset: local - p }; p += x.data.length; }
      return { node: row, offset: 0 };
    }
  }
  const r = rowsDomPoint(ed, o);
  if (r !== undefined) return r;
  const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
  let p = 0, t: Node | null;
  while ((t = w.nextNode())) {
    const x = t as Text;
    if (struck(x)) continue;
    // THE NODE'S STRING IS READ ONCE (Fable, Dec 4, 9:17 pm): asking the node for it at every character made one redraw of the page marks about
    // 80 ms of Free Write at 50,000 words, 150 ms after every scroll, and any key could land in it
    const d = x.data;
    for (let k = 0; k < d.length; k++) {
      if (d[k] === EOF_GUARD) continue;
      if (p === o) return { node: x, offset: k };
      p++;
    }
  }
  return null;
}

// ---- a Doc's sections (each opens a fresh page; the Doc counts on) ----
const listable = (e: JournalEntry): boolean => !e.deletedAt && !e.purgedAt && !getSystemKind(e) && !isPairedPlanBoard(e.id) && e.pageType !== 'board';
/** The open page's Doc, in the writer's order: a set she made lists its pages; anything else is a one-section Doc. Read-time only. */
export function docSections(id: string): JournalEntry[] {
  const e = getJournalEntry(id);
  if (!e) return [];
  const set = e.projectId ? getProject(e.projectId) : null;
  if (!set || isAutoSet(set)) return [e];
  const parts = getJournalEntries().filter((x) => x.projectId === set.id && listable(x)).sort(compareSections);
  return parts.some((x) => x.id === id) ? parts : [e];
}

/** The Doc as the file takes it: its title over the first page (a set she made), and each Section's setup, face, size, name and depth. */
export interface DocPart { /** her Headline, going out as the file's title (reorg/headline.ts) */ headline?: true; /** the window's Title row laid over it (reorg/docFormat.ts) */ titleAt?: 'left' | 'center' | 'none'; titleSize?: number; byline?: string; lone?: true; /** a Section whose break is the form: the file sets it apart from one like it before it (reorg/publishingText.ts) */ apart?: { top: boolean; foot: boolean }; /** under MLA, her name before the page number (headed) */ mlaName?: string; /** a preset's working name: out of the file until she picks where the names stand (reorg/sectionAsks.ts) */ unsaid?: true; /** what a contents calls it, where its name is not said */ listed?: string; /** a size she picked for the whole document in the window: her headings are never under it */ picked?: true; /** as she set the whole document in the Export window (reorg/docFormat.ts): no room between paragraphs, or room even under a guide */ tight?: boolean; /** her name's size there, and whether it stands a third down the page it begins */ nameSize?: number; nameThird?: true; /** its Page's type is Poem: a stanza is kept whole on a page */ poem?: boolean; /** a poem of a collection, a chapter of a book: it begins a page (store/builtSources.ts) */ ownPage?: boolean; /** and what follows it begins another: her Title Page, her list of sources (reorg/publishing.ts) */ endsPage?: boolean; /** no name is printed over it, the file's title among them */ titlePage?: boolean; id: string; text: string; setup: PageSetup; face: string; points: number; name: string; level: number; /** its words are built for it: what she sees there is empty (store/builtSources.ts) */ built?: boolean; /** no heading is printed over it (her Map: the picture has its own title) */ bare?: boolean; /** her Map's picture, where there is land to draw: one picture, turned alone on its page (store/worldMapOut.ts) */ map?: { turned: boolean }; /** her Family Tree's drawing, its own size (store/worldTreeOut.ts) */ tree?: { w: number; h: number }; /** MLA, APA or Chicago (store/proseDoc.ts): no room between paragraphs, headings at 12 pt, the titles as that guide has them */ paper?: 'mla' | 'apa' | 'chicago'; /** its plain lines begin half an inch in */ indent?: boolean; /** APA's abstract; MLA's heading block; a list of sources; a centred line near the head of the Doc's first words (no file title over them) */ abstract?: boolean; blockHead?: boolean; hang?: boolean; own?: boolean; /** To Read Aloud (reorg/docFormat.ts): a paragraph is not split across two sheets */ aloud?: true; /** an annotated bibliography's source (reorg/sectionAsks.ts): its citation hangs, her note is set in */ annot?: true }
/** A paper guide over every Section with words (store/proseDoc.ts walk, which the files are made by): MLA's heading block has no page of its own, APA's abstract has one, and each plain line begins half an inch in. */
function paperRun(entries: readonly JournalEntry[], parts: DocPart[]): void {
  const written = entries.map((x, i) => ({ x, i })).filter(({ i }) => parts[i]!.text.trim() !== '' || (!parts[i]!.bare && parts[i]!.name !== ''));
  const guides = written.filter(({ i }) => parts[i]!.text.trim() !== '').map(({ x }) => styleGuideOf(x.id));
  const paper = guides[0] === 'mla' || guides[0] === 'apa' || guides[0] === 'chicago' ? guides[0] : null;
  if (!paper || !guides.every((g) => g === paper)) return;
  entries.forEach((x, i) => {
    const p = parts[i]!, name = p.name.toLowerCase();
    const blockHead = paper === 'mla' && (!!p.titlePage || name === 'heading block'), abstract = paper === 'apa' && name === 'abstract';
    const indent = !(p.titlePage || blockHead || abstract || p.poem || x.pageType === 'script' || x.pageType === 'board' || x.pageSettings?.template || buildsContents(x));
    parts[i] = { ...p, paper, ...(indent ? { indent: true } : {}), ...(x.pageSettings?.template === 'bibliography' ? { hang: true } : {}),
      ...(blockHead ? { blockHead: true, bare: true, titlePage: false, ownPage: false, endsPage: false } : {}), ...(abstract ? { abstract: true, ownPage: true, endsPage: true } : {}) };
  });
  // she set page 1 herself: a centred line near the head of her first words, so no file title stands over them, nor that Section's name
  const first = written[0];
  if (first && !parts[first.i]!.titlePage && parts[first.i]!.text.split('\n').filter((l) => l.slice(readLead(l, { lists: true }).length).trim()).slice(0, 6).some((l) => readLead(l, { lists: true }).tokens.some((t) => t.kind === 'align-center'))) parts[first.i] = { ...parts[first.i]!, own: true, bare: true };
  const name = paper === 'mla' ? mlaName(parts.map((p) => ({ md: p.text, name: p.name, bare: p.bare, titlePage: p.titlePage, blockHead: p.blockHead })), parts.map((p) => p.setup.headers)) : '';
  if (name) parts.forEach((p, i) => { parts[i] = { ...p, mlaName: name }; });
}
/** A Section's setup as its pages are headed: under MLA her name stands before a top-right number, and no line of its own above it, as the files have it (store/proseDoc.ts). Read after any pick she makes in the Export window. */
export const headed = (p: DocPart): PageSetup => (p.mlaName && p.setup.pageNumbers.on && p.setup.pageNumbers.placement === 'top-right' ? { ...p.setup, headers: { on: false, text: '' }, lead: p.mlaName } : p.setup);

export function docRun(id: string): { title: string | null; parts: DocPart[] } {
  const entries = docSections(id);
  const e = entries.find((x) => x.id === id);
  const set = e?.projectId ? getProject(e.projectId) : null;
  const collection = isCollection(entries), book = bookDepth(entries, menuTypeOf(id)), working = herNames(entries.map((x) => x.pageSettings?.name ?? ''), menuTypeOf(id) as PageType | null);
  const broken = breaksBetween(entries.map((x) => x.pageSettings?.name ?? ''), menuTypeOf(id) as PageType | null);
  const sourced = sourcesOf(entries.map((x) => x.pageSettings?.name ?? ''), menuTypeOf(id) as PageType | null);
  const names = entries.map((x) => x.pageSettings?.name ?? '');
  // her Headline goes out as the file's title (reorg/publishing.ts has the same rule)
  const heads = (x: JournalEntry): boolean => x.pageType !== 'script' && x.pageType !== 'board' && !x.pageSettings?.template && !buildsItself(x) && !buildsContents(x) && goesAsTitle(names, menuTypeOf(id) as PageType | null, x.pageSettings?.name ?? '') && !!titleLine(x.text ?? '');
  const parts: DocPart[] = entries.map((x) => ({
    // a Section that builds itself takes the pages its list takes (store/builtSources.ts)
    id: x.id, text: heads(x) ? asTitleText(x.text ?? '') : withBuilt(x).text || '', setup: pageSetupOf(x.pageSettings), face: x.pageSettings?.face?.name ?? WORD_FACE,
    points: fileSize(x.pageSettings) ?? WORD_POINTS, name: (x.pageSettings?.name ?? '').trim(), level: Math.max(0, Math.min(2, x.pageSettings?.level ?? 0)),
    ...(buildsItself(x) || buildsContents(x) ? { built: true } : {}),
    ...(menuTypeOf(x.id) === 'poem' ? { poem: true, ...(collection ? { ownPage: true } : {}) } : {}),
    ...(book !== null && (x.pageSettings?.level ?? 0) <= book ? { ownPage: true } : {}),
    // her list of sources and her Title Page stand on pages of their own, and no name is printed over a Title Page (reorg/publishing.ts)
    ...(x.pageSettings?.template === 'bibliography' ? { ownPage: true, endsPage: true } : {}),
    ...(sourced(x.pageSettings?.name ?? '') && x.pageType !== 'script' && x.pageType !== 'board' && !x.pageSettings?.template && !buildsItself(x) && !buildsContents(x) ? { annot: true as const } : {}),
    ...(x.pageSettings?.template === 'title' && x.pageType !== 'script' && x.pageType !== 'board' ? { titlePage: true, bare: true, ownPage: true, endsPage: true } : {}),
    // a book's own pages, on a story: each on a page of its own, no name over it (reorg/publishing.ts)
    ...(menuTypeOf(x.id) === 'story' && bookPageOf(x.pageSettings?.name ?? '') ? { bare: true, ownPage: true, endsPage: true } : {}),
    ...(working.has((x.pageSettings?.name ?? '').trim().toLowerCase()) ? { unsaid: true as const, bare: true } : {}),   // a preset's working name prints nowhere until she asks (reorg/publishing.ts)
    ...(heads(x) ? { headline: true as const, bare: true, listed: titleLine(x.text ?? '') } : {}),
    ...(broken && x.pageType !== 'script' && x.pageType !== 'board' && !x.pageSettings?.template && !buildsItself(x) && !buildsContents(x) && !(menuTypeOf(x.id) === 'story' && bookPageOf(x.pageSettings?.name ?? '')) ? { apart: breakEnds(x.text ?? '') } : {}),
    ...((x.text ?? '').trim() && takesHerTitle(entries.map((o) => o.pageSettings?.name ?? ''), menuTypeOf(id) as PageType | null, x.pageSettings?.name ?? '') ? { listed: firstLine(x.text ?? '') } : {}),   // (the contents call it by her title)
    ...(isMapSection(x) ? { bare: true, ...((m) => (m ? { map: m } : {}))(mapStands(x)) } : {}),
    // her Family Tree under its name; with nobody in it, nothing, its name either
    ...(isTreeSection(x) ? ((t) => (t ? { tree: t } : { bare: true }))(treeStands(x)) : {}),
  }));
  paperRun(entries, parts);
  // a Contents takes the lines of the names after it
  entries.forEach((x, i) => { if (buildsContents(x)) parts[i] = { ...parts[i]!, text: contentsRows(x.id, parts).map((r) => r.name).join('\n') }; });
  return { title: set && !isAutoSet(set) && !unnamedDoc(set.title) && entries.every((x) => x.projectId === set.id) ? set.title : null, parts };
}

// a Section that is not open, laid in a copy of the open page's chain in ITS OWN dress, kept in memory by text, chain and dress (never stored). Only the newest are kept (`cap`: the last 64 laid, or the
// whole of a Doc longer than that, so a long Doc is not laid again at every pause) [pageMeasure §3]
export type Laid = { lines: readonly string[]; units: LineUnit[] };
export const LAID_KEPT = 64;
const laidSections = new Map<string, Laid>();
/** A face that lands late wraps her lines anew: every kept layout (and every face read off her browser) is forgotten, so the next walk lays them again. */
export function forgetLaid(): void { laidSections.clear(); measured.clear(); }
const laidKey = (key: string, dress: Dress, text: string): string => `${key}|${dressKey(dress)}\u0000${text}`;
/** The Section as last laid, or undefined when it must be laid again. */
export function laidKept(key: string, dress: Dress, text: string): Laid | undefined {
  const k = laidKey(key, dress, text);
  const hit = laidSections.get(k);
  if (hit) { laidSections.delete(k); laidSections.set(k, hit); }
  return hit;
}
/** Lay one Section now (its whole text, in one copy) and keep it. */
export function layText(chain: Level[], key: string, dress: Dress, text: string, cap: number): Laid {
  const L = new LetterPage(chain, key, dress);
  try {
    L.setLines(text.split(NL)); L.measureSome(Infinity);
    const laid = L.laid() ?? { lines: [], units: [] };
    keepLast(laidSections, laidKey(key, dress, text), laid, cap);
    return laid;
  } finally { L.destroy(); }
}
