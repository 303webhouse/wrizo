// DOES THIS PAGE SHOW ANY INK? (Fable, Dec 23, 3:26 pm: "ink wholly rubbed out counts as none ... in one place". The seams ask it, and where a Page starts on Ink.)
// A rub is a stroke of its own, painted away over what came before it (store/ink.ts), so a list with pen strokes in it can show nothing. Worked out only where the Page has a rub; asked when a page opens or
// at her pause, never on a key; the answer is kept for that list.
// IT ERRS TOWARD "THERE IS INK": a stroke is gone only where its whole width lies under later rubs, and a shape or lettering is always taken as still there.
import type { Stroke } from '../types/board';
import { strokeWidth } from './ink';

/** The sheet's painted width when the caller cannot say: points are shares of it and widths are painted px, so a wide one asks a rub to lie closer. */
const WIDE = 1200;
const STEP = 3;   // px between the places looked at along a stroke

const kept = new WeakMap<readonly Stroke[], { width: number; shows: boolean }>();

export function pageShowsInk(entry: { strokes?: Stroke[] } | null | undefined, width: number = WIDE): boolean {
  const all = entry?.strokes;
  if (!all?.some((s) => !s.eraser)) return false;
  if (!all.some((s) => s.eraser)) return true;
  const w = width > 0 ? width : WIDE;
  const have = kept.get(all);
  if (have && have.width === w) return have.shows;
  const shows = all.some((s, i) => !s.eraser && (!!s.letter || !!s.shape || bare(s, all.slice(i + 1).filter((e) => e.eraser), w)));
  kept.set(all, { width: w, shows });
  return shows;
}

/** Whether any of this stroke is left under the rubs drawn after it. */
function bare(s: Stroke, rubs: readonly Stroke[], w: number): boolean {
  const half = strokeWidth(s) / 2;
  const reach = rubs.map((e) => {
    const r = strokeWidth(e) / 2 - half, xs = e.points.map((p) => p.x * w), ys = e.points.map((p) => p.y * w);
    return { r, xs, ys, l: Math.min(...xs) - r, t: Math.min(...ys) - r, right: Math.max(...xs) + r, b: Math.max(...ys) + r };
  }).filter((e) => e.r >= 0);
  const under = (x: number, y: number): boolean => reach.some((e) => {
    if (x < e.l || x > e.right || y < e.t || y > e.b) return false;
    for (let k = 0; k < e.xs.length; k += 1) {
      const ax = e.xs[k]!, ay = e.ys[k]!, dx = (e.xs[k + 1] ?? ax) - ax, dy = (e.ys[k + 1] ?? ay) - ay;
      const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
      if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= e.r) return true;
    }
    return false;
  });
  return s.points.some((p, k) => {
    const q = s.points[k + 1] ?? p, ax = p.x * w, ay = p.y * w, dx = q.x * w - ax, dy = q.y * w - ay, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / STEP));
    for (let j = 0; j <= n; j += 1) if (!under(ax + (dx * j) / n, ay + (dy * j) / n)) return true;
    return false;
  });
}
