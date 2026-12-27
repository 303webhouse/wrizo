import type { Box } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { liveBoxes } from './boxTombstones';
import { fieldsOfKind, kindsOn } from './cardKinds';
import { nameKey } from './cardNames';
import { whenOf } from './eventKind';
import { walkOrder } from './walk';
import { namesAPerson } from './keptNew';

// WHAT THE THREE ASKERS ARE SENT (TUTOR-B). Pure. A Card is its first line, the rest of its words, and the fields that hold something, each under her name for it; a linked field goes as the name it points at (a
// kept Silhouette or figure has no name and does not go). The limits are the server's (questions.ts).

export interface SentCard { title: string; text: string; fields: Array<[string, string]> }
export interface SentEvent extends SentCard { id: string; when: string }
type Say = (k: DeskTermId) => string;
/** the name a link points at, or null where it points at nothing that stands */
export type LinkName = (value: { e: string; b?: string }) => string | null;

const MOST = 2000, MOST_FIELDS = 24, MOST_CARDS = 200;
const words = (box: Box): { title: string; text: string } => {
  const [first, ...rest] = (box.text ?? '').split('\n');
  return { title: first.trim().slice(0, MOST), text: rest.join('\n').trim().slice(0, MOST) };
};

export function sentCard(boxes: Box[], card: Box, linkName: LinkName): SentCard | null {
  const fields: Array<[string, string]> = [];
  for (const f of card.cardKind ? fieldsOfKind(boxes, card.cardKind) : []) {
    const v = card.fields?.[f.id];
    const value = typeof v === 'string' ? v.trim() : v && v.e ? linkName(v) : null;
    if (value && fields.length < MOST_FIELDS) fields.push([f.name, value.slice(0, MOST)]);
  }
  const { title, text } = words(card);
  return title || text || fields.length ? { title, text, fields } : null;
}

/** her Cards of one of the app's kinds (by its id, or by her name for it), in the Board's own order */
const cardsOfKind = (boxes: Box[], id: string, word: string): Box[] => {
  const ids = new Set([id, ...kindsOn(boxes).filter((k) => (id === 'person' ? namesAPerson(k.name, word) : nameKey(k.name) === nameKey(word))).map((k) => k.id)]);
  return walkOrder(liveBoxes(boxes)).filter((b) => b.kind === 'text' && !!b.cardKind && ids.has(b.cardKind));
};
const sent = (boxes: Box[], cards: Box[], linkName: LinkName): SentCard[] => cards.map((c) => sentCard(boxes, c, linkName)).filter((c): c is SentCard => !!c).slice(0, MOST_CARDS);

export const isPersonCard = (boxes: Box[], card: Box, t: Say): boolean => card.kind === 'text' && cardsOfKind(boxes, 'person', t('peopleKindPerson')).some((b) => b.id === card.id);
export const personCards = (boxes: Box[], t: Say, linkName: LinkName): SentCard[] => sent(boxes, cardsOfKind(boxes, 'person', t('peopleKindPerson')), linkName);
export const ruleCards = (boxes: Box[], t: Say, linkName: LinkName): SentCard[] => sent(boxes, cardsOfKind(boxes, 'rule', t('worldKindRule')), linkName);

/** her events (the Cards that hold a When), in the Board's one order: a stretch is from one of them to another */
export function eventCards(boxes: Box[], t: Say): SentEvent[] {
  const say = { event: t('eventKind'), when: t('eventFieldWhen') };
  const out: SentEvent[] = [];
  for (const b of walkOrder(liveBoxes(boxes))) {
    const when = b.kind === 'text' ? whenOf(boxes, b, say) : undefined;
    if (when) out.push({ id: b.id, when, ...words(b), fields: [[say.when, when.slice(0, MOST)]] });
  }
  return out;
}
/** the events from one to the other, whichever was picked first */
export function stretch(events: readonly SentEvent[], from: string, to: string): SentCard[] {
  const a = events.findIndex((e) => e.id === from), b = events.findIndex((e) => e.id === to);
  if (a < 0 || b < 0) return [];
  return events.slice(Math.min(a, b), Math.max(a, b) + 1).slice(0, MOST_CARDS).map(({ title, text, fields }) => ({ title, text, fields }));
}
