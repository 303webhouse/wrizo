import { wordCount } from '../store/wordCount';

// THE PAGE'S OWN MENU (Nick, Dec 1, "defaults"; Fable's 10:47 am entry): a right-click on SELECTED words offers what the B·I·U bar offers, and nothing that hides the browser's own
// spelling suggestions. The browser's menu is the one that carries those suggestions, and it carries them for the word under the pointer, so ours opens only where that menu would
// have none to give: over a selection of two words or more, with the pointer on the selection. A single word, a caret, or a click off the selection keeps the browser's menu whole.

/** The live selection as a Range when it is inside `el`, is not collapsed, and holds two words or more; otherwise null. */
export function wordsSelectedIn(el: HTMLElement | null): Range | null {
  const sel = typeof window !== 'undefined' ? window.getSelection() : null;
  if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const r = sel.getRangeAt(0);
  if (!el.contains(r.commonAncestorContainer)) return null;
  return wordCount(r.toString()) >= 2 ? r : null;   // the app's own count of a word (store/wordCount.ts), never a private split
}

/** True when (x, y) is on one of the selection's own rectangles (a line's worth of slack above and below its edge is not given: the pointer is on the words). */
export function pointOnRange(r: Range, x: number, y: number): boolean {
  return [...r.getClientRects()].some((b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
}
