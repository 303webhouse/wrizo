import { rowsOfCard } from '../store/cardKinds';
import { boardName } from '../store/entryText';
import { isPictureField } from '../store/peoplePickers';
import { liveBoxes } from '../store/boxTombstones';
import { editorPlainText } from '../store/lineRows';
import type { MentionSection } from '../store/mentions';
import { getJournalEntry } from '../store/persistence';
import { scriptElements } from '../store/scriptWhole';
import { kindedCards, type BibleBoard } from '../store/storyBible';
import { bibleBoards } from '../store/storyBibleStore';
import { menuTypeOf } from './docSettings';
import { readNotes } from './footnotes';
import { partsOfDoc } from './partsSeam';
import { listOf, projectOfEntry } from './railData';
import { flushOpenScript } from './search/openScript';

// WHERE DID I SAY THAT?, WHAT IS READ (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3). Her Project as Search's "This Project" has it (./railData.ts `listOf`): every Page in her order, each Page's
// Sections in her order, and every Board of every Page. The Trash and her notes are never listed there. Read when she opens the list or a name, never on a key. Nothing is written.

export interface SaidSection extends MentionSection { name: string }
export interface SaidPage { id: string; name: string; sections: SaidSection[] }
export interface SaidScope { project: string | null; here: string; pages: SaidPage[]; boards: BibleBoard[] }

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

/** The picture on a Card (its picture field), as Story Bible reads it: a file of the same Board. */
export function saidPicture(boards: readonly BibleBoard[], boardId: string, cardId: string): string | undefined {
  const boxes = boards.find((b) => b.id === boardId)?.boxes ?? [];
  const card = boxes.find((b) => b.id === cardId);
  const value = card ? rowsOfCard([...boxes], card).find((r) => isPictureField(r.id))?.value : undefined;
  return value && typeof value === 'object' && value.e === boardId ? boxes.find((x) => x.id === value.b)?.file : undefined;
}

/** `untitled` is the word for a Page or Section with no name. */
export function saidScope(entryId: string, untitled: string): SaidScope | null {
  const entry = getJournalEntry(entryId);
  if (!entry) return null;
  flushOpenScript(entryId);   // a script Page saves on its own clock: words typed a moment ago are read with the rest
  const here = partsOfDoc(entry);
  const project = projectOfEntry(entry);
  const list = project != null ? listOf(project) : null;
  // the open prose Section's words are the screen's (the Page saves them on its own clock, as the Names tab reads them)
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  const shown = editor ? editorPlainText(editor) : '';
  const docs = (list?.docs ?? []).map((d) => d.parts[0]).filter(Boolean);
  // the Page she is on, where the Project's list leaves it out (a Page with nothing listed yet); a Board is not a Page
  if (entry.pageType !== 'board' && !docs.some((first) => partsOfDoc(first).doc.id === here.doc.id)) docs.push(entry);
  const pages = docs.map((first): SaidPage => {
    const doc = partsOfDoc(first);
    return {
      id: doc.doc.id,
      name: doc.doc.name || untitled,
      sections: doc.parts.flatMap((p): SaidSection[] => {
        const e = getJournalEntry(p.id);
        if (!e || e.deletedAt) return [];
        const name = p.name || untitled;
        if (e.pageType === 'script') return [{ id: e.id, name, elements: scriptElements(e) }];
        return [{ id: e.id, name, text: readNotes((e.id === entryId && shown) || (e.text ?? '')).body }];
      }),
    };
  });
  const listed = list ? [...list.docs.flatMap((d) => d.boards), ...list.boards.map((b) => b.board)] : [];
  const boards = new Map<string, BibleBoard>(listed.map((b) => [b.id, { id: b.id, name: boardName(b.text, untitled), boxes: liveBoxes(b.boxes) }] as const));
  // a Board linked to this Page from outside its Project is read too, as the Names tab reads it
  for (const b of bibleBoards(entryId, untitled, here.parts.map((p) => p.id))) if (!boards.has(b.id)) boards.set(b.id, b);
  return { project, here: here.doc.id, pages, boards: [...boards.values()] };
}
