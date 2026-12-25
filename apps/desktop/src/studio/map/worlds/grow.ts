// WHAT IS WORKED OUT FROM A HELD SCENE EACH TIME (MAPS): a town's houses, gardens, fields and trees; a sky's dust of small stars. As a land's rivers and woods come from its heights, these come from what is
// held and its seed, by plus, minus, times, divide, square root and whole-number dice only, so a kept town is the same town on every device. Change nothing here lightly: it redraws every kept town's texture
// (never its walls, streets or great buildings, which are held). Pure; kept for the last few scenes asked, since each look and size asks again.
import { area, between, centroid, dice, dist, edgeDist, fbm, inset, inside, lineDist, lots, resample, voronoi, type Pt, SHEET_H, SHEET_W } from './geo';
import { coastAt, holdScene, sunReach, type Stars, type Town } from './scene';

export interface Field { poly: Pt[]; kind: 'wood' | 'orchard' | 'plough' | 'pasture'; angle: number; tone: number }
export interface Tree { at: Pt; size: number; wood: boolean }
export interface Grown { houses: Pt[][]; gardens: Pt[][]; fields: Field[]; trees: Tree[] }
/** a small star of the field behind a chart: where, how bright (0 to 1), and a draw for its hue */
export interface Dust { x: number; y: number; m: number; a: number }

const lately = <T,>(cache: Map<string, T>, key: string, make: () => T): T => {
  const had = cache.get(key);
  if (had !== undefined) return had;
  const made = make();
  cache.set(key, made);
  if (cache.size > 8) cache.delete(cache.keys().next().value as string);
  return made;
};

const dusts = new Map<string, Dust[]>();
export const dustOf = (s: Stars): Dust[] => lately(dusts, String(s.seed), () => {
  const r = dice(s.seed * 61 + 5);
  return Array.from({ length: 620 }, () => { const x = r() * SHEET_W, y = r() * SHEET_H, t = r(); return { x, y, m: t * t * t, a: r() }; });
});

/** how clear of every sun's own drawing a point is */
export const clearOfSuns = (s: Stars, x: number, y: number): number => Math.min(...s.suns.map((u) => dist([u.x, u.y], [x, y]) - sunReach(u)));

const towns = new Map<string, Grown>();
export const growTown = (t: Town): Grown => lately(towns, holdScene(t), () => grow(t));

