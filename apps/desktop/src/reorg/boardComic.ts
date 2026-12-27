// COMIC PAGES OUT, DRAWN (PRESETS-B; Fable, Dec 24, 8:06 pm). Each page is drawn as it stands on the Board (her ink, the pictures and Cards that lie on it), on white with dark ink whatever the theme, as
// the Board's other files are; then numbered pictures for a Comic Book File, or one column cut into pieces for a Webtoon Strip. No new package: the zip is EXPORT's (store/zipStore.ts). Nothing kept.
import { drawFrame, loadPictures, printLooks, type Pictures } from '../components/animatic/paint';
import { cutStrip, keptTogether, pictureName, stripHeight, STRIP, type ComicPage } from '../store/comicOut';
import { SHEET_PX } from '../store/inkSheet';
import { zipStore } from '../store/zipStore';

export interface ComicPicture { jpeg: Uint8Array; w: number; h: number }
const BOOK = 1600;   // a page of a comic book file is this wide; a spread is two of them side by side

const jpeg = async (c: HTMLCanvasElement): Promise<ComicPicture> => {
  const blob = await new Promise<Blob>((done, fail) => c.toBlob((b) => (b ? done(b) : fail(new Error('no picture'))), 'image/jpeg', 0.92));
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), w: c.width, h: c.height };
};

async function ready(pages: readonly ComicPage[], board?: number): Promise<(page: ComicPage, wide: number) => HTMLCanvasElement> {
  const pictures: Pictures = new Map();
  await Promise.all([loadPictures(pages, pictures, () => undefined), document.fonts?.ready]);
  const looks = printLooks(pages, board);
  return (page, wide) => drawFrame(page, looks, pictures, wide);
}

/** A Comic Book File's pictures: one a page, in her order. */
export async function comicPictures(pages: readonly ComicPage[], board?: number): Promise<ComicPicture[]> {
  const draw = await ready(pages, board);
  const out: ComicPicture[] = [];
  for (const page of pages) out.push(await jpeg(draw(page, Math.round((BOOK * SHEET_PX[page.shape].w) / SHEET_PX.page.w))));
  return out;
}

/** A Webtoon Strip's pictures: the pages one under another, `STRIP.w` wide, cut between panels. */
export async function stripPictures(pages: readonly ComicPage[], board?: number): Promise<ComicPicture[]> {
  const draw = await ready(pages, board);
  const heights = pages.map((p) => stripHeight(p.shape));
  const tops = heights.map((_, i) => heights.slice(0, i).reduce((a, h) => a + h + STRIP.gap, 0));
  const held = new Map<number, HTMLCanvasElement>();   // the pages a piece is made of, dropped once passed
  const out: ComicPicture[] = [];
  for (const [from, to] of cutStrip(heights, pages.map(keptTogether))) {
    const c = document.createElement('canvas');
    c.width = STRIP.w; c.height = to - from;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    pages.forEach((page, i) => {
      if (tops[i]! + heights[i]! <= from) { held.delete(i); return; }
      if (tops[i]! >= to) return;
      const art = held.get(i) ?? draw(page, STRIP.w);
      held.set(i, art);
      ctx.drawImage(art, 0, tops[i]! - from);
    });
    out.push(await jpeg(c));
  }
  return out;
}

/** The pictures as one file, numbered in her order. */
export const comicZip = (pictures: readonly ComicPicture[]): Uint8Array => zipStore(pictures.map((p, i) => ({ name: pictureName(i), data: p.jpeg })));
export const CBZ_MIME = 'application/vnd.comicbook+zip';
