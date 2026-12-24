// THE DOOR TO HER MAP'S LOOKS (MAPS; Fable's part of Dec 23). The Board calls this when a map has a look she picked; load it with `await import('./looks/door')`, so that nothing of the looks comes before. The
// picture is drawn in a worker, kept, and can be told to stop. It draws no names, roads or marks: those are hers and lie over it, in the look's own ink (LOOK_COLOURS).
import { hold, type Land } from '../../land/land';
import { isLook, type Keep, type LookName } from './names';
import type { Done, Job } from './worker';

export { LOOKS, LOOK_COLOURS, isLook, type Keep, type LookName } from './names';

/** the most points a picture is drawn at; past it the picture is drawn smaller and laid larger (about a second of drawing) */
const MOST = 2200000;

export interface LookOpts { view?: '3d'; keep?: Keep[]; sharp?: number }
interface Waiting { job: Job; yes(p: HTMLCanvasElement): void; no(err: Error): void }

let worker: Worker | null = null, next = 0;
const waiting = new Map<number, Waiting>();
const pictures = new Map<string, HTMLCanvasElement>();

function start(): Worker {
  const it = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  it.onmessage = (e: MessageEvent<Done>) => {
    const { id, w, h, pixels, failed } = e.data, one = waiting.get(id);
    if (!one) return;
    waiting.delete(id);
    if (failed || !pixels) { one.no(new Error(failed || 'no picture')); return; }
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(pixels), w, h), 0, 0);
    one.yes(canvas);
  };
  it.onerror = (e) => {
    for (const one of waiting.values()) one.no(new Error(e.message || 'the drawing stopped'));
    waiting.clear();
    it.terminate();
    if (worker === it) worker = null;
  };
  return it;
}

/** the job is not wanted any more: a fresh worker takes whatever is still waiting, so nothing waits behind a picture nobody will see */
function drop(id: number): void {
  if (!waiting.delete(id) || !worker) return;
  worker.terminate();
  worker = null;
  if (!waiting.size) return;
  worker = start();
  for (const one of waiting.values()) worker.postMessage(one.job);
}

const stopped = (): Error => Object.assign(new Error('stopped'), { name: 'AbortError' });

/**
 * The picture of a land in a look, `w` by `h` as laid on the sheet, `sharp` times as fine where the screen is. `keep` is in the same points as `w` and `h`. Null for a look this copy does not draw.
 */
export function lookPicture(name: string | undefined, land: Land, w: number, h: number, look: LookOpts = {}, stop?: AbortSignal): Promise<HTMLCanvasElement> | null {
  if (!isLook(name) || !(w > 0) || !(h > 0)) return null;
  const scale = Math.min(Math.max(1, look.sharp ?? 1), Math.sqrt(MOST / (w * h))), W = Math.round(w * scale), H = Math.round(h * scale);
  const keep = look.keep?.map((b) => ({ x0: b.x0 * scale, y0: b.y0 * scale, x1: b.x1 * scale, y1: b.y1 * scale }));
  const key = `${name} ${W}x${H} ${look.view ?? ''} ${keep ? keep.map((b) => [b.x0, b.y0, b.x1, b.y1].map(Math.round).join(',')).join(';') : ''} ${hold(land)}`;
  const had = pictures.get(key);
  if (had) return Promise.resolve(had);
  if (stop?.aborted) return Promise.reject(stopped());
  const id = (next += 1), job: Job = { id, name: name as LookName, land: { ...land, z: land.z.slice() }, w: W, h: H, opts: { ...(look.view ? { view: look.view } : {}), ...(keep ? { keep } : {}) } };
  return new Promise<HTMLCanvasElement>((yes, no) => {
    const quit = () => { drop(id); no(stopped()); };
    const done = () => stop?.removeEventListener('abort', quit);
    waiting.set(id, {
      job,
      yes: (picture) => { done(); if (pictures.size >= 3) pictures.delete(pictures.keys().next().value!); pictures.set(key, picture); yes(picture); },
      no: (err) => { done(); no(err); },
    });
    stop?.addEventListener('abort', quit);
    if (!worker) worker = start();
    worker.postMessage(job);
  });
}
