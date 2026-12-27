// The types of cast.js, the Faces drawing hand (Fable, Dec 26). cast.js and pieces.js are the files as given, byte for byte: a line that is moved by a rounding is another drawing
// (scripts/harness/faces-frozen-dec26.mjs holds each name's mark). This file only says what they take and give.
export type Light = 'day' | 'moon' | 'noir' | 'candle';
/** a person as names and three numbers: what she chose, or what a throw dealt. Anything left out, settle() fills */
export interface Who {
  head?: string; hair?: string; hairInk?: string; browInk?: string; beard?: string | null; brows?: string; eyes?: string | Record<string, unknown>; nose?: string; mouth?: string; ear?: string; skin?: string; coat?: string;
  extras?: string[]; mood?: string | null; age?: number; weight?: number; gray?: number; iris?: string;
  [k: string]: unknown;
}
export type KitGroup = 'head' | 'hair' | 'hairInk' | 'beard' | 'brows' | 'eyes' | 'nose' | 'mouth' | 'ear' | 'skin' | 'coat' | 'extras' | 'mood';
export type Kit = Record<KitGroup, { id: string | null; name: string }[]>;
/** where a press lands on the picture: [x, y, reach] */
export type Spot = 'nose' | 'mouth' | 'eyes' | 'brows' | 'beard' | 'ear' | 'hair' | 'skin' | 'coat';
export const KIT: Kit;
export function offers(who: Who): Kit;
export const TWELVE: { name: string; who: Who }[];
export function settle(who: Who): Who & { kid: number };
/** a bust: x, y = the middle of the eye line, k = size (.8 = the size it was drawn at, a frame of 408 x 430) */
export function draw(ctx: CanvasRenderingContext2D, who: Who, at?: { x?: number; y?: number; k?: number; light?: Light; only?: 'head' | 'neck' | null; seed?: number }): void;
export function toSVG(who: Who, at?: { w?: number; h?: number; k?: number; light?: Light; x?: number; y?: number; only?: 'head' | 'neck' | null; seed?: number; ground?: string | null }): string;
export function places(who: Who, at?: { x?: number; y?: number; k?: number }): Record<Spot, [number, number, number]>;
/** a whole person from a seed; `held` = what she has chosen, which stays */
export function roll(seed: number | string, held?: Who): Who;
