// DOWNLOAD EVERYTHING AND HER FILES (INK, the file store): how they are named and shared out among archives. Pure; read by store/accountExport.ts and checked by stored-files-client-unit.mjs.
import { safeFileName, uniqueNames } from './zipStore';

/** One archive is built whole in memory, so her files are shared out over as many as it takes, each at most this. */
export const ARCHIVE_LIMIT = 200 * 1024 * 1024;

/** Rows in their order, cut into groups of at most `limit` bytes (a single larger one stands alone). */
export function planArchives<T extends { size: number }>(rows: readonly T[], limit = ARCHIVE_LIMIT): T[][] {
  const groups: T[][] = [];
  let group: T[] = [];
  let total = 0;
  for (const row of rows) {
    if (group.length && total + row.size > limit) {
      groups.push(group);
      group = [];
      total = 0;
    }
    group.push(row);
    total += row.size;
  }
  if (group.length) groups.push(group);
  return groups;
}

/** Where each of her files goes in the download: files/<its own name>, safe on any computer, never two the same. */
export function fileEntryNames(rows: readonly { name: string }[]): string[] {
  return uniqueNames(rows.map((r) => safeFileName(String(r.name ?? '').replace(/^\.+/, '')))).map((n) => `files/${n}`);
}
