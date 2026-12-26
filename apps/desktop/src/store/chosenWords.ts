import { useSyncExternalStore } from 'react';
import { wordsIn } from './wordCount';

// HOW MANY WORDS SHE HAS CHOSEN (Fable, Dec 25). Every writer asks it of a passage, and nothing answered. While words of her Page or her script are chosen, the page's number at the foot gives way to their count, in every look (components/PageCount.tsx);
// nothing else moves, and the number is back when they are let go. Read a moment after the choosing pauses, never on a keystroke; nothing is kept.
const WAIT_MS = 140;
let chosen = 0, timer = 0;
const told = new Set<() => void>();
const inHers = (n: Node | null): boolean => !!(n instanceof Element ? n : n?.parentElement)?.closest('.forward-only-editor, .script-sheet');
function read(): void {
  const s = window.getSelection(), at = s && s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null;
  const hers = !!at && inHers(at.startContainer) && inHers(at.endContainer);   // (each end on its own: a passage of a script may run over two sheets)
  const next = hers ? wordsIn(s!.toString()) : 0;
  if (next === chosen) return;
  chosen = next;
  told.forEach((fn) => fn());
}
const later = (): void => { window.clearTimeout(timer); timer = window.setTimeout(read, WAIT_MS); };
function subscribe(fn: () => void): () => void {
  if (!told.size) document.addEventListener('selectionchange', later);
  told.add(fn);
  return () => { told.delete(fn); if (!told.size) { document.removeEventListener('selectionchange', later); window.clearTimeout(timer); chosen = 0; } };
}
export const useChosenWords = (): number => useSyncExternalStore(subscribe, () => chosen, () => 0);
