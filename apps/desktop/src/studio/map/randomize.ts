// RANDOMIZE TERRAIN, ITS ARITHMETIC (TUTOR-B; terrain-build-brief-dec23.md, part A). Pure. Five lands at a time, one of each shape; with a part of her land locked, five of that shape which all keep it; and the two
// sliders, which work on the land in front of her and never change the land they are given. Nothing is saved by any of it.
import { SEA, SHAPES, roll, rollAgain, type Circle, type Land } from '../land/land';

/** the seed of the n-th of a five, spread so that neighbours share nothing */
const nth = (seed: number, n: number): number => (Math.imul(seed, 31) + n * 7919 + 1) | 0;

/** five lands, one of each shape, in the strip's order */
export const five = (seed: number): Land[] => SHAPES.map((shape, i) => roll(shape, nth(seed, i)));

/** five more of the land in front of her, each keeping the locked parts exactly */
export const fiveAround = (land: Land, locks: readonly Circle[], seed: number): Land[] => SHAPES.map((_, i) => rollAgain(land, locks, nth(seed, i)));

/** the land with more or less sea (up to 25 heights) and lower or higher hills (0.6 to 1.4 times their height over the shore) */
export function tune(land: Land, sea: number, hills: number): Land {
  const up = Math.max(-25, Math.min(25, Math.round(sea))), k = Math.max(0.6, Math.min(1.4, hills));
  const z = new Uint8Array(land.z.length);
  for (let i = 0; i < z.length; i += 1) {
    // the hills first, over the shore as it was; then the sea moves every height by the same
    const h = land.z[i] >= SEA ? Math.min(255, Math.round(SEA + (land.z[i] - SEA) * k)) : land.z[i];
    z[i] = Math.max(0, Math.min(255, h - up));
  }
  return { ...land, z };
}
