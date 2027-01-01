// WHAT A NOTE IS (Nick, Dec 31: "I have no idea what "Kind" means nor do the options in the menu do anything to clarify or add value"). "Kind" opened a list with None in it. Now it is six drawn choices in the note's Settings, on every Board: a plain note, a person, a
// place, an event, a group, a word. A press gives the note that one's own blanks to fill in; the kinds are the ones the Board presets have always made (store/peopleKinds.ts, eventKind.ts, worldKinds.ts), added to this Board the first time one is pressed. What she
// filled in stays with the note when she changes her mind. Pure; nothing new is saved.
import type { Box } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, withCardKind, withKind, namesAPerson } from './cardKinds';
import { generateId } from './persistence';
import { eventKindIds, eventKindOn, withEventKind } from './eventKind';
import { withPeopleKinds, withPlaces } from './peopleKinds';
import { placeKindId } from './studioFind';
import { withWorldKind } from './worldKinds';

export type NoteIs = 'note' | 'person' | 'place' | 'event' | 'house' | 'word';
/** a kind beyond the six: one this Board has already (hers, or one a preset brought), or a new one by the name she gives it */
export type NoteIsOwn = { id: string } | { name: string };
type Say = (k: DeskTermId) => string;
const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

export function withNoteIs(boxes: Box[], cardId: string, what: NoteIs | NoteIsOwn, say: Say, now: string): Box[] {
  if (typeof what === 'object') {
    if ('id' in what) return withCardKind(boxes, cardId, what.id);
    const name = what.name.trim(), had = kindsOn(boxes).find((k) => same(k.name, name)); if (!name) return boxes;
    if (had) return withCardKind(boxes, cardId, had.id);
    const id = generateId(); return withCardKind(withKind(boxes, { id, name }, now), cardId, id);
  }
  if (what === 'note') return withCardKind(boxes, cardId, null);
  if (what === 'place') { const out = withPlaces(boxes, say, now); return withCardKind(out, cardId, placeKindId(out)); }
  if (what === 'event') { const out = withEventKind(boxes, say, now), kind = eventKindOn(out, say('eventKind')); return kind ? withCardKind(out, cardId, kind.id) : boxes; }
  if (what === 'word') {
    const id = kindsOn(boxes).find((k) => k.id === 'word' || same(k.name, say('worldKindWord')))?.id ?? 'word';
    return withWorldKind(withCardKind(boxes, cardId, id), 'words', say, now, { id: cardId, x: 0, y: 0, w: 0, h: 0 }).next;   // (the note is of the kind already, so no Card is made)
  }
  const out = withPeopleKinds(boxes, say, now), name = say(what === 'person' ? 'peopleKindPerson' : 'peopleKindHouse');
  return withCardKind(out, cardId, (kindsOn(out).find((k) => k.id === what) ?? kindsOn(out).find((k) => same(k.name, name)))?.id ?? what);
}

/** Which of the six it is; null for a kind she made herself. */
export function noteIsNow(boxes: Box[], card: Box, say: Say): NoteIs | null {
  if (!card.cardKind) return 'note';
  const name = kindsOn(boxes).find((k) => k.id === card.cardKind)?.name ?? '';
  if (card.cardKind === 'person' || namesAPerson(name, say('peopleKindPerson'))) return 'person';
  if (card.cardKind === placeKindId(boxes)) return 'place';
  if (eventKindIds(boxes, say('eventKind')).has(card.cardKind)) return 'event';
  if (card.cardKind === 'house' || same(name, say('peopleKindHouse'))) return 'house';
  return card.cardKind === 'word' ? 'word' : null;
}
/** This Board's kinds beyond the six, by name: each is a choice of its own in the note's Settings. */
export const ownKinds = (boxes: Box[], say: Say): { id: string; name: string }[] => kindsOn(boxes).filter((k) => k.name.trim() && noteIsNow(boxes, { cardKind: k.id } as Box, say) === null).map((k) => ({ id: k.id, name: k.name.trim() })).sort((a, b) => a.name.localeCompare(b.name));
