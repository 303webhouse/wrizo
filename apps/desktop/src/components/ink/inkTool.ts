import { useSyncExternalStore } from 'react';

// VISUAL 1b.3 - whether Select is in her hand, and which way it catches. The INK tab sets it, the drawing reads it. Memory only: it is put down when the drawing she is on changes, and nothing is saved.
export type SelectShape = 'box' | 'loop';
export interface InkTool { select: boolean; shape: SelectShape }

let tool: InkTool = { select: false, shape: 'box' };
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => tool;
export function setInkTool(next: Partial<InkTool>): void {
  const to = { ...tool, ...next };
  if (to.select === tool.select && to.shape === tool.shape) return;
  tool = to;
  listeners.forEach((fn) => fn());
}
export const useInkTool = (): InkTool => useSyncExternalStore(subscribe, read, read);
