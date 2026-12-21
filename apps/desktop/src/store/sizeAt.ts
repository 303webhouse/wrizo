// THE SIZE TABLES' ONE RULE, pure (POLISH, Dec 18; Nick's rulings of Dec 18, 12:06 and 12:07 pm; Fable, 11:02 pm: "one function, one --wz-t, one sheet of tokens").
// Every number in the tables slides in a straight line with the window's WIDTH: at SIZE_LO_W or narrower it is the first number, at SIZE_HI_W or wider the second, and
// halfway between (1963 wide) it is halfway. Type rounds to the nearest half pixel, everything else to the whole pixel. The window's height plays no part.
// The sheet that carries these numbers into CSS is styles/52-size-tokens.css (the same two ends and the same step per row); store/sizeT.ts publishes the t they share.
// Nomad's column is NOMAD's and is not here. scripts/harness/size-s0-dec18.mjs holds the doc's numbers against this file and against that sheet.

export const SIZE_LO_W = 1366;
export const SIZE_HI_W = 2560;

/** How far along the window is, 0 at 1366 or narrower to 1 at 2560 or wider, by width only. A width that is not a number reads as the narrow end. */
export const sizeT = (w: number): number => (typeof w === 'number' && Number.isFinite(w) ? Math.min(1, Math.max(0, (w - SIZE_LO_W) / (SIZE_HI_W - SIZE_LO_W))) : 0);

/** One number at this width: lo at the narrow end, hi at the wide end, a straight line between, rounded to `step` (0.5 for type, 1 for everything else). */
export const sizeAt = (w: number, lo: number, hi: number, step: 0.5 | 1 = 1): number => Math.round((lo + (hi - lo) * sizeT(w)) / step) * step;

export interface SizeRow {
  /** the number at 1366 and narrower, then at 2560 and wider (Machina's; Flux's and Arbor's unless they say otherwise below) */
  lo: number;
  hi: number;
  /** 0.5 for type, 1 for the rest */
  step: 0.5 | 1;
  /** Arbor's own pair, where its faces run small and the table says so */
  arbor?: [number, number];
  /** Flux's own pair, where the table says so */
  flux?: [number, number];
}
const T = (lo: number, hi: number, arbor?: [number, number], flux?: [number, number]): SizeRow => ({ lo, hi, step: 0.5, arbor, flux });
const P = (lo: number, hi: number, arbor?: [number, number], flux?: [number, number]): SizeRow => ({ lo, hi, step: 1, arbor, flux });

/** The tables of Machina, Arbor and Flux (one drawn skeleton in three dresses), each row as lo then hi; the id is the token's name, --sz-<id>. */
export const SIZE_ROWS: Record<string, SizeRow> = {
  // Front and Back menus
  'menu-w': P(320, 540),
  'menu-tab': T(11, 13, [13, 17]),
  'menu-row-words': T(12, 15, [12, 16]),
  'menu-label': T(11, 13, [13, 17]),
  'menu-arrow': T(11, 14),
  'menu-arrow-box': P(24, 28),
  'menu-row-h': P(28, 36),
  'menu-pad': P(12, 20),
  // Rail
  'rail-w': P(84, 104),
  'rail-icon': P(20, 24),
  'rail-label': T(11, 13),
  'rail-words': T(10, 11),   // Flux's capital rail words (9 today): 10 at 1366, 11 at 2560; Nick sees a frame before they ship (S2)
  'rail-gap': P(44, 56),
  'rail-press': P(36, 48),
  // Top bar
  'bar-h': P(52, 60),
  'bar-words': T(11, 13, [11, 14]),
  'bar-btn': P(28, 36),
  // Boards
  'card-words': T(13, 17, [13, 18]),
  'card-title': T(14, 18, [14, 19]),
  'card-tag': T(11, 13, [11, 14]),
  'card-min': P(264, 360),
  'card-gap': P(16, 24),
  'card-pad': P(14, 20),
  // Notes
  'note-words': T(13, 17, [13, 18]),
  'note-from': T(11, 13, [11, 14]),
  'note-count': T(12, 15, [12, 16]),
  'note-bar-h': P(40, 52),
  'note-bar-words': T(12, 15, [12, 16]),
  'newnote-w': P(560, 760),
  'newnote-words': T(13, 17, [13, 18]),
  // Buttons and fields, hover words, the floor
  'btn-h': P(28, 36),
  'btn-words': T(12, 15, [12, 16]),
  'btn-icon': P(14, 18),
  'press-min': P(24, 28),
  'tip-words': T(12, 13.5),
  floor: T(11, 13),
};

/** The page, one size in every theme: store/pageScale.ts reads page-w (the sheet is laid out at scale 1 and painted by one transform, so no line re-breaks). Not tokens.
 *  THE LOW END IS TODAY'S APP, MEASURED (Fable, Dec 19 7:31 am, ruling B): the Wrizors' 1366 column was "worked out from the code, not measured" and describes an app that does not exist. Measured on Actions 50454429608:
 *  the closed page is 797 wide at 1366 (#133: 62 percent of the stage), her words paint at 14.1 px (Machina, Flux; Arbor 12.95) and her margins at 94. The Wrizors' numbers, parked verbatim:
 *    'page-w': { lo: 745, hi: 1112 }, 'page-words': { lo: 13, hi: 20 }, 'page-margin': { lo: 88, hi: 131 }, 'page-line': { lo: 21, hi: 32 }
 *  The high end is Nick's (Dec 18, 12:07 pm): 1112 wide, her 12 pt at 20 px, margins 131, line 32. Between #133's 942 at 1600 and 1112 at 2560 the width is one straight line (pageScale.ts pageWidthAbove). */
export const SIZE_PAGE: Record<string, { lo: number; hi: number }> = {
  'page-w': { lo: 797, hi: 1112 },
  'page-words': { lo: 14, hi: 20 },
  'page-margin': { lo: 94, hi: 131 },
  'page-line': { lo: 22.5, hi: 32 },
};

// THE FRONT AND BACK MENUS' WIDTH, FROM THE TABLE (S2a; Fable, Dec 19, 12:56 pm and 3:01 pm): the table's `menu-w` is 320 at 1366 and narrower, one straight line to 540 at 2560. Above SMALL_W a menu is that wide where the room beside
// the page holds it, and else all the room there is, never under MENU_MIN: where the room is under MENU_MIN (from SMALL_W to about 1790) the page yields only the shortfall, from that menu's side, exactly as it does at SMALL_W and narrower;
// from there the page does not move and the menu grows with the room to the table's 540. As the window widens a menu is never narrower and the closed page is never narrower. The Back menu is held the same way.
export const MENU_MIN = 320;
export const menuWidthFor = (winW: number): number => Math.max(MENU_MIN, sizeAt(winW, SIZE_ROWS['menu-w'].lo, SIZE_ROWS['menu-w'].hi, 1));
