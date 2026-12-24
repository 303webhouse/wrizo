// THE QUESTIONS STANDING IN AN OPENED CARD (PRESETS-B; reorg/LeftOpenRow.tsx puts them up, reorg/CardFields.tsx draws them). In memory only, for one Card, gone when it closes: a question is never her words and
// nothing here is saved, sent or counted.
import { useSyncExternalStore } from 'react';
import type { LeftOpen } from './leftOpen';

let standing: { card: string; portrait: string | null; lines: ReadonlyMap<string, string> } | null = null;
const subs = new Set<() => void>();
const set = (next: typeof standing) => { standing = next; subs.forEach((f) => f()); };
const subscribe = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function askLeftOpen(card: string, open: LeftOpen): void { set({ card, portrait: open.portrait, lines: new Map(open.lines.map((l) => [l.id, l.ask])) }); }
export function putAway(card: string): void { if (standing?.card === card) set(null); }
/** her first key in a line takes its question away, and it does not come back */
export function answered(card: string, line: string): void {
  if (standing?.card !== card || !standing.lines.has(line)) return;
  const lines = new Map(standing.lines);
  lines.delete(line);
  set({ ...standing, lines });
}
export const useAsking = (card: string): boolean => useSyncExternalStore(subscribe, () => standing?.card === card);
export const useAsked = (card: string, line: string): string | null => useSyncExternalStore(subscribe, () => (standing?.card === card ? standing.lines.get(line) ?? null : null));
export const useAskedPortrait = (card: string): string | null => useSyncExternalStore(subscribe, () => (standing?.card === card ? standing.portrait : null));
