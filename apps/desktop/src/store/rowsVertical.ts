import { holdsRows, rowsFor } from './lineRows';
import { SEAM } from './seams';
import { revealCaret, scrollerOf, windowFoot } from './caretInView';
import { paintScaleOf } from './paintScale';

// THE PAGE'S ROWS AND THE VERTICAL KEYS (#65, #62). The page's rows (store/lineRows.ts) are inline-blocks, and the browser's Up and Down do not cross them the way they cross lines of one block:
//   #65 - ArrowUp INTO A WRAPPED PARAGRAPH. The browser enters an inline-block from below at its FIRST line: Up from a short paragraph into a wrapped one above landed on that paragraph's top line and skipped its lower lines (the probe: block or inline
//         rows land on the last line, inline-block rows on the first; containment and baseline are not the cause). The rows' CSS carries the typing speed (contain), so it stays; this one step is done here: when the caret is on a row's first visual
//         line and the row above wraps over more than one line, Up puts the caret on that row's LAST visual line, at the writer's column. Every other Up (inside a row, above a one-line row, a selection collapsing) is left to the browser.
//   #62 - THE COLUMN. A run of Up and Down keys keeps the column the first of them started from: Down through a SHORTER paragraph and back Up must return to the column the writer left, not the one the short line cut it to; the column is read once,
//         when a run starts, and kept until any other key, a click, or the editor losing focus ends the run. And DOWN FROM AN EMPTY ROW: the browser cannot leave an empty inline-block row downward (the caret stays in it), so Down from an empty row
//         puts the caret on the first line of the row below, at the column of the run. And UP FROM AN EMPTY ROW: the browser puts the caret at the start of the row above, not at the column of the run: Up from an empty row
//         puts the caret on the LAST line of the row above, at the column of the run.
// Shift+Up and Shift+Down extend the selection the same way. Everything else (inside a row, a one-line neighbour, a selection collapsing, composing) is left to the browser; a caret that cannot be placed here is never an error into the writer's key.
const live = new WeakMap<HTMLElement, { x: number; owned: boolean; reset: boolean }>();   // the column of the run of vertical keys in progress, per editor; owned = this file has already moved the caret in the run

/** A click, a lost focus or any key that is not Up or Down ends the run: the next vertical key reads the column afresh. */
export function clearVerticalGoal(el: HTMLElement): void { live.delete(el); }

const BOXED = '.md-line, .md-mark-tall, .md-mark-ahead';
const MODIFIER_ONLY = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'AltGraph']);

const lineRects = (node: Node): DOMRect[] => {
  // the letters' own boxes, never the box a list or a quote is drawn in: that one is as tall as all its lines, and a bullet that turns over was taken for one line (Fable, Dec 26)
  const r = document.createRange(), all: DOMRect[] = [], words = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  for (let n = words.nextNode(); n; n = words.nextNode()) { if (n.parentElement?.closest('.md-mark-hidden')) continue; r.selectNodeContents(n); all.push(...r.getClientRects()); }
  // a page's seam (store/seams.ts) is a box with no line of text in it: it is not a line the caret can stand on
  const seams = node instanceof Element ? [...node.getElementsByClassName(SEAM)].map((e) => e.getBoundingClientRect()) : [];
  return all.filter((q) => q.height > 0 && q.width >= 0 && !seams.some((z) => q.top >= z.top - 1 && q.bottom <= z.bottom + 1));
};

/** A row's rectangles grouped into its visual lines (one entry per line: where it starts, its top and its middle), top to bottom. */
function distinctLines(rects: DOMRect[]): Array<{ top: number; left: number; mid: number }> {
  const sorted = [...rects].sort((a, b) => a.top - b.top || a.left - b.left);
  const out: Array<{ top: number; left: number; mid: number; bottom: number }> = [];
  for (const q of sorted) {
    const last = out[out.length - 1];
    if (last && q.top < last.top + (last.bottom - last.top) * 0.5) { last.left = Math.min(last.left, q.left); last.bottom = Math.max(last.bottom, q.bottom); last.mid = (last.top + last.bottom) / 2; }
    else out.push({ top: q.top, left: q.left, bottom: q.bottom, mid: q.top + q.height / 2 });
  }
  return out;
}

