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

/** How wide it asks to be: her Page's own size beside it on a wide screen, the Back menu's on a laptop, a little more where there is room. */
export const copyWidthFor = (winW: number): number => (winW > 1600 ? 640 : Math.max(320, Math.min(480, Math.round(winW * 0.34))));
/** Under this the Front menu folds away while a copy stands (the brief, section 3). */
export const COPY_FOLDS_FRONT_UNDER = 1700;
