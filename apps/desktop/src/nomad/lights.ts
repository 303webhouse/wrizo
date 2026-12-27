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
