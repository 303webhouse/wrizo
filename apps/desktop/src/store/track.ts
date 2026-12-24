// TRACK CHANGES: THE KEPT COPY, AND THE COMPARING (TRUST; Nick's yes, Dec 24, 1:54 pm: "a copy of that Page's words as they stood when she turned it on or last pressed Accept, and that day's date"; the plan:
// reports/TRUST-track-changes-plan-dec24.md). Her words stay her words. A copy is kept beside them (pageSettings.track), and what changed is worked out by comparing the two, so nothing watches her keys and
// no record can go wrong: undo, paste, dictation, Rename Everywhere and her other device all show by themselves. Pure: no store, no screen, the time handed in.
//   THE DAY ALONE is kept with it, never a time and no counter (Fable, Dec 24, 2:40 pm: Nick's yes says "that day's date"). Between two devices the copy of the Page's record that wins keeps its own, whole.
//   OFF leaves an empty mark ({}), so that a copy which still holds the words cannot put them back onto the winner.
//   A SPLIT cuts the copy where the words are cut; a JOIN joins it. A SAVED DEFAULT carries none. It goes to no AI, no reader, no export and no count.

export interface Track { /** the day she turned it on or last accepted, YYYY-MM-DD */ at?: string; /** her words as they stood; absent: she turned it off */ words?: string }
/** One change. `text`: what was taken out (or, added, what came in); `now`: what stands there instead. `from`/`to`: in her words; `keptFrom`/`keptTo`: in the kept copy. */
export interface Change { kind: 'added' | 'removed' | 'changed'; text: string; now?: string; from: number; to: number; keptFrom: number; keptTo: number }

/** Past this it is not turned on, and says so: the copy is never more than the words, and her typing is never refused for it. */
export const TRACK_MAX = 600000;

type Settings = Record<string, unknown>;
const stored = (ps: unknown): Track | null => {
  const t = ps && typeof ps === 'object' ? (ps as Settings).track : undefined;
  return t && typeof t === 'object' ? (t as Track) : null;
};
/** The copy, where Track Changes is on. */
export const readTrack = (ps: unknown): { at: string; words: string } | null => { const t = stored(ps); return t && typeof t.words === 'string' && typeof t.at === 'string' ? { at: t.at, words: t.words } : null; };
export const turnOn = <S extends object>(ps: S, words: string, day: string): S & { track: Track } => ({ ...ps, track: { at: day, words } });
export const turnOff = <S extends object>(ps: S): S & { track: Track } => ({ ...ps, track: {} });
export function withoutTrack<S extends object>(ps: S): S {
  if (!('track' in ps)) return ps;
  const { track, ...rest } = ps as S & { track?: unknown }; void track;
  return rest as unknown as S;
}

/** What a winning copy of a Page takes from the other: only a copy it never heard of, so that turning it on is not lost to her typing on another device. What it holds itself, on or off, stands. Null: nothing. */
export function carryTrack<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  if (winner.purgedAt || stored(winner.pageSettings)) return null;
  const theirs = stored(other.pageSettings);
  return theirs ? { ...((winner.pageSettings ?? other.pageSettings) as S), track: theirs } : null;
}

// ---- the comparing --------------------------------------------------------------------------------------------------------------

interface Hunk { a0: number; a1: number; b0: number; b1: number }
const LIMIT = 4000;   // past this many differences in one stretch it is said as one change: a rewrite is a rewrite

/** Where two lists differ (Myers' shortest edit), after their common head and tail. */
function diff(a: readonly string[], b: readonly string[]): Hunk[] {
  let p = 0, s = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p += 1;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s += 1;
  const N = a.length - p - s, M = b.length - p - s;
  if (!N && !M) return [];
  const all = [{ a0: p, a1: p + N, b0: p, b1: p + M }];
  if (!N || !M) return all;
  const max = Math.min(N + M, LIMIT), v = new Int32Array(2 * max + 3), off = max + 1, trace: Int32Array[] = [];
  let found = -1;
  for (let d = 0; d <= max && found < 0; d += 1) {
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1]! < v[off + k + 1]!) ? v[off + k + 1]! : v[off + k - 1]! + 1;
      let y = x - k;
      while (x < N && y < M && a[p + x] === b[p + y]) { x += 1; y += 1; }
      v[off + k] = x;
      if (x >= N && y >= M) { found = d; break; }
    }
    trace.push(v.slice(off - d, off + d + 1));
  }
  if (found < 0) return all;
  const same: [number, number][] = [];
  let x = N, y = M;
  for (let d = found; d > 0; d -= 1) {
    const prev = trace[d - 1]!, at = (k: number) => prev[k + d - 1]!, k = x - y;
    const down = k === -d || (k !== d && at(k - 1) < at(k + 1));
    const pk = down ? k + 1 : k - 1, px = at(pk), sx = down ? px : px + 1;
    while (x > sx && y > sx - k) { x -= 1; y -= 1; same.push([x, y]); }
    x = px;
    y = px - pk;
  }
  while (x > 0 && y > 0) { x -= 1; y -= 1; same.push([x, y]); }
  const out: Hunk[] = [];
  let i = 0, j = 0;
  for (const [mx, my] of same.reverse().concat([[N, M]])) {
    if (mx > i || my > j) out.push({ a0: p + i, a1: p + mx, b0: p + j, b1: p + my });
    i = mx + 1;
    j = my + 1;
  }
  return out;
}

