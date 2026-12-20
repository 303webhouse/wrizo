// THE LAND'S DEPTH (Nomad sky spec §0b, ruled Nov 28; Nick: it should look "less 2D and more 3D as they would on a real horizon or night sky").
//   BY DAY    faint dune lines on the sand, crowding together toward the high horizon: each stands where a line that far off would.
//   BY NIGHT  a faint band of the galaxy across the sky, a soft glow and its dust, rising from low on the left to high on the right.
// Pure: the two horizon heights in (fractions of the screen from its foot), a string of SVG out, the same every time. nomad/mount.tsx lays it once into the room's back layer and it is never drawn
// again: the picture is 1000 x 1000 stretched to the screen with strokes that do not stretch, so a resize needs nothing. Its colours are styles/nomad-v1.css's. Nothing is saved; it has no words.
// It carries no size of its own (width and height 0): the room's layer stays in the document if she leaves Nomad, and there only Nomad's sheet gives it one.
const seeded = (seed: number) => {
  let a = seed;
  return (): number => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const one = (v: number): number => Math.round(v * 10) / 10;
// how far off each dune line lies (1 is at her feet), the farthest first
const DEPTHS = [22, 14, 9.5, 6.5, 4.6, 3.3, 2.4, 1.8, 1.4, 1.12];

function dunes(hz: number): string {
  const rnd = seeded(1729);
  return DEPTHS.map((z) => {
    const base = hz + (1000 - hz) / z;
    // the two nearest run off both sides of the screen; the farther ones start and stop in the sand
    const from = z < 1.5 ? -30 : -30 + rnd() * 140, to = z < 1.5 ? 1030 : 1030 - rnd() * 140;
    // a dune's ridge: a sharp crest and a long rounded trough, shorter and lower the farther off it lies
    const amp = 40 / z, p = rnd() * 6.28, q = rnd() * 6.28, long = (46 + rnd() * 30) * Math.max(0.4, 1.15 / Math.sqrt(z));
    // only the ridges are drawn: the deep troughs between them are left bare, so a line reads as dunes and not as ruling or water
    const ridge: { x: number; off: number; starts: boolean }[] = [];
    let bare = true;
    for (let i = 0; i <= 80; i += 1) {
      const x = from + ((to - from) * i) / 80;
      const crest = 1 - Math.abs(Math.sin((x / long + p + 0.35 * Math.sin(x / long + p)) / 2));
      if (crest < 0.13) { bare = true; continue; }
      ridge.push({ x, off: -amp * crest + amp * 0.12 * Math.sin(x / 61 + q), starts: bare });
      bare = false;
    }
    // what is drawn lies, on the whole, exactly as far off as the line's distance says
    const middle = ridge.reduce((sum, r) => sum + r.off, 0) / ridge.length;
    const points = ridge.map((r) => `${r.starts ? 'M' : 'L'}${one(r.x)} ${one(base + r.off - middle)}`);
    return `<path d="${points.join(' ')}" vector-effect="non-scaling-stroke"/>`;
  }).join('');
}

function galaxy(horizon: number): { glow: string; dust: string } {
  const rnd = seeded(4099);
  const x0 = -60, x1 = 1060, y0 = horizon - 140, y1 = 90, thick = 95;
  const along = (x: number): number => y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  // the glow fades across the band: its gradient runs at right angles to the band's middle line
  const len = Math.hypot(x1 - x0, y1 - y0), nx = (y0 - y1) / len, ny = (x1 - x0) / len, half = (thick * (x1 - x0)) / len;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const glow = `<linearGradient id="nomad-galaxy-glow" gradientUnits="userSpaceOnUse" x1="${one(mx - nx * half)}" y1="${one(my - ny * half)}" x2="${one(mx + nx * half)}" y2="${one(my + ny * half)}">`
    + '<stop class="nomad-galaxy-edge" offset="0"/><stop class="nomad-galaxy-mid" offset="0.5"/><stop class="nomad-galaxy-edge" offset="1"/></linearGradient>';
  const small: string[] = [], near: string[] = [];
  for (let i = 0; i < 260; i += 1) {
    const x = x0 + 20 + rnd() * (x1 - x0 - 40);
    // bunched toward the middle line, thinning outward
    const off = Math.max(-100, Math.min(100, Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd()) * 38));
    (rnd() < 0.18 ? near : small).push(`M${one(x)} ${one(along(x) + off)}h0`);
  }
  const strip = `<path class="nomad-galaxy-band" fill="url(#nomad-galaxy-glow)" d="M${x0} ${y0 - thick}L${x1} ${y1 - thick}L${x1} ${y1 + thick}L${x0} ${y0 + thick}Z"/>`;
  return { glow, dust: `${strip}<path class="nomad-dust" vector-effect="non-scaling-stroke" d="${small.join('')}"/><path class="nomad-dust nomad-dust-near" vector-effect="non-scaling-stroke" d="${near.join('')}"/>` };
}

