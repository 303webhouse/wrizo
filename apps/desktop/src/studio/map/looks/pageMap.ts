// MAP LOOKS: HER MAP IN PAGE INK, THE DOOR (MAPS; Fable, Dec 23, 11:19 pm). The Map Section calls `pageMap` when it shows or exports; nothing of it loads before that. The land is drawn in MAPS's worker
// (Arbor's drawing with every colour off), her drawing, rings, names, the compass rose, the title and the border are laid over it here, and the whole is turned a quarter if she asks: read from the bottom up.
// It reads nothing of her things and saves nothing. The picture is made of what it is handed and of nothing else: a place, a label or a word not handed in is not in it, in no layer and no hidden detail.
import '@fontsource-variable/eb-garamond';
import '@fontsource-variable/eb-garamond/wght-italic.css';
import InlineWorker from './worker.ts?worker&inline';
import { brushesFor, renderStroke, strokeWidth } from '../../../store/ink';
import type { Stroke } from '../../../types';
import { windowOf } from '../ground';
import { ROSE_R } from '../arbor/spots';
import { borderOps, roseOps, strapOps, type Op } from './pageFrame';
import { inkStrokes, pageSize, titleWords, PAGE_INK, type PageAsk, type Placed } from './pagePlan';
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
  /** how long the map is printed, its longer side, in inches (pageMapInches) */
  inches: number;
}
export interface PageMapPicture { png: Blob; width: number; height: number }

const FACE = "'EB Garamond Variable', Georgia, serif";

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

const sheet = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!];
};

/** the picture of her map for her Page, a PNG at 300 dots an inch at the size asked; null if it could not be drawn */
export async function pageMap(wish: PageMapWish): Promise<PageMapPicture | null> {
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
    // her drawing, on a sheet of its own, so that an erase takes only her ink; then all of it in the one ink. Her pen is as wide as it was on a 2560 screen (the sheet 1619 across)
    if (drawing.length) {
      const [layer, l] = sheet(z.wr, z.hr);
      const across = 1600 * win.k, per = across / 1619;
      l.translate(-win.x0 * win.k, -win.y0 * win.k);
      for (const s of drawing) renderStroke(l, s, across, PAGE_INK, strokeWidth(s) * per);
      l.setTransform(1, 0, 0, 1, 0, 0);
      l.globalCompositeOperation = 'source-in';
      l.fillStyle = PAGE_INK;
      l.fillRect(0, 0, z.wr, z.hr);
      ctx.drawImage(layer, 0, 0);
    }
    const lay = (ops: Op[]) => ops.forEach((op) => {
      const path = new Path2D(op.d);
      if (op.fill) { ctx.globalAlpha = op.alpha ?? 1; ctx.fillStyle = op.fill; ctx.fill(path); ctx.globalAlpha = 1; }
      if (op.stroke) { ctx.strokeStyle = op.stroke; ctx.lineWidth = op.width ?? 1; ctx.lineCap = op.round ? 'round' : 'butt'; ctx.lineJoin = 'round'; ctx.stroke(path); }
    });
    lay(roseOps(plan.rose.x, plan.rose.y, (ROSE_R * win.k) / 1.012, u));
    // a place is a plain ring, on ground left clear round it
    const dot = (x: number, y: number, r: number, fill: string) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
    for (const d of plan.dots) {
      dot(d.x, d.y, 9 * u, '#FFFFFF');
      ctx.beginPath(); ctx.arc(d.x, d.y, 6.2 * u, 0, Math.PI * 2); ctx.strokeStyle = PAGE_INK; ctx.lineWidth = 1.4 * u; ctx.stroke();
      dot(d.x, d.y, 2.2 * u, PAGE_INK);
    }
    // every line stops short of her words: the white set round them on white paper shows nothing but the gap
    const words = (text: string, at: Placed, font: string) => {
      ctx.font = font; ctx.textAlign = at.align; ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5 * u; ctx.strokeText(text, at.x, at.y);
      ctx.fillStyle = PAGE_INK; ctx.fillText(text, at.x, at.y);
    };
    plan.names.forEach((at, i) => { if (at) words(places[i].name, at, nameFont); });
    plan.labels.forEach((at, i) => words(labels[i].text, at, labelFont));
    if (plan.title && title.half) {
      ctx.save();
      ctx.translate(plan.title.x, plan.title.y);
      lay(strapOps(title.half, u));
      // her title in spaced capitals, letter by letter so that every browser spaces it the same
      ctx.font = `600 ${title.size}px ${FACE}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = PAGE_INK;
      const gap = title.size * 0.095, letters = [...caps], steps = letters.map((c) => ctx.measureText(c).width);
      let x = -(steps.reduce((a, b) => a + b, 0) + gap * (letters.length - 1)) / 2;
      letters.forEach((c, i) => { ctx.fillText(c, x, title.size * 0.34); x += steps[i] + gap; });
      ctx.restore();
    }
    lay(borderOps(z.wr, z.hr, u, win.k));

    // the edge outside the border comes off; turned, the whole goes round a quarter and reads from the bottom up
    const [out, o] = sheet(wish.turned ? z.h : z.w, wish.turned ? z.w : z.h);
    if (wish.turned) { o.translate(0, z.w); o.rotate(-Math.PI / 2); }
    o.drawImage(canvas, z.cut, z.cut, z.w, z.h, 0, 0, z.w, z.h);
    const png = await new Promise<Blob | null>((done) => out.toBlob(done, 'image/png'));
    return png ? { png, width: out.width, height: out.height } : null;
  } catch {
    return null;
  }
}
