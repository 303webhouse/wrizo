// The types of figure.js, the whole figure: the same person, a second look of them, never a second record (Fable, Dec 26).
import type { Hand, Light, Row, Who } from './cast';
export type WearGroup = 'coat' | 'top' | 'bottom' | 'shoes' | 'held' | 'pose' | 'extras' | 'posture' | 'chair';
export const WEAR: Record<WearGroup, Row[]>;
/** WEAR for this person: a child is not offered what is marked grown */
export function wardrobe(who: Who): Record<WearGroup, Row[]>;
/** clothes, the hand's thing and a way of standing for a seed, in a world; `held` carries what she chose (and the age) */
export function dress(seed: number | string, world?: string, held?: Who): Who;
export function drawFigure(ctx: CanvasRenderingContext2D, who: Who, at?: { x?: number; y?: number; k?: number; light?: Light; hand?: Hand; seed?: number }): void;
export function figureToSVG(who: Who, at?: { w?: number; h?: number; k?: number; light?: Light; hand?: Hand; x?: number; y?: number; seed?: number; ground?: string | null }): string;
export function figurePlaces(who: Who, at?: { x?: number; y?: number; k?: number; hand?: Hand }): { whole: [number, number, number, number] } & Partial<Record<'head' | 'bottom' | 'shoes' | 'held' | 'chair' | 'coat' | 'top', [number, number, number]>>;
