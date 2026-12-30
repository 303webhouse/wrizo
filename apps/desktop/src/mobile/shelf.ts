// WHAT THE PHONE'S SCREENS LIST (MOBILE slice 1, item 1). Pure READS of what is already stored, by the desk's own read-time rules, so the phone and the desk never disagree about what a Doc, a Project or a
// Board is: reorg/railData.ts (what is a Doc, a Project, Unfiled), reorg/partsSeam.ts (a Doc's Parts and names), the Plan tab's own rows (planOps, planPart) and the Assets tab's own groups (grafts, assetGroups).
// Nothing here writes, and nothing here is a new saved field. No word a writer sees is typed here: the stand-in for a nameless thing is handed in by the screen.
import type { Box, JournalEntry } from '../types';
import { getJournalEntries, getJournalEntry, getPairedPageId, getPlanBoardId, getProject, getSystemKind, isAutoSet, isPairedPlanBoard } from '../store/persistence';
import { allDocRows, listOf, projectOfEntry, railProjects, unfiledDocs, unfiledMembers, type DocRow } from '../reorg/railData';
import { docCalled } from '../store/docName';
import { partsOfDoc } from '../reorg/partsSeam';
import { planRows, titleOfText } from '../reorg/backMenu/planOps';
import { partOfRow } from '../reorg/backMenu/planPart';
import { assetGroupsOf } from '../reorg/backMenu/assetGroups';
import { docAssetsOf } from '../reorg/docSettings';
import { graftsOf, planGroupOf } from '../store/grafts';
import type { RailRecord } from '../reorg/railSaved';   // the TYPE only: that module starts the desk's own rail sync when it is loaded, and the phone only reads
import { isDefaultRoot } from '../store/place';
import { deskTerm } from '../store/deskLexicon';
import { firstPlainLine, plainLines } from '../store/entryText';
import { liveBoxes } from '../store/boxTombstones';
import { getNotePages, noteOnPage } from '../store/notePages';
import { colorHex, isPartColor } from '../reorg/parts';
import { placesOfDoc, type DocPlaces } from './docBoards';

export interface Line { id: string; name: string; updatedAt: string; plan?: true }
export interface ProjectLine { id: string; name: string }

const live = (e: JournalEntry | null | undefined): e is JournalEntry => !!e && !e.deletedAt && !e.purgedAt;
const short = (s: string): string => (s.length > 60 ? s.slice(0, 60) + '…' : s);
// a loose page with a drawing and no words goes by the desk's own word for it, as the computer's lists name it (THE WALK, Dec 25)
const sketchName = (e: JournalEntry): string => (!e.text.trim() && e.strokes?.length && !e.pageSettings?.name?.trim() ? deskTerm('reorgSketch') : '');
const byRecent = (a: Line, b: Line): number => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);

export const boardName = (e: JournalEntry | null | undefined, untitled: string): string => short(firstPlainLine(e?.text ?? '') || untitled);
// a Board paired with a Page is listed and marked `plan` (Fable, Nov 30 6:12 pm); untitled, it goes by its Page's name
const boardLine = (e: JournalEntry, untitled: string): Line => {
  const pageId = getPairedPageId(e.id);
  const name = !e.text.trim() && pageId ? titleOfText(getJournalEntry(pageId)?.text) || boardName(e, untitled) : boardName(e, untitled);
  return { id: e.id, name, updatedAt: e.updatedAt, ...(pageId ? { plan: true as const } : {}) };
};

/** A Doc as a row: its set's name, or its one page's. The id is the entry changed last (the way in). */
function docLine(row: DocRow, untitled: string): Line {
  return { id: row.lead.id, name: short((row.set ? docCalled(row.set) : sketchName(row.lead) || partsOfDoc(row.lead).doc.name) || untitled), updatedAt: row.lead.updatedAt };
}

/** A Page's words as lines, read without their marks, from the Section she worked in last that has any (a Page with Sections may hold none itself). */
export function pageLines(entryId: string): string[] {
  const e = getJournalEntry(entryId);
  if (!live(e)) return [];
  const ids = partsOfDoc(e).parts.map((p) => p.id);
  const parts = (ids.length ? ids : [entryId]).map((id) => getJournalEntry(id)).filter(live).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const part of parts) { const lines = plainLines(noteOnPage(part.text).words); if (lines.length) return lines; }
  return [];
}

export function docLines(untitled: string): Line[] {
  return allDocRows().map((r) => docLine(r, untitled));
}

