// THE SMALL PICTURES OF THE STRIP (MAPS; map-looks-dec23.md: "Each small picture is her land in 2D/3D as she has it now", drawn once a visit, the first time she opens the strip). Each is a look's own drawing at three
// times the size it is shown at; Machina's is its lines, as on the Board. Kept here for the visit.
import { read } from '../../land/land';
import { drawLand } from '../draw';
import { paint } from '../paint';
import { printedOn } from './cardSheet';
import type { Painter } from './door';
import { coloursFor } from './MapPicture';
import type { LookName } from './names';
import { PLAIN, plainLand } from './plain';

export const SMALL_W = 300, SMALL_H = 228;
export interface SmallWish { held: string; cover?: string; look: LookName; view?: '3d'; night: boolean; theme: string; /** by day whatever the room is: the new map's sand is light in the dark too (Nick, Dec 30, 5:27 am), and its small picture was still today's dark one */ day?: boolean }

const kept = new Map<string, HTMLCanvasElement>();
export const smallKey = (w: SmallWish): string => `${w.look} ${w.view ?? ''} ${w.night ? 'n' : 'd'}${w.day ? 'l' : ''} ${w.theme} ${w.cover === undefined ? '' : `=${w.cover}`} ${w.held}`;
export const keptSmall = (w: SmallWish): HTMLCanvasElement | null => kept.get(smallKey(w)) ?? null;

export async function smallPicture(paints: Painter, wish: SmallWish): Promise<HTMLCanvasElement | null> {
  const had = keptSmall(wish);
  if (had) return had;
  const { held, cover, look, view, night } = wish;
  const small = document.createElement('canvas');
  small.width = SMALL_W; small.height = SMALL_H;
  const ctx = small.getContext('2d')!;
  const full = Math.round(SMALL_H * 1.6);
  if (look === 'fugue') {
    const plain = plainLand(held, SMALL_W, SMALL_H, look, night);
    if (!plain) return null;
    ctx.drawImage(plain, 0, 0);
  } else if (look === 'machina' && view !== '3d') {
    const land = read(held);
    if (!land) return null;
    ctx.translate((SMALL_W - full) / 2, 0);   // the middle of the sheet, as the other pictures are cut
    paint(ctx, drawLand(land, full, SMALL_H, { night }));
  } else {
    const picture = await paints.paint({ held, cover, look, view, night, colours: wish.day ? null : coloursFor(look), w: SMALL_W, h: SMALL_H });
    if (!picture) return null;
    const bytes = document.createElement('canvas');
    bytes.width = SMALL_W; bytes.height = SMALL_H;
    bytes.getContext('2d')!.putImageData(picture.image, 0, 0);
    const under = PLAIN[look];   // a picture clear at its edges stands on its own sea
    if (under && picture.image.data[3] < 255) { ctx.fillStyle = (night && under.night ? under.night : under).sea; ctx.fillRect(0, 0, SMALL_W, SMALL_H); }
    ctx.drawImage(bytes, 0, 0);
    if (look === 'machina') { ctx.translate((SMALL_W - full) / 2, 0); printedOn(ctx, full, SMALL_H, night); ctx.translate((full - SMALL_W) / 2, 0); }
  }
  if (kept.size >= 40) kept.delete(kept.keys().next().value!);
  kept.set(smallKey(wish), small);
  return small;
}
