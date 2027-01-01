// the page scale, pure: the prose page is a US Letter sheet; it always lays out at scale 1 and is painted by a transform, so lines break the same at any scale; the scale comes from the window and its stage, never an open panel [pageScale §1] [pageScale §5]
export const LETTER_W_IN = 8.5;
export const LETTER_H_IN = 11;
export const PAGE_W_BASE = 620;                              // px at scale 1
export const LETTER_IN_BASE = PAGE_W_BASE / LETTER_W_IN;     // 72.94px: one page-inch at scale 1
export const PAGE_H_BASE = LETTER_IN_BASE * LETTER_H_IN;     // 803.5px
// #143 (Nick, Nov 27): her type is laid out for this page scale, so there a point paints as a CSS point (13-desk-frame.css --wz-pt holds the same number)
export const TYPE_SCALE = 1.456;
export const PAGE_FENCE = 40;                                // the small margin below the page (index.css --fx3-paper-fence)
// the running sheet (Nick, Dec 16; components/useRunningSheet.ts): the slim bar over the window's foot, painted px, and the desk shown under the sheet's bottom edge, page px
export const SHEET_BAR = 32;
export const SHEET_FOOT_GAP = 12;   // the bar ends this far above the window's foot in every theme: some themes' desk ends 11 px short of it, and the page is one size in all of them
export const SHEET_END_GAP = 14;
// each side, the desk the drawers keep beside the page. 320 (not DRAWER_MIN + the grip, 216): the Sliver's anchor spends part of its side on the
// strip's gap and its own grip lane, and at wide screens its contents grow with --paper-scale - at 216 a width-bound page (3840) squeezed it to
// 144px (64e5b7f9), at 260 to 172px (7ff7b8ea), its own buttons clipped both times. 320 leaves it ~210 and the Tutor its DRAWER_MIN floor.
export const DRAWER_RESERVE = 320;
export const ZOOM = 1.6;
// the zoomed page keeps this much of the stage's width free - 48px a side, the grips' lane: at 48 in all (64e5b7f9) the grips, which follow the
// painted edge, were pushed onto the strip at 1100 (fx2 S1)
export const ZOOM_GUTTER = 96;
// never less than this past anything already standing over the stage's edge (the fixed strip reaches into the stage at 1100) [pageScale §2]
export const ZOOM_CLEAR = 8;
// FREE WRITE'S LINE, as fractions of the page column's height. A fresh page begins at ZOOM_START, a line or two above the middle (Nick, Dec 30, 10:48 pm: "most writers have an aversion to perfectly centered text"); her line goes down the screen as she fills lines, and is held at ZOOM_ANCHOR, where
// the eight or so lines she can read stand in the middle of the screen (Nick, Jan 1, 1:32 pm: "maybe the page needs to be centered a bit more so that the line I'm writing isn't the middle of the screen once I have a certain amount of lines written"). The band's stops are drawn from the line she is on (--tw-anchor) [pageScale §3]
export const ZOOM_START = 0.39;
export const ZOOM_ANCHOR = 0.6;

// #133 - the page on a small screen: at SMALL_W and narrower it takes SMALL_SHARE of the stage's width; from LARGE_W it is the letter fit; between, it eases [pageScale §5]
export const SMALL_W = 1600;
export const LARGE_W = 2560;
export const SMALL_SHARE = 0.62;
/** One side panel at a time in a window this narrow (the page leaves no room for two). */
export const onePanelAt = (winW: number): boolean => winW > 0 && winW <= SMALL_W;

/** The largest scale at which the whole letter page fits this stage between its two drawers, with the page's top this far below the stage's top. Never below 1. */
export function fitScaleFor(stageW: number, stageH: number, pageTop: number): number {
  if (!(stageW > 0) || !(stageH > 0)) return 1;
  const byHeight = (stageH - Math.max(0, pageTop) - PAGE_FENCE) / PAGE_H_BASE;
  const byWidth = (stageW - 2 * DRAWER_RESERVE) / PAGE_W_BASE;
  const k = Math.min(byHeight, byWidth);
  return Number.isFinite(k) && k > 1 ? k : 1;
}

