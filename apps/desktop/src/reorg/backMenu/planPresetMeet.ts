import type { DeskTermId } from '../../store/lexicon/terms';
import { flushNow, getJournalEntry, getTrashedCards, purgeEntry, removePageLink, softDeleteEntry } from '../../store/persistence';
import { newPlanFor, showPlan, shownPlanId } from '../../store/planShowing';
import { hidePlanCard, unhidePlanCard } from '../../store/grafts';
import { liveBoxes } from '../../store/boxTombstones';
import type { PlanPreset } from './planPresets';
import { loadPlanPreset } from './planPresetLoad';
import { undoPlanFromSections } from './planSections';

// A PRESET MEETS A PLAN THAT HAS ROWS (step 4 S3; Fable, Dec 9; mockup B6): the three answers, each with its one Undo. Nothing here is a new kind of write:
//   add       the preset's rows go below hers (planPresetLoad.ts, as before); Undo takes back exactly those rows (undoPlanFromSections: a row still as made is gone, one she has since worded goes to the Trash)
//   new       "New Plan" (planShowing.ts), then the rows on it; Undo takes that Plan away (undoNewPlan: gone if still as made, else to the Trash) and shows the one she had
//   replace   the rows go below hers and hers leave the Plan the way "Remove from the plan" does (grafts.ts): no Card is touched; Undo puts them back, and a row she had removed before stays removed
export type Meeting = 'add' | 'new' | 'replace';

// the Plan Board as it stands: its name, its rows, its links, and anything else she can put on a Board
const asStored = (boardId: string): string => {
  const b = getJournalEntry(boardId);
  return JSON.stringify([b?.text ?? '', liveBoxes(b?.boxes), (b?.pageLinks ?? []).filter((l) => !l.deletedAt).map((l) => l.id), b?.pageSettings ?? null, (b as { strokes?: unknown[] } | undefined)?.strokes?.length ?? 0, b?.tutor?.messages.length ?? 0]);
};

// still exactly as made. What she has sent to the Trash from it counts as hers (a Card added and trashed leaves the rows as they were)
function planAsMade(boardId: string, made: string): boolean {
  return asStored(boardId) === made && !getTrashedCards().some((c) => c.boardId === boardId);
}

// THE ONE BYPASS HERE (Fable, Dec 10, 12:57 am; the chapter's terms): her own Undo of the Plan she has just made, so no question is asked. Anything of hers goes to the Trash, still joined,
// so that restoring it makes it her Plan again; only a Plan still exactly as made is purged. board-context-menu.mjs S1 reads this function.
export function undoNewPlan(pageId: string, boardId: string, before: string | null, made: string): void {
  if (before) showPlan(pageId, before);
  if (!getJournalEntry(boardId)) return;
  const whole = planAsMade(boardId, made);
  const join = whole ? (getJournalEntry(pageId)?.pageLinks ?? []).find((l) => !l.deletedAt && l.bEntryId === boardId) : undefined;
  if (join) removePageLink(join.id);
  softDeleteEntry(boardId);
  if (whole) {
    purgeEntry(boardId);
  }
  flushNow();
}

export function meetPreset(pageId: string, choice: Meeting, preset: PlanPreset, t: (k: DeskTermId) => string, herRows: string[]): { leaders: string[]; undo: () => void } | null {
  if (choice === 'new') {
    const before = shownPlanId(pageId);
    const boardId = newPlanFor(pageId, (n) => t('planNewName').replace('{n}', String(n)));
    const made = boardId ? loadPlanPreset(pageId, preset, t) : null;
    if (!boardId || !made) return null;
    const asMade = asStored(boardId);
    return { leaders: made.leaders, undo: () => undoNewPlan(pageId, boardId, before, asMade) };
  }
  const made = loadPlanPreset(pageId, preset, t);
  if (!made) return null;
  const takeBack = (): void => undoPlanFromSections(made.made);
  if (choice === 'add') return { leaders: made.leaders, undo: takeBack };
  for (const id of herRows) hidePlanCard(pageId, id);
  return { leaders: made.leaders, undo: () => { for (const id of herRows) unhidePlanCard(pageId, id); takeBack(); } };
}
