// A LOCKED NOTE (Nick, Jan 1, 2027: "Lock" (Note can't be moved or edited)). She locked it: nothing of hers moves it, sizes it, writes in it or throws it away until she unlocks it. It opens to be read, it can be duplicated, and it can stand on another Board.
// One mark on the note itself (`locked`), kept where the note is kept.
import type { Box } from '../types';

export const isLocked = (b: Box | null | undefined): boolean => b?.locked === true;
/** Those of these that she can move and change. */
export const looseOf = (boxes: readonly Box[], ids: readonly string[]): string[] => ids.filter((id) => !isLocked(boxes.find((b) => b.id === id)));
export const withLock = (boxes: readonly Box[], ids: readonly string[], on: boolean, now: string): Box[] => boxes.map((b) => { if (!ids.includes(b.id)) return b; const { locked: _l, ...rest } = b; void _l; return on ? { ...rest, locked: true, updatedAt: now } : { ...rest, updatedAt: now }; });
