// AN INSIDE: THE ROOMS OF ONE PLACE (Fable, Dec 31, 2026; Nick: "We also need interior mapping options for things like dungeons, spaceships, etc."). Pure: her Board's notes and ties in, a plan out. No screen, no saving.
//
// NOTHING NEW IS KEPT FOR IT. A room IS a note of hers on that Board: the note's name is the room's name, what she writes in it is what happens there, its place and its size are the room's. A tie between two notes is a way
// between two rooms: where they touch it is a door, where they don't it is a hall. So a room has everything a note has (its window, its tags, its drawing), and the same Board can be read as a Storyboard or walked through.
// THE MEASURE: the sheet is 80 cells across; a note's place is a share of the sheet's width, as on every Board.
import type { Box } from '../../types';
import { noteParts } from '../../store/noteParts';

export const ACROSS = 80, DOWN = 50;
export const KINDS = ['dungeon', 'castle', 'house', 'ship', 'starship', 'cave'] as const;
export type InsideKind = (typeof KINDS)[number];
export type Pt = [number, number];
export interface Room { id: string; x: number; y: number; w: number; h: number; name: string; round: boolean; seed: number }
export interface Way { id: string; a: string; b: string; word: string; /** a door in a shared wall: where, and whether that wall runs up and down */ door?: { x: number; y: number; upright: boolean; /** at a corner: which way it faces */ turn?: number }; /** a hall, from wall to wall */ hall?: Pt[]; /** a passage beneath the rooms that stand between, where no hall can go */ under?: Pt[] }
export interface Plan { of: InsideKind; rooms: Room[]; ways: Way[] }

const snap = (v: number): number => Math.round(v * 2) / 2;
export const seedOf = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
export const dice = (seed: number): (() => number) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const mid = (r: Room): Pt => [r.x + r.w / 2, r.y + r.h / 2];

/** one room stands inside another, as a keep does in its yard */
export const within = (r: Room, q: Room): boolean => r !== q && r.x >= q.x + 0.5 && r.y >= q.y + 0.5 && r.x + r.w <= q.x + q.w - 0.5 && r.y + r.h <= q.y + q.h - 0.5;
const over = (a0: number, a1: number, b0: number, b1: number): [number, number] => [Math.max(a0, b0), Math.min(a1, b1)];
const LEAST = 1.8, NEAR = 0.8;

