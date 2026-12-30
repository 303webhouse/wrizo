// WHICH BOARDS THE EXPORT WINDOW ANSWERS FOR (EXPORT; extended by INK, Dec 27): one that holds Sheets (L128), and one that keeps a Face, whose people go out together as a picture (The Cast, Together).
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { holdsSheets } from './inkSheet';
import { faceOf } from './keptPerson';
import { nameKey } from './cardNames';

export const holdsCast = (board: { boxes?: Box[] | null } | null | undefined): boolean => {
  const live = liveBoxes(board?.boxes ?? []);
  if (!live.some((b) => !!faceOf(b.fields?.portrait))) return false;
  const persons = new Set(['person', ...kindsOn(live).filter((k) => nameKey(k.name) === 'person').map((k) => k.id)]);
  return live.some((b) => !!b.cardKind && persons.has(b.cardKind) && !!faceOf(b.fields?.portrait));
};
export const goesOut = (board: { boxes?: Box[] | null } | null | undefined): boolean => holdsSheets(board ?? undefined) || holdsCast(board);
