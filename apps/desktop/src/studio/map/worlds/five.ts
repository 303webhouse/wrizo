// FIVE TO CHOOSE FROM (MAPS): one of each shape of a kind, as the lands the tray shows and the Board keeps. Each is read back from its held words, so what she points at is, to the number, what Keep keeps.
import { read, type Land } from '../../land/land';
import { rollStars, rollTown } from './roll';
import { holdScene, STAR_SHAPES, TOWN_SHAPES } from './scene';
import type { SceneKind } from '../../../store/sceneKind';

/** the seed of the n-th of a five, spread so that neighbours share nothing (as randomize.ts spreads a land's) */
const nth = (seed: number, n: number): number => (Math.imul(seed, 31) + n * 7919 + 1) | 0;

export const fiveScenes = (kind: SceneKind, seed: number): Land[] => (kind === 'stars'
  ? STAR_SHAPES.map((shape, i) => rollStars(shape, nth(seed, i)))
  : TOWN_SHAPES.map((shape, i) => rollTown(shape, nth(seed, i)))).map((made) => read(holdScene(made))!);
