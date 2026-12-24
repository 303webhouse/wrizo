import type { JournalEntry } from '../types';
import { isTombstoned, liveBoxes, stashedBoxes } from './boxTombstones';
import { castEntries as entriesOf, castOf, castOpen, castText, type CastChoices, type CastEntry, type CastRow } from './cast';
import { deskTerm } from './deskLexicon';
import { getDeletedEntries, getJournalEntries, getJournalEntry } from './persistence';
import { eventsOf, shows, timelineMarkdown, type EventNow, type EventShown, type TimelineBuilds } from './worldTimeline';

// A SECTION FROM HER WORLD (TRUST; Fable, Dec 24: world-sections-build-brief-dec23.md, its section 5 and my tip 0 with his eight lines). Such a Section holds no words of hers: which Board it reads and her
// presses are all it keeps (pageSettings.builds, joined across devices by store/carryBuilds.ts), and its page is worked out when she opens it and when it goes out. Her own words in it always win.

export type WorldKind = 'characters' | 'places' | 'timeline' | 'map' | 'tree' | 'glossary';
/** The two kinds that list her Cards by name (store/cast.ts), and whom each lists. */
export const listsWho = (b: { kind: WorldKind } | null | undefined): 'person' | 'place' | 'word' | null => (b?.kind === 'characters' ? 'person' : b?.kind === 'places' ? 'place' : b?.kind === 'glossary' ? 'word' : null);
export interface Builds {
  kind: WorldKind;
  board: { id: string; at: string };
  /** the order, if not as they first appear */
  order?: { by: 'first' | 'az'; at: string };
  /** whom she let in or took off, by Card; absent: the Page decides */
  cards?: CastChoices;
  /** Edit It Yourself: what showed became her words */
  own?: { v: boolean; at: string };
  /** the timeline's line at its head */
  head?: { v: string; at: string };
  /** the map's: the drawing's look, how it stands, and its title (the brief, section 5) */
  look?: { v: 'ink' | 'board'; at: string };
  stands?: { v: 'upright' | 'turned'; at: string };
  title?: { v: string; at: string };
}
type Sec = Pick<JournalEntry, 'id' | 'text' | 'pageSettings'> & Partial<Pick<JournalEntry, 'projectId' | 'pageType'>>;

export const buildsOf = (e: Partial<Pick<JournalEntry, 'pageSettings'>> | null | undefined): Builds | null => {
  const b = e?.pageSettings?.builds as Builds | undefined;
  return b && typeof b.kind === 'string' && !!b.board?.id ? b : null;
};
/** It builds itself now: no words of hers in it, and she has not taken it over. A Map has no words of its own: its page is a picture (store/worldMap.ts). */
export const buildsWorld = (e: Partial<Sec>): boolean => { const b = buildsOf(e); return !!b && !b.own?.v && !(e.text ?? '').trim(); };

/** The Sections whose words say who is here: the Doc's own, in its order, that go out (`ids` absent: all of them). One that builds itself never counts as saying anything, nor does a script or a board. */
export function saying(e: Sec, ids?: readonly string[]): { id: string; text: string }[] {
  const want = ids ? new Set(ids) : null;
  return getJournalEntries()
    .filter((x) => !!e.projectId && x.projectId === e.projectId && x.id !== e.id && x.pageType !== 'board' && x.pageType !== 'script' && !buildsOf(x) && (!want || want.has(x.id)))
    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0) || (a.createdAt ?? '').localeCompare(b.createdAt ?? ''))
    .map((x) => ({ id: x.id, text: x.text ?? '' }));
}

// the last answer, so a page drawn again asks no second search of her words: a world of 200 over a long book is real work (the brief's own measure)
let last: { key: string; rows: CastRow[] } | null = null;
/** Who the Section lists, by its Board; nothing where the Board is gone. */
export function worldCast(e: Sec, ids?: readonly string[]): CastRow[] {
  const b = buildsOf(e), who = listsWho(b), standing = b && who ? getJournalEntry(b.board.id) : null;
  // a Board in the Trash: what she let in stays on the page, and each row says so (the brief, section 5)
  const board = standing ?? (b && who ? getDeletedEntries().find((x) => x.id === b.board.id) ?? null : null);
  if (!b || !who || !board) return [];
  const live = liveBoxes(board.boxes), sections = saying(e, ids);
  // her Cards in the Trash are read for their names alone, so that what she let in of one can stay
  const away = stashedBoxes(board.boxes).filter(isTombstoned).map((x) => ({ ...x, deletedAt: undefined }));
  const boxes = [...live, ...away], trashed = new Set((standing ? away : boxes).map((x) => x.id));
  // the Boards her Cards' links reach (a House may stand on another)
  const linked = [...new Set(boxes.flatMap((x) => Object.values(x.fields ?? {}).flatMap((v) => (v && typeof v === 'object' && typeof (v as { e?: unknown }).e === 'string' ? [(v as { e: string }).e] : []))))]
    .filter((id) => id !== board.id).flatMap((id) => { const x = getJournalEntry(id); return x?.pageType === 'board' ? [{ id, name: '', boxes: liveBoxes(x.boxes) }] : []; });
  const key = JSON.stringify([e.id, b, boxes, [...trashed], linked, sections]);
  if (last?.key === key) return last.rows;
  const rows = castOf({ id: board.id, name: '', boxes }, sections, b.cards, [{ id: board.id, name: '', boxes }, ...linked], trashed, who);
  if (b.order?.by === 'az' || who === 'word') rows.sort((x, y) => x.shown.localeCompare(y.shown));   // a Glossary is A to Z, always
  last = { key, rows };
  return rows;
}
/** A timeline Section as it is now (store/worldTimeline.ts): her Board's events today (none where the Board is gone or in the Trash), and what stands on the page. */
export function worldTimeline(e: Sec): { builds: TimelineBuilds; events: EventNow[]; rows: EventShown[] } | null {
  const b = buildsOf(e);
  if (b?.kind !== 'timeline') return null;
  const builds = b as unknown as TimelineBuilds, board = getJournalEntry(b.board.id);
  const events = board && !board.deletedAt ? eventsOf(liveBoxes(board.boxes), { event: deskTerm('eventKind'), when: deskTerm('eventFieldWhen') }) : [];
  return { builds, events, rows: shows(builds, events) };
}
/** THE SECTION PERSON BY PERSON, FOR A PAGE OR A FILE THAT SETS A PICTURE BESIDE A NAME (Publish, Word, PDF): each listed one's lines and their portrait's file. Null: names alone, or not a Characters Section. */
export function castEntries(e: Sec, ids?: readonly string[]): CastEntry[] | null {
  if (!listsWho(buildsOf(e))) return null;
  const rows = worldCast(e, ids);
  return castOpen(rows) ? entriesOf(rows, (k) => deskTerm(k)) : null;
}
/** The words the Section stands as: characters (store/cast.ts castText: names alone centred; with anything let in, at the left) or the timeline's (store/worldTimeline.ts). */
export const worldText = (e: Sec, ids?: readonly string[]): string => {
  const tl = worldTimeline(e);
  return tl ? timelineMarkdown(tl.builds, tl.events) : castText(worldCast(e, ids), (k) => deskTerm(k));
};
