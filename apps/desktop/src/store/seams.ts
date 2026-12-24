// PAGE NUMBERS S2: THE SEAM (Nick, Dec 19; Fable, Dec 21 1:05 pm and Dec 23 8:53: "as you have drawn it. Build."). In Revise, at each page break the text parts one page inch: her footer and the page number at
// the foot of the page above, the next page's header at the head of the page below, the break's own mark at its middle. A seam is a span with NO TEXT (its words are CSS content drawn from data attributes,
// styles/23-page-breaks.css), set into the row before the SCREEN line that holds the break (D6), so it is in no saved text, copy, search, spelling or word count. Every span here is inline: a block-level
// one would add a newline to innerText, which the editor reads. The places are kept here, moved with her edits, and put back right after every write of a row, in the same task, so no frame shows one missing.

/** One seam: `brk` is the break's clean offset (its identity, and the mark's), `at` the offset in the page's text where its screen line starts. */
export interface Seam {
  brk: number; at: number;
  foot: string; footNum: string; footRight: boolean;
  head: string; headNum: string;
  /** Where a figure left room at this page's foot (store/fillSpace.ts): the app's words and its press, drawn as CSS content like the rest. */
  fill?: { line: string; press: string; start: number; n: number; label: string };
}

export const SEAM = 'wz-seam';
const STATE = new WeakMap<HTMLElement, Seam[]>();

export const seamsOf = (el: HTMLElement): Seam[] => STATE.get(el) ?? [];
// what a seam says, made once per seam: it is compared on every key
const SIGS = new WeakMap<Seam, string>();
const sigOf = (s: Seam): string => { let v = SIGS.get(s); if (v === undefined) { v = JSON.stringify([s.foot, s.footNum, s.footRight, s.head, s.headNum, s.fill ?? null]); SIGS.set(s, v); } return v; };
/** Whether every seam the page should carry is on it. */
export const seamsStand = (el: HTMLElement): boolean => el.getElementsByClassName(SEAM).length === (STATE.get(el)?.length ?? 0);

/** Whether a node is a seam or stands inside one (the observers on the page skip their own). */
export const inSeam = (n: Node): boolean => !!(n instanceof Element ? n : n.parentElement)?.closest(`.${SEAM}`);

/** The page's text changed: the region that starts at `from` held `before` and now holds `after`. A seam past the change moves with the words; one at it or before it stays. */
export function moveSeams(el: HTMLElement, from: number, before: string, after: string): void {
  const list = STATE.get(el);
  if (!list || !list.length || before === after) return;
  const n = Math.min(before.length, after.length);
  let p = 0;
  while (p < n && before.charCodeAt(p) === after.charCodeAt(p)) p++;
  const d = after.length - before.length;
  for (const s of list) if (s.at > from + p) s.at = Math.max(from + p, s.at + d);
}

function half(kind: 'foot' | 'head', text: string, num: string, right: boolean): HTMLElement {
  const e = document.createElement('span');
  e.className = `wz-seam-${kind}`;
  e.setAttribute('data-a', text);
  e.setAttribute('data-b', num);
  if (right) e.setAttribute('data-right', '');
  return e;
}
// FILL THIS SPACE (MOBILE-B; figures-build-brief-dec23.md F2): spans only, and their words are CSS content, so a seam still holds no text
export function fillOf(fill: NonNullable<Seam['fill']>, className = `${SEAM}-fill`): HTMLElement {
  const e = document.createElement('span');
  e.className = className;
  e.setAttribute('data-fill', '');
  e.contentEditable = 'false';
  const line = document.createElement('span');
  line.setAttribute('data-fill-line', '');
  line.setAttribute('data-a', fill.line);
  const press = document.createElement('span');
  press.setAttribute('data-fill-press', '');
  press.setAttribute('data-a', fill.press);
  press.setAttribute('role', 'button');
  press.tabIndex = 0;
  press.setAttribute('aria-label', `${fill.press}. ${fill.line}`);
  press.setAttribute('data-fill-start', String(fill.start));
  press.setAttribute('data-fill-n', String(fill.n));
  press.setAttribute('data-fill-label', fill.label);
  e.append(line, press);
  return e;
}
function make(s: Seam): HTMLElement {
  const e = document.createElement('span');
  e.className = SEAM;
  e.contentEditable = 'false';
  e.setAttribute('aria-hidden', 'true');
  e.setAttribute('data-brk', String(s.brk));
  e.setAttribute('data-sig', sigOf(s));
  e.append(half('foot', s.foot, s.footNum, s.footRight), half('head', s.head, s.headNum, true));
  if (s.fill) { e.classList.add(`${SEAM}--fill`); e.removeAttribute('aria-hidden'); e.prepend(fillOf(s.fill)); }
  return e;
}

