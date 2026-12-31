// MAP LOOKS: THEIR NAMES, AND WHAT A LOOK IS GIVEN (MAPS; Fable, Dec 23, 7:47 pm: one worker for every look). Small on purpose: the Board reads this without loading any of the drawing. Pure.

/** every look a Map's record may name. No pick follows the theme (map-looks-dec23.md, L3) */
export const LOOKS = ['ink', 'chart', 'hex', 'machina', 'arbor', 'flux', 'sand', 'fugue'] as const;
export type LookName = (typeof LOOKS)[number];
/** every look can be a picture from the worker. Machina's flat lines are made on the page (paint.ts), quickly enough to stay there; standing in 3D it is a picture too (card.ts) */
export type Drawn = LookName;
/** whether a look, seen this way, is a picture from the worker laid over her lines */
export const pictured = (look: LookName, view?: '3d'): boolean => (look !== 'machina' && look !== 'fugue') || view === '3d';
/** Fugue's look is the new map's alone (atlas/engine.ts): where that one cannot stand, today's drawing shows Machina's lines for it */
export const drawnAs = (look: LookName): LookName => (look === 'fugue' ? 'machina' : look);

/** the theme's own look: Arbor's theme is `plateau`. A theme whose look is not built yet shows Machina's lines */
export const themeLook = (theme: string): LookName => (theme === 'plateau' ? 'arbor' : theme === 'flux' ? 'flux' : theme === 'nomad' ? 'sand' : theme === 'volant' ? 'fugue' : 'machina');
/** her pick for this map, else the theme's own; a word this copy does not know follows the theme too */
export const trueLook = (pick: string | undefined, theme: string): LookName => ((LOOKS as readonly string[]).includes(pick ?? '') ? (pick as LookName) : themeLook(theme));
/** the same, as today's drawing can show it */
export const lookInForce = (pick: string | undefined, theme: string): LookName => drawnAs(trueLook(pick, theme));
/** does a land seen in this look draw a north of its own? Machina's lines and model and Arbor's frame do, and Sea Chart's rose over a land (not over a star chart or a town); the others draw none.
 *  Where it does, the Board's N is not drawn: one North (Fable, Dec 25, 2:20 am) */
export const drawsNorth = (look: LookName, scene: boolean): boolean => look === 'machina' || look === 'fugue' || look === 'arbor' || (look === 'chart' && !scene);

/** a box her names take, in picture points: a drawing may keep clear of it */
export interface Keep { x0: number; y0: number; x1: number; y1: number }
/** a theme's live colours, read on the page and handed to the worker, each as red, green, blue */
export type Colours = Record<string, [number, number, number]>;
/** what every look is given besides the ground */
export interface Choices { view?: '3d'; night: boolean; colours?: Colours | null; keep?: Keep[] }

/**
 * A look with its own paper keeps it by day and by night, so her ink and her names go on it in these colours whatever the page's tone: `ink` for both, and `halo`, the paper, to set round a name where it needs clear space.
 */
export const LOOK_COLOURS: Partial<Record<LookName, { paper: string; ink: string; halo: string }>> = {
  ink: { paper: '#F5EFE1', ink: '#2B2320', halo: '#F5EFE1' },
  chart: { paper: '#F6F4EA', ink: '#1F2428', halo: '#E9DAB2' },   // the land's buff round her names, which mostly stand on it
  hex: { paper: '#F5F1E4', ink: '#2C2A24', halo: '#EEE5C8' },
  arbor: { paper: '#EADCBB', ink: '#241A10', halo: '#D5D3A6' },   // VISUAL-B's colours: the halo is the low land's own, for her names
  flux: { paper: '#0B1B2A', ink: '#FFFFFF', halo: '#0B1624' },   // VISUAL-B's: its night sheet by day and by night
};
