// TWO COPIES OF A SECTION FROM HER WORLD (TRUST; Fable, Dec 24; the brief's section 5: "joined Card by Card, the newer press wins, and no word she let in is lost without a press"). The fourth carry in
// carryPageSettings.ts, run wherever her marks and kept goals are joined. A copy that lacks the key (an older app rebuilt its settings) takes it back.
type Stamp = { at?: string } | undefined;
type Loose = Record<string, unknown> & { board?: Stamp; own?: Stamp; order?: Stamp; cards?: Record<string, Record<string, Stamp>> };
const newer = <T extends Stamp>(a: T, b: T): T => (!a ? b : !b ? a : (b.at ?? '') > (a.at ?? '') ? b : a);

function join(mine: Loose, theirs: Loose): Loose {
  const out: Loose = { ...theirs, ...mine };
  out.board = newer(mine.board, theirs.board);
  if (mine.own || theirs.own) out.own = newer(mine.own, theirs.own);
  if (mine.order || theirs.order) out.order = newer(mine.order, theirs.order);
  const ids = new Set([...Object.keys(mine.cards ?? {}), ...Object.keys(theirs.cards ?? {})]);
  if (ids.size) {
    out.cards = {};
    for (const id of ids) {
      const a = mine.cards?.[id] ?? {}, b = theirs.cards?.[id] ?? {};
      const row: Record<string, Stamp> = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) row[k] = newer(a[k], b[k]);
      out.cards[id] = row;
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
