import type { Box } from '../../types';
import type { Land } from './land';
// a stand-in, so the checks go red for their own reasons
export interface Kept { land: Land; look?: string; view?: '3d' }
export interface Act { boxes: Box[]; undo: (boxes: Box[], now: string) => Box[] }
export const landOn = (_boxes: readonly Box[]): Kept | null => null;
export const keepLand = (boxes: Box[], _kept: Kept, _now: string, _newId: () => string): Act | null => ({ boxes, undo: (b) => b });
const none = (_boxes: Box[], _x: number, _y: number, _r: number, _now: string): Act | null => null;
export const raiseLand = none, lowerLand = none, floodLand = none;
