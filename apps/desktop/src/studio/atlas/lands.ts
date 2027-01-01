// FIVE LANDS TO CHOOSE FROM, AND THE PART OF HERS THAT STAYS (Fable, Dec 30, 2026; Nick, Dec 23: "five random lands at a time with Sea, Hills, Woods and a part she can lock"). Pure of the screen but for the worker that rolls them.
import RollWorker from './roll.worker.ts?worker&inline';
import { GH, ONE, type Sheet } from './measure';
import { roll, type AtlasLand, type AtlasLine, type Pt } from './roll';
import type { RollAsk } from './roll.worker';
import { within } from './brushes';

let worker: Worker | null = null, broken = false, next = 0;
const waiting = new Map<number, (l: AtlasLand | null) => void>();
/** A land rolled beside the window; where a worker cannot start, in it. */
export async function rollAside(seed: number, how: RollAsk['how'], S: Sheet = ONE): Promise<AtlasLand> {
  if (!broken) try {
    if (!worker) { worker = new RollWorker(); worker.onmessage = (e: MessageEvent<{ id: number; land: AtlasLand }>) => { waiting.get(e.data.id)?.(e.data.land); waiting.delete(e.data.id); }; worker.onerror = () => { broken = true; worker?.terminate(); worker = null; const all = [...waiting.values()]; waiting.clear(); all.forEach((f) => f(null)); }; }
    const id = (next += 1), got = await new Promise<AtlasLand | null>((done) => { waiting.set(id, done); worker!.postMessage({ id, seed, how, S } satisfies RollAsk); });
    if (got) return got;
  } catch { broken = true; }
  await new Promise((f) => { setTimeout(f, 0); });
  return roll(seed, how, S);
}
/** the worker goes with the map: what was still asked for is not waited for */
export function endRolling(): void { worker?.terminate(); worker = null; waiting.clear(); }

const thin = (poly: readonly Pt[], most = 80): readonly Pt[] => { if (poly.length <= most) return poly; const s = poly.length / most; return Array.from({ length: most }, (_, i) => poly[Math.floor(i * s)]); };
/** how much of each point stays: 1 inside her outline, falling to 0 a little way outside it, so the two lands meet as one */
export function stays(poly: readonly Pt[], soft = 0.05, S: Sheet = ONE): Float32Array {
  const P = thin(poly), m = new Float32Array(S.gw * S.gh), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), i0 = Math.max(0, Math.floor((Math.min(...xs) - soft - S.x0) * GH)), i1 = Math.min(S.gw - 1, Math.ceil((Math.max(...xs) + soft - S.x0) * GH)), j0 = Math.max(0, Math.floor((Math.min(...ys) - soft - S.y0) * GH)), j1 = Math.min(S.gh - 1, Math.ceil((Math.max(...ys) + soft - S.y0) * GH));
  for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
    const x = (i + 0.5) / GH + S.x0, y = (j + 0.5) / GH + S.y0; if (within(P, x, y)) { m[j * S.gw + i] = 1; continue; }
    let d = 9; for (let a = P.length - 1, b = 0; b < P.length; a = b, b += 1) { const [ax, ay] = P[a], dx = P[b][0] - ax, dy = P[b][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); }
    const t = Math.max(0, 1 - d / soft); m[j * S.gw + i] = t * t * (3 - 2 * t);
  }
  return m;
}
/** the new land with her part of the old one in it, written into `d` */
export function keepIn(d: Float32Array, old: Float32Array, m: Float32Array): void { for (let k = 0; k < m.length; k += 1) if (m[k] > 0) for (let c = 0; c < 4; c += 1) { const q = k * 4 + c; d[q] += (old[q] - d[q]) * m[k]; } }
/** the rivers of both: one of hers that touches the part she keeps stays whole, and a new one that would run into that part does not come */
export function keepRivers(fresh: readonly AtlasLine[], old: readonly AtlasLine[], poly: readonly Pt[]): AtlasLine[] { const P = thin(poly), touches = (l: AtlasLine) => l.pts.some(([x, y]) => within(P, x, y)); return [...old.filter((l) => l.kind === 'river' && touches(l)), ...fresh.filter((l) => !touches(l))]; }
