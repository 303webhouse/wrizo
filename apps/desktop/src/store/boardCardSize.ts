// WHAT IS ON A BOARD'S CARDS GROWS WITH THE BOARD (Fable, Dec 23, 8:15 am: "nothing is scaled; the Cards' words, titles, tags and padding read the table ... The size follows the Board's own width, not the window's. Wide Board: the table.
// Narrow one: as today."). A Board in the new look runs from the rail to the window's edge, 1211 px at 1366 and 2385 at 2560 (Nomad's is the window: 1355 and 2549), and a Card is a share of that, so a Card at 2560 is twice the Card at 1366;
// its words stood at 15 at both. The numbers are the size tables' own (store/sizeAt.ts, the Boards rows; Nomad's from its column of size-tables-dec18.md), read at the Board's width instead of the window's, and never under what a Card has today.
// Only what is drawn: nothing here is saved, no Card is moved, and a Board of 1211 or less (a laptop's, Split Screen's, the World room's) is exactly as it was. styles/60-board-cards.css reads what this gives; scripts/harness/board-larger-dec23.mjs.
import { NEW_LAND } from '../nomad/newLand';
import type { CSSProperties } from 'react';
import { SIZE_HI_W, SIZE_LO_W, SIZE_ROWS, sizeAt } from './sizeAt';

/** The Board's own width at a 1366 window and at a 2560 one. */
const FULL: [number, number] = [1211, 2385], NOMAD_FULL: [number, number] = [1355, 2549];
/** Under this a Board has less than a whole window (Split Screen, a panel), and a Page Card's label stays as small as it was. */
const PART = 1100;
/** Nomad's own rows (size-tables-dec18.md, Nomad: Card words and titles 13.5 to 17). */
const NOMAD: Record<string, [number, number]> = { 'card-words': [13.5, 17], 'card-title': [13.5, 17], 'card-tag': [12, 13.5] };

export interface CardSizes { words: number; title: number; tag: number; label: number; note: number; padX: number; padY: number; padFoot: number; lead: number }
/** The sizes on a Card for a Board this wide, in this theme. */
export function cardSizes(theme: string, width: number): CardSizes {
  const nomad = theme === 'nomad', [lo, hi] = nomad && !NEW_LAND ? NOMAD_FULL : FULL;   // on the new land its Board runs from the rail as every look's does (nomad/newLand.ts): read by the window's width, its words came out half a pixel small
  const t = Math.min(1, Math.max(0, (width - lo) / (hi - lo))), at = SIZE_LO_W + t * (SIZE_HI_W - SIZE_LO_W);   // the window this Board would fill: the table's one rule reads that
  const row = (id: string): number => { const r = SIZE_ROWS[id], [a, b] = (nomad ? NOMAD[id] : theme === 'plateau' ? r.arbor : undefined) ?? [r.lo, r.hi]; return sizeAt(at, a, b, 0.5); };
  const words = Math.max(15, row('card-words'));
  return {
    words, title: Math.max(15, row('card-title')), tag: Math.max(15, row('card-tag')), label: width < PART ? 9 : Math.max(9, row('card-tag')), note: sizeAt(at, 12, 15, 0.5),
    // the table's 20 at the sides (Nomad's Cards have no border, and keep their own); above and below less, so a Card fitted to its words grows by a dozen px on opening and not by thirty, and does not reach the Card under it
    padX: nomad ? 8 : Math.round(8 + 12 * t), padY: nomad ? 6 : Math.round(6 + 6 * t),
    // Flux prints a Card's place inside its foot, on a ground of its own (.flux-card-coord, 4 px up and 13 tall): the larger words end above it (seen in the pictures of Dec 23: it hid the start of a second line)
    padFoot: nomad ? 6 : Math.round(6 + (theme === 'flux' ? 12 : 6) * t),
    lead: Math.round((1.6 - 0.15 * Math.min(1, Math.max(0, (words - 15) / 2))) * 100) / 100,
  };
}
/** The same as the canvas's custom properties. */
export function cardSizeVars(theme: string, width: number): CSSProperties {
  const s = cardSizes(theme, width);
  return { '--bc-words': `${s.words}px`, '--bc-title': `${s.title}px`, '--bc-tag': `${s.tag}px`, '--bc-label': `${s.label}px`, '--bc-note': `${s.note}px`, '--bc-pad-x': `${s.padX}px`, '--bc-pad-y': `${s.padY}px`, '--bc-pad-foot': `${s.padFoot}px`, '--bc-lead': String(s.lead) } as CSSProperties;
}
