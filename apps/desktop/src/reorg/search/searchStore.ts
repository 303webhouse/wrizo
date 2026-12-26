import { useSyncExternalStore } from 'react';
import { cutSearchWord, getPref, setPref } from '../prefsSaved';
import { MIN_LETTERS, type Hit, type Reach } from './searchFind';
import { canUndoReplace, forgetReplaces, replaceHits, tellReplaceStep, undoReplace, type ReplaceSaid } from './replace';
import { renameTag, undoTag, type TagStep } from '../../store/tagOps';

// THE REORG'S SEARCH, its state (in memory, this session): whether it is open, where it was opened from, how far it looks, the word, the find she
// is on. It lives outside the Back menu because the search outlives a page: Enter into the next Part, or a find in another Doc, opens another page
// and the search is still open there. The one thing saved is the last search word (users.prefs' searchWord, Nick's SAVED DATA ruling, Nov 19;
// reorg/prefsSaved.ts already names the fact): kept when she leaves the search or goes to a find, and put back in the field the next time.

/** Where the search was opened: the top rail's door, or a Back menu tab's field (the tab's own id). */
export type SearchFrom = 'bar' | 'plan' | 'links' | 'tutor';

export interface SearchState {
  open: boolean;
  from: SearchFrom;
  /** was the Back menu open when the search took its place (null until the Back menu has said) */
  wasOpen: boolean | null;
  reach: Reach;
  q: string;
  /** the key of the find she is on, or null for "the first in the Part she is on" */
  cur: string | null;
  /** Doc groups opened past their first two rows */
  more: Record<string, boolean>;
  /** bumped by each opening: the menu selects the field's word once for each */
  opened: number;
  /** Find and Replace (reorg/search/replace.ts): its box open, the WITH word, what the last press said, whether there is a step to undo */
  replaceOpen: boolean;
  repl: string;
  said: ReplaceSaid | null;
  canUndo: boolean;
  /** the Tags tab (T3, TagList.tsx): shown in place of the finds, with its own filter word, its sort, and what the last Rename or Merge said */
  tags: boolean;
  tagQ: string;
  tagSort: 'count' | 'name';
  tagSaid: ReplaceSaid | null;
  tagCanUndo: boolean;
}

let state: SearchState = { open: false, from: 'bar', wasOpen: null, reach: 'doc', q: '', cur: null, more: {}, opened: 0, replaceOpen: false, repl: '', said: null, canUndo: false, tags: false, tagQ: '', tagSort: 'count', tagSaid: null, tagCanUndo: false };
/** the Renames and Merges of this opening of the search, newest last */
const tagSteps: TagStep[] = [];
/** what the Back menu should go back to when the search closes: open (on the tab it was on) or shut */
let restoreOpen = false;
const subs = new Set<() => void>();
const set = (next: Partial<SearchState>) => { state = { ...state, ...next }; subs.forEach((fn) => fn()); };

tellReplaceStep((said) => { if (state.open) set({ said, cur: null, canUndo: canUndoReplace() }); });

function keepWord(): void {
  const word = state.q.trim();
  if (word.length >= MIN_LETTERS) setPref('searchWord', { word: cutSearchWord(word) });
}

/** Open the search. ASSETS starts on This Project, where the assets are (the menu falls back to This Doc when she is in no Project); the top rail,
 *  PLAN and FEEDBACK start on This Doc (the prototype's openSearch). `wasOpen` is the Back menu's state when the field is in it (true); the top
 *  rail does not know it, so the Back menu says it when it sees the search open. */
