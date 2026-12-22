// A SECTION'S OWN CHOICE (POLISH, Dec 19; Nick's yes, 1:01 pm "1-3 Approved"; Fable's orders of 12:56 pm and 3:01 pm). A Section's `pageSettings` may carry two small maps of per-key stamps:
//   - `own`     the keys she set in Section Settings, each with the time of that gesture;
//   - `ownGone` the keys she sent "back to the Page's" (or cleared with "Apply to All Sections"), each with the time of that gesture.
// A key STANDS AS OWN while its newest `own` stamp is later than its newest `ownGone` stamp; a tie goes to gone. Nothing else is stored: no value is copied, no flag about the box.
// Pure rules, no store and no clock of its own (the same shape as keptSky.ts, whose road this takes: two copies of one Section merge here, key by key, at every place `carrySky` runs).
//   - Per key, the NEWER stamp wins across two copies, in each map, so an own that one device set and a "back" that the other device sent settle the same way whichever copy is the winner.
//   - The VALUE travels with its stamp: where the other copy holds the newest stamp for a key (in either map), the winning copy takes that key's value from it. A key neither copy stamped merges as the whole record always did.
// The merge is the same whichever way round, in any grouping, and a second time changes nothing (harness/own-merge-dec19.mjs).

export type OwnStamps = Record<string, string>;

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const stampOf = (v: unknown): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const t = Date.parse(v);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
};
const ms = (s: string | undefined): number => (s ? Date.parse(s) : -Infinity);

/** A stored stamp map reduced to what it can prove (a bad stamp is dropped), in one key order so two copies that say the same thing read the same. */
export function readStamps(v: unknown): OwnStamps {
  const out: OwnStamps = {};
  if (!isMap(v)) return out;
  for (const k of Object.keys(v).sort()) { const s = stampOf(v[k]); if (s) out[k] = s; }
  return out;
}

const blobOf = (ps: unknown): Record<string, unknown> => (isMap(ps) ? ps : {});

/** Does this key stand as the Section's own? (Its newest `own` stamp is later than its newest `ownGone` stamp; a tie goes to gone.) */
export function isOwn(ps: unknown, key: string): boolean {
  const b = blobOf(ps);
  const own = readStamps(b.own)[key], gone = readStamps(b.ownGone)[key];
  return !!own && ms(own) > ms(gone);
}

/** Every key that stands as the Section's own. */
export function ownKeysOf(ps: unknown): string[] {
  const b = blobOf(ps);
  return Object.keys(readStamps(b.own)).filter((k) => isOwn(ps, k));
}

/** A stamp for `key` that is later than anything this Section already says about it, even if this clock reads earlier (a gesture is always after the stamp it answers). */
function freshStamp(ps: unknown, key: string, now: string): string {
  const b = blobOf(ps);
  const was = [readStamps(b.own)[key], readStamps(b.ownGone)[key]].reduce<string | undefined>((best, s) => (s && (!best || ms(s) > ms(best)) ? s : best), undefined);
  return was && ms(now) <= ms(was) ? new Date(ms(was) + 1).toISOString() : (stampOf(now) as string);
}

/** The blob with these keys marked as her Section's own, stamped now. Only the two maps change. */
export function markOwn<S extends object>(ps: S | undefined | null, keys: readonly string[], now: string): S {
  const blob = { ...(ps ?? {}) } as Record<string, unknown>;
  const own = readStamps(blob.own);
  for (const k of keys) own[k] = freshStamp(blob, k, now);
  blob.own = own;
  return blob as S;
}

/** The blob with these keys sent back to the Page's (or cleared by "Apply to All Sections"), stamped now. A key that was never own is left out: there is nothing to say. */
export function markGone<S extends object>(ps: S | undefined | null, keys: readonly string[], now: string): S {
  const blob = { ...(ps ?? {}) } as Record<string, unknown>;
  const gone = readStamps(blob.ownGone);
  for (const k of keys) if (readStamps(blob.own)[k]) gone[k] = freshStamp(blob, k, now);
  if (Object.keys(gone).length) blob.ownGone = gone;
  return blob as S;
}

const newest = (...stamps: (string | undefined)[]): string | undefined => stamps.reduce<string | undefined>((best, s) => (s && (!best || ms(s) > ms(best)) ? s : best), undefined);
const sameJson = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** For two copies of one Section: the settings blob the winning copy should hold so that no choice is lost, or null when there is nothing to write. Only `own`, `ownGone` and the VALUES of the keys they stamp are merged;
 *  the rest of the blob is the winner's (a winner with no blob at all takes the other's, as carrySky does). */
export function carryOwn<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  if (winner.purgedAt) return null;   // a Page deleted for good gets nothing back
  const mine = (winner.pageSettings ?? undefined) as Record<string, unknown> | undefined, theirs = (other.pageSettings ?? undefined) as Record<string, unknown> | undefined;
  if (!theirs || (!isMap(theirs.own) && !isMap(theirs.ownGone) && !isMap(mine?.own) && !isMap(mine?.ownGone))) return null;
  const a = { own: readStamps(mine?.own), gone: readStamps(mine?.ownGone) }, b = { own: readStamps(theirs.own), gone: readStamps(theirs.ownGone) };
  const keys = [...new Set([...Object.keys(a.own), ...Object.keys(a.gone), ...Object.keys(b.own), ...Object.keys(b.gone)])].sort();
  if (!keys.length) return null;
  const out: Record<string, unknown> = { ...((mine ?? theirs) as Record<string, unknown>) };
  const own: OwnStamps = {}, gone: OwnStamps = {};
  for (const k of keys) {
    const o = newest(a.own[k], b.own[k]), g = newest(a.gone[k], b.gone[k]);
    if (o) own[k] = o;
    if (g) gone[k] = g;
    const mineAt = newest(a.own[k], a.gone[k]), theirsAt = newest(b.own[k], b.gone[k]);
    // the value travels with the newest stamp: the other copy's, only where it is strictly later than what the winner holds
    if (mine && theirsAt && ms(theirsAt) > ms(mineAt) && k in theirs) out[k] = JSON.parse(JSON.stringify(theirs[k]));
  }
  if (Object.keys(own).length) out.own = own; else delete out.own;
  if (Object.keys(gone).length) out.ownGone = gone; else delete out.ownGone;
  return sameJson(out, mine ?? {}) ? null : (out as unknown as S);
}
