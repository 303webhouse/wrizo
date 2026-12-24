// ARBOR'S MAP: THE OLD MAP WHOSE LAND STANDS UP (VISUAL-B; the recipe, FINAL, Dec 23, 4:55 pm: fable-orders/arbor-map-recipe-dec23.md, approved by Nick; its numbers are the Wrizors' own drawing
// script's, take B for 3D and take A for 2D). Fable, 7:47 pm: each look is one pure function, (ground, choices) to a picture's bytes, drawn in MAPS's worker. Pure: numbers in, bytes out; no canvas,
// no screen, no clock, no dice but land.ts's, and only plus, minus, times, divide and square root, so the same land is the same picture on every device.
//   3D  a relief globe's map: thin colour by height, the shade laid on from the upper left, lit slopes, strokes down them, a deep sea with four quiet rings, a varnish
//   2D  a printed map: line and thin colour, the sea in level strokes, folded in four
//   her Page  the 2D drawing with every colour off: ink on the page's own white
// The land's ground (shore, lakes, heights, rivers, the light) is every look's: studio/map/ground.ts. What is live over this picture is not drawn in it: her names, pins and ink, the border, the compass
// rose (its lines are drawn here, from arborRose) and the title with its frame.
import { chance } from '../../land/land';
import { clip, fade, rise, soften, spread, type Field } from '../field';
import { lightOf, shadeOf, slopes, type Ground } from '../ground';
import { ARBOR_2D, ARBOR_3D, ARBOR_PAGE_INK, type MapColours } from '../arbor/colours';

export interface ArborLook { raised: boolean; page?: boolean; colours?: MapColours }

type Rgb = readonly [number, number, number];
const rgb = (hex: string): Rgb => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const PAGE: MapColours = { ...ARBOR_2D, paper: '#FFFFFF', browned: '#FFFFFF', bandsOpacity: 0, shoreBand: null, sea: '#FFFFFF', seaNear: 0, seaFar: 0, river: '#FFFFFF', ink: ARBOR_PAGE_INK, roseGreen: ARBOR_PAGE_INK, roseRed: ARBOR_PAGE_INK };
/** the margin of bare paper, in u */
export const ARBOR_MARGIN = 36;

/** where the compass rose stands: the widest sea she has room on, or the upper right corner when there is none. The rose itself is live; its lines are in the picture, so both ask here */
export function arborRose(g: Ground): { x: number; y: number } {
  const { w, h } = g.win, u = g.u, inset = (ARBOR_MARGIN + 70) * u;
  let best = 0, x = w - 158 * u, y = 190 * u;
  for (let j = Math.ceil(inset); j < h - inset; j += 6) for (let i = Math.ceil(inset); i < w - inset; i += 6) {
    const s = g.sea[j * w + i];
    // the widest water, and of two alike the one nearer the upper right, where old mapmakers put it
    const score = Math.min(s, 180 * u) - (w - i + j) * 0.04;
    if (s > 72 * u && score > best) { best = score; x = i; y = j; }
  }
  return { x, y };
}

/** uneven ground for the paper: about 0, about 1 wide, its humps `cell` points apart */
function uneven(w: number, h: number, cell: number, seed: number): Float32Array {
  const c = Math.max(1, cell), cols = Math.floor(w / c) + 3, rows = Math.floor(h / c) + 3, grid = new Float32Array(cols * rows), out = new Float32Array(w * h);
  for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) grid[j * cols + i] = (chance(seed, i, j) + chance(seed + 1, i, j) - 1) * 2.45;
  for (let y = 0; y < h; y += 1) {
    const fy = y / c, j = Math.floor(fy), v = fy - j, sv = v * v * (3 - 2 * v);
    for (let x = 0; x < w; x += 1) {
      const fx = x / c, i = Math.floor(fx), t = fx - i, st = t * t * (3 - 2 * t), a = j * cols + i;
      const top = grid[a] + (grid[a + 1] - grid[a]) * st, foot = grid[a + cols] + (grid[a + cols + 1] - grid[a + cols]) * st;
      out[y * w + x] = top + (foot - top) * sv;
    }
  }
  return out;
}
/** the same along a line: -0.5 to 0.5, a new value each whole step */
const along = (seed: number, row: number, s: number): number => { const j = Math.floor(s), f = s - j; return chance(seed, row, j) + (chance(seed, row, j + 1) - chance(seed, row, j)) * f - 0.5; };

