// TRACK CHANGES: THE KEPT COPY, AND THE COMPARING (TRUST; Nick's yes, Dec 24, 1:54 pm: "a copy of that Page's words as they stood when she turned it on or last pressed Accept, and that day's date"; the plan:
// reports/TRUST-track-changes-plan-dec24.md). Her words stay her words. A copy is kept beside them (pageSettings.track), and what changed is worked out by comparing the two, so nothing watches her keys and
// no record can go wrong: undo, paste, dictation, Rename Everywhere and her other device all show by themselves. Pure: no store, no screen, the time handed in.
//   THE DAY ALONE is kept with it, never a time and no counter (Fable, Dec 24, 2:40 pm: Nick's yes says "that day's date"). Between two devices the copy of the Page's record that wins keeps its own, whole.
//   OFF leaves an empty mark ({}), so that a copy which still holds the words cannot put them back onto the winner.
//   A SPLIT cuts the copy where the words are cut; a JOIN joins it. A SAVED DEFAULT carries none. It goes to no AI, no reader, no export and no count.

import { closeMark, readEscapes, readLead, readMarks } from './markRuns';
// a curled mark read as the straight one: Track Changes sees no change where only a mark curled (kept here: this file is loaded alone by its checks)
const unCurl = (s: string): string => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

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

// HER WORDS WITHOUT THEIR MARKS (EXPORT's find, Dec 24: a bolded word gave two rows reading "**"): a style, a list's mark, a heading, a paragraph broken or joined is no change. The comparing reads this,
// and every place it finds is carried back to the stored words, a mark going with its words.
interface Run { open: number; content: number; close: number; end: number }
interface Bare { src: string; text: string; /** where each letter stands in the stored words; one more, for the end */ at: number[]; runs: Run[] }
function bare(src: string): Bare {
  let text = '', start = 0;
  const at: number[] = [], runs: Run[] = [];
  for (const line of src.split('\n')) {
    const lead = readLead(line, { headings: true, numbers: true, lists: true }).length, rest = line.slice(lead), base = start + lead, hide = new Set<number>(readEscapes(rest));
    for (const r of readMarks(rest)) {
      const close = closeMark(r);
      for (let k = 0; k < r.mark.length; k += 1) hide.add(r.open + k);
      for (let k = 0; k < close.length; k += 1) hide.add(r.close + k);
      runs.push({ open: base + r.open, content: base + r.open + r.mark.length, close: base + r.close, end: base + r.close + close.length });
    }
    for (let i = 0; i < rest.length; i += 1) if (!hide.has(i)) { text += rest[i]; at.push(base + i); }
    start += line.length;
    if (start < src.length) { text += '\n'; at.push(start); start += 1; }
  }
  at.push(src.length);
  return { src, text, at, runs };
}
const lineStart = (src: string, x: number): number => (x <= 0 ? 0 : src.lastIndexOf('\n', x - 1) + 1);
/** A stretch of the bare words as a stretch of the stored ones. Equal ends: a place. `whole`: whole lines, their list and heading marks with them. */
function inSource(b: Bare, p0: number, p1: number, whole: boolean): [number, number] {
  if (whole) { const from = lineStart(b.src, b.at[p0]!); return [from, p1 > p0 ? (p1 >= b.text.length ? b.src.length : lineStart(b.src, b.at[p1]!)) : from]; }
  if (p1 === p0) {
    // before the next letter, and before any mark that opens there
    let x = b.at[p0]!;
    for (let r = b.runs.find((u) => u.content === x); r; r = b.runs.find((u) => u.content === x)) x = r.open;
    return [x, x];
  }
  let from = b.at[p0]!, to = b.at[p1 - 1]! + 1;
  for (let grew = true; grew;) {
    grew = false;
    for (const r of b.runs) if (r.content >= from && r.close <= to && (r.open < from || r.end > to)) { from = Math.min(from, r.open); to = Math.max(to, r.end); grew = true; }
  }
  return [from, to];
}
const wholeLines = (t: string, p0: number, p1: number): boolean => p1 > p0 && (p0 === 0 || t[p0 - 1] === '\n') && t[p1 - 1] === '\n';
/** A place between two lines: where whole lines came in, or went. */
const betweenLines = (t: string, p0: number, p1: number): boolean => p1 === p0 && (p0 === 0 || t[p0 - 1] === '\n');

