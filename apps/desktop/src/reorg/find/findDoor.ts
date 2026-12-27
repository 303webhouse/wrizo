// FIND OR DO, ITS DOOR (Fable, Dec 26: the box and its list of tools wait in a file of their own, FindOrDo.tsx, since only a press opens them). What the rest of the app asks for is here: open it, shut it, and
// whether it stands. The keys are heard by FindHost.tsx.
import { useSyncExternalStore } from 'react';
import { getSearch, openSearch, setSearchQ, setSearchReach, toggleReplace } from '../search/searchStore';
import { askBeside } from '../search/searchBack';
import { getSplit } from '../split/splitStore';

let shown = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((l) => l());
// where she was as the box opened: shutting it without picking anything puts her back there, her caret where it stood (the Page is primary)
let held: { el: HTMLElement | null; ranges: Range[] } | null = null;
// `word`: letters already typed somewhere else (the one list's "Look in Your Words"); the box opens with them in it.
let asked = '';
export function openFind(word = ''): void {
  if (shown) return;
  asked = word;
  const sel = window.getSelection();
  held = { el: document.activeElement as HTMLElement | null, ranges: sel ? Array.from({ length: sel.rangeCount }, (_, i) => sel.getRangeAt(i).cloneRange()) : [] };
  shown = true; tell();
}
export function closeFind(leaving = false): void {
  if (!shown) return;
  shown = false; tell();
  const was = held; held = null;
  if (leaving || !was?.el?.isConnected) return;
  window.setTimeout(() => {
    was.el!.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (sel && was.ranges.length && was.ranges.every((r) => r.startContainer.isConnected)) { sel.removeAllRanges(); was.ranges.forEach((r) => sel.addRange(r)); }
  }, 0);
}
export const useShown = (): boolean => useSyncExternalStore((l) => { subs.add(l); return () => { subs.delete(l); }; }, () => shown);
export const findStands = (): boolean => shown;
/** The letters it was asked to open with, once. */
export const takeAsked = (): string => { const w = asked; asked = ''; return w; };
/** Is the box itself here yet? What she types before it is (FindHost.tsx) is what she is looking for, never her Page's. */
export const box = { here: false };
export const typeAhead = (key: string): void => { asked = key === 'Backspace' ? asked.slice(0, -1) : key.length === 1 ? asked + key : asked; };

/** Search, on this Page (also where the panel stood open on All), with Replace open or as it was. */
export const searchHere = (page: string, replace: boolean): void => { askBeside(page); openSearch('bar'); setSearchReach('doc'); if (replace && !getSearch().replaceOpen) toggleReplace(); };
/** Every place that holds it, in Search: what this box shows is the first few. */
export const seeAll = (word: string): void => { closeFind(); window.setTimeout(() => { openSearch('bar'); setSearchReach('all'); setSearchQ(word); }, 0); };
/** From this box: her caret is put back in her words first, so Search knows where she was when it shuts (reorg/search/searchBack.ts). */
export const thenSearch = (page: string, replace: boolean): void => { closeFind(); window.setTimeout(() => searchHere(page, replace), 0); };
/** Workshop's own side stands where her menus would (reorg/split/WorkshopSide.tsx). */
export const workshopStands = (page: string): boolean => !getSplit(page) && document.querySelector<HTMLElement>('.desk-frame-stage')?.dataset.split === 'true';
