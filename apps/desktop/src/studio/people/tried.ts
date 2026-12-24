// THE SHAPE SHE IS TRYING ON (INK, Dec 23; silhouettes brief, section 3, "The seam"). INK writes it, PRESETS-B reads it: while the tray's Silhouettes tool points at a person (the arrow over her), the open Card's Portrait draws that person, on paper, whole figure; the moment she points away it holds null and her own picture is back.
// In memory only. It imports types and nothing else, so a Card can read it without pulling the shapes in; whoever draws the person loads studio/people/throw.ts by import() when this holds one.
import { useSyncExternalStore } from 'react';
import { KINDS, type Person } from './types';

let cur: Person | null = null;
const subs = new Set<() => void>();
export const getTriedOn = (): Person | null => cur;
/** Point at a person (the tray), or null to point away. The same seven names, the same way she faces and the same colours again is not a change. */
export function tryOn(person: Person | null): void {
  const same = cur === person || (!!cur && !!person && KINDS.every((k) => cur![k] === person[k]) && !!cur.flip === !!person.flip && JSON.stringify(cur.colours ?? null) === JSON.stringify(person.colours ?? null));
  if (same) return;
  cur = person ? { ...person, colours: person.colours ? { ...person.colours } : undefined } : null;
  subs.forEach((f) => f());
}
export const subscribeTriedOn = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
// (a declaration of its own: the hooks-order guard read the one-line arrow as part of tryOn above, below its early return; PRESETS-B's one line, taken from presets-b/portrait-tries)
export function useTriedOn(): Person | null { return useSyncExternalStore(subscribeTriedOn, getTriedOn, getTriedOn); }
