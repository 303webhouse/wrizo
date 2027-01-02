// ARBOR'S RHIZOME, ITS SHAPE (Nick, Jan 1, 1:32 pm: "they should be much thinner and, at the edges, taper off so that it almost looks like they are receding into the ground ... maybe the rhizome should start as one shoot and grow just from there for the first 25%
// of its progress, and then start branching off into new shoots that grow independently at random ... thinner on average with more width variance skewed toward the thinner side with only an occasional wide shoot"; and Dec 31: what stays after a goal is a small
// piece, and the next one grows from it, on average, toward the other side of the screen). Pure: the same seed in the same window draws the same rhizome. Nothing is stored. FluidField.tsx grows it, in time.
//   ITS GROUND is the two strips of her desk beside her page. Nothing of it stands under her words; a runner that goes to the other side passes behind the page, and spends next to none of her words there.
//   FIRST A QUARTER  one shoot alone, out from under the page's edge (or from the piece the last one left), up or down that side.
//   THEN             shoots leave it one at a time, where and when chance has it, each at its own pace; two of them are runners, and cross.
//   A ROOT           thins all along, goes in and out of the soil (its ink comes and goes), and is gone before its end.
//   HER WORDS        always grow some of it that she can see: the lap's own clock (`pace`) hurries past what the page hides and what has sunk too deep to show.
import { hashSeed, mulberry32 } from '../store/rhizomeGrowth';

export type Pt = { x: number; y: number };
/** The window as the rhizome has it, in px: its width and height under the top row. It grows between `rail` and `pl`, and between `pr` and the window's edge; `sl` and `sr` are the page's own two edges in Draft, where the first shoot comes from under it. */
export interface Plot { W: number; H: number; rail: number; pl: number; pr: number; sl: number; sr: number }
export type Kind = 'piece' | 'main' | 'runner' | 'shoot' | 'hair';
export interface Stem {
  pts: Pt[]; arc: number[]; total: number; /** the same lengths as her words pay for them: what runs behind the page costs next to nothing */ paid: number[]; cost: number; /** and how much of them can be seen */ seen: number[];
  kind: Kind; w0: number; /** where along it (0 to 1) it begins to go under for good */ fade: number; /** and where it only dips: middle, half its length, how deep */ dips: readonly (readonly [number, number, number])[]; wave: readonly [number, number];
  parent: number; joinAt: number; from: number; to: number; /** the stretch of it behind the page */ under: readonly [number, number] | null;
}
export interface Lap { stems: Stem[]; /** the side it begins on; its runners go to the other */ side: -1 | 1; /** what stays at the goal: this stretch of this stem */ stub: { stem: number; a: number; b: number }; /** its clock, at every hundredth of her words */ pace: number[] }

