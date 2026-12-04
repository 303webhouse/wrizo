// A PHOTO BEFORE IT LEAVES THE PHONE (Fable, Dec 3, from TRUST's 3: "a phone photo is always redrawn on the phone (JPEG) before it is sent, HEIC included, so where it was taken never leaves the phone. If a photo can't be
// redrawn, it isn't sent, and she is told."). Redrawing keeps the picture and nothing the camera wrote beside it. Only the redrawn JPEG is ever handed to the file store, under a name that says nothing.
import { planShrink, IMAGE_MAX_BYTES } from '../store/filesCore';

export interface Photo { blob: Blob; width: number; height: number }

export const PHOTO_NAME = 'photo.jpg';
const QUALITIES = [0.85, 0.72];

/** The picture the browser can read from this file, or null. createImageBitmap first; an <img> where the browser draws a type (HEIC on some phones) only that way. */
async function readPicture(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; done: () => void } | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { source: bitmap, width: bitmap.width, height: bitmap.height, done: () => bitmap.close() };
  } catch { /* try the other way */ }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth) throw new Error('no picture');
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, done: () => URL.revokeObjectURL(url) };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

/** The photo as a new JPEG within the store's limits, or null when it cannot be drawn (then it is not sent). */
export async function redrawPhoto(file: Blob): Promise<Photo | null> {
  const picture = await readPicture(file);
  if (!picture) return null;
  try {
    let size = planShrink(picture.width, picture.height);
    for (let round = 0; round < 6; round += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      const g = canvas.getContext('2d');
      if (!g) return null;
      g.fillStyle = '#fff';   // JPEG has no see-through
      g.fillRect(0, 0, size.width, size.height);
      g.drawImage(picture.source, 0, 0, size.width, size.height);
      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (blob && blob.type === 'image/jpeg' && blob.size <= IMAGE_MAX_BYTES) return { blob, width: size.width, height: size.height };
      }
      size = planShrink(size.width, size.height, Math.round(Math.max(size.width, size.height) * 0.8));
    }
    return null;
  } catch {
    return null;
  } finally {
    picture.done();
  }
}
