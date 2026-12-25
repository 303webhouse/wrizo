// STAND HERE, HER WALKING (MAPS; Fable, next-wave-5-brief-dec24.md §3). Pure: her land's grid as a person standing on it meets it. Points are in map units, 1600 across and 1000 down, as the land and her places have
// them; heights are in the same units, as her 3D view and her 3D file show them. A heading is in radians, 0 to the east, growing to the south.
import type { LandGrid } from '../looks/landGrid';

export const WIDE = 1600, HIGH = 1000;
/** how much of its height she sees: the 3D view draws it 1.22 to be read from above, and at a person's height that makes a wall of every hill */
export const TALL = 0.6;
/** a person's eyes over the ground, beside trees of five to nine and houses of five */
export const EYE = 2.4;
/** how near the sheet's edge she may stand */
const EDGE = 4;

export interface Pt { x: number; y: number }
/** `up`: the surface's height at each point, the sea floor dipping under the sea's flat face, as in the 3D file */
export interface Walk { nx: number; ny: number; up: Float32Array; sea: Uint8Array }

export function walkOn(g: LandGrid): Walk {
  const up = new Float32Array(g.nx * g.ny);
  for (let i = 0; i < up.length; i += 1) up[i] = g.sea[i] ? -Math.min(10, 2 + 0.15 * g.out[i]) : g.height[i] * TALL;
  return { nx: g.nx, ny: g.ny, up, sea: g.sea };
}

const clip = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const cubic = (a: number, b: number, c: number, d: number, t: number): number => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/** the surface's height anywhere, smoothed through the grid so that it is never faceted at her feet; past the sheet, its edge's */
export function heightAt(w: Walk, x: number, y: number): number {
  const gx = clip((x / WIDE) * (w.nx - 1), 0, w.nx - 1), gy = clip((y / HIGH) * (w.ny - 1), 0, w.ny - 1), i = Math.floor(gx), j = Math.floor(gy), a = gx - i, b = gy - j;
  const at = (p: number, q: number): number => w.up[clip(q, 0, w.ny - 1) * w.nx + clip(p, 0, w.nx - 1)];
  const row = (q: number): number => cubic(at(i - 1, q), at(i, q), at(i + 1, q), at(i + 2, q), a);
  return cubic(row(j - 1), row(j), row(j + 1), row(j + 2), b);
}
/** whether a point is in her sea (or a lake): read between the four points about it */
export function wetAt(w: Walk, x: number, y: number): boolean {
  const gx = clip((x / WIDE) * (w.nx - 1), 0, w.nx - 1), gy = clip((y / HIGH) * (w.ny - 1), 0, w.ny - 1), i = Math.min(w.nx - 2, Math.floor(gx)), j = Math.min(w.ny - 2, Math.floor(gy)), a = gx - i, b = gy - j;
  const s = (p: number, q: number): number => w.sea[q * w.nx + p];
  return (s(i, j) * (1 - a) + s(i + 1, j) * a) * (1 - b) + (s(i, j + 1) * (1 - a) + s(i + 1, j + 1) * a) * b > 0.5;
}
/** where her eyes are when she stands at a point */
export const eyeAt = (w: Walk, p: Pt): number => Math.max(0, heightAt(w, p.x, p.y)) + EYE;

const within = (p: Pt): Pt => ({ x: clip(p.x, EDGE, WIDE - EDGE), y: clip(p.y, EDGE, HIGH - EDGE) });

/** where she stands for a place: the place, or the nearest dry ground within 80 units where it lies a little into the water; null where there is none */
export function standOn(w: Walk, p: Pt): Pt | null {
  const at = within(p);
  if (!wetAt(w, at.x, at.y)) return at;
  for (let r = 2; r <= 80; r += 2) for (let k = 0, n = Math.ceil(r * 2); k < n; k += 1) {
    const q = within({ x: at.x + r * Math.cos((k * 2 * Math.PI) / n), y: at.y + r * Math.sin((k * 2 * Math.PI) / n) });
    if (!wetAt(w, q.x, q.y)) return q;
  }
  return null;
}

/** she walks `dist` along a heading, a little at a time: at the shore she slides along it, or stops; she never leaves the sheet or goes into the water */
export function step(w: Walk, from: Pt, heading: number, dist: number): Pt {
  const n = Math.max(1, Math.ceil(dist)), dx = (Math.cos(heading) * dist) / n, dy = (Math.sin(heading) * dist) / n;
  let p = from;
  for (let k = 0; k < n; k += 1) {
    const next = [within({ x: p.x + dx, y: p.y + dy }), within({ x: p.x + dx, y: p.y }), within({ x: p.x, y: p.y + dy })].find((q) => !wetAt(w, q.x, q.y) && (q.x !== p.x || q.y !== p.y));
    if (!next) break;
    p = next;
  }
  return p;
}

export const headingTo = (a: Pt, b: Pt): number => Math.atan2(b.y - a.y, b.x - a.x);

/** the way to look from a point: at the most of her own ground, a far skyline where there is one, not up against a slope and not out to sea */
export function lookOut(w: Walk, p: Pt): number {
  const eye = eyeAt(w, p);
  let best = 0, score = -Infinity;
  for (let n = 0; n < 24; n += 1) {
    let far = 0, near = 0, wet = 0, seen = 0;
    for (const turn of [-0.4, -0.2, 0, 0.2, 0.4]) {
      const a = (n * Math.PI) / 12 + turn, c = Math.cos(a), s = Math.sin(a);
      for (let d = 8; d <= 480; d += 8) {
        const x = p.x + d * c, y = p.y + d * s;
        if (x < 0 || y < 0 || x > WIDE || y > HIGH) break;
        seen += 1;
        if (wetAt(w, x, y)) { wet += 1; continue; }
        const rise = Math.atan2(heightAt(w, x, y) - eye, d);
        if (d <= 48) near = Math.max(near, rise); else far = Math.max(far, rise);
      }
    }
    const got = Math.min(far, 0.3) - 1.2 * Math.max(0, near - 0.15) - (seen ? (0.4 * wet) / seen : 0.4) + Math.min(seen, 200) / 2000;
    if (got > score) { score = got; best = (n * Math.PI) / 12; }
  }
  return best;
}

/** where a line of sight from her eye meets her ground (her press on the view), or null where it meets none */
export function groundHit(w: Walk, eye: { x: number; y: number; z: number }, dir: { x: number; y: number; z: number }, far = 900): Pt | null {
  const at = (t: number) => ({ x: eye.x + dir.x * t, y: eye.y + dir.y * t, z: eye.z + dir.z * t });
  let was = 0;
  for (let t = 1; t <= far; t += Math.max(1, t * 0.01)) {
    const p = at(t);
    if (p.x < 0 || p.y < 0 || p.x > WIDE || p.y > HIGH) return null;
    if (p.z > heightAt(w, p.x, p.y)) { was = t; continue; }
    let lo = was, hi = t;
    for (let k = 0; k < 20; k += 1) { const mid = (lo + hi) / 2, q = at(mid); if (q.z > heightAt(w, q.x, q.y)) lo = mid; else hi = mid; }
    const q = at(hi);
    return { x: q.x, y: q.y };
  }
  return null;
}
