// WHAT A SCRIPT'S NAMES TAB SHOWS (TUTOR-B; Fable, Dec 22, 7:26 pm). Pure: SCRIPT's engine (store/scriptNames.ts) counts; this orders the rows and finds each name's places, by the same two keys.
// Characters by most speeches, places by most scenes; equal counts keep the order she met them (a stable sort).
import { characterKey, locationKey, scriptNames } from '../store/scriptNames';
import type { ScriptEl } from '../types';

export interface NamePlace { section: string; element: string; order: number }
export interface NameRow { name: string; scenes: number; speeches: number; places: NamePlace[] }
export interface NamesView { characters: NameRow[]; locations: NameRow[]; order: ReadonlyMap<string, number> }

const key = (section: string, element: string): string => `${section} ${element}`;
const add = (map: Map<string, NamePlace[]>, name: string, place: NamePlace): void => { const list = map.get(name); if (list) list.push(place); else map.set(name, [place]); };

export function namesView(sections: readonly { id: string; elements: readonly ScriptEl[] }[]): NamesView {
  const names = scriptNames(sections);
  const order = new Map<string, number>();
  const cues = new Map<string, NamePlace[]>();
  const headings = new Map<string, NamePlace[]>();
  let n = 0;
  for (const s of sections) {
    for (const el of s.elements) {
      order.set(key(s.id, el.id), n);
      const name = el.t === 'character' ? characterKey(el.text) : el.t === 'scene' ? locationKey(el.text) : '';
      if (name) add(el.t === 'character' ? cues : headings, name, { section: s.id, element: el.id, order: n });
      n += 1;
    }
  }
  const characters = names.characters.map((c) => ({ name: c.name, scenes: c.scenes.length, speeches: c.speeches.length, places: cues.get(c.name) ?? [] })).sort((a, b) => b.speeches - a.speeches);
  const locations = names.locations.map((l) => ({ name: l.name, scenes: l.scenes.length, speeches: 0, places: headings.get(l.name) ?? [] })).sort((a, b) => b.scenes - a.scenes);
  return { characters, locations, order };
}

/** The next place this name stands after where she is, round to the start. */
export function nextPlace(places: readonly NamePlace[], order: ReadonlyMap<string, number>, here: { section: string; element: string } | null): NamePlace | null {
  const at = here ? order.get(key(here.section, here.element)) ?? -1 : -1;
  return places.find((p) => p.order > at) ?? places[0] ?? null;
}
