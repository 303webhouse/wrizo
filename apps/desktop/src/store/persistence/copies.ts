// SAVE A COPY (Nick's yes, Dec 26): THE ROWS. One row a copy in the old `drafts` collection, which nothing else writes but purgeProject. The server keeps it
// as it keeps any draft; no change there. A row is `copy-<id>`: its first line a small head (JSON), then the Sections. Lists read heads alone. An emptied
// row (text '') is how this table deletes, so every device drops it, and an emptied row is no copy. This file knows rows and Page ids; what a document is,
// store/savedCopies.ts knows.
import type { JournalEntry } from '../../types';
import { cache } from './core';
import { saveDraft } from './drafts';
import { getProject } from './projects';
import { isAutoSet } from './reload';

export const COPY_PREFIX = 'copy-';
/** `set`: the document it was saved from, when that is a set of her own; `page`: the Section she was on. */
export interface CopyHead { copy: 1; set: string | null; page: string; name: string; at: string; words: number }
export interface CopyRow { id: string; head: CopyHead; text: string }

export const isCopyRow = (id: string): boolean => id.startsWith(COPY_PREFIX);

export function headOf(text: string): CopyHead | null {
  const end = text.indexOf('\n');
  if (end < 0) return null;
  try { const h = JSON.parse(text.slice(0, end)) as CopyHead; return h && h.copy === 1 && typeof h.page === 'string' ? h : null; } catch { return null; }
}

export function copyRows(): CopyRow[] {
  return cache.drafts.flatMap((d) => {
    if (!isCopyRow(d.id) || !d.text) return [];
    const head = headOf(d.text);
    return head ? [{ id: d.id, head, text: d.text }] : [];
  });
}

export const copyText = (id: string): string | null => (isCopyRow(id) ? cache.drafts.find((d) => d.id === id)?.text || null : null);
/** Written, or emptied with ''. */
export function putCopyRow(id: string, text: string): void { if (isCopyRow(id)) saveDraft(id, text); }

/** The sets that still hold a Section of hers, alive or in the Trash. A Board is not a Section; a Page deleted for good holds nothing. */
export function heldSets(): Set<string> {
  return new Set(cache.journalEntries.flatMap((e) => (!e.purgedAt && e.projectId && e.pageType !== 'board' ? [e.projectId] : [])));
}

/** BEFORE A PAGE IS DELETED FOR GOOD: a copy saved while it stood alone, where it now stands among others in a set, goes with that set. One Section
 *  deleted for good does not touch the document's copies: that is what a copy is for. */
export function rehomeCopies(entry: JournalEntry): void {
  const set = entry.projectId ? getProject(entry.projectId) : null;
  if (!set || isAutoSet(set)) return;
  if (!cache.journalEntries.some((e) => e.id !== entry.id && e.projectId === set.id && !e.purgedAt && e.pageType !== 'board')) return;
  const sets = heldSets();
  for (const r of copyRows()) {
    if (r.head.page !== entry.id || (r.head.set && sets.has(r.head.set))) continue;
    putCopyRow(r.id, `${JSON.stringify({ ...r.head, set: set.id })}${r.text.slice(r.text.indexOf('\n'))}`);
  }
}

/** DELETED FOR GOOD: when no Section of the document is left alive or in the Trash, its copies are emptied. Run after a delete for good, and after a sync
 *  (another device may have made a copy while it was offline). Only a Page KNOWN to be deleted for good empties anything: a row not yet here never does.
 *  One narrow gap, accepted (Fable, Dec 26): a copy made with no network of a loose Page, which another device meanwhile grew by a Section and then deleted
 *  the first for good, is emptied. */
export function sweepCopies(): void {
  const rows = copyRows();
  if (!rows.length) return;
  const sets = heldSets();
  const gone = new Set(cache.journalEntries.flatMap((e) => (e.purgedAt ? [e.id] : [])));
  for (const r of rows) if (gone.has(r.head.page) && !(r.head.set && sets.has(r.head.set))) putCopyRow(r.id, '');
}
