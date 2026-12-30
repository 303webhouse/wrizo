// WHEN SHE LAST HAD FEEDBACK OPEN (NOMAD; Nick, Dec 30, 2026, 10:51 am: Wrizo may remember when a writer last opened Feedback on each Page; Fable, 10:53 am). With each Page, and each Board, ONE moment and nothing
// else: no count, no history, not how long. An answer newer than it is one she has not seen, on this day and the next; where there is no moment yet, everything counts as seen (what comes in this sitting is
// nomad/pinPlaces.ts's), so that her old Pages do not all light up at once. Readers' comments will be measured by the same moment when they come.
//
// It is an account fact, `feedbackSeen` (reorg/prefsSaved.ts), a stamp a Page, and NOT on the Page's own record: to open Feedback is no change to a Page, and there it would have put the Page first in Recent, made
// a Saved Copy of it and been sent as an edit. The later of two devices' moments wins, Page by Page. The newest 200 are kept; a Page deleted for good leaves none. It is in no Export of hers but Download
// Everything (the server's own copy of her account), and in nothing that is asked of the AI.
import { getPref, SEEN_FACT, setPref, setSeenGone } from '../reorg/prefsSaved';
import type { JournalEntry } from '../types';
import type { TutorMessage } from '../types/tutor';
import { getJournalEntry } from './persistence';
import { purgedEntryIds } from './persistence/purge';

setSeenGone(purgedEntryIds);

/** When the newest kept answer of a talk came, or ''. */
export const newestAnswer = (messages: readonly TutorMessage[] | undefined): string => (messages ?? []).reduce((at, m) => (m.role === 'tutor' && m.at > at ? m.at : at), '');

const moments = (): Record<string, string> => ({ ...((getPref(SEEN_FACT)?.fieldAt ?? {}) as Record<string, string>) });

/** Feedback stands open in front of her on this Page or Board. (One that is not made yet has no record, and leaves no moment.) */
export function feedbackOpenOn(id: string): void {
  const e = getJournalEntry(id); if (!e) return;
  const at = moments(), now = new Date().toISOString();
  at[id] = [now, newestAnswer(e.tutor?.messages), at[id] ?? ''].reduce((a, b) => (b > a ? b : a));   // (an answer another device dated a little ahead of this one's clock is seen all the same)
  setPref(SEEN_FACT, { ...Object.fromEntries(Object.keys(at).map((k) => [k, 1])), fieldAt: at });
}

/** Of these Pages and Boards, those with an answer she has not seen, the newest answer first. */
export function unseenAmong(entries: readonly JournalEntry[]): JournalEntry[] {
  const at = moments();
  return entries.map((e) => ({ e, came: newestAnswer(e.tutor?.messages) })).filter(({ e, came }) => !!came && !!at[e.id] && came > at[e.id]).sort((a, b) => (a.came < b.came ? 1 : a.came > b.came ? -1 : 0)).map(({ e }) => e);
}