// THE CLOSED PAGE'S WIDTH, ONE STRAIGHT LINE BY THE WINDOW'S WIDTH (the size tables, S1; Fable, Dec 19 7:31 am, ruling B; Nick, Dec 18 12:07 pm: 1112 wide at 2560). At SMALL_W and narrower it is #133's SMALL_SHARE of the stage
// (797 at 1366, untouched); from there to LARGE_W a straight line to the table's 1112, and 1112 beyond. Whole pixels. The window's height plays no part, and the letter fit no longer sets the width: a wider window is
// never a narrower page (before this the closed page was 985 at 1680, 965 at 1920, 806 at 2560). The sheet is still laid out at scale 1 and painted by one transform, so no line re-breaks.
export const PAGE_W_LARGE = 1112;                            // the table's page width at LARGE_W and wider (Nick, Dec 18, 12:07 pm); the same number as store/sizeAt.ts SIZE_PAGE['page-w'].hi, which scripts/harness/page-size-s1-dec19.mjs holds equal
export const STAGE_SIDE = 80;                                // the stage is the window less this (and never wider than 1720): #133's share is of that stage
export const pageWidthAbove = (winW: number): number => {
  const knee = SMALL_SHARE * (SMALL_W - STAGE_SIDE);           // #133's width at SMALL_W: 942.4
  const t = Math.max(0, Math.min(1, (winW - SMALL_W) / (LARGE_W - SMALL_W)));
  return Math.round(knee + (PAGE_W_LARGE - knee) * t);
};

/** The base page scale: #133's share of the stage at SMALL_W and narrower (never below the letter fit there); above it one straight line by the window's width, the letter fit playing no part [pageScale §5]. */
export function pageScaleFor(stageW: number, stageH: number, pageTop: number, winW = 0): number {
  const today = fitScaleFor(stageW, stageH, pageTop);
  if (!(winW > 0) || !(stageW > 0) || !(stageH > 0)) return today;
  if (winW <= SMALL_W) return Math.max(today, (SMALL_SHARE * stageW) / PAGE_W_BASE);
  return pageWidthAbove(winW) / PAGE_W_BASE;
}

// #138 (Nick, Nov 26: an open menu never covers the page surface, margins included): the page yields only what the open menu needs, from that menu's side only -
// its other edge and its top stay. `centre` is the page's centre at rest; `leftLimit` / `rightLimit` are the nearest the page may come to each side (null: no menu
// there). It is a change of painted scale and a sideways shift, never a re-lay of the lines. Never under YIELD_FLOOR.
export const YIELD_FLOOR = 0.7;
export function pageYieldFor(centre: number, k: number, leftLimit: number | null, rightLimit: number | null): { k: number; shift: number } {
  const half = (PAGE_W_BASE * k) / 2;
  const left = Math.max(centre - half, leftLimit ?? -Infinity);
  const right = Math.min(centre + half, rightLimit ?? Infinity);
  if (left <= centre - half && right >= centre + half) return { k, shift: 0 };   // nothing to give: exactly the rest, no rounding
  const yk = Math.max(Math.min(k, YIELD_FLOOR), Math.min(k, (right - left) / PAGE_W_BASE));
  const w = PAGE_W_BASE * yk;
  // where the floor stops the page short of the room asked, the edge away from the one menu still holds
  const mid = leftLimit != null && rightLimit == null ? centre + half - w / 2 : rightLimit != null && leftLimit == null ? centre - half + w / 2 : (left + right) / 2;
  return { k: yk, shift: mid - centre };
}

// A LIST OF THE RAIL ON A SMALL LAPTOP, IN NOMAD (Fable, Dec 26, 3:43 pm): "lies over the desk and the Page's margin, never over her words, and her words keep their size." The Page slides aside by what the list would cover
// of her words, and no more; only where the window has no room for that does it give size too, never under YIELD_FLOOR. `wordsFrom`: the nearest her words may begin; `margin`: the Page's left margin as a share of its width;
// `rightEdge`: the farthest the Page may reach. (Beside pageYieldFor it gave size first: her words went from 13 px to 9.4 at 1280.)
export function marginYieldFor(centre: number, k: number, wordsFrom: number, margin: number, rightEdge: number): { k: number; shift: number } {
  const half = (PAGE_W_BASE * k) / 2, need = wordsFrom - margin * PAGE_W_BASE * k - (centre - half);
  if (need <= 0) return { k, shift: 0 };
  if (need <= rightEdge - (centre + half)) return { k, shift: need };
  const yk = Math.max(Math.min(k, YIELD_FLOOR), Math.min(k, (rightEdge - wordsFrom) / (PAGE_W_BASE * (1 - margin))));
  return { k: yk, shift: wordsFrom - margin * PAGE_W_BASE * yk + (PAGE_W_BASE * yk) / 2 - centre };
}

