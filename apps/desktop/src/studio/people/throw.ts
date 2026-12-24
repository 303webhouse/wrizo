// SILHOUETTES: THE THROW (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2; the drawing and the dice are the Wrizors' trial, parts/people.ts, read and set down again here). PURE: no DOM, no network, no storage. Nothing of it loads on a Page: the tray brings it in by import() on the press.
// A part is a plain shape on a 540 x 720 canvas whose ground is at 690; a build is numbers that bend the clothes to a body; head and hair move whole.
//   throwTwelve({ world, locks, last, seed })  twelve people (fewer when the locks leave fewer), the same seed the same twelve
//   drawPerson(person)                         paths and moves        roomOf(person)   the width she takes, in canvas units
// The rules, each with a check that goes red first (scripts/harness/silhouettes-dec23.mjs): (1) nobody stands in a line twice; (2) the pairs in `no` never meet; (3) a locked part stays, the other three are thrown; (4) a world pressed lets go of a locked part
// that has no place in it, and no world pressed is all three; (5) all four locked: Roll Again is quiet; (6) a line of twelve holds at least one child or old person, one very large build and one small one, when the locks allow it.
import { SHAPES } from './shapes';
import type { Build, Drawn, Kind, Locks, Part, Person, ShapeSet, World } from './types';
export type { Drawn, Kind, Locks, Person, World } from './types';

const MID = 270, GROUND = 690, KINDS: Kind[] = ['head', 'hair', 'build', 'clothes'];

// ---------------------------------------------------------------- the drawing
/** a smooth line through a few numbers that never overshoots them (Fritsch and Carlson) */
function smooth(at: number[], v: number[]): (x: number) => number {
  const n = at.length, h = at.slice(1).map((x, i) => x - at[i]), s = h.map((g, i) => (v[i + 1] - v[i]) / g);
  const m = v.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]));
  return (x) => {
    if (x <= at[0]) return v[0] + (x - at[0]) * m[0];
    if (x >= at[n - 1]) return v[n - 1] + (x - at[n - 1]) * m[n - 1];
    let i = 0; while (x > at[i + 1]) i++;
    const t = (x - at[i]) / h[i], u = 1 - t;
    return v[i] * (1 + 2 * t) * u * u + h[i] * m[i] * t * u * u + v[i + 1] * t * t * (3 - 2 * t) - h[i] * m[i + 1] * t * t * u;
  };
}
/** where a point of the reference body goes on this build: the trunk is stretched; what hangs beside it (an arm, a sleeve, a bag) is carried outward and keeps its own thickness; above the shoulders nothing stretches at all */
function bender(at: number[], half: number[], b: Build) {
  const n = at.length - 1, top = at[n], hip = at[3], fy = smooth(at, b.y), fw = smooth(at, b.w), fl = smooth(at, b.lean), fh = smooth(at, half), k = Math.min(1.12, b.w[n]);
  return (x: number, y: number): [number, number] => {
    const over = Math.max(0, y - top), v = Math.min(y, top);
    const g = Math.max(0, v), w = fw(g), h = fh(g), a = Math.abs(x), lean = fl(g);
    let X = Math.sign(x) * (a <= h ? a * w : h * w + (a - h) * (b.limb ?? w));
    if (b.room) { const r = b.room + Math.max(0, fy(v) - 156) * 2; X = r * Math.tanh(X / r); }      // beside a chair's wheels nothing spreads
    return [X + lean * (1 + over / 240), fy(v) + over * k + (b.tip ? x * b.tip * Math.min(1, Math.max(0, (v - hip) / (top - hip))) : 0)];
  };
}
const r1 = (n: number) => Math.round(n * 10) / 10;
const bend = (d: string, f: (x: number, y: number) => [number, number]): string =>
  d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { const [X, Y] = f(+x - MID, GROUND - +y); return `${r1(MID + X)} ${r1(GROUND - Y)}`; });