const DEG = Math.PI / 180, HIDDEN = 0.12, ALONE = 0.25;
const arcOf = (p: Pt[]): number[] => { const a = [0]; for (let i = 1; i < p.length; i++) a.push(a[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return a; };
const find = (a: readonly number[], v: number): number => { let lo = 1, hi = a.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < v) lo = m + 1; else hi = m; } return lo; };
/** read one of a stem's lengths off against another: `to` where `by` is at `v` */
const along = (by: readonly number[], to: readonly number[], v: number): number => { const i = find(by, v), a = by[i - 1], b = by[i], u = b > a ? Math.max(0, Math.min(1, (v - a) / (b - a))) : 0; return to[i - 1] + (to[i] - to[i - 1]) * u; };
export function pointAt(s: Pick<Stem, 'pts' | 'arc' | 'total'>, len: number): Pt {
  const L = Math.max(0, Math.min(s.total, len)), i = find(s.arc, L), a = s.arc[i - 1], b = s.arc[i], u = b > a ? (L - a) / (b - a) : 0, p = s.pts[i - 1], q = s.pts[i];
  return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
}
/** how far along it is at `a` px, 0 to 1, as she sees it: what runs behind the page hardly counts (or a runner would be spent before it came out on the other side) */
const share = (s: Pick<Stem, 'total' | 'under'>, a: number): number => { const [x, y] = s.under ?? [0, 0], lit = (v: number): number => v - (1 - HIDDEN) * Math.max(0, Math.min(v, y) - x); return Math.max(0, Math.min(1, lit(a) / Math.max(1e-6, lit(s.total)))); };
const smoothstep = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / Math.max(1e-6, b - a))); return t * t * (3 - 2 * t); };
/** How thick it is at `a` px along, in px: thinner all the way, never quite even. */
export const widthAt = (s: Pick<Stem, 'w0' | 'total' | 'wave' | 'kind' | 'under'>, a: number): number => {
  const u = share(s, a), k = s.kind === 'hair' ? 0 : 1;
  return (s.kind === 'piece' ? s.w0 * (0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, u * 1.15))) : 0.4 + (s.w0 - 0.4) * Math.pow(1 - u, 0.85)) * (1 + k * 0.15 * Math.sin(a / 41 + s.wave[0]) + k * 0.1 * Math.sin(a / 15 + s.wave[1]));
};
/** How much of it stands out of the soil at `a` px along, 0 to 1. */
export const inkAt = (s: Pick<Stem, 'total' | 'fade' | 'dips' | 'kind' | 'under'>, a: number): number => {
  const u = share(s, a); let k = 1 - smoothstep(s.fade, 1, u);
  if (s.kind === 'piece') k *= smoothstep(0, 0.22, u);   // (a piece is broken off at both ends)
  for (const [at, half, deep] of s.dips) k *= 1 - deep * (1 - smoothstep(half * 0.25, half, Math.abs(a - at)));
  return k;
};

