import { useSyncExternalStore } from 'react';
import { anyGuide, NO_GUIDES, startPoints, startRuler, type GuideSet } from '../../store/inkGuides';

// THE GUIDES ON THE OPEN SHEET (INK, Dec 24). Memory only: the INK tab sets them, the drawing reads them, and they are gone when she leaves the Sheet.
export interface Held { set: GuideSet; /** the Sheet's drawing they lie on; null when no Sheet is open */ on: HTMLElement | null; /** there is a Sheet before this one */ before: boolean }
const NONE: Held = { set: NO_GUIDES, on: null, before: false };
let held: Held = NONE;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const read = () => held;
const put = (next: Held) => { held = next; listeners.forEach((fn) => fn()); };
export function useGuides(): Held { return useSyncExternalStore(subscribe, read, read); }
export const setGuides = (next: Partial<GuideSet>): void => { if (held.on) put({ ...held, set: { ...held.set, ...next } }); };
/** how high the Sheet is, in its own widths */
const tall = (): number => (held.on && held.on.offsetWidth ? held.on.offsetHeight / held.on.offsetWidth : 1);
export const turnRuler = (): void => setGuides({ ruler: held.set.ruler ? null : startRuler(tall()) });
export const turnPoints = (n: number): void => setGuides({ points: held.set.points.length === n ? [] : startPoints(n, tall()) });
/** a Sheet is open: its guides begin bare. The returned release takes them all away */
export function holdSheet(on: HTMLElement, before: boolean): () => void {
  put({ set: NO_GUIDES, on, before });
  return () => { if (held.on === on) put(NONE); };
}
/** what guides the drawing on this element; null when it is no open Sheet or nothing is on */
export const guidesOn = (sheet: HTMLElement): GuideSet | null => (held.on === sheet && anyGuide(held.set) ? held.set : null);
