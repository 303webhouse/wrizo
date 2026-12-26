import type { Box, CardKindDef } from '../types';
import { liveBoxes } from './boxTombstones';
import { fieldsOfKind, kindsOn, withCardKind, withCardValue, withField, withKindDef } from './cardKinds';
import { nameKey } from './cardNames';
import type { DeskTermId } from './lexicon/terms';
import { withLane, withSeqOrder } from './boardStructure';
import { CARD_GAP, CARD_W, cardHeight } from './studioFind';
import { walkOrder } from './walk';

// THE EVENT CARD (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md tip 2; Nick's yes, Dec 23, 11:02 am). Pure. An ordinary Card kind with one field, When, in her own words, written the way a kind she
// makes is written; only its ids are fixed (`event`, `when`), as Person's and Place's are. The app never sorts events and never corrects a When.
//   a plain Card given a When becomes an Event, and that is her act; a Card of another kind is left as it is
//   a new event goes where she puts it in the Board's one order (Storyboard's and Outline's); moving one leaves its When as it was

export const EVENT_KIND_ID = 'event';
export const WHEN_ID = 'when';

export const eventKindDef = (name: string, when: string): CardKindDef => ({ id: EVENT_KIND_ID, name, fields: [{ id: WHEN_ID, name: when, type: 'text' }] });

/** Her Board's Event kind: the preset's by its id, or one she called Event; null where it has none. */
export const eventKindOn = (boxes: Box[], word: string): CardKindDef | null => {
  const kinds = kindsOn(boxes);
  return kinds.find((k) => k.id === EVENT_KIND_ID) ?? kinds.find((k) => nameKey(k.name) === nameKey(word)) ?? null;
};
/** Every kind here whose Cards are events: the preset's, and any she called Event. */
export const eventKindIds = (boxes: Box[], word: string): Set<string> => new Set([EVENT_KIND_ID, ...kindsOn(boxes).filter((k) => nameKey(k.name) === nameKey(word)).map((k) => k.id)]);
/** Is this a Board of events: it holds a live one, or it was made for them (it has the kind) and is still empty? */
export const holdsEvents = (boxes: Box[], word: string): boolean => {
  const live = liveBoxes(boxes), ids = eventKindIds(live, word), cards = live.filter((b) => b.kind === 'text');
  return cards.length ? cards.some((b) => !!b.cardKind && ids.has(b.cardKind)) : !!eventKindOn(live, word);
};
/** Is it a Board OF events: more of its Cards are than are not, or it is empty and was made for them. One event among her people stands on a Board of people: that one opens as it did, and its line holds the events alone. */
export const ofEvents = (boxes: Box[], word: string): boolean => {
  const live = liveBoxes(boxes), ids = eventKindIds(live, word), cards = live.filter((b) => b.kind === 'text');
  return cards.length ? cards.filter((b) => !!b.cardKind && ids.has(b.cardKind)).length * 2 > cards.length : !!eventKindOn(live, word);
};
// ONE READER FOR WHEN (Fable, Dec 23, 11:30 am): the field by its id, then by her name for it
const whenField = (boxes: Box[], kindId: string, word: string): string | null => {
  const fields = fieldsOfKind(boxes, kindId);
  return (fields.find((f) => f.id === WHEN_ID) ?? fields.find((f) => nameKey(f.name) === nameKey(word)))?.id ?? null;
};
const withWhen = (boxes: Box[], kindId: string, word: string, now: string): Box[] => (whenField(boxes, kindId, word) ? boxes : withField(boxes, kindId, { id: WHEN_ID, name: word, type: 'text' }, now));

/** The When a Card holds, as typed; nothing where it is empty. `boxes` is its Board. */
export function whenOf(boxes: Box[], card: Box, words: { event: string; when: string }): string | undefined {
  const field = card.cardKind && eventKindIds(boxes, words.event).has(card.cardKind) ? whenField(boxes, card.cardKind, words.when) : null;
  const v = card.fields?.[field ?? WHEN_ID];
  return typeof v === 'string' && v.trim() ? v : undefined;
}

/** The Board with the Event kind and its When. A kind she already has is left as it is and only When is added where it lacks it (one she removed stays removed). No Card is made. */
export function withEventKind(boxes: Box[], say: (k: DeskTermId) => string, now: string): Box[] {
  const have = eventKindOn(boxes, say('eventKind'));
  return have ? withWhen(boxes, have.id, say('eventFieldWhen'), now) : withKindDef(boxes, eventKindDef(say('eventKind'), say('eventFieldWhen')), now);
}

/** Her When on this Card, as typed. */
export function setWhen(boxes: Box[], cardId: string, when: string, say: (k: DeskTermId) => string, now: string): Box[] {
  const card = liveBoxes(boxes).find((b) => b.id === cardId && b.kind === 'text');
  if (!card) return boxes;
  if (card.cardKind && !eventKindIds(boxes, say('eventKind')).has(card.cardKind)) return boxes;
  if (!card.cardKind && !when.trim()) return boxes;   // nothing to say: it stays a plain Card
  const made = card.cardKind ? boxes : withEventKind(boxes, say, now);
  const id = card.cardKind ?? (eventKindOn(made, say('eventKind'))?.id as string);
  const out = withWhen(made, id, say('eventFieldWhen'), now);
  const field = whenField(out, id, say('eventFieldWhen'));
  return field ? withCardValue(card.cardKind ? out : withCardKind(out, cardId, id), cardId, field, when) : boxes;
}

/** A press on a When that several neighbours share: every event under that line gets it, in one go (one write, one Undo). */
export const setWhenOfLine = (boxes: Box[], cardIds: readonly string[], when: string, say: (k: DeskTermId) => string, now: string): Box[] => cardIds.reduce((out, id) => setWhen(out, id, when, say, now), boxes);

const orderOf = (boxes: Box[]): string[] => walkOrder(boxes).map((b) => b.id);
const putAfter = (order: string[], id: string, after: string | null): string[] => {
  const rest = order.filter((x) => x !== id);
  const at = after === null ? 0 : rest.indexOf(after) + 1 || rest.length;
  return [...rest.slice(0, at), id, ...rest.slice(at)];
};

/** A new event, empty and with no When, after the Card she named (null: first). */
export function withNewEvent(boxes: Box[], o: { after: string | null; id: string; say: (k: DeskTermId) => string; now: string }): Box[] {
  const out = withEventKind(boxes, o.say, o.now);
  const kind = eventKindOn(out, o.say('eventKind'))?.id as string;
  const near = liveBoxes(out).find((b) => b.id === o.after) ?? walkOrder(out)[0];
  const lowest = liveBoxes(out).filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta').reduce((m, b) => Math.max(m, b.y + b.h), 0);
  const card: Box = {
    id: o.id, kind: 'text', x: 0.05, y: lowest ? lowest + CARD_GAP : 0.05, w: CARD_W, h: cardHeight(''), z: out.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: '', cardKind: kind, updatedAt: o.now,
    ...(near?.laneId ? { laneId: near.laneId } : {}), ...(near?.parentId ? { parentId: near.parentId } : {}),
  };
  return withSeqOrder([...out, card], putAfter(orderOf(out), o.id, o.after));
}

/** An event moved to stand after another (null: first). Its words and its When are as they were. */
export function withEventMoved(boxes: Box[], cardId: string, after: string | null): Box[] {
  const near = liveBoxes(boxes).find((b) => b.id === after) ?? walkOrder(boxes)[0];
  const laned = near && near.id !== cardId ? withLane(boxes, cardId, near.laneId) : boxes;
  return withSeqOrder(laned, putAfter(orderOf(boxes), cardId, after));
}
