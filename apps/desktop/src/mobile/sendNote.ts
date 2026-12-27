// MOBILE slice 1 - the phone's own queue, wired to the real store. A note counts as SENT only when THE ACCOUNT SAYS IT HOLDS IT (its Journal Page, or its Card): the account is asked, one yes or no, before anything is written and again after the push.
// The phone's own copy is not proof: the server keeps whichever copy of a Board is newer and drops an older push without a word, so a Board can read "synced" here and not hold the Card there.
// Nothing here runs on the desk: it is imported only by the companion's own entry.
import { applyRemoteRecords, getJournalEntries, getJournalEntry, getJournalEntryIncludingDeleted, saveJournalEntry } from '../store/persistence';
import { getSyncStatus, syncOnce } from '../store/sync';
import { apiSync } from '../store/api';
import { getCurrentUser } from '../store/currentUser';
import { isSignedOutHere } from '../store/signedOutHere';
import { deliverNote } from './addNote';
import { addFile, sendWaitingFiles, waitingFiles, fileIdOf, type FileRefusal } from '../store/files';
import type { Stroke } from '../types';
import { createNoteQueue, wipeAllWaiting, type NotePhoto, type QueueStorage, type WaitingNote, type NoteTarget } from './noteQueue';

const storage = (): QueueStorage | null => { try { return window.localStorage; } catch { return null; } };

/** The signed-in account's queue, or null (no account, or no storage: nothing is kept for nobody). */
export function queueForSignedIn() {
  const s = storage();
  const user = getCurrentUser();
  return s && user ? createNoteQueue({ storage: s, account: user.id }) : null;
}

/** The phone's session is still the account that wrote the note (another window may have signed out and another account in since). Rejects with no signal. */
async function stillHers(account: string): Promise<void> {
  if (isSignedOutHere()) throw new Error('signed out');
  const res = await fetch('/auth/me', { credentials: 'include' });
  if (!res.ok) throw new Error('not signed in');
  if (((await res.json()) as { id?: string }).id !== account) throw new Error('another account');
}

/** Does the account hold the note with this id (a Page, or a Card)? One yes or no (GET /api/card-held/<id>): nothing of hers comes down. Anything but a plain answer rejects, so the note keeps waiting. */
async function accountHolds(id: string): Promise<boolean> {
  const res = await fetch('/api/card-held/' + encodeURIComponent(id), { credentials: 'include', cache: 'no-store' });
  if (!res.ok) throw new Error('could not ask the account');
  const held = ((await res.json()) as { held?: unknown }).held;
  if (typeof held !== 'boolean') throw new Error('no answer');
  return held;
}

/** This phone's own copy already has the note: an earlier try wrote it here. */
const writtenHere = (id: string): boolean => !!getJournalEntryIncludingDeleted(id) || getJournalEntries().some((e) => (e.boxes ?? []).some((b) => b.id === id));

/** Send one note. Rejects (and so leaves the note waiting) unless the account holds it at the end. */
export async function sendOne(note: WaitingNote): Promise<void> {
  await stillHers(note.account);
  if (note.file) {   // the picture is up before the Card that names it
    await sendWaitingFiles();
    if (waitingFiles().some((f) => f.id === fileIdOf(note.file!))) throw new Error('the photo is not up yet');
  }
  const triedBefore = writtenHere(note.id);                       // written here on an earlier try, and never heard to have arrived
  await syncOnce();                                               // anything of hers still unsent goes first, and the desk's changes come down
  const held = await accountHolds(note.id);                       // throws with no signal, and then NOTHING is written on the phone
  if (held && !triedBefore && note.over === undefined) return;    // the account has it already: never added again (a note written on again goes over it)
  if (getSyncStatus() !== 'synced') throw new Error('not up to date yet');
  if (isSignedOutHere()) throw new Error('signed out');
  if (triedBefore || note.over !== undefined) {
    // THE ONE TIME THE WHOLE ACCOUNT IS READ. A try that failed can leave this phone's copy behind the account's for good: the sync keeps an unsent copy over the account's and does not ask for that change again.
    // Saving over such a copy (this note now, or the next one) would bring a deleted Board back or undo a change made at the desk, so the account's copy is taken first.
    const truth = await apiSync({ lastSyncAt: null, push: {} });
    if (isSignedOutHere()) throw new Error('signed out');
    applyRemoteRecords(truth.pull);
  }
  if (held && note.over === undefined) return;                    // taken on an earlier try whose answer was lost
  const d = deliverNote(note);
  if (d.result === 'already') {
    // the phone holds it and the account does not (a push that failed or was dropped as older): save its Page or Board again so this push is the newer one
    const row = getJournalEntry(d.entryId);
    if (row) saveJournalEntry(row);
  }
  await syncOnce();
  if (!(await accountHolds(note.id))) throw new Error('not taken yet');
}

