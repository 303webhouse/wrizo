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
  for (let i = 0; i < dots.length; i += 1) {
    const d = dots[i], px = d.x - a.x, py = d.y - a.y, off = px * uy - py * ux, R = d.R + AIR;
    if (off < R && off > -R) { const along = px * ux + py * uy, h = Math.sqrt(R * R - off * off); if (along + h > 0 && along - h < len) shut.push([along - h, along + h]); }
  }
  // a name's box is crossed between the later of the two ways in and the earlier of the two ways out; plain numbers, for a drag asks this some forty thousand times a frame
  const flat = Math.abs(uy) < 1e-9, steep = Math.abs(ux) < 1e-9, vx = 1 / ux, vy = 1 / uy;
  for (let i = 0; i < names.length; i += 1) {
    const n = names[i], l = n.l - AIR - a.x, r = n.r + AIR - a.x, t = n.t - 2 - a.y, b2 = n.b + 2 - a.y;
    if ((steep && (l > 0 || r < 0)) || (flat && (t > 0 || b2 < 0))) continue;
    const x1 = steep ? -Infinity : ux > 0 ? l * vx : r * vx, x2 = steep ? Infinity : ux > 0 ? r * vx : l * vx, y1 = flat ? -Infinity : uy > 0 ? t * vy : b2 * vy, y2 = flat ? Infinity : uy > 0 ? b2 * vy : t * vy;
    const from = x1 > y1 ? x1 : y1, to = x2 < y2 ? x2 : y2;
    if (from < to && to > 0 && from < len) shut.push([from, to]);
  }
  shut.sort((m, q) => m[0] - q[0]);
  const out: [number, number][] = [];
  let at = 0;
  for (const [s, e] of shut) {
    if (s - at > CRUMB) out.push([at, s]);
    at = Math.max(at, e);
  }
  if (len - at > CRUMB) out.push([at, len]);
  return out;
}

const CELL = 96;   // px: about a name's width
/**
 * What may lie on a tie, for a whole Web: each dot and name is put down in the squares it touches, and a tie is asked only about the squares it passes. The answer holds everything freeStretches would have found, and little
 * else, so 600 ties on 300 Cards cost what 600 ties on a few Cards do.
 */
export function layDown(dots: readonly Round[], names: readonly NameBox[]): (a: { x: number; y: number }, b: { x: number; y: number }) => { dots: Round[]; names: NameBox[] } {
  const squares = new Map<number, number[]>(), n = dots.length, seen = new Uint32Array(n + names.length), at = (v: number) => Math.floor(v / CELL), key = (i: number, j: number) => (i + 32768) * 65536 + (j + 32768);
  let turn = 0;
  const put = (id: number, l: number, t: number, r: number, b: number) => { for (let i = at(l); i <= at(r); i += 1) for (let j = at(t); j <= at(b); j += 1) { const k = key(i, j), held = squares.get(k); if (held) held.push(id); else squares.set(k, [id]); } };
  dots.forEach((d, i) => { const R = d.R + AIR; put(i, d.x - R, d.y - R, d.x + R, d.y + R); });
  names.forEach((m, i) => put(n + i, m.l - AIR, m.t - 2, m.r + AIR, m.b + 2));
  return (a, b) => {
    turn += 1;
    const out = { dots: [] as Round[], names: [] as NameBox[] }, dx = b.x - a.x, dy = b.y - a.y, si = Math.sign(dx), sj = Math.sign(dy), I = at(b.x), J = at(b.y);
    let i = at(a.x), j = at(a.y), ti = si ? ((si > 0 ? i + 1 : i) * CELL - a.x) / dx : Infinity, tj = sj ? ((sj > 0 ? j + 1 : j) * CELL - a.y) / dy : Infinity;
    const wi = si ? CELL / Math.abs(dx) : Infinity, wj = sj ? CELL / Math.abs(dy) : Infinity;
    for (let left = Math.abs(I - i) + Math.abs(J - j); left >= 0; left -= 1) {
      for (const id of squares.get(key(i, j)) ?? []) { if (seen[id] === turn) continue; seen[id] = turn; if (id < n) out.dots.push(dots[id]); else out.names.push(names[id - n]); }
      if (ti < tj) { i += si; ti += wi; } else { j += sj; tj += wj; }
    }
    return out;
  };
}
