// HER BOOK'S COVER, KEPT WITH ITS DOCUMENT (EXPORT, L124; Fable, Dec 26: the road a Page's own pictures ride, "the same smaller copy, the same sync, gone with the Page"). The picture is one of
// her stored files (store/files.ts): made smaller where it must be, waiting on this device until the server has it, and named `file:<id>` in the document's Export memory, so the server keeps
// it while a row of hers names it and clears it once none does (apps/server/src/files.ts). Signed out, or where the store will not take it, the cover is this window's alone, as before.
import { addFile, fileUrl, removeFile } from '../store/files';
import { keepExport, keptOf } from './exportMemory';
import { readCover, type Cover } from './bookCover';

/** The cover kept for this document, or null: none, or it cannot be had now (offline, or another device has not sent it yet). */
export async function keptCover(entryId: string): Promise<Cover | null> {
  const ref = keptOf(entryId).cover;
  if (!ref) return null;
  try {
    const url = await fileUrl(ref);
    const res = url ? await fetch(url) : null;
    if (!res?.ok) return null;
    const blob = await res.blob();
    if (blob.type !== 'image/jpeg') return await readCover(blob);
    // the stored JPEG as it is: not drawn a second time
    const bitmap = await createImageBitmap(blob);
    const size = { pw: bitmap.width, ph: bitmap.height };
    bitmap.close();
    return { jpeg: new Uint8Array(await blob.arrayBuffer()), ...size };
  } catch { return null; }
}

/** Keep the cover she picked (null: she wants none). `still`: false once she has picked again, and then this pick is not written. */
export async function keepCover(entryId: string, cover: Cover | null, still: () => boolean): Promise<void> {
  if (!cover) { keepExport(entryId, { cover: null }); return; }
  const added = await addFile(new Blob([cover.jpeg as BlobPart], { type: 'image/jpeg' }), 'cover.jpg');
  if (!still()) { if (added.ok) void removeFile(added.ref); return; }
  keepExport(entryId, { cover: added.ok ? added.ref : null });   // (not taken: the cover kept before must not come back in its place)
}
