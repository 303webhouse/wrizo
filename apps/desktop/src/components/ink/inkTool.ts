import { useSyncExternalStore } from 'react';
import type { ArrangeAct } from '../../store/inkArrange';
import type { Gutter, ScreenShape } from '../../store/inkFrame';
import type { LetterKind, Stroke, StrokeShapeKind } from '../../types';

// VISUAL 1b.3 - whether Select is in her hand, and which way it catches. The INK tab sets it, the drawing reads it. Memory only: it is put down when the drawing she is on changes, and nothing is saved.
export type SelectShape = 'box' | 'loop';
/** `drawn`: the drawing in front of her holds ink (VISUAL 2.7, so Export can rest when there is nothing to send). */
/** `form` (VISUAL 2.4): the shape in her hand, which a drag then draws, or `cut` (VISUAL 2.2), which a drag cuts frames with; null is freehand. `screen` and `gutter` are what frames are drawn and cut by. */
/** `picked` (VISUAL 5.3): which of Select's acts have something to do with what she has taken, by name (store/inkArrange.ts canArrange). */
/** `tab`: the Page's INK tab stands, with its own Undo and Redo, so the pair beside the Sheet steps back (Fable, Dec 25). */
export interface InkTool { tab: boolean; select: boolean; shape: SelectShape; drawn: boolean; form: StrokeShapeKind | 'cut' | 'letter' | null; screen: ScreenShape; gutter: Gutter; letter: LetterKind; upright: boolean; picked: string; textured: boolean; /** a map's name along a line she draws (MAPS) */ along: boolean; /** whether the drawing has a step to take back, or to put back */ canUndo: boolean; canRedo: boolean }

// VISUAL 2.7 - the drawing in front of her, as the tab may ask for it: set while she can draw on it. Read only when she presses a button.
export interface InkDrawing { sheet: () => HTMLElement | null; strokes: () => Stroke[]; selection: () => number[]; arrange: (act: ArrangeAct) => void; turn: (way: 'undo' | 'redo') => void }
let drawing: InkDrawing | null = null;
export const inkDrawing = (): InkDrawing | null => drawing;
export function holdInkDrawing(next: InkDrawing): () => void {
  drawing = next;
  return () => { if (drawing === next) { drawing = null; setInkTool({ drawn: false, picked: '', canUndo: false, canRedo: false }); } };
}

let tool: InkTool = { tab: false, select: false, shape: 'box', drawn: false, form: null, screen: 'free', gutter: 'medium', letter: 'speech', upright: false, picked: '', textured: false, along: false, canUndo: false, canRedo: false };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => tool;
export const inkToolNow = read;   // the drawing reads it as a press lands, with nothing to subscribe to
export function setInkTool(next: Partial<InkTool>): void {
  const to = { ...tool, ...next };
  if ((Object.keys(to) as (keyof InkTool)[]).every((k) => to[k] === tool[k])) return;
  tool = to;
  listeners.forEach((fn) => fn());
}
export function useInkTool(): InkTool { return useSyncExternalStore(subscribe, read, read); }   // a function of its own: hooks-order.mjs reads functions, and would count an arrow's hook against the one above

// VISUAL 2.3 - where a new piece of lettering asks for its words: the open Sheet listens, and the drawing calls as one is made.
let wordsDoor: ((index: number) => void) | null = null;
export function holdWordsDoor(next: (index: number) => void): () => void {
  wordsDoor = next;
  return () => { if (wordsDoor === next) wordsDoor = null; };
}
export const askWords = (index: number): void => wordsDoor?.(index);
