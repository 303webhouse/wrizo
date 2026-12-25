// FILE IT (Nick's yes, Dec 24, 1:54 pm; Fable, 1:59 pm): Find Places widened to people and dated events. What she ticks becomes a Card in her own words on the Board it belongs to: places on a Places Board, people on
// the People Board, events last on the Timeline with their When as she wrote it. A Board the Project lacks is made. A name that has a Card already is not offered. One Undo takes the whole press back. Pure of any
// screen: the Boards are read and written through the store, as the World room writes them.
import { createJournalPage, getJournalEntry, saveJournalEntry, softDeleteEntry, stashDeletedBoxes, generateId } from './persistence';
import { ensureSet } from './place';
import { liveBoxes } from './boxTombstones';
import { kindsOn } from './cardKinds';
import { nameKey, namedCards, type NamedCard } from './cardNames';
import { namedKindOf } from './boardKind';
import { withPeopleKinds } from './peopleKinds';
import { eventKindIds, setWhen, whenOf, withEventKind, withNewEvent } from './eventKind';
import { walkOrder } from './walk';
import { worldOf } from './worldRoomStore';
import { firstMark, type WorldBoard } from './worldRoom';
import { drawnTurn, lowestEdge, roomOf } from './cardShape';
import { CARD_GAP, CARD_W, cardHeight, cardName, placeKindId, planCards, withPlaceKind, type Drawn, type StudioRelation, type StudioRow } from './studioFind';
import type { DeskTermId } from './lexicon/terms';
import type { Box } from '../types';

export interface FoundEvent { when: string; sentence: string; pageId: string }
export interface Filing { places: StudioRow[]; people: StudioRow[]; events: FoundEvent[] }
type Say = (k: DeskTermId) => string;

export const placeKey = (name: string): string => `place|${name}`;
export const personKey = (name: string): string => `person|${name}`;
export const eventKey = (e: { when: string; sentence: string }): string => `event|${e.when}|${e.sentence}`;

const boardsOf = (drawerId: string, t: Say): { boards: WorldBoard[]; people: string | null; timeline: string | null } => {
  const { boards, room } = worldOf(drawerId, { timeline: t('guideProjBoardTimeline'), untitled: t('reorgUntitled'), event: t('eventKind') });
  return { boards, people: room.people.board, timeline: room.timeline.board };
};
/** her Project's Cards by name, and the events a Card holds. A name has a Card by the app's one rule for names (store/cardNames.ts: capitals and a leading "The" don't count, Also Called does) and no rule of File It's own */
export function filedAlready(drawerId: string, t: Say): { cards: NamedCard[]; events: Set<string> } {
  const events = new Set<string>(), words = { event: t('eventKind'), when: t('eventFieldWhen') };
  const boards = boardsOf(drawerId, t).boards;
  for (const b of boards) {
    const boxes = liveBoxes(b.boxes), kinds = eventKindIds(boxes, words.event);
    for (const c of boxes) if (c.kind === 'text' && c.cardKind && kinds.has(c.cardKind)) events.add(eventKey({ when: whenOf(boxes, c, words) ?? '', sentence: (c.text ?? '').trim() }));
  }
  return { cards: namedCards(boards), events };
}

