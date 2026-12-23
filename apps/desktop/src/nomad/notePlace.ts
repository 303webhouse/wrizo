import { paperOf } from './paper';

// WHERE THE NEW NOTE BOX OPENS IN NOMAD (the Wrizors' picture 08b): over the page, by her caret and off the line she is on, at the page's right. Under the line; where the window has no room there, over it; with no room there
// either (a short window), at the window's foot. With no caret on a page (a Board, a list, a fresh start) it opens in the middle, as in every theme. Asked once, as it opens. nomad-note-box.mjs reads it live.
const UNDER = 26, EDGE = 24;

export interface NotePlace { left: number; top: number }
export function notePlace(caret: DOMRect | null, w: number, h: number): NotePlace | null {
  const paper = paperOf()?.getBoundingClientRect();
  if (!caret || !paper || !(paper.width > 0) || caret.bottom < 0 || caret.top > window.innerHeight) return null;
  const inset = Math.min(94, paper.width * 0.085);   // in from the page's right edge, as drawn
  const left = Math.max(EDGE, Math.min(paper.right - inset - w, window.innerWidth - EDGE - w));
  const under = caret.bottom + UNDER, over = caret.top - UNDER - h, last = window.innerHeight - EDGE - h;
  return { left: Math.round(left), top: Math.round(under <= last ? under : over >= EDGE ? over : Math.max(EDGE, last)) };
}
