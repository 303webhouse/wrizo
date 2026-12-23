import type { JournalEntry } from '../types';
import { listOf } from '../reorg/railData';
import { liveBoxes } from './boxTombstones';
import { boardName } from './entryText';
import { getJournalEntries } from './persistence';
import { worldBoards, type WorldBoard, type WorldBoards } from './worldRoom';

// THE WORLD ROOM'S BOARDS (PRESETS-B; Fable, Dec 23): the Project's live Boards, as the Project's own list has them (reorg/railData.ts listOf: nothing from the Trash, no Board the app makes for itself), in the
// order they were made (the Project room's rule, reorg/room/roomData.ts). Reading only.

export function worldBoardsOf(projectId: string, untitled: string): WorldBoard[] {
  const list = listOf(projectId);
  // Boards a type brings are often made in the same instant: the tie is broken by their place in the store, never by their random ids
  const place = new Map(getJournalEntries().map((e, i) => [e.id, i]));
  const made = (a: JournalEntry, b: JournalEntry): number => {
    if (a.orderIndex !== undefined && b.orderIndex !== undefined && a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
    return a.createdAt.localeCompare(b.createdAt) || (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0);
  };
  return [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)].sort(made).map((e) => ({ id: e.id, name: boardName(e.text, untitled), boxes: liveBoxes(e.boxes) }));
}

/** Her Project's Boards and which stands where. `words` are the app's own, in her language: the word for a Timeline and for a Board with no name. */
export function worldOf(projectId: string, words: { timeline: string; untitled: string; event?: string }): { boards: WorldBoard[]; room: WorldBoards } {
  const boards = worldBoardsOf(projectId, words.untitled);
  return { boards, room: worldBoards(boards, words.timeline, words.event) };
}
