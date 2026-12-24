// a stand-in, so the checks go red for their own reasons
import type { Box, Stroke } from '../../types';
export interface Scale { unit: string; length: number; cardId: string }
export const scaleOf = (_boxes: readonly Box[], _strokes: readonly Stroke[]): Scale | null => null;
export const reading = (_dist: number, _scale: Scale): string => '';
export const makeScale = (_a: { x: number; y: number }, _b: { x: number; y: number }, _unit: string, _now: string, _newId: () => string): { stroke: Stroke; card: Box } | null => null;
