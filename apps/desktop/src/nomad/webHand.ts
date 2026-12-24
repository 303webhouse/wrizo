// NOMAD'S HAND FOR THE WEB, ITS ARITHMETIC (NOMAD; Fable, Dec 24: links-web-index-brief-dec24.md, A7; seen and cleared 1:51 am: "a constellation by night and tracks between stones by day"). Pure: dots, names and ties in, the
// paths of an SVG out. The frame (VISUAL-B's) says where a dot stands, what it is, how many ties it has and where its name lies; nothing here moves a dot, and nothing is saved.
// ALL THE TIES ARE A FEW LONG PATHS, not an element each: a Web of 300 Cards has some 500 of them, and by day each is thirty small marks. A dash begins again at each stretch, so one path draws them all.
import { freeStretches, layDown, type NameBox, type Round } from '../studio/web/free';

export type WebKind = 'person' | 'place' | 'house' | 'event' | 'other';
export interface WebDot { id: string; x: number; y: number; kind: WebKind; ties: number; /** a picture, a mark or a kept person stands in it */ face?: boolean }
export const FACE_R = 23;

/** a kind's own name (hers, or the app's) to the shape it is told by */
export function webKind(name: string | undefined): WebKind {
  const n = (name ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  if (n === 'person' || n === 'character') return 'person';
  if (n === 'place' || n === 'location') return 'place';
  if (n === 'house' || n === 'family' || n === 'faction') return 'house';
  return n === 'event' ? 'event' : 'other';
}

const f = (v: number): number => Math.round(v * 10) / 10;
/** the same small number for the same word, on every device */
export function chance(word: string, n = 0): number {
  let h = 2166136261 ^ n;
  for (let i = 0; i < word.length; i += 1) h = Math.imul(h ^ word.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 12)) >>> 0) / 4294967296;
}
const grown = (ties: number): number => Math.min(8, Math.max(0, ties));
/** a star's radius by night, a stone's by day */
export const starR = (ties: number): number => 3.6 + grown(ties) * 0.95;
export const stoneR = (ties: number): number => 9 + grown(ties) * 2;
/** how far a dot reaches from its middle: a line stops here, a ring goes round it, its name stands under it */
export const dotReach = (d: WebDot, night: boolean): number => (d.face ? FACE_R + 3 : night ? starR(d.ties) * (d.kind === 'house' ? 1.9 : 1.6) + 2 : stoneR(d.ties) * (d.kind === 'house' ? 1.6 : 1.05) + 3);

/** the ties' paths. By night one line each; by day two, a little to each side, whose dashes step past one another: `left` and `right` are the feet */
export interface TiePaths { left: string; right: string }
export const STEP = 26, FOOT = 7, SIDE = 2.7;   // a dash of FOOT every STEP; the right foot half a STEP behind the left
export function tiePaths(ties: readonly (readonly [string, string])[], dots: ReadonlyMap<string, WebDot>, names: readonly NameBox[], night: boolean, ring?: string): TiePaths {
  const rounds: Round[] = [...dots.values()].map((d) => ({ x: d.x, y: d.y, R: dotReach(d, night) + (d.id === ring ? 7 : 0) })), near = layDown(rounds, names), left: string[] = [], right: string[] = [];
  for (const [p, q] of ties) {
    const a = dots.get(p), b = dots.get(q);
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
    const by = near(a, b);
    for (const [s, e] of freeStretches(a, b, by.dots, by.names)) {
      if (night) { left.push(`M${f(a.x + ux * s)} ${f(a.y + uy * s)}L${f(a.x + ux * e)} ${f(a.y + uy * e)}`); continue; }
      const foot = (side: number, from: number) => { if (e - from >= FOOT) (side < 0 ? left : right).push(`M${f(a.x + ux * from - uy * side)} ${f(a.y + uy * from + ux * side)}L${f(a.x + ux * e - uy * side)} ${f(a.y + uy * e + ux * side)}`); };
      foot(-SIDE, s + 3); foot(SIDE, s + 3 + STEP / 2);
    }
  }
  return { left: left.join(''), right: right.join('') };
}

/** a pebble: eight points round a middle, each a little in or out, joined softly; the same Card is always the same stone */
export function pebble(id: string, x: number, y: number, r: number, flat = 0.82): string {
  const p = Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 + (chance(id, i) - 0.5) * 0.25, q = r * (0.9 + 0.2 * chance(id, i + 20)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * flat] as const; });
  const half = (i: number) => { const a = p[i % 8], b = p[(i + 1) % 8]; return `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; };
  return `M${half(7)}${p.map((q, i) => `Q${f(q[0])} ${f(q[1])} ${half(i)}`).join('')}Z`;
}
/** a place is a small cairn, a House a stone in a ring of small ones, anything else one stone: each stone's path, the lowest first */
export function stones(d: WebDot): string[] {
  const r = stoneR(d.ties), { id, x, y } = d;
  if (d.kind === 'place') return [pebble(id, x, y + r * 0.42, r, 0.55), pebble(id + 'b', x - r * 0.05, y - r * 0.22, r * 0.7, 0.55), pebble(id + 'c', x + r * 0.04, y - r * 0.7, r * 0.42, 0.6)];
  if (d.kind === 'house') return [pebble(id, x, y, r * 0.8), ...Array.from({ length: 9 }, (_, i) => pebble(id + i, x + Math.cos((i * 2 * Math.PI) / 9) * r * 1.4, y + Math.sin((i * 2 * Math.PI) / 9) * r * 1.2, r * 0.2))];
  if (d.kind === 'event') { const q = r * 1.1; return [`M${f(x)} ${f(y - q)}Q${f(x + q * 0.14)} ${f(y - q * 0.86)} ${f(x + q)} ${f(y)}Q${f(x + q * 0.14)} ${f(y + q * 0.86)} ${f(x)} ${f(y + q)}Q${f(x - q * 0.14)} ${f(y + q * 0.86)} ${f(x - q)} ${f(y)}Q${f(x - q * 0.14)} ${f(y - q * 0.86)} ${f(x)} ${f(y - q)}Z`]; }
  return [pebble(id, x, y, r)];
}
/** a star's own shape by its kind; a Person's is round and has no rays at any size (Fable, 1:51 am: with rays it reads as a Place). `ring`: a House's */
export function starShape(d: WebDot): { path: string; ring: number } {
  const r = starR(d.ties), { x, y } = d, corners = (long: number, short: number) => `M${f(x)} ${f(y - long)}L${f(x + short)} ${f(y - short)}L${f(x + long)} ${f(y)}L${f(x + short)} ${f(y + short)}L${f(x)} ${f(y + long)}L${f(x - short)} ${f(y + short)}L${f(x - long)} ${f(y)}L${f(x - short)} ${f(y - short)}Z`;
  const round = (q: number) => `M${f(x - q)} ${f(y)}a${f(q)} ${f(q)} 0 1 0 ${f(2 * q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2 * q)} 0Z`;
  if (d.kind === 'place') return { path: corners(r * 1.5, r * 0.5), ring: 0 };
  if (d.kind === 'event') return { path: corners(r * 1.25, r * 0.625), ring: 0 };
  return { path: round(d.kind === 'house' ? r * 0.75 : r), ring: d.kind === 'house' ? r * 1.6 : 0 };
}