const lines = (s: string): string[] => s.match(/[^\n]*\n|[^\n]+/g) ?? [];
const tokens = (s: string): string[] => s.match(/\s+|[\p{L}\p{M}\p{N}'’]+|[^\s\p{L}\p{M}\p{N}]/gu) ?? [];
const starts = (parts: readonly string[], from: number): number[] => { const at = [from]; for (const p of parts) at.push(at[at.length - 1]! + p.length); return at; };
const spaced = (s: string): string => s.replace(/\s+/g, ' ');

const word = (t: string | undefined): boolean => !!t && /[\p{L}\p{N}]/u.test(t);
/** A stretch that came in or went out begins at a word: ". The chairs sat" is said as "The chairs sat." (the same change, begun where a reader begins it). */
function wordFirst(hunks: Hunk[], a: readonly string[], b: readonly string[]): Hunk[] {
  return hunks.map((h, i) => {
    const next = hunks[i + 1], added = h.a0 === h.a1, removed = h.b0 === h.b1;
    if (added === removed) return h;
    const out = { ...h }, own = added ? b : a;
    let [from, to] = added ? [out.b0, out.b1] : [out.a0, out.a1];
    while (!word(own[from]) && to < own.length && own[from] === own[to] && (!next || (out.a1 < next.a0 && out.b1 < next.b0))) { out.a0 += 1; out.a1 += 1; out.b0 += 1; out.b1 += 1; from += 1; to += 1; }
    return out;
  });
}

/** The longest run of lines that stand once in each and go forward in both (patience), by what `key` reads of a line. */
function fixed(a: readonly string[], b: readonly string[], a0: number, a1: number, b0: number, b1: number, key: (line: string) => string): [number, number][] {
  const once = (list: readonly string[], from: number, to: number) => { const at = new Map<string, number>(); for (let i = from; i < to; i += 1) { const k = key(list[i]!); if (k) at.set(k, at.has(k) ? -1 : i); } return at; };
  const inB = once(b, b0, b1), pairs: [number, number][] = [];
  for (const [k, i] of once(a, a0, a1)) { const j = inB.get(k); if (i >= 0 && j !== undefined && j >= 0) pairs.push([i, j]); }
  if (!pairs.length) return pairs;
  pairs.sort((x, y) => x[0] - y[0]);
  const tail: number[] = [], back: number[] = [];
  pairs.forEach((p, n) => { let lo = 0, hi = tail.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (pairs[tail[mid]!]![1] < p[1]) lo = mid + 1; else hi = mid; } back[n] = lo ? tail[lo - 1]! : -1; tail[lo] = n; });
  const chain: [number, number][] = [];
  for (let n = tail[tail.length - 1]!; n >= 0; n = back[n]!) chain.push(pairs[n]!);
  return chain.reverse();
}
const whole = (line: string): string => line;
const head = (line: string): string => (line.length >= 24 ? line.slice(0, 24) : '');   // how a line begins: a change seldom stands there

/** Which stretches of lines to read word by word. A long book much changed is walked in short stretches: from the lines that are as they were; then from the lines that begin as they did; then line for line
 *  where the two have as many. The shortest-edit search only ever sees a short stretch, so two thousand changes stay two thousand. */
function byLines(a: readonly string[], b: readonly string[], a0 = 0, a1 = a.length, b0 = 0, b1 = b.length): Hunk[] {
  while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) { a0 += 1; b0 += 1; }
  while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) { a1 -= 1; b1 -= 1; }
  if (a0 === a1 && b0 === b1) return [];
  if (a0 === a1 || b0 === b1) return [{ a0, a1, b0, b1 }];
  for (const key of [whole, head]) {
    const at = fixed(a, b, a0, a1, b0, b1, key);
    if (!at.length) continue;
    const out: Hunk[] = [];
    let i = a0, j = b0;
    for (const [x, y] of at) {
      out.push(...byLines(a, b, i, x, j, y));
      if (a[x] !== b[y]) out.push({ a0: x, a1: x + 1, b0: y, b1: y + 1 });
      i = x + 1;
      j = y + 1;
    }
    out.push(...byLines(a, b, i, a1, j, b1));
    return out;
  }
  if (a1 - a0 === b1 - b0) return Array.from({ length: a1 - a0 }, (_, n) => ({ a0: a0 + n, a1: a0 + n + 1, b0: b0 + n, b1: b0 + n + 1 }));
  return diff(a.slice(a0, a1), b.slice(b0, b1)).map((h) => ({ a0: a0 + h.a0, a1: a0 + h.a1, b0: b0 + h.b0, b1: b0 + h.b1 }));
}

