import { isKept } from './keptPerson';
import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';
import { namedKindOf, withNamedKind } from './boardKind';
import { kindsOn } from './cardKinds';
import { eventKindIds, whenOf, withEventKind } from './eventKind';
import { nameKey } from './cardNames';
import { tagKey, tagsIn } from './cardTags';
import { firstPlainLine, plainLines } from './entryText';
import type { DeskTermId } from './lexicon/terms';
import { withPeopleKinds } from './peopleKinds';
import { isPictureField } from './peoplePickers';
import { placeKindId } from './studioFind';
import { walkOrder } from './walk';
import { promptToShow } from './guided';
import { isOwnPicture, pictureOfSlot } from './ownPicture';

// THE WORLD ROOM'S READING (PRESETS-B; Fable, Dec 23, 10:24 am item 3; world-room-build-brief-dec23.md sections 1 and 2). Pure, and no screen asks it yet. One table, three things on it, each one of her
// Project's own Boards, never a copy. Which Board stands where is worked out here from what each Board is and then her order, and is never saved. Nothing here writes; nothing is guessed from her words.
//   Map       a Board of the Map kind
//   Timeline  a Board dealt from the Timeline preset (its Cards say so), one with the Event kind, or one she named Timeline
//   People    a Board with the Person kind (never one already a map or a timeline)
//   the panel's ▾ offers her other Boards of the same sort; the Map's also her Places Boards, the Timeline's also her Storyboards

export type WorldSlot = 'people' | 'map' | 'timeline';
/** A live Board of the Project. `boards` are given in her order. */
export interface WorldBoard { id: string; name: string; boxes?: Box[] | null }
export interface Standing { board: string | null; others: string[] }
export interface WorldBoards { has: boolean; people: Standing; map: Standing; timeline: Standing }

interface Is { people: boolean; places: boolean; map: boolean; timeline: boolean; storyboard: boolean; world: boolean }

const personIds = (boxes: Box[]): Set<string> => new Set(['person', ...kindsOn(boxes).filter((k) => nameKey(k.name) === 'person').map((k) => k.id)]);
const houseIds = (boxes: Box[]): Set<string> => new Set(['house', ...kindsOn(boxes).filter((k) => nameKey(k.name) === 'house').map((k) => k.id)]);
const textCards = (boxes: Box[]): Box[] => boxes.filter((b) => b.kind === 'text');

function whatIs(board: WorldBoard, timelineWord: string, eventWord: string): Is {
  const boxes = liveBoxes(board.boxes);
  const kinds = kindsOn(boxes);
  const cards = textCards(boxes);
  const persons = personIds(boxes);
  const place = placeKindId(boxes);
  const named = namedKindOf({ boxes });
  const fromDeck = (deck: string): boolean => cards.some((c) => c.deckStep?.deck === deck);
  return {
    people: kinds.some((k) => persons.has(k.id)) || cards.some((c) => !!c.cardKind && persons.has(c.cardKind)),
    places: kinds.some((k) => k.id === place) || cards.some((c) => c.cardKind === place),
    map: named === 'map',
    timeline: fromDeck('timeline') || kinds.some((k) => eventKindIds(boxes, eventWord).has(k.id)) || nameKey(board.name) === nameKey(timelineWord),
    storyboard: named === 'storyboard',
    world: named === 'world' || fromDeck('worldbuilding'),
  };
}

