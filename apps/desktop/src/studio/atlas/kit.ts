// WHAT STANDS ON THE LAND, BUILT (Fable, Dec 30, 2026; Nick, 6:49 am: "we need a 3D model for cities and other map features, too. As it is, they look like floating icons instead of a real part of an aerial view of actual
// terrain"). Everything is made of one kind of part: a block whose top may be narrower than its foot, square or round, straight, domed or curved. A house is two of them, a cathedral thirty. The graphics chip draws a part
// ten thousand times as easily as once, lights it with the same sun as the land, and lays its shadow on the ground (models.ts). Pure numbers here: no screen, and the same place is the same town every time (its dice are its own).
import { dice } from './roll';

/** how large one unit of a kit is on the map: a small house is one unit across */
export const UNIT = 0.0036;
/** the numbers of one part, in the order the picture reads them */
export const STRIDE = 20;
export interface Parts { flat: number[]; bent: number[]; round: number[]; /** what lies on the ground: streets, fields, pools */ floor: number[]; /** what can be seen through: smoke, a portal's light */ air: number[] }
/** the same, as the graphics chip takes them */
export type Packed = Record<keyof Parts, Float32Array>;
export const pack = (p: Parts): Packed => ({ flat: new Float32Array(p.flat), bent: new Float32Array(p.bent), round: new Float32Array(p.round), floor: new Float32Array(p.floor), air: new Float32Array(p.air) });
/** many places in one */
export const together = (L: readonly Packed[]): Packed => { const one = (k: keyof Parts): Float32Array => { const out = new Float32Array(L.reduce((n, p) => n + p[k].length, 0)); let at = 0; for (const p of L) { out.set(p[k], at); at += p[k].length; } return out; }; return { flat: one('flat'), bent: one('bent'), round: one('round'), floor: one('floor'), air: one('air') }; };
/** a place, moved as it stands */
export const shift = (p: Packed, dx: number, dy: number): void => { for (const L of Object.values(p)) for (let i = 0; i < L.length; i += STRIDE) { L[i] += dx; L[i + 1] += dy; L[i + 17] += dx; L[i + 18] += dy; } };
export const noParts = (): Parts => ({ flat: [], bent: [], round: [], floor: [], air: [] });
/** what a face is drawn with */
export const MARK = { none: 0, windows: 1, grid: 2, bands: 3, columns: 4, timber: 5, stone: 6, tiles: 7, lit: 8, ribs: 9, glow: 10, smoke: 11, field: 12, water: 13, road: 14, glass: 15 } as const;
export type Mark = keyof typeof MARK;
export type Colour = readonly [number, number, number];
export const hex = (n: number): Colour => [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
export const shade = (c: Colour, k: number): Colour => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

export interface Put { /** turned, on the spot */ turn?: number; /** how wide the top is against the foot, across and along */ top?: number | [number, number]; bend?: 'dome' | 'eaves' | 'bulb'; mark?: Mark; round?: boolean; /** it stands on dry land alone (the rule), on the water alone, or on either; `moored`: it is measured from where the land ends on the way from the middle of its place to where it stands, and lies square to the shore there */ on?: 'land' | 'water' | 'any' | 'moored' }
const BEND = { dome: 1, eaves: 2, bulb: 3 } as const, ON = { land: 0, water: 1, any: 2, moored: 3 } as const;

/** One place under construction, in its own measure. */
export class Kit {
  r: () => number; /** what a part stands on when it does not say: a town keeps to the land, a site stands where she puts it */ where: 'land' | 'any' = 'land'; /** how much larger than life it is drawn from far off: 1 a lighthouse, 0 a metropolis */ swell = 0; private u = 0; private v = 0; private cos: number; private sin: number;
  constructor(readonly out: Parts, readonly x: number, readonly y: number, readonly turn: number, seed: number, readonly scale = UNIT) { this.r = dice(seed); this.cos = Math.cos(turn); this.sin = Math.sin(turn); }
  /** a number between a and b */
  n(a: number, b: number): number { return a + (b - a) * this.r(); }
  pick<T>(list: readonly T[]): T { return list[Math.min(list.length - 1, Math.floor(this.r() * list.length))]; }
  /** Where the next thing stands: every part put after this is measured from here, and meets the ground here. */
  stand(u: number, v: number): this { this.u = u; this.v = v; return this; }
  private push(list: number[], du: number, dv: number, z: number, w: number, d: number, h: number, colour: Colour, o: Put): void {
    const { cos: c, sin: s, scale: k, u, v } = this, t = typeof o.top === 'number' ? [o.top, o.top] : o.top ?? [1, 1];
    list.push(this.x + (u * c - v * s) * k, this.y + (u * s + v * c) * k, (du * c - dv * s) * k, (du * s + dv * c) * k, z * k, w * k, d * k, h * k, this.turn + (o.turn ?? 0), t[0], t[1], o.bend ? BEND[o.bend] : 0, colour[0], colour[1], colour[2], MARK[o.mark ?? 'none'], (this.r() * 2 - 1) + 4 * ON[o.on ?? this.where], this.x, this.y, this.swell);
  }
  /** One part: (du, dv) from where it stands, z above the ground; w across, d along, h high. */
  put(du: number, dv: number, z: number, w: number, d: number, h: number, colour: Colour, o: Put = {}): this { this.push(o.mark === 'smoke' ? this.out.air : o.round ? this.out.round : o.bend ? this.out.bent : this.out.flat, du, dv, z, w, d, h, colour, o); return this; }
  /** Something that lies on the ground. */
  floor(du: number, dv: number, w: number, d: number, colour: Colour, o: Put = {}): this { this.push(this.out.floor, du, dv, 0, w, d, 0, colour, { ...o, top: o.round ? 0 : 1 }); return this; }
  /** A body with a roof whose ridge runs along it. `lean`: how high the roof is against the width */
  house(w: number, d: number, h: number, wall: Colour, roof: Colour, o: { turn?: number; lean?: number; hip?: boolean; eaves?: boolean; mark?: Mark; flat?: boolean; du?: number; dv?: number; z?: number; over?: number } = {}): this {
    const { turn = 0, du = 0, dv = 0, z = 0 } = o, k = o.over ?? 1.16; this.put(du, dv, z, w, d, h, wall, { turn, mark: o.mark ?? 'windows' });
    if (o.flat) return this.put(du, dv, z + h, w * 1.05, d * 1.05, 0.12, roof, { turn });
    if (o.eaves) return this.put(du, dv, z + h, w * 1.42, d * 1.3, w * (o.lean ?? 0.62), roof, { turn, bend: 'eaves', top: [0.04, 0.62], mark: 'tiles' });
    return this.put(du, dv, z + h, w * k, d * k, w * (o.lean ?? 0.62), roof, { turn, top: o.hip ? [Math.max(0, 1 - d / w) * 0.9, Math.max(0, 1 - w / d) * 0.9] : [0, 1], mark: 'tiles' });
  }
  /** A tower: `crown`, a wider head; `point`, how high its cap is. */
  tower(w: number, h: number, wall: Colour, cap: Colour, o: { round?: boolean; point?: number; mark?: Mark; du?: number; dv?: number; z?: number; turn?: number; crown?: boolean } = {}): this {
    const { du = 0, dv = 0, z = 0, turn, round } = o; this.put(du, dv, z, w, w, h, wall, { round, mark: o.mark ?? 'stone', turn }); if (o.crown) this.put(du, dv, z + h, w * 1.22, w * 1.22, 0.34, wall, { round, turn });
    return o.point ? this.put(du, dv, z + h + (o.crown ? 0.34 : 0), w * (o.crown ? 1.12 : 1.3), w * (o.crown ? 1.12 : 1.3), o.point, cap, { round, top: 0.02, turn, mark: 'tiles' }) : this;
  }
  dome(w: number, h: number, colour: Colour, o: { du?: number; dv?: number; z?: number; bulb?: boolean; mark?: Mark } = {}): this { return this.put(o.du ?? 0, o.dv ?? 0, o.z ?? 0, w, w, h, colour, { round: true, bend: o.bulb ? 'bulb' : 'dome', top: 0.02, mark: o.mark }); }
  /** a round leafy tree, or a tall thin one */
  tree(s: number, colour: Colour, tall = false): this { this.put(0, 0, 0, s * 0.16, s * 0.16, s * 0.45, [0.3, 0.22, 0.14], { round: true }); return tall ? this.put(0, 0, s * 0.2, s * 0.5, s * 0.5, s * 1.9, colour, { round: true, bend: 'dome', top: 0.05 }) : this.put(0, 0, s * 0.3, s, s, s * 0.9, colour, { round: true, bend: 'dome', top: 0.1 }); }
}

/** Which ground is taken: nothing is built where something stands. */
export class Plan {
  private had = new Set<number>();
  private cells(u: number, v: number, w: number, d: number, turn: number): number[] { const c = Math.cos(turn), s = Math.sin(turn), out: number[] = [], nx = Math.max(1, Math.ceil(w / 0.32)), ny = Math.max(1, Math.ceil(d / 0.32)); for (let i = 0; i <= nx; i += 1) for (let j = 0; j <= ny; j += 1) { const a = (i / nx - 0.5) * w, b = (j / ny - 0.5) * d; out.push((Math.round((u + a * c - b * s) * 3.2) + 512) * 1024 + Math.round((v + a * s + b * c) * 3.2) + 512); } return out; }
  free(u: number, v: number, w: number, d: number, turn = 0): boolean { return this.cells(u, v, w, d, turn).every((k) => !this.had.has(k)); }
  take(u: number, v: number, w: number, d: number, turn = 0): boolean { const L = this.cells(u, v, w, d, turn); if (L.some((k) => this.had.has(k))) return false; for (const k of L) this.had.add(k); return true; }
  /** taken whether or not something is there already (streets cross) */
  keep(u: number, v: number, w: number, d: number, turn = 0): void { for (const k of this.cells(u, v, w, d, turn)) this.had.add(k); }
}
