// MAP LOOKS: THE WORKER (MAPS; Fable, Dec 23, 7:47 pm: one worker for every look). A picture is drawn here, never on the page's own thread. It takes her land as the Board keeps it, a size, a look, 2D or 3D, the page's
// tone and the theme's colours; it answers with the picture's bytes. The worn ground of the land is kept as long as the worker lives (as long as her Board is open), so turning to 3D, or to another look, does not wear
// the same land twice.
// WHAT GROWS ON IT (Fable, Dec 23, 9:22 pm): every look is given her woods, marshes and streams with the ground: her kept cover where the land has one, else the land's own growing (studio/land/cover.ts, MOBILE-B's).
import { emptyCover, grow, readCover, streamsLeft, MARSH, WOODS } from '../../land/cover';
import { read, type Land } from '../../land/land';
import { linesOf } from '../../land/lines';
import { busied } from '../worlds/busy';
import { paintScene } from '../worlds/paint/index';
import { sceneOf } from '../worlds/scene';
import { groundOf, reliefOf, windowOf, type GroundOpts, type Relief } from '../ground';
import { arborPicture } from './arbor';
import { cardPicture } from './card';
import { drawsOf, type Draw } from './draws';
import type { Choices } from './names';
import { others } from './others';
import { planPage, type PageAsk, type PagePlan } from './pagePlan';

export interface Job extends Choices { id: number; held: string; w: number; h: number; look: string; cover?: string; relief?: Relief; list?: true; page?: PageAsk }
/** a picture (for her Page, with where its words stand); or, before it, the ground it was worn from, for the door to keep; or the looks there are */
export interface Done { id: number; pixels?: Uint8ClampedArray; failed?: string; ms?: number; relief?: Relief; looks?: string[]; plan?: PagePlan }

const DRAWS: Partial<Record<string, Draw>> = drawsOf(others);
let kept: { held: string; relief: Relief } | null = null;

type Growing = Pick<GroundOpts, 'woods' | 'marsh' | 'rivers'>;
let grown: { held: string; cover: string | undefined; is: Growing } | null = null;
/** what grows on a land, as the ground takes it. A cover this copy cannot read leaves the land bare and its streams as they are; a land she drew gets nothing the app would make of its own */
function growing(land: Land, cover: string | undefined, relief: Relief): Growing {
  const drawn = (land.shape as string) === 'drawn';   // TUTOR-B's shape to come
  const c = cover === undefined ? (drawn ? emptyCover() : grow(land)) : readCover(cover);
  if (!c) return {};
  let woods: Uint8Array | undefined, marsh: Uint8Array | undefined;
  for (let i = 0; i < c.length; i += 1) {
    if (c[i] === WOODS) (woods ??= new Uint8Array(c.length))[i] = 255;
    else if (c[i] === MARSH) (marsh ??= new Uint8Array(c.length))[i] = 255;
  }
  return { woods, marsh, rivers: streamsLeft(relief.lines.rivers, c, drawn) };
}
const port = self as unknown as { postMessage(m: Done, give?: ArrayBufferLike[]): void };

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, held, w, h, look, view, night, colours, keep, cover, relief, list, page } = e.data;
  if (list) { port.postMessage({ id, looks: [...Object.keys(DRAWS), 'machina'] }); return; }
  try {
    const t0 = performance.now(), draw = DRAWS[look], land = read(held);
    if (!draw && look !== 'machina') throw new Error(`no look "${look}"`);
    if (!land) throw new Error('not a land');
    // a star chart or a town (worlds/, MAPS): flat in every look and on her Page; no ground is worn for it
    if (land.scene) {
      const scene = sceneOf(land.scene), sheet = new OffscreenCanvas(w, h), ctx = sheet.getContext('2d') as unknown as CanvasRenderingContext2D;
      if (!scene) throw new Error('not a scene');
      paintScene(ctx, scene, w, h, { look, night, colours, page: !!page });
      const pixels = ctx.getImageData(0, 0, w, h).data, open = page ? busied(land)! : null;
      const plan = page && open ? planPage(page, open, linesOf(open), windowOf(w, h)) : undefined;
      port.postMessage({ id, pixels, plan, ms: Math.round(performance.now() - t0) }, [pixels.buffer]);
      return;
    }
    if (relief) kept = { held, relief };
    // Machina's model (card.ts) stands its own contours up, from the heights as her land keeps them: no worn ground is made for it. Its 2D is her lines on the page, so it is asked for only standing
    if (look === 'machina') {
      const pixels = cardPicture(land, windowOf(w, h), { night, cover });
      port.postMessage({ id, pixels, ms: Math.round(performance.now() - t0) }, [pixels.buffer]);
      return;
    }
    if (kept?.held !== held) { kept = { held, relief: reliefOf(land) }; port.postMessage({ id, relief: kept.relief }); }
    if (grown?.held !== held || grown.cover !== cover) grown = { held, cover, is: growing(land, cover, kept.relief) };
    const ground = groundOf(land, windowOf(w, h), { relief: kept.relief, ...grown.is });
    // her Page: Arbor's drawing with every colour off, its lines weighed for the size it prints at, and where her names and the title stand on it
    const pixels = page ? arborPicture({ ...ground, u: page.u }, { raised: false, page: true }) : draw!(ground, { view, night, colours, keep });
    const plan = page ? planPage(page, land, kept.relief.lines, ground.win) : undefined;
    port.postMessage({ id, pixels, plan, ms: Math.round(performance.now() - t0) }, [pixels.buffer]);
  } catch (err) {
    port.postMessage({ id, failed: String(err) });
  }
};