interface Where { row: HTMLElement; at: number; atRowStart: boolean; atRowEnd: boolean; fnode: Node; foff: number }

/** The row the selection's focus is in (a caret at a row's START is often drawn in the separator BETWEEN rows, after its newline, or on the host itself: the row it starts is the one that follows). */
function whereIs(el: HTMLElement, rows: HTMLElement[], sel: Selection): Where | null {
  const fnode = sel.focusNode, foff = sel.focusOffset;
  if (!fnode || !el.contains(fnode)) return null;
  const fe = fnode.nodeType === 1 ? (fnode as Element) : fnode.parentElement;
  let row = fe ? (fe.closest('.wz-row') as HTMLElement | null) : null;
  let atRowStart = false, atRowEnd = false;
  // (a selection that grows upward leaves its end in front of the newline BEHIND a row: that is the row's end; Fable, Dec 26)
  if (!row && fnode.nodeType === 3 && foff === 0 && holdsRows(el, fnode.parentNode)) {
    let was: Node | null = fnode.previousSibling;
    while (was && was.nodeType !== 1) was = was.previousSibling;
    if (was && (was as Element).classList.contains('wz-chunk')) was = [...(was as Element).querySelectorAll(':scope > .wz-row')].pop() ?? null;
    if (was && (was as Element).classList.contains('wz-row')) { row = was as HTMLElement; atRowEnd = true; }
  }
  if (!row) {
    let next: Node | null = null;
    if (holdsRows(el, fnode)) next = fnode.childNodes[foff] ?? null;
    else if (holdsRows(el, fnode.parentNode) && fnode.nodeType === 3 && foff === (fnode as Text).length) next = fnode.nextSibling ?? (fnode.parentNode !== el ? fnode.parentNode!.nextSibling : null);
    while (next && next.nodeType !== 1) next = next.nextSibling;
    if (next && (next as Element).classList.contains('wz-chunk')) next = (next as Element).querySelector(':scope > .wz-row');
    if (next && (next as Element).classList.contains('wz-row')) { row = next as HTMLElement; atRowStart = true; }
  }
  if (!row) return null;
  const at = rows.indexOf(row);
  return at < 0 ? null : { row, at, atRowStart, atRowEnd, fnode, foff };
}

/** Where the caret is drawn: its top, left and height (a caret at a row's start: the row's first line). */
function caretBox(w: Where): { top: number; left: number; height: number } | null {
  const own = lineRects(w.row);
  if (w.atRowStart) {
    if (!own.length) return null;
    const f = own.reduce((m, q) => (q.top < m.top ? q : m), own[0]);
    return { top: f.top, left: f.left, height: f.height };
  }
  if (w.atRowEnd) {
    if (!own.length) return null;
    const l = own.reduce((m, q) => (q.top > m.top + 1 || (Math.abs(q.top - m.top) <= 1 && q.right > m.right) ? q : m), own[0]);
    return { top: l.top, left: l.right, height: l.height };
  }
  // a collapsed range at a soft wrap reports the END of the line above (a quirk of its rectangle, not where the caret is drawn): the line a position is on is the line of the character AFTER it
  if (w.fnode.nodeType === 3 && w.foff < (w.fnode as Text).length) {
    const ch = document.createRange();
    ch.setStart(w.fnode, w.foff);
    ch.setEnd(w.fnode, w.foff + 1);
    const c = [...ch.getClientRects()].find((x) => x.height > 0);
    if (c) return { top: c.top, left: c.left, height: c.height };
  }
  const here = document.createRange();
  here.setStart(w.fnode, w.foff);
  here.collapse(true);
  const q = [...here.getClientRects()].find((x) => x.height > 0) ?? here.getBoundingClientRect();
  if (q && q.height > 0) return { top: q.top, left: q.left, height: q.height };
  // behind a mark that is not drawn (a bullet's, a style's) the caret has no height of its own: it is drawn where the next letter stands, or behind the row's last one (Fable, Dec 26)
  const letters = document.createTreeWalker(w.row, NodeFilter.SHOW_TEXT), one = document.createRange();
  let past = false, last: DOMRect | null = null;
  for (let n = letters.nextNode() as Text | null; n; n = letters.nextNode() as Text | null) {
    for (let i = n === w.fnode ? w.foff : 0; i < n.data.length; i += 1) {
      one.setStart(n, i); one.setEnd(n, i + 1);
      const z = [...one.getClientRects()].find((x) => x.height > 0);
      if (z && (past || n === w.fnode)) return { top: z.top, left: z.left, height: z.height };
      if (z) last = z;
    }
    if (n === w.fnode) past = true;
  }
  if (last) return { top: last.top, left: last.right, height: last.height };
  // an empty row has no text to draw a rectangle from: its own box is where the caret stands
  const rb = w.row.getBoundingClientRect();
  return own.length === 0 && rb.height > 0 ? { top: rb.top, left: rb.left, height: rb.height } : null;
}

