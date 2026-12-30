// A PIN'S ROW, ASKED FOR FROM THE RAIL (Fable, Dec 30, h: "A right-click on a pin opens Projects on that row with its ⋯ open"). The rail opens the list and says which row; the list's Pinned group (panels/PinnedGroup.tsx) answers. In memory only.
import { useSyncExternalStore } from 'react';

let asked: string | null = null;
const told = new Set<() => void>();
export const askedPin = (): string | null => asked;
export function askPin(id: string): void { asked = id; told.forEach((fn) => fn()); }
export function clearAskedPin(): void { if (asked === null) return; asked = null; told.forEach((fn) => fn()); }
export const useAskedPin = (): string | null => useSyncExternalStore((fn) => { told.add(fn); return () => { told.delete(fn); }; }, askedPin);
