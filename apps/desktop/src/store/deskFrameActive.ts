import { useSyncExternalStore } from 'react';

// AB1 S4 — the "is a DeskFrame currently mounted" signal. A tiny pub-sub, the
// same shape as writingSettings.ts's own listener set, so App.tsx's
// GlobalHeader (Fullscreen toggle / Sync indicator / Sign out — the "top-bar
// orphans" S4 names) can collapse those three independent controls into one
// corner glyph + popover specifically while a writing surface's DeskFrame is
// on screen, and render exactly as it always has everywhere else. DeskFrame
// itself is the only writer (mount/unmount effect); every other route never
// touches this and GlobalHeader's default (false) render is untouched.
let active = false;
const listeners = new Set<() => void>();

export function setDeskFrameMounted(v: boolean): void {
  if (v === active) return;
  active = v;
  listeners.forEach(l => l());
}

// useSyncExternalStore, not useState+useEffect: a writer mounting in the same commit as a consumer must not fire into an empty listener set [deskFrameActive §1]
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getSnapshot(): boolean {
  return active;
}

export function useDeskFrameMounted(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}

// THE THREE DOTS STAND IN THE RAIL (Nick, Dec 15). While the redesign's rail is drawn, the group at its foot is where App.tsx's GlobalHeader puts its corner button: the rail hands its element over here, and the header
// portals the same button and the same menu into it. No rail on screen: null, and the button keeps its corner. The page's root carries data-rail-more meanwhile, so the top bar gives up the room the button had.
let railMoreSlot: HTMLElement | null = null;
const slotListeners = new Set<() => void>();
export function setRailMoreSlot(el: HTMLElement | null): void {
  if (el === railMoreSlot) return;
  railMoreSlot = el;
  if (typeof document !== 'undefined') document.documentElement.toggleAttribute('data-rail-more', el !== null);
  slotListeners.forEach(l => l());
}
function subscribeSlot(listener: () => void): () => void {
  slotListeners.add(listener);
  return () => { slotListeners.delete(listener); };
}
// which side of the diamonds' zigzag the dots stand on ('l' or 'r'; null off the diamonds): the rail says, and says again when her Pergola switch turns
let railMoreZig: string | null = null;
export function setRailMoreZig(side: string | null): void {
  if (side === railMoreZig) return;
  railMoreZig = side;
  slotListeners.forEach(l => l());
}
export function useRailMoreZig(): string | null {
  return useSyncExternalStore(subscribeSlot, () => railMoreZig);
}
export function useRailMoreSlot(): HTMLElement | null {
  return useSyncExternalStore(subscribeSlot, () => railMoreSlot);
}
