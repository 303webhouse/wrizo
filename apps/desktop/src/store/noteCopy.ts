// A NEW NOTE LIKE THIS ONE (Nick, Jan 1, 2027: a "Duplicate Settings" option (which makes a new blank Note with the same settings/card type)). Its size, its color, its shape, its letters, what it shows and what it is (a person, a place) are this one's; its words, its name, its tags, its drawing,
// its picture and what she filled in are not. And where a new one goes: at its side where there is room, else under it, else a little down and along. Pure.
import type { Box } from '../types';

const GAP = 0.02;
const meets = (a: { x: number; y: number; w: number; h: number }, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** A free place for a note of this size: right of it, under it, left of it; where all three are taken, the nearest free one on the Board about it; where there is none near, a little down and along. */
export function besideIt(b: Box, boxes: readonly Box[], most: number): { x: number; y: number } {
  const there = boxes.filter((q) => q.kind !== 'connection' && q.kind !== 'board-meta' && !q.deletedAt && !q.purgedAt), free = (x: number, y: number): boolean => x >= 0 && x + b.w <= 1 && y + b.h <= most && !there.some((q) => meets({ x, y, w: b.w, h: b.h }, q));
  for (const [x, y] of [[b.x + b.w + GAP, b.y], [b.x, b.y + b.h + GAP], [b.x - b.w - GAP, b.y]] as const) if (free(x, y)) return { x, y };
  let near: { x: number; y: number } | null = null, least = 0.42;
  for (let y = Math.max(0, b.y - 0.4); y <= b.y + 0.5; y += GAP) for (let x = GAP; x + b.w <= 1 - GAP; x += GAP) { const d = Math.hypot(x - b.x, y - b.y); if (d < least && free(x, y) && free(x + GAP / 2, y + GAP / 2)) { least = d; near = { x, y }; } }
  if (near) return near;
  return { x: Math.min(b.x + GAP, Math.max(1 - b.w, 0)), y: Math.min(b.y + GAP, Math.max(most - b.h, 0)) };
}
/** The blank note. */
export function blankLike(b: Box, id: string, at: { x: number; y: number }, z: number, seq: number | undefined, now: string): Box {
  const { kind, w, h, color, cardShape, cardTurn, cardKind, fontFace, fontSize, bare, footOff, sizedByHand, laneId, head } = b, out: Box = { id, kind, x: at.x, y: at.y, w, h, z, text: '', updatedAt: now };
  return Object.assign(out, Object.fromEntries(Object.entries({ color, cardShape, cardTurn, cardKind, fontFace, fontSize, bare, footOff, sizedByHand, laneId, ...(seq !== undefined ? { seq } : {}), ...(head === 'hid' || head === 'off' ? { head } : {}) }).filter(([, v]) => v !== undefined)));
}
/** The same note again, a note of its own: not locked, not the one that stands on other Boards too, not listed in Notes. */
export function copyOf(b: Box, id: string, at: { x: number; y: number }, z: number, now: string): Box {
  const { groupId: _g, same: _s, locked: _l, inNotes: _i, ...rest } = structuredClone(b) as Box & { groupId?: string }; void _g; void _s; void _l; void _i;
  return { ...rest, x: at.x, y: at.y, id, z, updatedAt: now };   // (its place, and nothing else of what was handed over: a whole Note brought its id along, and Undo took the original; FIX, Jan 1)
}
