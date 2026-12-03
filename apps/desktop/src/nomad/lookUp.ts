// THE BRIDGE BETWEEN THE THEMES PANEL AND THE SKY (S3c; "Look up", sky spec §0d: her last finished goal played again). The panel is every theme's, so this file imports nothing but React: it pulls
// none of Nomad in. The sky says how many goals the open Page has finished; the panel asks; the sky plays. Nothing is saved.
import { useSyncExternalStore } from 'react';

let finished = 0;
const watchers = new Set<() => void>();
const askers = new Set<() => void>();
export function setFinishedGoals(n: number): void { if (n === finished) return; finished = n; watchers.forEach((fn) => fn()); }
const watch = (fn: () => void): (() => void) => { watchers.add(fn); return () => { watchers.delete(fn); }; };
export function useFinishedGoals(): number { return useSyncExternalStore(watch, () => finished); }
export function onLookUp(fn: () => void): () => void { askers.add(fn); return () => { askers.delete(fn); }; }
export function askLookUp(): void { askers.forEach((fn) => fn()); }