// A HIGHLIGHT IS A SPAN THAT PAINTS (store/markDraw.ts, `.wz-mk`): a seam inside one made it paint its ground and line across the whole page, over her footer (Fable, Dec 23, 10:49). So the span is cut
// there, the same class and id on both halves with the seam between, and joined again whenever the seam comes off. The second half says it is one, so no other two spans are ever joined.
const CUT = 'data-seam-cut';
/** Her selection within `root` as places in its text, to be set again after spans are cut or joined round it. */
function holdSelection(root: Node): () => void {
  const sel = window.getSelection();
  if (!sel || !sel.anchorNode || !sel.focusNode || !root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) return () => { /* she is not here */ };
  const at = (n: Node, o: number): number => { const r = document.createRange(); r.setStart(root, 0); r.setEnd(n, o); return r.toString().length; };
  const a = at(sel.anchorNode, sel.anchorOffset), f = at(sel.focusNode, sel.focusOffset);
  const point = (p: number): [Node, number] => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let acc = 0, last: Text | null = null;
    for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n as Text; if (p <= acc + t.data.length) return [t, p - acc]; acc += t.data.length; last = t; }
    return last ? [last, last.data.length] : [root, 0];
  };
  return () => { const x = point(a), y = point(f); sel.setBaseAndExtent(x[0], x[1], y[0], y[1]); };
}
/** Join the halves again (their seam already gone). */
export function joinCuts(root: ParentNode): void {
  for (const b of Array.from(root.querySelectorAll(`[${CUT}]`))) {
    const a = b.previousSibling;
    if (a instanceof Element) { while (b.firstChild) a.appendChild(b.firstChild); b.remove(); }
    else b.removeAttribute(CUT);
  }
}

/** Put one seam into `row` before its character `col` (the row's own text, the end guard not counted). */
function insertAt(row: HTMLElement, col: number, seam: HTMLElement): void {
  // a figure's row is one block (store/figureDraw.ts): its seam stands above the whole of it, never inside the drawing
  if (col <= 0 && row.querySelector(':scope > .md-fig')) { row.insertBefore(seam, row.firstChild); return; }
  const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  let acc = 0;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n as Text;
    if (t.parentElement?.closest('.md-eof-guard')) break;
    if (acc + t.data.length > col) {
      // never inside a collapsed mark; and at an element's first character, before the element
      const hidden = t.parentElement?.closest('.md-mark-hidden');
      let at: Node = hidden && row.contains(hidden) ? hidden : t;
      let off = hidden ? 0 : col - acc;
      while (off === 0 && at.parentNode && at.parentNode !== row && !at.previousSibling) at = at.parentNode;
      const mark = (at instanceof Element ? at.parentElement : at.parentElement)?.closest('.wz-mk');
      if (mark && row.contains(mark)) {
        const back = holdSelection(row);
        const tail = document.createRange();
        if (off === 0) tail.setStartBefore(at); else tail.setStart(at, off);
        tail.setEndAfter(mark.lastChild!);
        const second = mark.cloneNode(false) as Element;
        second.setAttribute(CUT, '');
        second.appendChild(tail.extractContents());
        mark.after(seam, second);
        back();
        return;
      }
      const r = document.createRange();
      if (off === 0) r.setStartBefore(at); else r.setStart(at, off);
      r.collapse(true);
      r.insertNode(seam);
      return;
    }
    acc += t.data.length;
  }
  const guard = row.querySelector(':scope > .md-eof-guard');
  row.insertBefore(seam, guard);
}

