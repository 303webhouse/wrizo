import type { Box } from '../types';
import { liveBoxes } from './boxTombstones';

// A PLAN'S GENRE SET (step 4 S4; Nick, Dec 9: one genre tag per Plan, no mark on a row): the one place it is kept is the Plan Board's own settings entry (board-meta): which set, and which Cards the set added.
// NOT NAMED FOR A TRAIN until Nick's word on this saved fact (Fable, Dec 9, 9:36 pm). Settings merge as one entry, so the tag is stamped: an older save cannot take it; a later one from a copy that never saw it can,
// and then only the tag goes, never a row (genre-set-unit OLDER, LATER).
export interface PlanSet { id: string; rows: string[] }

export function planSetOf(boxes: readonly Box[] | null | undefined): PlanSet | null {
  return liveBoxes(boxes as Box[] | undefined).find((b) => b.kind === 'board-meta')?.planSet ?? null;
}

/** The Board's boxes with this set's Cards recorded: the same set again keeps its earlier Cards under the one tag; another set takes the tag. Every other setting and box is as it was. */
export function withPlanSet(boxes: Box[], id: string, rows: readonly string[], newId: () => string): Box[] {
  const existing = boxes.find((b) => b.kind === 'board-meta');
  const had = existing?.planSet?.id === id ? existing.planSet.rows : [];
  const planSet: PlanSet = { id, rows: [...had, ...rows.filter((r) => !had.includes(r))] };
  const base: Box = existing ?? { id: newId(), kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0 };
  const next: Box = { ...base, updatedAt: new Date().toISOString(), planSet };
  return existing ? boxes.map((b) => (b === existing ? next : b)) : boxes.concat(next);
}
