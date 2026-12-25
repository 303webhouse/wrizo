// THE SCRIPT CHANGED (VISUAL-B; next-wave-2-brief-dec24.md part 3; VISUAL 4.3, adopted Nov 23). A Sheet stands for the Section its Card leads back to: the text Card in the Sheet's group that carries
// `sourceEntryId` (Deal From Her Pages and Board This Scene make them so). What is remembered, a Sheet and the time she last opened it, stays in this browser: never her Project, never her account, so nothing
// new is saved. A Sheet she has never opened here has nothing to have changed since.
import type { Box, JournalEntry } from '../types';
import { liveBoxes } from './boxTombstones';
import { getJournalEntry } from './persistence';

const KEY = 'wrizo-sheet-seen';
let cache: Record<string, string> | null = null;
const read = (): Record<string, string> => {
  if (cache) return cache;
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}'); cache = v && typeof v === 'object' ? (v as Record<string, string>) : {}; } catch { cache = {}; }
  return cache;
};
const keyOf = (boardId: string, sheetId: string): string => `${boardId}:${sheetId}`;

/** the Section a Sheet stands for, or null */
export function sectionOfSheet(boxes: readonly Box[], sheet: Box): JournalEntry | null {
  if (!sheet.groupId) return null;
  for (const b of liveBoxes(boxes)) {
    if (b.kind !== 'text' || b.groupId !== sheet.groupId || !b.sourceEntryId) continue;
    const e = getJournalEntry(b.sourceEntryId);
    if (e && !e.deletedAt && !e.purgedAt && e.pageType !== 'board') return e;
  }
  return null;
}
/** she opened this Sheet now */
export function seenSheet(boardId: string, sheetId: string): void {
  cache = { ...read(), [keyOf(boardId, sheetId)]: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* no room: the dot simply does not come next time */ }
}
/** written in since she last opened this Sheet here */
export function changedSince(boardId: string, sheetId: string, section: JournalEntry): boolean {
  const at = read()[keyOf(boardId, sheetId)];
  return !!at && section.updatedAt > at;
}