export function openSearch(from: SearchFrom, wasOpen: boolean | null = null): void {
  if (state.open) { set({ opened: state.opened + 1 }); return; }
  const last = getPref('searchWord');
  set({ open: true, from, wasOpen, reach: from === 'links' ? 'project' : 'doc', q: typeof last?.word === 'string' ? last.word : '', cur: null, more: {}, opened: state.opened + 1 });
}
export function noteWasOpen(open: boolean): void { if (state.open && state.wasOpen === null) set({ wasOpen: open }); }
export function closeSearch(): void {
  if (!state.open) return;
  keepWord();
  restoreOpen = !!state.wasOpen;
  forgetReplaces();
  tagSteps.length = 0;
  set({ open: false, wasOpen: null, q: '', cur: null, more: {}, replaceOpen: false, repl: '', said: null, canUndo: false, tags: false, tagQ: '', tagSaid: null, tagCanUndo: false });
}
/** what the Back menu goes back to after the search closed */
export const restoreAfterSearch = (): boolean => restoreOpen;
export const setSearchQ = (q: string): void => set({ q, cur: null, more: {}, said: null });
export const toggleReplace = (): void => set({ replaceOpen: !state.replaceOpen });
export const setReplaceWith = (repl: string): void => set({ repl });
/** replace these finds of this Doc with the WITH word: one press, one step to undo */
export function doReplace(hits: Hit[]): void {
  const said = replaceHits(hits, state.q.trim(), state.repl);
  keepWord();
  set({ said, cur: null, canUndo: canUndoReplace() });
}
// AFTER UNDO HER NEXT KEY LANDS (POLISH's audit on train K, 6 of 6 jobs; Fable, Nov 22, 11:30 pm; R4's rule, Fable, 3:33 pm: the focus stays in the Replace field, keys never go nowhere). The Undo button goes when there is nothing left to undo, and the page that took the words back mounts its editor again, so the focus goes to the Replace field now, and again at each of these moments if it has dropped to the body meanwhile.
function keepFocusInReplaceField(): void {
  const field = () => document.querySelector<HTMLInputElement>('input[data-replace-with]');
  const back = () => { const a = document.activeElement; const w = field(); if (w && (!a || a === document.body)) w.focus({ preventScroll: true }); };
  field()?.focus({ preventScroll: true });
  [0, 60, 200, 500].forEach((ms) => window.setTimeout(back, ms));
}
export function doUndoReplace(): void { const said = undoReplace(); set({ said, cur: null, canUndo: canUndoReplace() }); keepFocusInReplaceField(); }
export const setSearchReach = (reach: Reach): void => set({ reach, cur: null, more: {}, tags: false });
export const showTags = (): void => set({ tags: true });
export const setTagQ = (tagQ: string): void => set({ tagQ });
export const toggleTagSort = (): void => set({ tagSort: state.tagSort === 'count' ? 'name' : 'count' });
/** rename one tag, or merge it into another: one press, one step to undo */
export function doRenameTag(from: string, to: string): void {
  const step = renameTag(from, to);
  if (!step) return;
  tagSteps.push(step);
  const vals = { from: `#${step.from}`, to: `#${step.to}`, n: step.cards.length };
  set({ tagSaid: { key: step.cards.length === 1 ? 'reorgTagsRenamedOne' : 'reorgTagsRenamedMany', vals }, tagCanUndo: true });
}
export function doUndoTag(): void {
  const step = tagSteps.pop();
  if (!step) return;
  const back = undoTag(step);
  set({ tagSaid: { key: back ? 'reorgReplaceUndone' : 'reorgReplaceUndoNo', vals: {} }, tagCanUndo: tagSteps.length > 0 });
}
export function setSearchCur(cur: string | null): void { keepWord(); set({ cur }); }
export const openMore = (id: string): void => set({ more: { ...state.more, [id]: true } });
export const getSearch = (): SearchState => state;

/** For a theme that places the menu Search opens (nomad/keys.ts). */
export const subscribeSearch = (fn: () => void): (() => void) => { subs.add(fn); return () => { subs.delete(fn); }; };
export const searchIsOpen = (): boolean => state.open;
export function useSearch(): SearchState {
  return useSyncExternalStore((fn) => { subs.add(fn); return () => { subs.delete(fn); }; }, getSearch, getSearch);
}
