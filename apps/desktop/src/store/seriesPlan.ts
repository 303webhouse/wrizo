import type { Box } from '../types';
import { cache } from './persistence/core';
import { isAutoSet } from './persistence';
import { namedKindOf } from './boardKind';

// THE PROJECT'S SERIES PLAN (step 4 S5; Nick, Dec 9; mockup B8): a Board of the kind Series Plan kept in a book (a Doc) of a Project (a Drawer). Every Page of the Project is offered it.
// A row's book is the mark (Box.planBook, the book's id) on it or on the nearest row it sits under; a row with none is every book's. Nothing is written on any book or Project.
// Read from the store's own cache, never cloned: the Plan tab asks on every save (law L).
const setOf = (setId: string | null | undefined) => (setId ? cache.projects.find((p) => p.id === setId && !p.deletedAt) : undefined);

/** The mark for a book she has planned and not made (Fable, Dec 9): no Doc has this id, so its rows are another book's in every book until she sets the one she makes. */
export const BOOK_NOT_MADE = 'not-made';

/** The Project a Page or Board stands in, or null. */
export function projectOf(entryId: string): { id: string; name: string } | null {
  const drawerId = setOf(cache.journalEntries.find((e) => e.id === entryId && !e.deletedAt)?.projectId)?.drawerId;
  const drawer = drawerId ? cache.drawers.find((d) => d.id === drawerId && !d.deletedAt) : undefined;
  return drawer ? { id: drawer.id, name: drawer.name } : null;
}

/** The series Plans of the Project this Page stands in, oldest first. A home book moved, trashed or deleted takes its series Plan with it. */
export function seriesPlanIds(pageId: string): string[] {
  const project = projectOf(pageId);
  if (!project) return [];
  return cache.journalEntries
    .filter((e) => !e.deletedAt && e.pageType === 'board' && !!e.projectId && setOf(e.projectId)?.drawerId === project.id && namedKindOf(e) === 'series-plan')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
    .map((e) => e.id);
}

/** The books a row of this Project can be for: its made Docs, in the store's order. */
export function booksOfProject(projectId: string): { id: string; title: string }[] {
  return cache.projects.filter((p) => !p.deletedAt && p.drawerId === projectId && !isAutoSet(p)).map((p) => ({ id: p.id, title: p.title }));
}

/** Each marked row's book, and the book of every row under it (rows come in the tree's own order, so a nearer mark wins). */
export function rowBooks(cards: readonly Box[], rows: readonly { boxId: string; underIds: readonly string[] }[]): Map<string, string> {
  const marks = new Map(cards.flatMap((c) => (c.planBook ? [[c.id, c.planBook] as const] : [])));
  const out = new Map<string, string>();
  for (const r of rows) {
    const mark = marks.get(r.boxId);
    if (mark) r.underIds.forEach((id) => out.set(id, mark));
  }
  return out;
}

/** Mark a row with the book it is for, or take the mark off (null). Null when nothing changes. */
export function withRowBook(cards: readonly Box[], boxId: string, bookId: string | null): Box[] | null {
  const card = cards.find((c) => c.id === boxId);
  if (!card || (card.planBook ?? null) === bookId) return null;
  const next: Box = { ...card, updatedAt: new Date().toISOString() };
  if (bookId) next.planBook = bookId; else delete next.planBook;
  return cards.map((c) => (c === card ? next : c));
}
