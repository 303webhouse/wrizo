// THE OPEN SCRIPT, FOR A MENU THAT DOES NOT STAND BESIDE IT (NOMAD, Dec 25). The Names tab is handed the script's host by the page (components/Sliver.tsx); Feedback is on the other side, so the page leaves the same host here while it is
// open. And one word between the two menus: Check This Script asks for a rename, and the Names tab opens on it. In memory only.
import { useSyncExternalStore } from 'react';
import type { NamesHost } from './ScriptNamesTab';

let open: { id: string; host: NamesHost } | null = null;
export function setScriptHost(id: string, host: NamesHost | null): void {
  if (host) open = { id, host }; else if (open?.id === id) open = null;
}
export const scriptHostOf = (id: string): NamesHost | null => (open?.id === id ? open.host : null);

let asked: { name: string; to: string } | null = null;
const listeners = new Set<() => void>();
export function askRename(next: { name: string; to: string } | null): void { if (next === asked) return; asked = next; listeners.forEach((l) => l()); }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useAskedRename = (): { name: string; to: string } | null => useSyncExternalStore(subscribe, () => asked);