const STEP: Pt[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
/** a hall that goes round the rooms in its way: along the grid, with as few turns as it can. None where there is no way round, or only a very long one */
function goRound(a: Room, b: Room, others: readonly Room[]): Pt[] | null {
  const R = [a, b, ...others], x0 = Math.floor(Math.min(...R.map((r) => r.x))) - 5, y0 = Math.floor(Math.min(...R.map((r) => r.y))) - 5, W = Math.ceil(Math.max(...R.map((r) => r.x + r.w))) + 6 - x0, H = Math.ceil(Math.max(...R.map((r) => r.y + r.h))) + 6 - y0, shut = new Uint8Array(W * H);
  const close = (r: Room, by: number) => { for (let j = Math.ceil(r.y - by) - y0; j <= Math.floor(r.y + r.h + by) - y0; j += 1) for (let i = Math.ceil(r.x - by) - x0; i <= Math.floor(r.x + r.w + by) - x0; i += 1) if (i >= 0 && j >= 0 && i < W && j < H) shut[j * W + i] = 1; };
  for (const r of others) close(r, 1.7); close(a, 1.2); close(b, 1.2);
  // where it can leave a room: two cells out from a wall, never at a corner; the middle of the wall is best
  const doors = (r: Room) => { const [cx, cy] = mid(r), line = (v0: number, L: number, m: number) => (r.round ? [Math.round(m)] : Array.from({ length: Math.max(0, Math.floor(v0 + L - 1.4) - Math.ceil(v0 + 1.4) + 1) }, (_, i) => Math.ceil(v0 + 1.4) + i)), L: { n: number; d: number; p: Pt; off: number }[] = [], put = (x: number, y: number, d: number, p: Pt, off: number) => { const n = (y - y0) * W + x - x0; if (!shut[n]) L.push({ n, d, p, off: Math.round(off) }); };
    for (const x of line(r.x, r.w, cx)) { put(x, Math.floor(r.y) - 2, 3, [x, r.y], Math.abs(x - cx)); put(x, Math.ceil(r.y + r.h) + 2, 1, [x, r.y + r.h], Math.abs(x - cx)); } for (const y of line(r.y, r.h, cy)) { put(Math.floor(r.x) - 2, y, 2, [r.x, y], Math.abs(y - cy)); put(Math.ceil(r.x + r.w) + 2, y, 0, [r.x + r.w, y], Math.abs(y - cy)); } return L; };
  const out = doors(a), into = new Map(doors(b).map((q) => [q.n * 4 + ((q.d + 2) % 4), q])), cost = new Int32Array(W * H * 4).fill(1e9), from = new Int32Array(W * H * 4).fill(-1), todo: number[][] = [], put = (c: number, st: number, was: number) => { if (c < cost[st]) { cost[st] = c; from[st] = was; (todo[c] ??= []).push(st); } };
  const first = new Map<number, Pt>(); for (const q of out) { const st = q.n * 4 + q.d; if (q.off < cost[st]) { put(q.off, st, -1); first.set(st, q.p); } }
  let end = -1, best = 1e9; const [ax, ay] = mid(a), [bx, by] = mid(b), far = Math.round((Math.abs(bx - ax) + Math.abs(by - ay)) * 2 * 2.4 + 60);
  for (let c = 0; c < todo.length && c < best && c < far; c += 1) for (const st of todo[c] ?? []) { if (cost[st] < c) continue; const q = into.get(st); if (q && c + q.off < best) { best = c + q.off; end = st; } const n = st >> 2, d = st & 3, i = (n % W) + STEP[d][0], j = Math.floor(n / W) + STEP[d][1]; if (i >= 0 && j >= 0 && i < W && j < H && !shut[j * W + i]) put(c + 2, (j * W + i) * 4 + d, st); put(c + 7, n * 4 + ((d + 1) % 4), st); put(c + 7, n * 4 + ((d + 3) % 4), st); }
  if (end < 0) return null;
  const P: Pt[] = [into.get(end)!.p]; let st = end; for (; from[st] >= 0; st = from[st]) P.push([((st >> 2) % W) + x0, Math.floor((st >> 2) / W) + y0]); P.push([((st >> 2) % W) + x0, Math.floor((st >> 2) / W) + y0], first.get(st)!); P.reverse();
  const Q = P.filter((q, i) => !i || q[0] !== P[i - 1][0] || q[1] !== P[i - 1][1]), L = Q.filter((q, i) => !i || i === Q.length - 1 || !((Q[i - 1][0] === q[0] && q[0] === Q[i + 1][0]) || (Q[i - 1][1] === q[1] && q[1] === Q[i + 1][1])));
  // out of the very middle of a round room's side
  if (L.length > 2) for (const [r, i, k] of [[a, 0, 1], [b, L.length - 1, L.length - 2]] as const) if (r.round) { const m = mid(r), v = L[i][0] === L[k][0] ? 0 : 1; L[i] = v ? [L[i][0], m[1]] : [m[0], L[i][1]]; L[k] = v ? [L[k][0], m[1]] : [m[0], L[k][1]]; }
  return L;
}
/** the way from one room to another: a door where they share a wall, else a hall along the grid. Other rooms in its way: it goes round them where the rooms stand apart (a dungeon, a cave), and beneath them where they stand wall to wall */
export function wayBetween(a: Room, b: Room, all: readonly Room[], packed = false): Pick<Way, 'door' | 'hall' | 'under'> {
  const q = wayOf(a, b, all, packed), H = q.hall; if (!H) return q; const n = H.length - 1;
  // a round room's wall stands back from its square: the hall goes on until it meets it
  const meet = (r: Room, p: Pt, o: Pt): Pt => { if (!r.round) return p; const [cx, cy] = mid(r), up = p[0] === o[0], k = Math.min(0.98, up ? Math.abs(p[0] - cx) / (r.w / 2) : Math.abs(p[1] - cy) / (r.h / 2)), d = Math.sqrt(1 - k * k); return up ? [p[0], cy + Math.sign(p[1] - cy) * (r.h / 2) * d] : [cx + Math.sign(p[0] - cx) * (r.w / 2) * d, p[1]]; };
  return { hall: [meet(a, H[0], H[1]), ...H.slice(1, n), meet(b, H[n], H[n - 1])] };
}
function wayOf(a: Room, b: Room, all: readonly Room[], packed: boolean): Pick<Way, 'door' | 'hall' | 'under'> {
  for (const [r, q] of [[a, b], [b, a]] as const) if (within(r, q)) return { door: { x: r.x + r.w / 2, y: r.y + r.h, upright: false } };
  const ys = over(a.y, a.y + a.h, b.y, b.y + b.h), xs = over(a.x, a.x + a.w, b.x, b.x + b.w), tall = ys[1] - ys[0], wide = xs[1] - xs[0], L: Pt[][] = [];
  const right = b.x >= a.x + a.w - NEAR, left = a.x >= b.x + b.w - NEAR, below = b.y >= a.y + a.h - NEAR, above = a.y >= b.y + b.h - NEAR;
  if ((right || left) && tall >= LEAST) {
    const ax = right ? a.x + a.w : a.x, bx = right ? b.x : b.x + b.w, y = (ys[0] + ys[1]) / 2;
    if (Math.abs(bx - ax) < NEAR) return { door: { x: (ax + bx) / 2, y, upright: true } }; L.push([[ax, y], [bx, y]]);
  } else if ((below || above) && wide >= LEAST) {
    const ay = below ? a.y + a.h : a.y, by = below ? b.y : b.y + b.h, x = (xs[0] + xs[1]) / 2;
    if (Math.abs(by - ay) < NEAR) return { door: { x, y: (ay + by) / 2, upright: false } }; L.push([[x, ay], [x, by]]);
  }
  // one stands over the other's corner, as a tower does: an opening between them, facing both
  else if (tall > 0 && wide > 0) { const r = b.round || !a.round ? b : a, q = r === b ? a : b, [cx, cy] = mid(r), [qx, qy] = mid(q), nx = Math.min(q.x + q.w - 1.4, Math.max(q.x + 1.4, cx)), ny = Math.min(q.y + q.h - 1.4, Math.max(q.y + 1.4, cy)), k = Math.atan2(ny + Math.sign(qy - cy) * 2 - cy, nx + Math.sign(qx - cx) * 2 - cx); return { door: { x: cx + (Math.cos(k) * r.w) / 2, y: cy + (Math.sin(k) * r.h) / 2, upright: true, turn: k } }; }
  else { const [ax, ay] = mid(a), [bx, by] = mid(b), ex = bx > ax ? a.x + a.w : a.x, ey = by > ay ? b.y : b.y + b.h, fx = bx > ax ? b.x : b.x + b.w, fy = by > ay ? a.y + a.h : a.y; L.push([[ex, ay], [bx, ay], [bx, ey]], [[ax, fy], [ax, by], [fx, by]]); }
  const others = all.filter((r) => r !== a && r !== b), hits = (P: Pt[]): number => others.filter((r) => P.slice(1).some((q, i) => { const p = P[i]; return Math.max(p[0], q[0]) > r.x - 1 && Math.min(p[0], q[0]) < r.x + r.w + 1 && Math.max(p[1], q[1]) > r.y - 1 && Math.min(p[1], q[1]) < r.y + r.h + 1; })).length, [best] = [...L].sort((p, q) => hits(p) - hits(q));
  if (!hits(best)) return { hall: best };
  const round = packed ? null : goRound(a, b, others); if (round) return { hall: round };
  const inward = (p: Pt, q: Pt): Pt => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - ((q[0] - p[0]) / d) * 1.3, p[1] - ((q[1] - p[1]) / d) * 1.3]; }, n = best.length - 1; return { under: [inward(best[0], best[1]), ...best.slice(1, n), inward(best[n], best[n - 1])] };
}

