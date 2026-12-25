// WHAT A WINNING COPY OF A PAGE KEEPS OF HER MARKS FROM THE OTHER (INK, Dec 23; Marks tip 0, Fable's brief 8:30 am, section 4: "`marks` in the chain that joins two devices, at every place it runs").
// A Page's marks are kept BESIDE its words, in `pageSettings.marks` (store/marks.ts; docs/plans/marks-and-figures-dec22.md). The words of two copies are put together by the line merge; the settings blob is the winner's whole, so without this carry a mark made on the
// device that LOST the words would go with them. This is the third carry in carryPageSettings.ts, run at the same five places as the kept goals and a Section's own choices: two lists of one Page, made apart, are joined BY ID (`mergeMarks`: the newer stamp wins, a tie goes
// to the delete), and a delete older than 180 days is dropped.
//   - Pure, no store: the time is an argument, as it is for every house rule of this kind. The result does not depend on which copy won: the list is put in id order, so a second run changes nothing and the two orders agree.
//   - Returns the blob the winner should hold, or null when the winner already holds every mark (nothing to write, no save, no loop).
//   - What it joins is the LIST; the places are worked out again by `locate` from the words. A copy that does not know the field (an older tab) carries it untouched, so a list it never read comes through it whole.
import { mergeMarks, pruneMarks, readPageMarks, type Since, type Stored } from './marks';

const marksIn = (ps: unknown): Stored[] => readPageMarks(ps && typeof ps === 'object' ? (ps as Record<string, unknown>).marks : undefined);
const byId = (list: readonly Stored[]): Stored[] => [...list].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** The settings with her marks taken out: the one door for a road that must not carry them (a saved Default is dress for every future page; the egress census wants the roads to name no `marks`, so the strip is done here, not there). The same object back when there are none. */
export function withoutMarks<S extends object>(ps: S): S {
  if (!('marks' in ps)) return ps;
  const { marks, ...rest } = ps as S & { marks?: unknown }; void marks;
  return rest as unknown as S;
}

/** The marks two copies of one Page hold together, in id order. `text` (the words that will stand) settles a tie between two live marks stamped the same moment. */
export function joinedMarks(a: readonly Stored[], b: readonly Stored[], now: string, text?: string, since?: Since): Stored[] {
  return byId(pruneMarks(mergeMarks(a, b, text, since), now));
}

export function carryMarks<S extends object>(
  winner: { pageSettings?: S | null; purgedAt?: string | null; text?: string | null },
  other: { pageSettings?: S | null },
  now: string = new Date().toISOString(),
  since?: Since,
): S | null {
  if (winner.purgedAt) return null;   // a Page deleted for good gets nothing back
  const mine = winner.pageSettings ?? undefined, theirs = other.pageSettings ?? undefined;
  const brought = marksIn(theirs);
  if (brought.length === 0) return null;
  const had = marksIn(mine);
  const merged = joinedMarks(had, brought, now, winner.text ?? undefined, since);
  if (JSON.stringify(byId(had)) === JSON.stringify(merged)) return null;
  return { ...((mine ?? theirs) as S), marks: merged };
}
