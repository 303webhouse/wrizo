// MOBILE slice 1, item 3 - NOTES THAT WAIT (Nick, M7a: "a note made with no signal is kept on the phone and sent later"). Pure: no screen, no word, no store of Wrizo's own.
// Three laws (Fable, Nov 23):
//   1. A note is never added twice. Its id is made HERE, on the phone, when she writes it, and travels with the note for good; the place that receives it (addNote.ts) treats a second arrival of the same id as the same note.
//   2. A waiting note is hers alone: kept under her account's own key, stamped with her account, never read or sent by another account on the same phone, and wiped at HER sign-out (wipeWaitingOf). Another account signing in or out leaves it waiting for her (TRUST, piece D; Fable, Dec 5, 6:36 pm).
//   3. Only her own unsent notes are kept. A sent note leaves no copy; nothing but notes is stored; an empty queue leaves no key behind.
// The queue lives in the phone's own storage only. It is never synced and never reaches the server except as the note being sent.

import type { Stroke } from '../types';

// `page`: what she wrote through Write, a loose Page of its own (Fable, Dec 26, 7:13 am); `unfiled`: a note, to her Notes
export type NoteTarget = { kind: 'board'; id: string } | { kind: 'assets'; id: string } | { kind: 'unfiled' } | { kind: 'page' };

export interface WaitingNote {
  id: string;            // made on the phone at write time; the Card's own id when it lands
  text: string;
  strokes?: Stroke[];    // a drawing (Sketch): then the words are empty
  file?: string;         // a photo, already handed to the file store (`file:<id>`); the words are its caption
  tall?: number;         // the photo's height over its width, so its Card is born the right shape
  to: NoteTarget;
  madeAt: string;        // ISO
  account: string;       // whose note it is
  keeps?: true;          // the sheet's note (Fable, Dec 26: it keeps itself): the same id however often it goes up
  over?: string;         // the words it went up with before: these replace them (addNote.ts)
  asPage?: true;         // the new phone's Note: with ink or a picture it is a Page of type 'note' (addNote.ts)
  line?: string;         // the Page's line for the photo (phonePage.notePictureLine), made where the picture was taken
  overLine?: string;     // the line it went up with before
  overInk?: Stroke[];    // the drawing it went up with before
}

export interface NotePhoto { file: string; tall: number; line?: string }

/** The part of the browser's Storage the queue uses (so a check can hand it a stand-in). */
export interface QueueStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
  key(i: number): string | null;
  readonly length: number;
}

export const WAITING_KEY_PREFIX = 'wrizo.mobile.waiting.';
/** Where she was on the phone's Note, for ten minutes (PhoneNote.tsx): under her account, on this phone only; it goes at her sign-out with what waits. */
export const NOTE_KEY_PREFIX = 'wrizo.mobile.note.';
/** The one other thing kept with the queue: which account the waiting notes are tagged with, so a phone with no signal still knows whose notes it holds. An id only; it goes with the notes at sign-out. */
export const ACCOUNT_POINTER_KEY = 'wrizo.mobile.account';
/** The desk's theme as the account last said it, kept for no signal (mobile/dress.ts). Tagged with the account; it goes at sign-out. */
export const PHONE_THEME_KEY = 'wz.phoneTheme';

const keyOf = (account: string): string => WAITING_KEY_PREFIX + account;

/** Neither words nor a drawing: not a note. */
const blank = (text: string, strokes?: Stroke[]): boolean => !text.trim() && !strokes?.length;

function makeNoteId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return 'n-' + c.randomUUID();
  return 'n-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);
}

function isNote(v: unknown): v is WaitingNote {
  const n = v as WaitingNote | null;
  return !!n && typeof n.id === 'string' && typeof n.text === 'string' && typeof n.madeAt === 'string' && typeof n.account === 'string' && !!n.to && typeof n.to === 'object';
}

export interface FlushResult { sent: number; left: number; stopped: boolean }

