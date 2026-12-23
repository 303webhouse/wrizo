// ONE ACT ON ONE MARK, AS AN UNDO STEP (INK, Dec 23; Marks tip 0, Fable's brief of 8:30 am, section 2 item 9: "`textUndo.ts` gets a step that carries one mark act, undone by the mark's id (put that one back, or take that one away; never the whole list)").
// PURE, like marks.ts: nothing here imports a store, a clock or the editor, so a browserless check can transpile it and nothing of it can run inside a key by itself. NOTHING MAKES AN ACT YET (tip 1 does); this is the road a step goes back by.
//   AN ACT    `{ id, before, after }`: what the mark with that id was before her act (null = it did not stand) and what it was after (null = it does not stand). Making: null -> mark. Recolouring or noting: mark -> mark. Binning: mark -> stamp.
//   A STEP    `{ id, to }`: what Undo or Redo hands the editor: put THAT mark to this state. Never a list. `stepFor` reads it off an act, one way or the other.
//   APPLY     `applyMarkStep(list, step, at)`: the one entry with that id is made `to` and every other entry stays as it is. It is written with the time of the UNDO, never the old time: marks are joined across devices by id and the newer stamp wins, so an Undo that wrote an older time would
//             lose to the very stamp it is taking back. `to: null` is a delete stamp (a mark that is simply dropped would come back from the other device); a stamp is a stamp again.
import type { Mark, Stamp, Stored } from './marks';

export interface MarkAct { id: string; before: Stored | null; after: Stored | null }
export interface MarkStep { id: string; to: Stored | null }

const same = (a: Stored | null, b: Stored | null): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The act of changing the mark `id` from `before` to `after`; null when nothing changed (no step is made for it). */
export function actOf(id: string, before: Stored | null, after: Stored | null): MarkAct | null {
  return same(before, after) ? null : { id, before, after };
}

/** What Undo (`undo`) or Redo (`redo`) of this act asks of the list. */
export function stepFor(act: MarkAct, way: 'undo' | 'redo'): MarkStep {
  return { id: act.id, to: way === 'undo' ? act.before : act.after };
}

/** The list with the one mark `step.id` put to `step.to`, written at `at` (the time of the Undo). The other entries are the very same objects; a mark not in the list is added; a stamp for an id the list never held is added too (the other device may hold it). */
export function applyMarkStep(list: readonly Stored[], step: MarkStep, at: string): Stored[] {
  let to: Stored;
  if (step.to === null || step.to.gone) to = { id: step.id, at, gone: true } as Stamp;   // a stamp keeps its id and its time only (clearMark's rule)
  else { const live: Mark = { ...(step.to as Mark), id: step.id, at }; delete live.gone; to = live; }
  let hit = false;
  const out = list.map((m) => (m.id === step.id ? (hit = true, to) : m));
  if (!hit) out.push(to);
  return out;
}
