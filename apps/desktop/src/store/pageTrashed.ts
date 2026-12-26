// SHE STAYS IN HER ROOM (TRUST; Fable, Dec 25, 4:36 pm, find 1). A Page thrown away while she is on it: she goes to the Page of the same Project she changed last, or to the Shelf where there is none, and a line
// says it is in the Trash, with Put It Back. The line is kept in memory only; nothing of it is saved.
import { useSyncExternalStore } from 'react';
import type { JournalEntry } from '../types';
import { namedKindOf } from './boardKind';
import { getJournalEntries, getJournalEntryIncludingDeleted, getProject, getSystemKind, isAutoSet, projectGoneWith, unpairedFrom } from './persistence';
import { NOTEBOOK, projectOfEntry } from '../reorg/railData';
import { routeForEntry } from './routeForEntry';
import { cutAtWord } from './entryText';
import { headOf } from '../reorg/pageHead';

/** `name` is the Page's as her lists say it ('' for one with no words and no name of its own). */
export interface PageTrashed { id: string; name: string; to: string; /** the Page a Board was a Plan of */ owner?: string; /** the whole Project that went, and this with it */ project?: string }

let note: PageTrashed | null = null;
const listeners = new Set<() => void>();
export function setPageTrashed(next: PageTrashed | null): void { if (note === next) return; note = next; listeners.forEach((l) => l()); }
export function usePageTrashed(): PageTrashed | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => note);
}

// the Page a Board is a Plan of (the pairing: its first Plan, or a Board of the kind Plan joined to it whole). Read here because the Board is already in the Trash.
const joined = (a: JournalEntry, id: string): boolean => (a.pageLinks ?? []).some((l) => !l.deletedAt && !l.aBoxId && !l.bBoxId && l.bEntryId === id);
// (trashing a Page's first Plan unpairs it, so which Page it was is remembered for this visit: store/persistence/planPairing.ts)
const ownerOf = (board: JournalEntry): JournalEntry | null => getJournalEntries().find((e) => e.pageType !== 'board'
  && (e.id === unpairedFrom.get(board.id) || e.planBoardId === board.id || (namedKindOf(board) === 'plan' && (joined(board, e.id) || joined(e, board.id))))) ?? null;

/** Where she goes from a Page or a Board that is in the Trash, and what the line will say; null for a Page that is not there at all (deleted for good, or never was). */
export function afterTrash(id: string): PageTrashed | null {
  const gone = getJournalEntryIncludingDeleted(id);
  // Boards too (Fable, Dec 25, 6:12 pm); never one of the app's own
  if (!gone?.deletedAt || getSystemKind(gone)) return null;
  const went = projectGoneWith(id);   // her Project went, and this with it: the line says its name, and puts all of it back
  if (went) return { id, name: went.name, to: '/shelf', project: went.id };
  const board = gone.pageType === 'board';
  const set = gone.projectId ? getProject(gone.projectId) : null;
  const own = !!set && !isAutoSet(set);
  const project = projectOfEntry(gone);
  // a Board that is a Page's own leaves her at that Page
  const owner = board ? ownerOf(gone) : null;
  // else never a Section of the Page that is going, and never a Board
  const next = owner ?? (!project || project === NOTEBOOK ? null
    : getJournalEntries().filter((e) => e.id !== id && e.pageType !== 'board' && !getSystemKind(e) && !(own && !board && e.projectId === gone.projectId) && projectOfEntry(e) === project)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] ?? null);
  const name = (own && !board ? set.title.trim() : '') || cutAtWord(headOf(gone), 40);   // (as her lists call it: her name for it, else its first words)
  return { id, name, to: next ? routeForEntry(next) : '/shelf', ...(owner && unpairedFrom.get(id) === owner.id ? { owner: owner.id } : {}) };
}
