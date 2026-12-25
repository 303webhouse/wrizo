import type { JournalEntry } from '../types';
import { addPageLink, createJournalPage, flushNow, generateId, getJournalEntry, getPagePlanIds, getSystemKind, getUnbornEntry, isAutoSet, isUnborn, subscribe } from './persistence';
import { getOrCreatePlanBoard, getSectionsPlanIds } from './persistence/planPairing';
import { compareParts } from '../reorg/parts';
import { cache } from './persistence/core';
import { withNamedKind } from './boardKind';
import { plansOn } from './plansGate';
import { seriesPlanIds } from './seriesPlan';
import { getTheme } from './theme';

// A PLAN IS THE PAGE'S, NOT A SECTION'S (Fable, Dec 25; Nick, Nov 10: "every Page comes with an attached Plan"): the same from every Section. `pageId` here is the Section she is in; its Page's Plans are every Section's, in her order.
// THE PLAN SHOWING (step 4 S2; Fable, Dec 7, 7:12 am): which of a Page's Plans the Plan tab draws. The tab, its ticks, its foot count and Feedback's count all read it HERE; so do the acts that add rows.
// The export, the Walk and the Project guide stay on the Page's first Plan (planBoardId). The choice is this DEVICE's (localStorage): nothing of it is saved on the Page. Where Plans is off (the switch, or her theme), it is the first Plan.
export const severalPlansOn = (): boolean => plansOn(getTheme());

const KEY = (pageId: string): string => `wrizo-plan-showing-${pageId}`;
const listeners = new Set<() => void>();
const live = (id: string): boolean => cache.journalEntries.some((e) => e.id === id && !e.deletedAt);
const chosen = (pageId: string): string | null => { try { return localStorage.getItem(KEY(pageId)); } catch { return null; } };

// (a Section not yet written is outside the store: the unborn slot answers for it)
const rowOf = (id: string): JournalEntry | null => cache.journalEntries.find((e) => e.id === id && !e.deletedAt) ?? (isUnborn(id) ? getUnbornEntry() : null);
const setOf = (row: JournalEntry | null) => { const set = row?.projectId ? cache.projects.find((p) => p.id === row.projectId && !p.deletedAt) : undefined; return set && !isAutoSet(set) ? set : null; };
/** The Sections of the Page `id` is a Section of, in her order (a Page of one Section: itself). A new Section not yet written is the last. */
export function pageSections(id: string): JournalEntry[] {
  const row = rowOf(id);
  if (!row) return [];
  const set = setOf(row);
  if (!set) return [row];
  const rows = cache.journalEntries.filter((e) => e.projectId === set.id && !e.deletedAt && e.pageType !== 'board' && !getSystemKind(e)).sort(compareParts);
  return rows.some((e) => e.id === id) ? rows : [...rows, row];
}
const pageKey = (id: string): string => setOf(rowOf(id))?.id ?? id;
/** The Page's first Plan: that of the first Section in her order that has one (the export and the Walk read it). */
export function firstPlanOf(id: string): string | null { return pageSections(id).map((s) => s.planBoardId).find((b): b is string => !!b && live(b)) ?? null; }
/** Every Plan of the Page, in her Sections' order. */
export function pagePlanIds(id: string): string[] { return getSectionsPlanIds(pageSections(id)); }
/** The Section a Plan hangs from. */
export function planSection(id: string, boardId: string): JournalEntry | undefined { return pageSections(id).find((s) => getSectionsPlanIds([s]).includes(boardId)); }

export function shownPlanId(pageId: string): string | null {
  const first = firstPlanOf(pageId);
  if (!severalPlansOn()) return first;
  const pick = chosen(pageKey(pageId));
  if (!pick && first) return first;   // the usual case: no walk of the Boards (this runs on every save, law L)
  const plans = pagePlanIds(pageId);
  const series = seriesPlanIds(pageId);   // the Project's (step 4 S5): offered on every Page of it, shown at once where the Page has no Plan of its own
  return pick && (plans.includes(pick) || series.includes(pick)) ? pick : plans[0] ?? series[0] ?? null;
}

export function showPlan(pageId: string, boardId: string): void {
  try { localStorage.setItem(KEY(pageKey(pageId)), boardId); } catch { /* blocked: the first Plan shows */ }
  listeners.forEach((l) => l());
}

/** The store's changes and a change of the Plan showing, for useSyncExternalStore. */
export function subscribePlans(cb: () => void): () => void {
  listeners.add(cb);
  const off = subscribe(cb);
  return () => { listeners.delete(cb); off(); };
}

// where a Page's first Plan is born: on its first written Section
const homeOf = (pageId: string): string => pageSections(pageId).find((s) => !isUnborn(s.id))?.id ?? pageId;
/** The Plan an act puts rows on: the one showing, else the Page's first, born by the act when it has none. */
export function planToFill(pageId: string): JournalEntry | null {
  const shown = shownPlanId(pageId);
  return (shown ? getJournalEntry(shown) : null) ?? (isUnborn(pageId) ? null : getOrCreatePlanBoard(homeOf(pageId)));
}

/** "New Plan": one more Plan for this Page, a Board of the kind Plan joined to it, shown at once. Kept as the first Plan is (no Project, loose), so it stays out of the same lists. */
export function newPlanFor(pageId: string, nameOf: (n: number) => string): string | null {
  const page = getJournalEntry(pageId);
  if (!page || page.pageType === 'board' || isUnborn(pageId)) return null;
  flushNow();
  // a Page with no first Plan gets one (it may have been showing the Project's): it is the one the export and the Walk read
  const firstId = firstPlanOf(pageId);
  if (!firstId) {
    const first = getOrCreatePlanBoard(homeOf(pageId));
    if (!first) return null;
    showPlan(pageId, first.id);
    return first.id;
  }
  const board = createJournalPage({ text: nameOf(pagePlanIds(pageId).length + 1), pageType: 'board', projectId: null, origin: 'loose', boxes: withNamedKind([], 'plan', generateId) });
  addPageLink(planSection(pageId, firstId)?.id ?? homeOf(pageId), { bEntryId: board.id });   // beside the first Plan, so it is listed by its own name
  showPlan(pageId, board.id);
  return board.id;
}