/** her Board as a plan */
export function planOf(boxes: readonly Box[], of: InsideKind): Plan {
  const rooms: Room[] = boxes.filter((b) => b.kind === 'text' && !b.sourceEntryId).map((b) => ({ id: b.id, x: snap(b.x * ACROSS), y: snap(b.y * ACROSS), w: Math.max(3, snap(b.w * ACROSS)), h: Math.max(3, snap(b.h * ACROSS)), name: noteParts(b.text, true, b.head).name, round: b.cardShape === 'circle', seed: seedOf(b.id) }));
  const by = new Map(rooms.map((r) => [r.id, r])), ways: Way[] = [];
  for (const b of boxes) if (b.kind === 'connection' && b.connA && b.connB) { const p = by.get(b.connA), q = by.get(b.connB); if (p && q) ways.push({ id: b.id, a: p.id, b: q.id, word: (b.word ?? '').trim().toLowerCase(), ...wayBetween(p, q, rooms, of !== 'dungeon' && of !== 'cave') }); }
  return { of, rooms, ways };
}

/** how far the rooms and the halls reach */
export function reachOf(p: Plan): { x0: number; y0: number; x1: number; y1: number } {
  const xs = p.rooms.flatMap((r) => [r.x, r.x + r.w]).concat(p.ways.flatMap((w) => w.hall?.map((q) => q[0]) ?? [])), ys = p.rooms.flatMap((r) => [r.y, r.y + r.h]).concat(p.ways.flatMap((w) => w.hall?.map((q) => q[1]) ?? []));
  return xs.length ? { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } : { x0: 0, y0: 0, x1: ACROSS, y1: DOWN };
}

