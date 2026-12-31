// WHAT THE SKY TELLS THE HAND, AND BACK: the finished constellations as they stand (NewSky.tsx draws them, SkyHands.tsx lets her point at them), and the one she is resting on. In memory only.
import { useSyncExternalStore } from 'react';
import type { Pt } from './map';

/** `at`: its stars that can be seen now; `pts` and `edges`: its whole drawing. */
export interface Standing { seed: string; title: string; at: Pt[]; pts: Pt[]; edges: readonly [number, number][]; mid: Pt; lit: boolean }
let standing: readonly Standing[] = [], ids: readonly string[] = [], shown = '';
const told = new Set<() => void>(), tell = (): void => told.forEach((fn) => fn());
const hear = (fn: () => void): (() => void) => { told.add(fn); return () => { told.delete(fn); }; };
export function setStanding(next: readonly Standing[], pages: readonly string[]): void { standing = next; ids = pages; tell(); }
export const useStanding = (): readonly Standing[] => useSyncExternalStore(hear, () => standing);
export const skyPages = (): readonly string[] => ids;
export function setShown(seed: string): void { if (seed === shown) return; shown = seed; tell(); }
export const useShown = (): string => useSyncExternalStore(hear, () => shown);
// the constellation that has just come out, for one who hears the screen: its name is said and never drawn (Nick, Dec 30, 10:48 pm: "We need to lose the text pop-up along with the constellation ... for blind users, the text can be read to them without being revealed on the screen")
let came = '';
export function setCame(title: string): void { if (title === came) return; came = title; tell(); }
export const useCame = (): string => useSyncExternalStore(hear, () => came);
