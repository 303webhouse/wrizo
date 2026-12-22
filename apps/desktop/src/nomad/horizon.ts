// THE HORIZON BY THE CLOCK (Nomad sky spec §0d; Fable's build brief S1). Pure: the device clock in, a colour out; nothing is saved and nothing here touches the page.
//   NIGHT  a warm red-orange at dusk (19:00), a dim deep red at midnight, a violet before dawn (04:00 to 05:30).
//   DAY    a peach at dawn (06:30), pale at noon, amber late (17:00).
// It never reaches brass (#FF9800): the Foundation's ember ceiling, "the horizon is the land's warmth; orange is only ever the writer". Every key below sits at least 60 RGB units from it
// (scripts/harness/nomad-s1.mjs H3). It changes slowly: the ramps are straight lines between keys that are hours apart, so no colour moves more than a unit or so in a minute,
// and the room that does not match the clock (Night chosen at noon) glides along the same ramp instead of jumping (H5). The horizon's height is the room's: low by night, high by day.
// No imports and no globals, so the browserless check loads it as is.
export type HorizonRoom = 'night' | 'day';

type Key = [minute: number, rgb: [number, number, number]];
const hex = (c: number[]): string => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lerp = (a: number[], b: number[], t: number): number[] => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

// the night's ramp runs 19:00 (1140) through midnight (1440) to 05:30 the next morning (1770)
const NIGHT: Key[] = [
  [1140, rgb('#B8472F')],   // dusk: red-orange
  [1230, rgb('#9C3A2E')],
  [1320, rgb('#6E2427')],
  [1440, rgb('#4A1218')],   // midnight: deep red
  [1560, rgb('#3E1320')],
  [1680, rgb('#4A2A62')],   // before dawn: violet
  [1770, rgb('#5E3A66')],
];
// the day's ramp runs 05:30 (330) to 19:00 (1140)
const DAY: Key[] = [
  [330, rgb('#EBB59B')],
  [390, rgb('#F3C3A0')],    // dawn: peach
  [480, rgb('#F2D9B8')],
  [720, rgb('#EFE9D2')],    // noon: pale
  [900, rgb('#EADAB0')],
  [1020, rgb('#DDB971')],   // late: amber
  [1100, rgb('#D9A870')],
  [1140, rgb('#D6A07A')],
];

function along(keys: Key[], m: number): number[] {
  if (m <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (m <= keys[i][0]) { const [m0, c0] = keys[i - 1], [m1, c1] = keys[i]; return lerp(c0, c1, (m - m0) / (m1 - m0)); }
  }
  return keys[keys.length - 1][1];
}

/** The horizon's colour at this many minutes after local midnight, in this room. A room that does not match the hour glides between its two ends. */
export function horizonColor(room: HorizonRoom, minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  if (room === 'night') {
    if (m >= 1140) return hex(along(NIGHT, m));
    if (m <= 330) return hex(along(NIGHT, m + 1440));
    return hex(lerp(NIGHT[NIGHT.length - 1][1], NIGHT[0][1], (m - 330) / 810));   // by day: from the violet's end back to dusk, slowly
  }
  if (m >= 330 && m <= 1140) return hex(along(DAY, m));
  const n = m > 1140 ? m : m + 1440;                                                 // by night: from late amber on to dawn's first peach
  return hex(lerp(DAY[DAY.length - 1][1], DAY[0][1], (n - 1140) / 630));
}

/** The horizon's height as a fraction of the screen from its bottom: low by night, high by day (sky spec §0: "keep the horizon low for night but flip it for day").
 *  ROUND 2 (Nick, Dec 18, note A: "very low in dark mode, very high in light mode"; ruled Dec 19, 12:54 pm): nine-tenths of the way down by night, 14% down by day (nomad-n1-grounds.mjs G1, G3).
 *  Former: night 0.26, day 0.62. */
export function horizonHeight(room: HorizonRoom): number {
  return room === 'night' ? 0.10 : 0.86;
}
