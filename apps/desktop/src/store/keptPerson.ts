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

/** is this value a kept person (of any version: an older or newer copy's is passed by and kept whole just the same). `p3` is a person once kept in 3D (Dec 24 to 25; the code is on the branch
 * ink/shelf-people-3d): nothing draws her now, she stands as her initial does, and the value stays in her Card untouched */
export const isKept = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && (held((v as { sil?: unknown }).sil) || held((v as { face?: unknown }).face) || held((v as { p3?: unknown }).p3));
const held = (x: unknown): boolean => typeof x === 'object' && x !== null;


/** the value to save for a person she kept: exactly her seven names, her way, and her three colours (when she has them: the tray names the set she has pressed) */
export function keptValue(p: Omit<Person, 'colours'>, colours?: KeptColours | null): CardValue {
  const sil: Record<string, unknown> = { v: KEPT_VERSION };
  for (const k of PARTS) sil[k] = String(p[k] ?? 'none').slice(0, 40);
  if (p.flip) sil.flip = true;
  if (colours && validSet(colours.set) && HEX.test(colours.skin) && HEX.test(colours.hair)) sil.colours = { set: colours.set, skin: colours.skin, hair: colours.hair };
  return { e: '', sil };
}
const validSet = (x: unknown): x is string => typeof x === 'string' && !!x.trim() && x.length <= 40;

// A FACE (INK; Fable's cast\brief.md, sections 5 and 6; Nick, Dec 26: age, build and mood too). { e: '', face: { v: 1, head, hair, hairInk, beard, brows, eyes, iris, nose, mouth, ear, skin, coat, top, bottom, shoes, held,
// pose, posture, chair, extras, age, weight, mood } }: the names of the parts and their colors (the eyes' color is `iris`), the clothes of the whole figure among them, age and build as numbers, the mood's name. A part worn
// as none (no coat, clean shaven, nothing in the hand) is written as null, since a part left out takes the drawing's own default. NOTHING else: no picture, no seed, no roll, no light, no height, and never how they are
// drawn (the hand may change and everybody is redrawn). Which names this copy can draw is the drawing hand's to say (studio/faces/faceBitmap.ts): this file stays without the engine, which is never in the first one.
export const FACE_VERSION = 1;
/** HOW SOMEBODY STANDS OR SITS (pose, posture, chair): NOT YET ASKED (Fable, Dec 26, 10:09 pm: his yes covers the parts' names, their colors, which way they face, age, build and mood, and nothing more; Nick is asked).
 *  If no yes has come at the join: this one word becomes false, and the three leave what is kept, the window's words and the throws, so nothing is offered that would not be kept. */
export const STANCE_KEPT: boolean = false;
export const STANCE = ['pose', 'posture', 'chair'] as const;
// (the peoples of The Road, L131: six fields more, names of parts like the rest; a person without them is human)
export const FACE_PARTS = ['people', 'horns', 'tusks', 'fins', 'fur', 'furInk', 'head', 'hair', 'hairInk', 'beard', 'brows', 'eyes', 'iris', 'nose', 'mouth', 'ear', 'skin', 'coat', 'top', 'bottom', 'shoes', 'held', ...(STANCE_KEPT ? STANCE : []), 'mood'] as const;
export const MAY_BE_NONE = new Set<string>(['beard', 'mood', 'coat', 'top', 'held', 'chair']);
export type KeptFace = { [k: string]: unknown; extras: string[]; age: number; weight: number };
const name = (x: unknown): x is string => typeof x === 'string' && !!x && x.length <= 40;
const num = (x: unknown, low: number, high: number, else_: number): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(high, Math.max(low, x)) : else_);
const extrasOf = (x: unknown): string[] => (Array.isArray(x) ? x.filter(name).slice(0, 12) : []);

/** the value to save for a face she kept */
export function faceValue(who: Record<string, unknown>): CardValue {
  const face: Record<string, unknown> = { v: FACE_VERSION };
  for (const k of FACE_PARTS) { const x = who[k]; if (name(x)) face[k] = x; else if (x === null && MAY_BE_NONE.has(k)) face[k] = null; }
  face.extras = extrasOf(who.extras);
  face.age = num(who.age, 0, 1, 0.5);
  face.weight = num(who.weight, -1, 1, 0);
  return { e: '', face };
}

/** the face a value keeps, or null: not a face, or a version this copy does not know (it then shows the initial, and the value is left alone) */
export function faceOf(v: unknown): KeptFace | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const s = (v as { face?: Record<string, unknown> }).face;
  if (!held(s) || s.v !== FACE_VERSION || !name(s.head)) return null;
  const out: Record<string, unknown> = {};
  for (const k of FACE_PARTS) { const x = s[k]; if (name(x)) out[k] = x; else if (x === null && MAY_BE_NONE.has(k)) out[k] = null; }
  return { ...out, extras: extrasOf(s.extras), age: num(s.age, 0, 1, 0.5), weight: num(s.weight, -1, 1, 0) };
}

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
