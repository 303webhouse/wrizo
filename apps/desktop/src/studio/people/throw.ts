// SILHOUETTES: THE THROW (INK, Dec 23; Fable's silhouettes-build-brief-dec23.md, section 2 and the box of 9:05 pm; the dice are the Wrizors' trial, people-round-2/people2.ts, read and set down again here). PURE: no DOM, no network, no storage. Nothing of it loads on a Page: the tray brings it in by import() on the press.
//   throwTwelve({ world, locks, last, seed })   twelve people (fewer when the locks leave fewer), the same seed the same twelve       (the drawing of a person and of a line is draw.ts)
// A person is seven parts (face, hair, beard, hat, build, clothes, item); hair, beard, hat and item may be 'none'. `world` is the worlds she has pressed, as letters ('t' today; 'fm' fantasy and medieval together); null is all thirteen.
// The rules, each with a check that goes red first (scripts/harness/silhouettes-dec23.mjs): (1) nobody stands in a line twice; (2) the pairs in `no` never meet; (3) a locked part stays, the other parts are thrown; (4) a world pressed lets go of a locked part that has no place in it, and no world
// pressed is all thirteen; (5) all seven locked: Roll Again is quiet; (6) a line of twelve holds at least one child or old person, one very large build and one small one, when the locks allow it, and the dice's own line is kept when it already does.
import { SHAPES } from './shapes';
import { KINDS, WORLDS, type Clothes, type Item, type Kind, type Part, type Person, type ShapeSet } from './types';
export { KINDS, WORLDS } from './types';
export type { Kind, Person } from './types';

export type Locks = Partial<Record<Kind, string>>;
/** the worlds pressed, as letters; null is all of them */
export type Worlds = string | null;

/** the same number gives the same throw. (A kept person is names and colours, so nothing needs the dice again.) */
export function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const KEY: Record<Exclude<Kind, 'build'>, 'faces' | 'hair' | 'beards' | 'hats' | 'clothes' | 'items'> = { face: 'faces', hair: 'hair', beard: 'beards', hat: 'hats', clothes: 'clothes', item: 'items' };
const part = (s: ShapeSet, k: Kind, id: string): Part | undefined => (k === 'build' || id === 'none' || id === undefined ? undefined : (s[KEY[k]] as Record<string, Part>)[id]);
const SIX = ['face', 'hair', 'beard', 'hat', 'clothes', 'item'] as const;
const onlyOf = (world: Worlds | undefined): string => world && world.length ? world : WORLDS;

/** do these seven go together? The parts share a world she has pressed; a face or a hat that has no room for hair, beard or hat goes without it; no two names are on the short list of pairs that never meet; what she holds is only held by clothes that have a hand */
export function fits(p: Person, world: Worlds = null, s: ShapeSet = SHAPES, anyWorld = false): boolean {      // anyWorld: she picked it herself, so the worlds need not agree; what never goes together still does not
  if (!s.builds[p.build]) return false;
  let live = onlyOf(world), bare = '';                  // live: the worlds she pressed that every part so far shares
  for (const k of SIX) {
    const id = p[k];
    if (id === 'none' && k !== 'face' && k !== 'clothes') continue;
    const q = (s[KEY[k]] as Record<string, Part>)[id];
    if (!q) return false;                               // a name that is not a part
    let next = ''; for (const w of live) if (q.world.includes(w)) next += w;
    live = next; if (!live && !anyWorld) return false;
    bare += q.bare ?? '';
  }
  if ((bare.includes('h') && p.hair !== 'none') || (bare.includes('b') && p.beard !== 'none') || (bare.includes('t') && p.hat !== 'none')) return false;
  for (const a of KINDS) { const bad = s.no[p[a]]; if (bad) for (const b of KINDS) if (a !== b && bad.includes(p[b])) return false; }      // rule 2 (both ways round: every ordered pair)
  const it = p.item === 'none' ? undefined : s.items[p.item] as Item, c = s.clothes[p.clothes] as Clothes;
  if (it && (it.at === 'hand' || it.at === 'stand') && !c.grip && !c.hands?.length) return false;
  return true;
}
/** rule 4: a part has a place in a world when it is of one she pressed (a build is of all of them; none is too) */
export const belongs = (k: Kind, id: string, world: Worlds = null, s: ShapeSet = SHAPES): boolean => { const q = part(s, k, id); return !q || [...onlyOf(world)].some((w) => q.world.includes(w)); };
/** rule 4: the locks that stand once a world is pressed: a locked part with no place in it is let go */
export function locksFor(world: Worlds, locks: Locks, s: ShapeSet = SHAPES): Locks {
  const out: Locks = {};
  for (const k of KINDS) { const id = locks[k]; if (id !== undefined && belongs(k, id, world, s)) out[k] = id; }
  return out;
}
/** rule 4: which of her locks a world pressed lets go of (the padlock opens on the screen) */
export const letGo = (world: Worlds, locks: Locks, s: ShapeSet = SHAPES): Kind[] => { const keep = locksFor(world, locks, s); return KINDS.filter((k) => locks[k] !== undefined && keep[k] === undefined); };
/** rule 5: with all seven locked there is nothing to roll */
export const isQuiet = (world: Worlds, locks: Locks, s: ShapeSet = SHAPES): boolean => { const keep = locksFor(world, locks, s); return KINDS.every((k) => keep[k] !== undefined); };

