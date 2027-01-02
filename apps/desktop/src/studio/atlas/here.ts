// WHICH MAP STANDS IN THE WINDOW (Fable, Jan 1, 2027): the new map tells it here, so that what is laid over a map (a person's road) can be handed to it. Nothing is stored.
import { useSyncExternalStore } from 'react';
import type { AtlasStage } from './stage';

let now: { board: string; stage: AtlasStage } | null = null;
const heard = new Set<() => void>();
export const standsHere = (board: string, stage: AtlasStage): (() => void) => { now = { board, stage }; heard.forEach((f) => f()); return () => { if (now?.stage !== stage) return; now = null; heard.forEach((f) => f()); }; };
const listen = (f: () => void): (() => void) => { heard.add(f); return () => { heard.delete(f); }; }, read = () => now;
/** the map of this Board, while it is the new one and stands in the window */
export function useAtlasHere(board: string | null): AtlasStage | null {
  const on = useSyncExternalStore(listen, read);
  return board && on?.board === board ? on.stage : null;
}
