// SILHOUETTES: COLOURS AS STATE (INK, Dec 23; Fable's 10:06 pm box and the Wrizors' trial, people-round-2/roll-a-cast.html `paint`). PURE. Black is the start; colour is a press. A person's colours come from her own world: a set of clothes of a world she belongs to, a skin from `skin` (a being's skin for
// nearly half of the elves, the tusked, the horned and the grey), her hair from the first ten (a bright one now and then, where the world allows it). Each can be pressed. A colour belongs to the person, never to the line, and a kept person (if Keep is ever allowed) saves exactly what is in `Person.colours`.
import { dice } from './throw';
import { SHAPES } from './shapes';
import { WORLDS, type Colours, type Person, type ShapeSet } from './types';

/** one set of clothes: a name, the worlds it belongs to, and the colour of each stretch of cloth */
export interface ColourSet { name: string; worlds: string; main: string; second: string; trim: string; leather: string; metal: string; item: string; hat: string }
export interface Palettes { skin: string[]; beings: string[]; hair: string[]; sets: ColourSet[] }

/** faces whose bare skin may be a being's: 'nearly half of the elves, tusked, horned and star visitors' */
const BEINGS = ['tusks', 'horned', 'greyface', 'longear'];
/** hair that is not natural (the last six) comes now and then, only where these worlds allow it: capes, science fiction, after the end, today, folk tales, fantasy */
const BRIGHT = 'cstrfk';
const PARTS = ['face', 'hair', 'beard', 'hat', 'clothes', 'item'] as const;

/** the worlds a person belongs to: every one of the thirteen that all of her parts are of (and that she pressed, when she pressed any) */
export function worldsOf(p: Person, pressed: string | null = null, s: ShapeSet = SHAPES): string {
  const parts = PARTS.map((k) => { const id = p[k]; return id === 'none' ? undefined : (s[({ face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' } as const)[k]] as Record<string, { world: string }>)[id]; }).filter(Boolean) as { world: string }[];
  return [...WORLDS].filter((w) => parts.every((q) => q.world.includes(w)) && (!pressed || pressed.includes(w))).join('');
}
/** the sets that belong to any of these worlds (all of them, when she has none) */
export const setsFor = (pal: Palettes, w: string): ColourSet[] => { const l = pal.sets.filter((q) => [...w].some((x) => q.worlds.includes(x))); return l.length ? l : pal.sets; };
/** a set's colours, as the roles they paint (the name and worlds are not colours) */
export const coloursOfSet = ({ main, second, trim, leather, metal, item, hat }: ColourSet): Colours => ({ main, second, trim, leather, metal, item, hat });

/** the colours of one person, thrown: the same dice, the same colours */
export function paint(p: Person, rnd: () => number, pal: Palettes, pressed: string | null = null, s: ShapeSet = SHAPES): Colours {
  const pick = <T,>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)], w = worldsOf(p, pressed, s);
  const set = pick(setsFor(pal, w)), odd = !!s.faces[p.face]?.beast && BEINGS.includes(p.face) && rnd() < .45;
  const skin = odd ? pick(pal.beings) : pick(pal.skin), bright = rnd() < .12 && [...w].some((x) => BRIGHT.includes(x));
  return { ...coloursOfSet(set), skin, hair: bright ? pick(pal.hair.slice(10)) : pick(pal.hair.slice(0, 10)) };
}
/** a line of people, each with her own colours (the dice are of the seed, kept apart from the throw's own) */
export function paintLine(people: Person[], seed: number, pal: Palettes, pressed: string | null = null, s: ShapeSet = SHAPES): Person[] {
  const rnd = dice((seed ^ 0x9E3779B9) >>> 0);
  return people.map((p) => ({ ...p, colours: paint(p, rnd, pal, pressed, s) }));
}
/** the same person without her colours (black) */
export const blackOf = (p: Person): Person => { const { colours: _c, ...rest } = p; return rest as Person; };

/** a press on a set of clothes, on a skin or on a hair: that stretch of colour changes and nothing else does */
export type Press = { set: number } | { skin: string } | { hair: string };
export function pressed(p: Person, press: Press, pal: Palettes): Person {
  const now = p.colours ?? {};
  if ('set' in press) { const q = pal.sets[press.set]; return q ? { ...p, colours: { ...now, ...coloursOfSet(q) } } : p; }
  if ('skin' in press) return { ...p, colours: { ...now, skin: press.skin } };
  return { ...p, colours: { ...now, hair: press.hair } };
}
/** the name of the set whose colours she has now, or '' (the one to show pressed) */
export const setNameOf = (p: Person, pal: Palettes): string => { const c = p.colours; return (c && pal.sets.find((q) => (['main', 'second', 'trim', 'leather', 'metal', 'item', 'hat'] as const).every((r) => c[r] === q[r]))?.name) || ''; };
