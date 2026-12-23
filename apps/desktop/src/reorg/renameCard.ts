// "PUT JONAH ON JORY OAKE'S CARD TOO?" (Nick's K7, Dec 23; the Wrizors' menus-2 11): after a rename, the new name may be written in her Card's Also Called. The writing and its Undo are PRESETS-B's one press
// (store/storyBibleStore.ts takeFirstName); here is only which Card to ask about, and whether the press would work.
import { getJournalEntry } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { cardsNamed, nameKey, type NamedCard } from '../store/cardNames';
import { withAlsoCalled, wordsOf } from '../store/firstNames';

/** The Card to offer the new name to: the one the old name finds; else the one Card, and only one, whose name holds the old name as a word. Null when the new name already finds a Card, or it can take no more. */
export function cardFor(cards: readonly NamedCard[], from: string, to: string): NamedCard | null {
  if (cardsNamed(to, cards).length) return null;
  const whole = cardsNamed(from, cards)[0];
  const byWord = cards.filter((c) => wordsOf(c.name).some((w) => nameKey(w) === nameKey(from)));
  const card = whole ?? (byWord.length === 1 ? byWord[0] : null);
  // asked only where the press would write: the writer itself is tried, and nothing is saved (a Card whose kind has no definition on its Board says it can take a name, and the write then says no)
  return card && withAlsoCalled(liveBoxes(getJournalEntry(card.board)?.boxes), card.card.id, to, (k) => k, new Date().toISOString()) ? card : null;
}
