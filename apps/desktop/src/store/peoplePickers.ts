import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { nameKey } from './cardNames';

// THE TWO PICKERS OF PEOPLE AND HOUSES, WHAT THEY LIST (PRESETS-B; B2; Fable, Dec 22: "A picture field lists the pictures on this Board; a place can be chosen from another Board of the Project"). Pure.
// Known by the preset's fixed field ids (store/peopleKinds.ts). Both save today's link { e, b }, so nothing new is saved; an older copy lists nothing in these two and keeps what was picked.

export const isPictureField = (id: string): boolean => id === 'portrait' || id === 'crest' || id === 'picture' || id === 'sign';
export const isPlaceField = (id: string): boolean => id === 'seat';

/** A Board's pictures: its live Cards with a picture (a Photo Card), never the Card that asks. Drawn Sheets wait. */
export const picturesOn = (boxes: readonly Box[], except: string): Box[] => liveBoxes(boxes as Box[]).filter((b) => b.kind === 'text' && !!b.file && b.id !== except);

/** A Board's places: live Cards of a kind named Place; Studio's found places are one such kind. */
export function placesOn(boxes: readonly Box[], except: string): Box[] {
  const kinds = new Set(['studio-place', ...kindsOn(boxes as Box[]).filter((k) => nameKey(k.name) === 'place').map((k) => k.id)]);
  return liveBoxes(boxes as Box[]).filter((b) => b.kind === 'text' && b.id !== except && !!b.cardKind && kinds.has(b.cardKind));
}

export interface OtherBoard { id: string; title: string; boxes?: Box[] | null }

/** The Project's other Boards that hold a place, each with its places, in the order given. */
export const otherPlaces = (boards: readonly OtherBoard[]): { id: string; title: string; places: Box[] }[] =>
  boards.map((b) => ({ id: b.id, title: b.title, places: placesOn(b.boxes ?? [], '') })).filter((b) => b.places.length > 0);