export function createNoteQueue({ storage, account }: { storage: QueueStorage; account: string }) {
  const key = keyOf(account);
  let running: Promise<FlushResult> | null = null;

  // Read fresh every time: a reload, a second tab and a flush all see the one truth in storage. Only this account's notes ever come back.
  const read = (): WaitingNote[] => {
    try {
      const raw = storage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as { notes?: unknown };
      return (Array.isArray(parsed.notes) ? parsed.notes : []).filter(isNote).filter((n) => n.account === account);
    } catch { return []; }
  };
  const write = (notes: WaitingNote[]): void => {
    if (notes.length === 0) { storage.removeItem(key); return; }
    storage.setItem(key, JSON.stringify({ v: 1, notes }));
  };

  /** She writes a note: it gets its id now and is kept at once (so a dropped signal or a reload cannot lose it). A blank note is not a note. */
  function make(text: string, to: NoteTarget, strokes?: Stroke[], photo?: NotePhoto, kept?: { id?: string; over?: string; overLine?: string; overInk?: Stroke[]; asPage?: boolean }): WaitingNote | null {
    if (blank(text, strokes) && !photo) return null;
    const note: WaitingNote = { id: kept?.id ?? makeNoteId(), text, ...(strokes?.length ? { strokes } : {}), ...(photo ? { file: photo.file, tall: photo.tall, ...(photo.line ? { line: photo.line } : {}) } : {}), ...(kept?.asPage ? { asPage: true as const } : {}), ...(kept?.overLine ? { overLine: kept.overLine } : {}), ...(kept?.overInk?.length ? { overInk: kept.overInk } : {}), to, madeAt: new Date().toISOString(), account, ...(kept ? { keeps: true as const } : {}), ...(kept?.over !== undefined ? { over: kept.over } : {}) };
    write(read().concat([note]));
    return note;
  }

  /** Her unsent notes, oldest first. */
  const waiting = (): WaitingNote[] => read();

  /** The same note with her newest words, or drawing (Write rewrites its note at every keystroke, Sketch at every stroke). Emptied, it is taken away. False: there is no such note any more (sent, or wiped), and nothing is written. */
  function rewrite(id: string, text: string, strokes?: Stroke[], to?: NoteTarget, photo?: NotePhoto | null): boolean {
    const notes = read();
    if (!notes.some((n) => n.id === id)) return false;
    const changed = (n: WaitingNote): WaitingNote => {
      const next: WaitingNote = { ...n, text, ...(strokes ? { strokes } : {}), ...(to ? { to } : {}) };
      if (photo) { next.file = photo.file; next.tall = photo.tall; if (photo.line) next.line = photo.line; } else if (photo === null) { delete next.file; delete next.tall; delete next.line; }
      return next;
    };
    write(notes.flatMap((n) => { if (n.id !== id) return [n]; const next = changed(n); return blank(text, strokes) && !next.file ? [] : [next]; }));
    return true;
  }
  const has = (id: string): boolean => read().some((n) => n.id === id);

  /** Send what waits, oldest first. EACH NOTE SENDS ON ITS OWN (Fable, Nov 24): a note leaves the queue only after its own send resolves; one that rejects (no signal, a lost answer, no place to go yet) stays waiting
   *  and the run goes on to the next, so one note never blocks the rest. `stopped` says at least one stayed. One run at a time. */
  function flush(send: (note: WaitingNote) => Promise<void>, skip?: (note: WaitingNote) => boolean): Promise<FlushResult> {
    if (running) return running;
    running = (async (): Promise<FlushResult> => {
      let sent = 0;
      let stopped = false;
      for (const { id } of read()) {
        const note = read().find((n) => n.id === id);   // her newest words, as they are when its turn comes
        if (!note || skip?.(note)) continue;           // gone meanwhile, or still being written
        try { await send(note); } catch { stopped = true; continue; }
        // rewritten while it was out: the account took the old words (or drawing), so the new ones stay, as a note of their own
        // (a self-keeping note stays itself: it goes up again over what just went)
        write(read().flatMap((n) => (n.id !== id ? [n] : n.text === note.text && n.file === note.file && JSON.stringify(n.strokes) === JSON.stringify(note.strokes) ? [] : [n.keeps ? { ...n, over: note.text } : { ...n, id: makeNoteId() }])));
        sent += 1;
      }
      return { sent, left: read().length, stopped };
    })().finally(() => { running = null; });
    return running;
  }

  /** Take one waiting note back (a photo the store then refused). */
  const drop = (id: string): void => write(read().filter((n) => n.id !== id));

  return { make, rewrite, has, drop, waiting, flush };
}

/** One account signs out (TRUST, piece D): her waiting notes go, with the pointer and the kept theme; another account's notes wait for it. */
export function wipeWaitingOf(storage: QueueStorage, account: string): void {
  storage.removeItem(keyOf(account));
  storage.removeItem(NOTE_KEY_PREFIX + account);
  storage.removeItem(ACCOUNT_POINTER_KEY);
  storage.removeItem(PHONE_THEME_KEY);
}

/** Sign-out: every waiting note on this phone, of any account, goes, and with it the account's pointer and its kept theme. Nothing else in storage is touched. */
export function wipeAllWaiting(storage: QueueStorage): void {
  const doomed: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const k = storage.key(i);
    if (k && (k.startsWith(WAITING_KEY_PREFIX) || k.startsWith(NOTE_KEY_PREFIX))) doomed.push(k);
  }
  for (const k of doomed) storage.removeItem(k);
  storage.removeItem(ACCOUNT_POINTER_KEY);
  storage.removeItem(PHONE_THEME_KEY);
}
