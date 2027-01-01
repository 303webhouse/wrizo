// EXPAND INTO A PAGE (Nick, Dec 31: "Expand" (which turns the card into a Page)). Her name for the note is the Page's name, her words are its words, her tags its tags; it opens in Draft, where a Page with words in it is at home.
//   A PLAIN NOTE BECOMES THE PAGE   on its Board the Page's own card stands where the note stood, and every tie of the note is the Page's
//   MORE THAN ITS WORDS             a step of a preset, a person, a place, an event, and a note with a drawing or a picture stay as they are, and are tied to the Page
//   NO WORDS YET                    nothing is made until her first word, as ever (store/writePlace.ts)
import type { Box } from '../types';
import { noteParts } from './noteParts';
import { purgeMarker } from './boxTombstones';
import { generateId, getJournalEntry, patchJournalEntry, pinSilhouetteFor, saveJournalEntry } from './persistence';
import { birth, mintUnbornId, readDescriptor, unbornHref } from './unbornPage';
import type { WriteBoard } from './writePlace';

/** Whether there is more to this note than its words: it stays, tied to its Page. */
export const noteStays = (box: Box): boolean => !!(box.deckStep || box.cardKind || box.strokes?.length || box.file || box.parentId);

/** The Page made from a note, or null where it has no words yet. */
export function pageFromNote(board: WriteBoard, box: Box, named: boolean, stays: boolean): string | null {
  const p = noteParts(box.text, named, box.head);
  if (!p.body.trim()) return null;
  const href = unbornHref({ origin: board.setId ? 'loose' : board.origin === 'journal' ? 'journal' : 'loose', binderId: board.setId ?? null, openText: true, ...(p.name ? { partName: p.name } : {}), ...(stays ? { graft: { boardId: board.boardId, boxId: box.id } } : {}) });
  const born = birth(mintUnbornId(), readDescriptor(href.split('?')[1] ?? ''), { text: p.body });
  if (p.tags.length) patchJournalEntry(born.id, p.body, { tags: [...new Set([...(born.tags ?? []), ...p.tags])] });
  return born.id;
}

/** The Board with the Page's card where the note stood, and the note's ties on it. */
export function withPageInPlace(boxes: readonly Box[], boxId: string, pageId: string): Box[] {
  const note = boxes.find((b) => b.id === boxId);
  if (!note) return [...boxes];
  const size = pinSilhouetteFor(getJournalEntry(pageId)), now = new Date().toISOString();
  const pin: Box = { id: generateId(), kind: 'page-pin', x: note.x, y: note.y, w: size.w, h: size.h, z: note.z, entryId: pageId, onCanvas: true, updatedAt: now, ...(note.laneId ? { laneId: note.laneId } : {}), ...(note.seq !== undefined ? { seq: note.seq } : {}) };
  return boxes.flatMap((b) => (b.id === boxId ? [pin] : b.kind === 'connection' && (b.connA === boxId || b.connB === boxId) ? [{ ...b, connA: b.connA === boxId ? pin.id : b.connA, connB: b.connB === boxId ? pin.id : b.connB, updatedAt: now }] : [b]));
}

/** The note is the Page now: a marker stands where it was kept, so no older copy from another computer puts it back beside its Page, and it is not in Trash as if she had thrown it away. */
export function noteIsPage(boardId: string, note: Box): void {
  const board = getJournalEntry(boardId);
  if (board) saveJournalEntry({ ...board, boxes: [...(board.boxes ?? []).filter((b) => b.id !== note.id), purgeMarker(note, new Date().toISOString())] });
}
