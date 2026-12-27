// HER KEPT GOALS (Nomad S4; Fable's rules, Dec 1 9:31 pm): each Page keeps one small record a finished goal, `nomadSky`, in its own settings blob. This file is the rules alone - pure, no store, no clock of its own.
//   - Two copies merge as the UNION BY SEED, so two devices offline each keep theirs. One seed on both sides is one goal: the later keeping stands.
//   - "Clear the sky" is a STAMP (`clearedAt`). A goal not kept after it is dropped by every copy that sees it, so an older device can't bring one back.
//   - UNDO sets `kept` on each goal it restores, after the stamp: the stamp stays, and cannot take them back on another device.
//   - A constellation she CLICKED stays lit (Nick, Dec 26, 6:02 pm: "to keep the brass outline revealed until/unless they unclick one of the stars"): `lit`, with the time of that click beside it. Of two copies the later click stands, whichever keeping won; at one time, lit wins.
//   - Device clocks disagree, so a stamp is never trusted to be later than what it must cover: a clear covers everything it can see, and a keeping or a restore is always after the clear it knows of.
// The merge is the same whichever way round, in any grouping, and a second time changes nothing (harness/nomad-s4a.mjs).

export interface KeptGoal { seed: string; section: string; at: string; /** set when Undo brought it back */ kept?: string; /** she clicked it: its outline stays */ lit?: boolean; litAt?: string; [more: string]: unknown }
export interface KeptSky { goals: KeptGoal[]; clearedAt?: string }

const CORE = ['seed', 'section', 'at', 'kept'];
const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const stampOf = (v: unknown): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const t = Date.parse(v);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
};
const latest = (...stamps: (string | undefined)[]): string | undefined => stamps.reduce<string | undefined>((best, s) => (s && (!best || Date.parse(s) > Date.parse(best)) ? s : best), undefined);
/** `now`, or one millisecond after `stamp` when this clock reads no later than it. */
const after = (now: string, stamp?: string): string => (stamp && Date.parse(now) <= Date.parse(stamp) ? new Date(Date.parse(stamp) + 1).toISOString() : now);
const keptAt = (g: KeptGoal): number => Date.parse(g.kept ?? g.at);
const isAfter = (g: KeptGoal, clearedAt?: string): boolean => !clearedAt || keptAt(g) > Date.parse(clearedAt);

// one key order for every goal, so two copies that say the same thing read the same; a field a newer app added is carried
function tidy(v: unknown): KeptGoal | null {
  if (!isMap(v) || typeof v.seed !== 'string' || !v.seed) return null;
  const at = stampOf(v.at);
  if (!at) return null;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(v).filter((k) => !CORE.includes(k)).sort()) out[k] = v[k];
  const kept = stampOf(v.kept);
  return { ...out, seed: v.seed, section: typeof v.section === 'string' ? v.section : '', at, ...(kept ? { kept } : {}) };
}

/** A stored sky reduced to what it can prove, or null when there is none. */
export function readSky(v: unknown): KeptSky | null {
  if (!isMap(v)) return null;
  const clearedAt = stampOf(v.clearedAt);
  if (!Array.isArray(v.goals) && !clearedAt) return null;
  const goals = (Array.isArray(v.goals) ? v.goals : []).map(tidy).filter((g): g is KeptGoal => !!g);
  return { goals, ...(clearedAt ? { clearedAt } : {}) };
}

