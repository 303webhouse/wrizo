import type { Box, JournalEntry } from '../../types';
import type { DeskTermId } from '../../store/lexicon/terms';
import {
  addPageLink, createBinder, flushNow, generateId, getDeletedEntries, getJournalEntries, getTrashedCards, getJournalEntry, getOrCreatePlanBoard, getProject, patchJournalEntry, purgeEntry, purgeProject, removePageLink, saveBoardBoxes,
  softDeleteEntry, softDeleteProject,
} from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { birth, mintUnbornId, readDescriptor, unbornHref } from '../../store/unbornPage';
import { addPlanRow } from '../backMenu/planOps';
import { partById, partsOfDoc } from '../parts';

// SESSION TO STORY, THE ACTS (build step 3, slice S3; tabletop-build-brief-dec7.md T2; mockups C12 and C13; Fable's rulings of Dec 7, 8:46 am: the press saves; Undo purges only a Page still exactly as made).
// "Make Chapter" writes only records that exist already: a new Page beside the notes with one empty Section, that Section's Plan Board with five question Cards (their grey lines are the Plan's own planHint,
// "guidance, never her text"), and one connection from the new Section to the notes' Section. Nothing of her notes is copied and nothing of them is changed. No AI.

/** The five questions and the grey line under each (the brief's table; the fourth has none). */
export const STORY_ROWS: readonly [DeskTermId, DeskTermId | null][] = [
  ['reorgStoryQ1', 'reorgStoryH1'], ['reorgStoryQ2', 'reorgStoryH2'], ['reorgStoryQ3', 'reorgStoryH3'], ['reorgStoryQ4', null], ['reorgStoryQ5', 'reorgStoryH5'],
];

/** Is this a Section of a Page whose kind is Session Notes? */
export function isSessionSection(entryId: string): boolean {
  const e = getJournalEntry(entryId);
  return !!e && e.pageType !== 'board' && !!e.projectId && getProject(e.projectId)?.kind === 'session-notes';
}

/** "Session 7 · The Bridge at Kell" gives "Chapter 7 · The Bridge at Kell"; a Section with another name gives "Chapter · {its name}". */
export function chapterName(section: string, chapter: string): string {
  const name = section.trim();
  const m = /^session(?![A-Za-z])\s*/i.exec(name);
  if (!m) return name ? `${chapter} · ${name}` : chapter;
  const rest = name.slice(m[0].length);
  return rest ? `${chapter} ${rest}` : chapter;
}

export const sectionName = (entryId: string): string => partById(entryId)?.name ?? '';
/** A name's first part, for the chip and the Plan's Board: "Session 7" of "Session 7 · The Bridge at Kell". */
export const shortName = (name: string): string => name.split(' · ')[0].slice(0, 40);
/** The Plan Board's name before "· Questions": "Chapter 7"; of a chapter with no number, its own first words (whole words, up to 20 characters), so two such do not share a name (Fable, Dec 9). */
export function planName(title: string, chapter: string): string {
  const lead = `${chapter} · `;
  if (!title.startsWith(lead)) return shortName(title);
  const rest = title.slice(lead.length).trim();
  if (rest.length <= 20) return rest;
  const cut = rest.lastIndexOf(' ', 20);
  return cut > 0 ? rest.slice(0, cut) : rest.slice(0, 20);
}

/** The session's Section this Section is connected to, if any: what the chip "From {name}" opens. Read from the connection that already exists; nothing says "this came from Make Chapter". */
export function storySourceOf(pageId: string): string | null {
  const link = (getJournalEntry(pageId)?.pageLinks ?? []).find((l) => !l.deletedAt && !l.aBoxId && !l.bBoxId && isSessionSection(l.bEntryId));
  return link ? link.bEntryId : null;
}

export interface ChapterMade { fromId: string; docId: string; partId: string; boardId: string; linkId: string | null; title: string; cards: string }

