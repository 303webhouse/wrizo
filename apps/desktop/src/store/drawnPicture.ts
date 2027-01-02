// HER DRAWING OF A PERSON, PAINTED (Fable, Jan 1, 2027; store/ownPicture.ts says what is kept). Fetched when one is first shown. The strokes are painted with the same hand she drew them with (store/ink.ts), twice as large, cut to the drawing, and held as an address for the sitting; nothing is stored and nothing leaves her device.
//   drawn:<name>             on a sheet of drawing paper, in dark ink: for every small frame, row, chart, file and phone, whatever lies round it
//   drawn:<name>:clear       with nothing behind it and no air under it, so that it stands on the floor of the person's own screen as a Silhouette does
//   drawn:<name>:clear:light the same in light ink, where that floor is dark
import type { StrokeInk } from '../types';
import { brushesFor, inkedAs, renderStroke, setLetterLook } from './ink';
import { EXPORT_PAD, exportBox, exportScale } from './inkExport';
import { drawingNamed } from './ownPicture';

const PAPER = '#F8F3E6', MOST = 60;
/** the four inks where the floor is dark */
const LIGHT: Record<StrokeInk, string> = { walnut: '#DDF3FB', iron: '#A9BDCB', oxblood: '#FF8A78', sea: '#7FD0DE' };
const made = new Map<string, Promise<string | null>>();

async function paint(ref: string): Promise<string | null> {
  const of = drawingNamed(ref), [, , clear, light] = ref.split(':'); if (!of?.strokes.length || typeof document === 'undefined') return null;
  const { strokes, w: wide } = of, around = exportBox(strokes, wide); if (!around) return null;
  await brushesFor(strokes);
  // on its paper it keeps the page's own shape, or near it, with air round it; standing free it ends where the drawing ends
  const box = clear ? { x0: around.x0, y0: around.y0, w: around.w, h: around.h - EXPORT_PAD + 2 } : { x0: around.x0 - 20, y0: around.y0 - 20, w: around.w + 40, h: around.h + 40 };
  const scale = exportScale(box.w, box.h), w = Math.max(1, Math.round(box.w * scale)), h = Math.max(1, Math.round(box.h * scale)), sheet = (): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // the ink on a layer of its own: an erase takes ink away there and never cuts a hole in the paper under it
  const ink = sheet(), ctx = ink.getContext('2d'); if (!ctx) return null;
  ctx.setTransform(scale, 0, 0, scale, -box.x0 * scale, -box.y0 * scale); setLetterLook(ctx, { paper: PAPER, family: 'serif' });
  for (const s of inkedAs(strokes, light ? LIGHT : undefined)) renderStroke(ctx, s, wide, '#1A1206');
  const out = sheet(), on = out.getContext('2d'); if (!on) return null;
  if (!clear) { on.fillStyle = PAPER; on.fillRect(0, 0, w, h); } on.drawImage(ink, 0, 0);
  const blob = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png')); return blob && URL.createObjectURL(blob);
}

/** the address to show it from, or null */
export function drawnUrl(ref: string): Promise<string | null> {
  const had = made.get(ref); if (had) return had;
  const now = paint(ref).catch(() => null); made.set(ref, now);
  if (made.size > MOST) { const [first, old] = made.entries().next().value as [string, Promise<string | null>]; made.delete(first); void old.then((u) => { if (u) window.setTimeout(() => URL.revokeObjectURL(u), 30000); }); }   // (a drawing gone on with leaves its earlier ones behind)
  return now;
}
