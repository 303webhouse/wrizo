// THE BRIDGE BETWEEN THE THEMES PANEL AND THE SKY (S3c; "Look up", sky spec §0d: her last finished goal played again). The panel is every theme's, so this file imports nothing but React: it pulls
// none of Nomad in. The sky says whether there is a finished goal to look at and what is kept; the panel asks; the sky plays, clears or restores. This bridge saves nothing.
import { useSyncExternalStore } from 'react';

let finished = 0;
const watchers = new Set<() => void>();
const askers = new Set<() => void>();
export function setFinishedGoals(n: number): void { if (n === finished) return; finished = n; watchers.forEach((fn) => fn()); }
const watch = (fn: () => void): (() => void) => { watchers.add(fn); return () => { watchers.delete(fn); }; };
export function useFinishedGoals(): number { return useSyncExternalStore(watch, () => finished); }
export function onLookUp(fn: () => void): () => void { askers.add(fn); return () => { askers.delete(fn); }; }
export function askLookUp(): void { askers.forEach((fn) => fn()); }

// "Clear the sky" and its Undo (S4c): how many goals the open Doc has kept, and whether what was just cleared can come back
let kept = 0;
let undoable = false;
const clearers = new Set<() => void>();
const undoers = new Set<() => void>();
export function setSkyKept(n: number, canUndo: boolean): void { if (n === kept && canUndo === undoable) return; kept = n; undoable = canUndo; watchers.forEach((fn) => fn()); }
export function useSkyKept(): number { return useSyncExternalStore(watch, () => kept); }
export function useCanUndoClear(): boolean { return useSyncExternalStore(watch, () => undoable); }
export function onClearSky(fn: () => void): () => void { clearers.add(fn); return () => { clearers.delete(fn); }; }
export function onUndoClear(fn: () => void): () => void { undoers.add(fn); return () => { undoers.delete(fn); }; }
export function askClearSky(): void { clearers.forEach((fn) => fn()); }
export function askUndoClear(): void { undoers.forEach((fn) => fn()); }
