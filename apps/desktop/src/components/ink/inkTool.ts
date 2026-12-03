import { useSyncExternalStore } from 'react';
import type { Stroke } from '../../types';

// VISUAL 1b.3 - whether Select is in her hand, and which way it catches. The INK tab sets it, the drawing reads it. Memory only: it is put down when the drawing she is on changes, and nothing is saved.
export type SelectShape = 'box' | 'loop';
/** `drawn`: the drawing in front of her holds ink (VISUAL 2.7, so Export can rest when there is nothing to send). */
export interface InkTool { select: boolean; shape: SelectShape; drawn: boolean }

// VISUAL 2.7 - the drawing in front of her, as the tab may ask for it: set while she can draw on it. Read only when she presses a button.
export interface InkDrawing { sheet: () => HTMLElement | null; strokes: () => Stroke[]; selection: () => number[] }
let drawing: InkDrawing | null = null;
export const inkDrawing = (): InkDrawing | null => drawing;
export function holdInkDrawing(next: InkDrawing): () => void {
  drawing = next;
  return () => { if (drawing === next) { drawing = null; setInkTool({ drawn: false }); } };
}

let tool: InkTool = { select: false, shape: 'box', drawn: false };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => tool;
export function setInkTool(next: Partial<InkTool>): void {
  const to = { ...tool, ...next };
  if (to.select === tool.select && to.shape === tool.shape && to.drawn === tool.drawn) return;
  tool = to;
  listeners.forEach((fn) => fn());
}
export function useInkTool(): InkTool { return useSyncExternalStore(subscribe, read, read); }   // a function of its own: hooks-order.mjs reads functions, and would count an arrow's hook against the one above
