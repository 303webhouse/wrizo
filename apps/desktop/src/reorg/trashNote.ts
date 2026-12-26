import { useSyncExternalStore } from 'react';
import type { TrashToken } from './parts';

// THE LINE AFTER A SECTION GOES TO THE TRASH (FIX, Dec 21): "“Name” is in the Trash." with Put It Back, for as long as the line shows. When the Section she was on is the one trashed, the page swaps to the one above and the
// Front menu's list is drawn again there, so the line lives here, outside the list: the next list to mount for the same Doc shows it. It ends when she puts it back, when anything else is said in the list, or when she is in another Doc.
/** `wrote`: she has written since it was raised, so Ctrl + Z is her words' again (the line and its button stand). */
export interface TrashNote { token: TrashToken; text: string; wrote?: boolean }
let note: TrashNote | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let listening = false;
export function setTrashNote(n: TrashNote | null): void {
  if (!listening && typeof document !== 'undefined') { listening = true; document.addEventListener('input', () => { if (note) note.wrote = true; }, true); }
  note = n; emit();
}
// Ctrl + Z, and Cmd + Z, alone
export const isUndoKey = (e: KeyboardEvent): boolean => (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z';
export function useTrashNote(docId: string | null): TrashNote | null {
  const n = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => note);
  return n && docId && n.token.docId === docId ? n : null;
}

// THE TRASH THAT WAITS FOR THE PAGE TO SWAP: the Section she is on is trashed only once she is on the one she was sent to (the page she leaves would otherwise find itself in the Trash and send her to the Desk). The list that is drawn
// for the new page says so (noteOpen); a few seconds at most, then it goes on.
const waiters = new Map<string, Array<() => void>>();
export function whenOpen(id: string): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, 4000);
    const list = waiters.get(id) ?? [];
    list.push(() => { clearTimeout(timer); resolve(); });
    waiters.set(id, list);
  });
}
export function noteOpen(id: string): void {
  const list = waiters.get(id);
  if (!list) return;
  waiters.delete(id);
  requestAnimationFrame(() => list.forEach((f) => f()));   // a frame after the page is drawn
}