/** A lap's rhizome. `more`: 3 to 5, how full (a longer goal, fuller). */
export function growLap(seed: string, lap: number, more: number, g: Plot): Lap {
  const before = lap > 0 ? growLap(seed, lap - 1, more, g) : null, key = [seed, lap, more, g.W, g.H, g.rail, g.pl, g.pr, g.sl, g.sr].join('|'), hit = kept.get(key);
  if (hit) return hit;
  const rng = mulberry32(hashSeed(`${seed}:root:${lap}`)), between = (a: number, b: number): number => a + (b - a) * rng(), coin = (): -1 | 1 => (rng() < 0.5 ? -1 : 1);
  const gauss = (): number => { const u = Math.max(rng(), 1e-9), v = rng(); return Math.max(-2.4, Math.min(2.4, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v))); };
  const turnTo = (p: number, q: number): number => { let d = q - p; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  const held = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
  const tall = held(g.H / 900, 0.6, 1.5), STEP = 11 * tall, WANDER = 4.2 * DEG, TURN = 10 * DEG;
  /** a place on one side: `u` from the page (0) to the window's edge (1), `v` down it */
  const strip = (s: -1 | 1): [number, number] => (s < 0 ? [g.pl - 4, Math.min(g.rail + 10, g.pl - 24)] : [g.pr + 4, Math.max(g.W - 14, g.pr + 24)]);
  const spot = (s: -1 | 1, u: number, v: number): Pt => { const [a, b] = strip(s); return { x: a + (b - a) * u, y: 14 + (g.H - 30) * v }; };
  const sideOf = (x: number): -1 | 1 => (x < (g.pl + g.pr) / 2 ? -1 : 1), hid = (x: number): boolean => x > g.pl && x < g.pr;
  const smooth = (p: Pt[]): Pt[] => { for (let k = 0; k < 2 && p.length > 2; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const m = p[i], n = p[i + 1]; q.push({ x: m.x * 0.75 + n.x * 0.25, y: m.y * 0.75 + n.y * 0.25 }, { x: m.x * 0.25 + n.x * 0.75, y: m.y * 0.25 + n.y * 0.75 }); } q.push(p[p.length - 1]); p = q; } return p; };
  // from one place to the next, never turning hard: near enough, or going past it already, and it is on its way to the one after. `stays`: one that keeps to its side keeps off the page
  const walk = (S: Pt, aim: number, goals: Pt[], stays: -1 | 1 | 0 = 0): Pt[] => {
    const pts = [{ ...S }], shore = stays < 0 ? g.pl : g.pr, room = stays ? Math.abs(strip(stays)[1] - strip(stays)[0]) : 0; let x = S.x, y = S.y, ang = aim, i = 0, was = Infinity;
    for (let n = 0; n < 900; n++) {
      const G = goals[i], d = Math.hypot(G.x - x, G.y - y), last = i === goals.length - 1;
      if (d < STEP * (last ? 1.2 : 4.5) || (d > was && d < 190 * tall)) { if (last) break; i++; was = Infinity; continue; }
      was = d; ang += held(turnTo(ang, Math.atan2(G.y - y, G.x - x)), -TURN, TURN) * 0.42 + gauss() * WANDER;
      if (stays && n > 3 && (x - shore) * stays > 0 && (x - shore) * stays < Math.min(70 * tall, room * 0.25) && Math.cos(ang) * stays < 0.1) ang += held(turnTo(ang, Math.atan2(Math.sin(ang), 0.35 * stays)), -TURN, TURN) * 0.9;
      const st = STEP * between(0.8, 1.25); x += Math.cos(ang) * st; y += Math.sin(ang) * st; pts.push({ x, y });
    }
    return smooth(pts);
  };
  // out on its own, with a bend to one side; where it would leave its strip it turns along it
  const stray = (S: Pt, aim: number, len: number, bend: number): Pt[] => {
    const [a, b] = strip(sideOf(S.x)), lo = Math.min(a, b), hi = Math.max(a, b), ahead = 46 * tall, pts = [{ ...S }]; let x = S.x, y = S.y, ang = aim, got = 0;
    while (got < len) {
      const nx = x + Math.cos(ang) * ahead, ny = y + Math.sin(ang) * ahead, over = nx < lo + 6 || nx > hi - 6 || ny < 10 || ny > g.H - 12;
      ang += (over ? held(turnTo(ang, Math.atan2(g.H / 2 - y, (lo + hi) / 2 - x)), -TURN, TURN) * 0.8 : bend) + gauss() * WANDER * 0.8;
      const st = Math.min(STEP * between(0.6, 0.95), Math.max(3, len / 4)); x += Math.cos(ang) * st; y += Math.sin(ang) * st; got += st; pts.push({ x, y });
    }
    return smooth(pts);
  };
  // of a few ways it could go, the one that shows most; not one that curls up on itself, or runs out of the window
  const best = (n: number, bend: number, way: () => Pt[]): { pts: Pt[]; worth: number } => {
    let top: Pt[] = [], most = -Infinity;
    for (let k = 0; k < n; k++) {
      const q = way(), h0 = Math.atan2(q[Math.min(8, q.length - 1)].y - q[0].y, q[Math.min(8, q.length - 1)].x - q[0].x); let len = 0, h = h0, sum = 0, curl = 0;
      for (let i = 1; i < q.length; i++) { const a = Math.atan2(q[i].y - q[i - 1].y, q[i].x - q[i - 1].x); sum += turnTo(h, a); h = a; curl = Math.max(curl, Math.abs(sum)); if (!hid(q[i].x) && q[i].x > 4 && q[i].x < g.W - 4) len += (q[i].y > 14 && q[i].y < g.H - 14 ? 1 : -3) * Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y); }
      const worth = curl > bend * DEG ? len * 0.3 : len; if (worth > most) { most = worth; top = q; }
    }
    return { pts: top, worth: most };
  };
  const stems: Stem[] = [];
  const put = (pts: Pt[], kind: Kind, w0: number, when: { parent?: number; joinAt?: number; from: number; to: number; dips?: number; fade: number; /** no dip before this share of it */ clear?: number }): number => {
    const arc = arcOf(pts), total = arc[arc.length - 1], paid = [0], seen = [0], first = when.clear ?? 0.16, n = when.dips ?? 0;
    const dips = Array.from({ length: n }, (_, i): readonly [number, number, number] => [total * between(first + ((0.78 - first) * i) / n, first + ((0.78 - first) * (i + 0.8)) / n), between(46, 120) * tall, between(0.5, 0.88)]);
    const s: Stem = { pts, arc, total, paid, cost: 0, seen, kind, w0, fade: when.fade, dips, wave: [rng() * 6.3, rng() * 6.3], parent: when.parent ?? -1, joinAt: when.joinAt ?? 0, from: when.from, to: when.to, under: null };
    if (kind === 'runner') { const a0 = pts.findIndex((q, i) => i > 0 && hid(q.x)), a1 = a0 < 0 ? -1 : pts.findIndex((q, i) => i > a0 && !hid(q.x)); if (a0 > 0) s.under = [arc[a0], a1 < 0 ? total : arc[a1]]; }
    for (let i = 1; i < pts.length; i++) { const under = hid((pts[i].x + pts[i - 1].x) / 2), d = arc[i] - arc[i - 1], m = (arc[i] + arc[i - 1]) / 2; paid.push(paid[i - 1] + d * (under ? HIDDEN : 1)); seen.push(seen[i - 1] + (under ? 0 : d * inkAt(s, m) * Math.min(1, widthAt(s, m)))); }
    s.cost = paid[paid.length - 1];
    return stems.push(s) - 1;
  };
  const headAt = (s: Stem, len: number): number => { const p = pointAt(s, Math.max(0, len - 7)), q = pointAt(s, Math.min(s.total, len + 7)); return Math.atan2(q.y - p.y, q.x - p.x); };
  // when her words reach `a` px along a stem
  const whenAt = (s: Stem, a: number): number => s.from + (s.to - s.from) * slow(along(s.arc, s.paid, a) / Math.max(1e-6, s.cost));
  // a new stem leaves another at `a` px along it, no sooner than it has grown past it (`back`: out of a piece's other end)
  const leave = (of: number, a: number, want: number, lasts: number, back = false): { S: Pt; h: number; from: number; to: number } => { const s = stems[of], from = Math.max(want, whenAt(s, a) + 0.012); return { S: pointAt(s, a), h: headAt(s, a) + (back ? Math.PI : 0), from, to: Math.min(1, from + lasts) }; };
  const turnOff = (h: number, E: Pt, S0: Pt): number => { const d = turnTo(h, Math.atan2(E.y - S0.y, E.x - S0.x)); return h + Math.sign(d || 1) * held(Math.abs(d) * 0.7, 16 * DEG, 58 * DEG); };

  // WHERE IT BEGINS: under the page's edge, or at the piece that was left. It goes on the way it is going, up that side or down it, and never turns back on itself
  const side: -1 | 1 = before ? sideOf(pointAt(before.stems[before.stub.stem], (before.stub.a + before.stub.b) / 2).x) : coin(), far = -side as -1 | 1;
  let S: Pt, head: number, root = -1;
  if (before) {
    const { stem, a, b } = before.stub, was = before.stems[stem];
    root = put([pointAt(was, a), ...was.pts.filter((_, i) => was.arc[i] > a && was.arc[i] < b), pointAt(was, b)], 'piece', Math.max(2, widthAt(was, (a + b) / 2)), { from: 0, to: 0, fade: 0.72 });
    const at = stems[root].total * between(0.52, 0.66); S = pointAt(stems[root], at); head = headAt(stems[root], at); stems[root].joinAt = at;
  } else { S = { x: side < 0 ? g.sl + 10 : g.sr - 10, y: spot(side, 0, between(0.36, 0.64)).y }; head = (side < 0 ? Math.PI : 0) + side * coin() * between(10, 26) * DEG; }
  const v0 = S.y / g.H, lean = rng() < 0.5;
  const ways = [head, before ? head + Math.PI : 2 * (side < 0 ? Math.PI : 0) - head].map((h) => {   // (either way: out of the piece's one end or the other; up that side or down it)
    const up = Math.abs(Math.sin(h)) > 0.16 ? Math.sin(h) < 0 : v0 > 0.5, last = up ? held(v0 - 0.62, 0.06, v0) : held(v0 + 0.62, v0, 0.94), at = (t: number): number => v0 + (last - v0) * t;
    return { up, ...best(3, 115, () => walk(S, h, [spot(side, (lean ? 0.68 : 0.46) + between(-0.1, 0.1), at(0.32)), spot(side, (lean ? 0.34 : 0.76) + between(-0.1, 0.1), at(0.62)), spot(side, (lean ? 0.68 : 0.42) + between(-0.12, 0.12), at(1))], side)) };
  }), first = ways[0].worth >= ways[1].worth ? ways[0] : ways[1], up = first.up, turned = before !== null && first === ways[1];
  const main = put(first.pts, 'main', between(2.6, 3.4), { parent: root, joinAt: root < 0 ? 0 : stems[root].joinAt, from: 0, to: 0.6, fade: between(0.62, 0.74), dips: 1, clear: 0.5 });
  // where along a stem a new one can leave for `E` with the least turning: a root forks, it does not loop
  const forkAt = (of: number, lo: number, hi: number, E: (v: number) => Pt): { a: number; turn: number } => { const s = stems[of]; let a = s.total * (lo + hi) / 2, turn = Infinity; for (let n = 0; n <= 12; n++) { const b = s.total * (lo + ((hi - lo) * n) / 12), q = pointAt(s, b), e = E(q.y / g.H), t = Math.abs(turnTo(headAt(s, b), Math.atan2(e.y - q.y, e.x - q.x))) + rng() * 0.25; if (t < turn) { turn = t; a = b; } } return { a, turn }; };
  // and another the other way along the same side: out of the piece's other end, or from low on the first
  const other = ((): number => {
    const of = before ? root : main, a = stems[of].total * (before ? (turned ? between(0.68, 0.8) : between(0.3, 0.44)) : between(0.16, 0.26)), L = leave(of, a, ALONE + 0.01, between(0.4, 0.5), before !== null && !turned), v = L.S.y / g.H, e = up ? held(v + between(0.3, 0.5), v, 0.94) : held(v - between(0.3, 0.5), 0.06, v);
    return put(best(4, 125, () => walk(L.S, turnOff(L.h, spot(side, 0.7, v + (e - v) * 0.3), L.S), [spot(side, between(0.5, 0.82), v + (e - v) * 0.5), spot(side, between(0.35, 0.7), e)], side)).pts, 'main', between(1.5, 2.3), { parent: of, joinAt: a, from: L.from, to: L.to, fade: between(0.54, 0.68), dips: 1 });
  })();
  // TWO RUNNERS, behind her page to the other side: one goes up there and one down. The second leaves the strip well away from where the first did
  const gone: number[] = [];
  const run = (from: number[], lo: number, hi: number, want: number, lasts: number, rise: boolean, w: number): number => {
    const tries = from.flatMap((of) => [-1, 1].map((d) => { const shore = (v: number): Pt => spot(side, -0.3, held(v + d * 0.1, 0.08, 0.92)), { a, turn } = forkAt(of, lo, hi, shore), v = held(pointAt(stems[of], a).y / g.H + d * 0.07, 0.06, 0.94); return { of, a, v, bad: turn + (gone.length ? 6 * Math.max(0, 0.3 - Math.abs(v - gone[0])) : 0) }; }));
    const { of, a, v } = tries.reduce((x, y) => (y.bad < x.bad ? y : x)), L = leave(of, a, want, lasts), near = spot(side, 0, v); gone.push(v);
    const path = (): Pt[] => { const y1 = held(v + between(-0.12, 0.12), 0.12, 0.88), y2 = held(y1 + (rise ? -1 : 1) * between(0.3, 0.6), 0.07, 0.93), edge = spot(far, 0, y1); return walk(L.S, turnOff(L.h, near, L.S), [near, { x: (g.pl + g.pr) / 2, y: (near.y + edge.y) / 2 + between(-0.06, 0.06) * g.H }, edge, spot(far, between(0.36, 0.56), y1 + (y2 - y1) * 0.3), spot(far, between(0.3, 0.6), y1 + (y2 - y1) * 0.66), spot(far, between(0.5, 0.8), y2)]); };
    return put(best(5, 140, path).pts, 'runner', w, { parent: of, joinAt: a, from: L.from, to: L.to, fade: between(0.6, 0.76), dips: 2 });
  };
  const rise = rng() < 0.5, one = run(before ? [root, main] : [main], before ? 0.3 : 0.24, before ? 0.66 : 0.56, between(0.28, 0.34), between(0.54, 0.62), rise, between(2.4, 3.2));
  run([main, other], 0.2, 0.72, between(0.4, 0.48), between(0.46, 0.54), !rise, between(1.7, 2.5));
  // THE SHOOTS: one at a time, from any stem that is there by then, each at its own pace. Most are thin; now and then one is not
  const wide = Math.floor(rng() * 5), count = 7 + more * 2, shows = (s: Stem, a: number): boolean => { const q = pointAt(s, a); return !hid(q.x) && q.x > Math.min(strip(-1)[1], g.rail) && q.x < g.W - 8 && q.y > 20 && q.y < g.H - 20; };
  for (let n = 0, tries = 0; n < count && tries < count * 12; tries++) {
    const want = ALONE + 0.02 + 0.62 * ((n + rng()) / count), there = stems.map((_, i) => i).filter((i) => stems[i].kind !== 'hair' && stems[i].kind !== 'piece' && stems[i].from < want - 0.03), runners = there.filter((i) => stems[i].kind === 'runner'), over = want > 0.48 && runners.length > 0 && rng() < 0.7, pool = over ? runners : there;
    const of = pool[Math.floor(rng() * pool.length)] ?? main, s = stems[of], a = s.total * (over ? between(0.4, 0.86) : between(0.08, 0.72)); if (!shows(s, a) || inkAt(s, a) < 0.35 || (over && sideOf(pointAt(s, a).x) !== far)) continue;
    if (stems.some((q) => q.parent === of && q.kind !== 'hair' && Math.abs(q.joinAt - a) < 34 * tall)) continue;
    const big = n % 9 === wide && widthAt(s, a) > 1.5, w = big ? between(2.9, 3.9) : held(Math.exp(Math.log(1.05) + 0.4 * gauss()), 0.6, Math.min(2.1, Math.max(0.7, widthAt(s, a) * 1.1))), sd = coin(), len = held(Math.exp(Math.log(big ? 300 : 175) + 0.42 * gauss()), 70, 430) * tall;
    const L = leave(of, a, want, between(0.12, 0.36)); if (L.from > 0.94) continue;
    put(stray(L.S, L.h + sd * between(24, 58) * DEG, len, -sd * between(0.3, 1.9) * DEG), 'shoot', w, { parent: of, joinAt: a, from: L.from, to: L.to, fade: between(0.3, 0.55), dips: len > 240 * tall ? 1 : 0 }); n++;
  }
  // and the hairs a root has: in little companies, leaning the way it goes
  for (let i = 0, n = stems.length; i < n; i++) {
    const s = stems[i]; for (let a = between(26, 90) * tall; a < s.total * 0.84; a += (rng() < 0.45 ? between(12, 30) : between(80, 230)) * tall) {
      if (!shows(s, a) || inkAt(s, a) < 0.3) continue;
      const sd = coin(), from = s.kind === 'piece' ? 0 : Math.min(0.98, whenAt(s, a) + between(0.01, 0.05));
      put(stray(pointAt(s, a), headAt(s, a) + sd * between(22, 58) * DEG, held(Math.exp(Math.log(21) + 0.55 * gauss()), 10, 64) * tall, sd * between(-7, 5) * DEG), 'hair', between(0.45, 0.8), { parent: i, joinAt: a, from, to: s.kind === 'piece' ? 0 : Math.min(1, from + 0.05), fade: 0.3 });
    }
  }
  // WHAT STAYS at the goal: a hand's breadth of the first runner, out on the far side, where it stands well out of the soil
  const r = stems[one], long = 175 * tall, out = r.arc.find((a) => { const q = pointAt(r, a); return a > 30 && sideOf(q.x) === far && !hid(q.x); }) ?? r.total * 0.6;
  let stays = Math.max(0, Math.min(out, r.total - long)), most = -1; for (let a = out + 10; a + long < r.total; a += 10) { let k = 0; for (let b = 0; b <= 6; b++) { const at = a + (long * b) / 6; k += hid(pointAt(r, at).x) ? 0 : inkAt(r, at) + 0.15; } if (k > most + 0.05) { most = k; stays = a; } }   // (never behind her page: on a small screen the runner has little way left once it is out)
  // ITS CLOCK: each hundredth of her words grows its share of what can be seen. One shoot alone for the first quarter, evenly; from there on mostly so, and partly by the stems' own times, so that it swells and slackens a little
  const show = (q: number): number => reachedBy(stems, q).reduce((sum, a, i) => sum + along(stems[i].arc, stems[i].seen, a), 0);
  const N = 200, V = Array.from({ length: N + 1 }, (_, i) => show(i / N)), quarter = Math.round(N * ALONE), pace = [0];
  for (let i = 1, j = 0; i <= 100; i++) {
    const p = i / 100, early = p <= ALONE, a = early ? V[0] : V[quarter], b = early ? V[quarter] : V[N], t = early ? p / ALONE : (p - ALONE) / (1 - ALONE), want = (k: number): number => { const own = early ? (k / N) / ALONE : (k / N - ALONE) / (1 - ALONE), sees = b > a ? (V[k] - a) / (b - a) : own; return early ? sees * 0.9 + own * 0.1 : sees * 0.72 + own * 0.28; };
    j = Math.max(j, early ? 0 : quarter); while (j < N && want(j) < t) j++;
    const lo = Math.max(early ? 0 : quarter, j - 1), x = want(lo), y = want(j); pace.push(i === 100 ? 1 : (lo + (y > x ? held((t - x) / (y - x), 0, 1) * (j - lo) : j - lo)) / N);
  }
  const made: Lap = { stems, side, stub: { stem: one, a: stays, b: Math.min(r.total, stays + long) }, pace };
  if (kept.size > 12) kept.clear();
  kept.set(key, made);
  return made;
}
const kept = new Map<string, Lap>();

// a stem slows as it ends: how far along (0 to 1) at a share of its time, and back
const ease = (t: number): number => 1 - Math.pow(1 - t, 1.5), slow = (r: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, r)), 1 / 1.5);
const reachedBy = (stems: readonly Stem[], q: number): number[] => stems.map((s) => {
  if (s.to <= 0) return s.total;
  const t = Math.max(0, Math.min(1, (q - s.from) / Math.max(1e-6, s.to - s.from)));
  return t <= 0 ? 0 : t >= 1 ? s.total : along(s.paid, s.arc, ease(t) * s.cost);
});
/** How many px of each stem stand when her words have earned `p` (0 to 1) of the lap: each by its own clock, and all by the lap's. */
export function reaches(lap: Lap, p: number): number[] {
  const x = Math.max(0, Math.min(1, p)) * 100, i = Math.min(99, Math.floor(x));
  return reachedBy(lap.stems, lap.pace[i] + (lap.pace[i + 1] - lap.pace[i]) * (x - i));
}