// THE SAME LIST WITH SOMETHING BESIDE HER PAGE (Fable, Dec 31): her words stand between the list and what is beside them. The Page slides first, its right margin going under that; only where the two leave her words less than their width does it
// give size, never under YIELD_FLOOR. `wordsFrom` and `wordsTo`: where her words may begin and must end; `margin` and `far`: the Page's two margins as shares of its width.
export function besideYieldFor(centre: number, k: number, wordsFrom: number, wordsTo: number, margin: number, far: number): { k: number; shift: number } {
  const w = PAGE_W_BASE * k;
  if (wordsFrom <= centre - w / 2 + margin * w) return { k, shift: 0 };
  const yk = Math.max(Math.min(k, YIELD_FLOOR), Math.min(k, (wordsTo - wordsFrom) / (PAGE_W_BASE * (1 - margin - far))));
  return { k: yk, shift: wordsFrom + PAGE_W_BASE * yk * (0.5 - margin) - centre };
}

// #143: her type is laid out TYPE_SCALE times smaller, so the Typewriter zooms that much more to keep today's size on screen. Where the whole page must stay clear
// of the rail it goes only as far as that allows (`share` 1); Flux's Wire In keeps today's size, the paper's blank margins passing under the rail, her words never
// (`share`: the text column's part of the paper). Never less than the zoom as it was.
// Outside Flux it can also keep `side` px of desk each side (ZOOM_DOCK_SIDE). Q1 A (Nov 28): 0 - her type paints as large as the rail's clearance allows, and the rail's survey docks only where that
// leaves room. Q1 B is 121 (the docking floor, Cascade.tsx DOCK_FLOOR_PX 120, and one for rounding).
export const ZOOM_DOCK_SIDE = 0;
export function zoomForType(zoom: number, k: number, stageW: number, sideInset: number, share: number, side = 0): number {
  if (!(stageW > 0) || !(k > 0)) return zoom;
  const gutter = Math.max(ZOOM_GUTTER, 2 * (Math.max(0, sideInset) + ZOOM_CLEAR), 2 * side);
  const most = (stageW - gutter) / (PAGE_W_BASE * share * k);
  const z = Math.max(zoom, Math.min(zoom * TYPE_SCALE, most));
  return Number.isFinite(z) && z > 1 ? z : 1;
}

// the page's LAYOUT height at base scale k: the letter height, or less where the stage cannot hold the painted page (the text scrolls inside) [pageScale §4]
export function pageLayoutHeightFor(stageH: number, pageTop: number, k: number): number {
  if (!(stageH > 0) || !(k > 0)) return PAGE_H_BASE;
  const room = (stageH - Math.max(0, pageTop) - PAGE_FENCE) / k;
  return Math.max(0, Math.min(PAGE_H_BASE, room));
}

/** The zoom for a page of base scale `k` on a stage this wide: ~1.6, or less where 1.6 would not fit (panels tucked). Never below 1.
 *  `sideInset`: how far chrome already stands over the stage's side (the strip) - the page keeps ZOOM_CLEAR beyond it.
 *  `fitK`: the letter fit, where `k` has grown past it (#133): the zoomed page stays the size it was from the letter fit, unless the
 *  normal page is already larger, so the zoom is never smaller than either [pageScale §5]. */
export function zoomFor(stageW: number, k: number, sideInset = 0, fitK = k): number {
  if (!(stageW > 0) || !(k > 0)) return ZOOM;
  const gutter = Math.max(ZOOM_GUTTER, 2 * (Math.max(0, sideInset) + ZOOM_CLEAR));
  const from = fitK > 0 ? fitK : k;
  const fromZoom = Math.max(1, Math.min(ZOOM, (stageW - gutter) / (PAGE_W_BASE * from)));
  const z = (fromZoom * from) / k;
  return Number.isFinite(z) && z > 1 ? z : 1;
}

