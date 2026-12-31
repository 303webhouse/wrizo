// HER PAGE AS IT STANDS WITH NO LIST OF THE RAIL OPEN (Fable, Dec 31). What stands beside her Page (a Board, a Page, the Workshop) is laid by where the Page stands. An open list borrows room from the Page
// (components/DeskFrame.tsx marks the stage `data-split-lent`), and what is beside her keeps to where the Page was before it. With the loan read in, the two sent each other round without end: the Workshop beside her Page at 2560, the
// Pages list pressed, and the window locked (FIX found it before it went out: beside-sizes-dec25).
export interface RestPage { winW: number; left: number; width: number; span: number }
let rest: RestPage | null = null;
export function restingPage(stage: HTMLElement, now: RestPage): RestPage {
  if (stage.hasAttribute('data-split-lent') && rest?.winW === now.winW) return rest;
  rest = now;
  return now;
}
/** Said once: said again with nothing changed, it wakes whoever listens for it (DeskFrame.tsx, store/scriptYield.ts), who lays the Page again. */
export const markSplit = (stage: HTMLElement): void => { if (stage.getAttribute('data-split') !== 'true') stage.setAttribute('data-split', 'true'); };