// ROUND 2 (Nick, Dec 18, note A; ruled Dec 19, 12:54 pm; the Wrizors' round 2, "A night" and "A day"; nomad-n1-grounds.mjs G1, G3, G4).
// BY NIGHT: dark dunes stand below the low horizon, from side to side: a far ridge on the horizon line, a nearer one lower and darker, and a rim along the far ridge's edge that the stylesheet
// draws in the horizon's own colour (the last red light). The sky's glow is the horizon layer's, standing on the same line (styles/nomad-v1.css).
function ridge(horizon: number): string {
  const rnd = seeded(5381);
  const edge = (base: number, amp: number, long: number): string => {
    const p = rnd() * 6.28, q = rnd() * 6.28;
    const pts: string[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const x = -30 + (1060 * i) / 60;
      pts.push(`${i ? 'L' : 'M'}${one(x)} ${one(base - amp * (0.6 * Math.sin(x / long + p) + 0.4 * Math.sin(x / (long * 0.43) + q)))}`);
    }
    return pts.join(' ');
  };
  const far = edge(horizon, 9, 150), near = edge(horizon + 38, 16, 110);
  return `<path class="nomad-ridge-far" d="${far} L1030 1010 L-30 1010 Z"/><path class="nomad-ridge-rim" vector-effect="non-scaling-stroke" d="${far}"/>`
    + `<path class="nomad-ridge-near" d="${near} L1030 1010 L-30 1010 Z"/>`;
}

// BY DAY: pale mesas stand on the high horizon (flat tops, sloped sides), over a thin strip of far plain just under the line.
function mesas(horizon: number): string {
  const one2 = (x: number, top: number, w: number, foot: number): string => `<path class="nomad-mesa" d="M${one(x - foot)} ${one(horizon + 1)} L${one(x)} ${one(top)} L${one(x + w)} ${one(top)} L${one(x + w + foot)} ${one(horizon + 1)} Z"/>`;
  // the far plain lies from the horizon to the foot, under the bands (the first frames: a strip of bare ground showed between it and the first band)
  return `<path class="nomad-plain" d="M-30 ${one(horizon)} L1030 ${one(horizon)} L1030 1010 L-30 1010 Z"/>`
    + one2(96, horizon - 22, 120, 34) + one2(262, horizon - 12, 46, 18) + one2(818, horizon - 26, 96, 30) + one2(944, horizon - 14, 40, 16);
}

// BY DAY: five soft dune bands sweep across the sand below the horizon, nearer ones taller (each stands where a band that far off would), in two tones taken in turn; each is filled from its
// own wavy top edge to the foot, and the nearer band is laid over the farther, so each shows from its edge to the next band's.
const BAND_DEPTHS = [7, 3.6, 2.2, 1.5, 1.12];
// each band's top edge: its fill runs from it to the foot, and its crest (the lit line, in the day's dune group) is the same edge
function bandEdges(horizon: number): string[] {
  const rnd = seeded(7919);
  return BAND_DEPTHS.map((z) => {
    const base = horizon + 12 + (1000 - horizon - 12) / z - (1000 - horizon - 12) / 7 * 0.6, amp = 30 / z, long = 120 + rnd() * 90, p = rnd() * 6.28;
    const pts: string[] = [];
    for (let k = 0; k <= 50; k += 1) { const x = -30 + (1060 * k) / 50; pts.push(`${k ? 'L' : 'M'}${one(x)} ${one(base - amp * Math.sin(x / long + p) - amp * 0.35 * Math.sin(x / (long * 0.37) + p * 1.7))}`); }
    return pts.join(' ');
  });
}
function bands(horizon: number): string {
  return bandEdges(horizon).map((d, i) => `<path class="nomad-band nomad-band-${i % 2 ? 'clay' : 'sand'}" d="${d} L1030 1010 L-30 1010 Z"/>`).join('');
}
function crests(horizon: number): string {
  return bandEdges(horizon).map((d) => `<path class="nomad-crest" d="${d}" vector-effect="non-scaling-stroke"/>`).join('');
}

/** The land behind everything. `day` and `night` are the two horizons' heights, as fractions of the screen from its foot (nomad/horizon.ts). */
export function landSvg(day: number, night: number): string {
  const sky = galaxy(1000 * (1 - night));
  return '<svg class="nomad-land" width="0" height="0" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">'
    // the day's bands melt into each other (Fable, Dec 19, 5:02 pm: "soft edges, each band fades into the next over a wide span"): blurred up and down only, so their ends stay at the window's sides
    + `<defs>${sky.glow}<filter id="nomad-band-soft" x="-2%" y="-6%" width="104%" height="112%"><feGaussianBlur stdDeviation="0 20"/></filter></defs><g class="nomad-galaxy">${sky.dust}</g><g class="nomad-ridge">${ridge(1000 * (1 - night))}</g>`
    // PARKED, NOT DELETED (round 2, N1a: the day's dune lines are the five bands' lit crests; dunes() stays in this file):
    //>    + `<g class="nomad-mesas">${mesas(1000 * (1 - day))}</g><g class="nomad-bands">${bands(1000 * (1 - day))}</g><g class="nomad-dunes">${dunes(1000 * (1 - day))}</g></svg>`;
    // PARKED, NOT DELETED (round 2, N1a mend: the bands are soft):
    //>    + `<g class="nomad-mesas">${mesas(1000 * (1 - day))}</g><g class="nomad-bands">${bands(1000 * (1 - day))}</g><g class="nomad-dunes">${crests(1000 * (1 - day))}</g></svg>`;
    + `<g class="nomad-mesas">${mesas(1000 * (1 - day))}</g><g class="nomad-bands" filter="url(#nomad-band-soft)">${bands(1000 * (1 - day))}</g><g class="nomad-dunes">${crests(1000 * (1 - day))}</g></svg>`;
}
