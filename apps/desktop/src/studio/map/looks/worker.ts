// MAP LOOKS: THE WORKER (MAPS). A look is drawn here, never on the page's own thread. The door (door.ts) starts it, hands it one job at a time and may stop it at any moment. The worn ground of the last two lands is
// kept, so that turning to 3D, or to another look, does not wear the same land twice.
import { hold, type Land } from '../../land/land';
import { groundOf, windowOf, type Relief } from '../ground';
import { render, type LookName, type RenderOpts } from './render';

export interface Job { id: number; name: LookName; land: Land; w: number; h: number; opts: RenderOpts }
export interface Done { id: number; w: number; h: number; pixels?: ArrayBuffer; failed?: string }

const worn = new Map<string, Relief>();
const post = (self as unknown as { postMessage(m: Done, give?: ArrayBuffer[]): void });

self.onmessage = (e: MessageEvent<Job>) => {
  const { id, name, land, w, h, opts } = e.data;
  try {
    const key = hold(land), had = worn.get(key);
    const g = groundOf(land, windowOf(w, h), had ? { relief: had } : {});
    if (!had) { if (worn.size >= 2) worn.delete(worn.keys().next().value!); worn.set(key, g.relief); }
    const pixels = render(name, g, opts).buffer as ArrayBuffer;
    post.postMessage({ id, w, h, pixels }, [pixels]);
  } catch (err) {
    post.postMessage({ id, w, h, failed: String(err) });
  }
};
