// THE RHIZOME, AS ON THE SPLASH (Nick, Dec 31: "the rhizome on Arbor is not the one I asked you to mimic from the new splash design ... a lovely fluid animation to it instead of the herky-jerky sort of mechanical-looking rhizome that I'm still seeing.
// Also, when a rhizome hits its goal, all but a small part of it should disappear, and the new rhizome begins growing out from that small piece that's been left behind and should grow, on average, toward the opposite side of the screen").
// This file is the SHAPE, pure: the splash's own hand (arbor2/splashRhizome.tsx: long steps, small turns, two passes of smoothing, one tapered stem, branches that leave at 25 to 45 degrees and keep a steady bend), set out on a room of 2000 by 1250.
//   lap 0        grows from the room's middle, out to every side
//   lap n        grows from the small piece lap n-1 left behind, which stands near one side: most of its stems cross to the other, one goes up, one down, one stays near
// Nothing here knows her page, a menu or a mode: the same seed draws the same rhizome whatever stands on the screen. Nothing is stored. fluidField.tsx grows it, in time.
import { hashSeed, mulberry32 } from '../store/rhizomeGrowth';

export type Pt = { x: number; y: number };
export interface Stem { pts: Pt[]; arc: number[]; total: number; w0: number; wEnd: number; level: 0 | 1 | 2; parent: number; joinU: number; from: number; to: number }
/** what a lap leaves behind: the end of one of its long stems and what grew on it (each stem from `at` of its own length), and the side it stands on (-1 left, 1 right) */
export interface Stub { stems: { i: number; at: number }[]; side: -1 | 1; main: number }
export interface Lap { stems: Stem[]; stub: Stub; side: -1 | 0 | 1 }

/** The room a lap is drawn in, and its middle. The screen's own room is laid over it, each side by its own measure. */
export const ROOM = { w: 2000, h: 1250, x: 1000, y: 520 };
const DEG = Math.PI / 180, STEP_MIN = 17, STEP_MAX = 25, MAX_TURN = 12 * DEG, WANDER = 3.6 * DEG;

export const arcOf = (p: Pt[]): number[] => { const a = [0]; for (let i = 1; i < p.length; i++) a.push(a[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return a; };
export function pointAt(s: Pick<Stem, 'pts' | 'arc' | 'total'>, len: number): Pt {
  const L = Math.max(0, Math.min(s.total, len)); let lo = 1, hi = s.arc.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (s.arc[m] < L) lo = m + 1; else hi = m; }
  const a = s.arc[lo - 1], b = s.arc[lo], u = b > a ? (L - a) / (b - a) : 0, p = s.pts[lo - 1], q = s.pts[lo];
  return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u };
}
export const widthAt = (s: Pick<Stem, 'w0' | 'wEnd' | 'total'>, a: number): number => s.wEnd + (s.w0 - s.wEnd) * Math.pow(Math.max(0, 1 - a / Math.max(1e-6, s.total)), 1.05);

