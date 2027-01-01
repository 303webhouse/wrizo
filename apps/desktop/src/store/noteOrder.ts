// WHICH NOTE LIES ON WHICH (Nick, Jan 1, 2027: instead of just "Bring to Front," we should have "Arrange" with options to move Notes forward, behind, first, and last). Forward passes the nearest one above that it touches (where it touches none, the next one up); Backward the same way down. Pure: her Board in, the new
// heights out; only what has to change is changed.
import type { Box } from '../types';

export type Lay = 'front' | 'forward' | 'backward' | 'back';
const thing = (b: Box): boolean => b.kind !== 'connection' && b.kind !== 'board-meta' && !b.deletedAt && !b.purgedAt;
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The new height of each thing that has to have one; empty where they lie so already. */
export function laid(boxes: readonly Box[], ids: readonly string[], way: Lay): Map<string, number> {
  const order = boxes.filter(thing).sort((a, b) => a.z - b.z), them = order.filter((b) => ids.includes(b.id)), rest = order.filter((b) => !ids.includes(b.id)), out = new Map<string, number>();
  if (!them.length || !rest.length) return out;
  const top = order.indexOf(them[them.length - 1]), foot = order.indexOf(them[0]), above = order.slice(top + 1), below = order.slice(0, foot).reverse(), touched = (L: Box[]): Box | undefined => L.find((b) => them.some((m) => meets(m, b))) ?? L[0];
  const past = way === 'forward' ? touched(above) : way === 'backward' ? touched(below) : undefined;
  if ((way === 'forward' || way === 'backward') && !past) return out;
  const at = way === 'front' ? rest.length : way === 'back' ? 0 : way === 'forward' ? rest.indexOf(past!) + 1 : rest.indexOf(past!), next = [...rest.slice(0, at), ...them, ...rest.slice(at)];
  if (next.every((b, i) => b === order[i])) return out;
  // as few new heights as will do: all the way up or down it is one number beyond the last; in between, each one above is lifted only as far as it must be
  let z = ids.includes(next[0].id) ? rest[0].z - them.length - 1 : next[0].z - 1;
  for (const b of next) { z = ids.includes(b.id) ? z + 1 : Math.max(b.z, z + 1); if (z !== b.z) out.set(b.id, z); }
  return out;
}
/** Whether it lies at the very front or the very back already. */
export function lies(boxes: readonly Box[], ids: readonly string[]): { front: boolean; back: boolean } { return { front: laid(boxes, ids, 'front').size === 0, back: laid(boxes, ids, 'back').size === 0 }; }
