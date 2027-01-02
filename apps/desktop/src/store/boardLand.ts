import type { Box, BoardLand } from '../types';

// THE LAND A MAP BOARD KEEPS (TUTOR-B; Fable, Dec 23, 9:31 am): read, and joined across two devices. Pure; a land's arithmetic is not here (studio/land), so nothing of it is loaded to merge a Board. A Board's settings
// box is merged whole, by its newest time; the land goes by its OWN time, so a canvas resized on one device never costs a land rolled on another, and a land taken back stays taken back.
export function landRecord(v: unknown): BoardLand | null {
  const r = v as BoardLand | null;
  return r && typeof r === 'object' && typeof r.held === 'string' && typeof r.at === 'string' ? r : null;
}

/** her land's edges in the Board's measure: shares of its first plot's width, from that plot's top left. Land she added to the west or the north lies under nought, to the east past one, to the south past 0.625 */
export interface LandReach { x0: number; x1: number; y0: number; y1: number }
const DEEP = 0.625;
export function landReach(r: BoardLand | null): LandReach {
  const out = { x0: 0, x1: 1, y0: 0, y1: DEEP };
  for (const m of Array.isArray(r?.more) ? r!.more : []) { const [i, j] = Array.isArray(m?.at) ? m.at : [0, 0]; out.x0 = Math.min(out.x0, i); out.x1 = Math.max(out.x1, i + 1); out.y0 = Math.min(out.y0, -j * DEEP); out.y1 = Math.max(out.y1, (1 - j) * DEEP); }
  return out;
}
/** how wide her map is for its height: 1.6 for one plot */
export const landRatio = (r: BoardLand | null): number => { const e = landReach(r); return (e.x1 - e.x0) / (e.y1 - e.y0); };

/** whose land a finer one is: a short sum of the land and the woods every older copy reads. An older copy that changes either leaves a sum that no longer fits */
export function landSum(held: string, cover: string | undefined): string {
  const s = `${held}\n${cover ?? ''}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return `${s.length.toString(36)}.${h.toString(36)}`;
}
/** the finer land this record keeps, while it is still this land's; else null */
export const fineLand = (r: BoardLand): string | null => (r.fine && typeof r.fine.d === 'string' && r.fine.of === landSum(r.held, r.cover) ? r.fine.d : null);

/** the copy of a Board's settings with the latest land that it or any of `others` holds; the same box when it already has that one */
export function carryLand(winner: Box, ...others: readonly (Box | undefined)[]): Box {
  let best = landRecord(winner.land);
  for (const other of others) { const r = landRecord(other?.land); if (r && (!best || r.at > best.at)) best = r; }
  return best && best !== winner.land ? { ...winner, land: best } : winner;
}
