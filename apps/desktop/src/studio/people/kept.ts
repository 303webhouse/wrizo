// A KEPT PERSON, PAINTED (INK, Dec 24; Fable's 1:16 am: "the colors are three names, not nine: the set, the skin, the hair"). PURE. The store (store/keptPerson.ts) keeps three names and the seven part names and imports no table; THIS side, which the tray and the
// Card's own drawing load lazily, turns them into the colours a person is drawn with and back.
import type { CardValue } from '../../types';
import { keptOf, keptValue, type KeptColours } from '../../store/keptPerson';
import { coloursOfSet, setNameOf, type Palettes } from './colours';
import { PALETTES } from './palettes';
import type { Person } from './types';

/** the three colours of a person as she stands: the name of her set, her skin, her hair; null in black, or when her colours are no set of the table (then she is kept in black rather than in colours that could not be told back) */
export function keptColoursOf(p: Person, pal: Palettes = PALETTES): KeptColours | null {
  const c = p.colours, set = c ? setNameOf(p, pal) : '';
  return c && set && typeof c.skin === 'string' && typeof c.hair === 'string' ? { set, skin: c.skin, hair: c.hair } : null;
}
/** the value a press on Keep saves for her */
export const keepValue = (p: Person, pal: Palettes = PALETTES): CardValue => keptValue(p, keptColoursOf(p, pal));
/** the person a Portrait keeps, drawn: her set's seven colours with her skin and her hair; black when the set is not in this copy's table (an older copy; a set that is new) */
export function personOfKept(v: unknown, pal: Palettes = PALETTES): Person | null {
  const k = keptOf(v);
  if (!k) return null;
  const { colours, ...rest } = k, set = colours ? pal.sets.find((q) => q.name === colours.set) : undefined;
  return set && colours ? { ...rest, colours: { ...coloursOfSet(set), skin: colours.skin, hair: colours.hair } } : (rest as Person);
}
