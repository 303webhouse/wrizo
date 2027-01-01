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
export interface Way { id: string; a: string; b: string; word: string; /** a door in a shared wall: where, and whether that wall runs up and down */ door?: { x: number; y: number; upright: boolean; /** at a corner: which way it faces */ turn?: number }; /** a hall, from wall to wall */ hall?: Pt[] }
export interface Plan { of: InsideKind; rooms: Room[]; ways: Way[] }

const snap = (v: number): number => Math.round(v * 2) / 2;
export const seedOf = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
export const dice = (seed: number): (() => number) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const mid = (r: Room): Pt => [r.x + r.w / 2, r.y + r.h / 2];

const over = (a0: number, a1: number, b0: number, b1: number): [number, number] => [Math.max(a0, b0), Math.min(a1, b1)];
const LEAST = 1.8, NEAR = 0.8;

/** the way from one room to another: a door where they share a wall, else the shortest hall that runs along the grid, round no other room where it can help it */
export function wayBetween(a: Room, b: Room, all: readonly Room[]): Pick<Way, 'door' | 'hall'> {
  const ys = over(a.y, a.y + a.h, b.y, b.y + b.h), xs = over(a.x, a.x + a.w, b.x, b.x + b.w), tall = ys[1] - ys[0], wide = xs[1] - xs[0];
  const right = b.x >= a.x + a.w - NEAR, left = a.x >= b.x + b.w - NEAR, below = b.y >= a.y + a.h - NEAR, above = a.y >= b.y + b.h - NEAR;
  if ((right || left) && tall >= LEAST) {
    const ax = right ? a.x + a.w : a.x, bx = right ? b.x : b.x + b.w, y = (ys[0] + ys[1]) / 2;
    return Math.abs(bx - ax) < NEAR ? { door: { x: (ax + bx) / 2, y, upright: true } } : { hall: [[ax, y], [bx, y]] };
  }
  if ((below || above) && wide >= LEAST) {
    const ay = below ? a.y + a.h : a.y, by = below ? b.y : b.y + b.h, x = (xs[0] + xs[1]) / 2;
    return Math.abs(by - ay) < NEAR ? { door: { x, y: (ay + by) / 2, upright: false } } : { hall: [[x, ay], [x, by]] };
  }
  // one stands over the other's corner, as a tower does: an opening between them, facing both
  if (tall > 0 && wide > 0) { const r = b.round || !a.round ? b : a, q = r === b ? a : b, [cx, cy] = mid(r), [qx, qy] = mid(q), nx = Math.min(q.x + q.w - 1.4, Math.max(q.x + 1.4, cx)), ny = Math.min(q.y + q.h - 1.4, Math.max(q.y + 1.4, cy)), k = Math.atan2(ny + Math.sign(qy - cy) * 2 - cy, nx + Math.sign(qx - cx) * 2 - cx); return { door: { x: cx + (Math.cos(k) * r.w) / 2, y: cy + (Math.sin(k) * r.h) / 2, upright: true, turn: k } }; }
  const [ax, ay] = mid(a), [bx, by] = mid(b), ex = bx > ax ? a.x + a.w : a.x, ey = by > ay ? b.y : b.y + b.h, fx = bx > ax ? b.x : b.x + b.w, fy = by > ay ? a.y + a.h : a.y;
  const one: Pt[] = [[ex, ay], [bx, ay], [bx, ey]], two: Pt[] = [[ax, fy], [ax, by], [fx, by]], others = all.filter((r) => r !== a && r !== b);
  const hits = (L: Pt[]): number => others.filter((r) => L.slice(1).some((q, i) => { const p = L[i]; return Math.max(p[0], q[0]) > r.x - 1 && Math.min(p[0], q[0]) < r.x + r.w + 1 && Math.max(p[1], q[1]) > r.y - 1 && Math.min(p[1], q[1]) < r.y + r.h + 1; })).length;
  return { hall: hits(one) <= hits(two) ? one : two };
}

/** her Board as a plan */
export function planOf(boxes: readonly Box[], of: InsideKind): Plan {
  const rooms: Room[] = boxes.filter((b) => b.kind === 'text' && !b.sourceEntryId).map((b) => ({ id: b.id, x: snap(b.x * ACROSS), y: snap(b.y * ACROSS), w: Math.max(3, snap(b.w * ACROSS)), h: Math.max(3, snap(b.h * ACROSS)), name: noteParts(b.text, true, b.head).name, round: b.cardShape === 'circle', seed: seedOf(b.id) }));
  const by = new Map(rooms.map((r) => [r.id, r])), ways: Way[] = [];
  for (const b of boxes) if (b.kind === 'connection' && b.connA && b.connB) { const p = by.get(b.connA), q = by.get(b.connB); if (p && q) ways.push({ id: b.id, a: p.id, b: q.id, word: (b.word ?? '').trim().toLowerCase(), ...wayBetween(p, q, rooms) }); }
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
