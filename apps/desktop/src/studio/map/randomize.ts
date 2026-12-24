// a stand-in, so the checks go red for their own reasons
import type { Land, Circle } from '../land/land';
export const five = (_seed: number): Land[] => [];
export const fiveAround = (_land: Land, _locks: readonly Circle[], _seed: number): Land[] => [];
export const tune = (land: Land, _sea: number, _hills: number): Land => land;