/** Which Board stands where. `timelineWord` is the app's word for a Timeline, in her language. */
export function worldBoards(boards: readonly WorldBoard[], timelineWord: string, eventWord = 'Event'): WorldBoards {
  const is = new Map(boards.map((b) => [b.id, whatIs(b, timelineWord, eventWord)]));
  const of = (test: (x: Is) => boolean): string[] => boards.filter((b) => test(is.get(b.id) as Is)).map((b) => b.id);
  const maps = of((x) => x.map);
  const timelines = of((x) => x.timeline && !x.map);
  const people = of((x) => x.people && !x.map && !x.timeline);
  const standing = new Set([maps[0], timelines[0], people[0]].filter(Boolean));
  const slot = (first: string[], then: string[] = []): Standing => ({ board: first[0] ?? null, others: [...new Set([...first.slice(1), ...then])].filter((id) => !standing.has(id)) });
  return {
    has: boards.some((b) => { const x = is.get(b.id) as Is; return x.people || x.places || x.map || x.timeline || x.world; }),
    people: slot(people),
    map: slot(maps, of((x) => x.places && !x.map)),
    timeline: slot(timelines, of((x) => x.storyboard && !x.timeline)),
  };
}

export interface PersonRow { card: string; name: string; words: string; tags: string[]; picture?: string; /** her Portrait as saved, when it is a person kept from the tray */ kept?: unknown; house?: { name: string; crest?: string }; born?: string }
/** `when` is her words, as typed; `asks` is the preset's question while its Card is still unanswered (never an event of hers). */
export interface EventRow { card: string; name: string; words: string; tags: string[]; picture?: string; when?: string; asks?: string }

// each tag once, as she typed it first
const tagsOf = (text: string): string[] => {
  const seen = new Map<string, string>();
  for (const t of tagsIn(text)) if (!seen.has(t.key)) seen.set(t.key, t.tag);
  return [...seen.values()];
};

// a link's far end, on whichever of her Boards it lives: a live Card, or nothing
const cardsById = (boards: readonly WorldBoard[]) => {
  const all = new Map(boards.map((b) => [b.id, new Map(liveBoxes(b.boxes).map((x) => [x.id, x]))]));
  return (v: unknown): { card: Box; board: string } | null => {
    if (!v || typeof v !== 'object') return null;
    const { e, b } = v as { e?: string; b?: string };
    const card = e && b ? all.get(e)?.get(b) : undefined;
    return card ? { card, board: e as string } : null;
  };
};
const pictureOf = (card: Box, at: ReturnType<typeof cardsById>): string | undefined => {
  for (const [field, v] of Object.entries(card.fields ?? {})) {
    if (!isPictureField(field)) continue;
    const file = pictureOfSlot(v, () => at(v)?.card);
    if (file) return file;
  }
  return undefined;
};
const rowOf = (card: Box, at: ReturnType<typeof cardsById>): EventRow => {
  const picture = pictureOf(card, at);
  return { card: card.id, name: firstPlainLine(card.text ?? '') ?? '', words: plainLines(card.text ?? '').slice(1).join(' ').trim(), tags: tagsOf(card.text ?? ''), ...(picture ? { picture } : {}) };
};

// HOW OLD SOMEONE WAS (the brief's tip 5; built in, never saved): the last number of each, and only when both are counted the same way - the same words around the numbers, or one of the two a bare number. Never a guess
const counted = (s: string): { n: number; words: string } | null => {
  const all = s.match(/\d+/g);
  return all ? { n: Number(all[all.length - 1]), words: s.toLowerCase().replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim() } : null;
};
export function ageAt(born: string, when: string): number | null {
  const a = counted(born), b = counted(when);
  if (!a || !b || (a.words && b.words && a.words !== b.words)) return null;
  return b.n >= a.n ? b.n - a.n : null;
}

