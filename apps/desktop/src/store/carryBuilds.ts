// TWO COPIES OF A SECTION FROM HER WORLD (TRUST; Fable, Dec 24; the brief's section 5: "joined Card by Card, the newer press wins, and no word she let in is lost without a press"). The fourth carry in
// carryPageSettings.ts, run wherever her marks and kept goals are joined. A copy that lacks the key (an older app rebuilt its settings) takes it back.
type Stamp = { at?: string } | undefined;
type Loose = Record<string, unknown> & { board?: Stamp; own?: Stamp; order?: Stamp; head?: Stamp; cards?: Record<string, Record<string, Stamp>> };
const newer = <T extends Stamp>(a: T, b: T): T => (!a ? b : !b ? a : (b.at ?? '') > (a.at ?? '') ? b : a);

const each = (a: unknown, b: unknown): Record<string, Stamp> => {
  const x = (a ?? {}) as Record<string, Stamp>, y = (b ?? {}) as Record<string, Stamp>;
  return Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, newer(x[k], y[k])]));
};

function join(mine: Loose, theirs: Loose): Loose {
  const out: Loose = { ...theirs, ...mine };
  out.board = newer(mine.board, theirs.board);
  if (mine.own || theirs.own) out.own = newer(mine.own, theirs.own);
  if (mine.order || theirs.order) out.order = newer(mine.order, theirs.order);
  for (const k of ['look', 'stands', 'title'] as const) if (mine[k] || theirs[k]) out[k] = newer(mine[k] as Stamp, theirs[k] as Stamp);   // the map's three
  if (mine.head || theirs.head) out.head = newer(mine.head, theirs.head);   // the timeline's line at its head (FIX)
  const ids = new Set([...Object.keys(mine.cards ?? {}), ...Object.keys(theirs.cards ?? {})]);
  if (ids.size) {
    out.cards = {};
    for (const id of ids) {
      const a = mine.cards?.[id] ?? {}, b = theirs.cards?.[id] ?? {};
      const row: Record<string, unknown> = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) row[k] = k === 'show' || k === 'held' ? each(a[k], b[k]) : newer(a[k], b[k]);   // part by part
      out.cards[id] = row as Record<string, Stamp>;
    }
  }
  return out;
}

export function carryBuilds<S extends object>(winner: { pageSettings?: S | null; purgedAt?: string | null }, other: { pageSettings?: S | null }): S | null {
  const theirs = (other.pageSettings as { builds?: Loose } | null | undefined)?.builds;
  if (!theirs || winner.purgedAt) return null;
  const mine = (winner.pageSettings as { builds?: Loose } | null | undefined)?.builds;
  const made = mine ? join(mine, theirs) : theirs;
  if (mine && JSON.stringify(made) === JSON.stringify(join(mine, mine))) return null;
  return { ...(winner.pageSettings ?? ({} as S)), builds: made } as S;
}
