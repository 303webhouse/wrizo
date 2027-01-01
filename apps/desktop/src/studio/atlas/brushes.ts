// THE BRUSHES AND THE ERASER (Fable, Dec 30, 2026). They change the land's own numbers, so the map in 2D and in 3D changes in the same moment.
// The land: one row of four numbers for every place (320 by 200 to a plot): height (under 0 is sea), woods, marsh, free.
import { GH, ONE, type Sheet } from './measure';
import type { AtlasLine, Pt } from './roll';

export type Brush = 'land' | 'water' | 'raise' | 'flatten' | 'woods' | 'marsh' | 'clear';

const soft = (u: number) => { const t = Math.max(0, 1 - u); return t * t * (3 - 2 * t); };
const to = (d: Float32Array, q: number, goal: number, w: number) => { d[q] += (goal - d[q]) * Math.min(1, w); };

// what each brush does to one place: w is 1 in the middle of the brush and 0 at its rim, k is how hard it presses
const BRUSH: Record<Brush, (d: Float32Array, q: number, w: number, k: number) => void> = {
  land: (d, q, w, k) => { const goal = .034 + .055 * w; if (d[q] < goal) to(d, q, goal, w * 2.4 * k); },
  water: (d, q, w, k) => { const goal = -.05 - .26 * w; if (d[q] > goal) to(d, q, goal, w * 2.4 * k); d[q + 1] *= 1 - w * k; d[q + 2] *= 1 - w * k; },
  raise: (d, q, w, k) => { if (d[q] < .03) to(d, q, .045, w * 2 * k); d[q] = Math.min(.92, d[q] + Math.pow(w, 1.7) * k * .115); d[q + 1] *= 1 - w * w * k * .5; },
  flatten: (d, q, w, k) => { if (d[q] > .055) to(d, q, .055, w * k * .8); },
  woods: (d, q, w, k) => { if (d[q] > .004) d[q + 1] = Math.min(1, d[q + 1] + w * k * .75); },
  marsh: (d, q, w, k) => { if (d[q] > .002) d[q + 2] = Math.min(1, d[q + 2] + w * k * .8); },
  clear: (d, q, w, k) => { const s = 1 - Math.min(1, w * 2.5) * k; d[q + 1] *= s; d[q + 2] *= s; },
};
const box = (S: Sheet, x0: number, y0: number, x1: number, y1: number): [number, number, number, number] => [Math.max(0, Math.floor((x0 - S.x0) * GH)), Math.max(0, Math.floor((y0 - S.y0) * GH)), Math.min(S.gw - 1, Math.ceil((x1 - S.x0) * GH)), Math.min(S.gh - 1, Math.ceil((y1 - S.y0) * GH))];

export function dab(d: Float32Array, brush: Brush, x: number, y: number, r: number, k = 1, S: Sheet = ONE): void {
  if (brush === 'land' || brush === 'water' || brush === 'raise') r *= 1 + .20 * Math.sin(x * 41 + y * 23) * Math.sin(x * 17 - y * 37 + 1) + .10 * Math.sin(x * 97 - y * 71); // a hand is never even
  const [i0, j0, i1, j1] = box(S, x - r, y - r, x + r, y + r), f = BRUSH[brush];
  for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { const u = Math.hypot((i + .5) / GH + S.x0 - x, (j + .5) / GH + S.y0 - y) / r; if (u < 1) f(d, (j * S.gw + i) * 4, soft(u), k); }
}
export function within(poly: readonly Pt[], x: number, y: number): boolean { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const [ax, ay] = poly[i], [bx, by] = poly[j]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on; } return on; }
const off = (poly: readonly Pt[], x: number, y: number) => { let b = 9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) { const [ax, ay] = poly[j], [bx, by] = poly[i], dx = bx - ax, dy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); b = Math.min(b, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return b; };
// draw round a place and all of it is done at once; the edge falls away softly, as a brush does
export function area(d: Float32Array, brush: Brush, poly: readonly Pt[], S: Sheet = ONE): void {
  if (poly.length > 90) { const s = poly.length / 90; poly = Array.from({ length: 90 }, (_, i) => poly[Math.floor(i * s)]); } const edge = brush === 'land' || brush === 'water' || brush === 'woods' || brush === 'marsh' ? .045 : 0;
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), [i0, j0, i1, j1] = box(S, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)), f = BRUSH[brush];
  for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { const x = (i + .5) / GH + S.x0, y = (j + .5) / GH + S.y0; if (!within(poly, x, y)) continue; const u = edge ? Math.min(1, .25 + off(poly, x, y) / edge) : 1; f(d, (j * S.gw + i) * 4, u, 1.25); if (brush === 'land') d[(j * S.gw + i) * 4] += .02 * u * u; }
}
// a river or a road loses only the stretch that was rubbed; what is left stays as two
export function cut(lines: AtlasLine[], hit: (x: number, y: number) => boolean): AtlasLine[] {
  const out: AtlasLine[] = []; let any = false;
  for (const l of lines) { let run: Pt[] = []; const whole = !l.pts.some((p) => hit(p[0], p[1])); if (whole) { out.push(l); continue; } any = true; for (const p of l.pts) { if (hit(p[0], p[1])) { if (run.length > 3) out.push({ ...l, pts: run }); run = []; } else run.push(p); } if (run.length > 3) out.push({ ...l, pts: run }); }
  return any ? out : lines;
}
