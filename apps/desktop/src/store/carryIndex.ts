// HER INDEX, TWO DEVICES (SCRIPT). The Index rides the Project's record (docSettings.index), and a sync picks ONE copy of a record, so an entry or a dropped mention made on the other copy would be lost with it.
// This is the carry that puts joinIndexes to work where a Project is merged, beside her swatches' (store/carrySwatches.ts, the same two places in syncApply): the copy winning the record takes what only the other
// holds. Nothing else of the Project is touched, and an Index of a later shape is left as it is.
import type { Project } from '../types';
import { joinIndexes, readIndex } from './bookIndex';

// the same things in another order are the same Index: a copy must not be stamped newer for that
const stable = (v: unknown): string => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x as object).sort(([a], [b]) => a.localeCompare(b))) : x));

/** True when the winner changed (it is edited in place; the caller stamps it newer and sends it back). */
export function carryProjectIndex(winner: Project, other: Project): boolean {
  const theirs = readIndex(other.docSettings);
  if (Object.keys(theirs.entries).length === 0) return false;
  const held = (winner.docSettings as { index?: { v?: unknown } } | undefined)?.index;
  if (held && held.v !== 1) return false;
  const mine = readIndex(winner.docSettings), joined = joinIndexes(mine, theirs);
  if (stable(joined) === stable(mine)) return false;
  winner.docSettings = { ...(winner.docSettings ?? {}), index: joined } as Project['docSettings'];
  return true;
}
