import { useSyncExternalStore } from 'react';
import type { Pair, ReadPlan } from '../store/continuityRead';

// THE CONTINUITY CHECK, WHAT THE BACK MENU HOLDS OF IT (MOBILE-B). In memory only: the pairs wait while she visits a Card, and go when she opens another Page (the brief). Nothing here is saved; what is kept is the
// road's (store/continuityRoad.ts).

/** One answer as she sees it: the Page it was asked on, what went, and the pairs that came back. */
export interface Asked { docId: string; pageName: string; page: { id: string; text: string }[]; plan: ReadPlan; pairs: Pair[] }
export interface CcLook { open: boolean; docId: string | null; busy: boolean; why: 'offline' | 'limit' | 'off' | 'error' | null; asked: Asked | null; keptOpen: boolean; lit: string | null }
const SHUT: CcLook = { open: false, docId: null, busy: false, why: null, asked: null, keptOpen: false, lit: null };

let look: CcLook = SHUT;
const listeners = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function setCc(part: Partial<CcLook>): void { look = { ...look, ...part }; listeners.forEach((l) => l()); }
export const ccNow = (): CcLook => look;
export const useCc = (): CcLook => useSyncExternalStore(subscribe, () => look);
export const useCcOpen = (): boolean => useSyncExternalStore(subscribe, () => look.open);
/** She is on Page `docId`: another Page's pairs are gone, and its list shut. */
export function ccOnPage(docId: string): void { if (look.docId !== null && look.docId !== docId) setCc(SHUT); }
