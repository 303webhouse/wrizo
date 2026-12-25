// IMPORT A DRAFT OPENS A FILE, A PICTURE OF HER FILE (EXPORT): made ready for the store that keeps her pictures. It is handed the picture's bytes and nothing else; it sends nothing anywhere.
import type { PlanPicture } from './plan';

/** A picture as the app keeps one: PNG, JPEG or WebP as they are; a GIF or BMP drawn again as PNG; anything the browser cannot draw is not kept. A file that says no size for it (Markdown) gets the picture's own. */
export async function drawn(p: PlanPicture): Promise<{ blob: Blob; w: number; h: number } | null> {
  const blob = new Blob([p.data as BlobPart], { type: p.type });
  const kept = p.type === 'image/png' || p.type === 'image/jpeg' || p.type === 'image/webp';
  if (kept && p.w && p.h) return { blob, w: p.w, h: p.h };
  try {
    const bitmap = await createImageBitmap(blob);
    const size = { w: p.w || bitmap.width, h: p.h || bitmap.height };
    if (kept) return { blob, ...size };
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    return png && { blob: png, ...size };
  } catch { return null; }
}
