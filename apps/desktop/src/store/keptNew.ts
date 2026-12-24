// KEEP, THE WRITES (INK; Fable's order of Dec 24, 12:46 am). PURE: the two things a press on Keep may do to a Board's Cards, and each one's Undo.
//   here  a Person's Card is open (selected): the kept person is written in its Portrait, the one slot a picture's link stands in (store/keptPerson.ts). Undo writes back EXACTLY what stood there (a picture's link, nothing, or a person kept before):
//         the picture's own Card is never touched, so her picture is never lost, only no longer pointed at; and an Undo after she has changed the Portrait since leaves her change alone.
//   new   no Person is open: a new Person Card on this Board (the Board's own Person kind, made if it has none), nameless, with the kept person in its Portrait. Undo takes the Card away only while it is still as it was made.
import type { Box, CardValue } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, rowsOfCard, withCardValue } from './cardKinds';
import { withPeopleKinds } from './peopleKinds';

export const PORTRAIT = 'portrait';
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** the id of the Board's Person kind: the preset's own, else a kind she made and called Person, else the preset's id (made when it is needed) */
export function personKindOf(boxes: Box[], say: (k: DeskTermId) => string): string {
  const kinds = kindsOn(boxes), word = say('peopleKindPerson').trim().toLowerCase();
  return kinds.find((k) => k.id === 'person')?.id ?? kinds.find((k) => k.name.trim().toLowerCase() === word)?.id ?? 'person';
}

/** is this Card a Person's with a Portrait to keep a person in */
export const keepsHere = (boxes: Box[], card: Box | null | undefined, say: (k: DeskTermId) => string): boolean =>
  !!card && !!card.cardKind && card.cardKind === personKindOf(boxes, say) && rowsOfCard(boxes, card).some((r) => r.id === PORTRAIT && r.type === 'link');

/** the kept person in this Card's Portrait */
export const withKeptHere = (boxes: Box[], cardId: string, value: CardValue): Box[] => withCardValue(boxes, cardId, PORTRAIT, value);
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
