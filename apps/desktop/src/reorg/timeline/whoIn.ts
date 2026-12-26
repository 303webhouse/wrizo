// WHO IS IN AN EVENT (Fable, Dec 26). The people of her World each event of a Timeline names, read by the reader a person's own screen has (reorg/character/characterData.ts yearsOf: a link, a name, a first name that is
// nobody else's here), so the two never disagree. Built in, never saved. It is read a few people at a time after the line stands, so a World of eighty people costs the first look nothing.
import type { Box } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { peopleRows } from '../../store/worldRoom';
import { placeOf, yearsOf, type Place } from '../character/characterData';

export interface Someone { card: string; name: string; picture?: string; kept?: unknown }
export type InEvents = ReadonlyMap<string, readonly Someone[]>;

const SLICE = 9;   // ms of work before the window has its turn again

/** Reads who is in each event and hands it over once, whole; the returned function stops it. */
export function readWho(boardId: string, boxes: Box[], words: { event: string; when: string; timeline: string }, wait: number, done: (m: InEvents) => void): () => void {
  const first = boxes.find((b) => b.kind === 'text'), here = first ? placeOf(boardId, first.id) : null;
  if (!here) { done(new Map()); return () => {}; }
  const time = { id: boardId, name: '', boxes };   // her events as they stand on the screen, not as they were last saved
  const people = here.boards.flatMap((b) => {
    const live = liveBoxes(b.boxes ?? []), rows = peopleRows(b, here.boards);
    return rows.map((r) => ({ who: { card: r.card, name: r.name, ...(r.picture ? { picture: r.picture } : {}), ...(r.kept ? { kept: r.kept } : {}) } as Someone, place: { ...here, board: { ...here.board, id: b.id, boxes: live }, card: live.find((c) => c.id === r.card) } as Place })).filter((x) => !!x.place.card);
  });
  const found = new Map<string, Someone[]>();
  let i = 0, timer = 0;
  const step = () => {
    const end = performance.now() + SLICE;
    while (i < people.length && performance.now() < end) { const p = people[i++]!; for (const y of yearsOf(p.place, words, time)) found.set(y.event.card, [...(found.get(y.event.card) ?? []), p.who]); }
    if (i < people.length) timer = window.setTimeout(step, 0); else done(found);
  };
  timer = window.setTimeout(step, wait);
  return () => window.clearTimeout(timer);
}