/** a soft-edged line from a to b into a coverage field (the most of what is there), `r0` wide to each side at a and `r1` at b */
function line(cover: Field, w: number, h: number, ax: number, ay: number, bx: number, by: number, r0: number, r1: number, most = 1): void {
  const reach = Math.max(r0, r1) + 1, dx = bx - ax, dy = by - ay, d2 = dx * dx + dy * dy || 1;
  const x1 = Math.max(0, Math.floor(Math.min(ax, bx) - reach)), x2 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + reach)), y1 = Math.max(0, Math.floor(Math.min(ay, by) - reach)), y2 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + reach));
  for (let y = y1; y <= y2; y += 1) for (let x = x1; x <= x2; x += 1) {
    const px = x + 0.5 - ax, py = y + 0.5 - ay, t = clip((px * dx + py * dy) / d2, 0, 1), ex = px - t * dx, ey = py - t * dy, a = r0 + (r1 - r0) * t + 0.5 - Math.sqrt(ex * ex + ey * ey);
    // a line thinner than a point covers only its own width of it
    if (a > 0) { const k = y * w + x, v = Math.min(a, 1, (r0 + (r1 - r0) * t) * 2) * most; if (v > cover[k]) cover[k] = v; }
  }
}

/** THE STROKES (recipe, layer 8): along each height line, points `gap` apart; from each, a stroke down the slope until the next line down, wide where `dark` says and none where it says nearly nothing */
function hachures(w: number, h: number, z: Field, dark: Field, dry: Field, lake: Field, o: { rise: number; gap: number; drop: number; longest: number; thin: number; thick: number }): Field {
  const cover = new Float32Array(w * h), cell = Math.max(1, Math.round(o.gap * 0.45)), gap2 = o.gap * o.gap * 0.72, taken = new Map<number, number[]>(), GW = Math.ceil(w / o.gap) + 2;
  const at = (x: number, y: number): number => {
    const fx = clip(x, 0, w - 1.001), fy = clip(y, 0, h - 1.001), i = fx | 0, j = fy | 0, t = fx - i, v = fy - j, a = j * w + i;
    const top = z[a] + (z[a + 1] - z[a]) * t, foot = z[a + w] + (z[a + w + 1] - z[a + w]) * t;
    return top + (foot - top) * v;
  };
  const free = (level: number, x: number, y: number): boolean => {
    const i = Math.floor(x / o.gap) + 1, j = Math.floor(y / o.gap) + 1;
    for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) {
      const held = taken.get((b * GW + a) * 512 + (level & 511));
      if (held) for (let n = 0; n < held.length; n += 2) if ((held[n] - x) * (held[n] - x) + (held[n + 1] - y) * (held[n + 1] - y) < gap2) return false;
    }
    const key = (j * GW + i) * 512 + (level & 511), list = taken.get(key);
    if (list) list.push(x, y); else taken.set(key, [x, y]);
    return true;
  };
  const draw = (x: number, y: number, level: number) => {
    const k = (y | 0) * w + (x | 0), d = dark[k];
    if (d < 0.13 || dry[k] < 0.6 || lake[k] > 0.1) return;
    const half = (o.thin + (o.thick - o.thin) * d) / 2, from = level * o.rise + 1.4 * o.rise;
    let px = x, py = y;
    for (let s = 0; s < o.longest; s += 1) {
      const gx = at(px + 1, py) - at(px - 1, py), gy = at(px, py + 1) - at(px, py - 1), steep = Math.sqrt(gx * gx + gy * gy);
      if (steep < 0.04) break;
      const nx = px - gx / steep, ny = py - gy / steep;
      if (nx < 0 || ny < 0 || nx >= w - 1 || ny >= h - 1) break;
      const t = s / o.longest;
      line(cover, w, h, px, py, nx, ny, half * (1 - 0.4 * t), half * (1 - 0.4 * (t + 1 / o.longest)));
      px = nx; py = ny;
      if (from - at(px, py) >= o.drop) break;
    }
  };
  for (let y = 0; y + cell < h; y += cell) for (let x = 0; x + cell < w; x += cell) {
    const a = z[y * w + x], b = z[y * w + x + cell], c = z[(y + cell) * w + x + cell], d = z[(y + cell) * w + x];
    const low = Math.min(a, b, c, d), high = Math.max(a, b, c, d);
    for (let level = Math.max(0, Math.ceil((low - 1.4 * o.rise) / o.rise)); level * o.rise + 1.4 * o.rise <= high; level += 1) {
      const v = level * o.rise + 1.4 * o.rise;
      let sx = 0, sy = 0, n = 0;
      if ((a < v) !== (b < v)) { sx += x + (cell * (v - a)) / (b - a); sy += y; n += 1; }
      if ((b < v) !== (c < v)) { sx += x + cell; sy += y + (cell * (v - b)) / (c - b); n += 1; }
      if ((d < v) !== (c < v)) { sx += x + (cell * (v - d)) / (c - d); sy += y + cell; n += 1; }
      if ((a < v) !== (d < v)) { sx += x; sy += y + (cell * (v - a)) / (d - a); n += 1; }
      if (n > 1 && free(level, sx / n, sy / n)) draw(sx / n, sy / n, level);
    }
  }
  return cover;
}

