// ARBOR'S MAP, ITS LIGHT (VISUAL-B; the recipe, layer 3). Pure: heights in, darkness out; no canvas, no screen, nothing of the app's, so it can be drawn away from the page's own thread.
// Light from the upper left, 40 degrees up, as three suns close together (315 x .56, 285 x .24, 345 x .20), so no slope falls to one flat black; a cast shadow to 8 units; hollows darker at two widths
// (5 and 15 units); a weak second light from the lower left; all of it weaker on low ground (.66 there, whole from 46 units up). The 2D map takes none of it.
export interface Relief { w: number; h: number; z: Float32Array; /** map units between two samples */ cell: number }

export const SUNS: readonly (readonly [azimuth: number, weight: number])[] = [[315, 0.56], [285, 0.24], [345, 0.2]];
export const SECOND_SUN = 225, ELEVATION = 40, CAST_REACH = 8, LOW_WEIGHT = 0.66, LOW_FULL = 46;
export interface Amounts { shade: number; cast: number; hollows: number; second: number }
export const AMOUNT_3D: Amounts = { shade: 0.86, cast: 0.34, hollows: 0.5, second: 0.3 };

const RAD = Math.PI / 180;
// a sun as a unit vector: x to the right, y DOWN the sheet, z up; the azimuth is a compass bearing (0 the sheet's head)
const toward = (azimuth: number): [number, number, number] => [Math.sin(azimuth * RAD) * Math.cos(ELEVATION * RAD), -Math.cos(azimuth * RAD) * Math.cos(ELEVATION * RAD), Math.sin(ELEVATION * RAD)];

/** the mean of each sample's square neighbourhood, `r` samples each way (two running sums, so its cost does not grow with r) */
function meanOf(z: Float32Array, w: number, h: number, r: number): Float32Array {
  const across = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    let sum = 0, n = 0;
    for (let x = 0; x < Math.min(w, r); x += 1) { sum += z[y * w + x]; n += 1; }
    for (let x = 0; x < w; x += 1) {
      if (x + r < w) { sum += z[y * w + x + r]; n += 1; }
      if (x - r - 1 >= 0) { sum -= z[y * w + x - r - 1]; n -= 1; }
      across[y * w + x] = sum / n;
    }
  }
  for (let x = 0; x < w; x += 1) {
    let sum = 0, n = 0;
    for (let y = 0; y < Math.min(h, r); y += 1) { sum += across[y * w + x]; n += 1; }
    for (let y = 0; y < h; y += 1) {
      if (y + r < h) { sum += across[(y + r) * w + x]; n += 1; }
      if (y - r - 1 >= 0) { sum -= across[(y - r - 1) * w + x]; n -= 1; }
      out[y * w + x] = sum / n;
    }
  }
  return out;
}

/** How dark each sample is, 0 (paper as it is) to 1 (the shade colour whole), for the shade laid on, multiplied (layer 7). Heights and the cell are in map units. */
export function darkness(relief: Relief, amount: Amounts = AMOUNT_3D): Float32Array {
  const { w, h, z, cell } = relief;
  const out = new Float32Array(w * h), flat = Math.sin(ELEVATION * RAD), rise = Math.tan(ELEVATION * RAD);
  const suns = SUNS.map(([a, weight]) => [toward(a), weight] as const), back = toward(SECOND_SUN), main = toward(SUNS[0][0]);
  const run = Math.hypot(main[0], main[1]), stepX = main[0] / run, stepY = main[1] / run, steps = Math.max(1, Math.round(CAST_REACH / cell));
  const near = meanOf(z, w, h, Math.max(1, Math.round(5 / cell))), wide = meanOf(z, w, h, Math.max(1, Math.round(15 / cell)));
  const at = (x: number, y: number): number => z[Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))];
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const i = y * w + x, here = z[i];
    const gx = (at(x + 1, y) - at(x - 1, y)) / (2 * cell), gy = (at(x, y + 1) - at(x, y - 1)) / (2 * cell), len = Math.hypot(gx, gy, 1);
    const lambert = (s: [number, number, number]) => Math.max(0, (-gx * s[0] - gy * s[1] + s[2]) / len);
    let shade = 0;
    for (const [s, weight] of suns) shade += weight * Math.max(0, (flat - lambert(s)) / flat);
    let cast = 0;
    for (let k = 1; k <= steps; k += 1) if (at(x + stepX * k, y + stepY * k) > here + k * cell * rise) { cast = 1; break; }
    const hollow = Math.min(1, Math.max(0, near[i] - here) / 4 + Math.max(0, wide[i] - here) / 12);
    let d = amount.shade * shade + amount.cast * cast + amount.hollows * hollow - amount.second * Math.max(0, lambert(back) - flat);
    d *= here >= LOW_FULL ? 1 : LOW_WEIGHT + (1 - LOW_WEIGHT) * Math.max(0, here) / LOW_FULL;
    out[i] = Math.min(1, Math.max(0, d));
  }
  return out;
}
