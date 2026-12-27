// The types of cast.js, the drawing hand for the people a writer makes (Fable, Dec 26). cast.js, pieces.js, figure.js, wear.js and more/ are the files as given, byte for byte: a line that is moved by a rounding is
// another drawing (scripts/harness/faces-frozen-dec26.mjs holds the names). This file only says what they take and give. None of it is in the first file: it comes when a face is asked for.
export type Light = 'day' | 'moon' | 'noir' | 'candle';
/** how somebody is drawn, never who they are: a person's own record says nothing of it. Two hands (Nick, Dec 27, 2:26 am: the pen and ink stops, for good) */
export type Hand = 'novel' | 'lino';
/** a person as names and numbers: what she chose, or what a throw dealt. Anything left out, settle() fills */
export interface Who {
  head?: string; hair?: string; hairInk?: string; browInk?: string; beard?: string | null; brows?: string; eyes?: string | Record<string, unknown>; iris?: string; nose?: string; mouth?: string; ear?: string; skin?: string;
  coat?: string | null; top?: string | null; extras?: string[]; mood?: string | null; age?: number; weight?: number; height?: number; gray?: number;
  bottom?: string; shoes?: string; held?: string | null; pose?: string; posture?: string; chair?: string | null; world?: string;
  [k: string]: unknown;
}
export type KitGroup = 'furInk' | 'people' | 'horns' | 'tusks' | 'fins' | 'fur' | 'head' | 'hair' | 'hairInk' | 'beard' | 'brows' | 'eyes' | 'iris' | 'nose' | 'mouth' | 'ear' | 'skin' | 'coat' | 'top' | 'extras' | 'mood';
/** one row of what she can choose: its name (never written into the app), and where it sorts or which world it belongs to */
export interface Row { id: string | null; name: string; /** the thing's own name (Haori, Jeogori and chima) */ note?: string; sort?: string; world?: string; /** a second home: it is offered in these worlds too */ also?: readonly string[]; /** what a choice writes, where that is not the id */ value?: string | null; /** it belongs under a part of its own (horns, tusks) */ part?: string; /** Today, from everywhere: the row's heading is its trade, its day or its land */ rule?: string; trade?: string; when?: string; land?: string; /** Yesterday: when a thing was worn, and its decade's name (none: all fifty years) */ years?: readonly [number, number]; decade?: string; grown?: boolean; /** whom roll() deals it to: letters (w, m, k, o) or weights */ roll?: number | string | Record<string, number> }
/** what the worlds are called, in the order they are offered; a world that comes later is named by the file that brings its rows */
export const WORLDS: Record<string, string>;
export type Kit = Record<KitGroup, Row[]>;
/** where a press lands on the picture: [x, y, reach] */
export type Spot = 'people' | 'nose' | 'mouth' | 'eyes' | 'brows' | 'beard' | 'ear' | 'hair' | 'skin' | 'coat' | 'top';
export const KIT: Kit;
export function offers(who: Who): Kit;
/** what a part is called for this person, where it is not what it is called for us (a wolf's Fur Color) */
export function words(who: Who): Partial<Record<string, string>>;
/** what they have where a part of a people is concerned, chosen or carried (a skin may hold a stroke: ask this, not the record): the tile that is on */
export function carries(who: Who): Partial<Record<'ear' | 'horns' | 'tusks' | 'fins' | 'fur' | 'furInk' | 'skin', string>>;
export const TWELVE: { name: string; who: Who }[];
export function settle(who: Who): Who & { kid: number };
/** a bust: x, y = the middle of the eye line, k = size (.8 = the size it was drawn at, a frame of 408 x 430) */
export function draw(ctx: CanvasRenderingContext2D, who: Who, at?: { x?: number; y?: number; k?: number; light?: Light; hand?: Hand; only?: 'head' | 'neck' | null; seed?: number }): void;
export function toSVG(who: Who, at?: { w?: number; h?: number; k?: number; light?: Light; hand?: Hand; x?: number; y?: number; only?: 'head' | 'neck' | null; seed?: number; ground?: string | null }): string;
export function places(who: Who, at?: { x?: number; y?: number; k?: number; hand?: Hand }): Record<Spot, [number, number, number]>;
/** a whole person from a seed; `held` = what she has chosen, which stays (`held.world` keeps clothes to that world) */
export function roll(seed: number | string, held?: Who): Who;
/** what a hand of its own needs: a linocut stands on a paper of its own */
export const INNER: { /** whom roll(seed) makes: a child, a woman, a man */ letter(seed: number | string): 'k' | 'w' | 'm'; handOf(hand: Hand): { paper?: (who: Who, at: { light: Light; key?: string }) => unknown; paintGround?: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, paper: unknown) => void; /** it paints the whole person itself, on its own page */ person?: boolean; /** where to stand somebody for a near picture */ closeUp?: (w: number, h: number, zoom?: number) => { x: number; y: number; k: number } } };