// what the Plan says, without places on the canvas or stamps: a card she moved is still the card as made, a card she worded is not
const said = (boardId: string): string => JSON.stringify(liveBoxes(getJournalEntry(boardId)?.boxes).map((b) => [b.id, b.kind, b.text ?? '', b.planHint ?? '', b.seq ?? null, (b as { parentId?: string }).parentId ?? null]));

export function makeChapter(sectionId: string, t: (k: DeskTermId) => string): ChapterMade | null {
  const from = getJournalEntry(sectionId);
  const set = from?.projectId ? getProject(from.projectId) : null;
  if (!from || !set || !isSessionSection(sectionId)) return null;
  const title = chapterName(sectionName(sectionId), t('reorgStoryChapter'));
  const doc = createBinder(title, undefined, set.drawerId, set.type);
  const born = birth(mintUnbornId(), readDescriptor(unbornHref({ binderId: doc.id }).split('?')[1] ?? ''), { text: '' });
  const board = getOrCreatePlanBoard(born.id);
  if (!board) return null;
  // the Plan's Board is named for its chapter, in C13's short form: the card cuts the long one (Fable, Dec 9). Her renaming it later is not a word in the chapter: asMade does not read the name
  patchJournalEntry(board.id, t('reorgStoryBoardName').replace('{name}', () => planName(title, t('reorgStoryChapter'))), {});
  let boxes: Box[] = liveBoxes(board.boxes);
  for (const [question, hint] of STORY_ROWS) {
    let id = '';
    boxes = addPlanRow(boxes, t(question), () => (id = generateId()));
    if (hint) boxes = boxes.map((b) => (b.id === id ? { ...b, planHint: t(hint) } : b));
  }
  saveBoardBoxes(board.id, boxes);
  const link = addPageLink(born.id, { bEntryId: sectionId });
  try { localStorage.setItem(`wrizo-mode-page-${born.id}`, 'drafting'); } catch { /* storage refused: the Page opens in its default posture */ }
  flushNow();
  return { fromId: sectionId, docId: doc.id, partId: born.id, boardId: board.id, linkId: link?.id ?? null, title, cards: said(board.id) };
}

/** Still exactly as made: no word, mark or Card of hers anywhere in it, in the Trash either, its names and its Plan untouched. */
function asMade(made: ChapterMade): boolean {
  const part = getJournalEntry(made.partId);
  const doc = getProject(made.docId);
  if (!part || !doc || doc.title !== made.title) return false;
  const mine = [...getJournalEntries(), ...getDeletedEntries()].filter((e) => e.projectId === made.docId && e.id !== made.partId && e.id !== made.boardId);
  const strokes = (part as { strokes?: unknown[] }).strokes ?? [];
  const settings = (part.pageSettings ?? {}) as { name?: unknown };
  const links = (part.pageLinks ?? []).filter((l) => !l.deletedAt && l.id !== made.linkId);
  return !part.text.trim() && !strokes.length && !liveBoxes(part.boxes).length && !settings.name && !links.length && !(part.tutor?.messages.length) && !mine.length
    && partsOfDoc(made.docId).length === 1 && said(made.boardId) === made.cards
    && !getTrashedCards().some((c) => c.boardId === made.boardId);
}

/**
 * One Undo. The connection is taken back. A Page still exactly as made is deleted for good (nothing she never wrote waits in the Trash). Anything she has put into it goes to the Trash with her words:
 * the Section first and then its Plan, so that restoring both pairs them again (a Plan deleted while its Page stands is unpaired for good).
 */
export function undoChapter(made: ChapterMade): void {
  const whole = asMade(made);
  if (made.linkId) removePageLink(made.linkId);
  const parts: JournalEntry[] = getJournalEntries().filter((e) => e.projectId === made.docId && e.id !== made.boardId);
  const ids = [...parts.map((e) => e.id), made.boardId];
  for (const id of ids) softDeleteEntry(id);
  if (whole) {
    for (const id of ids) purgeEntry(id);
    softDeleteProject(made.docId);
    purgeProject(made.docId);
  }
  flushNow();
}