/** The People panel: her Person Cards on the standing Board, in the Board's own order, each with her House and its crest. */
export function peopleRows(board: WorldBoard, boards: readonly WorldBoard[]): PersonRow[] {
  const boxes = liveBoxes(board.boxes);
  const persons = personIds(boxes);
  const at = cardsById(boards.some((b) => b.id === board.id) ? boards : [...boards, board]);
  // which of a kind's fields link to a House, by the preset's id or by where it points
  const toHouse = new Set(['house', ...kindsOn(boxes).flatMap((k) => k.fields).filter((f) => f.to === 'house' && !f.hidden).map((f) => f.id)]);
  return walkOrder(boxes).filter((c) => !!c.cardKind && persons.has(c.cardKind)).map((card) => {
    const row: PersonRow = rowOf(card, at);
    if (isKept(card.fields?.portrait) && !isOwnPicture(card.fields?.portrait)) row.kept = card.fields?.portrait;
    const born = card.fields?.born;
    if (typeof born === 'string' && born.trim()) row.born = born.trim();
    for (const [field, v] of Object.entries(card.fields ?? {})) {
      if (!toHouse.has(field)) continue;
      const end = at(v);
      if (!end) continue;
      const there = liveBoxes(boards.find((b) => b.id === end.board)?.boxes ?? board.boxes);
      if (!end.card.cardKind || !houseIds(there).has(end.card.cardKind)) continue;
      const crest = pictureOf(end.card, at);
      row.house = { name: firstPlainLine(end.card.text ?? '') ?? '', ...(crest ? { crest } : {}) };
      break;
    }
    return row;
  });
}

/** The Timeline panel: every Card of words on the standing Board, in the one order Storyboard and Outline keep. Never sorted. `words` are her language's for the Event kind and its When. */
export function timelineRows(board: WorldBoard, boards: readonly WorldBoard[], words = { event: 'Event', when: 'When' }): EventRow[] {
  const at = cardsById(boards.some((b) => b.id === board.id) ? boards : [...boards, board]);
  const boxes = liveBoxes(board.boxes);
  return walkOrder(boxes).map((card) => {
    const row = rowOf(card, at);
    const when = whenOf(boxes, card, words);
    if (when) row.when = when;
    const asks = card.deckStep ? promptToShow(card) : null;   // the one reader of a preset's question (store/guided.ts)
    if (asks) row.asks = asks;
    return row;
  });
}

/** The Timeline's lines: neighbours with one When share a line; "No When Yet" is never shared, so a press on it says whose it is. In the Board's order; nothing is moved to meet its like. */
export function byWhen(rows: readonly EventRow[]): { when: string | null; rows: EventRow[] }[] {
  const lines: { when: string | null; rows: EventRow[] }[] = [];
  for (const row of rows) {
    const when = row.when?.trim() || null;
    const last = lines[lines.length - 1];
    if (last && when !== null && last.when === when) last.rows.push(row); else lines.push({ when, rows: [row] });
  }
  return lines;
}

/** One tag pressed: the Cards of the three standing Boards that carry it. */
export function carrying(tag: string, standing: WorldBoards, boards: readonly WorldBoard[]): Record<WorldSlot, string[]> {
  const key = tagKey(tag);
  const byId = new Map(boards.map((b) => [b.id, b]));
  const on = (slot: WorldSlot): string[] => {
    const board = byId.get(standing[slot].board ?? '');
    if (!board) return [];
    const boxes = liveBoxes(board.boxes);
    const persons = personIds(boxes);
    return textCards(boxes).filter((c) => slot !== 'people' || (!!c.cardKind && persons.has(c.cardKind))).filter((c) => tagsIn(c.text ?? '').some((t) => t.key === key)).map((c) => c.id);
  };
  return { people: on('people'), map: on('map'), timeline: on('timeline') };
}

/** What her first mark in an empty place would make: from which preset, under which name, starting with what. Asking makes nothing. */
export function firstMark(slot: WorldSlot): { preset: string; nameTerm: DeskTermId; boxes: (say: (k: DeskTermId) => string, now: string, newId: () => string) => Box[] } {
  if (slot === 'people') return { preset: 'people-and-houses', nameTerm: 'guideProjBoardTtPeople', boxes: (say, now) => withPeopleKinds([], say, now) };
  if (slot === 'map') return { preset: 'map', nameTerm: 'boardKindMap', boxes: (_say, _now, newId) => withNamedKind([], 'map', newId) };
  return { preset: 'timeline', nameTerm: 'guideProjBoardTimeline', boxes: (say, now) => withEventKind([], say, now) };
}
