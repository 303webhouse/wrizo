import { getJournalEntry } from './persistence/entries';

/** The Page or Board she has open, read from the address (#/page/<id>), as the one record to send. Null when none is open. */
export function openEntryFromAddress(): { kind: 'page' | 'board'; record: object } | null {
  const m = /^#\/page\/([^/?#]+)/.exec(typeof location === 'undefined' ? '' : location.hash);
  if (!m) return null;
  const entry = getJournalEntry(decodeURIComponent(m[1]));
  if (!entry) return null;
  return { kind: (entry as { pageType?: string }).pageType === 'board' ? 'board' : 'page', record: entry as unknown as object };
}
