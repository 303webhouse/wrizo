// ONE NOTE ON SEVERAL BOARDS (Nick, Jan 1, 2027: User's should also be able to "Add to Another Board," "Add to Page," and "Remove from Board" (which doesn't delete the Note but disconnects it from that Board and its display)).
//   ADD TO A BOARD     the same note stands there too. What is in it is one (persistence/boards.ts carrySame): change its words on one Board and they change on the other. Where it stands and how it looks is each Board's own. Duplicate is what makes a separate note
//   REMOVE FROM BOARD  it stands there no more. Where it stands on no other Board it goes to Notes, so nothing is lost; its Pages come with it
//   TRASH              the note itself is thrown away, from every Board it stands on, and comes back to them all
// One mark is kept on each of its boxes (`same`), and nothing else.
import type { Box } from '../types';
import { addPageLink, copyCardToBoard, flushNow, generateId, getJournalEntry, getSystemKind, saveBoardBoxes, saveJournalEntry, standsElsewhere } from './persistence';
import { getPageLinksOf, getPageLinksTo } from './persistence/links';
import { liveBoxes, purgeMarker } from './boxTombstones';
import { boardName } from './entryText';
import { putInNotes } from './noteMoves';
import { undoNote } from './notes';

/** The names of the other Boards it stands on, and where. */
export const otherBoards = (boardId: string, box: Box): { boardId: string; boxId: string; name: string }[] => (box.same ? standsElsewhere(boardId, box).filter(({ board }) => !getSystemKind(board)).map(({ board, box: b }) => ({ boardId: board.id, boxId: b.id, name: boardName(board.text, '') })) : []);

/** A note is not put where it stands already, nor on a Board the app fills by itself. */
export const canStandOn = (box: Box, boardId: string): boolean => { const b = getJournalEntry(boardId); return !!b && !b.deletedAt && b.pageType === 'board' && !getSystemKind(b) && !(box.same && liveBoxes(b.boxes).some((x) => x.same === box.same)); };

/** The same note on one more Board, below what stands there. `same`: the mark its box here carries by now. Gives its way back. */
export function putOnBoard(boardId: string, box: Box, same: string, target: string): { boxId: string; back: () => void } | null {
  if (box.kind !== 'text' || !canStandOn({ ...box, same }, target)) return null;
  const made = copyCardToBoard(boardId, box.id, target); if (!made) return null;
  saveBoardBoxes(target, liveBoxes(getJournalEntry(target)?.boxes).map((b) => { if (b.id !== made.id) return b; const { copiedFromBoardId: _c, ...rest } = b; void _c; return { ...rest, same, ...(box.head ? { head: box.head } : {}), ...(box.textMarks ? { textMarks: box.textMarks } : {}), ...(box.color ? { color: box.color } : {}), ...(box.bare ? { bare: true as const } : {}) }; }));
  flushNow();
  return { boxId: made.id, back: () => { leave(target, { ...made }); flushNow(); } };
}

/** It stands on this Board no more: a marker in its place, so that no older copy of the Board puts it back; it is not in the Trash, for she threw nothing away. */
function leave(boardId: string, box: Box): void {
  const board = getJournalEntry(boardId); if (!board) return;
  saveJournalEntry({ ...board, boxes: [...(board.boxes ?? []).filter((b) => b.id !== box.id && !(b.kind === 'connection' && (b.connA === box.id || b.connB === box.id))), purgeMarker(box, new Date().toISOString())] });
}

/** Take it off this Board. Null where it can't be: a note with nothing on it that stands nowhere else has nowhere to go. */
export function takeOffBoard(boardId: string, box: Box): { left: string | null; back: () => void } | null {
  const others = otherBoards(boardId, box), to = others.length ? null : putInNotes(box);
  if (!others.length && !to) return null;
  // the Pages it was put on come with it
  const at = to ?? { boardId: others[0].boardId, boxId: others[0].boxId };
  for (const l of getPageLinksOf(boardId)) if (l.aBoxId === box.id) addPageLink(at.boardId, { aBoxId: at.boxId, bEntryId: l.bEntryId, ...(l.bBoxId ? { bBoxId: l.bBoxId } : {}) });
  const here = liveBoxes(getJournalEntry(boardId)?.boxes);   // a Page that stands on this Board was tied to it by a line
  for (const c of here) if (c.kind === 'connection' && (c.connA === box.id || c.connB === box.id)) { const end = here.find((b) => b.id === (c.connA === box.id ? c.connB : c.connA)); if (end?.kind === 'page-pin' && end.entryId) addPageLink(at.boardId, { aBoxId: at.boxId, bEntryId: end.entryId }); }
  for (const l of getPageLinksTo(boardId, box.id)) addPageLink(at.boardId, { aBoxId: at.boxId, bEntryId: l.aEntryId, ...(l.aBoxId ? { bBoxId: l.aBoxId } : {}) });
  leave(boardId, box); flushNow();
  return { left: others[0]?.name ?? null, back: () => { if (to) undoNote(to, box.text ?? ''); } };
}

/** A new mark for a note that is about to stand on a second Board. */
export const newSame = (): string => generateId();
