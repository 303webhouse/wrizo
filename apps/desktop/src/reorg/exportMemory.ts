// WHAT THE EXPORT WINDOW REMEMBERS (Nick, Dec 21, his S1 and S3 and "A"; Fable, 1:46 pm: with the Page, whatever kind it is). Her LAST WAY OUT, the file NAME she typed, and (Fable, Dec 23, 11:19 pm) her tick to send her COMMENTS with a Word file.
//   - A made Doc keeps them in its own settings (docSettings.export.last and .name), beside the Plan tick and the Sources. A loose Page keeps the same two in pageSettings.export, as it keeps its style guide.
//   - Both are absent until she chooses (never null), so a Page that never exported syncs byte-identically. An older device carries the keys through (docSettings.ts keeps what it does not know).
//   - Two devices: as every Doc setting does today, the later save of the record wins.
//   - A value that is not one of the ways out reads as not set. Writing the same value again writes nothing, so exporting the same way twice never moves a loose Page in Recent.
//   - A typed name NEVER renames the Page. One that is the Page's own name is not kept, so a later rename of the Page carries to its files.
import type { JournalEntry, PageSettings } from '../types';
import { getJournalEntry, saveJournalEntry } from '../store/persistence';
import { wholePageSettings } from '../store/wholePageSettings';
import { safeFilenameBase } from '../store/pageExport';
import { docSettingsOf, hasMadeDoc, setDocSetting } from './docSettings';

export const WAYS_OUT = ['docx', 'pdf', 'html', 'epub', 'md', 'txt', 'pdf-page', 'pdf-script', 'fountain', 'fdx'] as const;
export type WayOut = (typeof WAYS_OUT)[number];
export const isWayOut = (v: unknown): v is WayOut => typeof v === 'string' && (WAYS_OUT as readonly string[]).includes(v);
export const NAME_MAX = 200;

export interface ExportMemory { last?: WayOut; name?: string; comments?: true }

const readable = (v: unknown): ExportMemory => {
  const o = (v && typeof v === 'object' ? v : {}) as { last?: unknown; name?: unknown; comments?: unknown };
  return { ...(isWayOut(o.last) ? { last: o.last } : {}), ...(typeof o.name === 'string' && o.name.trim() ? { name: o.name } : {}), ...(o.comments === true ? { comments: true as const } : {}) };
};

/** What this Page (its Doc, or itself when loose) remembers about going out. Empty when nothing was ever chosen. */
export function exportMemoryOf(entryId: string): ExportMemory {
  const e = getJournalEntry(entryId);
  if (!e) return {};
  return readable(hasMadeDoc(entryId) ? docSettingsOf(entryId).export : e.pageSettings?.export);
}

/**
 * Remember a way out, a typed file name, her Comments tick, or any of them. `name: null` (or '' or the Page's own name, given as `pageName`) takes the typed name off; `comments: false` takes the tick off. Returns whether anything was written: a refused value, a
 * missing Page, or what is already kept, writes nothing.
 */
export function rememberExport(entryId: string, patch: { last?: WayOut; name?: string | null; comments?: boolean }, pageName = ''): boolean {
  const e = getJournalEntry(entryId);
  if (!e) return false;
  if (patch.last !== undefined && !isWayOut(patch.last)) return false;
  const typed = patch.name === undefined || patch.name === null ? patch.name : patch.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const name = typed === '' || (typed && typed === pageName.trim()) ? null : typed;
  const now = exportMemoryOf(entryId);
  const next: ExportMemory = { ...now };
  if (patch.last !== undefined) next.last = patch.last;
  if (name === null) delete next.name; else if (name !== undefined) next.name = name;
  if (patch.comments === true) next.comments = true; else if (patch.comments === false) delete next.comments;
  if (next.last === now.last && next.name === now.name && next.comments === now.comments) return false;
  if (hasMadeDoc(entryId)) return setDocSetting(entryId, { export: { ...(patch.last !== undefined ? { last: patch.last } : {}), ...(name !== undefined ? { name } : {}), ...(patch.comments !== undefined ? { comments: patch.comments ? true : null } : {}) } });
  // from what the Page SHOWS, never from her Default (Fable, Dec 22): an old Page with no settings shows the plain ones, and exporting it must not change how it looks
  const base = { ...wholePageSettings(e.pageSettings) } as PageSettings & Record<string, unknown>;
  const kept = { ...(base.export as object | undefined), ...next } as Record<string, unknown>;
  if (next.name === undefined) delete kept.name;
  if (next.comments === undefined) delete kept.comments;
  base.export = kept as PageSettings['export'];
  saveJournalEntry({ ...(e as JournalEntry), pageSettings: base });
  return true;
}

/** The file's name without its ending: what she typed, else the Page's name. A character a file cannot hold is left out of the FILE's name only; her Page's title is never rewritten. */
export const fileNameBase = (typed: string | undefined, pageName: string, fallback: string): string => safeFilenameBase(typed || pageName, fallback);
