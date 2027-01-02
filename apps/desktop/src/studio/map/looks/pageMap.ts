// MAP LOOKS: HER MAP IN PAGE INK, THE DOOR (MAPS; Fable, Dec 23, 11:19 pm). The Map Section calls `pageMap` when it shows or exports; nothing of it loads before that. The land is drawn in MAPS's worker
// (Arbor's drawing with every colour off), her drawing, rings, names, the compass rose, the title and the border are laid over it here, and the whole is turned a quarter if she asks: read from the bottom up.
// It reads nothing of her things and saves nothing. The picture is made of what it is handed and of nothing else: a place, a label or a word not handed in is not in it, in no layer and no hidden detail.
import '@fontsource-variable/eb-garamond';
import '@fontsource-variable/eb-garamond/wght-italic.css';
import InlineWorker from './worker.ts?worker&inline';
import { brushesFor } from '../../../store/ink';
import type { Box, Stroke } from '../../../types';
import { windowOf } from '../ground';
import { ROSE_R } from '../arbor/spots';
import { borderOps, roseOps } from './pageFrame';
import { inkStrokes, pageSize, titleWords, type PageAsk } from './pagePlan';
import { cutAndTurn, FACE, layDrawing, layOps, layRing, layTitle, layWords, sheet } from './pageDraw';
import type { LookName } from './names';
import type { Done, Job } from './worker';

export { pageMapInches } from './pagePlan';

export interface PageMapWish {
  /** the land, as the Board keeps it, and her woods and marshes where it keeps them */
  held: string;
  cover?: string;
  /** her drawing, as the Board keeps it (lettering is left out: it is words she typed, and goes in `labels` if she lets it in) */
  drawing?: readonly Stroke[];
  /** her places let in, each where its Card stands (x, y: fractions of the Board's width); a place with an empty name is a ring alone */
  places?: readonly { x: number; y: number; name: string }[];
  /** her own labels let in, centred where they stand */
  labels?: readonly { x: number; y: number; text: string }[];
  /** the title; '' or none: no frame for one */
  title?: string;
  /** a quarter turn, so that a wide map fills a tall page */
  turned?: boolean;
  /** read in the hand, on a phone: the words, the title and the border so many times larger than in print (all of her land, and her map in color) */
  near?: number;
  /** how long the map is printed, its longer side, in inches (pageMapInches) */
  inches: number;
  /** her map as her Board keeps it, with nothing in it but what she let in: for one with land added at its sides, and for one shown in color (pageWhole.ts) */
  whole?: { boxes: Box[]; strokes: Stroke[] };
  /** In Color: the look it has on her Board; none: the one ink */
  look?: LookName;
}
export interface PageMapPicture { png: Blob; width: number; height: number }

/** the land, drawn in the worker, which ends when it has answered */
function drawn(job: Job): Promise<Done | null> {
  return new Promise((done) => {
    let worker: Worker;
    try { worker = new InlineWorker(); } catch { done(null); return; }
    const end = (answer: Done | null) => { worker.terminate(); done(answer); };
    worker.onmessage = (e: MessageEvent<Done>) => { if (e.data.pixels) end(e.data); else if (e.data.failed) end(null); };
    worker.onerror = () => end(null);
    worker.postMessage(job);
  });
}

/** the picture of her map for her Page, a PNG at 300 dots an inch at the size asked; null if it could not be drawn */
export async function pageMap(wish: PageMapWish): Promise<PageMapPicture | null> {
  // all of her land, or her map in color, is drawn by the new map itself; a machine that cannot draw that has her first plot engraved, as before
  if (wish.whole) { const { pageWhole } = await import('./pageWhole'), all = await pageWhole(wish as PageMapWish & { whole: NonNullable<PageMapWish['whole']> }); if (all) return all; }
  try {
    const z = pageSize(wish.inches), { u } = z, size = 22 * u;
    const nameFont = `600 ${size}px ${FACE}`, labelFont = `italic 500 ${size}px ${FACE}`;
    const places = (wish.places ?? []).map((p) => ({ x: p.x, y: p.y, name: p.name.trim() }));
    const labels = (wish.labels ?? []).map((l) => ({ x: l.x, y: l.y, text: l.text.trim() })).filter((l) => l.text);
    const title = titleWords(wish.title ?? '', z.wr, u), caps = title.shown.toLocaleUpperCase();
    await Promise.all([
      document.fonts.load(nameFont, `${places.map((p) => p.name).join('')}${caps}a`),
      document.fonts.load(labelFont, `${labels.map((l) => l.text).join('')}a`),
    ]);
    const [, meter] = sheet(1, 1);
    const wide = (text: string, font: string): number => { if (!text) return 0; meter.font = font; return meter.measureText(text).width; };
    const drawing = inkStrokes(wish.drawing);
    await brushesFor(drawing);
    const page: PageAsk = {
      u,
      places: places.map((p) => ({ x: p.x, y: p.y, w: wide(p.name, nameFont) })),
      labels: labels.map((l) => ({ x: l.x, y: l.y, w: wide(l.text, labelFont) })),
      ink: drawing.filter((s) => !s.eraser).flatMap((s) => s.points.filter((_, i) => i % 6 === 0).map((p) => ({ x: p.x, y: p.y }))),
      title: title.half,
    };
    const made = await drawn({ id: 1, held: wish.held, cover: wish.cover, w: z.wr, h: z.hr, look: 'arbor', night: false, page });
    if (!made?.pixels || !made.plan) return null;
    const plan = made.plan, win = windowOf(z.wr, z.hr);

    const [canvas, ctx] = sheet(z.wr, z.hr);
    ctx.putImageData(new ImageData(made.pixels as Uint8ClampedArray<ArrayBuffer>, z.wr, z.hr), 0, 0);
    layDrawing(ctx, drawing, win);
    layOps(ctx, roseOps(plan.rose.x, plan.rose.y, (ROSE_R * win.k) / 1.012, u));
    for (const d of plan.dots) layRing(ctx, d, u);
    plan.names.forEach((at, i) => { if (at) layWords(ctx, places[i].name, at, nameFont, u); });
    plan.labels.forEach((at, i) => layWords(ctx, labels[i].text, at, labelFont, u));
    if (plan.title && title.half) layTitle(ctx, plan.title, title, caps, u);
    layOps(ctx, borderOps(z.wr, z.hr, u, win.k));
    return await cutAndTurn(canvas, z.cut, z.w, z.h, wish.turned);
  } catch {
    return null;
  }
}
