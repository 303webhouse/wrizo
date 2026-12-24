// VISUAL 2.5 - THE VISUAL PRESETS (load sheet of Dec 4; Fable's rulings, Dec 4, 12:19 am): what a Board's four Visual presets lay out. Pure: no DOM, nothing saved here and no words of the app's - the grey
// prompt is passed in. THE SEAM WITH PRESETS-B (accepted, Dec 4, 12:48 am): the answer is the NEW pieces only, which the caller appends, so hers cannot be touched; they start below the lowest of what she
// has, card or ink. Nothing new is saved: Sheets (store/inkSheet.ts), text cards with the existing `prompt`, and straight line shapes on the Board's ink (store/inkShape.ts). Places are in Board widths, as
// every card's are.
import { liveBoxes } from './boxTombstones';
import { lowestEdge } from './cardShape';
import { newSheet } from './inkSheet';
import { shapeStroke } from './inkShape';
import type { Box, SheetShape, Stroke, StrokeShapeKind } from '../types';

export type VisualPreset = 'thumbnail' | 'comic' | 'storyboard' | 'map';

/** The answers a preset's deal question may give; none = it asks nothing. */
export const VISUAL_ANSWERS: Record<VisualPreset, readonly string[]> = { thumbnail: ['8', '16', '24'], comic: ['4', '8', '12'], storyboard: [], map: [] };

const SHEETS: Record<Exclude<VisualPreset, 'map'>, { shape: SheetShape; across: number; count: number; prompted: boolean }> = {
  thumbnail: { shape: 'page', across: 8, count: 8, prompted: true },
  comic: { shape: 'page', across: 4, count: 4, prompted: false },
  storyboard: { shape: 'frame', across: 4, count: 12, prompted: true },
};

const LEFT = 0.02;          // the margin at each side
const FIRST_TOP = 0.05;     // where pieces start on a Board with nothing on it
export const AFTER_HERS = 0.08;    // the gap below what she has (the Board's own add-card gap)
const BETWEEN = 0.012;      // between one Sheet and the next in a row
const NOTES_GAP = 0.01;
const NOTES_H = 0.09;
const ROW_GAP = 0.03;
const MAP_SHEET_W = 1000;   // the width, in px, an arrow's head is measured against

export interface VisualPieces { boxes: Box[]; strokes: Stroke[]; firstId: string | null }

/** The lowest thing of hers, card or ink; null on a bare Board. The deck presets stand under it too (decks/engine.ts). */
export function bottomOf(boxes: Box[], strokes: Stroke[]): number | null {
  const ends = [
    ...liveBoxes(boxes).filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta').map(lowestEdge),
    ...strokes.filter((s) => !s.eraser).flatMap((s) => s.points.map((p) => p.y)),
  ];
  return ends.length ? ends.reduce((m, y) => Math.max(m, y), 0) : null;
}

export function visualPieces(preset: VisualPreset, answer: string | null, promptText: string, boxes: Box[], strokes: Stroke[], newId: () => string): VisualPieces {
  const hers = bottomOf(boxes, strokes);
  const top = hers === null ? FIRST_TOP : hers + AFTER_HERS;
  let z = boxes.reduce((m, b) => Math.max(m, b.z), 0);
  const card = (x: number, y: number, w: number, h: number, prompt: string, groupId?: string): Box =>
    ({ id: newId(), kind: 'text', x, y, w, h, z: ++z, text: '', ...(prompt ? { prompt } : {}), ...(groupId ? { groupId } : {}) });

  if (preset === 'map') {
    const line = (kind: StrokeShapeKind, ax: number, ay: number, bx: number, by: number): Stroke =>
      shapeStroke({ points: [] }, { kind, a: { x: ax, y: top + ay }, b: { x: bx, y: top + by } }, MAP_SHEET_W);
    const drawn = [
      line('arrow', 0.92, 0.16, 0.92, 0.07),          // the compass, top right
      line('line', 0.907, 0.055, 0.907, 0.015),       // the N, three straight lines above the arrow's tip
      line('line', 0.907, 0.015, 0.933, 0.055),
      line('line', 0.933, 0.055, 0.933, 0.015),
      line('line', 0.04, 0.4, 0.2, 0.4),              // the scale bar, bottom left of the Board as it opens (about 0.54 widths tall on a laptop)
    ];
    const beside = card(0.22, top + 0.365, 0.3, 0.07, promptText);
    return { boxes: [beside], strokes: drawn, firstId: beside.id };
  }

  const kind = SHEETS[preset];
  const total = answer !== null && VISUAL_ANSWERS[preset].includes(answer) ? Number(answer) : kind.count;
  const cell = (1 - 2 * LEFT) / kind.across;
  const w = cell - BETWEEN;
  const sample = newSheet(kind.shape, '', 0, 0);
  const h = (w * sample.h) / sample.w;
  const made: Box[] = [];
  for (let i = 0; i < total; i += 1) {
    const x = LEFT + (i % kind.across) * cell + BETWEEN / 2;
    const y = top + Math.floor(i / kind.across) * (h + NOTES_GAP + NOTES_H + ROW_GAP);
    const groupId = newId();
    made.push({ ...newSheet(kind.shape, newId(), y, ++z), x, w, h, groupId });
    made.push(card(x, y + h + NOTES_GAP, w, NOTES_H, kind.prompted ? promptText : '', groupId));
  }
  return { boxes: made, strokes: [], firstId: made[0]?.id ?? null };
}
