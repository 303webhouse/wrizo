import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from '../prefsSaved';
import type { SearchKind } from '../searchWords';
import { TICK_DEFAULT, TICK_IDS, type Ticks } from './doorData';

// WHAT THE DOOR CARDS REMEMBER (PRESETS-B, item 8). The brief: "Nothing new is saved except what already is: the ticks' last choice (ruled A, Nov 23). The tab remembers nothing about which door was open."
//   - THE TICKS: her last choice, one fact in users.prefs (reorg/prefsSaved.ts, as assetsSort is): `newTicks` = { questions, plan, board }. Until she touches one, the brief's own start: on, on, off.
//   - RECENT: what she used from here, newest first, five at most, IN MEMORY ONLY (a reload forgets it): saving it would be a new saved thing, which the brief does not allow; asked in the report.
const FACT = 'newTicks';

let cache: Ticks = TICK_DEFAULT;
function readTicks(): Ticks {
  const f = getPref(FACT) as Partial<Record<keyof Ticks, unknown>> | null;
  const next: Ticks = { ...TICK_DEFAULT };
  for (const k of TICK_IDS) if (typeof f?.[k] === 'boolean') next[k] = f[k] as boolean;
  if (TICK_IDS.some((k) => next[k] !== cache[k])) cache = next;   // the same object while nothing changed (useSyncExternalStore reads it often)
  return cache;
}
/** Her ticks as they stand, for an act outside a component (the Projects guide honours her Plan tick). */
export const readTicksNow = (): Ticks => readTicks();
export function useTicks(): Ticks {
  return useSyncExternalStore(subscribePrefs, readTicks, readTicks);
}
export function toggleTick(id: keyof Ticks): void {
  const now = readTicks();
  setPref(FACT, { ...now, [id]: !now[id] });
}

export interface Used { kind: SearchKind; id: string }
const MOST = 5;
let used: Used[] = [];
export const recentUsed = (): readonly Used[] => used;
export function rememberUsed(u: Used): void {
  used = [u, ...used.filter((x) => x.kind !== u.kind || x.id !== u.id)].slice(0, MOST);
}
