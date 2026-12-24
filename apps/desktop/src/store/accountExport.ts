import { exportEverythingDocument } from './pageExport';
import { buildExportFiles, type ServerExport, type TrackedCopy } from './accountExportFiles';
import { stripLine } from './markRuns';
import { fileEntryNames, planArchives } from './fileArchives';
import { waitingFiles } from './files';
import { zipStore } from './zipStore';
import { triggerDownload } from './download';
import { getDeletedEntries, getJournalEntries } from './persistence';
import { readTrack } from './track';
import { getCurrentUser } from './currentUser';

// TRUST T2: "DOWNLOAD EVERYTHING", the act behind Settings' button. One .zip: README.txt, Everything.md (her pages, from this device's copy, so words not yet synced are in it) and, when she is
// signed in, account-data.json (the server's complete copy of her account, GET /api/account/export). It never hands over a file that only looks complete: signed in but the server cannot be
// reached, it says it failed. Nothing is changed or deleted by this. The files are built by store/accountExportFiles.ts and store/zipStore.ts (checked by account-export-unit.mjs).
// Her pictures and files (the file store) are listed in account-data.json without their bytes, so each is fetched and put under files/, with any still waiting on this device; past 200 MB they are shared between
// numbered archives. One that cannot be fetched fails the whole download, as above.
export type DownloadEverythingResult = 'ok' | 'failed';

interface Held { name: string; size: number; read: () => Promise<Uint8Array | null> }

function heldFiles(server: ServerExport | null): Held[] {
  const stored: Held[] = (server?.tables.stored_files ?? []).map((row) => ({
    name: String(row.name ?? ''),
    size: Number(row.size) || 0,
    read: async () => {
      const res = await fetch(`/api/file/${encodeURIComponent(String(row.id))}`, { credentials: 'include' });
      return res.ok ? new Uint8Array(await res.arrayBuffer()) : null;
    },
  }));
  const waiting: Held[] = waitingFiles().map((w) => ({ name: w.name, size: w.blob.size, read: async () => new Uint8Array(await w.blob.arrayBuffer()) }));
  return [...stored, ...waiting];
}

/** The kept copies of Track Changes on this device, each labelled with its Page's name and the day. */
function trackedCopies(): TrackedCopy[] {
  return [...getJournalEntries(), ...getDeletedEntries()].flatMap((e) => {
    const t = readTrack(e.pageSettings);
    const name = e.pageSettings?.name?.trim() || (e.text ?? '').split('\n').map((l) => stripLine(l).trim()).find(Boolean)?.slice(0, 60) || 'A Page';
    return t ? [{ name, day: t.at.slice(0, 10), words: t.words }] : [];
  });
}

export async function downloadEverything(): Promise<DownloadEverythingResult> {
  try {
    let server: ServerExport | null = null;
    if (getCurrentUser()) {
      const res = await fetch('/api/account/export', { credentials: 'include' });
      if (!res.ok) return 'failed';
      server = (await res.json()) as ServerExport;
      if (!server || typeof server.tables !== 'object') return 'failed';
    }
    const everything = exportEverythingDocument();
    const files = buildExportFiles({ everythingMd: everything.content, server, tracked: trackedCopies() });
    const day = new Date().toISOString().slice(0, 10);
    const held = heldFiles(server);
    const names = fileEntryNames(held);
    const groups = planArchives(held.map((h, i) => ({ ...h, entry: names[i] })));
    // her words and the account's copy go in the first archive, whether or not she has any files
    for (let i = 0; i < Math.max(groups.length, 1); i += 1) {
      const entries = i === 0 ? [...files] : [];
      for (const h of groups[i] ?? []) {
        const data = await h.read();
        if (!data) return 'failed';
        entries.push({ name: h.entry, data });
      }
      const name = i === 0 ? `Wrizo - everything - ${day}.zip` : `Wrizo - everything - ${day} - files ${i + 1}.zip`;
      if (!triggerDownload(name, new Uint8Array(zipStore(entries)), 'application/zip')) return 'failed';
    }
    return 'ok';
  } catch {
    return 'failed';
  }
}