/** Make every row that should carry a seam carry it. Cheap where nothing is missing: a row that still holds its seams is left alone. */
export function placeSeams(el: HTMLElement, rows: ReadonlyArray<HTMLElement | null>, starts: readonly number[]): void {
  const list = STATE.get(el);
  if (!list || !list.length || !rows.length || el.getAttribute('spellcheck') !== 'true') return;   // Revise only
  const rowOf = (p: number): number => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid]! <= p) lo = mid; else hi = mid - 1; } return lo; };
  for (let k = 0; k < list.length;) {
    const i = rowOf(list[k]!.at);
    let j = k + 1;
    while (j < list.length && rowOf(list[j]!.at) === i) j++;
    const row = rows[i];
    if (row) {
      const have = row.getElementsByClassName(SEAM);
      const whole = have.length === j - k && Array.from(have).every((e, n) => e.getAttribute('data-sig') === sigOf(list[k + n]!));
      if (!whole) {
        liftSeams(row);
        for (let n = j - 1; n >= k; n--) insertAt(row, list[n]!.at - starts[i]!, make(list[n]!));   // the last first, so each earlier offset still counts the same text
      }
    }
    k = j;
  }
}

/** The same seams, their breaks' offsets moved by her typing: only the names the marks find them by change. `brks` is in the page's own order. */
export function renumberSeams(el: HTMLElement, brks: readonly number[]): void {
  const list = STATE.get(el);
  if (!list) return;
  const drawn = el.getElementsByClassName(SEAM);
  for (let i = 0; i < list.length && i < brks.length; i++) { list[i]!.brk = brks[i]!; drawn[i]?.setAttribute('data-brk', String(brks[i])); }
}

/** Take a row's seams off, and join what they had cut. */
function liftSeams(row: HTMLElement): void {
  const seams = row.getElementsByClassName(SEAM);
  if (!seams.length) return;
  const back = row.querySelector(`[${CUT}]`) ? holdSelection(row) : null;
  while (seams.length) seams[0]!.remove();
  if (back) { joinCuts(row); back(); }
}
/** Take every seam off the page (a new list follows, or none). */
export function stripSeams(el: HTMLElement): void {
  for (const row of Array.from(el.getElementsByClassName(SEAM), (e) => e.closest('.wz-row'))) if (row) liftSeams(row as HTMLElement);
  for (const e of Array.from(el.getElementsByClassName(SEAM))) e.remove();
}
export function setSeams(el: HTMLElement, list: Seam[], rows: ReadonlyArray<HTMLElement | null>, starts: readonly number[]): void {
  stripSeams(el);
  if (list.length) STATE.set(el, [...list].sort((a, b) => a.at - b.at)); else STATE.delete(el);
  placeSeams(el, rows, starts);
}

/** BACKSPACE AND DELETE BESIDE A SEAM: the browser would take the span itself (it holds no text, so her letter would stay and the seam come straight back). The caret steps to the seam's other side first, the
 *  same place in her words, and the key then does what it always did. */
