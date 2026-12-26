import { useSyncExternalStore } from 'react';

// THE PHONE'S FRONT IS UP (MOBILE-B; Fable, Dec 26: "Full Screen can be pressed"). App.tsx makes the corner inert on `/`, for the first screen's drawing covers it; a phone's front covers nothing, so she sees
// "Full Screen" there and it must take her finger. Arrival is the only writer.
let up = false;
const listeners = new Set<() => void>();

export function setPhoneFrontUp(v: boolean): void {
  if (v === up) return;
  up = v;
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void): (() => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function usePhoneFrontUp(): boolean {
  return useSyncExternalStore(subscribe, () => up);
}
