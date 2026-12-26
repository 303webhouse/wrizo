import type { Box } from '../types';
import { kindsOn } from './cardKinds';
import { liveBoxes } from './boxTombstones';
import { firstPlainLine } from './entryText';

// ONE RULE FOR "THE SAME NAME" (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 1). Pure. Given a word from her script and her Cards, which Cards are that name. Her Card's mark in a script's
// Names, Story Bible's counts and Where Did I Say That? all ask here and use no rule of their own. Nothing is guessed: a part of a name, a longer one or a near spelling is another name, and the app never
// decides that two names are one person.
//   the same name: capitals don't count, a leading "The" doesn't count, straight and curly apostrophes are one, an accent typed two ways is one letter
//   then Also Called: each of its names, split at commas, by the same rule
//   two Cards with one name both come back
//   a Card that holds a picture and has no kind is not a name: its words are a caption

/** One name as it is compared. */
export const nameKey = (s: string): string =>
  s.normalize('NFC').toLowerCase().normalize('NFC').replace(/[‘’ʼ′]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/^the (?=.)/, '');

/** A Card with its names as written: `name` is its first line, `also` each name in Also Called. `board` says which Board it is on. */
export interface NamedCard { board: string; card: Box; name: string; also: string[] }

const ALSO_ID = 'alsocalled';
const ALSO_NAME = 'also called';

/** The kind's Also Called field, where she has one that shows: the preset's by its id (renamed or not), or one she made by its name. */
export const alsoFieldOf = <F extends { id: string; name: string; hidden?: boolean }>(fields: readonly F[] | undefined): F | undefined =>
  fields?.find((f) => f.id === ALSO_ID && !f.hidden) ?? fields?.find((f) => !f.hidden && f.name.replace(/\s+/g, ' ').trim().toLowerCase() === ALSO_NAME);

/** The Also Called of one Card: the preset's field by its id (renamed or not), or a field she made by its name. A field she removed says nothing. */
function alsoCalled(card: Box, fields: { id: string; name: string; hidden?: boolean }[] | undefined): string[] {
  const out: string[] = [];
  for (const [id, v] of Object.entries(card.fields ?? {})) {
    if (typeof v !== 'string') continue;
    const field = fields?.find((f) => f.id === id);
    if (field?.hidden) continue;
    if (id !== ALSO_ID && field?.name.replace(/\s+/g, ' ').trim().toLowerCase() !== ALSO_NAME) continue;
    out.push(...v.split(',').map((s) => s.trim()).filter(Boolean));
  }
  return out;
}

/** Every live Card of words on these Boards that has a name, in the order given. Each Board is read with its own kinds. */
export function namedCards(boards: readonly { id: string; boxes?: readonly Box[] | null }[]): NamedCard[] {
  const out: NamedCard[] = [];
  for (const board of boards) {
    const boxes = liveBoxes(board.boxes);
    const kinds = new Map(kindsOn(boxes).map((k) => [k.id, k.fields]));
    for (const card of boxes) {
      if (card.kind !== 'text' || (card.file && !card.cardKind)) continue;   // a picture's caption is not a name (Fable, Dec 24)
      const name = firstPlainLine(card.text ?? '');
      if (name) out.push({ board: board.id, card, name, also: alsoCalled(card, kinds.get(card.cardKind ?? '')) });
    }
  }
  return out;
}

/** The Cards this word names: those whose own name it is first, then those that list it in Also Called. */
export function cardsNamed(word: string, cards: readonly NamedCard[]): NamedCard[] {
  const key = nameKey(word);
  if (!key) return [];
  const own = cards.filter((c) => nameKey(c.name) === key);
  return own.concat(cards.filter((c) => !own.includes(c) && c.also.some((a) => nameKey(a) === key)));
}
