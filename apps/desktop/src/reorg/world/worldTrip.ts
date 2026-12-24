import { useSyncExternalStore } from 'react';
import { splitBlocked } from '../split/splitStore';

// THE PAGE SHE LEFT FOR HER WORLD (PRESETS-B; the brief, section 2: "Pages → in the top bar, and Esc, take her back to the Page she left... On that Page the same place reads World →"). In this session only, as the
// split's trips are: nothing is saved, and a reload forgets it.
// `beside`: she left from the World standing beside that Page (its Full Screen), and the way back stands it there again. `noSplit`: the Page is in Free Write or the Typewriter, where Split Screen is not offered
export interface WorldTrip { pageId: string; drawerId: string; beside: boolean; noSplit: boolean }

let trip: WorldTrip | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function leaveForWorld(pageId: string, drawerId: string, beside = false): void { trip = { pageId, drawerId, beside, noSplit: !!splitBlocked(undefined) }; listeners.forEach((l) => l()); }
export const worldTrip = (): WorldTrip | null => trip;
export const useWorldTrip = (): WorldTrip | null => useSyncExternalStore(subscribe, () => trip);
