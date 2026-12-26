import type { JournalEntry } from '../../types';
import { cache, generateId } from './core';
import { saveJournalEntry } from './journal';
import { getProject } from './projects';
import { getJournalEntry, getJournalPages, getNotebookPages, getShelfEntries } from './entries';
import { namedKindOf } from '../boardKind';

// --- BM1 S2 — the page⇄board pairing --------------------------------------
// A 1:1 page⇄board relation. The POINTER lives on the page side only
// (planBoardId); the board's own record — origin, boxes, projectId — is never
// touched by pairing, so its derived Journal/Shelf/Trash membership is provably
// unaffected (the board's back-reference is DERIVED by scan, never stored).
// Every function here is a plain scan/merge over the existing cache — no new
// collection, no new sync path (the nullable text column rides journal_entries'
// own round-trip). `export function` declarations hoist, so belongsOnShelf
// (above) may call isPairedPlanBoard even though it is defined here, below it.

// MORE THAN ONE PLAN (step 4 S2): a Page's Plans are its first (planBoardId, as before) and every live Board of the kind Plan joined to it, whole entry to whole entry (a join at a Card is a row's own record, not a Plan).
// Nothing new is saved. isPairedPlanBoard and getPairedPageId know every one of them, so each list that leaves a Plan Board out (the phone's too) leaves them all out
const wholeLinkTo = (e: JournalEntry, otherId: string): boolean => (e.pageLinks ?? []).some(l => !l.deletedAt && !l.aBoxId && !l.bBoxId && l.bEntryId === otherId);
const liveRow = (id: string): JournalEntry | undefined => cache.journalEntries.find(e => e.id === id && !e.deletedAt);
const isPlanKind = (e: JournalEntry | undefined): e is JournalEntry => !!e && e.pageType === 'board' && namedKindOf(e) === 'plan';

// a Page joined to a Board of the kind Plan, or null (a Board of any other kind answers at once)
function joinedPageOf(boardId: string): string | null {
  const board = liveRow(boardId);
  if (!isPlanKind(board)) return null;
  const page = cache.journalEntries.find(e => !e.deletedAt && e.pageType !== 'board' && (wholeLinkTo(board, e.id) || wholeLinkTo(e, boardId)));
  return page ? page.id : null;
}

// Is this board currently one of the Plans of some LIVE page?
export function isPairedPlanBoard(boardId: string): boolean {
  return getPairedPageId(boardId) !== null;
}

// The live page a board is a Plan of, or null.
export function getPairedPageId(boardId: string): string | null {
  return getFirstPlanPageId(boardId) ?? joinedPageOf(boardId);
}

// The live page whose FIRST Plan this board is (the planBoardId pointer alone), or null.
export function getFirstPlanPageId(boardId: string): string | null {
  const page = cache.journalEntries.find(e => !e.deletedAt && e.planBoardId === boardId);
  return page ? page.id : null;
}

/** The Plans of a Page's Sections, in the Sections' order: each one's first Plan, then the Plan Boards joined to it. One look at the Boards for them all (the Plan is the Page's: store/planShowing.ts). */
export function getSectionsPlanIds(sections: readonly JournalEntry[]): string[] {
  const boards = cache.journalEntries.filter(e => !e.deletedAt && e.pageType === 'board').sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const out: string[] = [];
  for (const page of sections) {
    const first = page.planBoardId && boards.some(b => b.id === page.planBoardId) ? [page.planBoardId] : [];
    const joined = boards.filter(e => (wholeLinkTo(page, e.id) || wholeLinkTo(e, page.id)) && isPlanKind(e)).map(e => e.id);
    for (const id of [...first, ...joined]) if (!out.includes(id)) out.push(id);
  }
  return out;
}

// A Page's Plans, the first one first, then the others by the day each was made. One pass over the store.
export function getPagePlanIds(pageId: string): string[] {
  const page = liveRow(pageId);
  if (!page || page.pageType === 'board') return [];
  const first = page.planBoardId && liveRow(page.planBoardId) ? page.planBoardId : null;
  const others = cache.journalEntries
    .filter(e => !e.deletedAt && e.id !== first && e.pageType === 'board' && (wholeLinkTo(page, e.id) || wholeLinkTo(e, pageId)) && isPlanKind(e))   // the join first: only a joined Board's Cards are read
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  return [...(first ? [first] : []), ...others.map(e => e.id)];
}

// The plan board a page is paired to (if one has been born), or null. Reads
// `?? null` so callers see the brief's logical "planBoardId: null" for an
// unpaired page even though the field itself stays absent-not-falsy.
export function getPlanBoardId(pageId: string): string | null {
  return getJournalEntry(pageId)?.planBoardId ?? null;
}

