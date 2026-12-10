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

/** The land behind everything. `day` and `night` are the two horizons' heights, as fractions of the screen from its foot (nomad/horizon.ts). */
export function landSvg(day: number, night: number): string {
  const sky = galaxy(1000 * (1 - night));
  return '<svg class="nomad-land" width="0" height="0" viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">'
    + `<defs>${sky.glow}</defs><g class="nomad-galaxy">${sky.dust}</g><g class="nomad-dunes">${dunes(1000 * (1 - day))}</g></svg>`;
}
