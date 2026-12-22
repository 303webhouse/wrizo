import { useSyncExternalStore } from 'react';
import type { TrashToken } from './parts';

// THE LINE AFTER A SECTION GOES TO THE TRASH (FIX, Dec 21): "“Name” is in the Trash." with Put It Back, for as long as the line shows. When the Section she was on is the one trashed, the page swaps to the one above and the
// Front menu's list is drawn again there, so the line lives here, outside the list: the next list to mount for the same Doc shows it. It ends when she puts it back, when anything else is said in the list, or when she is in another Doc.
export interface TrashNote { token: TrashToken; text: string }
let note: TrashNote | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function setTrashNote(n: TrashNote | null): void { note = n; emit(); }
export function useTrashNote(docId: string | null): TrashNote | null {
  const n = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => note);
  return n && docId && n.token.docId === docId ? n : null;
}

// THE TRASH THAT WAITS FOR THE PAGE TO SWAP: the Section she is on is trashed only once she is on the one she was sent to (the page she leaves would otherwise find itself in the Trash and send her to the Desk). The list that mounts
// for the new page takes it (a few seconds at most; after that it is forgotten).
let held: { id: string; goTo: string; at: number } | null = null;
export function holdTrash(id: string, goTo: string): void { held = { id, goTo, at: Date.now() }; }
export function takeTrash(openId: string): string | null {
  if (!held || held.goTo !== openId) return null;
  const h = held; held = null;
  return Date.now() - h.at < 5000 ? h.id : null;
}