// Lazy birth (S2): a page's plan board is created on its FIRST flip — never
// before, never automatically. Idempotent: a second call returns the SAME
// board. Born EMPTY (boxes: []) in OPEN mode, projectId null + origin 'loose',
// so it stays out of every derived view (Journal via origin; Shelf via
// isPairedPlanBoard; Notebook via pageType 'board') until its page is deleted,
// when it orphans into ordinary loose membership. Page is Primary — the plan
// face is subordinate, lazily born, never first. Callers flush the page's own
// unsaved text first (the door handlers do), so the pointer-set merge below
// never clobbers a freshly-typed run.
export function getOrCreatePlanBoard(pageId: string): JournalEntry | null {
  const page = getJournalEntry(pageId);
  if (!page || page.pageType === 'board') return null; // a board is never its own plan face
  if (page.planBoardId) {
    const existing = getJournalEntry(page.planBoardId);
    if (existing) return existing;
    // re-mint is the designed behaviour (a soft-deleted board lands here too), and the stale pointer is cleared at detection, not only by the conditional re-pair below [persistence §27]
    const stalePointerOwner = getJournalEntry(pageId);
    if (stalePointerOwner) {
      const { planBoardId: _stale, ...withoutPointer } = stalePointerOwner;
      saveJournalEntry(withoutPointer as JournalEntry);
    }
  }
  const now = new Date().toISOString();
  const board: JournalEntry = {
    id: generateId(),
    text: '',
    // her Page's Board belongs where the Page does (Nick, Dec 25); a Page in no live Project keeps its Board in none
    projectId: page.projectId && getProject(page.projectId) ? page.projectId : null,
    pageType: 'board',
    boxes: [],
    source: 'page',
    origin: 'loose',
    createdAt: now,
    updatedAt: now,
  };
  saveJournalEntry(board);
  const latest = getJournalEntry(pageId);
  if (latest) saveJournalEntry({ ...latest, planBoardId: board.id });
  return getJournalEntry(board.id);
}

// Explicit pairing FROM the board side (S2): "pair this board with a page…".
// The ONLY way an EXISTING board gains a Write (page) face — never by
// inference. Enforces 1:1 at both ends and refuses to pair a board to a board.
export function pairBoardWithPage(boardId: string, pageId: string): boolean {
  const board = getJournalEntry(boardId);
  const page = getJournalEntry(pageId);
  if (!board || board.pageType !== 'board') return false;
  if (!page || page.pageType === 'board') return false;
  if (page.planBoardId) return false;           // page already paired (1:1)
  if (isPairedPlanBoard(boardId)) return false; // board already paired (1:1)
  saveJournalEntry({ ...page, planBoardId: boardId });
  return true;
}

// Unpair (S2). The page's planBoardId key is DELETED entirely (not set to
// null), restoring the page BYTE-IDENTICAL to its grandfathered shape — "the
// page is untouched," the absent-not-falsy discipline restoreEntry follows.
// The board itself is never touched here; the caller decides its fate.
export function unpairPlanBoard(boardId: string): void {
  const stale = cache.journalEntries.find(e => !e.deletedAt && e.planBoardId === boardId);
  if (!stale) return;
  const live = getJournalEntry(stale.id);
  if (!live) return;
  const { planBoardId: _drop, ...rest } = live;
  unpairedFrom.set(boardId, stale.id);
  saveJournalEntry(rest as JournalEntry);
}

/** Which Page a Plan Board was taken from, this visit (memory only, nothing saved): she who throws the Board away from inside it is left at that Page, and Put It Back pairs them again. */
export const unpairedFrom = new Map<string, string>();

// Test/inspection seam — the pairing view (the wrizoBoard/wrizoNotebook
// convention). Lets bm1.mjs assert lazy birth / explicit pair / unpair / orphan
// without DOM.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoPairing?: unknown }).wrizoPairing = {
    planBoardId: getPlanBoardId,
    pairedPageId: getPairedPageId,
    isPaired: isPairedPlanBoard,
    birth: getOrCreatePlanBoard,
    pair: pairBoardWithPage,
    unpair: unpairPlanBoard,
  };
  // Derived-membership read seam (the wrizoNotebook precedent) — lets bm1.mjs
  // assert Journal/Shelf counts are unaffected by pairing, and that a plan
  // board stays off the Shelf while paired and orphans onto it once its page
  // is deleted.
  (window as unknown as { wrizoDerived?: unknown }).wrizoDerived = {
    journal: () => getJournalPages().map((e) => e.id),
    shelf: () => getShelfEntries().map((e) => e.id),
    notebook: () => getNotebookPages().map((e) => e.id),
  };
}
