// "BOTH RIGHT", TWO DEVICES (TRUST; Fable, Dec 23, Continuity Check): the pairs a writer cleared ride the Doc's settings (a Page that stands alone keeps its own). The sync picks ONE copy of a record, so these
// carry the other copy's pairs into the one that wins, joined pair by pair, the newer press winning, a tie shown again: MOBILE-B's own rule (continuityRead.ts joinKept), written here so that the sync layer
// imports nothing of the reading side (and can never loop back into the store). The check holds the two to the same answer.
interface Pressed { key: string; at: string; cleared: boolean }

const list = (v: unknown): Pressed[] => (Array.isArray(v) ? v.filter((k): k is Pressed => !!k && typeof (k as Pressed).key === 'string' && typeof (k as Pressed).at === 'string') : []);

export function joinPairs<T extends Pressed>(a: readonly T[], b: readonly T[]): T[] {
  const out = new Map<string, T>();
  for (const k of [...a, ...b]) {
    const was = out.get(k.key);
    if (!was || k.at > was.at || (k.at === was.at && was.cleared && !k.cleared)) out.set(k.key, k);
  }
  return [...out.values()].sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
}

/** The list the winner should hold, or null when it already holds it. */
function carried(winner: unknown, other: unknown): Pressed[] | null {
  const mine = list(winner), theirs = list(other);
  if (theirs.length === 0) return null;
  const merged = joinPairs(mine, theirs);
  return JSON.stringify(merged) === JSON.stringify(mine) ? null : merged;
}

const pairsOf = (s: unknown): unknown => (s as { continuityKept?: unknown } | null | undefined)?.continuityKept;

/** A Project's pairs: the winner takes the other copy's. True when the winner changed (it is edited in place; the caller stamps it newer and sends it back). */
export function carryProjectKept(winner: { docSettings?: object | null }, other: { docSettings?: object | null }): boolean {
  const merged = carried(pairsOf(winner.docSettings), pairsOf(other.docSettings));
  if (!merged) return false;
  winner.docSettings = { ...(winner.docSettings ?? {}), continuityKept: merged };
  return true;
}

/** A Page's own settings with the other copy's pairs joined in, or null when there is nothing to carry. */
export function carryPageKept<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  if (winner.purgedAt) return null;
  const merged = carried(pairsOf(winner.pageSettings), pairsOf(other.pageSettings));
  return merged ? ({ ...(winner.pageSettings ?? {}), continuityKept: merged } as unknown as S) : null;
}