/** A lap's rhizome. `more`: how many branches a long stem carries (a longer goal, more). */
export function growLap(seed: string, lap: number, more: number): Lap {
  const before = lap > 0 ? growLap(seed, lap - 1, more) : null, key = `${seed}|${lap}|${more}`, hit = kept.get(key);
  if (hit) return hit;
  const rng = mulberry32(hashSeed(`${seed}:fluid:${lap}`));
  const gauss = (): number => { const u = Math.max(rng(), 1e-9), v = rng(); return Math.max(-2.5, Math.min(2.5, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v))); };
  const turnTo = (p: number, q: number): number => { let d = q - p; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  // two passes of corner cutting, the ends kept: no joint is seen
  const smooth = (p: Pt[]): Pt[] => {
    for (let k = 0; k < 2 && p.length > 2; k++) {
      const q = [p[0]];
      for (let i = 0; i < p.length - 1; i++) { const m = p[i], n = p[i + 1]; q.push({ x: m.x * 0.75 + n.x * 0.25, y: m.y * 0.75 + n.y * 0.25 }, { x: m.x * 0.25 + n.x * 0.75, y: m.y * 0.25 + n.y * 0.75 }); }
      q.push(p[p.length - 1]); p = q;
    }
    return p;
  };
  const walkTo = (S: Pt, head: number, goals: Pt[]): Pt[] => {
    const pts = [{ ...S }]; let x = S.x, y = S.y, ang = head, g = 0, was = Infinity;
    for (let k = 0; k < 400; k++) {
      const G = goals[g], d = Math.hypot(G.x - x, G.y - y), last = g === goals.length - 1;
      // near enough, or already going past it: on to the next, or it ends there. It never turns hard to touch a point (a root has no hook at its tip)
      if (d < STEP_MAX * (last ? 1.1 : 3.4) || (d > was && d < 240)) { if (last) break; g++; was = Infinity; continue; }
      was = d;
      ang += Math.max(-MAX_TURN, Math.min(MAX_TURN, turnTo(ang, Math.atan2(G.y - y, G.x - x)))) * 0.55 + gauss() * WANDER * Math.min(1, d / 70);
      const st = STEP_MIN + (STEP_MAX - STEP_MIN) * rng(); x += Math.cos(ang) * st; y += Math.sin(ang) * st; pts.push({ x, y });
    }
    return smooth(pts);
  };
  const walkFree = (S: Pt, head: number, len: number, bend: number): Pt[] => {
    const pts = [{ ...S }]; let x = S.x, y = S.y, ang = head, got = 0;
    while (got < len) { ang += bend + gauss() * WANDER * 0.6; const st = (STEP_MIN + (STEP_MAX - STEP_MIN) * rng()) * 0.7; x += Math.cos(ang) * st; y += Math.sin(ang) * st; got += st; pts.push({ x, y }); }
    return smooth(pts);
  };
  const stems: Stem[] = [];
  const put = (pts: Pt[], w0: number, wEnd: number, level: 0 | 1 | 2, parent: number, joinU: number, from = 0, to = 1): number => { const arc = arcOf(pts); stems.push({ pts, arc, total: arc[arc.length - 1], w0, wEnd, level, parent, joinU, from, to }); return stems.length - 1; };
  const headAt = (s: Stem, len: number): number => { const p = pointAt(s, Math.max(0, len - 6)), q = pointAt(s, Math.min(s.total, len + 6)); return Math.atan2(q.y - p.y, q.x - p.x); };
  // a long stem bows one way and then, less, the other, as a root does: two points to pass, off the straight line
  const long = (S: Pt, head: number, E: Pt, w: number, when: { from?: number; to?: number; parent?: number; joinU?: number } = {}): number => {
    const dx = E.x - S.x, dy = E.y - S.y, d = Math.hypot(dx, dy), way = rng() < 0.5 ? -1 : 1, b1 = way * (0.09 + 0.1 * rng()) * d, b2 = -way * (0.02 + 0.08 * rng()) * d, u1 = 0.28 + 0.12 * rng(), u2 = 0.64 + 0.12 * rng();
    const off = (u: number, b: number): Pt => ({ x: S.x + dx * u - (dy / d) * b, y: Math.max(30, Math.min(ROOM.h - 30, S.y + dy * u + (dx / d) * b)) });
    return put(walkTo(S, head, d > 760 ? [off(u1, b1), off(u2, b2), E] : d > 360 ? [off(0.5, b1), E] : [E]), w, 1.25, 0, when.parent ?? -1, when.joinU ?? 0, when.from ?? 0, when.to ?? 1);
  };
  // a long stem that leaves another on its way: to the side its own end lies on
  const fork = (of: number, u: number, E: Pt): number => {
    const m = stems[of], at = u * m.total, S = pointAt(m, at), h = headAt(m, at), aim = turnTo(h, Math.atan2(E.y - S.y, E.x - S.x)), lean = Math.sign(aim || 1) * Math.max(14 * DEG, Math.min(46 * DEG, Math.abs(aim) * 0.7));
    return long(S, h + lean, E, Math.max(2.4, 0.84 * widthAt(m, at)), { parent: of, joinU: u });
  };
  const edge = (side: -1 | 1, y: number): Pt => ({ x: side < 0 ? 40 + 110 * rng() : ROOM.w - 40 - 110 * rng(), y: Math.max(36, Math.min(ROOM.h - 36, y)) });
  let side: -1 | 0 | 1 = 0;
  if (!before) {
    // out of the middle, to every side: two stems to the left, two to the right, and one each up and down; each of the four forks on its way
    const out = (deg: number, E: Pt, late: number): number => { const a = (deg + 12 * gauss()) * DEG; return long({ x: ROOM.x + Math.cos(a) * 8, y: ROOM.y + Math.sin(a) * 8 }, a, E, 5.4 + 0.8 * rng(), { from: late, to: 0.88 + late }); };
    const lu = out(200, edge(-1, 170 + 150 * rng()), 0), ld = out(160, edge(-1, 900 + 240 * rng()), 0.04), ru = out(-22, edge(1, 150 + 150 * rng()), 0.02), rd = out(24, edge(1, 930 + 230 * rng()), 0.06);
    out(-94, { x: 640 + 720 * rng(), y: 38 + 24 * rng() }, 0.08); out(90, { x: 560 + 880 * rng(), y: ROOM.h - 40 - 24 * rng() }, 0.1);
    fork(rng() < 0.5 ? lu : ld, 0.26 + 0.16 * rng(), edge(-1, 480 + 200 * rng())); fork(rng() < 0.5 ? ru : rd, 0.26 + 0.16 * rng(), edge(1, 470 + 220 * rng()));
  } else {
    // FROM THE PIECE LEFT BEHIND: it is drawn first and whole (from 0 to 0), and what is new leaves it where a root has its eyes
    side = (before.stub.side * -1) as -1 | 1;
    const was = before.stub;
    for (const { i, at } of was.stems) {
      const s = before.stems[i], from = at * s.total, pts = [pointAt(s, from), ...s.pts.filter((_, k) => s.arc[k] > from + 0.5)], n = put(pts, i === was.main ? 4.8 : s.w0, s.wEnd, s.level, -1, 0, 0, 0);   // (the piece itself thickens: it is the root now; the change is made under the flash)
      if (i !== was.main) stems[n].level = 1;
    }
    // TWO TRUNKS CROSS to the far side, high and low, and fork on their way; one shoot stays near, going the other way up or down
    const root = stems[0], far = side as -1 | 1, back = headAt(root, 6) + Math.PI, high = root.pts[0].y < ROOM.h / 2;   // back: the way it came, toward the middle
    const leave = (u: number, E: Pt, w: number, late: number): number => { const S = pointAt(root, u * root.total), aim = turnTo(back, Math.atan2(E.y - S.y, E.x - S.x)); return long(S, back + aim * 0.45, E, w, { from: late, to: Math.min(1, 0.9 + late) }); };
    const up = leave(0, edge(far, 120 + 190 * rng()), 5.3, 0), down = leave(0.1 + 0.1 * rng(), edge(far, 930 + 220 * rng()), 5, 0.04);
    leave(0.34 + 0.2 * rng(), { x: ROOM.w / 2 - far * (470 + 330 * rng()), y: high ? ROOM.h - 60 - 90 * rng() : 50 + 90 * rng() }, 4.2, 0.1);
    fork(up, 0.3 + 0.12 * rng(), edge(far, 400 + 130 * rng())); fork(down, 0.24 + 0.14 * rng(), edge(far, 640 + 130 * rng()));
    fork(up, 0.14 + 0.1 * rng(), { x: ROOM.w / 2 + far * (120 + 420 * rng()), y: 38 + 24 * rng() }); fork(down, 0.16 + 0.1 * rng(), { x: ROOM.w / 2 + far * (80 + 420 * rng()), y: ROOM.h - 42 - 24 * rng() });
  }
  const mains = stems.map((_, i) => i).filter((i) => stems[i].level === 0 && stems[i].to > 0);
  for (const i of mains) {
    const m = stems[i], nb = m.total > 620 ? more : Math.max(2, more - 2), first = Math.floor(rng() * 2);
    for (let k = 0; k < nb; k++) {
      const u = 0.2 + 0.68 * ((k + 0.25 + 0.5 * rng()) / nb), at = u * m.total, sd = (k + first) % 2 ? -1 : 1, head = headAt(m, at) + sd * (24 + 20 * rng()) * DEG, bend = -sd * (0.9 + 1.5 * rng()) * DEG;
      const b = put(walkFree(pointAt(m, at), head, 120 + 210 * rng(), bend), Math.max(1.5, 0.64 * widthAt(m, at)), 0.95, 1, i, u), bs = stems[b];
      for (let j = 0; j < (bs.total > 190 ? 2 : 1); j++) {   // it forks once or twice
        const u2 = 0.34 + 0.32 * j + 0.12 * rng(), at2 = u2 * bs.total, s2 = (j + k) % 2 ? 1 : -1;
        put(walkFree(pointAt(bs, at2), headAt(bs, at2) + s2 * (20 + 20 * rng()) * DEG, bs.total * (0.34 + 0.24 * rng()), -s2 * 1.1 * DEG), Math.max(1.1, 0.64 * widthAt(bs, at2)), 0.75, 2, b, u2);
      }
    }
  }
  // WHAT STAYS: the last seventh or so of one long stem that ended at a side (the far one, after the first), with whatever grew on that part of it
  const ends = mains.filter((i) => { const e = stems[i].pts[stems[i].pts.length - 1]; return side === 0 ? e.x < 220 || e.x > ROOM.w - 220 : side < 0 ? e.x < 220 : e.x > ROOM.w - 220; });
  const main = ends[Math.floor(rng() * ends.length)] ?? mains[0], M = stems[main], at = Math.max(0.55, 1 - 210 / M.total);
  const on = stems.map((s, i) => ({ s, i })).filter(({ s }) => s.parent === main && s.joinU > at + 0.02).map(({ i }) => i), then = stems.map((s, i) => ({ s, i })).filter(({ s }) => on.includes(s.parent)).map(({ i }) => i);
  const stub: Stub = { main, side: M.pts[M.pts.length - 1].x < ROOM.w / 2 ? -1 : 1, stems: [{ i: main, at }, ...[...on, ...then].map((i) => ({ i, at: 0 }))] };
  const made: Lap = { stems, stub, side };
  if (kept.size > 24) kept.clear();
  kept.set(key, made);
  return made;
}
const kept = new Map<string, Lap>();

/** How far along its own length each stem stands when the lap is at `p` (0 to 1). A long stem by its own stretch of the lap, slowing as it ends; a branch as its parent's tip passes the place it leaves from. */
export function reaches(lap: Lap, p: number): number[] {
  const r: number[] = [];
  lap.stems.forEach((s, i) => {
    if (s.to <= 0) { r[i] = 1; return; }
    if (s.parent < 0) { const t = Math.max(0, Math.min(1, (p - s.from) / Math.max(1e-6, s.to - s.from))); r[i] = 1 - Math.pow(1 - t, 2); return; }
    r[i] = Math.max(0, Math.min(1, (r[s.parent] - s.joinU) / Math.max(1e-6, 1 - s.joinU)));
  });
  return r;
}
