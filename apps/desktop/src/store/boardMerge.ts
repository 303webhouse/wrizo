// THE CARD-BY-CARD MERGE (TRUST, Dec 5): two copies of one Board's boxes, made into one. A pure function, WIRED TO NOTHING yet: the sync still
// keeps one record whole (store/boxTombstones.ts mergeBoxLists). It takes both ways Nick is choosing between: with `base` (the Board's boxes as
// this device last synced them) a removal and a change are read off the copy; without it, removal marks and Card change times decide.
// For a Board with an unsent change here only; a clean copy takes the account's. Not for a system Board, whose Cards are derived.
import type { Box } from '../types';
import { changedAt, isHiddenSelf, isPurged } from './boxTombstones';

export interface BoardSides {
  mine: readonly Box[];             // this device's, with its unsent change
  theirs: readonly Box[];           // the account's, just pulled
  base?: readonly Box[] | null;     // as last synced here; absent: none is kept
  newer: 'mine' | 'theirs';         // whose record was saved later: decides what no Card time can
}

// the account keeps boxes as jsonb, which does not keep key order, and drops an absent value: neither is a change
const canon = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
  : x));
const same = (a: Box, b: Box): boolean => canon(a) === canon(b);

/** Both sides hold the id. */
function pick(mine: Box, theirs: Box, was: Box | undefined, newer: 'mine' | 'theirs'): Box {
  if (isPurged(mine)) return mine;
  if (isPurged(theirs)) return theirs;
  const byRecord = newer === 'mine' ? mine : theirs;
  if (same(mine, theirs)) return byRecord;
  const m = changedAt(mine), t = changedAt(theirs);
  if (was) {
    if (same(mine, was)) return theirs;
    if (same(theirs, was)) return mine;
    const then = changedAt(was);
    if (m > then && t > then && m !== t) return m > t ? mine : theirs;   // both stamped since the copy
    return byRecord;
  }
  if (m !== t) return m > t ? mine : theirs;
  return byRecord;
}

/** What the thing IS, for the ones each device can make for itself: two of these are one thing. */
function sameThing(b: Box): string | null {
  if (b.kind === 'board-meta') return 'meta';
  // a connection with no ends joins nothing (a Card-field definition): it is only its id
  if (b.kind === 'connection' && (b.connA || b.connB)) return 'line:' + [b.connA, b.connB].sort().join('|');
  if (b.kind === 'page-pin' && b.entryId) return 'pin:' + b.entryId;
  return null;
}

export function mergeBoardCards({ mine, theirs, base, newer }: BoardSides): Box[] {
  const byId = (list: readonly Box[]): Map<string, Box> => new Map(list.map((b) => [b.id, b]));
  const m = byId(mine), t = byId(theirs), kept = byId(base ?? []);
  const [first, second] = newer === 'mine' ? [mine, theirs] : [theirs, mine];
  const out: Box[] = [];
  const seen = new Set<string>();
  for (const box of [...first, ...second]) {
    if (seen.has(box.id)) continue;
    seen.add(box.id);
    const a = m.get(box.id), b = t.get(box.id), was = kept.get(box.id);
    if (a && b) { out.push(pick(a, b, was, newer)); continue; }
    const only = (a ?? b) as Box;
    // one side lacks it. Unchanged since the kept copy: the other side removed it. Changed since, or new: it stays. A mark always stays.
    if (!isHiddenSelf(only) && was && same(only, was)) continue;
    out.push(only);
  }
  // made twice, once on each side (one of the two ids is on one side only): the newer record's stays; a Board has one board-meta, the later one
  const oneSided = (x: Box): 'mine' | 'theirs' | null => (m.has(x.id) ? (t.has(x.id) ? null : 'mine') : 'theirs');
  const drop = new Set<string>();
  const live = out.filter((x) => !isHiddenSelf(x));
  for (const x of live) {
    const key = sameThing(x);
    if (!key || drop.has(x.id)) continue;
    for (const y of live) {
      if (y.id === x.id || drop.has(y.id) || sameThing(y) !== key) continue;
      if (key === 'meta') { if (changedAt(y) <= changedAt(x)) drop.add(y.id); continue; }
      const sx = oneSided(x), sy = oneSided(y);
      if (sx === newer && sy && sy !== newer) drop.add(y.id);
    }
  }
  return out.filter((x) => !drop.has(x.id));
}
