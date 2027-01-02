// THE WAY IN AND THE WAY BACK (VISUAL-B; the Character screen, "The doors, and the way back"). Which themes are dressed, the route, where she came from, and the small figure the large one grows out of. In memory only.
import { plansOn } from '../../store/plansGate';
import type { Seed } from './arrive';

/** Machina first (Fable, Dec 24: "a theme that is not dressed yet has no door to it"); Nomad's dress is styles/nomad-character.css, Arbor's arbor-character.css, Flux's flux-character.css */
const DRESSED: readonly string[] = ['machina', 'nomad', 'plateau', 'flux', 'volant'];
export const characterOn = (theme: string): boolean => DRESSED.includes(theme) && plansOn(theme);
/** a House's and a Place's own screen: Machina first. A theme joins this list when its dress stands (NOMAD's, POLISH's) */
const KINDS_DRESSED: readonly string[] = ['machina', 'nomad', 'plateau', 'flux', 'volant'];
export const screenOn = (kind: 'person' | 'house' | 'place', theme: string): boolean => (kind === 'person' ? characterOn(theme) : KINDS_DRESSED.includes(theme) && plansOn(theme));
/** How a theme stands her, a big window first and a laptop second: the floor under her feet, the air kept over her, the room beside her; the strip the Cast's names are on, and their size. `stage`: the sheet draws its own floor. */
export interface Stage { foot: readonly [number, number]; air: readonly [number, number]; side: readonly [number, number]; names: readonly [number, number]; name: readonly [number, number]; stage?: true }
// (the floor is deep enough, since Jan 1, 2027, for the doors that stand in it: Upload, Draw, Silhouettes, Faces)
const PLAIN: Stage = { foot: [52, 42], air: [118, 70], side: [120, 36], names: [34, 24], name: [14, 11.5] };
const STAGES: Record<string, Stage> = {
  plateau: { foot: [104, 64], air: [74, 44], side: [90, 34], names: [40, 26], name: [18, 12.5], stage: true },
  flux: { foot: [118, 64], air: [62, 44], side: [90, 34], names: [40, 26], name: [17, 12.5], stage: true },
};
export const stageOf = (theme: string): Stage => STAGES[theme] ?? PLAIN;
export const characterPath = (boardId: string, cardId: string): string => `/who/${boardId}/${cardId}`;
export const WHO = 'who:';
export const fromCharacter = (boardId: string, cardId: string): string => `${WHO}${boardId}:${cardId}`;
/** who a `who:<board>:<card>` names (the column beside her Page, reorg/split/SplitHost.tsx), or null */
export const whoOf = (ref: string): { board: string; card: string } | null => { const m = /^who:([^:]+):(.+)$/.exec(ref); return m ? { board: m[1]!, card: m[2]! } : null; };

let origin: string | null = null, seed: Seed | null = null;
/** she goes in: from this route (kept while she turns from person to person), growing out of this element */
export function goingIn(route: string, el?: Element | null): void {
  if (!route.startsWith('/who/')) origin = route;
  const r = el?.getBoundingClientRect();
  seed = r && r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, turn: route.startsWith('/who/') } : null;
}
export const cameFrom = (): string | null => origin;
// WHO SHE HAS JUST LEFT (NOMAD, Dec 26): back in the World, the list stands where that one is; it opened at its top, and twenty people on she had to look for them again. Good for the step back alone.
let left: { board: string; card: string; at: number } | null = null;
export function leaving(board: string, card: string): void { left = { board, card, at: Date.now() }; }
export function takeLeft(board: string): string | null { const l = left; left = null; return l && l.board === board && Date.now() - l.at < 3000 ? l.card : null; }
export const takeSeed = (): typeof seed => { const s = seed; seed = null; return s; };

// FROM THE COLUMN BESIDE HER PAGE, AND BACK TO IT. She goes elsewhere from the column (a line, an event, its Full Screen): the column waits, in memory only, for that Page to open again, and stands there once. Any other
// Page she opens meanwhile ends the wait (`via` is the one she went to).
let waiting: { pageId: string; ref: string; via: string } | null = null;
export function waitBeside(pageId: string, ref: string, via = ''): void { waiting = { pageId, ref, via }; }
/** she turned to another person before coming back: that one is what stands beside her Page */
export function turnBeside(ref: string): void { if (waiting) waiting = { ...waiting, ref }; }
export function takeBeside(pageId: string): string | null {
  const w = waiting;
  if (!w) return null;
  if (pageId === w.pageId) { waiting = null; return w.ref; }
  if (pageId !== w.via) waiting = null;
  return null;
}
