import { exportEverythingDocument } from './pageExport';
import { buildExportFiles, type ServerExport } from './accountExportFiles';
import { zipStore } from './zipStore';
import { triggerDownload } from './download';
import { getCurrentUser } from './currentUser';

// TRUST T2: "DOWNLOAD EVERYTHING", the act behind Settings' button. One .zip: README.txt, Everything.md (her pages, from this device's copy, so words not yet synced are in it) and, when she is
// signed in, account-data.json (the server's complete copy of her account, GET /api/account/export). It never hands over a file that only looks complete: signed in but the server cannot be
// reached, it says it failed. Nothing is changed or deleted by this. The files are built by store/accountExportFiles.ts and store/zipStore.ts (checked by account-export-unit.mjs).
export type DownloadEverythingResult = 'ok' | 'failed';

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
    const files = buildExportFiles({ everythingMd: everything.content, server });
    const zip = zipStore(files);
    const day = new Date().toISOString().slice(0, 10);
    return triggerDownload(`Wrizo - everything - ${day}.zip`, new Uint8Array(zip), 'application/zip') ? 'ok' : 'failed';
  } catch {
    return 'failed';
  }
}
