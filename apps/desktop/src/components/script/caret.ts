
import { windowFoot } from '../../store/caretInView';
import { paintScaleOf } from '../../store/paintScale';

// the script page's vertical policy: focus never scrolls; the box moves only to keep the CARET visible, and only by the minimum; no animation, no fraction, no home [ScriptEditor §2]
function scrollBoxOf(node: HTMLElement): HTMLElement | null {
  for (let p = node.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === 'auto' || oy === 'scroll') return p;
  }
  return null;
}

function caretRectIn(node: HTMLElement): DOMRect {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    if (node.contains(range.startContainer)) {
      const r = range.getBoundingClientRect();
      // A collapsed range in an EMPTY contenteditable can report all zeros;
      // the element's own box is the honest fallback for "where the caret is".
      if (r.height > 0 || r.width > 0 || r.top !== 0) return r;
    }
  }
  return node.getBoundingClientRect();
}

// SCRIPT batch 3, item 14: a jump to a scene rests its slugline a few lines under the top of the box, so what follows it is in view; as ever, no animation
export function restNearTop(node: HTMLElement): void {
  const box = scrollBoxOf(node);
  if (box) box.scrollTop += (node.getBoundingClientRect().top - box.getBoundingClientRect().top) / paintScaleOf(box) - 48;
  else window.scrollBy(0, node.getBoundingClientRect().top - 96);
}

export function keepCaretVisible(node: HTMLElement): void {
  const caret = caretRectIn(node);
  const box = scrollBoxOf(node);
  if (box) {
    const view = box.getBoundingClientRect();
    const foot = Math.min(view.bottom, windowFoot());   // in Nomad the land stands in front of the foot, and her line is kept over it, as on a Page (store/caretInView.ts); elsewhere the box's own
    if (caret.top >= view.top && caret.bottom <= foot) return;      // clause 2 — it does not move
    box.scrollTop += caret.top < view.top ? caret.top - view.top : caret.bottom - foot;
    return;
  }
  // Below the framed gate there is no bounded cap; the window is the box.
  if (caret.top >= 0 && caret.bottom <= window.innerHeight) return;
  window.scrollBy(0, caret.top < 0 ? caret.top : caret.bottom - window.innerHeight);
}

