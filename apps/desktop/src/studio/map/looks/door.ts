// THE DOOR TO HER MAP'S LOOKS (MAPS; Fable, Dec 23, 7:47 pm). Each map on the screen has its own painter: one worker, started at its first picture and ended when the map goes. So a second Board, or a second size,
// never waits for the first: a painter's new wish drops the one still being drawn. If the worker cannot start or fails, the answer is "no picture" and the map keeps its lines. Nothing of the looks loads before this.
import InlineWorker from './worker.ts?worker&inline';
import type { Choices } from './names';
import type { Done, Job } from './worker';

/** the most points a picture is drawn at; past it the picture is drawn smaller and laid larger, so that drawing stays near a second */
const MOST = 2000000;
/** the size a picture is drawn at, for a map laid `w` by `h` on a screen `sharp` times as fine */
export function sizeFor(w: number, h: number, sharp: number): { w: number; h: number } {
  const s = Math.min(Math.max(1, sharp), Math.sqrt(MOST / (w * h)));
  return { w: Math.round(w * s), h: Math.round(h * s) };
}

export interface Wish extends Choices { held: string; w: number; h: number; look: string }
/** a finished picture, and how long the worker took over it (0 for one kept from before) */
export interface Picture { image: ImageData; ms: number }
export interface Painter {
  /** the picture, or null: dropped for a newer wish, or it could not be drawn */
  paint(wish: Wish): Promise<Picture | null>;
  end(): void;
}

// the last few finished pictures, so that 2D and 3D, or a Board opened again, come back at once
const pictures = new Map<string, Picture>();
const keyOf = (w: Wish): string => `${w.look} ${w.w}x${w.h} ${w.view ?? ''} ${w.night ? 'n' : 'd'} ${w.colours ? JSON.stringify(w.colours) : ''} ${w.keep ? JSON.stringify(w.keep) : ''} ${w.held}`;

export function painter(make: () => Worker = () => new InlineWorker()): Painter {
  let worker: Worker | null = null, next = 0;
  let now: { id: number; key: string; w: number; h: number; done: (p: Picture | null) => void } | null = null;
  const settle = (p: Picture | null) => { const it = now; now = null; it?.done(p); };
  const stop = () => { worker?.terminate(); worker = null; settle(null); };
  const start = (): Worker => {
    const it = make();
    it.onmessage = (e: MessageEvent<Done>) => {
      const { id, pixels, failed, ms } = e.data;
      if (!now || id !== now.id) return;
      if (failed || !pixels) { settle(null); return; }
      const image = new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, now.w, now.h);
      if (pictures.size >= 3) pictures.delete(pictures.keys().next().value!);
      pictures.set(now.key, { image, ms: 0 });
      settle({ image, ms: ms ?? 0 });
    };
    it.onerror = stop;
    return it;
  };
  return {
    paint(wish) {
      if (now) stop();   // nothing waits behind a picture nobody wants any more
      const key = keyOf(wish), had = pictures.get(key);
      if (had) return Promise.resolve(had);
      return new Promise<Picture | null>((done) => {
        const id = (next += 1);
        try {
          worker ??= start();
          now = { id, key, w: wish.w, h: wish.h, done };
          const job: Job = { id, ...wish };
          worker.postMessage(job);
        } catch {
          worker?.terminate(); worker = null; now = null;
          done(null);
        }
      });
    },
    end: stop,
  };
}
