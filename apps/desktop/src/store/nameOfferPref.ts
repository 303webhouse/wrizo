// HER SWITCH, "Offer to connect a name I type" (MOBILE-B; Fable, Dec 24, links-web-index-brief-dec24.md B7). One thing kept, on this device only: that she turned it off. On unless she did.
import { useSyncExternalStore } from 'react';

const KEY = 'wrizo-name-offer';
const listeners = new Set<() => void>();
const read = (): boolean => { try { return typeof localStorage === 'undefined' || localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
let on = read();

export const getOfferNames = (): boolean => on;
export function setOfferNames(next: boolean): void {
  on = next;
  try { if (next) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch { /* a private window keeps it for the session */ }
  listeners.forEach((l) => l());
}
export const useOfferNames = (): boolean => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, getOfferNames, getOfferNames);
