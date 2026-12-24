// HER RIVERS, ROADS AND BORDERS ON THE HEX MAP (MAPS; Fable, Dec 24, 2:12 am; map-looks-dec23.md: "her true coast crosses the hexes · a river keeps to their sides"; the road is the Wrizors'
// 8-looks/how-they-were-drawn/hexmap.py). A river and a border walk the sides of the hexes, from corner to corner, staying by her line; a road keeps her own line and crosses them. Standing in 3D the tiles are raised and the flat grid's sides
// are not theirs, so there every line keeps her own path. The grid is looks/hex.ts's own, from the sheet's corner; it is not imported, so that a Page's side of the map loads none of the drawing (map-hand-lines-unit holds the two to each other). Light by day and by night.
import { lendHand, type LineHand } from '../../../store/mapLines';
import { banked, run } from './inkLines';

/** a hex from side to side, in map units (points up, odd rows half a hex along), as looks/hex.ts has it */
export const HEX = 54;
const SIDE = HEX / 1.7320508075688772, ROW = SIDE * 1.5;
type Pt = { readonly x: number; readonly y: number };
const ROUND: readonly (readonly [number, number])[] = [[0, -SIDE], [HEX / 2, -SIDE / 2], [HEX / 2, SIDE / 2], [0, SIDE], [-HEX / 2, SIDE / 2], [-HEX / 2, -SIDE / 2]];
const far = (a: Pt, b: Pt) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
const same = (a: Pt, b: Pt) => far(a, b) < 1;

/** the corner nearest a point: one of the six of the hex the point stands in */
export function corner(at: Pt): Pt {
  const near = Math.round(at.y / ROW);
  let middle: Pt = { x: 0, y: 0 }, best = Infinity;
  for (let r = near - 1; r <= near + 1; r += 1) {
    const off = r % 2 ? HEX / 2 : 0, c = { x: Math.round((at.x - off) / HEX) * HEX + off, y: r * ROW };
    if (far(at, c) < best) { best = far(at, c); middle = c; }
  }
  let out = middle;
  best = Infinity;
  for (const [dx, dy] of ROUND) { const c = { x: middle.x + dx, y: middle.y + dy }; if (far(at, c) < best) { best = far(at, c); out = c; } }
  return out;
}

/** one side on from a corner, the one that ends nearest `to`. A step of a side's length from a corner ends on a corner only where a side runs */
function step(from: Pt, to: Pt): Pt {
  let out = from, best = Infinity;
  for (const [dx, dy] of ROUND) {
    const c = { x: from.x + dx, y: from.y + dy };
    if (far(c, to) < best && same(corner(c), c)) { best = far(c, to); out = c; }
  }
  return out;
}

/** her line (in map units) walked along the sides: the corners, in order, with no step taken and at once taken back */
export function sides(P: readonly Pt[]): Pt[] {
  const out: Pt[] = [];
  const reach = (p: Pt) => {
    const to = corner(p);
    if (!out.length) { out.push(to); return; }
    for (let at = out[out.length - 1], n = 0; !same(at, to) && n < 200; n += 1) {
      at = step(at, to);
      if (out.length > 1 && same(out[out.length - 2], at)) out.pop(); else out.push(at);
    }
  };
  // followed closely: every point of hers, and more between two that are over half a side apart (a ruler's straight line has two)
  reach(P[0]);
  for (let i = 1; i < P.length; i += 1) {
    const a = P[i - 1], b = P[i], parts = Math.floor(Math.sqrt(far(a, b)) / (SIDE / 2));
    for (let n = 1; n <= parts; n += 1) reach({ x: a.x + ((b.x - a.x) * n) / (parts + 1), y: a.y + ((b.y - a.y) * n) / (parts + 1) });
    reach(b);
  }
  return out;
}

/** is the map under this line standing in 3D? The picture laid last is the one she is getting. A sheet that is on no Board (her map being saved as a picture) says so itself */
const standing = (ctx: CanvasRenderingContext2D): boolean => {
  const laid = ctx.canvas?.closest?.('.board-canvas')?.querySelectorAll('canvas[data-map-look]');
  return laid?.length ? laid[laid.length - 1].getAttribute('data-view') === '3d' : ctx.canvas?.dataset?.view === '3d';
};

export const hexLine: LineHand = (ctx, line, P, sheetW) => {
  const s = Math.max(0.75, sheetW / 1600), unit = sheetW / 1600;
  ctx.lineJoin = 'round';
  if (line === 'road') {
    ctx.strokeStyle = '#8E2F1F';
    ctx.lineCap = 'butt';
    ctx.lineWidth = 3.2 * s;
    ctx.setLineDash([10 * s, 7 * s]);
    run(ctx, P, 0, P.length - 1);
    return;
  }
  // her own path on a raised map, and for a mark too small to reach from one corner to the next
  const walked = standing(ctx) ? [] : sides(P.map((p) => ({ x: p.x / unit, y: p.y / unit })));
  const on = walked.length > 1 ? walked.map((p) => ({ x: p.x * unit, y: p.y * unit })) : P;
  if (line === 'river') { banked(ctx, on, s, 1.8, 5.6, '#3D3B34', '#8FBAC3'); return; }
  ctx.strokeStyle = '#2C2A24';
  ctx.lineCap = 'butt';
  ctx.lineWidth = 3.2 * s;
  ctx.setLineDash([12 * s, 6 * s]);
  run(ctx, on, 0, on.length - 1);
};

/** the Hex picture under her lines has changed, perhaps from flat to standing: the Board's look is 'hex' either way, so nothing else would tell whoever painted. The hand is lent afresh, which does */
export const turned = (): void => lendHand('hex', hexLine);
