// A WHOLE PROJECT TO THE TRASH, AND BACK (Fable, Dec 26: a writer could make a Project five ways and never throw one away). All of it goes at ONE moment, so what went together is read from
// `deletedAt` and nothing new is saved: every Page and Board, the sets, the Project itself. Nothing is purged.
import { cache, clone } from './core';
import { saveDrawer, softDeleteDrawer } from './drawers';
import { getJournalEntry, softDeleteEntry } from './entries';
import { saveProject } from './projects';
import { softDeleteProject } from './purge';
import { getJournalEntryIncludingDeleted, restoreEntry } from './restore';

export function trashWholeProject(drawerId: string, entryIds: readonly string[], at: string = new Date().toISOString()): void {
  const rows = [...new Set(entryIds)].flatMap((id) => { const e = getJournalEntry(id); return e ? [e] : []; });
  // Pages first: a Page's own Board then keeps its pairing, as it does when the Page has gone before it
  for (const e of [...rows.filter((r) => r.pageType !== 'board'), ...rows.filter((r) => r.pageType === 'board')]) softDeleteEntry(e.id, at);
  for (const set of cache.projects.filter((p) => p.drawerId === drawerId && !p.deletedAt)) softDeleteProject(set.id, at);
  softDeleteDrawer(drawerId, at);
}

/** The Project a thing in the Trash went with, by the moment alone; null once the Project is back, and for anything thrown by itself. */
export function projectGoneWith(entryId: string): { id: string; name: string } | null {
  const at = getJournalEntryIncludingDeleted(entryId)?.deletedAt;
  const d = at ? cache.drawers.find((x) => x.deletedAt === at && !x.purgedAt) : undefined;
  return d ? { id: d.id, name: d.name } : null;
}

/** Everything that went at that moment comes back: the Project, its sets, every Page and Board. */
export function restoreWholeProject(drawerId: string): void {
  const d = cache.drawers.find((x) => x.id === drawerId && !x.purgedAt);
  const at = d?.deletedAt;
  if (!d || !at) return;
  const { deletedAt: _d, ...live } = d;
  saveDrawer(live);
  for (const set of cache.projects.filter((p) => p.drawerId === drawerId && p.deletedAt === at && !p.purgedAt)) { const { deletedAt: _s, ...rest } = clone(set); saveProject(rest); }
  for (const id of cache.journalEntries.filter((e) => e.deletedAt === at && !e.purgedAt).map((e) => e.id)) restoreEntry(id);
}
