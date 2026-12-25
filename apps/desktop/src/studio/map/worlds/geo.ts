// THE SMALL ARITHMETIC OF STAR CHARTS AND TOWNS (MAPS). Pure. What is worked out from a held scene each time (grow.ts: a town's houses, fields and trees; the drawing's dust and grain) uses only plus, minus,
// times, divide, square root and whole-number dice, so that a kept town is the same town on every device. Points are in the lands' sheet units: 1600 across, 1000 down.
export type Pt = [number, number];

export const SHEET_W = 1600, SHEET_H = 1000;

/** a row of numbers in [0, 1), the same for the same seed (mulberry32) */
export const dice = (seed: number): (() => number) => {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const between = (r: () => number, a: number, b: number): number => a + (b - a) * r();
export const pick = <T,>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)];

export const hash2 = (s: number, x: number, y: number): number => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const smooth = (s: number, x: number, y: number): number => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash2(s, xi, yi) * (1 - u) + hash2(s, xi + 1, yi) * u) * (1 - v) + (hash2(s, xi, yi + 1) * (1 - u) + hash2(s, xi + 1, yi + 1) * u) * v;
};
/** soft noise at three sizes, 0 to 1 */
export const fbm = (s: number, x: number, y: number): number => smooth(s, x, y) * 0.55 + smooth(s + 1, x * 2.1, y * 2.1) * 0.3 + smooth(s + 2, x * 4.3, y * 4.3) * 0.15;

export const dist = (a: Pt, b: Pt): number => { const dx = a[0] - b[0], dy = a[1] - b[1]; return Math.sqrt(dx * dx + dy * dy); };
export const segDist = (p: Pt, a: Pt, b: Pt): number => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  const ex = p[0] - a[0] - t * dx, ey = p[1] - a[1] - t * dy;
  return Math.sqrt(ex * ex + ey * ey);
};
export const lineDist = (p: Pt, line: readonly Pt[]): number => { let d = Infinity; for (let i = 1; i < line.length; i += 1) d = Math.min(d, segDist(p, line[i - 1], line[i])); return d; };
export const edgeDist = (p: Pt, poly: readonly Pt[]): number => { let d = Infinity; for (let i = 0; i < poly.length; i += 1) d = Math.min(d, segDist(p, poly[i], poly[(i + 1) % poly.length])); return d; };
const side = (p: Pt, q: Pt, s: Pt): number => Math.sign((q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]));
/** whether the stretch a–b crosses c–d */
export const crosses = (a: Pt, b: Pt, c: Pt, d: Pt): boolean => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
export const inside = (p: Pt, poly: readonly Pt[]): boolean => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
};
/** where a ray from `c` at angle `a` leaves a polygon, and by which edge */
export const rayHit = (c: Pt, a: number, poly: readonly Pt[]): { at: Pt; edge: number } | null => {
  const far: Pt = [c[0] + Math.cos(a) * 3000, c[1] + Math.sin(a) * 3000];
  for (let i = 0; i < poly.length; i += 1) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    if (!crosses(c, far, p, q)) continue;
    const d = (far[0] - c[0]) * (q[1] - p[1]) - (far[1] - c[1]) * (q[0] - p[0]), t = ((p[0] - c[0]) * (q[1] - p[1]) - (p[1] - c[1]) * (q[0] - p[0])) / d;
    return { at: [c[0] + (far[0] - c[0]) * t, c[1] + (far[1] - c[1]) * t], edge: i };
  }
  return null;
};
export const area = (p: readonly Pt[]): number => { let a = 0; for (let i = 0; i < p.length; i += 1) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
export const centroid = (p: readonly Pt[]): Pt => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
/** the part of a polygon on the side of a line through `o` away from the normal `n` */
export const clipHalf = (poly: readonly Pt[], o: Pt, n: Pt): Pt[] => {
  const out: Pt[] = [], at = (q: Pt) => (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = at(a), sb = at(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
};
/** a convex polygon drawn in by d on every side */
export const inset = (poly: readonly Pt[], d: number): Pt[] => {
  if (poly.length < 3) return [];
  const turn = area(poly) > 0 ? 1 : -1;
  let out: Pt[] = poly.slice();
  for (let i = 0; i < poly.length && out.length > 2; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length], l = dist(a, b);
    if (l < 0.01) continue;
    const n: Pt = [((b[1] - a[1]) / l) * turn, (-(b[0] - a[0]) / l) * turn];
    out = clipHalf(out, [a[0] - n[0] * d, a[1] - n[1] * d], n);
  }
  return out.length > 2 ? out : [];
};
/** the ground nearer to seed i than to any other, within `reach` */
export const voronoi = (seeds: readonly Pt[], i: number, reach: number): Pt[] => {
  const s = seeds[i];
  let cell: Pt[] = [[s[0] - reach, s[1] - reach], [s[0] + reach, s[1] - reach], [s[0] + reach, s[1] + reach], [s[0] - reach, s[1] + reach]];
  for (let j = 0; j < seeds.length && cell.length > 2; j += 1) {
    const o = seeds[j], d = dist(s, o);
    if (j === i || d > reach * 2 || d < 0.01) continue;
    cell = clipHalf(cell, [(s[0] + o[0]) / 2, (s[1] + o[1]) / 2], [(o[0] - s[0]) / d, (o[1] - s[1]) / d]);
  }
  return cell;
};
/** a block cut into house lots, across its longest side each time */
export const lots = (poly: Pt[], want: number, r: () => number, out: Pt[][], gap: number): Pt[][] => {
  if (poly.length < 3) return out;
  const a = Math.abs(area(poly));
  if (a < 42) return out;
  if (a < want * (0.7 + r() * 0.7)) { out.push(poly); return out; }
  let best = 0, u: Pt = [1, 0];
  for (let i = 0; i < poly.length; i += 1) { const p = poly[i], q = poly[(i + 1) % poly.length], l = dist(p, q); if (l > best) { best = l; u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; } }
  const along = poly.map((p) => p[0] * u[0] + p[1] * u[1]), lo = Math.min(...along), hi = Math.max(...along), t = lo + (hi - lo) * between(r, 0.38, 0.62);
  const g = a > want * 3 ? gap * 1.6 : gap;
  lots(clipHalf(poly, [u[0] * (t - g / 2), u[1] * (t - g / 2)], u), want, r, out, gap);
  lots(clipHalf(poly, [u[0] * (t + g / 2), u[1] * (t + g / 2)], [-u[0], -u[1]]), want, r, out, gap);
  return out;
};
/** a smooth line through the given points, sampled about `step` apart */
export const spline = (pts: readonly Pt[], step: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(dist(p1, p2) / step));
    for (let k = 0; k < n; k += 1) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const at = (d: 0 | 1) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3);
      out.push([at(0), at(1)]);
    }
  }
  if (pts.length) out.push(pts[pts.length - 1]);
  return out;
};
/** a line's points set about `step` apart */
export const resample = (pts: readonly Pt[], step: number): Pt[] => {
  if (!pts.length) return [];
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1], b = pts[i], d = dist(a, b);
    if (d === 0) continue;
    let t = step - carry;
    while (t <= d) { out.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]); t += step; }
    carry = (carry + d) % step;
  }
  out.push(pts[pts.length - 1]);
  return out;
};
