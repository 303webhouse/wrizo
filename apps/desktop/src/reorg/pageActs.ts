import { useSyncExternalStore } from 'react';
import type { JournalEntry, Project } from '../types';
import { generateId, getDrawers, getJournalEntries, getJournalEntry, getProject, getSystemKind, isAutoSet, isPairedPlanBoard, saveJournalEntry, setProjectDrawer, setPageHome } from '../store/persistence';
import { clone } from '../store/persistence/core';
import { compareSections, createSet } from '../store/place';
import { newTargetOf, projectOfEntry } from './railData';
import { docCalled } from '../store/docName';
import { carryExport } from './docSettings';

// THE PAGES POP-OUT'S THREE ACTS (Nick, Dec 19, 12:54 pm: "a way to Move, Copy To, and Trash the Current Page", the same from a right-click on any Recent row, plus "Add to This Project" when she is in a Project, and
// "a dialog box should ask if they are sure"; Fable's 12:56 pm). Trash is the delete gate's own (store/deleteGate.ts), asked with the Page's name. Move, Copy To and Add to This Project are here, and a request for one
// is held here until the dialog (PageActDialog.tsx) answers: nothing is written before she says yes.
//
// WHAT A "PAGE" IS HERE. A Doc is one thing: a set she made is ONE Doc whose Parts are its Sections; each page of a Project's own lazy first set (isAutoSet), and a loose page, is a one-Part Doc (reorg/railData.ts).
// So a Page with Sections moves and copies WHOLE: it never splits a Doc across two Projects. NO NEW SAVED FIELD: a Move writes what a move always wrote (a set's drawerId, or a page's projectId), a Copy writes
// existing fields onto new records.
//
// NEVER LOSE A PAGE. A Move is ONE write of one record where it can be (a Doc she made: its set's drawerId), and where it needs a new home first (a loose page, or one in a Project's own set, moving to a Project)
// the new home is written FIRST and the page last, so a stop between the two leaves the Page where it was, whole, and at most an empty set behind. A Copy writes the new home first and each new Page after,
// and never touches the original: a stop leaves her original and a part of the copy.

export type PageActVerb = 'move' | 'copy' | 'add';
export interface PageActRequest { verb: PageActVerb; entryId: string; name: string; /** 'add' knows where it goes; move and copy ask first */ target?: string }

const listable = (e: JournalEntry): boolean => !e.deletedAt && !e.purgedAt && !getSystemKind(e) && !isPairedPlanBoard(e.id) && e.pageType !== 'board';

/** The Doc a Page belongs to: its set (a set she made) and its Sections in her order, or just the one Part. */
export function docOfPage(entryId: string): { set: Project | null; parts: JournalEntry[]; lead: JournalEntry } | null {
  const e = getJournalEntry(entryId);
  if (!e) return null;
  const set = e.projectId ? getProject(e.projectId) ?? null : null;
  if (!set || isAutoSet(set)) return { set: null, parts: [e], lead: e };
  const parts = getJournalEntries().filter((x) => x.projectId === set.id && listable(x)).sort(compareSections);
  return parts.some((x) => x.id === entryId) ? { set, parts, lead: e } : { set: null, parts: [e], lead: e };
}

/** How many Sections go with it (1 when it is alone). */
export function sectionCount(entryId: string): number {
  return docOfPage(entryId)?.parts.length ?? 1;
}

/** The Projects a Page can go to: every live Project but the one it is in. */
export function otherProjects(entryId: string): { id: string }[] {
  const e = getJournalEntry(entryId);
  const here = e ? projectOfEntry(e) : null;
  return getDrawers().filter((d) => !d.deletedAt && d.id !== here).map((d) => ({ id: d.id }));
}

/** The Project she is in, when it is a real one (not the Notebook, not Unfiled). */
export function liveProject(here: string | null): string | null {
  return here != null && getDrawers().some((d) => d.id === here && !d.deletedAt) ? here : null;
}