// sixteen whole lines through the rose are its thirty-two points: the cosine and sine of every 11.25 degrees
const C16 = [1, 0.9807852804, 0.9238795325, 0.8314696123, 0.7071067812, 0.555570233, 0.3826834324, 0.195090322, 0, -0.195090322, -0.3826834324, -0.555570233, -0.7071067812, -0.8314696123, -0.9238795325, -0.9807852804];
const S16 = [0, 0.195090322, 0.3826834324, 0.555570233, 0.7071067812, 0.8314696123, 0.9238795325, 0.9807852804, 1, 0.9807852804, 0.9238795325, 0.8314696123, 0.7071067812, 0.555570233, 0.3826834324, 0.195090322];

export function arborPicture(g: Ground, look: ArborLook): Uint8ClampedArray {
  const { w, h, k: scale } = g.win, n = w * h, u = g.u, page = !!look.page, raised = look.raised && !page;
  const c = look.colours ?? (page ? PAGE : raised ? ARBOR_3D : ARBOR_2D);
  const paper = rgb(c.paper), browned = rgb(c.browned), bands = c.bands.map(rgb), INK = rgb(c.ink), sea = rgb(c.sea), deep = rgb(c.seaDeep), surf = rgb(c.surf), S = c.shade ? rgb(c.shade) : null;
  const margin = Math.round(ARBOR_MARGIN * u);
  const im = new Float32Array(n * 3), base = new Float32Array(n * 3).fill(1);
  /** lay a colour over point k by `a`; `tex` carries the paper's own unevenness into it */
  const lay = (k: number, col: Rgb, a: number, tex = 0): void => {
    if (a <= 0) return;
    const o = k * 3;
    for (let i = 0; i < 3; i += 1) { const t = tex ? 1 + (base[o + i] - 1) * tex : 1; im[o + i] += (col[i] * t - im[o + i]) * a; }
  };
  /** ink: a little of what is under shows through it */
  const inkOn = (k: number, col: Rgb, a: number): void => {
    if (a <= 0) return;
    const o = k * 3;
    for (let i = 0; i < 3; i += 1) im[o + i] += col[i] * (0.9 + 0.1 * im[o + i]) * a - im[o + i] * a;
  };

  // ---- the paper: its mottle, the wires it was made on, its browned edges, a little foxing
  if (page) im.fill(1);
  else {
    const n210 = uneven(w, h, 210 * u, 11), n60 = uneven(w, h, 60 * u, 13), n14 = uneven(w, h, 14 * u, 15), n70 = uneven(w, h, 70 * u, 17), n9 = uneven(w, h, 9 * u, 19);
    const wire = 4.2 * u, chain = 96 * u;
    for (let y = 0, k = 0; y < h; y += 1) {
      const row = (y / wire) % 1, laid = row < 0.2 || row > 0.8 ? 0.012 : 0;
      for (let x = 0; x < w; x += 1, k += 1) {
        const cx = (x % chain) - chain / 2;
        const m = (1 + 0.028 * n210[k] + 0.02 * n60[k] + 0.01 * n14[k] + 0.024 * (chance(5, x, y) - 0.5)) * (1 - laid - 0.014 * fade((cx * cx) / 2));
        const e = fade(Math.max(0, Math.min(x, w - 1 - x, y, h - 1 - y) + 13 * u * n70[k]) / (40 * u)) * 0.62;
        const fox = clip(n9[k] - 2.1, 0, 1) * 0.16;
        for (let i = 0; i < 3; i += 1) im[3 * k + i] = paper[i] * m * (1 - e + e * (browned[i] / paper[i])) * (1 - fox * (i === 0 ? 0.45 : i === 1 ? 0.7 : 1));
      }
    }
    for (let k = 0; k < n; k += 1) for (let i = 0; i < 3; i += 1) base[3 * k + i] = im[3 * k + i] / paper[i];
  }
  const bare = im.slice();

  // ---- thin colour on the land by height; the sea strongest at the shore, and over water the paper's own yellow let down; lakes like the sea
  if (!page) {
    const wob = uneven(w, h, 26 * u, 23), band = c.shoreBand ? rgb(c.shoreBand) : null;
    for (let k = 0; k < n; k += 1) {
      const land = g.dry[k], D = g.sea[k], q = g.height[k] + wob[k] * 1.6;
      if (land > 0) {
        const a = c.bandsOpacity * land, mid = rise(6, 20, q), high = rise(22, 46, q), top = rise(54, 82, q), o = 3 * k;
        for (let i = 0; i < 3; i += 1) {
          let col = bands[0][i];
          col += (bands[1][i] - col) * mid; col += (bands[2][i] - col) * high; col += (bands[3][i] - col) * top;
          im[o + i] += (col * base[o + i] - im[o + i]) * a;
        }
        if (band) lay(k, band, 0.46 * fade(Math.max(0, -D) / (11 * u)) * land, 1);   // the old way to colour a map: a band of wash along the shore
      }
      const water = 1 - land;
      if (water > 0) {
        const near = fade(Math.max(0, D) / (24 * u)), amount = (c.seaFar + (c.seaNear - c.seaFar) * near) * water;
        let col: Rgb = sea;
        if (raised) {
          const far = rise(6, 170, D / u), by = fade(Math.max(0, D) / (8 * u));
          col = [0, 1, 2].map((i) => (sea[i] * (1 - 0.42 * far) + deep[i] * 0.46 * far) * (1 - 0.34 * by) + surf[i] * 0.34 * by) as unknown as Rgb;
        }
        lay(k, col, amount, 0.35);
      }
      if (g.lake[k] > 0) lay(k, sea, g.lake[k] * (raised ? 0.96 : 0.8), 0.35);
    }
    // where she has woods or marshes, their ground first
    if (g.woods || g.marsh) {
      const forest = rgb(c.woods), damp = rgb(c.marsh);
      for (let k = 0; k < n; k += 1) {
        if (g.woods && g.woods[k] > 0) lay(k, forest, (raised ? 0.8 : 0.5) * g.woods[k], 1);
        if (g.marsh && g.marsh[k] > 0) lay(k, damp, 0.34 * g.marsh[k], 1);
      }
    }
  }

  // ---- the light: from the upper left. In 3D the shade is laid on, lit slopes are lifted, and the land throws its shadow on the water
  const light = lightOf(g, raised ? { lift: 1.5, bevel: 5.2 } : { lift: 1.15 });
  if (raised && S) {
    const dark = shadeOf(light, 0.86, 0.34, 0.5, 0.3);
    for (let k = 0; k < n; k += 1) {
      const land = g.dry[k], D = g.sea[k], o = 3 * k, sh = dark[k] * land;
      if (sh > 0) for (let i = 0; i < 3; i += 1) im[o + i] *= 1 - sh * (1 - S[i]);
      const lift = 0.3 * clip(light.tone[k] / 0.3, 0, 1) * light.far[k] * land * (1 - g.lake[k]);
      if (lift > 0) for (let i = 0; i < 3; i += 1) im[o + i] += (1 - im[o + i]) * lift * (i === 0 ? 1 : i === 1 ? 0.93 : 0.8);
      const drop = land < 1 ? Math.max(clip(light.cast[k] * (1 - land), 0, 1) * 0.4, 0.44 * fade(Math.max(0, D) / (4.6 * u)) * (1 - land)) : 0;
      const under = g.lake[k] > 0 ? g.lake[k] * fade(Math.abs(g.mere[k]) / (3.4 * u)) * 0.5 : 0;
      if (drop > 0 || under > 0) for (let i = 0; i < 3; i += 1) im[o + i] *= (1 - drop * (1 - S[i])) * (1 - under * (1 - S[i]));
    }
  }

  // ---- the strokes: down each slope, from one height to the next; heavy in shade, nearly nothing in the light
  const zz = new Float32Array(n);
  for (let k = 0; k < n; k += 1) zz[k] = g.height[k] * scale;
  const { gx: sx, gy: sy } = slopes(zz, w, h), hz = soften(zz, w, h, 1.6 * u), dk = new Float32Array(n);
  for (let k = 0; k < n; k += 1) {
    const steep = Math.sqrt(sx[k] * sx[k] + sy[k] * sy[k]), tone = light.tone[k];
    dk[k] = clip(page ? rise(0.1, 0.6, steep) * (0.2 + clip(0.52 - tone * 1.2, 0, 1)) : raised ? rise(0.14, 0.66, steep) * (0.12 + 1.02 * clip(0.6 - tone * 1.1, 0, 1)) * (1 - 0.22 * clip(light.second[k], 0, 1)) : rise(0.08, 0.72, steep), 0, 1);
  }
  const between = (page ? 3.3 : raised ? 3.1 : 4.6) * 1.012 * u;
  const strokes = hachures(w, h, hz, dk, g.dry, g.lake, { rise: between, gap: Math.max(1.5, (page ? 2.9 : raised ? 2.75 : 3.6) * u), drop: between * (page ? 1 : raised ? 1.06 : 0.7), longest: (page ? 14 : raised ? 15 : 9) * u, thin: 0.28 * u, thick: 1.3 * u });

  // ---- the shore (heavier on the side away from the light), the lakes' shores, the rivers between two banks
  const edge = new Float32Array(n), bank = new Float32Array(n), wet = new Float32Array(n);
  const coast = (raised ? 1.35 : 1.55) * u, ragged = uneven(w, h, 30 * u, 29), { gx: ex, gy: ey } = slopes(soften(g.sea, w, h, 1.3), w, h);
  for (let k = 0; k < n; k += 1) {
    const D = g.sea[k], m = Math.abs(g.mere[k]);
    if (D < coast * 2 + 1 && D > -coast * 2 - 1) {
      const away = clip(((ex[k] + ey[k]) / (Math.sqrt(ex[k] * ex[k] + ey[k] * ey[k]) || 1)) * 0.707, 0, 1);
      edge[k] = clip((coast * (0.66 + 0.7 * away + 0.1 * ragged[k])) / 2 - Math.abs(D) + 0.5, 0, 1);
    }
    if (m < u + 1) edge[k] = Math.max(edge[k], clip(0.6 * u - m + 0.5, 0, 1));
  }
  g.rivers.forEach((r, river) => {
    const at = r.at, last = at.length / 2 - 1, w0 = 0.8 * r.from, w1 = 2 * r.to;
    let run = 0, breath = 1;
    for (let i = 0; i < last; i += 1) {
      const ax = at[2 * i], ay = at[2 * i + 1], bx = at[2 * i + 2], by = at[2 * i + 3], t0 = i / last, t1 = (i + 1) / last;
      run += Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
      // a drawn line's weight breathes a little, as a graver's does
      const next = 1 + 0.32 * along(41, river, run / (40 * u));
      const wide = (t: number, more: number) => (Math.max(0, w0 + (w1 - w0) * t + more) * u) / 2;
      line(bank, w, h, ax, ay, bx, by, wide(t0, 1) * breath, wide(t1, 1.5) * next);
      line(wet, w, h, ax, ay, bx, by, wide(t0, -0.5) * breath, wide(t1, 0) * next);
      breath = next;
    }
  });
  for (let k = 0; k < n; k += 1) {
    const shore = clip(1.6 * u - g.sea[k], 0, 1);
    wet[k] *= shore;
    edge[k] = Math.max(edge[k], bank[k] * shore) * (1 - wet[k] * 0.97);
  }
  // ---- the sea: short level strokes that hug the shore (2D), or a globe's few quiet rings round it (3D); a lake's own level strokes
  const pit = 3.35 * u, rings = [[4.5, 0.52, 0.58], [10, 0.46, 0.4], [17, 0.4, 0.26], [26, 0.34, 0.15]] as const, n1 = uneven(w, h, 30 * u, 31);
  for (let y = 0, k = 0; y < h; y += 1) {
    const phase = (y / pit) * 0.382, wave = 3 * (Math.abs((phase % 1) - 0.5) * 4 - 1);
    for (let x = 0; x < w; x += 1, k += 1) {
      const D = g.sea[k], water = 1 - g.dry[k], lake = g.lake[k];
      if (water <= 0 && lake <= 0) continue;
      const row = (y + 2.2 * n1[k] * u) / pit, ph = Math.abs(row - Math.floor(row) - 0.5) * pit;
      if (water > 0) {
        if (raised) {
          for (const [q, wide, o] of rings) { const a = clip(wide * u * 0.5 - Math.abs(D - q * u) + 0.5, 0, 1) * o * water; if (a > edge[k]) edge[k] = a; }
        } else {
          const near = clip(1 - Math.max(0, D) / Math.max(3, (14 + 5.5 * n1[k] + wave) * u), 0, 1);
          if (near > 0) { const a = clip(Math.sqrt(near * Math.sqrt(near)) * 0.58 * u - (pit / 2 - ph) + 0.5, 0, 1) * water * 0.9 * (page ? rise(0, 0.1, near) : 1); if (a > edge[k]) edge[k] = a; }
        }
      }
      if (lake > 0) {
        const near = clip(1 - Math.max(0, -g.mere[k]) / (8 * u), 0, 1);
        if (near > 0) { const a = clip(near * 0.56 * u - (pit / 2 - ph) + 0.5, 0, 1) * lake * 0.8; if (a > edge[k]) edge[k] = a; }
      }
    }
  }
  // ---- the river's water, then the ink: the strokes, then the shores and the sea's lines, then the compass's thirty-two over the sea
  const stream = rgb(c.river);
  for (let k = 0; k < n; k += 1) {
    if (wet[k] > 0 && !page) lay(k, stream, wet[k] * 0.94, 1);
    if (strokes[k] > 0) inkOn(k, INK, strokes[k] * c.strokeOpacity * g.dry[k] * (1 - wet[k]) * (raised ? 0.78 : 0.86));
    if (edge[k] > 0) inkOn(k, INK, edge[k] * (raised ? 0.82 : 0.88));
  }
  const rose = arborRose(g), green = rgb(c.roseGreen), red = rgb(c.roseRed), half = 0.29 * u, strength = page ? 0.2 : raised ? 0.34 : 0.42;
  for (let y = 0, k = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, k += 1) {
    const over = clip(g.sea[k] / (4 * u), 0, 1);
    if (over <= 0 || wet[k] > 0) continue;
    const px = x + 0.5 - rose.x, py = y + 0.5 - rose.y;
    for (let i = 0; i < 16; i += 1) {
      const a = half + 0.5 - Math.abs(px * S16[i] - py * C16[i]);
      // every fourth point from north is in ink, the ones half way between in green, the rest in red
      if (a > 0) { inkOn(k, i % 4 === 0 ? INK : i % 4 === 2 ? green : red, (a > 1 ? 1 : a) * over * strength); break; }
    }
  }
  // ---- the woods' crowns, each with a height of its own in the same light, and the marsh's tufts
  if (g.woods) {
    const on = new Uint8Array(n), forest = rgb(c.woods), lit: Rgb = [0.86, 0.86, 0.62];
    for (let k = 0; k < n; k += 1) on[k] = g.woods[k] > 0.3 ? 1 : 0;
    const at = spread(on, w, h, 3.45 * u, 5);
    for (let p = 0; p < at.length; p += 2) {
      const x = at[p], y = at[p + 1], R = (1.9 + 1.5 * chance(43, p, 0)) * u;
      for (let j = Math.max(0, Math.floor(y - R - 1)); j <= Math.min(h - 1, Math.ceil(y + R + 1)); j += 1) for (let i = Math.max(0, Math.floor(x - R - 1)); i <= Math.min(w - 1, Math.ceil(x + R + 1)); i += 1) {
        const dx = (i + 0.5 - x) / R, dy = (j + 0.5 - y) / R, d = Math.sqrt(dx * dx + dy * dy), a = clip((1 - d) * R + 0.5, 0, 1), k = j * w + i;
        if (a <= 0) continue;
        const away = (dx + dy) * 0.707;
        if (page) { if (d > 0.62 && away > 0) inkOn(k, INK, a * 0.6); continue; }
        lay(k, forest, a * 0.9, 1);
        if (raised) lay(k, away < 0 ? lit : INK, a * Math.min(0.75, Math.abs(away)) * (away < 0 ? 0.5 : 0.75));
        else if (away > 0.3 && d > 0.6) inkOn(k, INK, a * 0.6);
      }
    }
  }
  if (g.marsh) {
    const on = new Uint8Array(n), mark = new Float32Array(n);
    for (let k = 0; k < n; k += 1) on[k] = g.marsh[k] > 0.45 && g.dry[k] > 0.9 ? 1 : 0;
    const at = spread(on, w, h, 6.2 * u, 8);
    for (let p = 0; p < at.length; p += 2) {
      const x = at[p], y = Math.round(at[p + 1] / (3.1 * u)) * 3.1 * u, L = (2.6 + 3.4 * chance(47, p, 0)) * u;
      line(mark, w, h, x - L, y, x + L, y, 0.25 * u, 0.25 * u, 0.9);
      if (chance(47, p, 1) < 0.34) for (const d of [-1.6, 0, 1.6]) line(mark, w, h, x + d * 0.4 * u, y, x + d * u, y - (4.4 - Math.abs(d)) * u, 0.17 * u, 0.08 * u, 0.95);
    }
    for (let k = 0; k < n; k += 1) if (mark[k] > 0) inkOn(k, INK, mark[k] * 0.85 * (1 - wet[k]));
  }
  // ---- a relief globe is varnished: the amber of old lacquer, a gleam where a slope faces the lamp, the far corners dimmer
  if (raised) {
    const zl = new Float32Array(n);
    for (let k = 0; k < n; k += 1) zl[k] = g.height[k] * scale * 1.5 + 5.2 * u * rise(2.6 * u, -2.2 * u, g.sea[k]) * g.dry[k];
    const { gx, gy } = slopes(soften(zl, w, h, 0.9), w, h), hilly = soften(g.height, w, h, 6 * u);
    for (let y = 0, k = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, k += 1) {
      const lx = (x - w * 0.3) / (w * 0.55), ly = (y - h * 0.2) / (h * 0.6), lamp = fade(lx * lx + ly * ly), land = g.dry[k], dry = land * (1 - g.lake[k]), o = 3 * k;
      const face = clip((gx[k] * 0.3611 + gy[k] * 0.3611 + 0.8598) / Math.sqrt(gx[k] * gx[k] + gy[k] * gy[k] + 1), 0, 1);
      const f2 = face * face, f4 = f2 * f2, f8 = f4 * f4, gleam = f8 * f8 * f8 * f2;
      const a = 0.13 * gleam * (land * 0.9 + 0.1) * rise(4, 22, hilly[k]) + 0.09 * lamp * (1 - land) + 0.05 * lamp, away = 1 - lamp, dim = 1.05 - 0.18 * away * Math.sqrt(away);
      for (let i = 0; i < 3; i += 1) {
        im[o + i] *= 1 - (i === 0 ? 0 : i === 1 ? 0.04 : 0.12) * (0.35 + 0.65 * dry);
        im[o + i] += (1 - im[o + i]) * a * ((i === 0 ? 1 : i === 1 ? 0.92 : 0.74) * dry + (i === 0 ? 1 : i === 1 ? 0.98 : 0.96) * (1 - dry));
        im[o + i] *= dim;
      }
    }
  }
  // ---- the margin is bare paper (the border is live over it), and the sheet folds in four
  for (let y = 0, k = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, k += 1) if (x < margin || y < margin || x >= w - margin || y >= h - margin) for (let i = 0; i < 3; i += 1) im[3 * k + i] = bare[3 * k + i];
  if (!page) {
    const crease = (p: number, centre: number, pos: number, axis: number): void => {
      const jag = 1.4 * u * along(77, axis, pos / (23 * u));
      for (let q = Math.max(0, Math.floor(centre - 40 * u)); q <= centre + 40 * u && q < p; q += 1) {
        const wv = q + 0.5 - centre, a = (wv + jag) / u, b = (wv + jag + 1.9 * u) / (1.1 * u);
        const dark = 0.17 * fade(a * a) + (wv > 0 ? 0.05 * fade(wv / (17 * u)) : 0), bright = (raised ? 0.1 : 0.15) * fade(b * b) + (wv < 0 ? 0.032 * fade(-wv / (13 * u)) : 0);
        const o = 3 * (axis ? q * w + pos : pos * w + q);
        for (let i = 0; i < 3; i += 1) im[o + i] = im[o + i] * (1 - dark) + (1 - im[o + i]) * bright;
      }
    };
    for (let y = 0; y < h; y += 1) crease(w, w / 2, y, 0);
    for (let x = 0; x < w; x += 1) crease(h, h / 2, x, 1);
  }
  // ---- the bytes; a sheet's edge is torn from a mould, not cut
  const torn = (i: number, side: number): number => u * (1 + 3.4 * Math.abs(along(21, side, i / (7 * u))));
  const out = new Uint8ClampedArray(n * 4), inner = 5 * u;
  for (let y = 0, k = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, k += 1) {
    out[4 * k] = im[3 * k] * 255 + 0.5; out[4 * k + 1] = im[3 * k + 1] * 255 + 0.5; out[4 * k + 2] = im[3 * k + 2] * 255 + 0.5;
    out[4 * k + 3] = page || (x > inner && y > inner && x < w - inner && y < h - inner) ? 255 : 255 * clip(Math.min(y - torn(x, 0), h - 1 - y - torn(x, 2), x - torn(y, 3), w - 1 - x - torn(y, 1)) + 0.5, 0, 1);
  }
  return out;
}
