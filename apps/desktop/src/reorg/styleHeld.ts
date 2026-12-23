// STYLE ON A PAPER AND AN ARTICLE, THE RULE (Fable, Dec 22; pictures 07, 08, 15; round 2 section 6). A style guide HOLDS Margins, Line Spacing and Page Numbers; a row she then changes is marked and says what
// the guide wants; Back to the guide writes those rows again. All read from the Page Setup's values and the guide's own (docKinds.ts): nothing new is saved. 12 pt is a start, not a lock; AP sets no page
// numbers, so that row stays awake under AP. Pure.
import { pageSetupFor, type DocStyle } from './docKinds';

export type Margins = 'normal' | 'narrow' | 'wide';
/** Where the page number stands, as the row draws it: Off, Foot or Head. */
export type Place = 'off' | 'foot' | 'head';
export type HeldKey = 'margins' | 'lineSpacing' | 'pageNumbers';
export interface PageValues { margins: Margins; lineSpacing: number; pageNumbers: { on: boolean; placement: 'bottom-center' | 'bottom-right' | 'top-right' } }
export interface HeldRow<T> { held: boolean; changed: boolean; says: T | null }
export interface StyleHeld {
  guide: DocStyle;
  rows: { margins: HeldRow<Margins>; lineSpacing: HeldRow<number>; pageNumbers: HeldRow<Place> };
  /** How many held rows she has changed ("Set by APA, 1 Changed"). */
  changed: number;
}

export const numbersAt = (n: { on: boolean; placement: string }): Place => (!n.on ? 'off' : n.placement === 'top-right' ? 'head' : 'foot');

const free = <T>(): HeldRow<T> => ({ held: false, changed: false, says: null });
const held = <T>(want: T, have: T): HeldRow<T> => ({ held: true, changed: want !== have, says: want });

export function styleHeld(guide: DocStyle, page: PageValues): StyleHeld {
  const g = pageSetupFor(guide);
  const rows: StyleHeld['rows'] = g
    ? {
        margins: held<Margins>(g.margins, page.margins),
        lineSpacing: held<number>(g.lineSpacing, page.lineSpacing),
        pageNumbers: g.pageNumbers.on ? held<Place>(numbersAt(g.pageNumbers), numbersAt(page.pageNumbers)) : free<Place>(),
      }
    : { margins: free<Margins>(), lineSpacing: free<number>(), pageNumbers: free<Place>() };
  return { guide, rows, changed: [rows.margins, rows.lineSpacing, rows.pageNumbers].filter((r) => r.changed).length };
}

/** "Back to APA": the held rows' values, and only those. */
export function backToGuide(guide: DocStyle): Partial<Pick<PageValues, HeldKey>> {
  const g = pageSetupFor(guide);
  if (!g) return {};
  return { margins: g.margins, lineSpacing: g.lineSpacing, ...(g.pageNumbers.on ? { pageNumbers: { ...g.pageNumbers } } : {}) };
}
