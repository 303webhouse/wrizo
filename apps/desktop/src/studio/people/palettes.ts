// SILHOUETTES: THE COLOURS A PERSON MAY HAVE (INK, Dec 23; the Wrizors' palettes.json: 18 skins, 10 for beings who are not people, 16 hairs, 36 sets of clothes with their worlds). Data only; the pressing and the throwing of colours is colours.ts.
import data from './palettes.json';
import type { Palettes } from './colours';
export const PALETTES = data as unknown as Palettes;
