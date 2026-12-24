import { useSyncExternalStore } from 'react';

// WHERE DID I SAY THAT?, WHAT THE BACK MENU IS SHOWING OF IT (MOBILE-B; tip 3). In memory only: a look, never stored. It outlives a Page, because a press on a line takes her to another Section and the list is still
// there for the next press; a Page opened any other way starts shut.

/** The line she pressed: its Section, where her sentence begins and the sentence itself, the script's element where it is one, and a number for this press. The light on the page is only pointing: never saved. */
export interface SaidLight { section: string; from: number; sentence: string; element: string | null; n: number }
export interface SaidLook { open: boolean; card: { board: string; card: string } | null; cur: string | null; light: SaidLight | null; q: string; more: boolean; shut: readonly string[]; summon: number }
const SHUT: SaidLook = { open: false, card: null, cur: null, light: null, q: '', more: false, shut: [], summon: 0 };
const LIFE_MS = 4000;

let look: SaidLook = SHUT;
let carry: { id: string; at: number } | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function setSaid(part: Partial<SaidLook>): void { look = { ...look, ...part }; listeners.forEach((l) => l()); }
export const shutSaid = (): void => setSaid({ ...SHUT, summon: look.summon });
/** Another door (the Names tab's number) asks for one name's lines: the Back menu opens on them. */
export const summonSaid = (card: { board: string; card: string }): void => setSaid({ open: true, card, cur: null, light: null, shut: [], summon: look.summon + 1 });
export const useSaid = (): SaidLook => useSyncExternalStore(subscribe, () => look);
/** Just whether the list is open, and just the Names tab's asking: who reads one of these is drawn again only when it changes. */
export const useSaidOpen = (): boolean => useSyncExternalStore(subscribe, () => look.open);
export const useSaidSummon = (): number => useSyncExternalStore(subscribe, () => look.summon);

/** A press on a line is taking her to Section `id`: the Back menu there opens on the list again. */
export function carrySaid(id: string): void { carry = { id, at: Date.now() }; }
/** True on the Section she was just sent to (asked more than once as that Page settles, so nothing is used up). */
export const saidCarried = (id: string): boolean => !!carry && carry.id === id && Date.now() - carry.at < LIFE_MS;