/** A LINE CUT IN TWO, OR TWO MADE ONE, IS READ AS ONE STRETCH (Fable, Dec 24). byLines pairs lines by how they begin, so what she cut off a line, or took into it, stands beside the pair as lines come or gone; read
 *  apart, a break alone was a change, and Put Back said the first half twice. So lines come or gone that touch a changed pair go with it, and stretches side by side that differ only in their breaks are none. */
function together(hunks: readonly Hunk[], a: readonly string[], b: readonly string[]): Hunk[] {
  const out: Hunk[] = [], read = (list: readonly string[], from: number, to: number): string => spaced(list.slice(from, to).join('\n')).trim();
  for (let i = 0; i < hunks.length;) {
    let j = i + 1;
    while (j < hunks.length && hunks[j]!.a0 === hunks[j - 1]!.a1 && hunks[j]!.b0 === hunks[j - 1]!.b1) j += 1;
    if (j - i === 1 || read(a, hunks[i]!.a0, hunks[j - 1]!.a1) !== read(b, hunks[i]!.b0, hunks[j - 1]!.b1)) {
      const from = out.length;
      for (const h of hunks.slice(i, j)) {
        const before = out.length > from ? out[out.length - 1]! : null, lone = h.a0 === h.a1 || h.b0 === h.b1;
        if (before && lone && before.a1 > before.a0 && before.b1 > before.b0) { before.a1 = h.a1; before.b1 = h.b1; } else out.push({ ...h });
      }
    }
    i = j;
  }
  return out;
}

/** The stretches of the bare words that differ: line by line first, then word by word inside the lines that differ. Space is space, however it is broken. */
function spans(kept: string, now: string): Hunk[] {
  const A = lines(kept), B = lines(now), atA = starts(A, 0), atB = starts(B, 0), out: Hunk[] = [];
  for (const h of together(byLines(A.map((l) => spaced(l).trim()), B.map((l) => spaced(l).trim())), A, B)) {
    const a0 = atA[h.a0]!, a1 = atA[h.a1]!, b0 = atB[h.b0]!, b1 = atB[h.b1]!;
    if (a0 === a1 || b0 === b1) { out.push({ a0, a1, b0, b1 }); continue; }
    const wa = tokens(kept.slice(a0, a1)), wb = tokens(now.slice(b0, b1)), pa = starts(wa, a0), pb = starts(wb, b0);
    for (const w of wordFirst(diff(wa.map(spaced), wb.map(spaced)), wa.map(spaced), wb.map(spaced))) out.push({ a0: pa[w.a0]!, a1: pa[w.a1]!, b0: pb[w.b0]!, b1: pb[w.b1]! });
  }
  // typed over: two replacements with only a space, or one little word, between them are one change to her
  const joined: Hunk[] = [];
  for (const h of out.filter((x) => /\S/.test(kept.slice(x.a0, x.a1)) || /\S/.test(now.slice(x.b0, x.b1)))) {
    const last = joined[joined.length - 1], gap = last ? kept.slice(last.a1, h.a0) : '';
    const both = !!last && last.a1 > last.a0 && last.b1 > last.b0 && h.a1 > h.a0 && h.b1 > h.b0;
    if (last && !gap.includes('\n') && (/^\s*$/.test(gap) || (both && /^\s*\p{L}{1,3}\s*$/u.test(gap)))) { last.a1 = h.a1; last.b1 = h.b1; } else joined.push({ ...h });
  }
  return joined;
}