// THE KEYS CROSS A SCRIPT'S LINES (the walk with no mouse, NOMAD, Dec 25). Each line is an editor of its own, so the browser's Up and Down stop at its edge: these say when she is on its first or last row, and which letter of the next line stands in her column.
const rowsOf = (n: Node): DOMRect[] => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].filter((q) => q.height > 0); };
// where a row wraps, one place is both the end of a row and the start of the next, and the browser gives the first: her caret stands before a letter, so that letter says which row she is on
function caretRow(node: HTMLElement): DOMRect {
  const text = node.firstChild, at = getCaretOffset(node);
  if (!(text instanceof Text) || at >= text.data.length) return caretRectIn(node);
  const r = document.createRange(); r.setStart(text, at); r.setEnd(text, at + 1);
  return [...r.getClientRects()].find((q) => q.height > 0) ?? caretRectIn(node);
}
export const caretColumn = (node: HTMLElement): number => caretRow(node).left;
export function onEdgeRow(node: HTMLElement, up: boolean): boolean {
  const c = caretRow(node), rows = rowsOf(node);
  return !rows.length || (up ? c.top - Math.min(...rows.map((q) => q.top)) : Math.max(...rows.map((q) => q.bottom)) - c.bottom) < c.height * 0.6;
}
/** The letter nearest her column on one row of a line, or of the part of it a page holds. Read from the end when the row is near it. */
function letterOnRow(part: HTMLElement | undefined, x: number, fromEnd: boolean, pick: (rows: DOMRect[]) => DOMRect | undefined): number | null {
  const text = part?.firstChild;
  if (!(text instanceof Text) || !text.data) return null;
  const row = pick(rowsOf(text)), r = document.createRange(), n = text.data.length;
  let best: number | null = null, far = Infinity;
  for (let k = 0; row && k < n; k += 1) {
    const i = fromEnd ? n - 1 - k : k; r.setStart(text, i); r.setEnd(text, i + 1); const q = r.getBoundingClientRect();
    if (!q.width) continue;
    if (Math.abs(q.top - row.top) > row.height * 0.5) { if (best !== null) break; continue; }   // past that row: the rest of a long speech is not read
    for (const [at, edge] of [[i, q.left], [i + 1, q.right]]) if (Math.abs(edge - x) < far) { far = Math.abs(edge - x); best = at; }
  }
  return best === null ? null : best + (Number(part!.dataset.charOffset) || 0);
}
/** The letter of that line nearest her column: on its first row going down, on its last going up. */
export function letterInColumn(index: number, x: number, up: boolean): number | null {
  const parts = [...document.querySelectorAll<HTMLElement>(`.script-sheet .script-el[data-doc-index="${index}"]`)];
  return letterOnRow(up ? parts[parts.length - 1] : parts[0], x, up, (rows) => (up ? rows[rows.length - 1] : rows[0]));
}
/** PAGE DOWN AND PAGE UP (Fable, Dec 25, 11:45 pm: "Her caret goes with the view, a screenful at a time, as on a Page"). The view goes; this is the line, and the letter in her column, that stand where her caret stood on the screen; past the script's last row or its first, that end of it. */
export function aScreenAway(node: HTMLElement, x: number, up: boolean): { index: number; at: number | 'start' | 'end' } | null {
  const box = scrollBoxOf(node), lines = [...document.querySelectorAll<HTMLElement>('.script-sheet .script-el[data-doc-index]')];
  if (!box || !lines.length) return null;
  const view = box.getBoundingClientRect(), way = (up ? -0.875 : 0.875) * (Math.min(view.bottom, windowFoot()) - view.top), scale = paintScaleOf(box), was = box.scrollTop, stood = caretRow(node);
  box.scrollTop += way / scale;
  const y = stood.top + stood.height / 2 + way - (box.scrollTop - was) * scale, end = lines[up ? 0 : lines.length - 1]!, edge = end.getBoundingClientRect();
  if (up ? y < edge.top : y > edge.bottom) {
    // the end of the script: the view stops with her last line in the middle of it, never at its top edge over an empty page (in Nomad the edge's fade lay on it: the pictures of the forty pages, Dec 26). It never goes back past where it stood
    if (!up) { const low = edge.bottom - view.top, mid = Math.abs(way) / 1.75; if (low < mid) box.scrollTop = Math.max(was, box.scrollTop - (mid - low) / scale); }
    return { index: Number(end.dataset.docIndex), at: up ? 'start' : 'end' };
  }
  const off = (q: DOMRect): number => Math.max(q.top - y, y - q.bottom, 0), line = lines.reduce((a, b) => (off(b.getBoundingClientRect()) < off(a.getBoundingClientRect()) ? b : a));
  return { index: Number(line.dataset.docIndex), at: letterOnRow(line, x, false, (rows) => rows.reduce((a, b) => (off(b) < off(a) ? b : a), rows[0]!)) ?? 'start' };
}

// -- caret helpers: a live element here is always a single text node (or
// none, when empty) — plaintext-only guarantees no nested markup. ----------
export function getCaretOffset(el: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer)) return 0;
  const pre = range.cloneRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.startContainer, range.startOffset);
  return pre.toString().length;
}

// SCRIPT #3: where the selection ENDS in this line (the same as getCaretOffset when nothing is selected). A selection running out past the line ends at the line's end.
export function getSelectionEndOffset(el: HTMLElement): number {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return 0;
  const range = sel.getRangeAt(0);
  const pre = range.cloneRange();
  pre.selectNodeContents(el);
  if (!el.contains(range.endContainer)) return el.contains(range.startContainer) ? pre.toString().length : 0;
  pre.setEnd(range.endContainer, range.endOffset);
  return pre.toString().length;
}

export function setCaretOffset(el: HTMLElement, offset: number): void {
  const sel = window.getSelection();
  if (!sel) return;
  const textNode = el.firstChild;
  const range = document.createRange();
  if (!textNode) {
    range.setStart(el, 0);
  } else {
    const len = textNode.textContent?.length ?? 0;
    range.setStart(textNode, Math.max(0, Math.min(offset, len)));
  }
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}

