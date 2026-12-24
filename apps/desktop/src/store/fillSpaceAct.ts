// FILL THIS SPACE, THE PRESS (MOBILE-B; Fable, Dec 24, figures-build-brief-dec23.md F2). The open Section's words are changed by the editor, as one step of Undo (store/figureEdit.ts); another Section's are saved
// straight. The app's notice then stands with one Undo, which puts her words back exactly, and only while nothing else has changed them. Nothing new is kept: the last move is held in memory for its Undo.
import { movePast } from './fillSpace';
import { editFigures } from './figureEdit';
import { getJournalEntry, saveJournalEntry, flushNow } from './persistence';
import { saveHerWords } from './saveHerWords';

export interface FillOffer { section: string; start: number; n: number; label: string }
export interface FillDone { section: string; before: string; after: string; label: string }

let done: FillDone | null = null;
let version = 0;
const listeners = new Set<() => void>();
const tell = () => { version += 1; listeners.forEach((l) => l()); };
export const subscribeFill = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const fillDone = (): FillDone | null => done;
export const fillVersion = (): number => version;
export function closeFill(): void { if (done) { done = null; tell(); } }

/** `next` written over the Section's words where they are still `was`. */
function write(section: string, open: boolean, was: string | null, make: (text: string) => string | null): { before: string; after: string } | null {
  let got: { before: string; after: string } | null = null;
  if (open) {
    editFigures((text, caret) => {
      if (was !== null && text !== was) return null;
      const next = make(text);
      if (next === null) return null;
      got = { before: text, after: next };
      return { text: next, caret: Math.min(caret, next.length) };
    });
    if (got) saveHerWords();
  } else {
    const entry = getJournalEntry(section), text = entry?.text ?? '';
    const next = entry && (was === null || text === was) ? make(text) : null;
    if (!entry || next === null) return null;
    saveJournalEntry({ ...entry, text: next, updatedAt: new Date().toISOString() });
    flushNow();
    got = { before: text, after: next };
  }
  return got;
}

export function fillThisSpace(offer: FillOffer, open: boolean): void {
  const got = write(offer.section, open, null, (text) => movePast(text, offer.start, offer.n));
  if (!got) return;
  done = { section: offer.section, ...got, label: offer.label };
  tell();
}
export function undoFill(open: boolean): void {
  if (!done) return;
  write(done.section, open, done.after, () => done!.before);
  done = null;
  tell();
}
