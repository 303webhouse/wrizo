// HER MOBILE BOARD (Nick, M4; Fable's ruling (b), Nov 24): where unfiled phone notes went until Nov 30. Fable, Nov 30, 5:07 pm: an unfiled note is now a new Journal Page (addNote.ts), and "her old Mobile Board stays where it is".
// So nothing here makes or fills a Board any more; this only FINDS it, for the Desk's row: the Board named exactly "Mobile" (spaces trimmed, same case) in Unfiled, the earliest-made if several. There is no marker and no field on it.
import { fullBoardName } from '../store/entryText';
import { unfiledMembers } from '../reorg/railData';

/** The Board's name as it is saved: one word for every theme. */
export const MOBILE_BOARD_NAME = 'Mobile';

export function findMobileBoard(): string | null {
  const mine = unfiledMembers()
    .filter((e) => e.pageType === 'board' && fullBoardName(e.text, '').trim() === MOBILE_BOARD_NAME)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  return mine[0]?.id ?? null;
}
