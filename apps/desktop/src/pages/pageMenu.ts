import { wordCount } from '../store/wordCount';

// THE PAGE'S OWN MENU (Nick, Dec 1, "defaults"; Fable's 10:47 am entry): a right-click on SELECTED words offers what the B·I·U bar offers, and nothing that hides the browser's own
// spelling suggestions. The browser's menu is the one that carries those suggestions, and it carries them for the word under the pointer, so ours opens only where that menu would
// have none to give: over a selection of two words or more, with the pointer on the selection. A single word, a caret, or a click off the selection keeps the browser's menu whole.

// ONE WORD SHE CHOSE HERSELF IS HERS TOO (Fable, Dec 31): a word chosen before the press gets our menu, so one word can be commented on, highlighted or made a note. A word the press itself picked (a Mac's right-click does) keeps the
// browser's menu and its spellings, as a word with nothing chosen does.
let chosen = false;
/** Asked as the right button goes down, before the browser may pick a word of its own; and on the menu key. */
export function notePress(): void { const s = typeof window !== 'undefined' ? window.getSelection() : null; chosen = !!s && s.rangeCount > 0 && !s.isCollapsed; }

/** The live selection as a Range when it is inside `el`, is not collapsed, and holds two words or more, or one she had chosen before the press; otherwise null. */
export function wordsSelectedIn(el: HTMLElement | null): Range | null {
  const sel = typeof window !== 'undefined' ? window.getSelection() : null;
  if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
  const r = sel.getRangeAt(0);
  if (!el.contains(r.commonAncestorContainer)) return null;
  const words = wordCount(r.toString());   // the app's own count of a word (store/wordCount.ts), never a private split
  return words >= 2 || (words === 1 && chosen) ? r : null;
}

/** True when (x, y) is on a letter of her words: there the browser's own menu has spelling to give. Elsewhere it is bare paper (Fable, Dec 25, 6:59 am). */
export function pointOnLetter(x: number, y: number): boolean {
  const at = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(x, y);
  const t = at?.startContainer as Text | undefined;
  if (!t || t.nodeType !== 3) return false;
  return [at!.startOffset - 1, at!.startOffset].some((i) => {
    if (i < 0 || i >= t.length || /\s/.test(t.data[i]!)) return false;
    const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1);
    return pointOnRange(r, x, y);
  });
}

/** True when (x, y) is on one of the selection's own rectangles (a line's worth of slack above and below its edge is not given: the pointer is on the words). */
export function pointOnRange(r: Range, x: number, y: number): boolean {
  return [...r.getClientRects()].some((b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
}
