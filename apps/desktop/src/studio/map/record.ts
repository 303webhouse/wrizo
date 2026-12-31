// THE MAP BOARD'S LAND AND ITS ACTS (TUTOR-B; Fable, Dec 23, 9:31 am). Pure: a Board's boxes in, its boxes out. Keep, raise, lower and flood: each one act with its own Undo, which puts back the land that was there and
// leaves every Card as it is by then. Rolling, and rolling again, keep nothing until she does. Nothing of it is on a screen yet: the room that uses it loads it when it asks.
import type { Box, BoardLand } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { landRecord, landSum, fineLand } from '../../store/boardLand';
import { hold, read, raise, lower, flood, type Land } from '../land/land';

export interface Kept { land: Land; look?: string; view?: '3d'; cover?: string; /** the new map's finer land, carried only while it is this land's (studio/atlas/held.ts) */ fine?: string }
/** `boxes`: the Board after the act. `undo`: the Board, as it is by then, with the land it had before */
export interface Act { boxes: Box[]; undo: (boxes: Box[], now: string) => Box[] }

const recordOn = (boxes: readonly Box[]): BoardLand | null => landRecord(liveBoxes(boxes).find((b) => b.kind === 'board-meta')?.land);

/** the land the Board keeps; null when it has none, or has been given back */
export function landOn(boxes: readonly Box[]): Kept | null {
  const r = recordOn(boxes), land = r?.held ? read(r.held) : null;
  return r && land ? { land, ...(r.look ? { look: r.look } : {}), ...(r.view ? { view: r.view } : {}), ...(r.cover !== undefined ? { cover: r.cover } : {}), ...(fineLand(r) !== null ? { fine: r.fine!.d } : {}) } : null;
}

/** a time later than the land being replaced, so her latest act is the one that wins, whatever this device's clock says */
const after = (now: string, than?: string): string => (than && now <= than ? new Date(Date.parse(than) + 1).toISOString() : now);

/** the Board with this record on its settings, stamped; the settings box is made if there is none */
function put(boxes: Box[], record: Omit<BoardLand, 'at'>, now: string, newId: () => string): Box[] {
  const at = after(now, recordOn(boxes)?.at), land: BoardLand = { ...record, at };
  const settings = liveBoxes(boxes).find((b) => b.kind === 'board-meta');
  if (!settings) return boxes.concat({ id: newId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: at, land });
  return boxes.map((b) => (b.id === settings.id ? { ...b, updatedAt: at, land } : b));
}

function recordOf(kept: Kept, was: BoardLand | null): Omit<BoardLand, 'at'> {
  const held = hold(kept.land), of = landSum(held, kept.cover);
  // the finer land goes with the land it was made with, and with no other
  return { held, ...(kept.look ? { look: kept.look } : {}), ...(kept.view ? { view: kept.view } : {}), ...(kept.cover !== undefined ? { cover: kept.cover } : {}), ...(kept.fine !== undefined && was?.fine?.of === of ? { fine: { d: kept.fine, of } } : {}) };
}
const sameRecord = (a: Omit<BoardLand, 'at'>, b: BoardLand | null): boolean => !!b && a.held === b.held && a.look === b.look && a.view === b.view && a.cover === b.cover && a.fine?.d === b.fine?.d;

function act(boxes: Box[], next: Omit<BoardLand, 'at'>, now: string, newId: () => string): Act | null {
  const was = recordOn(boxes);
  if (sameRecord(next, was)) return null;
  const back: Omit<BoardLand, 'at'> = was ? { held: was.held, ...(was.look ? { look: was.look } : {}), ...(was.view ? { view: was.view } : {}), ...(was.cover !== undefined ? { cover: was.cover } : {}), ...(was.fine ? { fine: was.fine } : {}) } : { held: '' };
  return { boxes: put(boxes, next, now, newId), undo: (later, then) => put(later, back, then, newId) };
}

/** she keeps this land, seen this way; null when the Board already has exactly that */
export const keepLand = (boxes: Box[], kept: Kept, now: string, newId: () => string): Act | null => act(boxes, recordOf(kept, recordOn(boxes)), now, newId);

type Change = (land: Land, x: number, y: number, r: number) => Land;
const reshape = (change: Change) => (boxes: Box[], x: number, y: number, r: number, now: string): Act | null => {
  const kept = landOn(boxes);
  // no land, no act; and the settings box is there, so no id is ever made here. A star chart or a town has no heights to move (MAPS)
  return kept && !kept.land.scene ? act(boxes, recordOf({ ...kept, land: change(kept.land, x, y, r) }, recordOn(boxes)), now, () => '') : null;
};
export const raiseLand = reshape(raise), lowerLand = reshape(lower), floodLand = reshape(flood);
