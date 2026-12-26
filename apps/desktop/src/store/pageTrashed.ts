// SHE STAYS IN HER ROOM (TRUST; Fable, Dec 25, 4:36 pm, find 1). A Page thrown away while she is on it: she goes to the Page of the same Project she changed last, or to the Shelf where there is none, and a line
// says it is in the Trash, with Put It Back. The line is kept in memory only; nothing of it is saved.
import { useSyncExternalStore } from 'react';
import { getJournalEntries, getJournalEntryIncludingDeleted, getProject, getSystemKind, isAutoSet } from './persistence';
import { NOTEBOOK, projectOfEntry } from '../reorg/railData';
import { routeForEntry } from './routeForEntry';
import { withoutFontMarks } from './markRuns';

/** `name` is the Page's as her lists say it ('' for one with no words and no name of its own). */
export interface PageTrashed { id: string; name: string; to: string }

let note: PageTrashed | null = null;
const listeners = new Set<() => void>();
export function setPageTrashed(next: PageTrashed | null): void { if (note === next) return; note = next; listeners.forEach((l) => l()); }
export function usePageTrashed(): PageTrashed | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => note);
}

/** Where she goes from a Page that is in the Trash, and what the line will say; null for a Page that is not there at all (deleted for good, or never was). */
export function afterTrash(id: string): PageTrashed | null {
  const gone = getJournalEntryIncludingDeleted(id);
  // a Page only: a Board thrown away from inside it goes where it went before (Fable's word is for the Page)
  if (!gone?.deletedAt || gone.pageType === 'board') return null;
  const set = gone.projectId ? getProject(gone.projectId) : null;
  const own = !!set && !isAutoSet(set);
  const project = projectOfEntry(gone);
  // never a Section of the Page that is going, and never a Board
  const next = !project || project === NOTEBOOK ? null
    : getJournalEntries().filter((e) => e.id !== id && e.pageType !== 'board' && !getSystemKind(e) && !(own && e.projectId === gone.projectId) && projectOfEntry(e) === project)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null;
  const first = withoutFontMarks(gone.text ?? '').trim().split('\n')[0].trim();
  const name = (own ? set.title.trim() : '') || (first.length > 40 ? `${first.slice(0, 40).trim()}…` : first) || (gone.pageSettings?.name?.trim() ?? '');
  return { id, name, to: next ? routeForEntry(next) : '/shelf' };
}