function grow(t: Town): Grown {
  const r = dice(t.seed * 977 + 31);
  const { wall, market, ward, clear, roads, river, coast } = t, M = t.mid;
  const coastX = (y: number): number => coastAt(coast!, y);
  const wet = (p: Pt, pad: number): boolean => (!!coast && p[0] > coastX(p[1]) - pad) || (!!river && lineDist(p, river.line) < river.width / 2 + pad);
  const C = centroid(wall), rx = (Math.max(...wall.map((p) => p[0])) - Math.min(...wall.map((p) => p[0]))) / 2;
  const houses: Pt[][] = [], gardens: Pt[][] = [], fields: Field[] = [], trees: Tree[] = [];

  // the blocks and the houses in them
  const keepOff = (p: Pt, house: Pt[]): boolean => {
    if (!inside(p, wall) || edgeDist(p, wall) < 15 || wet(p, 10)) return true;
    if (inside(p, market) || edgeDist(p, market) < 9) return true;
    if (ward && (inside(p, ward) || edgeDist(p, ward) < 10)) return true;
    if (clear.some(([x, y, rad]) => dist([x, y], p) < rad)) return true;
    const reach = Math.sqrt(Math.abs(area(house))) / 2;
    return t.streets.some((s) => lineDist(p, s.line) < s.width / 2 + reach * 0.62);
  };
  const thin = (p: Pt): number => (dist(p, C) - rx * 0.62) / (rx * 0.55);
  // a garden keeps inside the wall, on dry ground, off the market, the ward and the great buildings: its corners are drawn in until it does
  const free = (p: Pt): boolean => inside(p, wall) && edgeDist(p, wall) > 11 && !wet(p, 9) && !inside(p, market) && !(ward && (inside(p, ward) || edgeDist(p, ward) < 8)) && clear.every(([x, y, rad]) => dist([x, y], p) > rad - 12);
  const fitted = (cell: Pt[], s: Pt): Pt[] | null => {
    if (!free(s)) return null;
    const around: Pt[] = [];
    for (let i = 0; i < cell.length; i += 1) { const a = cell[i], b = cell[(i + 1) % cell.length]; around.push(a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], [(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3]); }
    const out = around.map((v): Pt => { let k = 1; while (k > 0.06 && !free([s[0] + (v[0] - s[0]) * k, s[1] + (v[1] - s[1]) * k])) k -= 0.06; return [s[0] + (v[0] - s[0]) * k, s[1] + (v[1] - s[1]) * k]; });
    return Math.abs(area(out)) > 260 ? out : null;
  };
  t.blocks.forEach((s, i) => {
    const cell = inset(voronoi(t.blocks, i, 150), 3.4);
    if (!cell.length) return;
    const far = dist(s, M);
    if (r() < 0.05 + Math.max(0, thin(s)) * 0.3) { const g = fitted(cell, s); if (g) gardens.push(g); return; }
    for (const lot of lots(cell, 150 + far * 0.55, r, [], 1.5)) {
      if (keepOff(centroid(lot), lot)) continue;
      // a house keeps inside the wall and clear of the water at its corners too
      if (lot.some((p) => !inside(p, wall) || edgeDist(p, wall) < 8 || wet(p, 5))) continue;
      if (r() < 0.07 + Math.max(0, thin(s)) * 0.18) { gardens.push(lot); continue; }
      houses.push(lot);
    }
  });
  // houses by the road outside the gates, each square to its road
  for (const road of roads) {
    const at = resample(road.line, 17);
    for (let i = 2; i < Math.min(at.length - 1, 13); i += 1) for (const wing of [-1, 1]) {
      if (r() > 0.55 - i * 0.03) continue;
      const a = at[i], b = at[i + 1], d = dist(a, b) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      const c: Pt = [a[0] - uy * wing * 17, a[1] + ux * wing * 17], w = between(r, 11, 17), h = between(r, 8, 11);
      if (inside(c, wall) || edgeDist(c, wall) < (t.shape === 'hill' ? 66 : 30) || wet(c, 12) || roads.some((o) => lineDist(c, o.line) < 11)) continue;
      const corner = (x: number, y: number): Pt => [c[0] + ux * x - uy * y, c[1] + uy * x + ux * y];
      houses.push([corner(-w / 2, -h / 2), corner(w / 2, -h / 2), corner(w / 2, h / 2), corner(-w / 2, h / 2)]);
    }
  }

  // the country outside: fields, orchards, woods
  const seeds: Pt[] = [];
  for (let gx = -40; gx < SHEET_W + 100; gx += 112) for (let gy = -40; gy < SHEET_H + 100; gy += 112) seeds.push([gx + between(r, -40, 40), gy + between(r, -40, 40)]);
  seeds.forEach((s, i) => {
    const cell = inset(voronoi(seeds, i, 150), 3);
    if (!cell.length) return;
    const woody = fbm(t.seed + 61, s[0] / 260, s[1] / 260);
    const kind = woody > 0.6 ? 'wood' : r() < 0.13 ? 'orchard' : r() < 0.62 ? 'plough' : 'pasture';
    fields.push({ poly: cell, kind, angle: r() * Math.PI, tone: r() });
  });
  const open = (p: Pt, pad: number): boolean => p[0] > 4 && p[0] < SHEET_W - 4 && p[1] > 4 && p[1] < SHEET_H - 4 && !inside(p, wall) && edgeDist(p, wall) > pad && !wet(p, 9) && roads.every((w) => lineDist(p, w.line) > 12);
  for (const f of fields) {
    if (f.kind !== 'wood' && f.kind !== 'orchard') continue;
    const xs = f.poly.map((p) => p[0]), ys = f.poly.map((p) => p[1]), wood = f.kind === 'wood', step = wood ? 13.5 : 17;
    for (let y = Math.min(...ys), row = 0; y < Math.max(...ys); y += step, row += 1) for (let x = Math.min(...xs) + (wood && row % 2 ? step / 2 : 0); x < Math.max(...xs); x += step) {
      const p: Pt = wood ? [x + between(r, -4, 4), y + between(r, -4, 4)] : [x, y];
      if (inside(p, f.poly) && edgeDist(p, f.poly) > 5 && open(p, 34)) trees.push({ at: p, size: wood ? between(r, 5.4, 7.6) : 4.8, wood });
    }
  }
  return { houses: houses.filter((h) => !t.bridges.some((b) => dist(centroid(h), b.at) < b.len / 2)), gardens, fields, trees };
}
