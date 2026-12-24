import type { JournalEntry } from '../types';
import { listOf, NOTEBOOK, projectOfEntry } from '../reorg/railData';
import { liveBoxes } from './boxTombstones';
import { namedKindOf } from './boardKind';
import { boardName } from './entryText';
import { graftsOf } from './grafts';
import { scriptNames } from './scriptNames';
import { addPageLink, createBoardPage, flushNow, generateId, getBinderPages, getJournalEntry, getPlanBoardId, getProject, getSystemKind, isAutoSet, saveBoardBoxes } from './persistence';
import type { DeskTermId } from './lexicon/terms';
import { scriptElements, scriptSections } from './scriptWhole';
import { boardFor, withNewCard, type BibleBoard } from './storyBible';
import { withAlsoCalled, withoutAlsoCalled } from './firstNames';
import { holdsPlaced } from './studioFind';
import { birth, mintUnbornId, readDescriptor, unbornHref } from './unbornPage';

// STORY BIBLE'S BOARDS (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 4). What the list reads and where + writes. "This script" is the Names tab's: a Project's script is its Sections
// together, and a set the app made is not one script. Its Boards are its own first (each Section's Plan Board and any Board linked to it), then its Page's, then its whole Project's; a script in no Project has only its own.

const projectOf = (scriptId: string) => {
  const id = getJournalEntry(scriptId)?.projectId;
  const project = id ? getProject(id) : null;
  return project && !isAutoSet(project) ? project : null;
};

const isHerBoard = (e: JournalEntry | null | undefined): e is JournalEntry => !!e && e.pageType === 'board' && !e.deletedAt && !getSystemKind(e);

function scriptBoards(scriptId: string, sectionIds?: readonly string[]): JournalEntry[] {
  const project = projectOf(scriptId);
  const sections = sectionIds ? [...sectionIds] : project ? scriptSections(project.id).map((e) => e.id) : [];
  if (!sections.includes(scriptId)) sections.push(scriptId);
  const own = sections.flatMap((id) => {
    const linked = graftsOf({ entryId: id });
    const plan = getPlanBoardId(id);
    return [...(plan ? [plan] : []), ...linked.Boards.map((r) => r.entryId), ...linked.Cards.map((r) => r.entryId)];
  }).map((id) => getJournalEntry(id));
  // then every Board of the Project the Page is in, as the World room and Where Did I Say That? read them (reorg/railData.ts listOf): a Person made in the World room, or on another Page's Board, is listed here too (Fable, Dec 23)
  const page = getJournalEntry(scriptId);
  const place = page ? projectOfEntry(page) : null;
  const all = place && place !== NOTEBOOK ? listOf(place) : null;
  const out = new Map<string, JournalEntry>();
  for (const e of [...own, ...(project ? getBinderPages(project.id) : []), ...(all ? [...all.docs.flatMap((d) => d.boards), ...all.boards.map((b) => b.board)] : [])]) if (isHerBoard(e) && !out.has(e.id)) out.set(e.id, e);
  return [...out.values()];
}

/** `sectionIds`: a story's Sections, whose Boards are its own (its Names tab, reorg/StoryNamesTab.tsx); left out, the script's Sections are read. */
export const bibleBoards = (scriptId: string, untitled: string, sectionIds?: readonly string[]): BibleBoard[] => scriptBoards(scriptId, sectionIds).map((e) => ({ id: e.id, name: boardName(e.text, untitled), boxes: liveBoxes(e.boxes) }));

/** Every name in this script, the Sections the Names tab counts. */
export function bibleNames(scriptId: string) {
  const project = projectOf(scriptId);
  const list = project ? scriptSections(project.id) : [];
  const mine = getJournalEntry(scriptId);
  if (mine && !list.some((e) => e.id === scriptId)) list.push(mine);
  return scriptNames(list.map((e) => ({ id: e.id, elements: scriptElements(e) })));
}
export const bibleProjectTitle = (scriptId: string): string | null => projectOf(scriptId)?.title ?? null;

/** THE OFFER'S PRESS (store/firstNames.ts): `word` written in this Card's Also Called, on its Board. Gives the Undo, or null where it couldn't be written. */
export function takeFirstName(board: string, card: string, word: string, say: (k: DeskTermId) => string): (() => void) | null {
  const entry = getJournalEntry(board);
  const done = entry && withAlsoCalled(liveBoxes(entry.boxes), card, word, say, new Date().toISOString());
  if (!done) return null;
  saveBoardBoxes(board, done.next);
  flushNow();
  return () => {
    const now = getJournalEntry(board);
    const back = now && withoutAlsoCalled(liveBoxes(now.boxes), done.taken);
    if (back) { saveBoardBoxes(board, back); flushNow(); }
  };
}

/** + : her word as a new Card, on the first Board that holds its kind, or on a new People or Places Board beside the script. `made` says the Board is new, so the screen can say where it went. */
export function addBibleCard(scriptId: string, kind: 'person' | 'place', name: string, say: (k: DeskTermId) => string): { board: string; boardName: string; card: string; made: boolean } | null {
  const text = name.trim();
  if (!text) return null;
  let id = boardFor(kind, bibleBoards(scriptId, ''));
  const made = !id;
  if (!id) {
    const title = say(kind === 'person' ? 'guideProjBoardTtPeople' : 'placesPresetName');
    const project = projectOf(scriptId);
    if (project) id = createBoardPage(project.id, title).id;
    else {
      flushNow();
      const born = birth(mintUnbornId(), readDescriptor(unbornHref({ origin: 'loose', binderId: null, kind: 'board' }).split('?')[1] ?? ''), { text: title, boxes: [] });
      addPageLink(scriptId, { bEntryId: born.id });   // linked, so it is one of this script's own Boards
      id = born.id;
    }
  }
  const entry = getJournalEntry(id);
  if (!entry) return null;
  const boxes = liveBoxes(entry.boxes);
  const card = generateId();
  const waits = kind === 'place' && (namedKindOf(entry) === 'map' || holdsPlaced(boxes));
  saveBoardBoxes(id, withNewCard(boxes, { kind, name: text, say, now: new Date().toISOString(), id: card, waits }));
  flushNow();
  return { board: id, boardName: boardName(entry.text, text), card, made };
}
