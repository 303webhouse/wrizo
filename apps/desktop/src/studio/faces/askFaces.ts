// FACES, ASKED FOR (INK): the doors only ask; the one window (FacesHost.tsx) is mounted once beside the routes, so a door's panel closing under it cannot take the window with it. In memory only; nothing is kept.
import { useSyncExternalStore } from 'react';
import type { DiceKeep } from '../dice/host';

export interface FacesAsk {
  /** the door's Keep, where it has one: a Person's Card open (the face goes to its Portrait) or the World and a Board (a new Person) */
  keep?: DiceKeep;
}

let ask: FacesAsk | null = null;
const subs = new Set<() => void>();
const subscribe = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function askFaces(a: FacesAsk = {}): void { ask = a; subs.forEach((f) => f()); }
export function closeFaces(): void { ask = null; subs.forEach((f) => f()); }
export function useFacesAsk(): FacesAsk | null { return useSyncExternalStore(subscribe, () => ask); }
