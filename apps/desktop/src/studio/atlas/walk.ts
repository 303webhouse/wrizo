// A RIVER AND A BORDER KEEP TO THE HEXAGONS' SIDES on the flat hex map: the walk of map/looks/hexLines.ts, in the new engine's own file (the engine loads nothing of today's map). The sheet's own units, from its top left.
type Pt = { readonly x: number; readonly y: number };
const HEX = 54;
const SIDE = HEX / 1.7320508075688772, ROW = SIDE * 1.5;
const ROUND: readonly (readonly [number, number])[] = [[0, -SIDE], [HEX / 2, -SIDE / 2], [HEX / 2, SIDE / 2], [0, SIDE], [-HEX / 2, SIDE / 2], [-HEX / 2, -SIDE / 2]];
const far = (a: Pt, b: Pt) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
const same = (a: Pt, b: Pt) => far(a, b) < 1;

/** the corner nearest a point: one of the six of the hex the point stands in */
function corner(at: Pt): Pt {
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
