// MAP LOOKS: THE WORKER (MAPS; Fable, Dec 23, 7:47 pm: one worker for every look). A picture is drawn here, never on the page's own thread. It takes her land as the Board keeps it, a size, a look, 2D or 3D, the page's
// tone and the theme's colours; it answers with the picture's bytes. The worn ground of the land is kept as long as the worker lives (as long as her Board is open), so turning to 3D, or to another look, does not wear
// the same land twice.
import { read } from '../../land/land';
import { groundOf, reliefOf, windowOf, type Relief } from '../ground';
import { drawsOf, type Draw } from './draws';
import type { Choices } from './names';
import { others } from './others';

export interface Job extends Choices { id: number; held: string; w: number; h: number; look: string }
export interface Done { id: number; pixels?: Uint8ClampedArray; failed?: string; ms?: number }

const DRAWS: Partial<Record<string, Draw>> = drawsOf(others);
let kept: { held: string; relief: Relief } | null = null;
const port = self as unknown as { postMessage(m: Done, give?: ArrayBufferLike[]): void };

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, held, w, h, look, view, night, colours, keep } = e.data;
  try {
    const t0 = performance.now(), draw = DRAWS[look], land = read(held);
    if (!draw) throw new Error(`no look "${look}"`);
    if (!land) throw new Error('not a land');
    if (kept?.held !== held) kept = { held, relief: reliefOf(land) };
    const pixels = draw(groundOf(land, windowOf(w, h), { relief: kept.relief }), { view, night, colours, keep });
    port.postMessage({ id, pixels, ms: Math.round(performance.now() - t0) }, [pixels.buffer]);
  } catch (err) {
    port.postMessage({ id, failed: String(err) });
  }
};
