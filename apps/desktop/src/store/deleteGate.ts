import { useSyncExternalStore } from 'react';

// "Ask before deleting": every delete goes through requestDelete; the flag is per device (localStorage) - absent means ask; only an explicit '0' stops asking [deleteGate §1]

const KEY = 'wrizo-ask-before-delete';
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

export function getAskBeforeDelete(): boolean {
  try { return localStorage.getItem(KEY) !== '0'; } catch { return true; }
}
export function setAskBeforeDelete(on: boolean): void {
  try { if (on) localStorage.removeItem(KEY); else localStorage.setItem(KEY, '0'); } catch { /* storage unavailable: the in-memory answer below still holds for this session */ memoryOff = !on; }
  notify();
}
let memoryOff = false;
const currentAsk = (): boolean => (memoryOff ? false : getAskBeforeDelete());

export function useAskBeforeDelete(): boolean {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    currentAsk,
  );
}

// ---- the pending request the dialog host renders ----
export type ConfirmWord = 'trash' | 'delete' | 'remove' | 'replace';
export interface PendingDelete { run: () => void; title?: string; note?: string; noDontAsk?: boolean; word: ConfirmWord }

/** What the dialog's press says (Fable, Dec 22): an ask that is `always` is a permanent act (emptying the Trash, one thing out of it, removing a link): "Delete". Every other ask sends to the Trash, where it can be put back: "Trash". */
// A permanent ask with no "Don't ask me again" (`noDontAsk`) is the removal of a link or graft ("Remove ...?"): its press says Remove, the question's own verb (Fable, Dec 22, 12:05 pm).
export const confirmWordOf = (opts?: { always?: boolean; noDontAsk?: boolean }): ConfirmWord => (opts?.always ? (opts.noDontAsk ? 'remove' : 'delete') : 'trash');
let pending: PendingDelete | null = null;
const pendingListeners = new Set<() => void>();
const notifyPending = () => pendingListeners.forEach(l => l());

/** The gate. Runs `run` now when the writer has turned asking off; otherwise opens the dialog and runs it on Delete. `title` overrides the dialog's question (a permanent delete asks a different one). */
export function requestDelete(run: () => void, opts?: { title?: string; note?: string; always?: boolean; noDontAsk?: boolean; word?: ConfirmWord }): void {
  if (!opts?.always && !currentAsk()) { run(); return; }
  // an ask that is `always` keeps asking whatever the setting says, so it offers no "Don't ask me again": ticked there, the box turned off every OTHER ask and this one came back (Fable, Dec 26)
  pending = { run, title: opts?.title, note: opts?.note, noDontAsk: opts?.noDontAsk || opts?.always, word: confirmWordOf(opts), ...(opts?.word ? { word: opts.word } : null) };   // `word`: what the act is, where it is none of the three (Replace)
  notifyPending();
}

export function usePendingDelete(): PendingDelete | null {
  return useSyncExternalStore(
    (l) => { pendingListeners.add(l); return () => { pendingListeners.delete(l); }; },
    () => pending,
  );
}

/** The dialog answered. `confirmed` runs the held delete; `dontAsk` (honoured only with a confirm) turns the setting off for good. */
export function resolveDelete(confirmed: boolean, dontAsk = false): void {
  const p = pending;
  pending = null;
  notifyPending();
  if (!p || !confirmed) return;
  if (dontAsk) setAskBeforeDelete(false);
  p.run();
}

// Inspection seam (the wrizoDeskLexicon pattern): a fixture reads / sets the flag through the product's own functions, never raw storage.
if (typeof window !== 'undefined') {
  (window as unknown as { wrizoAskBeforeDelete?: unknown }).wrizoAskBeforeDelete = { get: getAskBeforeDelete, set: setAskBeforeDelete };
}