const same = (a: Person, b: Person): boolean => KINDS.every((k) => a[k] === b[k]);
// rule 6, in words of builds and faces: a child (the build) or an old person (the face); one very large build; one small build. The sizes are read from the builds (the top of each), so a body drawn later is counted too.
const topOf = (s: ShapeSet, id: string): number => { const y = s.builds[id].y; return y[y.length - 1]; };
const needsOf = (s: ShapeSet): ((p: Person) => boolean)[] => [
  (p) => p.build === 'child' || p.build === 'toddler' || p.face === 'old' || p.face === 'granny' || p.face === 'grandpa',
  (p) => topOf(s, p.build) >= 480,          // the Giant (494); the Tall (461) is not very large
  (p) => topOf(s, p.build) <= 300,          // the Toddler (176), the Child (240) and the Short (286)
];

type Used = Record<string, number>;
/** the names of each kind of part, read once for a set of shapes */
const NAMES = new WeakMap<ShapeSet, Record<Kind, string[]>>();
function namesOf(s: ShapeSet): Record<Kind, string[]> {
  let all = NAMES.get(s);
  if (!all) { all = {} as Record<Kind, string[]>; for (const k of KINDS) all[k] = k === 'build' ? Object.keys(s.builds) : Object.keys(s[KEY[k]] as object); NAMES.set(s, all); }
  return all;
}
/** how often a person has one at all: a beard, a hat, an item (the Wrizors' numbers). Settled BEFORE the parts are tried: a hat goes with fewer things than no hat does, so if the dice decided it afresh at every try nearly everybody came out bare-headed */
const ODDS: Partial<Record<Kind, number>> = { beard: .24, hat: .42, item: .5 };
/** how many of a line are not ordinary people (a `beast` face: an elf, a wolf, a machine, a skull), by world: enough to delight, never most of them */
const BEASTS: Record<string, number> = { f: .34, k: .42, s: .32, a: .22, g: .22, p: .14, c: .14, r: .12, m: .08 };
const HATTED: Record<string, number> = { w: .7, n: .55, p: .5, h: .5, m: .5, t: .35, s: .3, c: .2 };      // how many have a hat, when one world is asked for
/** the names of each kind of part that is of one world, read once per set of shapes */
const OF = new WeakMap<ShapeSet, Record<string, Record<Kind, string[]>>>();
function ofWorld(s: ShapeSet, w: string): Record<Kind, string[]> {
  let by = OF.get(s); if (!by) { by = {}; OF.set(s, by); }
  if (!by[w]) { const r = {} as Record<Kind, string[]>; for (const k of KINDS) r[k] = k === 'build' ? namesOf(s).build : namesOf(s)[k].filter((id) => (s[KEY[k]] as Record<string, Part>)[id].world.includes(w)); by[w] = r; }
  return by[w];
}
/** the worlds each person may be of: the ones she pressed that every locked part has a place in */
const homesOf = (world: Worlds, locks: Locks, s: ShapeSet): string[] => [...onlyOf(world)].filter((w) => SIX.every((k) => { const id = locks[k]; const q = id === undefined || id === 'none' ? undefined : part(s, k, id); return !q || q.world.includes(w); }));
/** one person: the locked parts as they are, the other parts dealt, and the least used of 500 tries, so a throw does not repeat itself while it can help it */
function deal(s: ShapeSet, rnd: () => number, world: Worlds, locks: Locks, out: Person[], used: Used, avoid: Person[], turn: { n: number }, want?: (p: Person) => boolean): Person | null {
  // each person is of ONE world, picked first, and all her parts come from it: so every world she pressed gets its people, and nearly every try fits
  const homes = homesOf(world, locks, s);
  if (!homes.length) return null;
  const w = homes[(turn.n += 1 + (homes.length > 2 ? Math.floor(rnd() * 2) : 0)) % homes.length], list = ofWorld(s, w);
  const has: Partial<Record<Kind, boolean>> = { beard: rnd() < (ODDS.beard as number), hat: rnd() < (HATTED[w] ?? (ODDS.hat as number)), item: rnd() < (ODDS.item as number) }, beast = rnd() < (BEASTS[w] ?? 0);
  let best: Person | null = null, cost = Infinity;
  for (let t = 0; t < 500; t++) {
    if (t === 250) has.beard = false;
    if (t === 350) has.hat = has.item = false;          // what she has may not be had with what is locked
    const pick = (k: Kind): string => {
      const l0 = list[k], l1 = k === 'face' ? l0.filter((id) => !!s.faces[id].beast === beast) : l0, l = l1.length ? l1 : l0;
      return locks[k] ?? ((ODDS[k] !== undefined && !has[k]) || !l.length ? 'none' : l[Math.floor(rnd() * l.length)]);
    };
    const p = { face: pick('face'), hair: pick('hair'), beard: pick('beard'), hat: pick('hat'), build: pick('build'), clothes: pick('clothes'), item: pick('item') } as Person;
    const bare = s.faces[p.face]?.bare ?? '';
    if (bare.includes('h') && locks.hair === undefined) p.hair = 'none';
    if (bare.includes('b') && locks.beard === undefined) p.beard = 'none';
    if (bare.includes('t') && locks.hat === undefined) p.hat = 'none';
    const hb = p.hat === 'none' ? '' : s.hats[p.hat]?.bare ?? '';
    if (hb.includes('h') && locks.hair === undefined) p.hair = 'none';
    if (!fits(p, w, s) || out.some((o) => same(o, p)) || avoid.some((o) => same(o, p)) || (want && !want(p))) continue;      // rule 1: nobody stands in the line twice (with parts locked there may be fewer than twelve)
    let c = 0;
    for (const [k, w] of [['clothes', 9], ['build', 7], ['hair', 5], ['hat', 5], ['item', 4], ['face', 3], ['beard', 2]] as [Kind, number][]) if (locks[k] === undefined && p[k] !== 'none') c += (used[k + p[k]] ?? 0) ** 2 * w;
    if (c < cost) { best = p; cost = c; if (!c) break; }
  }
  return best ? { ...best, flip: rnd() < .5 && !s.clothes[best.clothes]?.oneway } : null;
}
const tally = (used: Used, p: Person, by: number): void => { for (const k of KINDS) used[k + p[k]] = (used[k + p[k]] ?? 0) + by; };