/** what one person is drawn as: the clothes bent to the build, what she carries, the chair, and the head (with its hair) set on the neck */
export function drawPerson(p: Person, s: ShapeSet = SHAPES): Drawn {
  const b = s.builds[p.build], c: Part = p.clothes === 'body' ? ({ d: s.body } as Part) : s.clothes[p.clothes], f = bender(s.at, s.half, b), [nx, ny] = f(0, s.at[s.at.length - 1]);
  let held: Drawn['held'];
  if (c.held && c.grip) {                              // what she carries is stiff: it goes with the hand, keeps its shape, and still stands on the ground
    const gx = c.grip[0] - MID, gy = GROUND - c.grip[1], [hx, hy] = f(gx, gy), k = hy / gy;
    held = { d: c.held, move: `translate(${r1(MID + hx)} ${GROUND}) scale(${k.toFixed(3)}) translate(${r1(-(MID + gx))} ${-GROUND})` };
  }
  const foot = GROUND - s.at[s.at.length - 1];
  return { clothes: bend(c.d, f), held, chair: b.chair ? s.chair : undefined, head: s.heads[p.head].d, hair: p.hair && p.hair !== 'none' ? s.hair[p.hair].d : undefined, headMove: `translate(${r1(MID + nx)} ${r1(GROUND - ny)}) rotate(${-b.tilt}) scale(${b.head}) translate(${-MID} ${-foot})`, flip: !!p.flip, top: r1(ny + 88 * b.head), neck: [r1(nx), r1(ny)] };
}
/** how much room a person takes, in canvas units: left, top, right, bottom. A line of people is set like type, by these widths and one gap */
export function roomBox(p: Person, s: ShapeSet = SHAPES): [number, number, number, number] {
  const q = drawPerson(p, s), o = [1e9, 1e9, -1e9, -1e9];
  const add = (d: string | undefined, f: (x: number, y: number) => [number, number]) => { d?.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => { let [X, Y] = f(+x, +y); if (q.flip) X = 540 - X; o[0] = Math.min(o[0], X); o[1] = Math.min(o[1], Y); o[2] = Math.max(o[2], X); o[3] = Math.max(o[3], Y); return m; }); };
  const move = (t: string) => { const n = (t.match(/-?[\d.]+/g) ?? []).map(Number); return n.length > 6 ? (x: number, y: number): [number, number] => { const a = n[2] * Math.PI / 180, X = (x + n[4]) * n[3], Y = (y + n[5]) * n[3]; return [n[0] + X * Math.cos(a) - Y * Math.sin(a), n[1] + X * Math.sin(a) + Y * Math.cos(a)]; } : n.length === 6 ? (x: number, y: number): [number, number] => [n[0] + (x + n[4]) * n[3], n[1] + (y + n[5]) * n[3]] : (x: number, y: number): [number, number] => [n[0] + (x + n[3]) * n[2], n[1] + (y + n[4]) * n[2]]; };
  const same = (x: number, y: number): [number, number] => [x, y];
  add(q.clothes, same); add(q.chair, same); if (q.held) add(q.held.d, move(q.held.move)); add(q.head, move(q.headMove)); add(q.hair, move(q.headMove));
  return o.map(r1) as [number, number, number, number];
}
export const roomOf = (p: Person, s: ShapeSet = SHAPES): number => { const [l, , r] = roomBox(p, s); return r1(r - l); };
/** the screen reader's words for a person (the names are never drawn) */
export const say = (p: Person, s: ShapeSet = SHAPES): string => [s.builds[p.build].name, s.clothes[p.clothes].name, s.heads[p.head].name, p.hair === 'none' ? '' : s.hair[p.hair].name].filter(Boolean).join(', ');

// ---------------------------------------------------------------- the dice
/** the same number gives the same throw. (A kept person is four names, so nothing needs the dice again.) */
export function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const onlyOf = (world: World | null | undefined): string => world ?? 'fts';
const worldOf = (s: ShapeSet, k: Kind, id: string): string => k === 'build' ? 'fts' : k === 'head' ? s.heads[id].world : k === 'hair' ? (id === 'none' ? 'fts' : s.hair[id].world) : s.clothes[id].world;
/** rule 2: two names on the short list of pairs that never meet (the list is read both ways) */
const clash = (s: ShapeSet, a: string, b: string): boolean => { const x = s.no[a], y = s.no[b]; return (Array.isArray(x) && x.includes(b)) || (Array.isArray(y) && y.includes(a)); };
/** do these four go together? They share a world, and no pair of them is on the short list. A head with no room for hair (a snout, a robot) goes bare */
export function fits(p: Person, world: World | null = null, s: ShapeSet = SHAPES): boolean {
  const ids = [p.head, p.hair, p.build, p.clothes], only = onlyOf(world);
  if (![...only].some((w) => (['head', 'hair', 'clothes'] as Kind[]).every((k) => worldOf(s, k, p[k]).includes(w)))) return false;
  if ((s.no[p.head] === 'bare') !== (p.hair === 'none')) return false;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (clash(s, ids[i], ids[j])) return false;
  return true;
}
/** rule 4: a part has a place in a world when it is of that world (a build is of all of them; no hair is of all of them) */
export const belongs = (k: Kind, id: string, world: World | null, s: ShapeSet = SHAPES): boolean => k === 'build' || id === 'none' || [...onlyOf(world)].some((w) => worldOf(s, k, id).includes(w));
/** rule 4: the locks that stand once a world is pressed: a locked part with no place in it is let go */
export function locksFor(world: World | null, locks: Locks, s: ShapeSet = SHAPES): Locks {
  const out: Locks = {};
  for (const k of KINDS) { const id = locks[k]; if (id !== undefined && belongs(k, id, world, s)) out[k] = id; }
  return out;
}
/** rule 4: which of her locks a world pressed lets go of (the padlock opens on the screen) */
export const letGo = (world: World | null, locks: Locks, s: ShapeSet = SHAPES): Kind[] => { const keep = locksFor(world, locks, s); return KINDS.filter((k) => locks[k] !== undefined && keep[k] === undefined); };
/** rule 5: with all four locked there is nothing to roll */
export const isQuiet = (world: World | null, locks: Locks, s: ShapeSet = SHAPES): boolean => { const keep = locksFor(world, locks, s); return KINDS.every((k) => keep[k] !== undefined); };

