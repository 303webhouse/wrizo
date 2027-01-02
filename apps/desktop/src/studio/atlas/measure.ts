// THE NEW MAP'S MEASURE (Fable, Dec 30, 2026). The land is 320 by 200 places, row by row from the BOTTOM. On the map x runs 0 to 1.6 across and y 0 to 1 up. The app's own places on a Board are shares of the sheet's
// WIDTH, both ways, from the top left; `toAtlas` and `toBoard` go between.
export const GW = 320, GH = 200, A = GW / GH;
export const toAtlas = (x: number, y: number): [number, number] => [x * A, 1 - y * A];
export const toBoard = (x: number, y: number): [number, number] => [x / A, (1 - y) / A];

// THE SHEET (Fable, Jan 1, 2027; Nick, Dec 31: "Could Users possibly start with a map this size but add on additional plots of land as they expand their world?"). Her first plot is 1.6 by 1 and stands at 0, 0 for good; land
// added at a side lies beyond it, in the same measure, so that nothing she has placed ever moves. A sheet is always whole: `cols` plots from column `i0` eastward, `rows` from row `j0` northward.
export interface Sheet { i0: number; j0: number; cols: number; rows: number; /** its west and south edge, its width and height */ x0: number; y0: number; w: number; h: number; /** how many places of the land across and up */ gw: number; gh: number }
export const sheetOf = (i0: number, j0: number, cols: number, rows: number): Sheet => ({ i0, j0, cols, rows, x0: i0 * A, y0: j0, w: cols * A, h: rows, gw: cols * GW, gh: rows * GH });
export const ONE: Sheet = sheetOf(0, 0, 1, 1);
/** the most plots one way */
export const MOST = 3;
export const sameSheet = (a: Sheet, b: Sheet): boolean => a.i0 === b.i0 && a.j0 === b.j0 && a.cols === b.cols && a.rows === b.rows;
/** which of the land's places lies under a point of the map */
export const placeAt = (S: Sheet, x: number, y: number): number => Math.min(S.gh - 1, Math.max(0, Math.floor((y - S.y0) * GH))) * S.gw + Math.min(S.gw - 1, Math.max(0, Math.floor((x - S.x0) * GH)));
