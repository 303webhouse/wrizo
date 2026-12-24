import type { CardChoice, CastRow, Part } from './cast';
import type { Builds } from './worldSections';

// HER PRESSES ON A CHARACTERS SECTION (TRUST; Fable, Dec 24; the brief's sections 2 and 5, and his eight lines' seventh): each is stamped, so two devices keep the newer (store/carryBuilds.ts). There is no
// "all" saved: a press for everyone writes each listed person's own, and its button is on when all of them have it. A word is held as it stood when she let it in. Pure.

const put = (b: Builds, card: string, next: (c: CardChoice) => CardChoice): Builds => ({ ...b, cards: { ...b.cards, [card]: next(b.cards?.[card] ?? {}) } });

/** Lets one part of one person in, or leaves it out again; her held words are kept either way. */
export function pressOne(b: Builds, row: CastRow, part: Part, on: boolean, at: string): Builds {
  return put(b, row.card, (c) => ({ ...c, show: { ...c.show, [part]: { on, at } }, ...(on && part !== 'portrait' && !c.held?.[part] ? { held: { ...c.held, [part]: { mine: row.facts[part], at } } } : {}) }));   // a picture follows the Board: nothing held
}
/** The same for everyone listed now. */
export const pressAll = (b: Builds, rows: readonly CastRow[], part: Part, on: boolean, at: string): Builds => rows.filter((r) => r.on).reduce((made, r) => pressOne(made, r, part, on, at), b);
export const allHave = (rows: readonly CastRow[], part: Part): boolean => { const listed = rows.filter((r) => r.on); return listed.length > 0 && listed.every((r) => r.show[part]); };
/** Her own words for it, as she trimmed or wrote them. */
export const holdWords = (b: Builds, row: CastRow, part: Part, mine: string, at: string): Builds =>
  put(b, row.card, (c) => ({ ...c, held: { ...c.held, [part]: { mine, ...(row.facts[part] !== mine ? { was: row.facts[part] } : {}), at } } }));
/** Card Changed, and she takes what the Card says now. */
export const takeIt = (b: Builds, row: CastRow, part: Part, at: string): Builds => put(b, row.card, (c) => ({ ...c, held: { ...c.held, [part]: { mine: row.facts[part], at } } }));