/** Write a note (kept on the phone at once), then try to send it. Null: it could NOT be kept (no account or no storage), and the caller must keep her words on the screen. */
export function writeNote(text: string, to: NoteTarget, photo?: NotePhoto): WaitingNote | null {
  const q = queueForSignedIn();
  if (!q) return null;
  let note: WaitingNote | null;
  try { note = q.make(text, to, undefined, photo); } catch { return null; }   // storage full or refused
  if (note) void sendWaiting();
  return note;
}

/** A photo and its words (Fable, Dec 3, 4:19 pm: closing the app mid-upload must not lose it). The note is kept as soon as the file store holds the picture, and held back while this window is still handing it over; closed then, the hold
 *  goes with the window and both are sent at the next opening. Null: sent or waiting. A refusal takes the note back; 'not-kept' as writeNote's null: her words must stay on the screen. */
export async function sendPhoto(picture: Blob, name: string, text: string, to: NoteTarget, tall: number): Promise<FileRefusal | 'not-kept' | null> {
  let id: string | null = null;
  let free = (): void => {};
  const added = await addFile(picture, name, (file) => {
    try { id = queueForSignedIn()?.make(text, to, undefined, { file, tall })?.id ?? null; } catch { id = null; }   // storage full or refused: tried again below
    if (id) { writing.add(id); wrote.add(id); free = holdOpen(id); }
  });
  if (id) { writing.delete(id); free(); }
  if ('why' in added) { if (id) queueForSignedIn()?.drop(id); return added.why; }
  if (!id && !writeNote(text, to, { file: added.ref, tall })) return 'not-kept';
  void sendWaiting();
  return null;
}

// ---- the page she is writing on (Write): saved as a phone note is, and not sent while she writes ---------------------------------------------------------------
const writing = new Set<string>();   // notes still being written here. In memory only: if the app is closed mid-writing the hold goes with it, and her words go to the Journal at the next opening
const wrote = new Set<string>();     // every note this window has written on a page, held or let go
const lockName = (id: string): string => 'wz.writing.' + id;

/** The same hold, told to the phone's other windows (the app and a tab): a named lock, which the browser drops by itself when this window closes. Returns what lets it go. */
function holdOpen(id: string): () => void {
  let free = (): void => {};
  const done = new Promise<void>((resolve) => { free = resolve; });
  void globalThis.navigator?.locks?.request(lockName(id), () => done)?.catch(() => { /* no locks here: this window's own hold still stands */ });
  return free;
}

async function writtenElsewhere(id: string): Promise<boolean> {
  if (wrote.has(id)) return false;
  const state = await globalThis.navigator?.locks?.query();
  return !!state?.held?.some((l) => l.name === lockName(id));
}

/** One writing page, or drawing pad. keep() puts her words (or strokes) on the phone at every keystroke (or stroke) (false: they could NOT be kept, and the page must stay on screen); finish() lets the note go and sends it. */
export function openPage() {
  let id: string | null = null;
  let free: (() => void) | null = null;
  const letGo = (): void => { if (id) writing.delete(id); free?.(); free = null; id = null; };
  return {
    keep(text: string, strokes?: Stroke[]): boolean {
      const empty = !text.trim() && !strokes?.length;
      const q = isSignedOutHere() ? null : queueForSignedIn();   // signed out elsewhere: her notes were wiped, and a keystroke must not write them back
      if (!q) return empty;
      try {
        const there = id !== null && q.rewrite(id, text, strokes);   // blank takes the note away
        if (there && !empty) return true;
        letGo();                                                // emptied, or not begun yet
        if (empty) return true;
        const note = q.make(text, { kind: strokes?.length ? 'unfiled' : 'page' }, strokes);   // words make a Page; a drawing goes as it did
        if (!note) return false;
        id = note.id; writing.add(id); wrote.add(id); free = holdOpen(id);
        return true;
      } catch { return false; }                                 // storage full or refused
    },
    finish(): void { letGo(); void sendWaiting(); },
  };
}

