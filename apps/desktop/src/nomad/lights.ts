// THE LIGHTS OF A TURNING DAY (Nick, Dec 26, 6:02 pm: a "Transition" option "where every goal the writer hits starts to shift the day toward sunset or the night toward sunrise until at 5 goals, say?, the theme changes over to the other time of day"). Five by day: the day as it
// is, late afternoon, the golden hour, sunset, dusk. Each is the same land drawn again by following its own light (public/brand/nomad/land/day-<w>-<n>.webp; the day itself is day-<w>.webp); what is here is what that light was, so that the marks she leaves are lit by it too
// (sky/walk/tread.ts). By night the same five are only colors, painted here: the night as the hour has it, the first gray, rose, orange, gold. Pure; which of them stands is turn.ts's.
type V3 = [number, number, number];
const lin1 = (c: number): number => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const lin = (h: string): V3 => [1, 3, 5].map((i) => lin1(parseInt(h.slice(i, i + 2), 16))) as V3;
const by = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];
const sun = (az: number, el: number): V3 => [Math.sin(az) * Math.cos(el), Math.cos(az) * Math.cos(el), Math.sin(el)];

export interface DayLight { sun: V3; /** from the sun, from the whole sky, back from the sand */ lit: V3; amb: V3; back: V3; /** how much lighter her pan is */ pan: number }
export const DAY: readonly DayLight[] = [
  { sun: sun(-1.12, 0.34), lit: by([0.78, 0.665, 0.505], 1.25), amb: by([0.585, 0.5, 0.468], 1.06), back: [0.13, 0.07, 0.035], pan: 1.36 },
  { sun: sun(-1.16, 0.235), lit: by(lin('#E8CFA2'), 1.32), amb: by(lin('#C8BAB6'), 1.09), back: lin('#6A4C34'), pan: 1.36 },
  { sun: sun(-1.2, 0.145), lit: by(lin('#F4BC76'), 1.5), amb: by(lin('#BBA8AE'), 1.02), back: lin('#6E4030'), pan: 1.38 },
  { sun: sun(-1.22, 0.085), lit: by(lin('#F48A48'), 1.75), amb: by(lin('#AF979F'), 1.04), back: lin('#6A3428'), pan: 1.42 },
  { sun: sun(-1.22, 0.1), lit: by(lin('#C06A70'), 0.4), amb: by(lin('#A691AC'), 1.02), back: lin('#4A2434'), pan: 1.42 },
];
export const SAND = lin('#F1D9B6'), PALE = lin('#FFFBF0'), HAZE = 2300;   // the sand's own color, her pan's, and how far off half of it is lost in the air

// THE NIGHT, TOWARD MORNING. The sky from its top to the horizon, the light on the horizon in three bands (a color and its strength; how far up each reaches), what the land takes from it, how much of the stars is left. Her words stand on this sky: by the measure of
// dawn.py they hold 8 to 1 in the middle of the window at every step, and 4 to 1 at the lowest line her cursor ever stands on. The first of the five is the hour's own (dunes.ts, glowAt).
export interface NightLight { top: V3; mid: V3; low: V3; glow: [V3, V3, V3]; up: [number, number, number]; mul: V3; add: V3; stars: number }
const night = (top: string, mid: string, low: string, g: [string, number][], up: [number, number, number], mul: V3, add: V3, stars: number): NightLight => ({ top: lin(top), mid: lin(mid), low: lin(low), glow: g.map(([c, k]) => by(lin(c), k)) as [V3, V3, V3], up, mul, add, stars });
export const DAWN: readonly (NightLight | null)[] = [
  null,
  night('#090911', '#15111E', '#2C1F36', [['#B696B8', 0.46], ['#6A466C', 0.34], ['#38264A', 0.34]], [0.035, 0.12, 0.34], [0.8, 1.1, 1.9], [4, 5, 11], 0.85),
  night('#0D0F1D', '#1E1930', '#3E2745', [['#F0A0A4', 0.8], ['#A85068', 0.42], ['#4A2A4E', 0.34]], [0.032, 0.1, 0.32], [0.95, 1.4, 2.7], [7, 8, 18], 0.6),
  night('#121830', '#26213E', '#482E4B', [['#FFA56A', 1.1], ['#D06A50', 0.44], ['#54304A', 0.34]], [0.028, 0.085, 0.3], [1.1, 1.75, 3.3], [10, 10, 21], 0.35),
  night('#19233F', '#2E2E4C', '#4C3850', [['#FFD690', 1.4], ['#EE9C58', 0.46], ['#5E3E4A', 0.34]], [0.024, 0.072, 0.28], [1.3, 2.05, 3.8], [16, 14, 25], 0.16),
];
// HER LOWEST LINES. In the last two steps the light on the horizon climbed into them: 4.3 to 1 at the lowest place her words are read (84 percent of the window), and 3.0 in a low window, whose horizon stands nearer to them (NOMAD, Dec 26; nomad-turn-dec26.mjs T3). So the two bands
// next to the horizon reach less far up there, by as much as is needed and no more: 4.7 or better at every size read, the horizon as bright as it was, and a large window as good as unchanged. The number is how far above her lowest line the horizon must stand for the whole reach.
const REACH = [0, 0, 0, 0.057, 0.071], LOWEST = 0.84;
export function heldDown(l: NightLight, step: number, horizon: number): NightLight { const r = REACH[step] ?? 0, k = r ? Math.max(0.4, Math.min(1, (horizon - LOWEST) / r)) : 1; return k === 1 ? l : { ...l, up: [l.up[0] * k, l.up[1] * k, l.up[2]] }; }
/** By day, how much of the hour's own warmth is still laid over the light: each step brings its own. */
export const HOUR = [1, 0.6, 0.3, 0.1, 0];
