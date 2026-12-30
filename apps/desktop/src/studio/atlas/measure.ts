// THE NEW MAP'S MEASURE (Fable, Dec 30, 2026). The land is 320 by 200 places, row by row from the BOTTOM. On the map x runs 0 to 1.6 across and y 0 to 1 up. The app's own places on a Board are shares of the sheet's
// WIDTH, both ways, from the top left; `toAtlas` and `toBoard` go between.
export const GW = 320, GH = 200, A = GW / GH;
export const toAtlas = (x: number, y: number): [number, number] => [x * A, 1 - y * A];
export const toBoard = (x: number, y: number): [number, number] => [x / A, (1 - y) / A];
