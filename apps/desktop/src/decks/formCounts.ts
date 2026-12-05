import type { DeckDefinition, DeckAnswers, DeckRoom } from './types';

// The deck library in Machina's dress: two pieces of DATA the panel needs, both read from the real registry. blockRangeLabel(deck) is a row's block count: a RANGE where the deal question changes it (Three-Act 6-9, Argumentative Essay 5-7), one number where it does not (Story Circle 8), nothing for a deck that deals a block per page the writer picks (From my pages); computed from the deck's own deal() over every combination of its choice questions, so it cannot drift. FORMS_GROUPS is Machina's seven group labels, each with its decks; the registry's rooms map onto them (a group's `room` is its decks' room; the label is the lexicon's), and every registered deck appears exactly once. The one hand-set figure: Character Study reads "2-4 x" (two to four characters, a count the writer chooses). [formCounts §1]

/** every distinct block total the deck can deal, over all combinations of its CHOICE questions (a pages question is skipped: it has no fixed total) */
function totals(deck: DeckDefinition): number[] {
  const choice = deck.questions.filter((q) => q.kind !== 'pages');
  if (deck.questions.some((q) => q.kind === 'pages')) return [];
  let combos: DeckAnswers[] = [{}];
  for (const q of choice) combos = combos.flatMap((c) => q.options.map((o) => ({ ...c, [q.id]: o.id })));
  return [...new Set(combos.map((a) => deck.deal(a).length))].sort((x, y) => x - y);
}

const HAND_SET: Record<string, string> = { 'character-study': '2–4 ×' };

export function blockRangeLabel(deck: DeckDefinition): string {
  if (HAND_SET[deck.id]) return HAND_SET[deck.id];
  const t = totals(deck);
  if (t.length === 0) return '';
  return t[0] === t[t.length - 1] ? String(t[0]) : `${t[0]}–${t[t.length - 1]}`;
}

/** the fewest and the most Cards the deck can deal, for "Makes N to M Cards"; null where it has no fixed total (From my pages) */
export function cardRange(deck: DeckDefinition): readonly [number, number] | null {
  const t = totals(deck);
  return t.length ? [t[0], t[t.length - 1]] : null;
}

/** Intake's "N BLOCKS" for a pick: the exact total when the pick settles every deal question (deal() on those answers), else the deck's range (a question is still to be asked); '' when it has no fixed total (From my pages). */
export function blocksFor(deck: DeckDefinition, answers: DeckAnswers): string {
  if (HAND_SET[deck.id]) return HAND_SET[deck.id];
  if (deck.questions.some((q) => q.kind === 'pages')) return '';
  return deck.questions.every((q) => answers[q.id] != null) ? String(deck.deal(answers).length) : blockRangeLabel(deck);
}

/** the lexicon key of a deck's cover line (W4's helpCover<Deck>) - the row's second column */
export const coverTermKey = (deckId: string): string => 'helpCover' + deckId.split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join('');

export interface FormsGroup { group: string; room: DeckRoom; decks: readonly string[] }

/** Machina's group labels (the `group` strings are the canonical English kickers; the panel reads the lexicon's deckRoom* words for display) and their decks, in the mockup's order. */
export const FORMS_GROUPS: readonly FormsGroup[] = [
  { group: 'FICTION', room: 'fiction', decks: ['three-act', 'hero-journey', 'story-circle', 'character-study', 'scene-sequel', 'relationship-map', 'timeline', 'memory-map', 'image-bank', 'collection-order'] },
  { group: 'WORLD', room: 'speculative', decks: ['worldbuilding'] },
  { group: 'SCREEN', room: 'screen', decks: ['feature-screenplay'] },
  { group: 'ACADEMIC', room: 'academy', decks: ['thesis', 'argument-essay', 'research-paper', 'literature-map', 'narrow-my-question'] },
  { group: 'BUSINESS', room: 'business', decks: ['grant', 'business-proposal', 'pitch-story', 'logic-model', 'comparable-books', 'stakeholder-map'] },
  { group: 'NEWSROOM', room: 'newsroom', decks: ['feature-story', 'interview-notes', 'source-map', 'fact-check-ledger'] },
  { group: 'YOUR FILES', room: 'every', decks: ['from-my-pages'] },
];