/** ON YOUR DESK (Send to Desk, Fable Dec 1, 8:55 pm): the Doc she was last working in at the desk. Read from the resume stamp the desk already saves with every Page edit in a Doc (a set's lastActivityAt), else its newest Part; nothing is saved.
 *  Only a Doc of Parts (a set), so a note she sent from the phone, a new Journal Page, is never it. Its id is the Part changed last, the way in (as docLines gives). */
export function onDeskDoc(untitled: string): Line | null {
  const at = (r: DocRow): string => r.set?.lastActivityAt || r.lead.updatedAt;
  const top = allDocRows().filter((r) => r.set).sort((a, b) => at(b).localeCompare(at(a)) || a.lead.id.localeCompare(b.lead.id))[0];
  return top ? docLine(top, untitled) : null;
}

export interface DocView { name: string; setId: string | null; parts: Array<{ id: string; name: string; script: boolean }> }
/** The Doc an entry is a Part of (a loose page is a Doc of one Part), or null when it is gone. */
export function docView(entryId: string, untitled: string): DocView | null {
  const e = getJournalEntry(entryId);
  if (!live(e) || e.pageType === 'board') return null;
  const d = partsOfDoc(e);
  return { name: (d.doc.set ? '' : sketchName(e)) || d.doc.name || untitled, setId: d.doc.set?.id ?? null, parts: d.parts.map((p) => ({ id: p.id, name: p.name || untitled, script: p.kind === 'script' })) };
}

export function projectLines(notebook: string, root: string): ProjectLine[] {
  return railProjects(notebook).map((p) => ({ id: p.id, name: p.drawer && isDefaultRoot(p.drawer) ? root : p.name }));
}

export function projectContents(projectId: string, untitled: string): { docs: Line[]; boards: Line[] } {
  const list = listOf(projectId);
  const docs = list.docs.map((d) => docLine({ set: d.set, parts: d.parts, lead: [...d.parts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] }, untitled));
  const boards = [...list.boards.map((b) => b.board), ...list.docs.flatMap((d) => d.boards)].map((b) => boardLine(b, untitled));
  return { docs, boards };
}

export function unfiledLines(untitled: string): { docs: Line[]; boards: Line[] } {
  const mine = unfiledMembers();
  return {
    docs: unfiledDocs().map((d) => docLine({ set: d.set, parts: d.parts, lead: [...d.parts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0] }, untitled)).sort(byRecent),
    boards: mine.filter((e) => e.pageType === 'board').map((e) => boardLine(e, untitled)).sort(byRecent),
  };
}

/** Every Board she can open: not a system Board, not deleted. A Page's Plan Board is among them, marked `plan`. */
export function allBoardLines(untitled: string): Line[] {
  return getJournalEntries()
    .filter((e) => e.pageType === 'board' && live(e) && e.origin !== 'system' && !getSystemKind(e))
    .map((e) => boardLine(e, untitled))
    .sort(byRecent);
}

/** Pinned: her pinned Projects, in her order, from the account's rail record (read only). */
export function pinnedLines(rail: unknown, notebook: string, root: string): ProjectLine[] {
  if (!rail) return [];
  const all = new Map(projectLines(notebook, root).map((p) => [p.id, p]));
  // the desk's own rule for a pin (railSaved isPinnedFact and pinnedIdsOf): a pin stands unless it was removed after it was made; hers in her order
  return Object.entries((rail as RailRecord).pins ?? {})
    .filter(([, p]) => !!p && !(p.removedAt && p.removedAt >= p.at))
    .sort(([ia, a], [ib, b]) => a.order - b.order || (ia < ib ? -1 : 1))
    .map(([id]) => all.get(id))
    .filter((p): p is ProjectLine => !!p);
}

const cardLine = (b: Box): string => (b.kind === 'text' ? b.text ?? '' : b.kind === 'page-pin' && b.entryId ? titleOfText(getJournalEntry(b.entryId)?.text) : '');