/** the hull round a ship's or a starship's rooms: the line of its upper side, from stern to bow; its lower side is the same the other way up. The bow is to the right */
export function hullOf(p: Plan, pad: number): { mid: number; line: Pt[] } | null {
  if (!p.rooms.length) return null;
  const e = reachOf(p), m = (e.y0 + e.y1) / 2, ship = p.of === 'ship', need: Pt[] = [];
  for (const r of p.rooms) { const y = Math.max(m - r.y, r.y + r.h - m) + pad; need.push([r.x - pad * 0.5, y], [r.x + r.w + pad * 0.5, y]); }
  const far = Math.max(...need.map((q) => q[1])), x0 = e.x0 - pad * 1.3, x1 = e.x1 + (ship ? 9 : 8) + far * 0.25;
  need.push([x0, Math.max(...need.filter((q) => q[0] < e.x0 + 4).map((q) => q[1])) * (ship ? 0.72 : 0.6)], [x1, 0]); need.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  // the outer line of all that must be inside it: no dent in it anywhere
  let line: Pt[] = []; for (const q of need) { while (line.length > 1) { const [a, b] = [line[line.length - 2], line[line.length - 1]]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= 0) line.pop(); else break; } line.push(q); }
  // a ship's side is one curve; a starship keeps its plates
  for (let k = 0; ship && k < 4; k += 1) { const N: Pt[] = [line[0]]; for (let i = 0; i < line.length - 1; i += 1) { const [a, b] = [line[i], line[i + 1]]; N.push([a[0] * 0.75 + b[0] * 0.25, (a[1] * 0.75 + b[1] * 0.25) * (i ? 1.004 : 1)], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } N.push(line[line.length - 1]); line = N; }
  return { mid: m, line };
}
