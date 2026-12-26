// SAVE A COPY (Nick's yes, Dec 26): a Page as it stands at her press, every Section of it, in order. Nobody sees a copy but her: no AI, no reader, no
// Export, no count, no Search. It leaves by Download Everything alone. The rows are persistence/copies.ts.
import type { JournalEntry } from '../types';
import { flushAll } from './flushRegistry';
import { flushNow, generateId, getJournalEntryIncludingDeleted, getProject } from './persistence';
import { COPY_PREFIX, copyRows, copyText, heldSets, putCopyRow, type CopyHead, type CopyRow } from './persistence/copies';
import { docCalled } from './docName';
import { wordCount } from './wordCount';
import { pageBodyBare, pageBodyFormatted } from './pageExport';
import { stripLine } from './markRuns';
import { docOfPage, keptOf } from '../reorg/pageActs';
import { withoutTrack } from './track';
import type { DownloadCopy } from './accountExportFiles';

export interface SavedCopy { id: string; name: string; at: string; words: number }

// A copy belongs to the document its head names, while that set still holds a Section; otherwise to the document that holds the Section she saved it from
// (a loose Page that grows a second Section keeps its copies with no write).
function belongs(head: CopyHead, setId: string | null, pages: ReadonlySet<string>, sets: ReadonlySet<string>): boolean {
  if (head.set && sets.has(head.set)) return head.set === setId;
  return pages.has(head.page);
}

/** The copies of the document this Page belongs to, newest first. Heads alone are read. */
export function savedCopiesOf(pageId: string): SavedCopy[] {
  const rows = copyRows();
  if (!rows.length) return [];
  const doc = docOfPage(pageId);
  if (!doc) return [];
  const setId = doc.set?.id ?? null, pages = new Set(doc.parts.map((p) => p.id)), sets = heldSets();
  return rows.filter((r) => belongs(r.head, setId, pages, sets))
    .map((r) => ({ id: r.id, name: r.head.name, at: r.head.at, words: r.head.words }))
    .sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));
}

// What a saved copy holds of a Section: what Copy To keeps of it (reorg/pageActs.ts keptOf), but not Track Changes' kept words (Fable, Dec 26: "off and it's
// gone"; in a copy they would outlive the switch, where she has no switch to press). Copy To goes on carrying them: that is a live Page with its own switch.
function sectionAsSaved(e: JournalEntry): JournalEntry {
  const kept = keptOf(e);
  if (kept.pageSettings) kept.pageSettings = withoutTrack(kept.pageSettings);
  return kept;
}

/** SAVE A COPY: the editors hand over what she has typed first. Returns the copy's id (null when there is no Page to copy). */
export function saveCopy(pageId: string, name = ''): string | null {
  flushAll();
  const doc = docOfPage(pageId);
  if (!doc) return null;
  const sections = doc.parts.map(sectionAsSaved);
  const head: CopyHead = { copy: 1, set: doc.set?.id ?? null, page: pageId, name: name.trim().slice(0, 120), at: new Date().toISOString(), words: sections.reduce((n, s) => n + wordCount(s.pageType === 'script' ? pageBodyBare(s) : s.text ?? ''), 0) };
  const id = COPY_PREFIX + generateId();
  putCopyRow(id, `${JSON.stringify(head)}\n${JSON.stringify(sections)}`);
  flushNow();
  return id;
}

export const sectionsIn = (text: string): JournalEntry[] => {
  try { const list = JSON.parse(text.slice(text.indexOf('\n') + 1)) as JournalEntry[]; return Array.isArray(list) ? list : []; } catch { return []; }
};

/** A copy's Sections, in her order, each under the id it had. */
export function copySections(id: string): JournalEntry[] {
  const text = copyText(id);
  return text ? sectionsIn(text) : [];
}

/** Delete: the row is emptied, on every device. What it held comes back for Undo. */
export function deleteCopy(id: string): string | null {
  const held = copyText(id);
  if (!held) return null;
  putCopyRow(id, '');
  flushNow();
  return held;
}
export function undoDeleteCopy(id: string, held: string): void { putCopyRow(id, held); flushNow(); }

const firstWords = (e: JournalEntry | undefined): string => (e?.text ?? '').split('\n').map((l) => stripLine(l).trim()).find(Boolean)?.slice(0, 60) ?? '';

function pageNameOf(r: CopyRow, sections: JournalEntry[]): string {
  const set = r.head.set ? getProject(r.head.set) : null;
  const page = getJournalEntryIncludingDeleted(r.head.page);
  return (set ? docCalled(set) : '') || page?.pageSettings?.name?.trim() || firstWords(page ?? undefined) || firstWords(sections[0]) || 'A Page';
}

/** Every copy on this device, for Download Everything, under its Page's name. */
export function copiesForDownload(): DownloadCopy[] {
  return copyRows().map((r) => {
    const sections = sectionsIn(r.text);
    return {
      page: pageNameOf(r, sections),
      name: r.head.name,
      at: r.head.at,
      parts: sections.map((s) => {
        const title = sections.length > 1 ? s.pageSettings?.name?.trim() : '';
        return `${title ? `#### ${title}\n\n` : ''}${pageBodyFormatted(s)}`;
      }),
    };
  });
}

// the checks' way in (the drawing is not here yet); nothing of the product reads this
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoCopies?: unknown }).wrizoCopies = { save: saveCopy, list: savedCopiesOf, sections: copySections, delete: deleteCopy, undo: undoDeleteCopy, download: copiesForDownload };
}
