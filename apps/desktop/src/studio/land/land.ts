// a stand-in for the red run: every land is open sea
export const W = 96, H = 60, SEA = 100;
export const SHAPES = ['coast', 'island', 'islands', 'inlandSea', 'headland'] as const;
export const roll = (shape: string, _seed: number, side = 'west') => ({ shape, side, z: new Uint8Array(W * H) });
export const rollAgain = (land: { shape: string; side: string }, _locked: unknown, seed: number) => roll(land.shape, seed, land.side);
export const raise = (land: unknown) => land;
export const lower = raise, flood = raise;
export const hold = () => '';
export const read = () => null;
