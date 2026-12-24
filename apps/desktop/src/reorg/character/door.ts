// THE WAY IN AND THE WAY BACK (VISUAL-B; the Character screen, "The doors, and the way back"). Which themes are dressed, the route, where she came from, and the small figure the large one grows out of. In memory only.
import { plansOn } from '../../store/plansGate';
import type { Seed } from './arrive';

/** Machina first (Fable, Dec 24: "a theme that is not dressed yet has no door to it"); Nomad's dress is styles/nomad-character.css */
const DRESSED: readonly string[] = ['machina', 'nomad'];
export const characterOn = (theme: string): boolean => DRESSED.includes(theme) && plansOn(theme);
export const characterPath = (boardId: string, cardId: string): string => `/who/${boardId}/${cardId}`;
export const WHO = 'who:';
export const fromCharacter = (boardId: string, cardId: string): string => `${WHO}${boardId}:${cardId}`;

let origin: string | null = null, seed: Seed | null = null;
/** she goes in: from this route (kept while she turns from person to person), growing out of this element */
export function goingIn(route: string, el?: Element | null): void {
  if (!route.startsWith('/who/')) origin = route;
  const r = el?.getBoundingClientRect();
  seed = r && r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, turn: route.startsWith('/who/') } : null;
}
export const cameFrom = (): string | null => origin;
export const takeSeed = (): typeof seed => { const s = seed; seed = null; return s; };
