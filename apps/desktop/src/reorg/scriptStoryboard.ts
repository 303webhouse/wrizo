// A SCRIPT WITH ITS STORYBOARD (EXPORT; Fable's next wave three, part 6, 1; VISUAL's phase two). Which frames of the Storyboard beside this script belong to which scene: a frame's group holds the scene's heading
// Card and the line it was made from (store/sceneBoard.ts, Board This Scene), in the Board's own order. What lies on a frame is in its picture, as in the Board's own files (reorg/boardSheetsFiles.ts), and is
// not written under it. Read only: nothing is kept, and the Board is not touched.
import { lyingOn } from '../store/animatic';
import { liveBoxes } from '../store/boxTombstones';
import { piecesOf, sheetsOfBoard, type BoardSheet } from '../store/boardSheets';
import { sceneOfCard, storyboardBeside } from '../store/sceneBoard';
import type { PdfFrame } from '../store/scriptPdf';

export interface SceneFrame { sheet: BoardSheet; line: string; /** her Board's own width in CSS px, where she set one */ wide?: number }

const plain = (words: string): string => words.split('\n').map((l) => piecesOf(l).map((p) => p.t).join('')).join('\n').trim();

/** The frames of each scene, by `${sectionId}/${sceneId}`. A frame tied to no scene of the script as it stands now is not here. */
export function framesByScene(sectionId: string): Map<string, SceneFrame[]> {
  const out = new Map<string, SceneFrame[]>();
  const board = storyboardBeside(sectionId);
  if (!board) return out;
  const boxes = liveBoxes(board.boxes);
  const wide = boxes.find((b) => b.kind === 'board-meta')?.canvasW;
  const { sheets } = sheetsOfBoard(boxes);
  const { over } = lyingOn(boxes, sheets.map((s) => s.box)), lying = new Set([...over.values()].flat().map((b) => b.id));
  for (const sheet of sheets) {
    const group = sheet.box.groupId ? boxes.filter((b) => b.kind === 'text' && b.groupId === sheet.box.groupId) : [];
    const head = group.find((b) => b.sourceEntryId);
    const at = head ? sceneOfCard(head, boxes) : null;
    if (!at) continue;
    const line = group.filter((b) => !b.sourceEntryId && !lying.has(b.id)).sort((a, b) => a.y - b.y || a.x - b.x).map((b) => plain(b.text ?? '')).filter(Boolean).join('\n');
    const key = `${at.sectionId}/${at.sceneId}`;
    out.set(key, [...(out.get(key) ?? []), { sheet: over.has(sheet.box.id) ? { ...sheet, over: over.get(sheet.box.id) } : sheet, line, ...(wide ? { wide } : {}) }]);
  }
  return out;
}

/** The frames as the PDF takes them: each Sheet drawn as her storyboard's own files draw it (the drawing loads only when she ticks the box). */
export async function drawnFrames(frames: ReadonlyMap<string, SceneFrame[]>): Promise<Map<string, PdfFrame[]>> {
  if (!frames.size) return new Map();
  const { drawSheets } = await import('./boardSheetsFiles');
  const all = [...frames.values()].flat(), drawn = await drawSheets(all.map((f) => f.sheet), all[0]?.wide);
  return new Map([...frames].map(([key, list]) => [key, list.flatMap((f) => { const d = drawn.get(f.sheet.box.id); return d ? [{ ...d, line: f.line }] : []; })]));
}
