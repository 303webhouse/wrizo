// FACES FROM THEIR CARD (INK; the brief's section 3): their name and first line stand under the large one, and what the Card says is where the first throw begins. PURE: the Card's own words only, read and not sent.
import { rowsOfCard } from '../../store/cardKinds';
import { firstPlainLine } from '../../store/entryText';
import type { Box } from '../../types';

export interface CardSaid { name: string; line: string; words: string }

export function cardSaid(boxes: Box[], card: Box): CardSaid {
  const [first = '', ...rest] = (card.text ?? '').split('\n');
  const fields = card.cardKind ? rowsOfCard(boxes, card).flatMap((r) => (r.type === 'text' && typeof r.value === 'string' && r.value.trim() ? [`${r.name}: ${r.value.trim()}`] : [])) : [];
  const words = [...rest, ...fields].map((s) => s.trim()).filter(Boolean);
  return { name: firstPlainLine(first) ?? '', line: firstPlainLine(words[0] ?? '') ?? '', words: [first, ...words].join('\n') };
}
