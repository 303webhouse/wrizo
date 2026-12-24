// THE WAY IN AND THE WAY BACK (VISUAL-B; the Character screen, "The doors, and the way back"). Which themes are dressed, the route, where she came from, and the small figure the large one grows out of. In memory only.
import { plansOn } from '../../store/plansGate';
import type { Seed } from './arrive';

/** Machina first (Fable, Dec 24: "a theme that is not dressed yet has no door to it"); Nomad's dress is styles/nomad-character.css */
const DRESSED: readonly string[] = ['machina', 'nomad'];
export const characterOn = (theme: string): boolean => DRESSED.includes(theme) && plansOn(theme);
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
