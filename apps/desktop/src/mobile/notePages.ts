// HER NOTES THAT ARE PAGES (MOBILE-B; the phone brief, 3): a note with ink or a picture is a loose Page of type 'note' (addNote.ts). On the new phone it stands among her Notes and in Open as a note,
// and not among her Pages. One reader for both: the Card's words and picture, and the Page's, read here the same way.
import type { JournalEntry, Stroke } from '../types';
import { getJournalEntries, getJournalEntry } from '../store/persistence';
import { readFigures, stripFigures } from '../store/figures';

export interface PageNote { id: string; words: string; file?: string; strokes?: Stroke[]; at: string }

export const isNotePage = (e: JournalEntry | null | undefined): boolean => !!e && e.pageType === 'note' && !e.projectId && !e.deletedAt && !e.purgedAt;
export const isNotePageId = (id: string): boolean => isNotePage(getJournalEntry(id));

export function getNotePages(): PageNote[] {
  return getJournalEntries().filter(isNotePage).map((e) => {
    const picture = readFigures(e.text).find((f) => f.kind === 'picture' && f.id);
    return { id: e.id, words: stripFigures(e.text).replace(/\n{3,}/g, '\n\n').trim(), ...(picture?.id ? { file: `file:${picture.id}` } : {}), ...(e.strokes?.length ? { strokes: e.strokes } : {}), at: e.createdAt };
  });
}
