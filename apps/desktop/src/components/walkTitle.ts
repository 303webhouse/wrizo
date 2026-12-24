// IN THE WALK A CARD'S FIRST LINE IS LARGE ONLY WHEN IT IS A TITLE (Fable, Dec 23, 2:28 pm: "when her own Return ends it, or when the whole Card is one line that fits on one line at that size. Anything else is the reading size all through").
// CSS's ::first-line is the first line as the browser breaks it, so a long first sentence stood half heading, half text. Here the Card is tried at the title's look: when her first paragraph stands on one line it keeps the mark data-titled
// (18-desk-rail.css and 21-help-me-choose.css draw the look on the mark), and when it runs over it does not. A first paragraph that runs over is no title even with her Return after it: the look would still end where the line broke.
// Looked at when a Card is shown, when its words change and when its width does; an attribute, never her words. scripts/harness/walk-title-dec23.mjs
import { useLayoutEffect, useState } from 'react';

/** Her first paragraph as a range: from the first letter to her first Return, or to the end. */
function firstParagraph(el: HTMLElement): Range | null {
  const texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  let last: Text | null = null;
  for (let n = texts.nextNode() as Text | null; n; n = texts.nextNode() as Text | null) {
    if (!last) range.setStart(n, 0);
    const end = n.data.indexOf('\n');
    if (end >= 0) { range.setEnd(n, end); return range; }
    last = n;
  }
  if (!last) return null;
  range.setEnd(last, last.length);
  return range;
}
function mark(el: HTMLElement): void {
  el.setAttribute('data-titled', '');
  const range = firstParagraph(el);
  if (!range) return;   // an empty Card: her first words will be its first line
  let top: number | null = null;
  for (const r of range.getClientRects()) {
    if (r.width < 1) continue;
    const middle = r.top + r.height / 2;
    if (top === null) top = middle;
    else if (Math.abs(middle - top) > r.height * 0.6) { el.removeAttribute('data-titled'); return; }
  }
}
/** Keeps the mark on every Card in the Walk's window (the one that stands there and the one that is leaving). Gives the window's ref: an empty Walk has no window, and gets one with its first Card. */
export function useWalkTitles(): (el: HTMLElement | null) => void {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!root) return;
    const look = () => { for (const el of root.querySelectorAll<HTMLElement>('.walk-card .board-popup-editor')) mark(el); };
    look();
    const words = new MutationObserver(look);   // before the next paint, so she never sees the other size
    words.observe(root, { subtree: true, childList: true, characterData: true });
    const size = new ResizeObserver(look);
    size.observe(root);
    document.fonts?.addEventListener('loadingdone', look);
    return () => { words.disconnect(); size.disconnect(); document.fonts?.removeEventListener('loadingdone', look); };
  }, [root]);
  return setRoot;
}
