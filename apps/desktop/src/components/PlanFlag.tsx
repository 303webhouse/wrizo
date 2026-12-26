import { useDeskLexicon, deskTerm } from '../store/deskLexicon';
import { namedKindOf } from '../store/boardKind';
import { liveBoxes } from '../store/boxTombstones';
import { kindsOn } from '../store/cardKinds';
import { heldLand } from '../store/placeSigns';
import { firstLine } from '../store/entryText';
import { getJournalEntry, getPairedPageId, getProject, isAutoSet, peekJournalEntries } from '../store/persistence';
import { compareSections } from '../store/place';
import type { JournalEntry } from '../types';

// A BOARD PAIRED WITH A PAGE, IN A LIST (Fable, Nov 30 6:12 pm; the Wrizors' Rail · Boards frame): a small flag says it is that Page's Plan Board. Read from the pairing itself; nothing is saved for it.
export const isPlanBoard = (e: JournalEntry): boolean => e.pageType === 'board' && getPairedPageId(e.id) != null;

/** What her lists call a Page: where it is the first of a whole's Sections, the whole's own name, else its first words (a novel's Plan is the novel's, never "Front Matter"'s); else the name she gave it, else its first words, cut at a whole word. */
export function pageCalled(page: JournalEntry): string {
  const set = page.projectId ? getProject(page.projectId) : null;
  const others = set && !isAutoSet(set) ? peekJournalEntries().filter((e) => e.projectId === set.id && !e.deletedAt && e.pageType !== 'board' && e.id !== page.id) : [];
  const leads = !!set && !isAutoSet(set) && !others.some((e) => compareSections(e, page) < 0);
  const whole = leads ? set.title.trim() : '', words = firstLine(page.text), cut = words.length > 44 ? `${words.slice(0, 44).replace(/\s+\S*$/, '')}…` : words;
  return (whole !== 'Untitled' ? whole : '') || (leads && others.length ? '' : page.pageSettings?.name?.trim()) || cut || 'Untitled';
}
/** A Board she has not named is called what it is (Fable, Dec 25): Map, Timeline, Family, by what it holds or the preset it was dealt from. A plain one has no name from here (null). Nothing is written. */
function boardWhat(e: JournalEntry): string | null {
  const boxes = liveBoxes(e.boxes ?? []);
  if (namedKindOf({ boxes }) === 'map' || heldLand(boxes) !== '') return deskTerm('boardViewMap');
  const deck = boxes.find((b) => b.deckStep)?.deckStep?.deck;
  const event = new Set(['event', ...kindsOn(boxes).filter((k) => k.name.trim().toLowerCase() === 'event').map((k) => k.id)]);
  if (deck === 'timeline' || boxes.some((b) => !!b.cardKind && event.has(b.cardKind))) return deskTerm('boardViewTimeline');
  if (deck === 'people-and-houses' || boxes.some((b) => ['parent', 'parent2', 'partner'].some((f) => !!b.fields?.[f]))) return deskTerm('boardViewFamily');
  return null;
}
/** An untitled Plan Board goes by its Page's name (the rail's own rule since PW1); another untitled Board by what it is. Any other entry has no name from here (null). */
export function planName(e: JournalEntry, suffix: string): string | null {
  if (e.pageType !== 'board' || e.text.trim()) return null;
  const pageId = getPairedPageId(e.id);
  const page = pageId ? getJournalEntry(pageId) : null;
  return page ? `${pageCalled(page)} ${suffix}` : boardWhat(e);
}

export function PlanFlag() {
  const { t } = useDeskLexicon();
  return (
    <span data-plan-flag="" role="img" aria-label={t('boardPlanFlag')} title={t('boardPlanFlag')} style={{ display: 'inline-flex', verticalAlign: '-2px', marginRight: 6, color: 'var(--choice)' }}>
      <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" /></svg>
    </span>
  );
}
