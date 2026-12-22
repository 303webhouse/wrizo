// INK I2b: HER SWATCHES, TWO DEVICES. A Project keeps her own ink colours in docSettings.swatches and the Shelf in its board-meta box's inkSwatches (store/inkSwatches.ts). Both ride the record they sit in, and a sync
// picks ONE copy of a record, so a swatch made on one device while another made one too would be lost on one of them. These are the two carries that put `mergeSwatches` (union by id, the newer `at` wins, a tie goes to the
// delete) to work at the two places a record is merged: a Project in syncApply's applyCollection, a board-meta box in boxTombstones' mergeBoxLists. Each takes the copy that is winning the record and the other copy, and
// touches NOTHING but the swatch list: every other field of the Project and every other box of the Board is as it was. When the other copy holds no swatch, or the winner already holds everything the other does, they
// change nothing and say so (false / the same box), so a Project or a Board that has never had a swatch is not touched at all.
import type { Box, Project } from '../types';
import { mergeSwatches, readSwatches, type Swatch } from './inkSwatches';

/** The list the winner should hold: its own with everything the other holds merged in; null when that is the list it already has (nothing to carry). */
export function carriedSwatches(winner: unknown, other: unknown): Swatch[] | null {
  const mine = readSwatches(winner), theirs = readSwatches(other);
  if (theirs.length === 0) return null;
  const merged = mergeSwatches(mine, theirs);
  return JSON.stringify(merged) === JSON.stringify(mine) ? null : merged;
}

/** A Project's own swatches: the winner takes the other copy's. True when the winner changed (it is edited in place; the caller stamps it newer and sends it back). */
export function carryProjectSwatches(winner: Project, other: Project): boolean {
  const merged = carriedSwatches((winner.docSettings as { swatches?: unknown } | undefined)?.swatches, (other.docSettings as { swatches?: unknown } | undefined)?.swatches);
  if (!merged) return false;
  winner.docSettings = { ...(winner.docSettings ?? {}), swatches: merged } as Project['docSettings'];
  return true;
}

/** The Shelf's swatches, on its board-meta box: the winning copy of the box with the other copy's swatches merged in; the winner itself when there is nothing to carry. The box's own time is not moved. */
export function carryBoxSwatches(winner: Box, other: Box): Box {
  if (winner.kind !== 'board-meta' || other.kind !== 'board-meta') return winner;
  const merged = carriedSwatches(winner.inkSwatches, other.inkSwatches);
  return merged ? { ...winner, inkSwatches: merged } : winner;
}
