// VISUAL 2.5 - THE VISUAL PRESETS (load sheet of Dec 4; Fable's rulings, Dec 4, 12:19 am): what a Board's four Visual presets lay out. Pure: no DOM, nothing saved here and no words of the app's - the grey
// prompt is passed in. THE SEAM WITH PRESETS-B (accepted, Dec 4, 12:48 am): the answer is the NEW pieces only, which the caller appends, so hers cannot be touched; they start below the lowest of what she
// has, card or ink. Nothing new is saved: Sheets (store/inkSheet.ts), text cards with the existing `prompt`, and straight line shapes on the Board's ink (store/inkShape.ts). Places are in Board widths, as
// every card's are.
import { liveBoxes } from './boxTombstones';
import { lowestEdge } from './cardShape';
import { newSheet } from './inkSheet';
import { shapeStroke } from './inkShape';
import type { Box, SheetShape, Stroke, StrokeShapeKind } from '../types';

export type VisualPreset = 'thumbnail' | 'comic' | 'storyboard' | 'map' | 'inside' | MorePreset | FigurePreset | GridPreset;
/** the four more (Fable, Dec 24, next wave two 1c): each an ordinary Board of Sheets and Cards, no new shape of Sheet */
export type MorePreset = 'character' | 'beats' | 'dummy' | 'spread';
/** the four of wave three (Fable, Dec 24, 2:30 pm): frames or faint shapes drawn on the Sheets themselves, and a wall of Cards */
export type FigurePreset = 'ekonte' | 'chart' | 'graphic' | 'loop';
/** the other page grids (Fable, Dec 24, wave four): page Sheets with their panels drawn, beside Comic Pages */
export type GridPreset = 'splash' | 'manga' | 'yonkoma' | 'scroll';

/** The answers a preset's deal question may give; none = it asks nothing. */
export const VISUAL_ANSWERS: Record<VisualPreset, readonly string[]> = { thumbnail: ['8', '16', '24'], comic: ['4', '8', '12'], storyboard: [], map: [], inside: [], character: [], beats: [], dummy: [], spread: [], ekonte: [], chart: [], graphic: [], loop: [], splash: ['4', '8', '12'], manga: ['4', '8', '12'], yonkoma: ['4', '8', '12'], scroll: ['4', '8', '12'] };

