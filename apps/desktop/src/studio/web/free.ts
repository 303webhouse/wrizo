// THE FREE STRETCHES OF A TIE (NOMAD, for every theme's Web; Fable, Dec 24, 1:51 am: "a line may not cross a name, so stop it at the name's box as you stop it at the dot"). Pure: a line, and what lies on it, in; the parts of
// it that may be drawn, out. Every dot and every name counts, not only the two at its ends.

export interface Round { x: number; y: number; R: number }
export interface NameBox { l: number; t: number; r: number; b: number }

const AIR = 5;      // between a line's end and what stopped it, px
const CRUMB = 9;    // a stretch shorter than this is left out

/** `a` to `b`: pairs of distances from `a`, in px */
export function freeStretches(a: { x: number; y: number }, b: { x: number; y: number }, dots: readonly Round[], names: readonly NameBox[]): [number, number][] {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
  if (len < CRUMB) return [];
  const ux = dx / len, uy = dy / len, shut: [number, number][] = [];
  for (const d of dots) {
    const px = d.x - a.x, py = d.y - a.y, along = px * ux + py * uy, off = px * uy - py * ux, R = d.R + AIR;
    if (Math.abs(off) < R) { const h = Math.sqrt(R * R - off * off); shut.push([along - h, along + h]); }
  }
  for (const n of names) {
    let from = -Infinity, to = Infinity;
    for (const [p, u, lo, hi] of [[a.x, ux, n.l - AIR, n.r + AIR], [a.y, uy, n.t - 2, n.b + 2]] as const) {
      if (Math.abs(u) < 1e-9) { if (p < lo || p > hi) to = -Infinity; continue; }
      const m = (lo - p) / u, q = (hi - p) / u;
      from = Math.max(from, Math.min(m, q)); to = Math.min(to, Math.max(m, q));
    }
    if (from < to) shut.push([from, to]);
  }
  shut.sort((m, q) => m[0] - q[0]);
  const out: [number, number][] = [];
  let at = 0;
  for (const [s, e] of shut) {
    if (e <= 0 || s >= len) continue;
    if (s - at > CRUMB) out.push([at, s]);
    at = Math.max(at, e);
  }
  if (len - at > CRUMB) out.push([at, len]);
  return out;
}