const lines = (s: string): string[] => s.match(/[^\n]*\n|[^\n]+/g) ?? [];
const tokens = (s: string): string[] => s.match(/\s+|[\p{L}\p{M}\p{N}'’]+|[^\s\p{L}\p{M}\p{N}]/gu) ?? [];
const starts = (parts: readonly string[], from: number): number[] => { const at = [from]; for (const p of parts) at.push(at[at.length - 1]! + p.length); return at; };

/** The stretches that differ, as places in the two texts: line by line first, then word by word inside the lines that differ. */
function spans(kept: string, now: string): Hunk[] {
  const A = lines(kept), B = lines(now), atA = starts(A, 0), atB = starts(B, 0), out: Hunk[] = [];
  for (const h of diff(A, B)) {
    const a0 = atA[h.a0]!, a1 = atA[h.a1]!, b0 = atB[h.b0]!, b1 = atB[h.b1]!;
    if (a0 === a1 || b0 === b1) { out.push({ a0, a1, b0, b1 }); continue; }
    const wa = tokens(kept.slice(a0, a1)), wb = tokens(now.slice(b0, b1)), pa = starts(wa, a0), pb = starts(wb, b0);
    for (const w of diff(wa, wb)) out.push({ a0: pa[w.a0]!, a1: pa[w.a1]!, b0: pb[w.b0]!, b1: pb[w.b1]! });
  }
  // typed over: two replacements with only a space, or one little word, between them are one change to her
  const joined: Hunk[] = [];
  for (const h of out) {
    const last = joined[joined.length - 1], gap = last ? kept.slice(last.a1, h.a0) : '';
    const both = !!last && last.a1 > last.a0 && last.b1 > last.b0 && h.a1 > h.a0 && h.b1 > h.b0;
    if (last && !gap.includes('\n') && (/^\s*$/.test(gap) || (both && /^\s*\p{L}{1,3}\s*$/u.test(gap)))) { last.a1 = h.a1; last.b1 = h.b1; } else joined.push({ ...h });
  }
  return joined;
}

export function changesOf(kept: string, now: string): Change[] {
  return spans(kept, now).map((h) => {
    const was = kept.slice(h.a0, h.a1), is = now.slice(h.b0, h.b1);
    return { kind: !was ? 'added' : !is ? 'removed' : 'changed', text: was || is, ...(was && is ? { now: is } : {}), from: h.b0, to: h.b1, keptFrom: h.a0, keptTo: h.a1 };
  });
}

// Accept takes what stands now into the copy; Give Back and Take Out put the copy's stretch back into her words. One change at a time, and the same two lines serve all three kinds.
export const accept = (kept: string, now: string, c: Change): string => kept.slice(0, c.keptFrom) + now.slice(c.from, c.to) + kept.slice(c.keptTo);
export const giveBack = (kept: string, now: string, c: Change): string => now.slice(0, c.from) + kept.slice(c.keptFrom, c.keptTo) + now.slice(c.to);
export const takeOut = giveBack;

// ---- a Section's split and join ----------------------------------------------------------------------------------------------------

/** The place in the kept copy that answers to a place in her words. */
function keptAt(kept: string, now: string, at: number): number {
  let shift = 0;
  for (const h of spans(kept, now)) {
    if (h.b0 >= at) break;
    if (h.b1 > at) return h.a0;
    shift = h.a1 - h.b1;
  }
  return at + shift;
}

export function splitTrack<S extends object>(ps: S, now: string, at: number, cut: (kept: string, k: number) => { head: string; tail: string } = (s, k) => ({ head: s.slice(0, k), tail: s.slice(k) })): { head: S; tail: S } {
  const t = readTrack(ps);
  if (!t) return { head: ps, tail: withoutTrack(ps) };
  const halves = cut(t.words, keptAt(t.words, now, at));
  return { head: { ...ps, track: { at: t.at, words: halves.head } }, tail: { ...withoutTrack(ps), track: { at: t.at, words: halves.tail } } as S };
}

/** The joined Section's copy; null where neither half was tracked. An untracked half is as it stands, so nothing new shows in it. */
export function joinTrack(abovePs: unknown, above: string, belowPs: unknown, below: string, join: (a: string, b: string) => string = (a, b) => a + b): { track: Track } | null {
  const a = readTrack(abovePs), b = readTrack(belowPs);
  if (!a && !b) return null;
  return { track: { at: a && b ? (a.at > b.at ? a.at : b.at) : (a ?? b)!.at, words: join(a?.words ?? above, b?.words ?? below) } };
}
