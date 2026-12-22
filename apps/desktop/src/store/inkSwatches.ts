// THE INK TAB'S SWATCHES, THE PURE PART (Nick's Flux review, Dec 21; Fable 3:35, 3:39, 3:42 and 3:48 pm, I2a). Nothing here imports anything: the lists, the cap, the two built-in rows and the rules for
// adding, removing, bringing in and merging, so a browserless check can transpile it and run it (scripts/harness/ink-swatches-unit-dec21.mjs).
//   MINE     her own colours, kept with her Project (docSettings.swatches) or, for a Page on the Shelf, with the Shelf (its board-meta box): store/inkSwatchHome.ts. `{ id, hex, name?, at, gone? }`:
//            a delete is a stamp (`gone`), never a removal, so a later merge can tell "deleted here" from "never seen here".
//   MERGE    `mergeSwatches` unions two lists by id, the newer `at` winning. It is wired to NOTHING in I2a (the two sync hooks are I2b, their own tip, read line by line).
//   BUILT-IN the palette and the grey scale are the same in every Project and are saved nowhere.
export interface Swatch { id: string; hex: string; name?: string; at: string; gone?: boolean }

/** At 24 the "+" says so in words and nothing is dropped for her (Fable, Dec 21, 3:48 pm, question 2). */
export const SWATCH_CAP = 24;

/** The primaries and secondaries, with brown and pink: eight, drawn so each can be told from its neighbours and from the row on Flux's dark page and on Arbor's light page. */
export const PALETTE: readonly string[] = ['#D83A34', '#F08A24', '#F2C230', '#3F9B4B', '#2D7FD3', '#7C4DBB', '#8A5A3C', '#E56FA6'];
/** White to black in eight steps. */
export const GREYS: readonly string[] = ['#FFFFFF', '#DCDCDC', '#B8B8B8', '#949494', '#707070', '#4C4C4C', '#282828', '#000000'];

export const HEX = /^#[0-9A-Fa-f]{6}$/;
const isSwatch = (v: unknown): v is Swatch => {
  const s = v as Swatch | null;
  return !!s && typeof s === 'object' && typeof s.id === 'string' && s.id.length > 0 && typeof s.hex === 'string' && HEX.test(s.hex) && typeof s.at === 'string';
};

/** A stored list read safely: anything that is not a swatch is dropped, a value that is not a list is an empty list, the colour is upper-cased, a name is kept only if it is words. */
export function readSwatches(v: unknown): Swatch[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Swatch[] = [];
  for (const x of v) {
    if (!isSwatch(x) || seen.has(x.id)) continue;
    seen.add(x.id);
    const s: Swatch = { id: x.id, hex: x.hex.toUpperCase(), at: x.at };
    if (typeof x.name === 'string' && x.name.trim()) s.name = x.name.trim().slice(0, 40);
    if (x.gone === true) s.gone = true;
    out.push(s);
  }
  return out;
}

/** The ones she can see and use, in the order she made them. */
export const live = (list: readonly Swatch[]): Swatch[] => list.filter((s) => !s.gone);
export const atCap = (list: readonly Swatch[]): boolean => live(list).length >= SWATCH_CAP;

/** One more swatch. The same list back (the same array) when the colour is not a colour, the list is full, or she already has that colour. */
export function addSwatch(list: readonly Swatch[], hex: string, id: string, at: string, name?: string): Swatch[] {
  if (!HEX.test(hex) || atCap(list)) return list as Swatch[];
  const up = hex.toUpperCase();
  if (live(list).some((s) => s.hex === up)) return list as Swatch[];
  const s: Swatch = { id, hex: up, at };
  if (name && name.trim()) s.name = name.trim().slice(0, 40);
  return [...list, s];
}

/** A removed swatch stays in the list as a stamp, so a merge with a device that has not heard of it does not bring it back. */
export function removeSwatch(list: readonly Swatch[], id: string, at: string): Swatch[] {
  const had = list.find((s) => s.id === id && !s.gone);
  if (!had) return list as Swatch[];
  return list.map((s) => (s.id === id ? { ...s, gone: true, at } : s));
}

/** Her colours from another home, as this home's own: new ids, this moment's stamp, the cap and her existing colours respected. `ids` = which ones (absent = all). Returns the new list and how many came in. */
export function bringIn(list: readonly Swatch[], other: readonly Swatch[], ids: readonly string[] | null, newId: () => string, at: string): { list: Swatch[]; added: number } {
  let next = list as Swatch[];
  let added = 0;
  for (const s of live(other)) {
    if (ids && !ids.includes(s.id)) continue;
    const grown = addSwatch(next, s.hex, newId(), at, s.name);
    if (grown !== next) { next = grown; added += 1; }
  }
  return { list: next, added };
}

/** Two lists of one home, made apart: every swatch from either side, and for one id the newer stamp wins (a tie goes to the delete). Order: the first list's, then the second's new ones. Pure; I2b wires it. */
export function mergeSwatches(a: readonly Swatch[], b: readonly Swatch[]): Swatch[] {
  const out = new Map<string, Swatch>();
  for (const s of [...a, ...b]) {
    const had = out.get(s.id);
    if (!had || s.at > had.at || (s.at === had.at && s.gone && !had.gone)) out.set(s.id, s);
  }
  return [...out.values()];
}
