// A PICTURE FILE COMES ONTO THE PAGE (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 2: "A picture file dropped or pasted on the page does [become a figure]: that is her own act, and it takes the Photo Card's path and limits").
// The Photo Card's own path: a PNG, JPEG or WebP by its first bytes (nothing else is taken), at most 10 MB, redrawn on the device by the file store under a plain name, held on the device before it is sent so closing the app mid-upload loses
// nothing. Her file's own name is not kept. The line that is the picture is made the moment the device holds it (`made`), and taken back (`unmade`) if the file is refused for good.
import { addFile } from './files';
import { FILE_MAX_BYTES, pictureKind, planShrink, fileIdOf, type FileRefusal } from './filesCore';

export type PictureLine = 'boardPictureSignIn' | 'boardPictureTooLarge' | 'boardPictureFull' | 'boardPictureOnly' | 'boardPictureFailed';
const LINE_OF: Record<FileRefusal, PictureLine> = { 'signed-out': 'boardPictureSignIn', 'too-large': 'boardPictureTooLarge', full: 'boardPictureFull', unreadable: 'boardPictureFailed', failed: 'boardPictureFailed' };
const NAMES: Record<string, string> = { 'image/png': 'photo.png', 'image/webp': 'photo.webp', 'image/jpeg': 'photo.jpg' };

/** The picture files in what she dropped or pasted: only files, a folder is nothing. */
export function pictureFilesOf(data: DataTransfer | null | undefined): File[] {
  if (!data) return [];
  const items = [...(data.items ?? [])].filter((i) => i.kind === 'file');
  const folder = (k: number) => !!items[k]?.webkitGetAsEntry?.()?.isDirectory;
  return [...data.files].filter((_, k) => !folder(k));
}

/**
 * One file. `made` is told the file's id and size once the device holds it; the result is null when all went well, or the line to say. A refusal after `made` calls `unmade` with the same id.
 * Never throws.
 */
export async function addPicture(file: File | Blob | null, made: (id: string, w: number, h: number) => void, unmade: (id: string) => void): Promise<PictureLine | null> {
  try {
    if (!file || file.size === 0) return 'boardPictureFailed';
    if (!(await pictureKind(file))) return 'boardPictureOnly';
    if (file.size > FILE_MAX_BYTES) return 'boardPictureTooLarge';
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const size = planShrink(bitmap.width, bitmap.height);
    bitmap.close();
    let id: string | null = null;
    const hold = (ref: string) => { const k = fileIdOf(ref); if (k && id === null) { id = k; made(k, size.width, size.height); } };
    const added = await addFile(file, (type) => NAMES[type] ?? 'photo.jpg', hold);
    if (added.ok === false) { if (id !== null) unmade(id); return LINE_OF[added.why]; }
    hold(added.ref);   // no device box: the picture is held only when it has gone
    return null;
  } catch { return 'boardPictureFailed'; }
}
