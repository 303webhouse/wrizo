import { useSyncExternalStore } from 'react';
import type { JournalEntry, Project } from '../types';
import { createDrawer, generateId, getDrawers, getJournalEntries, getJournalEntry, getProject, getSystemKind, isAutoSet, isPairedPlanBoard, saveJournalEntry, setProjectDrawer, setPageHome } from '../store/persistence';
import { clone } from '../store/persistence/core';
import { compareSections, createSet } from '../store/place';
import { docsOf, newTargetOf, projectOfEntry, type RailDoc } from './railData';
import { ensureDoc, placeAtEnd } from './parts';
import { liveBoxes } from '../store/boxTombstones';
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

export type PageActVerb = 'move' | 'copy' | 'add' | 'pin';
export interface PageActRequest { verb: PageActVerb; entryId: string; name: string; /** an Add to This Project knows where it goes; a move, a copy and an Add to a Project ask first */ target?: string; /** the others that go with it: several Cards of the Shelf in her hand (Fable, Dec 26) */ also?: readonly string[] }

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

/** The Boards a Page can be pinned to: every Board of hers that does not hold it yet, the newest first, each with the Project it is in. (The old sheet asked for the document first and the Board after.) */
export function boardsFor(entryId: string): { id: string; project: string | null }[] {
  return getJournalEntries().filter((b) => b.pageType === 'board' && b.id !== entryId && !b.deletedAt && !b.purgedAt && !getSystemKind(b) && !liveBoxes(b.boxes ?? []).some((x) => x.kind === 'page-pin' && x.entryId === entryId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((b) => ({ id: b.id, project: projectOfEntry(b) }));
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

/** OUT OF ITS PROJECT (Fable, Dec 31): the whole Doc, or the Board, in no Project. A Move offered only the other Projects, and where she has one there was no way out of it. */
export const homeOf = (entryId: string): string | null => { const e = getJournalEntry(entryId); return e ? liveProject(projectOfEntry(e)) : null; };
export function moveOut(entryId: string): PageActResult {
  const doc = docOfPage(entryId);
  if (!doc) return 'gone';
  if (homeOf(doc.lead.id) == null) return 'same';
  if (doc.set) { setProjectDrawer(doc.set.id, null); return 'done'; }
  return setPageHome(entryId, 'shelf') === 'filed' ? 'done' : 'gone';
}

/** THE PAGES THAT CAN TAKE IT AS A SECTION (Fable, Dec 26): those of the Project it goes to, newest first, each by its first Section. Only a Page of one Section goes into another; a screenplay into a screenplay and prose
 *  into prose; a Board into none. The old "Add to…" sheet was the one road to it, in the old words (MOVES, COPIES, "File here as new Page"). */
export function takersIn(entryId: string, drawerId: string, called: (d: RailDoc) => string): { id: string; name: string }[] {
  const e = getJournalEntry(entryId), doc = docOfPage(entryId);
  if (!e || e.pageType === 'board' || !doc || doc.parts.length > 1) return [];
  const script = e.pageType === 'script', at = (d: RailDoc): string => d.parts.map((p) => p.updatedAt).sort().pop() ?? '';
  return docsOf(drawerId).filter((d) => d.parts.length > 0 && !d.parts.some((p) => p.id === entryId) && (d.parts[0].pageType === 'script') === script)
    .sort((a, b) => at(b).localeCompare(at(a))).map((d) => ({ id: d.parts[0].id, name: called(d) }));
}

/** INTO ANOTHER PAGE, as its last Section. The Page it goes into has its own set first (reorg/parts.ts ensureDoc), and this one moves last, so a stop between leaves both whole. */
export function moveInto(entryId: string, leadId: string): PageActResult {
  const e = getJournalEntry(entryId), r = e ? ensureDoc(leadId) : null;
  if (!e || !r || !r.ok) return 'gone';
  if (e.projectId === r.docId) return 'same';
  if (setPageHome(entryId, r.docId) !== 'filed') return 'gone';
  placeAtEnd(entryId);
  return 'done';
}

/** The same with a copy: her original stays where it is. */
export function copyInto(entryId: string, leadId: string): string | null {
  const e = getJournalEntry(entryId), r = e ? ensureDoc(leadId) : null;
  if (!e || !r || !r.ok) return null;
  const made = copyOf(e, r.docId, new Date().toISOString());
  saveJournalEntry(made);
  placeAtEnd(made.id);
  return made.id;
}

/** SEVERAL AT ONCE. Her Pages in the order they were begun, and her Boards. `one`: every Page of them is one Section, and all are prose or all are scripts, so they can be Sections of one Page. */
export function sortedOf(ids: readonly string[]): { pages: string[]; boards: string[]; one: boolean } {
  const all = ids.map((id) => getJournalEntry(id)).filter((e): e is JournalEntry => !!e), pages = all.filter((e) => e.pageType !== 'board').sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return { pages: pages.map((e) => e.id), boards: all.filter((e) => e.pageType === 'board').map((e) => e.id), one: pages.length > 0 && new Set(pages.map((e) => e.pageType === 'script')).size === 1 && pages.every((e) => docOfPage(e.id)?.parts.length === 1) };
}

/** TOGETHER AS ONE NEW PAGE, a Section each, in that order: a month of mornings becomes December. The new Page's set is written first and each goes into it after, so a stop leaves what has not gone where it was. */
export function gather(ids: readonly string[], drawerId: string, title: string, copy: boolean): void {
  const home = createSet(drawerId, title).id, now = new Date().toISOString();
  ids.forEach((id) => {
    const e = getJournalEntry(id);
    if (!e) return;
    if (copy) { const made = copyOf(e, home, now); saveJournalEntry(made); placeAtEnd(made.id); } else if (setPageHome(id, home) === 'filed') placeAtEnd(id);
  });
}

/** A new Project by the name she gives it, for a Page that has none to go to. */
export function newProject(name: string, or: string): string {
  const taken = new Set(getDrawers().map((d) => d.name)), want = name.replace(/\s+/g, ' ').trim() || or;
  let made = want;
  for (let n = 2; taken.has(made); n += 1) made = `${want} ${n}`;
  return createDrawer(made).id;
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
// a check asks for several here (window.wrizoPageAct, as store/persistence/seams.ts's own do); never read by the app
if (typeof window !== 'undefined') (window as unknown as { wrizoPageAct?: unknown }).wrizoPageAct = requestPageAct;
export function cancelPageAct(): void { if (pending) { pending = null; notify(); } }
export function usePendingPageAct(): PageActRequest | null {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => pending);
}
