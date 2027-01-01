// A NOTE GOES BETWEEN NOTES AND A BOARD, BOTH WAYS (Nick, Dec 31: "Couldn't Cards and Notes be merged for simplicity"). They were always the same thing on the disk; what was missing was the way back, and a note put on a Board was gone from Notes.
//   PUT ON A BOARD   it stands there, and Notes goes on listing it, with the Board's name as its door (`inNotes`; tagActs.ts moveCards)
//   TAKEN OFF        it stands in Notes again, as it is: words, drawing, picture, color
// Nothing new is saved but that one mark, which is hers to put out on the note itself.
import type { Box } from '../types';
import { cache, clone, flushNow, generateId } from './persistence/core';
import { getSystemKind } from './persistence/systemBoards';
import { saveBoardBoxes } from './persistence/boards';
import { BOARD_STACK_GAP, BOARD_TEXT_W } from './persistence/boards';
import { liveBoxes } from './boxTombstones';
import { lowestEdge } from './cardShape';
import { getNotes, getOrCreateNotesBoard, type Note, type NoteAt } from './notes';

const madeOf = (n: Note): string => n.box.madeAt ?? n.box.updatedAt ?? '';
/** What Notes lists: every note on no Board, and each one on a Board that she keeps in Notes too. Newest first. */
export function notesShown(): Note[] {
  const out = getNotes();
  for (const e of cache.journalEntries) if (!e.deletedAt && !e.purgedAt && e.pageType === 'board' && !getSystemKind(e)) for (const b of liveBoxes(e.boxes)) if (b.kind === 'text' && b.inNotes) out.push({ boardId: e.id, box: clone(b) });
  return out.sort((a, b) => madeOf(b).localeCompare(madeOf(a)) || b.box.z - a.box.z);
}

/** The same note, standing in Notes. What ties it to a Board alone (its place, its row, its step, its kind) stays behind. Null where there is nothing on it. */
export function putInNotes(box: Box): NoteAt | null {
  if (!box.text?.trim() && !box.strokes?.length && !box.file) return null;
  const board = getOrCreateNotesBoard(), all = board.boxes ?? [], live = liveBoxes(all).filter((b) => b.kind !== 'board-meta' && b.kind !== 'connection'), now = new Date().toISOString();
  const { id: _id, x: _x, y: _y, laneId: _lane, parentId: _parent, seq: _seq, deckStep: _step, prompt: _prompt, cardKind: _kind, fields: _fields, inNotes: _in, groupId: _group, ...kept } = clone(box) as Box & { groupId?: string };
  void _id; void _x; void _y; void _lane; void _parent; void _seq; void _step; void _prompt; void _kind; void _fields; void _in; void _group;
  const made: Box = { ...kept, id: generateId(), x: 0.05, y: live.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + BOARD_STACK_GAP, w: BOARD_TEXT_W, z: all.reduce((m, b) => Math.max(m, b.z), 0) + 1, updatedAt: now, madeAt: box.madeAt ?? now };
  saveBoardBoxes(board.id, [...liveBoxes(all), made]); flushNow();
  return { boardId: board.id, boxId: made.id };
}
