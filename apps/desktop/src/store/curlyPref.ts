// HER SWITCH, "Curly Quotes" (Fable, Dec 26, 9:21; built and waiting for Nick's yes). One thing kept, in this browser only: that she turned it off. On unless she did.
import { useSyncExternalStore } from 'react';

const KEY = 'wrizo-curly-quotes';
const listeners = new Set<() => void>();
const read = (): boolean => { try { return typeof localStorage === 'undefined' || localStorage.getItem(KEY) !== 'off'; } catch { return true; } };
let on = read();

export const getCurly = (): boolean => on;
export function setCurly(next: boolean): void {
  on = next;
  try { if (next) localStorage.removeItem(KEY); else localStorage.setItem(KEY, 'off'); } catch { /* a private window keeps it for the session */ }
  listeners.forEach((l) => l());
}
export const useCurly = (): boolean => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, getCurly, getCurly);
