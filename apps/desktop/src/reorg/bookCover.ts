// HER BOOK'S COVER AND ITS AUTHOR (EXPORT; Fable, Dec 26: "her JPEG or PNG ... made smaller where it is larger than a store takes (2560 on its long side)"; Author "filled from a Title Page Section when one names her, or from
// what she typed for a Submission in this sitting, and hers to type over"). The Export window holds both, for This Page and This Project alike, and keeps them with the document (keptCover.ts, exportMemory.ts) from This Page: a cover picked or taken off in This Project goes with that window; no Page is touched.
//   - The picture is redrawn as a JPEG: every reader takes one, and what a camera wrote beside it (where it was taken too) never goes out with her book.
import type { PubViewPart } from './publishing';

export interface Cover { jpeg: Uint8Array; pw: number; ph: number; /** her tick "Cover First", handed to the PDF's writer; absent: by the paper (store/prosePdf.ts) */ first?: boolean }
/** What the window holds of her book's two facts, and what This Project needs of This Page's. */
export interface BookPicks {
  cover: Cover | null; pickCover: (c: Cover | null) => void;
  /** the cover a file takes now: asked for before the kept one is back, it waits for it */
  now?: () => Promise<Cover | null>;
  /** what she typed for the author; null: she has typed nothing, and it is filled */
  said: string | null; say: (v: string) => void;
  /** the name she typed for a Submission, this sitting */
  submitted: string;
}

export const COVER_SIDE = 2560;
/** The picture's own shape, no side longer than a store takes; a smaller one is left at its size. */
export function coverSize(w: number, h: number): { w: number; h: number } {
  const k = Math.min(1, COVER_SIDE / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/** Who the file says wrote it: a Title Page going out, else her Submission's name. */
export function authorOf(parts: readonly PubViewPart[], submitted: string): string {
  return parts.find((p) => p.sheet?.author.trim())?.sheet?.author.trim() ?? submitted.trim();
}

/** Her picture as the file will hold it, or null when it cannot be read as a JPEG or a PNG. */
export async function readCover(file: Blob): Promise<Cover | null> {
  if (file.type && file.type !== 'image/jpeg' && file.type !== 'image/png') return null;
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { return null; }
  try {
    const { w, h } = coverSize(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#fff';   // JPEG has no see-through
    g.fillRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    return blob ? { jpeg: new Uint8Array(await blob.arrayBuffer()), pw: w, ph: h } : null;
  } catch {
    return null;
  } finally {
    bitmap.close();
  }
}
