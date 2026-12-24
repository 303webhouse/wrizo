// MAP LOOKS: THEIR NAMES AND THE COLOURS TO WRITE IN (MAPS). Small on purpose: whoever offers the looks reads this without loading any of the drawing. Pure.
/** the looks this copy draws, under the word the Board's record keeps for each */
export const LOOKS = ['inkwash'] as const;
export type LookName = (typeof LOOKS)[number];
export const isLook = (name: string | undefined): name is LookName => !!name && (LOOKS as readonly string[]).includes(name);
/**
 * A look keeps its own paper by day and by night, so her ink and her names go on it in these colours whatever the page's tone: `ink` for both, and `halo`, the paper, to set round a name where it needs clear space.
 */
export const LOOK_COLOURS: Record<LookName, { paper: string; ink: string; halo: string }> = {
  inkwash: { paper: '#F5EFE1', ink: '#2B2320', halo: '#F5EFE1' },
};
/** a box her names take, in picture points: the drawing keeps clear of it */
export interface Keep { x0: number; y0: number; x1: number; y1: number }