const SHEETS: Record<Exclude<VisualPreset, 'map' | 'inside' | MorePreset | FigurePreset | GridPreset>, { shape: SheetShape; across: number; count: number; prompted: boolean }> = {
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
const LANE_H = 0.05;        // a lane's heading Card
const FAINT = 0.3;          // a shape to draw over, seen through
// Chart Sketch's line and dots, in a frame's own units (x across 0 to 1, y down in the same unit; a frame is 0.5625 tall)
const TREND: readonly (readonly [number, number])[] = [[0.14, 0.43], [0.34, 0.31], [0.52, 0.35], [0.7, 0.19], [0.88, 0.11]];
const DOTS: readonly (readonly [number, number])[] = [[0.2, 0.41], [0.3, 0.34], [0.38, 0.38], [0.47, 0.29], [0.55, 0.31], [0.63, 0.21], [0.71, 0.25], [0.8, 0.14], [0.86, 0.18]];

// the panels of the other grids, each [left, top, right, bottom] in a page Sheet's own units (x 0 to 1 across, y 0 to 1.5 down), listed in the order they are read
type Panel = readonly [number, number, number, number];
export const GRID_PANELS: Record<GridPreset, readonly Panel[]> = {
  splash: [[0.05, 0.05, 0.95, 0.75], [0.05, 0.78, 0.485, 1.1], [0.515, 0.78, 0.95, 1.1], [0.05, 1.13, 0.337, 1.45], [0.357, 1.13, 0.643, 1.45], [0.663, 1.13, 0.95, 1.45]],
  manga: [[0.45, 0.05, 0.95, 0.5], [0.05, 0.05, 0.42, 0.5], [0.05, 0.53, 0.95, 1.0], [0.6, 1.03, 0.95, 1.45], [0.05, 1.03, 0.57, 1.45]],
  yonkoma: [[0.2, 0.05, 0.8, 0.3775], [0.2, 0.4075, 0.8, 0.735], [0.2, 0.765, 0.8, 1.0925], [0.2, 1.1225, 0.8, 1.45]],
  scroll: [[0.08, 0.05, 0.92, 0.45], [0.08, 0.6, 0.92, 0.85], [0.08, 1.0, 0.92, 1.45]],
};
const RIGHT_TO_LEFT: readonly GridPreset[] = ['manga', 'yonkoma'];   // the Sheets of these two stand right to left
export const isGrid = (p: VisualPreset): p is GridPreset => p in GRID_PANELS;

export interface VisualPieces { boxes: Box[]; strokes: Stroke[]; firstId: string | null }

/** The lowest thing of hers, card or ink; null on a bare Board. The deck presets stand under it too (decks/engine.ts). */
export function bottomOf(boxes: Box[], strokes: Stroke[]): number | null {
  const ends = [
    ...liveBoxes(boxes).filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta').map(lowestEdge),
    ...strokes.filter((s) => !s.eraser).flatMap((s) => s.points.map((p) => p.y)),
  ];
  return ends.length ? ends.reduce((m, y) => Math.max(m, y), 0) : null;
}

export function visualPieces(preset: VisualPreset, answer: string | null, promptText: string, boxes: Box[], strokes: Stroke[], newId: () => string, rows: readonly string[] = []): VisualPieces {
  const hers = bottomOf(boxes, strokes);
  const top = hers === null ? FIRST_TOP : hers + AFTER_HERS;
  let z = boxes.reduce((m, b) => Math.max(m, b.z), 0);
  const card = (x: number, y: number, w: number, h: number, prompt: string, groupId?: string): Box =>
    ({ id: newId(), kind: 'text', x, y, w, h, z: ++z, text: '', ...(prompt ? { prompt } : {}), ...(groupId ? { groupId } : {}) });

  if (preset === 'inside') return { boxes: [], strokes: [], firstId: '' };   // its rooms are laid by its own view (studio/inside)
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

  // ---- the four more: Sheets with their Cards, each pair one group
  if (preset === 'character' || preset === 'beats' || preset === 'dummy' || preset === 'spread') {
    const made: Box[] = [];
    const sheet = (shape: SheetShape, x: number, y: number, w: number, groupId?: string): number => {
      const s = newSheet(shape, newId(), y, ++z), h = (w * s.h) / s.w;
      made.push({ ...s, x, w, h, ...(groupId ? { groupId } : {}) });
      return h;
    };
    // a row of frames of one shape, `across` wide, each with its Card under it; returns the height the rows took
    const grid = (shape: SheetShape, across: number, y0: number, texts: readonly string[], prompted: string): number => {
      const cell = (1 - 2 * LEFT) / across, w = cell - BETWEEN, sample = newSheet(shape, '', 0, 0), h = (w * sample.h) / sample.w, tall = h + NOTES_GAP + NOTES_H + ROW_GAP;
      texts.forEach((words, i) => {
        const x = LEFT + (i % across) * cell + BETWEEN / 2, y = y0 + Math.floor(i / across) * tall, groupId = newId();
        sheet(shape, x, y, w, groupId);
        made.push({ ...card(x, y + h + NOTES_GAP, w, NOTES_H, words ? '' : prompted, groupId), text: words });
      });
      return Math.ceil(texts.length / across) * tall;
    };
    if (preset === 'character') {
      // front, side and back, six frames for faces under them, and her note
      const cell = (1 - 2 * LEFT) / 3, w = 0.24;
      let h = 0;
      for (let i = 0; i < 3; i += 1) h = sheet('page', LEFT + i * cell + (cell - w) / 2, top, w);
      const faces = (1 - 2 * LEFT) / 6, fw = faces - BETWEEN, fy = top + h + ROW_GAP;
      let fh = 0;
      for (let i = 0; i < 6; i += 1) fh = sheet('frame', LEFT + i * faces + BETWEEN / 2, fy, fw);
      made.push(card(LEFT, fy + fh + ROW_GAP, 0.5, NOTES_H, promptText));
    } else if (preset === 'beats') {
      grid('frame', 4, top, rows.length ? rows : Array.from({ length: 12 }, () => ''), promptText);
    } else if (preset === 'dummy') {
      const groupId = newId(), w = 0.18, h = sheet('page', LEFT + BETWEEN / 2, top, w, groupId);
      made.push(card(LEFT + BETWEEN / 2, top + h + NOTES_GAP, w, NOTES_H, promptText, groupId));
      grid('spread', 4, top + h + NOTES_GAP + NOTES_H + ROW_GAP, Array.from({ length: 16 }, () => ''), promptText);
    } else {
      const groupId = newId(), w = 0.7, h = sheet('spread', LEFT, top, w, groupId);
      made.push(card(LEFT, top + h + NOTES_GAP, w, NOTES_H, '', groupId));
    }
    return { boxes: made, strokes: [], firstId: made[0]?.id ?? null };
  }

  // ---- the four of wave three
  if (preset === 'ekonte' || preset === 'chart' || preset === 'graphic' || preset === 'loop') {
    const made: Box[] = [];
    // a line, box, circle or frame in a Sheet's own units; `alpha` makes it one to draw over
    const drawn = (kind: StrokeShapeKind, ax: number, ay: number, bx: number, by: number, alpha?: number): Stroke =>
      shapeStroke({ points: [], ...(alpha ? { alpha } : {}) }, { kind, a: { x: ax, y: ay }, b: { x: bx, y: by } }, 1);
    const sheet = (shape: SheetShape, x: number, y: number, w: number, ink: Stroke[], groupId: string): number => {
      const s = newSheet(shape, newId(), y, ++z), h = (w * s.h) / s.w;
      made.push({ ...s, x, w, h, strokes: ink, groupId });
      return h;
    };
    if (preset === 'ekonte') {
      // two Sheets to a row, each with its notes Card beside it: five 16 by 9 frames down the left
      const cell = (1 - 2 * LEFT) / 2, w = 0.24;
      for (let i = 0; i < 4; i += 1) {
        const x = LEFT + (i % 2) * cell + BETWEEN / 2, y = top + Math.floor(i / 2) * (w * 1.5 + ROW_GAP), groupId = newId();
        const h = sheet('page', x, y, w, [0, 1, 2, 3, 4].map((k) => drawn('frame', 0.06, 0.05 + k * 0.288, 0.5, 0.298 + k * 0.288)), groupId);
        made.push(card(x + w + NOTES_GAP, y, cell - BETWEEN - w - NOTES_GAP, h, promptText, groupId));
      }
    } else if (preset === 'chart') {
      const cell = (1 - 2 * LEFT) / 2, w = cell - BETWEEN;
      const axes = (): Stroke[] => [drawn('line', 0.1, 0.06, 0.1, 0.49, FAINT), drawn('line', 0.1, 0.49, 0.92, 0.49, FAINT)];
      const faint: Stroke[][] = [
        [...axes(), ...[0.33, 0.25, 0.17, 0.09].map((t, k) => drawn('box', 0.18 + k * 0.18, t, 0.3 + k * 0.18, 0.49, FAINT))],   // bars
        [...axes(), ...TREND.slice(1).map((p, k) => drawn('line', TREND[k][0], TREND[k][1], p[0], p[1], FAINT))],                // a line
        [...axes(), ...DOTS.map(([x, y]) => drawn('circle', x - 0.015, y - 0.015, x + 0.015, y + 0.015, FAINT))],                // dots
        [0, 1, 2, 3].flatMap((k) => {                                                                                          // small ones side by side
          const x = 0.06 + (k % 2) * 0.46, y = 0.04 + Math.floor(k / 2) * 0.25;
          return [drawn('box', x, y, x + 0.42, y + 0.23, FAINT), drawn('line', x + 0.06, y + 0.17, x + 0.36, y + 0.07, FAINT)];
        }),
      ];
      faint.forEach((ink, i) => {
        const x = LEFT + (i % 2) * cell + BETWEEN / 2, y = top + Math.floor(i / 2) * (w * 0.5625 + NOTES_GAP + NOTES_H + ROW_GAP), groupId = newId();
        const h = sheet('frame', x, y, w, ink, groupId);
        made.push(card(x, y + h + NOTES_GAP, w, NOTES_H, promptText, groupId));
      });
    } else if (preset === 'graphic') {
      // headline, chart, its notes, a second figure, the source line. Narrow enough to be seen whole on a laptop, its note beside it
      const groupId = newId(), w = 0.28, x = LEFT + BETWEEN / 2;
      const h = sheet('page', x, top, w, [
        drawn('frame', 0.06, 0.05, 0.94, 0.2), drawn('frame', 0.06, 0.25, 0.94, 0.85), drawn('frame', 0.06, 0.9, 0.46, 1.28), drawn('frame', 0.54, 0.9, 0.94, 1.28), drawn('frame', 0.06, 1.35, 0.94, 1.43),
      ], groupId);
      made.push(card(x + w + 2 * NOTES_GAP, top, 0.3, h / 3, promptText, groupId));
    } else {
      const cell = (1 - 2 * LEFT) / 3, w = cell - BETWEEN;
      (rows.length === 3 ? rows : ['', '', '']).forEach((lane, i) => {
        const x = LEFT + i * cell + BETWEEN / 2;
        made.push({ ...card(x, top, w, LANE_H, ''), text: lane });
        for (let k = 0; k < 4; k += 1) made.push(card(x, top + LANE_H + NOTES_GAP + k * (NOTES_H + NOTES_GAP), w, NOTES_H, promptText));
      });
    }
    return { boxes: made, strokes: [], firstId: made[0]?.id ?? null };
  }

  // ---- the other page grids: a page Sheet with its panels, and a note; four to a row, or one under the next where it is read by scrolling
  if (isGrid(preset)) {
    const count = answer !== null && VISUAL_ANSWERS[preset].includes(answer) ? Number(answer) : 4;
    const scroll = preset === 'scroll', across = scroll ? 1 : 4, cell = (1 - 2 * LEFT) / 4;
    const w = scroll ? 0.3 : cell - BETWEEN, h = (w * 3) / 2;
    const made: Box[] = [];
    for (let i = 0; i < count; i += 1) {
      const col = RIGHT_TO_LEFT.includes(preset) ? across - 1 - (i % across) : i % across;
      const x = scroll ? LEFT : LEFT + col * cell + BETWEEN / 2;
      const y = top + Math.floor(i / across) * (scroll ? h + BETWEEN : h + NOTES_GAP + NOTES_H + ROW_GAP);
      const groupId = newId();
      const panels = GRID_PANELS[preset].map(([ax, ay, bx, by]) => shapeStroke({ points: [] }, { kind: 'frame', a: { x: ax, y: ay }, b: { x: bx, y: by } }, 1));
      made.push({ ...newSheet('page', newId(), y, ++z), x, w, h, strokes: panels, groupId });
      made.push(scroll ? card(x + w + 2 * NOTES_GAP, y, 0.3, NOTES_H, '', groupId) : card(x, y + h + NOTES_GAP, w, NOTES_H, '', groupId));
    }
    return { boxes: made, strokes: [], firstId: made[0]?.id ?? null };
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
