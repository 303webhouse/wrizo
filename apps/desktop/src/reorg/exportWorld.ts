// BEFORE YOU EXPORT, WHAT COMES FROM HER WORLD (EXPORT; Fable, Dec 24, 12:55 am; world-sections-build-brief-dec23.md section 3, picture 12): of the Sections going out, those that build themselves from her Boards.
// How many people are listed, how many of her Words stand in a Glossary, how many events stand on the Page, and how many of those Cards no longer say what they said the day she let them in (a Card that has gone among them; one that only moved on its Board
// is not a changed Card). Each count carries the Section it goes to. Her Map Section counts the places on its picture, and is said to go out as her map stands today (Fable, Dec 24; plan 3.14, rule 7). A Places
// Section's places are counted with them, and her Family Tree's people with the people. Pure reading: nothing here writes.
import { getJournalEntry } from '../store/persistence';
import { treeCast } from '../store/familyTree';
import { mapCast } from '../store/worldMap';
import { buildsOf, buildsWorld, listsWho, worldCast, worldTimeline } from '../store/worldSections';
import { changed } from '../store/worldTimeline';

export type WorldCount = 'people' | 'places' | 'words' | 'events' | 'changed' | 'map';
export interface FromWorld { people: number; places: number; words: number; events: number; changed: number; map: number; at: Partial<Record<WorldCount, string>> }

const named = (name: string): string => name.trim().toLocaleLowerCase();   // a place counts once, on the Map and in the list (one with no name counts as itself)

/** `ids`: the Sections going out, in the Doc's order (only their words say who is named). Null: nothing from her world goes. */
export function fromWorld(ids: readonly string[]): FromWorld | null {
  const people = new Set<string>(), words = new Set<string>(), events = new Set<string>(), other = new Set<string>(), places = new Set<string>(), at: FromWorld['at'] = {};
  let maps = 0;
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!e || !buildsWorld(e)) continue;
    if (buildsOf(e)!.kind === 'map') {
      const cast = mapCast(e);
      if (!cast) continue;
      maps += 1; at.map ??= id;
      for (const p of cast.wish.places) { places.add(named(p.name) || `${p.x},${p.y}`); at.places ??= id; }
      continue;
    }
    const who = listsWho(buildsOf(e));
    if (who) {
      for (const r of worldCast(e, ids)) {
        if (!r.on) continue;
        if (who === 'person') { people.add(r.card); at.people ??= id; } else if (who === 'word') { words.add(r.card); at.words ??= id; } else { places.add(named(r.name) || r.card); at.places ??= id; }
        if (r.changed.length) { other.add(r.card); at.changed ??= id; }
      }
      continue;
    }
    if (buildsOf(e)!.kind === 'tree') {
      for (const s of treeCast(e)?.seats ?? []) { people.add(s.card); at.people ??= id; }
      continue;
    }
    const tl = worldTimeline(e);
    if (!tl) continue;
    for (const r of tl.rows) { events.add(r.card); at.events ??= id; }
    for (const [card, c] of Object.entries(changed(tl.builds, tl.events))) if (c.fields || c.gone) { other.add(card); at.changed ??= id; }
  }
  return people.size || places.size || words.size || events.size || other.size || maps ? { people: people.size, places: places.size, words: words.size, events: events.size, changed: other.size, map: maps, at } : null;
}
