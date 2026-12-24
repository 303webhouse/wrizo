import type { JournalEntry } from '../types';
import { liveBoxes } from './boxTombstones';
import { castOf, castText, type CastChoices, type CastRow } from './cast';
import { deskTerm } from './deskLexicon';
import { getJournalEntries, getJournalEntry } from './persistence';

// A SECTION FROM HER WORLD (TRUST; Fable, Dec 24: world-sections-build-brief-dec23.md, its section 5 and my tip 0 with his eight lines). Such a Section holds no words of hers: which Board it reads and her
// presses are all it keeps (pageSettings.builds, joined across devices by store/carryBuilds.ts), and its page is worked out when she opens it and when it goes out. Her own words in it always win.

export type WorldKind = 'characters' | 'timeline' | 'map';
export interface Builds {
  kind: WorldKind;
  board: { id: string; at: string };
  /** the order, if not as they first appear */
  order?: { by: 'first' | 'az'; at: string };
  /** whom she let in or took off, by Card; absent: the Page decides */
  cards?: CastChoices;
  /** Edit It Yourself: what showed became her words */
  own?: { v: boolean; at: string };
}
type Sec = Pick<JournalEntry, 'id' | 'text' | 'pageSettings'> & Partial<Pick<JournalEntry, 'projectId' | 'pageType'>>;

export const buildsOf = (e: Partial<Pick<JournalEntry, 'pageSettings'>> | null | undefined): Builds | null => {
  const b = e?.pageSettings?.builds as Builds | undefined;
  return b && typeof b.kind === 'string' && !!b.board?.id ? b : null;
};
/** It builds itself now: the characters kind (the others come with their tips), no words of hers in it, and she has not taken it over. */
export const buildsWorld = (e: Partial<Sec>): boolean => { const b = buildsOf(e); return !!b && b.kind === 'characters' && !b.own?.v && !(e.text ?? '').trim(); };

/** The Sections whose words say who is here: the Doc's own, in its order, that go out (`ids` absent: all of them). One that builds itself never counts as saying anything, nor does a script or a board. */
function saying(e: Sec, ids?: readonly string[]): { id: string; text: string }[] {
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
  const b = buildsOf(e), board = b ? getJournalEntry(b.board.id) : null;
  if (!b || !board) return [];
  const boxes = liveBoxes(board.boxes), sections = saying(e, ids);
  // the Boards her Cards' links reach (a House may stand on another)
  const linked = [...new Set(boxes.flatMap((x) => Object.values(x.fields ?? {}).flatMap((v) => (v && typeof v === 'object' && typeof (v as { e?: unknown }).e === 'string' ? [(v as { e: string }).e] : []))))]
    .filter((id) => id !== board.id).flatMap((id) => { const x = getJournalEntry(id); return x?.pageType === 'board' ? [{ id, name: '', boxes: liveBoxes(x.boxes) }] : []; });
  const key = JSON.stringify([e.id, b, boxes, linked, sections]);
  if (last?.key === key) return last.rows;
  const rows = castOf({ id: board.id, name: '', boxes }, sections, b.cards, [{ id: board.id, name: '', boxes }, ...linked]);
  if (b.order?.by === 'az') rows.sort((x, y) => x.shown.localeCompare(y.shown));
  last = { key, rows };
  return rows;
}
/** The words the Section stands as (store/cast.ts castText): names alone centred; with anything let in, at the left. */
export const worldText = (e: Sec, ids?: readonly string[]): string => castText(worldCast(e, ids), (k) => deskTerm(k));