export interface Found { key: string; kind: 'doc' | 'board' | 'card' | 'note'; label: string; where: string; to: string[] }
/** Find reaches a word across her Docs (names and every Part), her notes (the Cards of her Notes Boards, newest first, as the desk's Notes lists them) and her cards (on any Board, a plan face too). Never anything deleted, never another system Board. */
export function findLines(q: string, untitled: string): Found[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  const has = (s: string | undefined): boolean => (s ?? '').toLowerCase().includes(needle);
  const snippet = (s: string): string => {
    const line = plainLines(s).find((l) => has(l)) ?? plainLines(s)[0] ?? '';
    const at = Math.max(0, line.toLowerCase().indexOf(needle) - 30);
    return (at ? '…' : '') + short(line.slice(at));
  };
  const out: Found[] = [];
  for (const row of allDocRows()) {
    const name = docLine(row, untitled).name;
    const inParts = row.parts.filter((p) => has(p.text));
    // a Doc found by its name alone is listed once; one found in its words is listed by those Parts (a loose page is named by its own first line, so it would otherwise be listed twice)
    if (inParts.length === 0 && has(name)) out.push({ key: 'd' + row.lead.id, kind: 'doc', label: name, where: '', to: ['doc', row.lead.id, 'read', row.lead.id] });
    for (const p of inParts) out.push({ key: 'p' + p.id, kind: 'doc', label: name, where: snippet(p.text), to: ['doc', row.lead.id, 'read', p.id] });
  }
  const noteMade = (b: Box): string => b.madeAt ?? b.updatedAt ?? '';
  const notes = getJournalEntries().filter((e) => e.pageType === 'board' && live(e) && getSystemKind(e) === 'notes')
    .flatMap((e) => liveBoxes(e.boxes).filter((b) => b.kind === 'text' && has(b.text)).map((b) => ({ board: e.id, box: b })))
    .sort((a, b) => noteMade(b.box).localeCompare(noteMade(a.box)) || b.box.z - a.box.z);
  for (const n of notes) out.push({ key: 'n' + n.board + n.box.id, kind: 'note', label: snippet(n.box.text ?? ''), where: '', to: ['card', n.board, n.box.id] });
  // a note with a picture or a drawing is a Page of type note, in no list of her Docs: it is found here, as a note
  for (const p of getNotePages()) if (has(p.words)) out.push({ key: 't' + p.id, kind: 'note', label: snippet(p.words), where: '', to: ['doc', p.id, 'read'] });
  for (const e of getJournalEntries()) {
    if (e.pageType !== 'board' || !live(e) || e.origin === 'system' || getSystemKind(e)) continue;
    const name = boardName(e, untitled);
    if (has(e.text)) out.push({ key: 'b' + e.id, kind: 'board', label: name, where: '', to: ['board', e.id, 'wall'] });
    for (const c of liveBoxes(e.boxes)) if (c.kind === 'text' && has(c.text)) out.push({ key: 'c' + e.id + c.id, kind: 'card', label: snippet(c.text ?? ''), where: isPairedPlanBoard(e.id) ? '' : name, to: ['card', e.id, c.id] });
  }
  return out.slice(0, 80);
}

export interface PlanLine { key: string; depth: number; title: string; hint: string; written: boolean; partId: string | null; partName: string | null }
/** The Doc's Plan as one list: each Part's own plan Board (each once), in the Parts' order, rows as the desk's Plan tab shows them. A row is ticked when its Part has words: read, never saved. */
export function planView(entryId: string, untitled: string): PlanLine[] {
  const doc = docView(entryId, untitled);
  if (!doc) return [];
  const seen = new Set<string>();
  const out: PlanLine[] = [];
  for (const part of doc.parts) {
    const boardId = getPlanBoardId(part.id);
    const board = boardId ? getJournalEntry(boardId) : null;
    if (!live(board) || seen.has(board.id)) continue;
    seen.add(board.id);
    const hidden = new Set<string>(getJournalEntry(part.id)?.pageSettings?.hiddenPlanCards ?? []);
    for (const r of planRows(liveBoxes(board.boxes), hidden, (b) => cardLine(b))) {
      const to = partOfRow(board.id, r.boxId, doc.setId);
      out.push({ key: board.id + r.boxId, depth: r.depth, title: r.title, hint: r.hint, written: !!to?.written, partId: to?.id ?? null, partName: to ? doc.parts.find((p) => p.id === to.id)?.name ?? null : null });
    }
  }
  return out;
}

export interface CardLine { key: string; boardId: string; boxId: string; name: string }
export interface AssetList { cards: CardLine[]; boards: Line[]; pages: Line[] }
export interface AssetsView { part: AssetList; doc: AssetList }
const empty = (): AssetList => ({ cards: [], boards: [], pages: [] });

