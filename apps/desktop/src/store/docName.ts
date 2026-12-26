// WHAT A DOCUMENT IS CALLED (Fable, Dec 25, 6:12): the name she gave it; until she gives one, the first words of its first Section that has any;
// 'Untitled' only while none has. Nothing is written for it. Every place that shows a document's name asks here.
import type { JournalEntry, Project } from '../types';
import { peekJournalEntries } from './persistence';
import { compareSections } from './place';
import { firstLine } from './entryText';

/** What stands where she has typed no name: the app writes 'Untitled', or Flux's word for it. */
export const unnamedDoc = (title: string | null | undefined): boolean => { const t = (title ?? '').trim(); return !t || t === 'Untitled' || t === 'Unnamed'; };

export function docCalled(set: Pick<Project, 'id' | 'title'>): string {
  if (!unnamedDoc(set.title)) return set.title.trim();
  let lead: Readonly<JournalEntry> | null = null;
  for (const e of peekJournalEntries()) {
    if (e.projectId !== set.id || e.deletedAt || e.purgedAt || e.pageType === 'board' || !e.text.trim()) continue;
    if (!lead || compareSections(e as JournalEntry, lead as JournalEntry) < 0) lead = e;
  }
  return lead ? firstLine(lead.text).slice(0, 240) : set.title.trim() || 'Untitled';
}
