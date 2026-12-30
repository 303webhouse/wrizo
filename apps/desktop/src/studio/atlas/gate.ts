// WHETHER THE NEW MAP LIES OVER A MAP BOARD (MAPS; Fable, Dec 30: it takes today's place in one release, whole, with no switch for her). Until everything that stands on today's map works over the new one, it is
// built and checked behind this: off, unless this browser's own store says otherwise. Small on purpose: the Board reads this without loading the map.
import type { LookName } from '../map/looks/names';
import type { AtlasStage } from './stage';

export type AtlasLook = AtlasStage['shown']['look'];
/** the looks the new drawing has; Ink and Wash, Sea Chart and Hex keep today's way whole until they have theirs */
const NEW: Partial<Record<LookName, AtlasLook>> = { arbor: 'arbor', sand: 'nomad', machina: 'machina', flux: 'flux' };
export const atlasLook = (look: LookName): AtlasLook | null => NEW[look] ?? null;

const on = (): boolean => { try { return localStorage.getItem('wrizo-atlas') === '1'; } catch { return false; } };
let able: boolean | null = null;
/** this machine can draw it: with no WebGL 2 she has today's map, whole */
const can = (): boolean => (able ??= (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })());
export const atlasOn = (): boolean => on() && can();
