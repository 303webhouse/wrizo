// KEEP, THE WRITES (INK; Fable's order of Dec 24, 12:46 am). PURE: the two things a press on Keep may do to a Board's Cards, and each one's Undo.
//   here  a Person's Card is open (selected): ALWAYS Keep, never a second Card (Fable, Dec 27, 3:28 am). The kept person is written in its Portrait, the one slot a picture's link stands in (store/keptPerson.ts);
//         where its kind has no Portrait (a kind she made, a Board from before the People Board) this press gives it one, and Undo leaves the field. Undo writes back EXACTLY what stood there (a picture's link, nothing, or a person kept before):
//         the picture's own Card is never touched, so her picture is never lost, only no longer pointed at; and an Undo after she has changed the Portrait since leaves her change alone.
//   new   no Person is open: a new Person Card on this Board (the Board's own Person kind, made if it has none), nameless, with the kept person in its Portrait. Undo takes the Card away only while it is still as it was made.
import type { Box, CardValue } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, withCardValue, withField, withFieldShown, withKind } from './cardKinds';
import { withPeopleKinds } from './peopleKinds';

export const PORTRAIT = 'portrait';
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** a kind's name that means a person: hers may say Character, the word most writers will type (Fable, Dec 27, 3:28 am) */
export const namesAPerson = (name: string, word = 'Person'): boolean => [word.trim().toLowerCase(), 'person', 'character', 'characters'].includes(name.trim().toLowerCase());
/** is this a kind of person: the preset's own, or one she called Person or Character. The one function to ask */
export const isPersonKind = (boxes: Box[], kindId: string | null | undefined, say: (k: DeskTermId) => string): boolean =>
  !!kindId && (kindId === 'person' || kindsOn(boxes).some((k) => k.id === kindId && namesAPerson(k.name, say('peopleKindPerson'))));

/** the id of the Board's Person kind for a new Card: the preset's own, else a kind she made and called Person, else one she called Character, else the preset's id (made when it is needed) */
export function personKindOf(boxes: Box[], say: (k: DeskTermId) => string): string {
  const kinds = kindsOn(boxes), word = say('peopleKindPerson').trim().toLowerCase();
  return kinds.find((k) => k.id === 'person')?.id ?? kinds.find((k) => k.name.trim().toLowerCase() === word)?.id ?? kinds.find((k) => namesAPerson(k.name, word))?.id ?? 'person';
}

/** is this Card a Person's: then the press keeps them on it */
export const keepsHere = (boxes: Box[], card: Box | null | undefined, say: (k: DeskTermId) => string): boolean => !!card && isPersonKind(boxes, card.cardKind, say);

/** the kind's Portrait, there to keep a person in: made where it has none, shown again where she had removed it */
export function withPortrait(boxes: Box[], kindId: string, say: (k: DeskTermId) => string, now: string): Box[] {
  const known = kindsOn(boxes).some((k) => k.id === kindId) ? boxes : withKind(boxes, { id: kindId, name: say('peopleKindPerson') }, now);
  return withFieldShown(withField(known, kindId, { id: PORTRAIT, name: say('peopleFieldPortrait'), type: 'link' }, now), kindId, PORTRAIT, now);
}

/** the kept person in this Card's Portrait */
export const withKeptHere = (boxes: Box[], cardId: string, value: CardValue, say: (k: DeskTermId) => string, now: string): Box[] => {
  const kind = boxes.find((b) => b.id === cardId)?.cardKind;
  return withCardValue(kind ? withPortrait(boxes, kind, say, now) : boxes, cardId, PORTRAIT, value);
};
/** put back what stood in the Portrait (nothing when it was empty), but only while it is still the person kept */
export const withKeptHereUndone = (boxes: Box[], cardId: string, kept: CardValue, was: CardValue | undefined): Box[] =>
  same(boxes.find((b) => b.id === cardId)?.fields?.[PORTRAIT], kept) ? withCardValue(boxes, cardId, PORTRAIT, was ?? null) : boxes;

/** a new Person Card, made from the place and size `template` gives it: the Board's Person kind (made if it has none), no words, the kept person in its Portrait */
export function withKeptNew(boxes: Box[], template: Box, value: CardValue, say: (k: DeskTermId) => string, now: string): Box[] {
  const kinds = withPeopleKinds(boxes, say, now);
  return [...kinds, { ...template, kind: 'text', text: '', cardKind: personKindOf(kinds, say), fields: { [PORTRAIT]: value }, updatedAt: now }];
}
/** is the Card still as the press made it: no words, and nothing in it but the kept person */
export const keptNewIntact = (boxes: Box[], id: string, kept: CardValue): boolean => {
  const b = boxes.find((x) => x.id === id);
  return !!b && !(b.text ?? '').trim() && !!b.fields && Object.keys(b.fields).length === 1 && same(b.fields[PORTRAIT], kept);
};