// THE MIDDLE SIZE (Fable, Dec 26: "a middle ground between the phone and large-screen desktop apps"; fable-orders/middle-sizes/brief.md). From NARROW_W to SMALL_W wide - a small laptop, a tablet on its side - her
// 12 pt paints as 16 px, and an open menu never makes it smaller: it lies over the desk and the Page's empty margin; where that is not enough the sheet slides aside, whole; only where even that is too little is it painted smaller.
export const MIDDLE_LANE = 52;   // desk kept beside the sheet on each side at rest: its icons' lane
export const middleAt = (winW: number): boolean => winW >= NARROW_W && winW <= SMALL_W;
/** At rest at a middle size: 16 px letters where the stage holds the sheet with its two lanes; never under the size it had. */
export const middleRestFor = (k: number, stageW: number, winW: number): number => (middleAt(winW) && stageW > 0 ? Math.max(k, Math.min(TYPE_SCALE, (stageW - 2 * MIDDLE_LANE) / PAGE_W_BASE)) : k);
/** A menu at a middle size. `marginIn`: the Page's margin in page inches; her words' own column is what may not be covered. */
// ONE MENU, AND THE WINDOW HAS THE ROOM (Fable, Dec 27, 1:30; Nick's "flush against the pages edge, not overlapping it"): the whole sheet gives way as far as the window goes, the far side's icons keeping their lane, so the
// open menu's icons stand flush against it. Where that leaves it short by no more than three hundredths of its own size it is painted that much smaller and stands whole (1:59); where it would take more it keeps its size,
// gives way as far as it can and the menu lies on the margin. Her words are free in any case.
export const WHOLE_SHORT = 0.97;
export function middleYieldFor(centre: number, k: number, leftLimit: number | null, rightLimit: number | null, marginIn: number, winW: number, railRight: number, lane = 0): { k: number; shift: number; over: boolean } {
  const m = Math.max(0, marginIn) * LETTER_IN_BASE - 6;   // her words' column begins this far inside the sheet (page px), with a breath kept beside it
  if (leftLimit == null && rightLimit == null) return { k, shift: 0, over: false };
  if (lane > 0 && (leftLimit == null) !== (rightLimit == null)) {
    const rail = Math.max(0, railRight), room = leftLimit != null ? winW - lane - leftLimit : (rightLimit as number) - (rail + lane);
    const q = PAGE_W_BASE * k > room && room >= WHOLE_SHORT * PAGE_W_BASE * k ? room / PAGE_W_BASE : k, half = (PAGE_W_BASE * q) / 2;
    let shift: number;
    if (leftLimit != null) shift = Math.max(Math.max(0, leftLimit - (centre - half + m * q)), Math.min(leftLimit - (centre - half), winW - lane - (centre + half)));
    else shift = Math.min(Math.min(0, (rightLimit as number) - (centre + half - m * q)), Math.max((rightLimit as number) - (centre + half), rail + lane - (centre - half)));
    const l = centre + shift - half + m * q, r = centre + shift + half - m * q;
    if (r <= winW - MIDDLE_LANE + 0.5 && l >= rail + RAIL_CLEAR - 0.5) return { k: q, shift, over: false };
  }
  for (let q = k; q > k * YIELD_FLOOR; q -= .01) {
    const half = (PAGE_W_BASE * q) / 2, lo = leftLimit == null ? -Infinity : leftLimit - (centre - half + m * q), hi = rightLimit == null ? Infinity : rightLimit - (centre + half - m * q);
    const shift = Math.min(Math.max(0, lo), Infinity) + Math.min(0, hi), l = centre + shift - half, r = centre + shift + half;
    if (lo <= hi && r - m * q <= winW - MIDDLE_LANE && l + m * q >= Math.max(0, railRight) + RAIL_CLEAR) return { k: q, shift, over: false };
  }
  return { ...pageYieldFor(centre, k, leftLimit, rightLimit), over: false };
}

