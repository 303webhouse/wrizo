// THE DOOR TO HER MAP'S LOOKS (MAPS; Fable, Dec 23, 7:47 pm). Each map on the screen has its own painter: one worker, started at its first picture and ended when the map goes. So a second Board, or a second size,
// never waits for the first: a painter's new wish drops the one still being drawn. If the worker cannot start or fails, the answer is "no picture" and the map keeps its lines. Nothing of the looks loads before this.
import InlineWorker from './worker.ts?worker&inline';
import type { Choices } from './names';
import type { Done, Job } from './worker';
import './lines';   // each look's own hand for her rivers, roads and borders

/** the most points a picture is drawn at; past it the picture is drawn smaller and laid larger, so that drawing stays near a second */
const MOST = 2000000;
/** the size a picture is drawn at, for a map laid `w` by `h` on a screen `sharp` times as fine */
export function sizeFor(w: number, h: number, sharp: number): { w: number; h: number } {
  const s = Math.min(Math.max(1, sharp), Math.sqrt(MOST / (w * h)));
  return { w: Math.round(w * s), h: Math.round(h * s) };
}

/** `cover`: her woods and marshes as the land keeps them (holdCover's text); left out where it keeps none, and the land grows its own */
export interface Wish extends Choices { held: string; w: number; h: number; look: string; cover?: string }
/** a finished picture, and how long the worker took over it (0 for one kept from before) */
export interface Picture { image: ImageData; ms: number }
export interface Painter {
  /** the picture, or null: dropped for a newer wish, or it could not be drawn */
  paint(wish: Wish): Promise<Picture | null>;
  /** that picture now, if it has just been made */
  peek(wish: Wish): Picture | null;
  /** the looks the worker can draw ([] where it cannot start) */
  looks(): Promise<string[]>;
  end(): void;
}

// the last few finished pictures, so that 2D and 3D, a look she had a moment ago, or a Board opened again, come back at once
const pictures = new Map<string, Picture>();
const KEPT = 6;
// the worn ground of the last two lands, which a worker sends back as soon as it has it: a worker ended for a newer wish costs no second wearing
const grounds = new Map<string, NonNullable<Done['relief']>>();
const keyOf = (w: Wish): string => `${w.look} ${w.w}x${w.h} ${w.view ?? ''} ${w.night ? 'n' : 'd'} ${w.colours ? JSON.stringify(w.colours) : ''} ${w.keep ? JSON.stringify(w.keep) : ''} ${w.cover === undefined ? '' : `=${w.cover}`} ${w.held}`;

// a painter of small pictures (Randomize's five lands) brings a shelf of its own, so that they don't push the sheet's pictures off this one
export function painter(make: () => Worker = () => new InlineWorker(), shelf: Map<string, Picture> = pictures, most = KEPT): Painter {
  let worker: Worker | null = null, next = 0;
  let now: { id: number; key: string; held: string; w: number; h: number; done: (p: Picture | null) => void } | null = null;
  let has = '', listed: ((looks: string[]) => void) | null = null;   // the land whose ground this worker keeps
  const settle = (p: Picture | null) => { const it = now; now = null; it?.done(p); };
  const stop = () => { worker?.terminate(); worker = null; has = ''; listed?.([]); listed = null; settle(null); };
  const start = (): Worker => {
    const it = make();
    it.onmessage = (e: MessageEvent<Done>) => {
      const { id, pixels, failed, ms, relief, looks } = e.data;
      if (looks) { listed?.(looks); listed = null; return; }
      if (!now || id !== now.id) return;
      if (relief) { if (grounds.size >= 2) grounds.delete(grounds.keys().next().value!); grounds.set(now.held, relief); has = now.held; return; }
      if (failed || !pixels) { settle(null); return; }
      const image = new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, now.w, now.h);
      if (shelf.size >= most) shelf.delete(shelf.keys().next().value!);
      shelf.set(now.key, { image, ms: 0 });
      settle({ image, ms: ms ?? 0 });
    };
    it.onerror = stop;
    return it;
  };
  return {
    peek: (wish) => shelf.get(keyOf(wish)) ?? null,
    looks() {
      return new Promise<string[]>((done) => {
        try { worker ??= start(); listed = done; worker.postMessage({ id: (next += 1), list: true }); } catch { worker?.terminate(); worker = null; listed = null; done([]); }
      });
    },
    paint(wish) {
      if (now) stop();   // nothing waits behind a picture nobody wants any more
      const key = keyOf(wish), had = shelf.get(key);
      if (had) return Promise.resolve(had);
      return new Promise<Picture | null>((done) => {
        const id = (next += 1);
        try {
          worker ??= start();
          now = { id, key, held: wish.held, w: wish.w, h: wish.h, done };
          const relief = has === wish.held ? undefined : grounds.get(wish.held);
          const job: Job = { id, ...wish, ...(relief ? { relief } : {}) };
          worker.postMessage(job);
          if (relief) has = wish.held;
        } catch {
          worker?.terminate(); worker = null; now = null; has = '';
          done(null);
        }
      });
    },
    end: stop,
  };
}