const same = (a: Person, b: Person): boolean => a.build === b.build && a.clothes === b.clothes && a.head === b.head && a.hair === b.hair;
// rule 6, in words of builds and heads: a child (the build) or an old person (the head); one very large build; one small build
const isChildOrOld = (p: Person): boolean => p.build === 'child' || p.head === 'old';
const isVeryLarge = (p: Person): boolean => p.build === 'giant';
const isSmall = (p: Person): boolean => p.build === 'child' || p.build === 'short';
const NEEDS = [isChildOrOld, isVeryLarge, isSmall];

type Used = Record<Kind, Record<string, number>>;
/** one person: the locked parts as they are, the other parts dealt, and the least used of 400 tries, so a throw does not repeat itself while it can help it */
function deal(s: ShapeSet, rnd: () => number, world: World | null, locks: Locks, out: Person[], used: Used, avoid: Person[], want?: (p: Person) => boolean): Person | null {
  const all: Record<Kind, string[]> = { head: Object.keys(s.heads), hair: [...Object.keys(s.hair), 'none'], build: Object.keys(s.builds), clothes: Object.keys(s.clothes) };
  let best: Person | null = null, cost = Infinity;
  for (let t = 0; t < 400; t++) {
    const pick = (k: Kind) => locks[k] ?? all[k][Math.floor(rnd() * all[k].length)];
    const p: Person = { build: pick('build'), clothes: pick('clothes'), head: pick('head'), hair: pick('hair') };
    if (s.no[p.head] === 'bare' && locks.hair === undefined) p.hair = 'none';
    if (!fits(p, world, s) || out.some((o) => same(o, p)) || avoid.some((o) => same(o, p)) || (want && !want(p))) continue;      // rule 1: nobody stands in the line twice (with three parts locked there may be fewer than twelve)
    let c = 0; for (const k of ['clothes', 'build', 'hair', 'head'] as Kind[]) if (locks[k] === undefined) c += (used[k][p[k]] ?? 0) ** 2 * (k === 'clothes' ? 9 : k === 'build' ? 7 : k === 'hair' ? 5 : 2);
    if (c < cost) { best = p; cost = c; if (!c) break; }
  }
  return best ? { ...best, flip: rnd() < .5 } : null;
}
const tally = (used: Used, p: Person, by: number): void => { for (const k of KINDS) used[k][p[k]] = (used[k][p[k]] ?? 0) + by; };

export interface ThrowIn { world: World | null; locks: Locks; last?: Person[]; seed: number; n?: number }
/** twelve people (the brief's number; `n` is for the checks). `last` is the line that stood before: nobody of it stands again while the parts can make somebody else. */
export function throwTwelve({ world, locks, last = [], seed, n = 12 }: ThrowIn, s: ShapeSet = SHAPES): Person[] {
  const keep = locksFor(world, locks, s), rnd = dice(seed), used: Used = { head: {}, hair: {}, build: {}, clothes: {} }, people: Person[] = [];
  for (let i = 0; i < n; i++) {
    const p = deal(s, rnd, world, keep, people, used, last) ?? deal(s, rnd, world, keep, people, used, []);
    if (!p) break;
    tally(used, p, 1); people.push(p);
  }
  if (people.length < n) return people;               // the locks leave fewer than twelve: there is no line to even out
  for (const need of NEEDS) {                           // rule 6: only if the dice have not done it already, and only as the locks allow
    if (people.some(need)) continue;
    for (let i = people.length - 1; i >= 0; i--) {
      const rest = people.filter((_, j) => j !== i);
      if (NEEDS.some((m) => people.some(m) && !rest.some(m))) continue;    // not a person the line needs for another
      const u: Used = { head: {}, hair: {}, build: {}, clothes: {} }; rest.forEach((q) => tally(u, q, 1));
      const p = deal(s, rnd, world, keep, rest, u, last, need) ?? deal(s, rnd, world, keep, rest, u, [], need);
      if (p) { people[i] = p; break; }
    }
  }
  return people;
}
/** every person these parts can make in a world (for the checks, and for knowing when a lock leaves one) */
export function howMany(world: World | null = null, s: ShapeSet = SHAPES): number {
  let n = 0;
  for (const build of Object.keys(s.builds)) for (const clothes of Object.keys(s.clothes)) for (const head of Object.keys(s.heads)) for (const hair of [...Object.keys(s.hair), 'none']) if (fits({ build, clothes, head, hair }, world, s)) n++;
  return n;
}