/** the Card whose name has this one word among several ("Maren", and she has Maren Oake); the app does not decide they are one, it says so before she ticks. null when none */
export function partOf(name: string, cards: readonly NamedCard[]): string | null {
  const key = nameKey(name);
  if (!key || key.includes(' ')) return null;
  return cards.find((c) => { const words = nameKey(c.name).split(/[^\p{L}\p{N}'-]+/u).filter(Boolean); return words.length > 1 && words.includes(key); })?.name ?? null;
}

export interface Filed { n: number; undo: () => void }

/** make her Cards; `here` is the Board she pressed on (a Places Board of hers is used before another, and only it can be measured as drawn) */
export function fileCards(o: { drawerId: string; here: string; drawn?: Drawn; rows: Filing; relations: StudioRelation[]; t: Say; titleOf: (pageId: string) => string }): Filed | null {
  const { drawerId, rows, t } = o, now = new Date().toISOString();
  const parts: Array<{ boardId: string; ids: string[]; made: boolean }> = [];
  const make = (text: string, boxes: Box[]): string | null => {
    const set = ensureSet(drawerId);
    return set ? createJournalPage({ pageType: 'board', projectId: set.id, origin: 'project', text, boxes }).id : null;
  };
  /** one write to a Board, from what it holds now */
  const write = (boardId: string | null, made: boolean, next: (was: Box[]) => { boxes: Box[]; ids: string[] }) => {
    if (!boardId) return;
    const e = getJournalEntry(boardId);
    if (!e) return;
    const { boxes, ids } = next(liveBoxes(e.boxes));
    if (!ids.length) return;
    saveJournalEntry({ ...e, boxes });
    parts.push({ boardId, ids, made });
  };
  const seen = boardsOf(drawerId, t);

  if (rows.places.length) {
    // a Places Board is one that holds the Place kind and is not her Map
    const places = seen.boards.filter((b) => { const boxes = liveBoxes(b.boxes), id = placeKindId(boxes); return namedKindOf({ boxes }) !== 'map' && (kindsOn(boxes).some((k) => k.id === id) || boxes.some((c) => c.cardKind === id)); });
    const had = places.find((b) => b.id === o.here)?.id ?? places[0]?.id ?? null;
    const id = had ?? make(t('fileItPlaces'), withPlaceKind([], now));
    write(id, !had, (was) => {
      const plan = planCards({ rows: rows.places, held: was.map((b) => (drawnTurn(b) ? { ...b, ...roomOf(b) } : b)), relations: o.relations, now, newId: generateId, titleOf: o.titleOf, ...(id === o.here && o.drawn ? { drawn: o.drawn } : {}) });
      return { boxes: was.concat(withPlaceKind(was, now), plan.cards), ids: plan.cards.map((c) => c.id) };
    });
  }
  if (rows.people.length) {
    const id = seen.people ?? (() => { const { nameTerm, boxes: starting } = firstMark('people'); return make(t(nameTerm), starting(t, now, generateId)); })();
    write(id, !seen.people, (was) => {
      const out = withPeopleKinds(was, t, now);
      const kind = kindsOn(out).find((k) => k.id === 'person')?.id ?? kindsOn(out).find((k) => nameKey(k.name) === nameKey(t('peopleKindPerson')))?.id ?? 'person';
      // in rows under what is there; with no parent named they stand under No Parent Yet of themselves
      let y = out.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta').reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + CARD_GAP, x = CARD_GAP, row = 0;
      const z = out.reduce((m, b) => Math.max(m, b.z), 0);
      const cards: Box[] = rows.people.map((r, i) => {
        const text = `${r.name}\n${r.sentence}`, h = cardHeight(text);
        if (x + CARD_W > 1.001) { x = CARD_GAP; y += row + CARD_GAP; row = 0; }
        const card: Box = { id: generateId(), kind: 'text', x, y, w: CARD_W, h, z: z + i + 1, text, cardKind: kind, updatedAt: now };
        x += CARD_W + CARD_GAP; row = Math.max(row, h);
        return card;
      });
      return { boxes: out.concat(cards), ids: cards.map((c) => c.id) };
    });
  }
  if (rows.events.length) {
    const id = seen.timeline ?? (() => { const { nameTerm, boxes: starting } = firstMark('timeline'); return make(t(nameTerm), starting(t, now, generateId)); })();
    write(id, !seen.timeline, (was) => {
      let out = withEventKind(was, t, now);
      const ids: string[] = [];
      for (const ev of rows.events) {
        const card = generateId();
        out = withNewEvent(out, { after: walkOrder(out).at(-1)?.id ?? null, id: card, say: t, now });   // last, in the order she ticked
        out = out.map((b) => (b.id === card ? { ...b, text: ev.sentence, h: cardHeight(ev.sentence) } : b));
        out = setWhen(out, card, ev.when, t, now);
        ids.push(card);
      }
      return { boxes: out, ids };
    });
  }

  const n = parts.reduce((sum, p) => sum + p.ids.length, 0);
  if (!n) return null;
  return { n, undo: () => { for (const p of parts) { if (p.made) softDeleteEntry(p.boardId); else stashDeletedBoxes(p.boardId, p.ids); } } };
}
