// a linear character offset within a text container, via a TreeWalker over text nodes, so it works for one text node or many [caretOffset §1]

import { rowsCaretOffset, rowsDomPoint, rowsSelectionOffsets } from './lineRows';

// TYPING-LATENCY (step 3): on the page's row editor (store/lineRows.ts) each helper below answers from the edited row - the row's
// own walk plus its start offset - instead of walking every text node from the top of the page (the profile's 447 ms at 50k).
// The rows answer only when their map can be trusted; otherwise, and for every other editor, the walk below runs as it always has.
// The contracts are unchanged: RAW offsets (the EOF guard counted) out, the same honest null.

// Read the caret's linear offset within `el` (chars from the start of its
// text content), or null if the selection isn't inside `el` at all.
export function getCaretOffset(el: HTMLElement): number | null {
  const fast = rowsCaretOffset(el);
  if (fast !== undefined) return fast;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer)) return null;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let n: Node | null;
  while ((n = walker.nextNode())) {
    if (n === range.startContainer) return offset + range.startOffset;
    offset += (n as Text).data.length;
  }
  return offset; // caret's container wasn't a text node under el (e.g. an empty el) — end is the honest answer
}

// AB2 S3 — the SAME linear-offset idea, but both boundaries of a (possibly
// non-collapsed) selection at once, for the rail's format actions (Bold/
// Italic wrap a selection; store/draftFormat.ts). Returns null if the
// selection isn't inside `el` at all — same "honest null" contract as
// getCaretOffset above.
//
// Uses the Range.toString().length technique (ScriptEditor.tsx's own
// getCaretOffset helper, proven there) rather than a text-node TreeWalker
// comparison: a boundary's (container, offset) pair is valid for EITHER a
// text node (offset = characters) OR an element node (offset = child-node
// index) per the DOM spec — a plain "Select All" in a contenteditable
// commonly produces the latter (Chromium: startContainer/endContainer ===
// the editable element itself). A text-node-only walker never matches an
// element container and silently falls through to "end of content" for
// both boundaries, collapsing a real selection. Cloning a range up to each
// boundary and reading its serialized length is container-type-agnostic —
// it walks the DOM the same way for both cases.
export function getSelectionOffsets(el: HTMLElement): { start: number; end: number } | null {
  const fast = rowsSelectionOffsets(el);
  if (fast !== undefined) return fast;
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return null;
  const pre = document.createRange();
  pre.selectNodeContents(el);
  pre.setEnd(range.startContainer, range.startOffset);
  const start = pre.toString().length;
  pre.setEnd(range.endContainer, range.endOffset);
  const end = pre.toString().length;
  return { start, end };
}

// FX5 S7 — extracted from setCaretOffset's own walker below (byte-identical
// logic, just returning the (node, localOffset) pair instead of committing
// a selection) so a second caller (store/emDash.ts's own range-based
// substitution) can resolve a linear offset to a live DOM position without
// duplicating this TreeWalker — reused, not re-derived.
function resolveOffset(el: HTMLElement, target: number): { node: Text; offset: number } | null {
  const fast = rowsDomPoint(el, target);
  if (fast && fast.node.nodeType === 3) return fast as { node: Text; offset: number };
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const text = n as Text;
    const len = text.data.length;
    if (offset + len >= target) return { node: text, offset: target - offset };
    offset += len;
  }
  return null;
}

/** Build a live DOM Range spanning plain-text offsets [start, end) within
 * `el` (the SAME linear-offset contract getCaretOffset/setCaretOffset use),
 * or null if either boundary can't be resolved (e.g. el has no text nodes
 * at all). Exported for store/emDash.ts's own programmatic substitution. */
export function rangeFromPlainOffsets(el: HTMLElement, start: number, end: number): Range | null {
  const s = resolveOffset(el, start);
  const e = resolveOffset(el, end);
  if (!s || !e) return null;
  const range = document.createRange();
  range.setStart(s.node, Math.max(0, Math.min(s.offset, s.node.data.length)));
  range.setEnd(e.node, Math.max(0, Math.min(e.offset, e.node.data.length)));
  return range;
}

// WRITING-SURFACE S0 STEP 2 - restore a (possibly non-collapsed) SELECTION by linear offsets. A format press that leaves the
// selection on the content it just marked is what lets the same press be the inverse of itself: without it the redecorate
// collapsed the caret to the selection's start, so a second Bold acted on the first line alone.
export function setSelectionOffsets(el: HTMLElement, start: number, end: number): void {
  if (end <= start) { setCaretOffset(el, start); return; }
  const range = rangeFromPlainOffsets(el, start, end);
  const sel = window.getSelection();
  if (!range || !sel) { setCaretOffset(el, start); return; }
  sel.removeAllRanges();
  sel.addRange(range);
  el.focus();
}

// WHERE HER CARET LAST STOOD ON A PAGE (Fable, Dec 31). A menu's own box takes the page's caret with it, and a page given the focus back by the app then stands at its first letter: a cite for the source she had just
// filled in, a heading or a break pressed after a note, went to the top of the page. The editor says where it stood (components/ForwardOnlyEditor.tsx); nothing of it is saved.
const stood = new WeakMap<HTMLElement, { start: number; end: number }>();
export const caretStood = (el: HTMLElement, a: number, b: number): void => { stood.set(el, { start: Math.min(a, b), end: Math.max(a, b) }); };
/** The page takes the focus back, her caret or her chosen words where they were. */
export function backToPage(el: HTMLElement): void {
  const sel = window.getSelection(), here = !!sel && sel.rangeCount > 0 && el.contains(sel.anchorNode), was = stood.get(el);
  el.focus();
  if (!here && was) setSelectionOffsets(el, was.start, was.end);
}

// Place the caret at a linear offset within `el`, clamping to the end if the
// target exceeds the current content (e.g. the page changed elsewhere since
// the offset was captured — never throw, just land somewhere reasonable).
export function setCaretOffset(el: HTMLElement, target: number, opts?: { preventScroll?: boolean }): void {
  const resolved = resolveOffset(el, target);
  const sel = window.getSelection();
  if (!sel) return;
  const range = document.createRange();
  if (resolved) {
    range.setStart(resolved.node, Math.max(0, Math.min(resolved.offset, resolved.node.data.length)));
  } else {
    range.selectNodeContents(el); // target beyond content (or el is empty) — end is the fallback
  }
  range.collapse(!!resolved);
  sel.removeAllRanges();
  sel.addRange(range);
  // preventScroll: a page that OPENS with its caret at the end must not be scrolled by the browser's own caret reveal (store/caretInView.ts openCaret rests it on a whole line instead)
  if (opts && opts.preventScroll) el.focus({ preventScroll: true }); else el.focus();
}