const pointToCaret = (x: number, y: number): { node: Node; offset: number } | null => {
  const d = document as unknown as { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
  if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, offset: p.offset } : null; }
  if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, offset: r.startOffset } : null; }
  return null;
};

/** The caret position on `row`'s line at height `mid` nearest column `x`, read from the letters' own boxes: it answers where the point lookup cannot (a line outside the window). */
function letterNear(row: HTMLElement, x: number, mid: number): { node: Node; offset: number } | null {
  const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  let best: { node: Node; offset: number } | null = null, far = Infinity;
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n as Text;
    for (let i = 0; i < t.data.length; i++) {
      r.setStart(t, i); r.setEnd(t, i + 1);
      const q = [...r.getClientRects()].find((z) => z.height > 0 && z.width > 0);
      if (!q || Math.abs(q.top + q.height / 2 - mid) > q.height * 0.5) continue;
      if (Math.abs(q.left - x) < far) { far = Math.abs(q.left - x); best = { node: t, offset: i }; }
      if (Math.abs(q.right - x) < far) { far = Math.abs(q.right - x); best = { node: t, offset: i + 1 }; }
    }
  }
  return best;
}

/** Handles the key and returns true when it did (the caller has nothing more to do); false leaves it to the browser. */
export function rowsVerticalKey(el: HTMLElement, e: KeyboardEvent): boolean {
  try {
    const vertical = (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (!vertical) { if (!MODIFIER_ONLY.has(e.key)) live.delete(el); return false; }
    if (e.isComposing) return false;
    const R = rowsFor(el);
    const sel = window.getSelection();
    if (!R || !sel || !sel.rangeCount) return false;
    if (!e.shiftKey && !sel.isCollapsed) { live.delete(el); return false; }   // a vertical key over a selection collapses it: native (and the column is read afresh from the caret it leaves)
    const w = whereIs(el, R.rows, sel);
    if (!w) return false;
    const box = caretBox(w);
    // the run's column: read once, when the run starts, from where the caret is drawn
    let g = live.get(el);
    if (!g) { if (!box) return false; g = { x: box.left, owned: false, reset: false }; live.set(el, g); }
    const own = lineRects(w.row);
    const empty = own.length === 0;   // an empty row draws no text: nothing in it has a rectangle
    let target: { node: Node; offset: number } | null = null;
    // THE PAGE'S EDGE: Up on the first line of the first row, or Down on the last line of the last row, is the browser's (it moves the caret to the start or the end of the page) and ends the column: the key after it starts from where the caret then stands
    // (the browsers differ on whether the column survives that move; the Flux page kept it, so Down after Up-at-the-top went to the old column of the second line, not to its start)
    let atEdge = false;
    if (empty) atEdge = e.key === 'ArrowUp' ? w.at === 0 : w.at === R.rows.length - 1;
    else if (box) {
      const lh = Math.min(...own.map((q) => q.height));
      if (e.key === 'ArrowUp') atEdge = w.at === 0 && box.top <= Math.min(...own.map((q) => q.top)) + lh * 0.6;
      else atEdge = w.at === R.rows.length - 1 && box.top >= Math.max(...own.map((q) => q.top)) - lh * 0.6;
    }
    if (atEdge) { g.reset = true; return false; }
    if (g.reset) { g.reset = false; if (box) { g.x = box.left; g.owned = true; } }
    // A CUT COLUMN (#62 across rows): a shorter line earlier in the run left the caret short of its column, and the browser, crossing into another row from there, takes up that shorter x. This file takes that step too
    const cut = !!box && !empty && g.x - box.left > 2;
    // beside a page's seam the browser's Down and Up jump past the whole paragraph (and more): those steps are this file's, line by line, the seam being no line
    const seamed = [R.rows[w.at - 1], w.row, R.rows[w.at + 1]].some((r) => !!r && r.getElementsByClassName(SEAM).length > 0);
    // on a long page (rows in chunks, store/lineRows.ts §3) the browser loses its way across a chunk's edge and at an empty row inside one: those steps are this file's. Between two rows of words in one chunk it steps as ever
    const next = R.rows[w.at + (e.key === 'ArrowUp' ? -1 : 1)];
    const lineH = own.length ? Math.min(...own.map((q) => q.height)) : 0;
    const crosses = R.chunk > 0 && !!next && (next.parentNode !== w.row.parentNode || empty || R.lines[w.at + (e.key === 'ArrowUp' ? -1 : 1)] === '') && (empty || (!!box && (e.key === 'ArrowUp' ? box.top <= Math.min(...own.map((q) => q.top)) + lineH * 0.6 : box.top >= Math.max(...own.map((q) => q.top)) - lineH * 0.6)));
    // the words of a list, a quote or a centered line stand in a box of their own inside their row (`.md-line`, store/draftDecoration.ts), and so does a mark her caret stands beside: coming out of one the browser found no line next to it and
    // threw her caret to the top, or the end, of the whole Page (Fable, Dec 26; in every release until then)
    const boxed = !!w.row.querySelector(BOXED);
    if (g.owned || seamed || crosses || boxed) {
      // THE RUN IS OURS from the first step this file took in it: the browser's own goal column is now the caret's drawn column (a glyph's width from the writer's), so every further Up and Down of the run goes line by line at the run's column,
      // through the row's own lines and into the next row (its first line going down, its last going up); at the page's first or last line the browser has the key
      const dir = e.key === 'ArrowUp' ? -1 : 1;
      const lines = distinctLines(own);
      let line: { left: number; mid: number } | null = null, row: HTMLElement = w.row;
      if (lines.length && !box) return false;
      let idx = -1;
      if (lines.length && box) { let best = Infinity; lines.forEach((l, i) => { const d = Math.abs(l.top - box.top); if (d < best) { best = d; idx = i; } }); }
      const j = idx + dir;
      if (lines.length && j >= 0 && j < lines.length) line = lines[j];
      else {
        const other = R.rows[w.at + dir];
        if (!other) return false;
        const ol = distinctLines(lineRects(other));
        row = other;
        if (!ol.length) target = { node: other, offset: 0 };
        else line = dir < 0 ? ol[ol.length - 1] : ol[0];
      }
      if (line) {
        let p = pointToCaret(Math.max(g.x, line.left + 1.5), line.mid);
        if (!p || !row.contains(p.node)) p = letterNear(row, Math.max(g.x, line.left), line.mid);   // (outside the window, or under something that stands over her words)
        if (!p || !row.contains(p.node)) return false;
        target = p;
      }
    } else if (e.key === 'ArrowDown') {
      // DOWN FROM AN EMPTY ROW (#62): the browser leaves the caret where it is. And down from a row's LAST line with the column cut
      if (!empty && !(cut && box!.top >= Math.max(...own.map((q) => q.top)) - Math.min(...own.map((q) => q.height)) * 0.6)) return false;
      const below = R.rows[w.at + 1];
      if (!below) return false;
      const bl = lineRects(below);
      if (!bl.length) target = { node: below, offset: 0 };
      else {
        const first = bl.reduce((m, q) => (q.top < m.top ? q : m), bl[0]);
        const p = pointToCaret(Math.max(g.x, first.left + 1.5), first.top + first.height / 2);
        if (!p || !below.contains(p.node)) return false;
        target = p;
      }
    } else {
      // UP INTO A WRAPPED ROW (#65): only from the row's first visual line, and only when the row above wraps
      if (w.at <= 0 || !box) return false;
      if (!empty) {
        if (!own.length) return false;
        const ownTop = Math.min(...own.map((q) => q.top));
        const ownLh = Math.min(...own.map((q) => q.height));
        if (box.top > ownTop + ownLh * 0.6) return false;
      }
      const above = R.rows[w.at - 1];
      const ar = lineRects(above);
      if (!ar.length) return false;
      const aboveTop = Math.min(...ar.map((q) => q.top));
      const last = ar.reduce((m, q) => (q.bottom > m.bottom ? q : m), ar[0]);
      // from an EMPTY row the browser drops the run's column whatever the row above is (Down, Down, Up, Up through an empty line landed at column 0): there the row above always gets the column; from a text row only a wrapped one does (#65)
      if (!empty && !cut && last.top - aboveTop < last.height * 0.6) return false;
      // a point exactly on the row's left edge hits the row box, not its last line (the browser answers with the row's START, its first line): at the edge the column is nudged one and a half pixels into the text
      const p = pointToCaret(Math.max(g.x, last.left + 1.5), last.top + last.height / 2);
      if (!p || !above.contains(p.node)) return false;
      target = p;
    }
    if (!target) return false;
    g.owned = true;
    if (e.shiftKey) sel.extend(target.node, target.offset); else sel.collapse(target.node, target.offset);
    e.preventDefault();
    if (!e.shiftKey) revealCaret(el);
    return true;
  } catch {
    return false;   // a caret that cannot be placed here stays the browser's: never an error into the writer's key
  }
}

/** PAGE DOWN AND PAGE UP (Fable, Dec 26). On a page with empty lines between its paragraphs the browser turned the view and left her caret behind in the first empty row, so what she typed next went in there, far above what she was
 *  reading. The page turns by two lines less than what shows of it and her caret comes along: at the same height on the screen, in the column of the run; at the page's end or top, to the last line or the first. Shift takes what lies between. */
export function rowsPageKey(el: HTMLElement, e: KeyboardEvent): boolean {
  try {
    if ((e.key !== 'PageDown' && e.key !== 'PageUp') || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return false;
    const R = rowsFor(el), sel = window.getSelection();
    if (!R || !R.rows.length || R.rows.some((r) => !r) || !sel || !sel.rangeCount) return false;
    const w = whereIs(el, R.rows as HTMLElement[], sel), box = w && caretBox(w);
    if (!w || !box) return false;
    const g = live.get(el) ?? { x: box.left, owned: true, reset: false };
    const dir = e.key === 'PageUp' ? -1 : 1, scroller = scrollerOf(el), frame = scroller?.getBoundingClientRect();
    const top = Math.max(frame?.top ?? 0, 0), foot = Math.min(frame?.bottom ?? window.innerHeight, windowFoot());
    const step = Math.max(box.height, foot - top - box.height * 2);
    let y = Math.min(Math.max(box.top + box.height / 2, top + box.height), foot - box.height), turned = 0;   // (a caret she has scrolled away from comes back at the edge nearest to it)
    if (scroller) {
      const from = scroller.scrollTop, k = paintScaleOf(scroller);
      scroller.scrollBy({ top: (dir * step) / k, behavior: 'instant' as ScrollBehavior });
      turned = Math.abs(scroller.scrollTop - from) * k;
    }
    if (turned < step - 1) y += dir * (step - turned);   // the page has no more to turn: her caret goes the rest of the way
    const rows = R.rows as HTMLElement[];
    let lo = 0, hi = rows.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (rows[mid].getBoundingClientRect().top <= y) lo = mid; else hi = mid - 1; }
    const row = rows[lo], lines = distinctLines(lineRects(row));
    let target: { node: Node; offset: number } | null = lines.length ? null : { node: row, offset: 0 };
    if (lines.length) {
      const line = lines.reduce((m, l) => (Math.abs(l.mid - y) < Math.abs(m.mid - y) ? l : m), lines[0]), x = Math.max(g.x, line.left + 1.5);
      const p = pointToCaret(x, line.mid);
      target = p && row.contains(p.node) ? p : letterNear(row, x, line.mid);
    }
    if (!target) return false;
    live.set(el, { ...g, owned: true });
    if (e.shiftKey) sel.extend(target.node, target.offset); else sel.collapse(target.node, target.offset);
    e.preventDefault();
    if (!e.shiftKey) revealCaret(el);
    return true;
  } catch {
    return false;
  }
}