export type PageActResult = 'done' | 'same' | 'gone';

/** MOVE: the whole Doc to a Project. */
export function moveDoc(entryId: string, drawerId: string, untitled: string): PageActResult {
  const doc = docOfPage(entryId);
  if (!doc || !getDrawers().some((d) => d.id === drawerId && !d.deletedAt)) return 'gone';
  if (projectOfEntry(doc.lead) === drawerId) return 'same';
  if (doc.set) { setProjectDrawer(doc.set.id, drawerId); return 'done'; }   // a Doc she made: one write of one record
  const home = newTargetOf(drawerId, untitled);   // the new home first (a set, when the Project had none of its own), the page last
  if (!home || !('binderId' in home)) return 'gone';
  return setPageHome(entryId, home.binderId) === 'filed' ? 'done' : 'gone';
}

/** What a copy of a Page keeps of it: her words, its settings, its tags, its ink and its script. Not its notes or tutor thread, its Board place (the plan Board it was paired with), its links,
 *  nor its importedAt. One list for Copy To (below, in a new record) and for Save a Copy (store/savedCopies.ts, under the same id). */
export function keptOf(e: JournalEntry): JournalEntry {
  const c = clone(e);
  for (const k of ['importedAt', 'planBoardId', 'pageLinks', 'tutor', 'beatId', 'routedProjectIds', 'sessionId', 'shelved', 'starred', 'deletedAt', 'purgedAt'] as const) delete c[k];
  return c;
}
function copyOf(e: JournalEntry, projectId: string, now: string): JournalEntry {
  const c = keptOf(e);
  c.id = generateId();
  c.projectId = projectId;
  c.origin = 'project';
  c.createdAt = now;
  c.updatedAt = now;
  return c;
}

/** COPY: the whole Doc into a Project, her original untouched. Returns the new Page that matches the one she copied (null when nothing was copied). */
export function copyDoc(entryId: string, drawerId: string, untitled: string, copyWord: string): string | null {
  const doc = docOfPage(entryId);
  if (!doc || !getDrawers().some((d) => d.id === drawerId && !d.deletedAt)) return null;
  const now = new Date().toISOString();
  let home: string;
  if (doc.set) home = createSet(drawerId, `${docCalled(doc.set)} ${copyWord}`.trim()).id;
  else { const t = newTargetOf(drawerId, untitled); if (!t || !('binderId' in t)) return null; home = t.binderId; }
  let mine: string | null = null;
  for (const part of doc.parts) {
    const made = copyOf(part, home, now);
    saveJournalEntry(made);
    if (part.id === entryId) mine = made.id;
  }
  if (mine) carryExport(mine, entryId);   // its files come out as the original's do (Fable, Dec 26)
  return mine;
}

/** THE BIN TAKES THE PAGE (Fable, Dec 25): the ids of every Section of it. The two bins trash them themselves, at one moment and inside the gate's own ask, so the Trash brings the Page back whole.
 *  One Section is trashed from its own row in Sections (reorg/PartsList.tsx). */
export function sectionIds(entryId: string): string[] {
  return docOfPage(entryId)?.parts.map((p) => p.id) ?? [];
}

/** What that ask names: the Page by its name, and how many Sections go with it. */
export function trashAsk(entryId: string, name: string, one: string, many: string): string {
  const doc = docOfPage(entryId), n = doc?.parts.length ?? 1;
  const called = (doc?.set ? docCalled(doc.set) : '') || name.trim();
  return (n > 1 ? many : one).replace('{name}', () => called).replace('{n}', String(n));
}

// ---- the one held request (the deleteGate's own shape) ----
let pending: PageActRequest | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
/** Hold a Move, a Copy To or an Add to This Project; the dialog asks. */
export function requestPageAct(req: PageActRequest): void { pending = req; notify(); }
export function cancelPageAct(): void { if (pending) { pending = null; notify(); } }
export function usePendingPageAct(): PageActRequest | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => pending);
}
