import type { DeskTermId } from '../../store/lexicon/terms';
import { generateId, getJournalEntry, saveBoardBoxes } from '../../store/persistence';
import { planToFill } from '../../store/planShowing';
import { liveBoxes } from '../../store/boxTombstones';
import { withPlanSet } from '../../store/planSet';
import type { PlanPreset } from './planPresets';
import { presetBoxes } from './planPresetOps';
import type { PlanMade } from './planSections';

// THE LIVE PLAN PRESETS LOADER (the Back menu's PLAN tab, BackPlan.tsx's `fill`, moved here so the Guide's Start loads a structure through the SAME act and not a copy). A Page's own board is born the first time something is put on it; the preset's
// rows are appended below what is there as ordinary Plan cards (presetBoxes: nothing she wrote moves) and saved through the store's own write boundary for a board (saveBoardBoxes), so they sync like every other edit of a board.
// Returns the ids of the rows that lead others (the Acts, which the Plan folds closed) and what it made (for an Undo: planPresetMeet.ts), or null when the page has no board to put them on (an unborn page, or a board).
export function loadPlanPreset(pageId: string, preset: PlanPreset, t: (k: DeskTermId) => string): { leaders: string[]; made: PlanMade } | null {
  const board = planToFill(pageId);
  if (!board) return null;
  const was = liveBoxes(getJournalEntry(board.id)?.boxes ?? board.boxes);
  const filled = presetBoxes(was, preset, t, generateId);
  const cardIds = filled.next.slice(was.length).map((b) => b.id);
  // a genre set's rows and its tag go in ONE save, so another device sees both or neither
  saveBoardBoxes(board.id, preset.set ? withPlanSet(filled.next, preset.id, cardIds, generateId) : filled.next);
  const stored = new Map(liveBoxes(getJournalEntry(board.id)?.boxes).map((b) => [b.id, JSON.stringify(b)]));
  return { leaders: filled.leaders, made: { boardId: board.id, cardIds, linkIds: [], asMade: Object.fromEntries(cardIds.map((id) => [id, stored.get(id) ?? ''])) } };
}