let last: { kept: string; now: string; changes: Change[] } | null = null;
export function changesOf(kept: string, now: string): Change[] {
  if (last && last.kept === kept && last.now === now) return last.changes;
  const K = bare(kept), N = bare(now);
  const changes = spans(unCurl(K.text), unCurl(N.text)).map((h): Change => {
    // whole lines on both sides, or whole lines and the place between two: only then does either take its line's own mark in (one side taking a whole line where the other held a part of one said words twice)
    const kw = wholeLines(K.text, h.a0, h.a1), nw = wholeLines(N.text, h.b0, h.b1), whole = (kw && (nw || betweenLines(N.text, h.b0, h.b1))) || (nw && betweenLines(K.text, h.a0, h.a1));
    const [keptFrom, keptTo] = inSource(K, h.a0, h.a1, whole), [from, to] = inSource(N, h.b0, h.b1, whole);
    const was = kept.slice(keptFrom, keptTo), is = now.slice(from, to);
    return { kind: !was ? 'added' : !is ? 'removed' : 'changed', text: was || is, ...(was && is ? { now: is } : {}), from, to, keptFrom, keptTo };
  });
  last = { kept, now, changes };
  return changes;
}

// Accept takes what stands now into the copy; Give Back and Take Out put the copy's stretch back into her words. One change at a time, and the same two lines serve all three kinds.
// A stretch that stood apart where it comes from stands apart where it goes: its own break or space comes with it where the words there would run into it (her last line, taken out with the break before it: Fable, Dec 24).
const SPACE = /\s/;
function put(into: string, from: number, to: number, src: string, a: number, b: number): string {
  const what = src.slice(a, b), apart = (own: string | undefined, there: string | undefined, edge: string | undefined): string => (what && own && SPACE.test(own) && there && !SPACE.test(there) && (own === '\n' || !SPACE.test(edge ?? '')) ? own : '');
  return into.slice(0, from) + apart(src[a - 1], into[from - 1], what[0]) + what + apart(src[b], into[to], what[what.length - 1]) + into.slice(to);
}
export const accept = (kept: string, now: string, c: Change): string => put(kept, c.keptFrom, c.keptTo, now, c.from, c.to);
export const giveBack = (kept: string, now: string, c: Change): string => put(now, c.from, c.to, kept, c.keptFrom, c.keptTo);
export const takeOut = giveBack;

// ---- a Section's split and join ----------------------------------------------------------------------------------------------------

/** The place in the kept copy that answers to a place in her words. */
function keptAt(kept: string, now: string, at: number): number {
  const K = bare(kept), N = bare(now);
  const found = N.at.findIndex((x) => x >= at), p = found < 0 ? N.text.length : found;
  let shift = 0, place = -1;
  for (const h of spans(unCurl(K.text), unCurl(N.text))) {
    if (h.b0 >= p) break;
    if (h.b1 > p) { place = h.a0; break; }
    shift = h.a1 - h.b1;
  }
  const x = inSource(K, place >= 0 ? place : Math.min(p + shift, K.text.length), place >= 0 ? place : Math.min(p + shift, K.text.length), false)[0];
  return at === lineStart(now, at) ? lineStart(kept, x) : x;   // a cut at the head of a line is at the head of one in the copy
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