/** The open Part's assets (the desk's Assets tab rows) and the whole Doc's (its Doc assets, and the Boards connected to it). */
export function assetsView(partId: string, untitled: string): AssetsView {
  const view: AssetsView = { part: empty(), doc: empty() };
  const seen = new Set<string>();
  const add = (into: AssetList, entryId: string, boxId?: string): void => {
    const e = getJournalEntry(entryId);
    if (!live(e)) return;
    const key = entryId + '|' + (boxId ?? '');
    if (seen.has((into === view.doc ? 'doc ' : 'part ') + key)) return;
    seen.add((into === view.doc ? 'doc ' : 'part ') + key);
    if (boxId) {
      const box = liveBoxes(e.boxes).find((b) => b.id === boxId);
      if (box) into.cards.push({ key, boardId: entryId, boxId, name: short(firstPlainLine(cardLine(box)) || untitled) });
    } else if (e.pageType === 'board') into.boards.push(boardLine(e, untitled));
    else into.pages.push({ id: e.id, name: short(partsOfDoc(e).parts.find((p) => p.id === e.id)?.name || untitled), updatedAt: e.updatedAt });
  };
  const grafts = graftsOf({ entryId: partId });
  if (grafts) {
    for (const group of assetGroupsOf(grafts, planGroupOf(partId), () => '')) {
      if (group.kind === 'tags') continue;
      if (group.head && !group.own && group.boardId) add(view.part, group.boardId);
      for (const item of group.items) add(view.part, item.row.entryId, item.row.boxId);
    }
  }
  for (const a of docAssetsOf(partId)) add(view.doc, a.entryId, a.boxId);
  const doc = docView(partId, untitled);
  if (doc?.setId) {
    const places = placesOfDoc(doc.setId);
    for (const b of places.kind === 'many' ? places.boards : places.kind === 'one' ? [places.board] : []) add(view.doc, b.id);
  }
  return view;
}

/** A Doc chosen as the place for a note: ITS OWN connected Boards. A Doc she made: docBoards.ts. A loose page: the Boards linked to that page (never every Board of the set it happens to sit in). Nothing is made for a Doc. */
export function placesFor(entryId: string): DocPlaces {
  const doc = docView(entryId, '');
  if (!doc) return { kind: 'none' };
  if (doc.setId) return placesOfDoc(doc.setId);
  const boards = (graftsOf({ entryId })?.Boards ?? [])
    .map((r) => getJournalEntry(r.entryId))
    .filter((e): e is JournalEntry => live(e) && e.pageType === 'board' && !getSystemKind(e) && !isPairedPlanBoard(e.id))
    .map((e) => ({ id: e.id, updatedAt: e.updatedAt }));
  if (boards.length === 0) return { kind: 'none' };
  return boards.length === 1 ? { kind: 'one', board: boards[0] } : { kind: 'many', boards };
}

// ---- the readouts the test version draws (counts, her own colours, a Board's Doc). Reads only. ----
export interface DocCounts { parts: number; boards: number }
/** A Doc's row: how many Parts it has, and how many Boards are connected to it. */
export function docCounts(entryId: string): DocCounts {
  const p = placesFor(entryId);
  return { parts: docView(entryId, '')?.parts.length ?? 0, boards: p.kind === 'many' ? p.boards.length : p.kind === 'one' ? 1 : 0 };
}
export function projectCounts(projectId: string): { docs: number; boards: number } {
  const c = projectContents(projectId, '');
  return { docs: c.docs.length, boards: c.boards.length };
}
/** A stored colour (a slot a to f, or her own #RRGGBB) as the companion draws it; null where she never picked one. */
const drawn = (v: unknown): string | null => colorHex(v) ?? (isPartColor(v) ? `var(--mc-tag-${v})` : null);
export function partColours(entryId: string): Record<string, string | null> {
  const e = getJournalEntry(entryId);
  return live(e) && e.pageType !== 'board' ? Object.fromEntries(partsOfDoc(e).parts.map((p) => [p.id, drawn(p.hex ?? p.color)])) : {};
}
export const cardColour = (boardId: string, boxId: string): string | null => drawn(liveBoxes(getJournalEntry(boardId)?.boxes).find((b) => b.id === boxId)?.color);
/** The Project a Page or a Board stands in, by its name; null when it is in none. */
export function homeOf(entryId: string, notebook: string, root: string): ProjectLine | null {
  const e = getJournalEntry(entryId);
  const at = live(e) ? projectOfEntry(e) : null;
  return at ? projectLines(notebook, root).find((p) => p.id === at) ?? null : null;
}

/** The Doc a Board is filed in, by its name; null for a Board that is in none. */
export function boardDocName(boardId: string): string | null {
  const id = getJournalEntry(boardId)?.projectId;
  const set = id ? getProject(id) : null;
  return set && !isAutoSet(set) ? docCalled(set) : null;
}
