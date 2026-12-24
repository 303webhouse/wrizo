// BEFORE YOU EXPORT, WHAT COMES FROM HER WORLD (EXPORT; Fable, Dec 24, 12:55 am; world-sections-build-brief-dec23.md section 3, picture 12): of the Sections going out, those that build themselves from her Boards.
// How many people are listed, how many events stand on the Page, and how many of those Cards no longer say what they said the day she let them in (a Card that has gone among them; one that only moved on its Board
// is not a changed Card). Each count carries the Section it goes to. Her Map Section counts the places on its picture, and is said to go out as her map stands today (Fable, Dec 24; plan 3.14, rule 7). Pure
// reading: nothing here writes.
import { getJournalEntry } from '../store/persistence';
import { mapCast } from '../store/worldMap';
import { buildsOf, buildsWorld, worldCast, worldTimeline } from '../store/worldSections';
import { changed } from '../store/worldTimeline';

export type WorldCount = 'people' | 'places' | 'events' | 'changed' | 'map';
export interface FromWorld { people: number; places: number; events: number; changed: number; map: number; at: Partial<Record<WorldCount, string>> }

/** `ids`: the Sections going out, in the Doc's order (only their words say who is named). Null: nothing from her world goes. */
export function fromWorld(ids: readonly string[]): FromWorld | null {
  const people = new Set<string>(), events = new Set<string>(), other = new Set<string>(), places = new Set<string>(), at: FromWorld['at'] = {};
  let maps = 0;
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!e || !buildsWorld(e)) continue;
    if (buildsOf(e)!.kind === 'map') {
      const cast = mapCast(e);
      if (!cast) continue;
      maps += 1; at.map ??= id;
      for (const p of cast.wish.places) { places.add(`${p.x},${p.y},${p.name}`); at.places ??= id; }
      continue;
    }
    if (buildsOf(e)!.kind === 'characters') {
      for (const r of worldCast(e, ids)) {
        if (!r.on) continue;
        people.add(r.card); at.people ??= id;
        if (r.changed.length) { other.add(r.card); at.changed ??= id; }
      }
      continue;
    }
    const tl = worldTimeline(e);
    if (!tl) continue;
    for (const r of tl.rows) { events.add(r.card); at.events ??= id; }
    for (const [card, c] of Object.entries(changed(tl.builds, tl.events))) if (c.fields || c.gone) { other.add(card); at.changed ??= id; }
  }
  return people.size || events.size || other.size || maps ? { people: people.size, places: places.size, events: events.size, changed: other.size, map: maps, at } : null;
}