// ONE APP AT EVERY WIDTH (Fable, Dec 26, 12:12 am): under NARROW_W the desk stands too. An open menu still never lies over her words, and the Page does not shrink to a stamp for it: it slides aside first, its
// own margin going out past the window's edge, since a margin holds nothing; only then is it painted smaller, never under NARROW_FLOOR of its own size; where even that is too little, the menu lies over it.
export const NARROW_W = 1100;
export const NARROW_FLOOR = 0.85;
export const RAIL_CLEAR = 12;   // desk kept between the rail and her words where the Page slides toward it (Fable, Dec 26, 1:40 am)

/** At rest under NARROW_W: its own size, smaller only where the rail, the Page and the lane its icons stand in on each side do not fit side by side. */
export function narrowRestFor(k: number, winW: number, railRight: number, lane: number): number {
  const room = winW - Math.max(0, railRight) - 2 * lane;
  return room > 0 ? Math.min(k, room / PAGE_W_BASE) : k;
}

/** Under NARROW_W the Front menu gives a few pixels before the Page goes under NARROW_FLOOR: as wide as it is, or as wide as leaves the Page 85 of 100 (never under NARROW_FRONT_MIN). Where even that is
 *  not enough it keeps its width: it will lie over the Page, and lies there whole. */
export const NARROW_FRONT_MIN = 272;
export function narrowFrontFor(frontW: number, winW: number, railRight: number, lane: number): number {
  const fit = Math.floor(winW - (PAGE_W_BASE - LETTER_IN_BASE) * NARROW_FLOOR - Math.max(0, railRight) - lane);
  return fit >= NARROW_FRONT_MIN ? Math.min(frontW, fit) : frontW;
}

// HER LETTERS ON AN UPRIGHT TABLET (Fable, Dec 26, 1:18 pm): under FOLD_W, in Free Write and Draft, the sheet's side margins fold away to FOLD_PAD. Her column keeps its true width, so every line and page
// breaks as it will print, and the sheet is painted as wide as the room between the rail and the icons' lanes allows, her 12 px type never past FOLD_TYPE_MOST.
export const FOLD_W = 900;
export const FOLD_PAD = 8;               // page px a side
export const FOLD_TYPE_MOST = 16 / 11;   // of the laid type, about 11 px in Machina: never past 16 painted
/** The folded sheet's width in page px, for a margin choice in page inches (1 normal, .684 narrow, 1.526 wide). */
export const foldWidthFor = (marginIn: number): number => PAGE_W_BASE - 2 * (marginIn > 0 ? marginIn : 1) * LETTER_IN_BASE + 2 * FOLD_PAD;
export function foldScaleFor(width: number, winW: number, railRight: number, lane: number): number {
  const room = winW - Math.max(0, railRight) - 2 * lane;
  return room > 0 && width > 0 ? Math.min(FOLD_TYPE_MOST, room / width) : 1;
}

/** The same question as pageYieldFor, under NARROW_W. `over`: there is no room that keeps her words readable, so the Page stays as it rests and the menu lies over it. One menu at a time there. */
export function narrowYieldFor(centre: number, k: number, leftLimit: number | null, rightLimit: number | null, winW: number, railRight: number, width = PAGE_W_BASE): { k: number; shift: number; over: boolean } {
  const rest = { k, shift: 0, over: false };
  const half = (width * k) / 2, words = width - (width < PAGE_W_BASE ? 2 * FOLD_PAD : LETTER_IN_BASE);   // the Page less one margin: what has to stay in sight
  const left = leftLimit != null && centre - half < leftLimit, right = rightLimit != null && centre + half > rightLimit;
  if (!left && !right) return rest;
  if (left && right) return { ...rest, over: true };
  const yk = Math.min(k, left ? (winW - (leftLimit as number)) / words : ((rightLimit as number) - Math.max(0, railRight) - (railRight > 0 ? RAIL_CLEAR : 0)) / words);
  if (yk < NARROW_FLOOR - 0.0005) return { ...rest, over: true };
  const mid = left ? (leftLimit as number) + (width * yk) / 2 : (rightLimit as number) - (width * yk) / 2;
  return { k: yk, shift: mid - centre, over: false };
}

