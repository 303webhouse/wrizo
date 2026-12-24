// 2D OR 3D, AND HER LOOK, KEPT WITH THE MAP (MAPS; Fable, Dec 23, 7:47 pm: "2D or 3D and the look are saved with the map, as Nick said yes to. Nothing else is"). Both go on the land's own record (record.ts), with the
// same land; a map with no land has nothing to keep them on. `null` takes a choice away: no look follows the theme, no view is 2D. Pure; loaded at her first press.
import type { Box } from '../../../types';
import { keepLand, landOn } from '../record';

export interface Seeing { view?: '3d' | null; look?: string | null }

/** the Board's boxes with her choice on its land; null when nothing changes or there is no land */
export function seeLand(boxes: Box[], see: Seeing, now: string, newId: () => string): Box[] | null {
  const was = landOn(boxes);
  if (!was) return null;
  const look = see.look === undefined ? was.look : see.look ?? undefined, view = see.view === undefined ? was.view : see.view ?? undefined;
  const act = keepLand(boxes, { ...was, look, view }, now, newId);   // whatever else `landOn` reads of this land (her woods, once record.ts keeps them) goes back with it
  if (!act) return null;
  const { boxes: next } = act;
  return next;
}
