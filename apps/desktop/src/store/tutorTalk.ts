// THE AI'S HISTORY (TUTOR-B; Nick, Dec 1, 3:26 pm; placed by Fable, Dec 2, 5:03 am). Two kinds of talk with the Tutor, kept apart:
//   FORMAL FEEDBACK about her text (a lens press or a Draft ask, sent) is KEPT, where the thread already lives (journal_entries.tutor), marked `kind: 'feedback'` (and `lens`) on its message and on the reply.
//   She can look back at it, and delete it. Nothing else about this is new saved data: two optional fields inside the existing JSON.
//   GENERAL TALK (anything else she types, and a prompt drawn from the deck) is NEVER written to the Page's record. It lives here, in memory, for the visit, and goes when she leaves the Page or signs out.
//   So it never syncs to the server. Closing and opening the Tutor's side during one visit keeps it: this module outlives the panel's open state.
// Pure and dependency-free (types only), so a browserless check (scripts/harness/ai-history-unit.mjs) runs the real functions.
import type { TutorMessage } from '../types/tutor';

/** Is this message part of the kept history? Only a formal ask and its reply carry the mark. */
export const isKept = (m: Pick<TutorMessage, 'kind'>): boolean => m.kind === 'feedback';

/** Where a message goes: a kept one is written to the Page's record, anything else is held in memory for the visit. */
export function routeMessage(m: TutorMessage, sinks: { keep: (m: TutorMessage) => void; hold: (m: TutorMessage) => void }): 'kept' | 'held' {
  if (isKept(m)) { sinks.keep(m); return 'kept'; }
  sinks.hold(m);
  return 'held';
}

const talk = new Map<string, TutorMessage[]>();
const listeners = new Set<() => void>();
let version = 0;
const bump = (): void => { version += 1; listeners.forEach((l) => { try { l(); } catch { /* a listener never breaks the talk */ } }); };

// How much of the Page the Tutor has read THIS VISIT. The cursor on a kept thread (journal_entries.tutor.lastRead) only exists when feedback is kept, so a visit of general talk keeps its own, in memory,
// and the next ask sends only what she has written since, as it always has. It goes with the talk.
const cursors = new Map<string, { at: string; chars: number }>();
export const visitCursor = (entryId: string): { at: string; chars: number } | undefined => cursors.get(entryId);
export function setVisitCursor(entryId: string, chars: number): void { cursors.set(entryId, { at: new Date().toISOString(), chars }); }

export const talkOf = (entryId: string): readonly TutorMessage[] => talk.get(entryId) ?? [];
export function holdTalk(entryId: string, m: TutorMessage): void { talk.set(entryId, [...talkOf(entryId), m]); bump(); }
/** She left this Page: its general talk goes. */
export function clearTalk(entryId: string): void { cursors.delete(entryId); if (talk.delete(entryId)) bump(); }
/** She signed out: all of it goes. */
export function clearAllTalk(): void { cursors.clear(); if (talk.size) { talk.clear(); bump(); } }
export const subscribeTalk = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const talkVersion = (): number => version;

/** The thread she sees and the model is sent: what is kept on the Page plus this visit's talk, in the order it happened (a tie keeps the kept one first). */
export function threadOf(kept: readonly TutorMessage[] | undefined, entryId: string): TutorMessage[] {
  return [...(kept ?? []).map((m, i) => ({ m, i })), ...talkOf(entryId).map((m, i) => ({ m, i: 1e6 + i }))]
    .sort((a, b) => (a.m.at < b.m.at ? -1 : a.m.at > b.m.at ? 1 : a.i - b.i))
    .map((x) => x.m);
}

/** The ids one delete takes: a kept ask and the reply that follows it (a kept reply and the ask before it). Anything not kept takes only itself. */
export function exchangeIds(kept: readonly TutorMessage[], id: string): string[] {
  const i = kept.findIndex((m) => m.id === id);
  if (i < 0) return [];
  const m = kept[i];
  if (!isKept(m)) return [id];
  if (m.role === 'writer') { const next = kept[i + 1]; return next && next.role === 'tutor' && isKept(next) ? [id, next.id] : [id]; }
  const prev = kept[i - 1];
  return prev && prev.role === 'writer' && isKept(prev) ? [prev.id, id] : [id];
}

/** An exchange as plain text, for saving it as a card or a document: her words, then the Tutor's, with nothing else added. */
export function exchangeText(messages: readonly Pick<TutorMessage, 'role' | 'text'>[], names: { writer: string; tutor: string }): string {
  return messages.map((m) => `${m.role === 'writer' ? names.writer : names.tutor}: ${m.text}`).join('\n\n');
}
