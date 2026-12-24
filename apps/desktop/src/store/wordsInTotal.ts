import type { JournalEntry } from '../types';
import { wordCount } from './wordCount';

// What a Section adds to a TOTAL of her words. A Bibliography's lines are not in her words total (Nick, Dec 15), lines she types herself included; the server's words_written leaves them out the same way (apps/server/src/sync.ts).
// A Page's or a Section's OWN count is still store/wordCount.ts.
export const wordsInTotal = (e: Partial<Pick<JournalEntry, 'text' | 'pageSettings'>>): number => (e.pageSettings?.template === 'bibliography' || e.pageSettings?.builds ? 0 : wordCount(e.text ?? ''));   // nor a Section from her world, hers to edit or not (Dec 24)
