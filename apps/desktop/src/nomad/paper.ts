// THE PAPER SHE SEES (Fable, Dec 22, 8:58 pm: "A screenplay is a Page: it gets them like any other"). A Page's paper is .mode-page, its sheet; a screenplay has none: it is a run of .script-sheet, one under another and all one
// width, scrolling in the frame's own box. Everything in Nomad that keeps clear of the page, or stands beside it, asks here. nomad-script-page.mjs reads it live.

/** The paper, for its left and right edges: a Page's sheet, or a screenplay's first. */
export const paperOf = (): Element | null => document.querySelector('.mode-page') ?? document.querySelector('.script-sheet');
/** Her words' column on it, where there is one of its own. */
export const wordsOf = (): Element | null => document.querySelector('.forward-only-editor') ?? paperOf();
/** What of the paper is seen, top and bottom: a screenplay's sheets run on under the frame they scroll in. */
export function paperSeen(): { top: number; bottom: number } | null {
  const p = paperOf(), box = p?.matches('.script-sheet') ? p.closest('.desk-frame-scroll-cap') ?? p : p, r = box?.getBoundingClientRect();
  return r && r.height > 0 ? { top: r.top, bottom: r.bottom } : null;
}
