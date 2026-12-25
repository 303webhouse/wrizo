import type { Box } from '../types';
import { alsoFieldOf, nameKey } from './cardNames';
import { kindsOn, MAX_FIELDS, MAX_VALUE, moveField, withCardValue, withField } from './cardKinds';
import type { DeskTermId } from './lexicon/terms';

// FIRST NAMES (PRESETS-B; Fable, Dec 23, 8:24 am). Her Card says "Maren Oake" and her pages say "Maren". The rule stays: a part of a name is never counted by itself. It is shown to her that it is there, and
// one press writes it in the Card's Also Called, with an Undo. Pure; nothing is written here, only worked out.
//   a word can be offered when her Card writes it with a capital, it is two letters or more, it is no title, it is not already one of the Card's names, and no other Card holds it (its name or Also Called)

/** A name as the words to look for, as her Card writes them. */
export const wordsOf = (form: string): string[] => form.normalize('NFC').replace(/\s+/g, ' ').trim().replace(/^the (?=.)/i, '').split(' ').filter(Boolean);
const bare = (w: string): string => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');

// by hand: what stands before a name and is not one
const TITLES = new Set(['the', 'captain', 'capt', 'old', 'young', 'little', 'big', 'lady', 'sister', 'brother', 'doctor', 'dr', 'sir', 'dame', 'lord', 'mr', 'mrs', 'ms', 'miss', 'mx', 'prof', 'professor', 'father', 'mother', 'aunt', 'uncle', 'cousin',
  'grandma', 'grandpa', 'granny', 'king', 'queen', 'prince', 'princess', 'duke', 'duchess', 'count', 'countess', 'baron', 'baroness', 'sergeant', 'sarge', 'corporal', 'private', 'lieutenant', 'major', 'colonel', 'general', 'admiral', 'commander',
  'constable', 'officer', 'inspector', 'detective', 'judge', 'mayor', 'reverend', 'rev', 'saint', 'st', 'nurse', 'master', 'mistress', 'madam', 'madame', 'monsieur', 'herr', 'frau', 'senor', 'señor', 'señora', 'don', 'doña', 'elder', 'chief', 'jr', 'sr']);

// a Card whose first line is a sentence or a title holds nobody's name: an event called "Maren takes the harbor" is not a second Maren (VISUAL-B found it; Fable, Dec 24)
const SAYS = new Set(['event', 'rule', 'canon', 'source']);
export const holdsAName = (kind: string | undefined): boolean => !!kind && !SAYS.has(kind);

/** Who holds each word, worked out once for all the Cards: `holder` is one Card, or a Person's Cards of one name together. Asks: is this word somebody else's? */
export function heldByOthers(cards: readonly { holder: string; forms: readonly string[] }[]): (word: string, holder: string) => boolean {
  const owners = new Map<string, Set<string>>();
  for (const c of cards) {
    for (const form of c.forms) {
      for (const word of wordsOf(form)) {
        const key = nameKey(bare(word));
        const set = owners.get(key) ?? new Set<string>();
        owners.set(key, set.add(c.holder));
      }
    }
  }
  return (word, holder) => { const set = owners.get(nameKey(word)); return !!set && (set.size > 1 || !set.has(holder)); };
}

/** The words of her Card's name that could stand for her by themselves. `own` is every name the Card has; `theirs` says whether a word is another Card's. */
export function partsOf(name: string, own: readonly string[], theirs: (word: string) => boolean): string[] {
  const words = wordsOf(name).map(bare);
  if (words.length < 2) return [];
  const mine = new Set(own.map(nameKey));
  return [...new Set(words)].filter((w) => w.length > 1 && /^[\p{Lu}\p{Lt}]/u.test(w) && !TITLES.has(w.toLowerCase()) && !mine.has(nameKey(w)) && !theirs(w));
}

/** What a press wrote: enough for its Undo. */
export interface Taken { card: string; field: string; before: string | null; after: string }

const fieldsOf = (boxes: Box[], card: Box) => kindsOn(boxes).find((k) => k.id === card.cardKind)?.fields;
// the preset's own Person from before Also Called may still be given it; one she removed stays removed. Only where the kind is there to take the field and has room for it: an offer is never a button that does nothing
const lacks = (boxes: Box[], card: Box): boolean => {
  const fields = fieldsOf(boxes, card);
  return card.cardKind === 'person' && !!fields && !fields.some((f) => f.id === 'alsocalled') && fields.filter((f) => !f.hidden).length < MAX_FIELDS;
};
const joined = (was: unknown, word: string): string | null => {
  if (was !== undefined && typeof was !== 'string') return null;
  const after = typeof was === 'string' && was.trim() ? `${was}, ${word}` : word;
  return after.length > MAX_VALUE ? null : after;
};

/** Whether this Card can take another name at all: an offer is made only where the press would work. */
export function canTake(boxes: Box[], cardId: string, word: string): boolean {
  const card = boxes.find((b) => b.id === cardId);
  if (!card?.cardKind) return false;
  const field = alsoFieldOf(fieldsOf(boxes, card));
  return !!(field || lacks(boxes, card)) && joined(card.fields?.[field?.id ?? 'alsocalled'], word) !== null;
}

/** The Board with `word` added to this Card's Also Called (`next`), and what was written; null where it can't be. */
export function withAlsoCalled(boxes: Box[], cardId: string, word: string, say: (k: DeskTermId) => string, now: string): { next: Box[]; taken: Taken } | null {
  if (!canTake(boxes, cardId, word)) return null;
  const card = boxes.find((b) => b.id === cardId) as Box;
  const out = lacks(boxes, card) ? moveField(withField(boxes, 'person', { id: 'alsocalled', name: say('peopleFieldAlsoCalled'), type: 'text' }, now), 'person', 'alsocalled', 0, now) : boxes;
  const field = alsoFieldOf(fieldsOf(out, card));
  if (!field) return null;
  const before = card.fields?.[field.id];
  const after = joined(before, word) as string;
  return { next: withCardValue(out, cardId, field.id, after), taken: { card: cardId, field: field.id, before: typeof before === 'string' ? before : null, after } };
}

/** The Undo: the Card as it was, only while its Also Called still reads as the press left it (a change of hers since then is hers). */
export function withoutAlsoCalled(boxes: Box[], taken: Taken): Box[] | null {
  const card = boxes.find((b) => b.id === taken.card);
  return card && card.fields?.[taken.field] === taken.after ? withCardValue(boxes, taken.card, taken.field, taken.before) : null;
}
