// THE FOOTNOTES SWITCH'S WRITES (TRUST, Dec 22). The Sections list writes no words itself (reorg-parts-drag S1; its own rule): its acts live here, beside the pure half (footnotes.ts).
// The caller has saved her unsaved words first. Each Section's text goes through the ordinary save, so the open page takes it the way it takes another window's.
import { flushNow, getJournalEntry, saveJournalEntry } from '../store/persistence';
import { switchNotes, type NoteKind } from './footnotes';

export type NoteTexts = Array<{ id: string; before: string; after: string }>;

/** Every note of these Sections becomes `to`. Says what each changed Section read before and after (empty: nothing to switch). */
export function switchSections(ids: readonly string[], to: NoteKind): NoteTexts {
  const texts: NoteTexts = [];
  for (const id of ids) {
    const e = getJournalEntry(id);
    if (!e) continue;
    const before = e.text ?? '', after = switchNotes(before, to);
    if (after === before) continue;
    saveJournalEntry({ ...e, text: after });
    texts.push({ id, before, after });
  }
  if (texts.length) flushNow();
  return texts;
}

/** Undo: each Section goes back only if every one still reads as the switch left it. */
export function putNotesBack(texts: NoteTexts): boolean {
  if (texts.some((x) => (getJournalEntry(x.id)?.text ?? '') !== x.after)) return false;
  for (const x of texts) { const e = getJournalEntry(x.id); if (e) saveJournalEntry({ ...e, text: x.before }); }
  return true;
}
