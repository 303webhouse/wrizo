// HER NOTES THAT ARE PAGES (MOBILE-B; Fable's phone brief, 3; Fable, Dec 26, 9:52 pm): a note with ink or a picture is a loose Page of type 'note' (mobile/addNote.ts). One reader for the phone and the
// computer: in Notes and in Open it stands as a note, with its words, its picture and its drawing, not among her Pages. Her picture is a line of its own in her words, as on every other Page.
import type { JournalEntry, Stroke } from '../types';
import { getJournalEntries, getJournalEntry } from './persistence';
import { makePicture, readFigures, stripFigures } from './figures';

export interface PageNote { id: string; words: string; file?: string; strokes?: Stroke[]; at: string }

/** The line a Page keeps her picture by, from the file's name (`file:<id>`) and the picture's size. */
export const notePictureLine = (file: string, width: number, height: number): string | undefined => makePicture(file.replace(/^file:/, ''), Math.max(1, Math.round(width)), Math.max(1, Math.round(height)), '') ?? undefined;

/** A note Page's words without its picture's line, and the first picture it names. */
export function noteOnPage(text: string): { words: string; file?: string; line?: string } {
  const picture = readFigures(text).find((f) => f.kind === 'picture' && f.id);
  return { words: stripFigures(text).replace(/\n{3,}/g, '\n\n').trim(), ...(picture?.id ? { file: `file:${picture.id}`, line: text.slice(picture.start, picture.end) } : {}) };
}

export const isNotePage = (e: JournalEntry | null | undefined): boolean => !!e && e.pageType === 'note' && !e.projectId && !e.deletedAt && !e.purgedAt;
export const isNotePageId = (id: string): boolean => isNotePage(getJournalEntry(id));

export function getNotePages(): PageNote[] {
  return getJournalEntries().filter(isNotePage).map((e) => {
    const { words, file } = noteOnPage(e.text);
    return { id: e.id, words, ...(file ? { file } : {}), ...(e.strokes?.length ? { strokes: e.strokes } : {}), at: e.createdAt };
  });
}
