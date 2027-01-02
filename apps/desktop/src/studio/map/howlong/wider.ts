// THE GROUND OF A MAP WITH LAND ADDED AT ITS SIDES, for the ways across it (Fable, Jan 1, 2027; way.ts reads it). Each plot as the older, coarser land the ways have always gone by; read once, and again only when the land changes. Pure.
import type { BoardLand } from '../../../types';
import { readFine, sheetOfMore, toHeld } from '../../atlas/held';
import { heightAt, read, W, H, type Land } from '../../land/land';
import { emptyCover, grow, readCover, type Cover } from '../../land/cover';
import type { Wider } from './way';

/** undefined: a map of one plot, which the ways read as they did */
export function widerOf(record: BoardLand | null): Wider | undefined {
  const S = sheetOfMore(record?.more), first = S.cols * S.rows > 1 && record?.held ? read(record.held) : null;
  if (!first) return undefined;
  const plots = new Map<string, { land: Land; cover: Cover }>([['0 0', { land: first, cover: record!.cover === undefined ? (first.shape === 'drawn' ? emptyCover() : grow(first)) : readCover(record!.cover) }]]);
  for (const m of record!.more ?? []) { const d = readFine(m.d); if (d) plots.set(m.at.join(' '), toHeld(d)); }
  const at = (x: number, y: number) => {   // a plot's row runs north, the map units south
    const i = Math.min(S.i0 + S.cols - 1, Math.max(S.i0, Math.floor(x / 1600))), j = Math.min(S.j0 + S.rows - 1, Math.max(S.j0, -Math.floor(y / 1000)));
    return { plot: plots.get(`${i} ${j}`), u: Math.min(1, Math.max(0, x / 1600 - i)), v: Math.min(1, Math.max(0, y / 1000 + j)) };
  };
  return {
    ox: S.i0 * 1600, oy: -(S.j0 + S.rows - 1) * 1000, w: S.cols * 1600, h: S.rows * 1000,
    heightAt: (x, y) => { const q = at(x, y); return q.plot ? heightAt(q.plot.land, q.u, q.v) : -1; },
    coverAt: (x, y) => { const q = at(x, y); return q.plot ? q.plot.cover[Math.min(H - 1, Math.round(q.v * (H - 1))) * W + Math.min(W - 1, Math.round(q.u * (W - 1)))] : 0; },
  };
}
