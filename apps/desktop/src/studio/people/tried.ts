// THE SHAPE SHE IS TRYING ON (INK, Dec 23; silhouettes brief, section 3, "The seam"). INK writes it, PRESETS-B reads it: while the tray's Silhouettes tool points at a person (the arrow over her), the open Card's Portrait draws that person, on paper, whole figure; the moment she points away it holds null and her own picture is back.
// In memory only. It imports types and nothing else, so a Card can read it without pulling the shapes in; whoever draws the person loads studio/people/throw.ts by import() when this holds one.
import { useSyncExternalStore } from 'react';
import type { Person } from './types';

let cur: Person | null = null;
const subs = new Set<() => void>();
export const getTriedOn = (): Person | null => cur;
/** Point at a person (the tray), or null to point away. The same four names again is not a change. */
export function tryOn(person: Person | null): void {
  const same = cur === person || (!!cur && !!person && cur.head === person.head && cur.hair === person.hair && cur.build === person.build && cur.clothes === person.clothes && !!cur.flip === !!person.flip);
  if (same) return;
  cur = person ? { ...person } : null;
  subs.forEach((f) => f());
}
export const subscribeTriedOn = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useTriedOn = (): Person | null => useSyncExternalStore(subscribeTriedOn, getTriedOn, getTriedOn);
