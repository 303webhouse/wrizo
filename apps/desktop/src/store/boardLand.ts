import type { Box } from '../types';
// a stand-in, so the checks go red for their own reasons
export const carryLand = (winner: Box, ..._others: readonly (Box | undefined)[]): Box => winner;
