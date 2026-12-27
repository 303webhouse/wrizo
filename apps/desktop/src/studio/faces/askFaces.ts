// FACES, ASKED FOR (INK): the doors only ask; the one window (FacesHost.tsx) is mounted once beside the routes, so a door's panel closing under it cannot take the window with it. In memory only; nothing is kept.
import { useEffect, useRef, useSyncExternalStore as useStore } from 'react';
import type { DiceKeep } from '../dice/host';
import type { CardSaid } from './cardSaid';
import type { Box } from '../../types';

export interface FacesAsk {
  /** the door's Keep, where it has one, read at each press so it is never an old one: a Person's Card open (the face goes to its Portrait) or the World and a Board (a new Person) */
  keep?: () => DiceKeep | undefined;
  /** asked for from a Person's Card: their name and first line, and what the Card says (cardSaid.ts) */
  card?: CardSaid;
  /** the Board (or Page) these people belong to: its cast's hand, and where a new one is kept (store/castHand.ts) */
  of?: string;
  /** an open Board's own write, for a Board that keeps its cast's hand itself */
  write?: (change: (boxes: Box[]) => Box[]) => void;
}

// a Board and a World room say their Keep while they stand, so Faces asked for from Find can keep there too
type Keeper = { keep: DiceKeep | undefined; of?: string; write?: FacesAsk['write'] };
const keepers: (() => Keeper)[] = [];
export function useFacesKeeper(keep: DiceKeep | undefined, of?: string, write?: FacesAsk['write']): void {
  const now = useRef<Keeper>({ keep, of, write });
  now.current = { keep, of, write };
  useEffect(() => {
    const read = () => now.current;
    keepers.push(read);
    return () => { keepers.splice(keepers.indexOf(read), 1); };
  }, []);
}

let ask: FacesAsk | null = null;
const subs = new Set<() => void>();
const subscribe = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function askFaces(a: FacesAsk = {}): void {
  const read = keepers[keepers.length - 1], at = read?.();
  ask = { ...a, keep: a.keep ?? (read ? () => read().keep : undefined), of: a.of ?? at?.of, write: a.write ?? at?.write };
  subs.forEach((f) => f());
}
export function closeFaces(): void { ask = null; subs.forEach((f) => f()); }
export function useFacesAsk(): FacesAsk | null { return useStore(subscribe, () => ask); }
