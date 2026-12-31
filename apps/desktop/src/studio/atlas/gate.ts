// THE NEW MAP LIES OVER A MAP BOARD (MAPS; Fable, Dec 30: it takes today's place in one release, whole, with no switch for her; Nick's yes, 10:51 am). Today's drawing stays for what the new one has not: Ink and Wash, Sea Chart, Hex, star
// charts and towns, a machine that cannot draw it (no WebGL 2, as in the checks), and the map as it is seen in a split screen, in the World room, in a Section and in small. A builder can still look at today's: localStorage 'wrizo-atlas' = '0'.
// Small on purpose: the Board reads this without loading the map.
import type { LookName } from '../map/looks/names';
import type { AtlasStage } from './stage';

export type AtlasLook = AtlasStage['shown']['look'];
/** the looks the new drawing has; Ink and Wash, Sea Chart and Hex keep today's way whole until they have theirs */
const NEW: Partial<Record<LookName, AtlasLook>> = { arbor: 'arbor', sand: 'nomad', machina: 'machina', flux: 'flux' };
/** (Fable, Dec 31: "frames before you wire them") Ink and Wash, Sea Chart and Hex are drawn in the new engine, and until she is given them only a builder sees them: localStorage 'wrizo-atlas-three' = '1' */
const PAPERS: Partial<Record<LookName, AtlasLook>> = { ink: 'ink', chart: 'chart', hex: 'hex' };
const three = (): boolean => { try { return localStorage.getItem('wrizo-atlas-three') === '1'; } catch { return false; } };
export const atlasLook = (look: LookName): AtlasLook | null => NEW[look] ?? (three() ? PAPERS[look] ?? null : null);
/** the looks whose paper is light by day and by night */
export const onPaper = (look: AtlasLook): boolean => look === 'nomad' || look === 'ink' || look === 'chart' || look === 'hex';

const on = (): boolean => { try { return localStorage.getItem('wrizo-atlas') !== '0'; } catch { return true; } };
let able: boolean | null = null;
/** this machine can draw it: with no WebGL 2 she has today's map, whole */
const can = (): boolean => (able ??= (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })());
export const atlasOn = (): boolean => on() && can();
