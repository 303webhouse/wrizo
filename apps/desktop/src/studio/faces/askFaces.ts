// FACES, ASKED FOR (INK): the doors only ask; the one window (FacesHost.tsx) is mounted once beside the routes, so a door's panel closing under it cannot take the window with it. In memory only; nothing is kept.
import { useEffect, useRef, useSyncExternalStore as useStore } from 'react';
import type { DiceKeep } from '../dice/host';
import type { CardSaid } from './cardSaid';
import type { Hand } from '../../people/cast';

export interface FacesAsk {
  /** the door's Keep, where it has one, read at each press so it is never an old one: a Person's Card open (the face goes to its Portrait) or the World and a Board (a new Person) */
  keep?: () => DiceKeep | undefined;
  /** asked for from a Person's Card: their name and first line, and what the Card says (cardSaid.ts) */
  card?: CardSaid;
  /** how they are drawn (Fable, Dec 26, 8:50 pm: the window takes a hand; which one a person is kept in is not saved until Nick says how). Left out: the Graphic Novel */
  hand?: Hand;
}

// a Board and a World room say their Keep while they stand, so Faces asked for from Find can keep there too
const keepers: (() => DiceKeep | undefined)[] = [];
export function useFacesKeeper(keep: DiceKeep | undefined): void {
  const now = useRef(keep);
  now.current = keep;
  useEffect(() => {
    const read = () => now.current;
    keepers.push(read);
    return () => { keepers.splice(keepers.indexOf(read), 1); };
  }, []);
}

let ask: FacesAsk | null = null;
const subs = new Set<() => void>();
const subscribe = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function askFaces(a: FacesAsk = {}): void { ask = { ...a, keep: a.keep ?? keepers[keepers.length - 1] }; subs.forEach((f) => f()); }
export function closeFaces(): void { ask = null; subs.forEach((f) => f()); }
export function useFacesAsk(): FacesAsk | null { return useStore(subscribe, () => ask); }
