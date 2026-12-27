// THE KIT COMES IN PIECES (INK; Fable, Dec 27, 4:31 am): a world's drawings are fetched when somebody needs them. Whoever draws a kept person asks here first; the window asks for them all before it deals.
// A world that cannot be fetched is left to be asked for again: nothing throws.
import { has, load, need, WORLDS } from '../../people/core';
import type { Who } from '../../people/cast';

const missing = (worlds: readonly string[]): string[] => [...new Set(worlds)].filter((w) => !has(w));
const bring = (worlds: readonly string[]): Promise<void> => { const miss = missing(worlds); return miss.length ? load(miss).then(() => {}, () => {}) : Promise.resolve(); };

/** is everything these people wear and carry here */
export const hereFor = (people: readonly Who[]): boolean => missing(people.flatMap(need)).length === 0;
/** brings what these people need */
export const readyFor = (people: readonly Who[]): Promise<void> => bring(people.flatMap(need));
export const allHere = (): boolean => missing(Object.keys(WORLDS)).length === 0;
export const bringAll = (): Promise<void> => bring(Object.keys(WORLDS));
/** the worlds here now */
export const hereWorlds = (): string[] => Object.keys(WORLDS).filter(has);
export const hasWorld = (w: string): boolean => has(w);
export const bringWorlds = bring;
