// A KEPT PERSON, PAINTED (INK, Dec 24; Fable's 1:16 am: "the colors are three names, not nine: the set, the skin, the hair"). PURE. The store (store/keptPerson.ts) keeps three names and the seven part names and imports no table; THIS side, which the tray and the
// Card's own drawing load lazily, turns them into the colours a person is drawn with and back.
import type { CardValue } from '../../types';
import { keptOf, keptValue, type KeptColours } from '../../store/keptPerson';
import { coloursOfSet, setNameOf, type Palettes } from './colours';
import { PALETTES } from './palettes';
import { SHAPES } from './shapes';
import type { Person } from './types';

/** the three colours of a person as she stands: the name of her set, her skin, her hair; null in black, or when her colours are no set of the table (then she is kept in black rather than in colours that could not be told back) */
export function keptColoursOf(p: Person, pal: Palettes = PALETTES): KeptColours | null {
  const c = p.colours, set = c ? setNameOf(p, pal) : '';
  return c && set && typeof c.skin === 'string' && typeof c.hair === 'string' ? { set, skin: c.skin, hair: c.hair } : null;
}
/** the value a press on Keep saves for her */
export const keepValue = (p: Person, pal: Palettes = PALETTES): CardValue => keptValue(p, keptColoursOf(p, pal));
/** whether this copy has a shape for every part she is made of: a newer release may have kept a part that is not here yet, and drawing her from the rest would stop the screen she is on */
const has = (table: object, name: string | undefined): boolean => !!name && Object.prototype.hasOwnProperty.call(table, name);
const drawable = (p: Person): boolean => has(SHAPES.faces, p.face) && has(SHAPES.builds, p.build) && (p.clothes === 'body' || has(SHAPES.clothes, p.clothes))
  && ([[SHAPES.hair, p.hair], [SHAPES.beards, p.beard], [SHAPES.hats, p.hat], [SHAPES.items, p.item]] as const).every(([table, name]) => !name || name === 'none' || has(table, name));

/** the person a Portrait keeps, drawn: her set's seven colours with her skin and her hair; black when the set is not in this copy's table (an older copy; a set that is new) */
export function personOfKept(v: unknown, pal: Palettes = PALETTES): Person | null {
  const k = keptOf(v);
  if (!k || !drawable(k as Person)) return null;   // her initial stands, and the value is left alone
  const { colours, ...rest } = k, set = colours ? pal.sets.find((q) => q.name === colours.set) : undefined;
  return set && colours ? { ...rest, colours: { ...coloursOfSet(set), skin: colours.skin, hair: colours.hair } } : (rest as Person);
}