// ---- the sheet's note, which keeps itself (Fable, Dec 26, 3:43 pm: no Send) -------------------------------------------------------------------------------------
// Her words are on the queue at every change and go up when she leaves the note or puts the app away; the same id from the first word to the last. Emptied before it went, it is taken away.
export function keptNote(opts: { asPage?: boolean } = {}) {
  const as = opts.asPage ? { asPage: true } : {};   // the new phone's Note: a Page once it has ink or a picture (addNote.ts)
  let id: string | null = null;
  let queued: { sig: string; text: string; line?: string; ink?: Stroke[] } | null = null;   // as last put on the queue
  let up: { sig: string; text: string; line?: string; ink?: Stroke[] } | null = null;       // as it last went up
  let ink: Stroke[] | undefined;   // her drawing on the new phone's Note
  let photo: NotePhoto | undefined;
  let last: { text: string; to: NoteTarget } = { text: '', to: { kind: 'unfiled' } };
  let free: (() => void) | null = null;
  let picturing = 0, wantsGo = false;   // a picture still on its way to the account holds the note, also after she has left it
  const sig = (text: string, to: NoteTarget): string => JSON.stringify([text, photo?.file ?? null, to, ink ?? null]);
  const hold = (n: string): void => { if (!writing.has(n)) { writing.add(n); wrote.add(n); free = holdOpen(n); } };
  const release = (): void => { if (id) writing.delete(id); free?.(); free = null; };
  const keep = (text: string, to: NoteTarget): boolean => {
    last = { text, to };
    const q = isSignedOutHere() ? null : queueForSignedIn();   // signed out elsewhere: a keystroke must not write her notes back
    const empty = !text.trim() && !photo && !ink?.length;
    if (!q) return empty;
    try {
      if (id && queued && !q.has(id)) { up = queued; queued = null; }   // it went up meanwhile
      const now = { sig: sig(text, to), text, line: photo?.line, ink };
      if (empty) { if (id && queued) { q.drop(id); release(); queued = null; if (!up) id = null; } return true; }
      if (id && queued) { hold(id); q.rewrite(id, text, ink ?? [], to, photo ?? null); queued = now; return true; }
      if (id && up) { if (now.sig === up.sig) return true; q.make(text, to, ink, photo, { id, over: up.text, overLine: up.line, overInk: up.ink, ...as }); queued = now; hold(id); return true; }
      const note = q.make(text, to, ink, photo, { ...as });
      if (!note) return false;
      id = note.id; queued = now; hold(note.id);
      return true;
    } catch { return false; }                                 // storage full or refused
  };
  return {
    keep,
    /** Her photo: on the queue as soon as the file store holds it. */
    async picture(blob: Blob, name: string, tall: number, lineFor?: (file: string) => string | undefined): Promise<FileRefusal | 'not-kept' | null> {
      picturing += 1;
      try {
        const added = await addFile(blob, name, (file) => { photo = { file, tall, line: lineFor?.(file) }; keep(last.text, last.to); });
        if ('why' in added) { photo = undefined; keep(last.text, last.to); return added.why; }
        if (!photo || photo.file !== added.ref) { photo = { file: added.ref, tall, line: lineFor?.(added.ref) }; return keep(last.text, last.to) ? null : 'not-kept'; }
        return null;
      } finally {
        picturing -= 1;
        if (!picturing && wantsGo) { wantsGo = false; release(); void sendWaiting(); }   // she left meanwhile: now it goes, with the picture or without
      }
    },
    noPicture(): void { photo = undefined; keep(last.text, last.to); },
    /** Her drawing, as it now stands: kept at each lift of the pen. False: it could not be kept. */
    strokes(list: Stroke[]): boolean { ink = list.length ? list : undefined; return keep(last.text, last.to); },
    /** Back to the note she was on (the phone's Note, within ten minutes): the same id, whether it still waits or has gone up. */
    resume(was: string, text: string, to: NoteTarget, file?: NotePhoto, drawn?: Stroke[]): void {
      id = was; photo = file; ink = drawn?.length ? drawn : undefined; last = { text, to };
      const at = { sig: sig(text, to), text, line: file?.line, ink };
      if (queueForSignedIn()?.has(was)) queued = at; else up = at;
    },
    /** Its id once it has one, the picture on it, and whether it has already gone up. */
    at(): { id: string; photo?: NotePhoto; gone: boolean } | null { return id ? { id, photo, gone: !!up && !queueForSignedIn()?.has(id) } : null; },
    /** She left the note, or the app was put away: it goes up. The next change holds it again. */
    leave(): void { if (picturing) { wantsGo = true; return; } release(); void sendWaiting(); },
  };
}

// ONE run at a time for the whole companion (each call of createNoteQueue has its own guard, so it is kept here): a note written while a run is out is picked up by the run that follows it.
let running: Promise<unknown> | null = null;
let again = false;

/** Try every waiting note again (she wrote one, the signal came back, or she opened the companion). */
export function sendWaiting(): Promise<unknown> {
  if (running) { again = true; return running; }
  const q = queueForSignedIn();
  if (!q) return Promise.resolve();
  const send = async (note: WaitingNote): Promise<void> => {
    if (await writtenElsewhere(note.id)) throw new Error('being written');
    await sendOne(note);
  };
  running = q.flush(send, (note) => writing.has(note.id)).finally(() => {
    running = null;
    globalThis.window?.dispatchEvent?.(new Event('wz-notes-sent'));   // the screen looks again at what still waits
    if (again) { again = false; void sendWaiting(); }
  });
  return running;
}

export function waitingNotes(): WaitingNote[] {
  return queueForSignedIn()?.waiting() ?? [];
}

/** Sign-out and a different account signing in: nothing waits on this phone any more. */
export function wipeWaitingNotes(): void {
  const s = storage();
  if (s) wipeAllWaiting(s);
}