export interface ThrowIn { world: Worlds; locks: Locks; last?: Person[]; seed: number; n?: number }
/** twelve people (the brief's number; `n` is for the checks). `last` is the line that stood before: nobody of it stands again while the parts can make somebody else. */
export function throwTwelve({ world, locks, last = [], seed, n = 12 }: ThrowIn, s: ShapeSet = SHAPES): Person[] {
  const keep = locksFor(world, locks, s), rnd = dice(seed), used: Used = {}, people: Person[] = [], turn = { n: Math.floor(rnd() * 97) };
  for (let i = 0; i < n; i++) {
    const p = deal(s, rnd, world, keep, people, used, last, turn) ?? deal(s, rnd, world, keep, people, used, [], turn);
    if (!p) break;
    tally(used, p, 1); people.push(p);
  }
  if (people.length < n) return people;               // the locks leave fewer than twelve: there is no line to even out
  const NEEDS = needsOf(s);
  for (const need of NEEDS) {                           // rule 6: only if the dice have not done it already, and only as the locks allow
    if (people.some(need)) continue;
    for (let i = people.length - 1; i >= 0; i--) {
      const rest = people.filter((_, j) => j !== i);
      if (NEEDS.some((m) => people.some(m) && !rest.some(m))) continue;    // not a person the line needs for another
      const u: Used = {}; rest.forEach((q) => tally(u, q, 1));
      const p = deal(s, rnd, world, keep, rest, u, last, turn, need) ?? deal(s, rnd, world, keep, rest, u, [], turn, need);
      if (p) { people[i] = p; break; }
    }
  }
  return people;
}
