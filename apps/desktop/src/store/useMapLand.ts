import { useEffect, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { liveBoxes } from './boxTombstones';
import { landRecord } from './boardLand';
import { sceneKind } from './sceneKind';
import { generateId } from './persistence';
import { useTheme, type ThemeId } from './theme';
import type { Box } from '../types';

/** A MAP STARTS AS ITS THEME DRAWS IT (Nick, Dec 23, 5:24 pm, L3): Arbor's, Flux's and Nomad's own map is the one whose land stands up; Machina's is the plan. So a first land, while she tries it on and as she keeps it, is
 *  seen that way; from then on 2D or 3D is hers and kept with the map (Fable, Dec 24) */
const STARTS: Partial<Record<ThemeId, '3d'>> = { plateau: '3d', flux: '3d', nomad: '3d' };

// THE OPEN MAP BOARD'S LAND (TUTOR-B; Fable, Dec 23, 5:51 pm): what it keeps, and Keep, one act with one Undo through the Board's own. No button asks for Keep yet: the Wrizors are drawing where it stands, so until
// then it is reached by the door below. The arithmetic and the drawing are loaded only when they are needed.
export function useMapLand({ boxes, boxesRef, setBoxes, kept }: {
  boxes: Box[];
  boxesRef: MutableRefObject<Box[]>;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  /** the Board takes the act's Undo as its own one Undo */
  kept: (undo: (boxes: Box[], now: string) => Box[]) => void;
}) {
  const record = landRecord(liveBoxes(boxes).find((b) => b.kind === 'board-meta')?.land);
  const starts = STARTS[useTheme()];
  /** Keep this land (`held`: New Land's own text), with her woods and marshes where a brush keeps them; a land kept without them grows its own. False when the Board already has exactly it. */
  const keep = async (held: string, cover?: string): Promise<boolean> => {
    const [{ keepLand, landOn }, { read }] = await Promise.all([import('../studio/map/record'), import('../studio/land/land')]);
    const land = read(held), was = landOn(boxesRef.current);
    // a new land keeps her map's look and its 2D or 3D
    const act = land && keepLand(boxesRef.current, { land, look: was?.look, view: was ? was.view : starts, cover }, new Date().toISOString(), generateId);
    if (!act) return false;
    const { boxes: next, undo } = act;
    kept(undo);
    setBoxes(next);
    return true;
  };
  /** 2D or 3D, and her look, kept with the map (MAPS): the same land, seen her way. It takes no place in the Board's Undo: a press on the other puts it back. */
  const see = async (choice: { view?: '3d' | null; look?: string | null }): Promise<void> => {
    const { seeLand } = await import('../studio/map/looks/seeing');
    const next = seeLand(boxesRef.current, choice, new Date().toISOString(), generateId);
    if (next) setBoxes(next);
  };
  useEffect(() => {
    const door = window as unknown as { wrizoKeepLand?: unknown };
    door.wrizoKeepLand = async (shape: string, seed: number) => {
      const { roll, hold } = await import('../studio/land/land');
      return keep(hold(roll(shape as Parameters<typeof roll>[0], seed)));
    };
    return () => { delete door.wrizoKeepLand; };
  });
  const [tried, tryLook] = useState<string | null>(null);   // a look she points at in the strip: shown, never saved (MAPS)
  // a star chart or a town is flat in every look (MAPS): its record keeps the 2D or 3D she had, for the land she keeps after it
  return { held: record?.held ?? '', view: record?.held ? (sceneKind(record.held) ? undefined : record.view) : starts, look: record?.look, cover: record?.cover, keep, see, tried, tryLook };   // cover: her woods and marshes, once the record keeps them
}
