// TRACK CHANGES' KEPT COPIES, FOR DOWNLOAD EVERYTHING AND NOTHING ELSE (TRUST; Nick's yes, Dec 24, 1:54 pm: the download carries them, labelled). The one reader of the copy for a way out: the egress census
// (harness/egress-census-dec22.mjs, E6) holds that only store/accountExport.ts calls this.
import { getDeletedEntries, getJournalEntries } from './persistence';
import { stripLine } from './markRuns';
import { readTrack } from './track';
import type { TrackedCopy } from './accountExportFiles';

/** Each Page on this device with Track Changes on, the Trash's too: its name, the day, and the words as they were kept. */
export function trackedCopies(): TrackedCopy[] {
  return [...getJournalEntries(), ...getDeletedEntries()].flatMap((e) => {
    const t = readTrack(e.pageSettings);
    if (!t) return [];
    const name = e.pageSettings?.name?.trim() || t.words.split('\n').map((l) => stripLine(l).trim()).find(Boolean)?.slice(0, 60) || 'A Page';
    return [{ name, day: t.at.slice(0, 10), words: t.words }];
  });
}