// one seed, two records: the later keeping stands (a tie is settled by what they say, so both sides settle it alike)
function join(a: KeptGoal, b: KeptGoal): KeptGoal {
  const says = (g: KeptGoal): string => JSON.stringify([g.at, g.section, g.kept ?? '']);
  const aWins = keptAt(a) !== keptAt(b) ? keptAt(a) > keptAt(b) : says(a) >= says(b);
  const [winner, loser] = aWins ? [a, b] : [b, a];
  const out = { ...loser, ...winner };
  if (!winner.kept) delete out.kept;
  // her last click on it, from whichever copy has it
  const at = (g: KeptGoal): number => (stampOf(g.litAt) ? Date.parse(g.litAt as string) : -1), clicked = at(a) !== at(b) ? (at(a) > at(b) ? a : b) : a.lit ? a : b;
  if (at(clicked) >= 0) { out.lit = clicked.lit === true; out.litAt = stampOf(clicked.litAt); } else { delete out.lit; delete out.litAt; }
  return tidy(out) as KeptGoal;
}

export function mergeSky(a: unknown, b: unknown): KeptSky | null {
  const x = readSky(a), y = readSky(b);
  if (!x && !y) return null;
  const one = x ?? { goals: [] }, two = y ?? { goals: [] };
  const clearedAt = latest((one as KeptSky).clearedAt, (two as KeptSky).clearedAt);
  const bySeed = new Map<string, KeptGoal>();
  for (const g of [...one.goals, ...two.goals]) { const was = bySeed.get(g.seed); bySeed.set(g.seed, was ? join(was, g) : g); }
  const goals = [...bySeed.values()].filter((g) => isAfter(g, clearedAt)).sort((p, q) => Date.parse(p.at) - Date.parse(q.at) || (p.seed < q.seed ? -1 : p.seed > q.seed ? 1 : 0));
  return { goals, ...(clearedAt ? { clearedAt } : {}) };
}

/** A goal she finished, kept once. */
export function keepGoal(sky: unknown, goal: { seed: string; section: string }, now: string): KeptSky {
  const was = readSky(sky) ?? { goals: [] };
  if (was.goals.some((g) => g.seed === goal.seed)) return was;
  return mergeSky(was, { goals: [{ ...goal, at: after(now, was.clearedAt) }] }) as KeptSky;
}

/** One of its stars clicked: its outline stays, or goes. */
export function lightGoal(sky: unknown, seed: string, lit: boolean, now: string): KeptSky {
  const was: KeptSky = readSky(sky) ?? { goals: [] };
  return { ...was, goals: was.goals.map((g) => (g.seed === seed ? tidy({ ...g, lit, litAt: after(now, stampOf(g.litAt)) }) as KeptGoal : g)) };
}

/** "Clear the sky": no goals, and a stamp that covers every one it is clearing. */
export function clearSky(sky: unknown, now: string): KeptSky {
  const was: KeptSky = readSky(sky) ?? { goals: [] };
  const stamp = latest(now, was.clearedAt, ...was.goals.map((g) => g.kept ?? g.at)) as string;
  return { goals: [], clearedAt: stamp };
}

/** Undo: the goals the clear took, restored after its stamp. */
export function undoClear(sky: unknown, removed: readonly KeptGoal[], now: string): KeptSky {
  const was: KeptSky = readSky(sky) ?? { goals: [] };
  const restored = after(now, was.clearedAt);
  return mergeSky(was, { goals: removed.map((g) => ({ ...g, kept: restored })) }) as KeptSky;
}

/** For two copies of one Page: the settings blob the winning copy should hold so that no kept goal is lost, or null when there is nothing to write. Only `nomadSky` is merged; the rest of the blob is the winner's (a
 *  winner with no blob at all takes the other's). */
export function carrySky<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  if (winner.purgedAt) return null;   // a Page deleted for good gets nothing back
  const mine = winner.pageSettings ?? undefined, theirs = other.pageSettings ?? undefined;
  const brought = readSky((theirs as Record<string, unknown> | undefined)?.nomadSky);
  if (!brought) return null;
  const had = readSky((mine as Record<string, unknown> | undefined)?.nomadSky);
  const merged = mergeSky(had, brought);
  if (had && JSON.stringify(had) === JSON.stringify(merged)) return null;
  return { ...((mine ?? theirs) as S), nomadSky: merged };
}
