import { rowsOfCard } from '../store/cardKinds';
import { boardName, firstPlainLine } from '../store/entryText';
import { isPictureField } from '../store/peoplePickers';
import { liveBoxes } from '../store/boxTombstones';
import { namedCards } from '../store/cardNames';
import { SOURCE_KIND_ID } from '../store/sourceKind';
import { editorPlainText } from '../store/lineRows';
import type { JournalEntry } from '../types';
import type { MentionSection } from '../store/mentions';
import { getBinderPages, getJournalEntry, getProject, isAutoSet } from '../store/persistence';
import { compareSections } from '../store/place';
import { scriptElements } from '../store/scriptWhole';
import { kindedCards, type BibleBoard } from '../store/storyBible';
import { bibleBoards } from '../store/storyBibleStore';
import { menuTypeOf } from './docSettings';
import { readNotes } from './footnotes';
import { listOf, projectOfEntry, type RailDoc } from './railData';
import { flushOpenScript } from './search/openScript';
import { docCalled } from '../store/docName';
import { pictureOfSlot } from '../store/ownPicture';

// WHERE DID I SAY THAT?, WHAT IS READ (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3). Her Project as Search's "This Project" has it (./railData.ts `listOf`): every Page in her order, each Page's
// Sections in her order, and every Board of every Page. The Trash and her notes are never listed there. Read when she opens the list or a name, never on a key. Nothing is written.

export interface SaidSection extends MentionSection { name: string }
export interface SaidPage { id: string; name: string; sections: SaidSection[] }
export interface SaidScope { project: string | null; here: string; pages: SaidPage[]; boards: BibleBoard[] }

/** Which Page an entry is part of: its set where she made one, else the Section by itself (./partsSeam.ts's rule, without counting words). */
export function docIdOf(entry: JournalEntry): string {
  const set = entry.projectId ? getProject(entry.projectId) : null;
  return set && !isAutoSet(set) ? set.id : entry.id;
}

/** Whether the door is offered on this Page: a Story, a Script, or any Page whose Project has a Person or a Place Card (the brief, part 1). */
export function saidOffered(entryId: string): boolean {
  const type = menuTypeOf(entryId);
  if (type === 'story' || type === 'script') return true;
  const entry = getJournalEntry(entryId);
  const project = entry ? projectOfEntry(entry) : null;
  if (project == null) return false;
  const list = listOf(project);
  return [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)].some((b) => kindedCards({ id: b.id, name: '', boxes: liveBoxes(b.boxes) }).some((c) => c.kind !== 'house'));
}

/** Whether this Card is a Person's or a Place's. */
export function saidKind(boards: readonly BibleBoard[], boardId: string, cardId: string): boolean {
  const board = boards.find((b) => b.id === boardId);
  return !!board && kindedCards(board).some((c) => c.card.id === cardId && c.kind !== 'house');
}

/** Whether this Card has a kind: any such Card's own box carries the row (Fable, Dec 24). A Source Card is a reference, not one of hers. */
export function saidCarded(boards: readonly BibleBoard[], boardId: string, cardId: string): boolean {
  const board = boards.find((b) => b.id === boardId);
  return !!board && namedCards([board]).some((c) => c.card.id === cardId && !!c.card.cardKind && c.card.cardKind !== SOURCE_KIND_ID);
}

/** The picture on a Card (its picture field), as Story Bible reads it: a file of the same Board. */
export function saidPicture(boards: readonly BibleBoard[], boardId: string, cardId: string): string | undefined {
  const boxes = liveBoxes(boards.find((b) => b.id === boardId)?.boxes);
  const card = boxes.find((b) => b.id === cardId);
  const value = card ? rowsOfCard(boxes, card).find((r) => isPictureField(r.id))?.value : undefined;
  return pictureOfSlot(value, (e, b) => (e === boardId ? boxes.find((x) => x.id === b) : undefined));
}

/** her Card's Portrait as it is saved, for a person kept from the Silhouettes tray (reorg/KeptFigure.tsx draws one; anything else is not) */
export function saidKept(boards: readonly BibleBoard[], boardId: string, cardId: string): unknown {
  const boxes = liveBoxes(boards.find((b) => b.id === boardId)?.boxes);
  const card = boxes.find((b) => b.id === cardId);
  return card ? rowsOfCard(boxes, card).find((r) => isPictureField(r.id))?.value : undefined;
}

/** `untitled` is the word for a Page or Section with no name. */
export function saidScope(entryId: string, untitled: string): SaidScope | null {
  const entry = getJournalEntry(entryId);
  if (!entry) return null;
  flushOpenScript(entryId);   // a script Page saves on its own clock: words typed a moment ago are read with the rest
  // her Page is its set where she made one, else the Section by itself (./partsSeam.ts has the same rule; read here without it, which counts every word of every Page)
  const set = entry.projectId ? getProject(entry.projectId) : null;
  const made = set && !isAutoSet(set) ? set : null;
  const hereId = docIdOf(entry);
  const project = projectOfEntry(entry);
  const list = project != null ? listOf(project) : null;
  // the open prose Section's words are the screen's (the Page saves them on its own clock, as the Names tab reads them)
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  const shown = editor ? editorPlainText(editor) : '';
  const sectionsOfSet = (id: string): JournalEntry[] => getBinderPages(id).filter((e) => e.pageType !== 'board' && !e.deletedAt).sort(compareSections);
  const docs: RailDoc[] = [...(list?.docs ?? [])];
  const idOf = (d: RailDoc): string => d.set?.id ?? d.parts[0]?.id ?? '';
  // the Page she is on, where the Project's list leaves it out (a Page with nothing listed yet); a Board is not a Page
  if (entry.pageType !== 'board' && !docs.some((d) => idOf(d) === hereId)) docs.push({ set: made, parts: made ? sectionsOfSet(made.id) : [entry], boards: [] });
  // a Board of a Page on the Shelf has no Project to read: its own Page's Sections are read, so its Card says what that Page's list says (Fable, Dec 23)
  if (entry.pageType === 'board' && !list && set) docs.push({ set: made, parts: sectionsOfSet(set.id), boards: [] });
  const titled = (e: JournalEntry): string => (e.pageSettings as { name?: string } | null | undefined)?.name?.trim() || firstPlainLine(e.text ?? '') || untitled;
  const pages = docs.filter((d) => d.parts.length).map((d): SaidPage => ({
    id: idOf(d),
    name: (d.set ? docCalled(d.set) : '') || titled(d.parts[0]),
    sections: d.parts.map((e): SaidSection => (e.pageType === 'script'
      ? { id: e.id, name: titled(e), elements: scriptElements(e) }
      : { id: e.id, name: titled(e), text: readNotes((e.id === entryId && shown) || (e.text ?? '')).body })),
  }));
  const listed = list ? [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)] : [];
  const boards = new Map<string, BibleBoard>(listed.map((b) => [b.id, { id: b.id, name: boardName(b.text, untitled), boxes: liveBoxes(b.boxes) }] as const));
  // a Board linked to this Page from outside its Project is read too, as the Names tab reads it
  const mine = made ? sectionsOfSet(made.id).map((e) => e.id) : [entry.id];
  for (const b of bibleBoards(entryId, untitled, mine)) if (!boards.has(b.id)) boards.set(b.id, b);
  return { project, here: hereId, pages, boards: [...boards.values()] };
}
