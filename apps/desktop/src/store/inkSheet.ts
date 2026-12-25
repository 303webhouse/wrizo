// VISUAL 2.1 - SHEETS (data B1, Nick, Nov 23: "an ink box with a fixed shape (page, frame, spread) that opens large ... one optional field for the shape. Her typed notes ... ride as a second box locked to the
// sheet with the existing group link. No new field."). Pure: no DOM, nothing saved here; every act answers with a new list of boxes.
import { isTombstoned, liveBoxes } from './boxTombstones';
import { lowestEdge } from './cardShape';
import type { Box, SheetShape } from '../types';

export const SHEET_SHAPES: readonly SheetShape[] = ['page', 'frame', 'spread'];

// Each shape's own drawing units. Points are saved by the sheet's width, but a line's width is in these units: so a sheet looks the same on every screen, large or as a card.
export const SHEET_PX: Record<SheetShape, { w: number; h: number }> = {
  page: { w: 600, h: 900 },      // a page, 2 by 3
  frame: { w: 800, h: 450 },     // a screen frame, 16 by 9
  spread: { w: 1200, h: 900 },   // two pages side by side
};
// a new card's width on the Board, in Board widths
const CARD_W: Record<SheetShape, number> = { page: 0.22, frame: 0.32, spread: 0.44 };
const NOTES_H = 0.09;
const NOTES_GAP = 0.01;

/** The shape of a sheet, or null: only an ink card with a shape this build knows is one. */
export function sheetOf(box: Pick<Box, 'kind' | 'sheet'>): SheetShape | null {
  return box.kind === 'ink' && SHEET_SHAPES.includes(box.sheet as SheetShape) ? (box.sheet as SheetShape) : null;
}

/** True where a Board holds a Sheet: the only Boards that go out as This Board (reorg/ExportBoard.tsx). Here, so the file's layout loads only with the window. */
export const holdsSheets = (board: { boxes?: Box[] } | null | undefined): boolean => liveBoxes(board?.boxes ?? []).some((b) => !!sheetOf(b));

export function newSheet(shape: SheetShape, id: string, y: number, z: number): Box {
  const w = CARD_W[shape];
  return { id, kind: 'ink', sheet: shape, x: 0.05, y, w, h: (w * SHEET_PX[shape].h) / SHEET_PX[shape].w, z, strokes: [] };
}

/** The notes card locked to this sheet: the live text card that shares its group. */
export function notesOf(boxes: Box[], sheetId: string): Box | undefined {
  const sheet = boxes.find((b) => b.id === sheetId);
  return sheet?.groupId ? boxes.find((b) => b.kind === 'text' && b.groupId === sheet.groupId && !isTombstoned(b)) : undefined;
}

/** Her notes as typed. The first words make the card under the sheet and link the two; blank words make nothing. */
export function withNotes(boxes: Box[], sheetId: string, text: string, noteId: string, groupId: string): Box[] {
  const sheet = boxes.find((b) => b.id === sheetId);
  if (!sheet) return boxes;
  const note = notesOf(boxes, sheetId);
  if (note) return boxes.map((b) => (b.id === note.id ? { ...b, text } : b));
  if (!text.trim()) return boxes;
  const link = sheet.groupId ?? groupId;
  const made: Box = { id: noteId, kind: 'text', x: sheet.x, y: lowestEdge(sheet) + NOTES_GAP, w: sheet.w, h: NOTES_H, z: sheet.z, groupId: link, text };
  const linked = boxes.map((b) => (b.id === sheetId ? { ...b, groupId: link } : b));
  return [...linked, made];
}

/** On closing: a notes card made in this opening and left blank goes, with the link that only it needed. */
export function dropBlankNotes(boxes: Box[], sheetId: string, madeId: string | null): Box[] {
  const note = notesOf(boxes, sheetId);
  if (!note || note.id !== madeId || (note.text ?? '').trim()) return boxes;
  const rest = boxes.filter((b) => b.id !== note.id);
  if (rest.some((b) => b.id !== sheetId && b.groupId === note.groupId)) return rest;
  return rest.map((b) => {
    if (b.id !== sheetId) return b;
    const free = { ...b };
    delete free.groupId;
    return free;
  });
}