export function stepOffSeam(ed: HTMLElement, forward: boolean): void {
  const sel = window.getSelection();
  if (!sel || !sel.isCollapsed || !sel.anchorNode || !ed.contains(sel.anchorNode)) return;
  const node = sel.anchorNode, off = sel.anchorOffset;
  const isSeam = (n: Node | null): n is Element => n instanceof Element && n.classList.contains(SEAM);
  // the node that stands right beside the caret on the side the key works on
  let beside: Node | null = null;
  if (node.nodeType === Node.TEXT_NODE && (forward ? off < (node as Text).length : off > 0)) return;
  if (node.nodeType === Node.ELEMENT_NODE) beside = node.childNodes[forward ? off : off - 1] ?? null;
  for (let at: Node | null = node; !beside && at && at !== ed; at = at.parentNode) beside = forward ? at.nextSibling : at.previousSibling;
  while (beside && !isSeam(beside) && beside.nodeType === Node.ELEMENT_NODE) beside = forward ? beside.firstChild : beside.lastChild;
  if (!isSeam(beside)) return;
  let other: Node | null = forward ? beside.nextSibling : beside.previousSibling;
  while (other && other.nodeType === Node.ELEMENT_NODE) other = forward ? other.firstChild : other.lastChild;
  if (other && other.nodeType === Node.TEXT_NODE) { const k = forward ? 0 : (other as Text).length; sel.collapse(other, k); return; }
  const parent = beside.parentNode!;
  const i = Array.prototype.indexOf.call(parent.childNodes, beside);
  sel.collapse(parent, forward ? i + 1 : i);
}

/** The offset in `row`'s own text where the screen line holding its character `col` starts. */
export function screenLineStart(row: HTMLElement, col: number): number {
  const nodes: { t: Text; base: number }[] = [];
  const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  let len = 0;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n as Text;
    if (t.parentElement?.closest(`.md-eof-guard, .${SEAM}`)) continue;
    nodes.push({ t, base: len });
    len += t.data.length;
  }
  if (col <= 0 || col >= len) return Math.max(0, Math.min(col, len));
  const R = document.createRange();
  const boxAt = (c: number): DOMRect | null => {
    // the first DRAWN character from c on (a collapsed mark has no box)
    for (let i = c, tries = 0; i < len && tries < 40; i++, tries++) {
      let k = nodes.length - 1;
      while (k > 0 && nodes[k]!.base > i) k--;
      const { t, base } = nodes[k]!;
      R.setStart(t, i - base); R.setEnd(t, i - base + 1);
      const q = Array.from(R.getClientRects()).find((r) => r.height >= 4 && r.width > 0);
      if (q) return q;
    }
    return null;
  };
  const here = boxAt(col);
  if (!here) return col;
  let lo = 0, hi = col;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const q = boxAt(mid);
    if (q && q.top + q.height / 2 >= here.top) hi = mid; else lo = mid + 1;
  }
  return lo;
}

// THE PAGE'S TWO ENDS: page 1's header and the last page's footer have no break to stand at. Each is a block beside the text in the editor's wrapper, never inside the editable: no caret, key or copy meets it
export interface PageEnd { a: string; b: string; right: boolean }
export function setEnds(ed: HTMLElement, head: PageEnd | null, foot: PageEnd | null): void {
  const wrap = ed.parentElement;
  if (!wrap) return;
  for (const [name, spec] of [['head', head], ['foot', foot]] as const) {
    let e = wrap.querySelector(`:scope > .wz-page-end[data-end="${name}"]`);
    if (!spec || (!spec.a && !spec.b)) { e?.remove(); continue; }
    if (!e) {
      e = document.createElement('div');
      e.className = 'wz-page-end';
      e.setAttribute('data-end', name);
      e.setAttribute('aria-hidden', 'true');
    }
    if (e.getAttribute('data-a') !== spec.a) e.setAttribute('data-a', spec.a);
    if (e.getAttribute('data-b') !== spec.b) e.setAttribute('data-b', spec.b);
    e.toggleAttribute('data-right', spec.right);
    if (name === 'head') { if (e.nextSibling !== ed) wrap.insertBefore(e, ed); }
    else if (ed.nextSibling !== e) wrap.insertBefore(e, ed.nextSibling);
  }
}
