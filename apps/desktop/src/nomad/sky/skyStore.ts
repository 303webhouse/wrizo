// WHAT THE SKY TELLS THE HAND, AND BACK: the finished constellations as they stand (NewSky.tsx draws them, SkyHands.tsx lets her point at them), and the one she is resting on. In memory only.
import { useSyncExternalStore } from 'react';
import type { Pt } from './map';

export interface Standing { seed: string; title: string; at: Pt[]; mid: Pt; lit: boolean }
let standing: readonly Standing[] = [], ids: readonly string[] = [], shown = '';
const told = new Set<() => void>(), tell = (): void => told.forEach((fn) => fn());
const hear = (fn: () => void): (() => void) => { told.add(fn); return () => { told.delete(fn); }; };
export function setStanding(next: readonly Standing[], pages: readonly string[]): void { standing = next; ids = pages; tell(); }
export const useStanding = (): readonly Standing[] => useSyncExternalStore(hear, () => standing);
export const skyPages = (): readonly string[] => ids;
export function setShown(seed: string): void { if (seed === shown) return; shown = seed; tell(); }
export const useShown = (): string => useSyncExternalStore(hear, () => shown);
