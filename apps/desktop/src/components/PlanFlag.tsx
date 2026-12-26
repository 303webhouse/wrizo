import { useDeskLexicon } from '../store/deskLexicon';
import { firstLine } from '../store/entryText';
import { getJournalEntry, getPairedPageId } from '../store/persistence';
import type { JournalEntry } from '../types';

// A BOARD PAIRED WITH A PAGE, IN A LIST (Fable, Nov 30 6:12 pm; the Wrizors' Rail · Boards frame): a small flag says it is that Page's Plan Board. Read from the pairing itself; nothing is saved for it.
export const isPlanBoard = (e: JournalEntry): boolean => e.pageType === 'board' && getPairedPageId(e.id) != null;

/** An untitled Plan Board goes by its Page's name (the rail's own rule since PW1): the one she gave it, else its first words, cut at a whole word. Any other entry has no name from here (null). */
export function planName(e: JournalEntry, suffix: string): string | null {
  if (e.pageType !== 'board' || e.text.trim()) return null;
  const pageId = getPairedPageId(e.id);
  const page = pageId ? getJournalEntry(pageId) : null;
  if (!page) return null;
  return planNameOf(page, suffix);
}
/** The name a Page's Plan Board goes by. */
export function planNameOf(page: JournalEntry, suffix: string): string {
  const words = firstLine(page.text), cut = words.length > 44 ? `${words.slice(0, 44).replace(/\s+\S*$/, '')}…` : words;
  return `${page.pageSettings?.name?.trim() || cut || 'Untitled'} ${suffix}`;
}

export function PlanFlag() {
  const { t } = useDeskLexicon();
  return (
    <span data-plan-flag="" role="img" aria-label={t('boardPlanFlag')} title={t('boardPlanFlag')} style={{ display: 'inline-flex', verticalAlign: '-2px', marginRight: 6, color: 'var(--choice)' }}>
      <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M6 21V4M6 4h11l-2.5 4L17 12H6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" /></svg>
    </span>
  );
}
