// HER MOBILE BOARD (Nick, M4; Fable's ruling (b), Nov 24): where unfiled phone notes went until Nov 30. Fable, Nov 30, 5:07 pm: an unfiled note is now a new Journal Page (addNote.ts), and "her old Mobile Board stays where it is".
// A PHOTO is the one thing that still goes there (Fable, Dec 3, 3:25 pm: a photo goes to a Board; with none picked, her Mobile Board), because a photo is always a Card. With no such Board one is made, as the unfiled notes made it
// before Nov 30: the same row a loose Board born at the desk is. There is no marker and no field on it.
import { generateId, saveJournalEntry } from '../store/persistence';
import { fullBoardName } from '../store/entryText';
import type { JournalEntry } from '../types';
import { unfiledMembers } from '../reorg/railData';

/** The Board's name as it is saved: one word for every theme. */
export const MOBILE_BOARD_NAME = 'Mobile';

export function findMobileBoard(): string | null {
  const mine = unfiledMembers()
    .filter((e) => e.pageType === 'board' && fullBoardName(e.text, '').trim() === MOBILE_BOARD_NAME)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  return mine[0]?.id ?? null;
}

/** Her Mobile Board for a photo with nowhere picked: the one she has, else a new one. */
export function homeForPhoto(): string {
  const have = findMobileBoard();
  if (have) return have;
  const now = new Date().toISOString();
  const board: JournalEntry = { id: generateId(), text: MOBILE_BOARD_NAME, projectId: null, pageType: 'board', boxes: [], source: 'page', origin: 'loose', createdAt: now, updatedAt: now };
  saveJournalEntry(board);
  return board.id;
}
