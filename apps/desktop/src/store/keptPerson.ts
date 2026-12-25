// A KEPT PERSON (INK; Nick, Dec 24, 12:45 am: "Yes. ... since we have it built, we should keep it."; Fable's order of 12:46). PURE. A Person Card's Portrait is one thing: a picture of hers (a link to a picture Card) or a person kept from the
// Silhouettes tray. A kept person is saved in the Portrait's own slot (`card.fields[portrait]`), as { e: '', sil: { v: 1, face, hair, beard, hat, build, clothes, item, flip?, colours?: { set, skin, hair } } }: the seven names, the THREE
// colours she had (Fable, 1:16 am: the set, which is one of the 36 sets' own names; the skin; the hair; none at all in black), which way she faces, and NOTHING else (no picture, no seed, no line of twelve, no count, no list of whom she looked at). Two devices join it as they join any value of a Card: the whole value, the newer press winning.
// The sets' table (studio/people/palettes.json) is frozen from Dec 24 as the parts' is: a set that changes gets a new name (silhouettes-dec23 F3). `e` is an empty string so that every older copy, which looks for a link (`v.e === boardId`), finds a link to nowhere: it shows the initial and keeps the value whole. A part's name never means another shape (the frozen table).
// EVERY reader of a Card's values asks `isKept` and passes it by: a kept person is not words, not a link, not a count, and is in no file but one: her Folder of Notes carries it in that person's note,
// and the import reads it back from there (Nick, Dec 24, 1:54 pm; store/worldFolder.ts).
import type { CardValue } from '../types';
import type { Person } from '../studio/people/types';

/** the three colours a kept person has: the NAME of one of the sets, and the skin and the hair */
export interface KeptColours { set: string; skin: string; hair: string }
export type KeptNames = Omit<Person, 'colours'> & { colours?: KeptColours };

export const KEPT_VERSION = 1;
const PARTS = ['face', 'hair', 'beard', 'hat', 'build', 'clothes', 'item'] as const;
const HEX = /^#[0-9A-Fa-f]{6}$/;

/** is this value a kept person (of any version: an older or newer copy's is passed by and kept whole just the same) */
export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && (held((v as { sil?: unknown }).sil) || held((v as { p3?: unknown }).p3));
const held = (x: unknown): boolean => typeof x === 'object' && x !== null;

/** PEOPLE IN 3D (Nick, Dec 24): the same slot can keep a person as `p3`: a version and one list of whole numbers (studio/person3d/numbers.ts reads it). Null where it keeps no such person. */
export const figureNumbers = (v: unknown): number[] | null => {
  const p = (v as { p3?: { v?: unknown; n?: unknown } } | null | undefined)?.p3;
  return isKept(v) && p && p.v === 1 && Array.isArray(p.n) && p.n.length > 0 && p.n.every((x) => Number.isInteger(x)) ? (p.n as number[]) : null;
};

/** the value to save for a person she kept: exactly her seven names, her way, and her three colours (when she has them: the tray names the set she has pressed) */
export function keptValue(p: Omit<Person, 'colours'>, colours?: KeptColours | null): CardValue {
  const sil: Record<string, unknown> = { v: KEPT_VERSION };
  for (const k of PARTS) sil[k] = String(p[k] ?? 'none').slice(0, 40);
  if (p.flip) sil.flip = true;
  if (colours && validSet(colours.set) && HEX.test(colours.skin) && HEX.test(colours.hair)) sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair };
  return { e: '', sil };
}
const validSet = (x: unknown): x is string => typeof x === 'string' && !!x.trim() && x.length <= 40;

/** the person a value keeps, or null: not a kept person, a version this copy does not know, or names that are not names (it then shows the initial, and the value is left alone). Her colours are the three names; the studio/people side turns them into paint */
export function keptOf(v: unknown): KeptNames | null {
  if (!isKept(v)) return null;
  const s = (v as { sil?: Record<string, unknown> }).sil;
  if (!held(s)) return null;   // a person kept another way (in 3D)
  if (s.v !== KEPT_VERSION) return null;
  const out: Record<string, unknown> = {};
  for (const k of PARTS) { const x = s[k]; if (typeof x !== 'string' || !x || x.length > 40) return null; out[k] = x; }
  if (s.flip === true) out.flip = true;
  const c = s.colours as Record<string, unknown> | undefined;
  if (c && typeof c === 'object' && validSet(c.set) && typeof c.skin === 'string' && HEX.test(c.skin) && typeof c.hair === 'string' && HEX.test(c.hair)) out.colours = { set: c.set, skin: c.skin, hair: c.hair };
  return out as unknown as KeptNames;
}
