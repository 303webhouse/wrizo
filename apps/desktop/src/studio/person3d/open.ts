// PEOPLE IN 3D: THE ONE DOOR TO THE DRAWING. Nothing here is loaded until she asks for a person (In 3D…, or the Character screen of somebody who has one): the drawing code, `three`, and the shapes, which are one file of ours.
import url from './person3d.bin?url';
import type { PersonState } from './numbers';

/** What the window asks of the drawing. */
export interface PersonView {
  make(s: PersonState, part?: 'all' | 'skin' | 'body'): void;
  /** `closer`: how much nearer than usual; `keep`: the side her hand had turned to them */
  look(view: 'head' | 'half' | 'whole', o?: { angle?: number; high?: number; need?: number; closer?: number; keep?: boolean }): void;
  /** off while something changes; on when nothing moves: twice as fine */
  fine(on: boolean): void;
  /** feet to crown */
  tall(): number;
  size(w: number, h: number): void;
  draw(): void;
  dress(look: PersonState['picture']): void;
  /** her as one .glb file, in meters, with her name on it and nothing else (glb.ts) */
  file(name: string): Uint8Array;
  dispose(): void;
  orbit: { addEventListener(type: 'change', fn: () => void): void; update(): boolean };
}

// whether the piece has been asked for this sitting: the small pictures are made only then (small.ts)
const heard = new Set<() => void>();
export const loaded = (): boolean => shapes !== null;
export const onLoaded = (fn: () => void): (() => void) => { heard.add(fn); return () => { heard.delete(fn); }; };

// the shapes: [4 bytes: the header's length][the header][padding][the numbers], gzipped
let shapes: Promise<{ H: unknown; buf: ArrayBuffer }> | null = null;
const read = async () => {
  const got = await fetch(url);
  if (!got.ok || !got.body) throw new Error(`the shapes did not come (${got.status})`);
  const all = await new Response(got.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(all).getUint32(0, true);
  return { H: JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n))), buf: all.slice(Math.ceil((4 + n) / 4) * 4) };
};

/** A view of one person on this canvas. Rejects where the computer cannot draw it, or the file does not come. */
export async function openView(canvas: HTMLCanvasElement, fresh: PersonState): Promise<PersonView> {
  const first = !shapes;
  shapes ??= read().catch((e) => { shapes = null; throw e; });
  const [{ PersonView: View }, { H, buf }] = await Promise.all([import('./view'), shapes]);
  if (first) queueMicrotask(() => heard.forEach((fn) => fn()));
  return new View(H, buf, canvas, { fresh, alpha: true }) as unknown as PersonView;
}
