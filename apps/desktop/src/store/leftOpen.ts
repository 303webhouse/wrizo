// WHAT DID YOU LEAVE OPEN? (PRESETS-B; silhouettes-build-brief-dec23.md, section 4). Pure: which questions stand in an opened Card's EMPTY lines. The questions hang on a line's fixed id, so they stay right when she
// renames it; a line she added herself is asked by its own name. Nothing here is filled in, sent or saved, and a question is never her words: it is only ever drawn where a line is empty.
import { kindsOn, rowsOfCard } from './cardKinds';
import type { DeskTermId } from './lexicon/terms';
import type { Box } from '../types';
import { namesAPerson } from './keptNew';

export type AskedKind = 'person' | 'house' | 'place' | 'event' | 'word';
type Asks = Readonly<Record<string, DeskTermId>>;
/** by the line's id, per kind; `picture` names the line the portrait stands for */
const ASKS: Record<AskedKind, { picture?: string; portrait?: DeskTermId; lines: Asks }> = {
  person: { picture: 'portrait', portrait: 'openPortrait', lines: { alsocalled: 'openAlsoCalled', parent: 'openParent', parent2: 'openParent2', partner: 'openPartner', house: 'openHouse', born: 'openWhen', bio: 'openBio' } },
  house: { picture: 'crest', portrait: 'openCrest', lines: { history: 'openHistoryHouse', seat: 'openSeat' } },
  place: { picture: 'picture', portrait: 'openPicture', lines: { alsocalled: 'openAlsoCalled', size: 'openSize', condition: 'openCondition', terrain: 'openTerrain', weather: 'openWeather', history: 'openHistoryPlace' } },
  event: { lines: { when: 'openWhen' } },
  word: { lines: { alsocalled: 'openWordAlso', means: 'openWordMeans', said: 'openWordSaid', whose: 'openWordWhose' } },
};

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** The kinds that are asked: a Person, a House, a Place or an Event, by the presets' ids or the kind's own name (as their faces are told, reorg/CardFields.tsx). */
export function askedKind(boxes: Box[], card: Box, eventWord = 'Event'): AskedKind | null {
  const name = plain(kindsOn(boxes).find((k) => k.id === card.cardKind)?.name ?? '');
  if (card.cardKind === 'person' || namesAPerson(name)) return 'person';
  if (card.cardKind === 'house' || name === 'house') return 'house';
  if (card.cardKind === 'studio-place' || name === 'place') return 'place';
  if (card.cardKind === 'event' || name === plain(eventWord)) return 'event';
  if (card.cardKind === 'word' || name === 'word') return 'word';
  return null;
}

/** `portrait`: the question in the picture's empty place, or null. `lines`: her empty lines in the Card's order, each with its question */
export interface LeftOpen { kind: AskedKind; portrait: string | null; lines: { id: string; ask: string }[] }

export function leftOpen(boxes: Box[], card: Box, say: (k: DeskTermId) => string): LeftOpen | null {
  const kind = card.kind === 'text' && card.cardKind ? askedKind(boxes, card, say('eventKind')) : null;
  if (!kind) return null;
  const asks = ASKS[kind], rows = rowsOfCard(boxes, card);
  const empty = (value: unknown): boolean => value === null || value === undefined || (typeof value === 'string' && !value.trim());
  const picture = asks.picture ? rows.find((r) => r.id === asks.picture) : undefined;
  const lines = rows.flatMap((r) => {
    if (r.id === asks.picture || !empty(r.value) || r.name === null) return [];
    const term = asks.lines[r.id], own = (r.name ?? '').trim();
    const ask = term ? say(term) : own ? (own.endsWith('?') ? own : `${own}?`) : null;
    return ask ? [{ id: r.id, ask }] : [];
  });
  return { kind, portrait: picture && empty(picture.value) && asks.portrait ? say(asks.portrait) : null, lines };
}
