// SAVE A COPY: which copy stands beside her Page (session only; nothing is saved). The Saved Copies fold opens one, the Back menu (components/Tutor.tsx)
// draws it where that menu stands, and DeskFrame gives it its room.
import { useSyncExternalStore } from 'react';

export interface CopyBeside { /** the copy's row */ copy: string; /** the Page it was opened from, its Sections: read once, so no key reads the document */ pages: readonly string[]; /** the Section of the copy she is reading */ section: string; /** a Bring This Back on its way to another Section */ bring?: string }

let at: CopyBeside | null = null;
const listeners = new Set<() => void>();
const say = (): void => listeners.forEach((fn) => fn());
const subscribe = (fn: () => void): (() => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export const copyBeside = (): CopyBeside | null => at;
export function openCopy(copy: string, section: string, pages: readonly string[]): void { at = { copy, section, pages }; say(); }
export function readSection(section: string): void { if (at) { at = { ...at, section, bring: undefined, pages: at.pages.includes(section) ? at.pages : [...at.pages, section] }; say(); } }
export function bringAfterGoing(section: string): void { if (at) { at = { ...at, section, bring: section }; say(); } }
export function brought(): void { if (at?.bring) { at = { ...at, bring: undefined }; say(); } }
export function closeCopy(): void { if (at) { at = null; say(); } }
export const useCopyBeside = (): CopyBeside | null => useSyncExternalStore(subscribe, copyBeside);

/** Under this the Front menu folds away while a copy stands, and above 1600 her Page gives way for it (Fable, Dec 26: at 1920 it had 413 of its 640). */
export const COPY_FOLDS_FRONT_UNDER = 2200;
/** How wide it asks to be: the room beside her Page on a wide screen, about 560 where the Page has to give it, the Back menu's on a laptop. */
export const copyWidthFor = (winW: number): number => (winW >= COPY_FOLDS_FRONT_UNDER ? 640 : winW > 1600 ? 560 : Math.max(320, Math.min(480, Math.round(winW * 0.34))));
/** The menus' own margin at the window's right, where the copy would otherwise run to the edge (above 1600). */
export const COPY_MARGIN = 32;
