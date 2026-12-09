import type { JournalEntry } from '../types';
import { addPageLink, createJournalPage, flushNow, generateId, getJournalEntry, getPagePlanIds, isUnborn, subscribe } from './persistence';
import { getOrCreatePlanBoard } from './persistence/planPairing';
import { cache } from './persistence/core';
import { withNamedKind } from './boardKind';
import { PLANS_GATE } from './plansGate';
import { seriesPlanIds } from './seriesPlan';
import { getTheme } from './theme';

// THE PLAN SHOWING (step 4 S2; Fable, Dec 7, 7:12 am): which of a Page's Plans the Plan tab draws. The tab, its ticks, its foot count and Feedback's count all read it HERE; so do the acts that add rows.
// The export, the Walk and the Project guide stay on the Page's first Plan (planBoardId). The choice is this DEVICE's (localStorage): nothing of it is saved on the Page. Off the switch, or in Arbor or Flux, it is the first Plan.
export const severalPlansOn = (): boolean => PLANS_GATE && getTheme() === 'machina';

const KEY = (pageId: string): string => `wrizo-plan-showing-${pageId}`;
const listeners = new Set<() => void>();
const live = (id: string): boolean => cache.journalEntries.some((e) => e.id === id && !e.deletedAt);
const chosen = (pageId: string): string | null => { try { return localStorage.getItem(KEY(pageId)); } catch { return null; } };

export function shownPlanId(pageId: string): string | null {
  const first = cache.journalEntries.find((e) => e.id === pageId && !e.deletedAt)?.planBoardId ?? null;
  if (!severalPlansOn()) return first;
  const pick = chosen(pageId);
  if (!pick && first && live(first)) return first;   // the usual case: no walk of the store (this runs on every save, law L)
  const plans = getPagePlanIds(pageId);
  const series = seriesPlanIds(pageId);   // the Project's (step 4 S5): offered on every Page of it, shown at once where the Page has no Plan of its own
  return pick && (plans.includes(pick) || series.includes(pick)) ? pick : plans[0] ?? series[0] ?? null;
}

export function showPlan(pageId: string, boardId: string): void {
  try { localStorage.setItem(KEY(pageId), boardId); } catch { /* blocked: the first Plan shows */ }
  listeners.forEach((l) => l());
}

/** The store's changes and a change of the Plan showing, for useSyncExternalStore. */
export function subscribePlans(cb: () => void): () => void {
  listeners.add(cb);
  const off = subscribe(cb);
  return () => { listeners.delete(cb); off(); };
}

/** The Plan an act puts rows on: the one showing, else the Page's first, born by the act when it has none. */
export function planToFill(pageId: string): JournalEntry | null {
  const shown = shownPlanId(pageId);
  return (shown ? getJournalEntry(shown) : null) ?? getOrCreatePlanBoard(pageId);
}

/** "New Plan": one more Plan for this Page, a Board of the kind Plan joined to it, shown at once. Kept as the first Plan is (no Project, loose), so it stays out of the same lists. */
export function newPlanFor(pageId: string, nameOf: (n: number) => string): string | null {
  const page = getJournalEntry(pageId);
  if (!page || page.pageType === 'board' || isUnborn(pageId)) return null;
  flushNow();
  // a Page with no first Plan gets one (it may have been showing the Project's): it is the one the export and the Walk read
  if (!getPagePlanIds(pageId).includes(page.planBoardId ?? '')) {
    const first = getOrCreatePlanBoard(pageId);
    if (!first) return null;
    showPlan(pageId, first.id);
    return first.id;
  }
  const board = createJournalPage({ text: nameOf(getPagePlanIds(pageId).length + 1), pageType: 'board', projectId: null, origin: 'loose', boxes: withNamedKind([], 'plan', generateId) });
  addPageLink(pageId, { bEntryId: board.id });
  showPlan(pageId, board.id);
  return board.id;
}
