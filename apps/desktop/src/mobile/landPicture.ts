// HER LAND, DRAWN FOR THE PHONE (MOBILE-B; Fable, Dec 24, 11:59 am): flat, in the look the Board has, by the same two roads the desk's small pictures take (studio/map/looks/thumbs.ts). Fetched only when a land is on
// the screen. Gives the picture's address, or null where it could not be drawn. Nothing is read of hers but what is handed in, and nothing is written.
import { read } from '../studio/land/land';
import { drawLand } from '../studio/map/draw';
import { paint } from '../studio/map/paint';
import { painter } from '../studio/map/looks/door';
import { coloursFor } from '../studio/map/looks/MapPicture';
import { PLAIN } from '../studio/map/looks/plain';
import type { LookName } from '../studio/map/looks/names';

/** The sheet's shape: 1600 by 1000. */
const WIDE = 1200, TALL = 750;

export async function landPicture(held: string, cover: string | undefined, look: LookName, night: boolean): Promise<string | null> {
  const out = document.createElement('canvas');
  out.width = WIDE; out.height = TALL;
  const ctx = out.getContext('2d')!;
  if (look === 'machina') {
    const land = read(held);
    if (!land) return null;
    paint(ctx, drawLand(land, WIDE, TALL, { night }));
  } else {
    const paints = painter();
    try {
      const picture = await paints.paint({ held, cover, look, night, colours: coloursFor(look), w: WIDE, h: TALL });
      if (!picture) return null;
      const bytes = document.createElement('canvas');
      bytes.width = WIDE; bytes.height = TALL;
      bytes.getContext('2d')!.putImageData(picture.image, 0, 0);
      const under = PLAIN[look];
      if (under && picture.image.data[3] < 255) { ctx.fillStyle = (night && under.night ? under.night : under).sea; ctx.fillRect(0, 0, WIDE, TALL); }
      ctx.drawImage(bytes, 0, 0);
    } finally { paints.end(); }
  }
  const made = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
  return made ? URL.createObjectURL(made) : null;
}
