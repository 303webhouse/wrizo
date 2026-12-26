import type { JournalEntry } from '../../types';
import { getCaretOffset, setCaretOffset } from '../../store/caretOffset';
import { paintScaleOf } from '../../store/paintScale';
import { openScriptPlace, restOpenScript, type ScriptPlace } from './openScript';
import { scriptPlaceOf } from './scriptFind';
import { setSearchQ } from './searchStore';
import { closeSplit, getSplit, openSplit, type SplitRef } from '../split/splitStore';

// THE KEYBOARD GOES BACK TO HER WORDS WHEN SEARCH SHUTS (Fable, Dec 25). It went nowhere: the field was gone, and what she typed next went with it. Now: to the find she went to, her caret behind its word (nothing is
// chosen, so no key can take the word away); if she went to none, to where she was when she opened it, the page as it stood. Where she has gone somewhere else herself (a press on a tab, on her page), it is left alone.

interface Was { entryId: string; at: number | null; scroll: number; script: ScriptPlace | null; top: number | null }
let was: Was | null = null;
const editorOf = (): HTMLElement | null => document.querySelector<HTMLElement>('.forward-only-editor');
const scrollerOf = (editor: HTMLElement | null): HTMLElement | null => editor?.closest<HTMLElement>('.mode-scroll') ?? null;

/** A screenplay's page is drawn larger as the menu goes, so a scroll read before is not the place it was: her own line is held where it stood on the screen until the page has settled, or she moves. */
const cap = (): HTMLElement | null => document.querySelector<HTMLElement>('.desk-frame-scroll-cap');
const lineTop = (box: HTMLElement | null): number | null => { const line = box?.querySelector('.script-el-active'); return box && line ? line.getBoundingClientRect().top - box.getBoundingClientRect().top : null; };
function holdLine(top: number): void {
  let hers = false;
  const stop = () => { hers = true; };
  for (const n of ['keydown', 'wheel', 'pointerdown']) window.addEventListener(n, stop, { once: true, capture: true });
  const from = performance.now();
  const step = () => {
    const box = cap(), now = lineTop(box);
    if (hers || performance.now() - from > 500) { for (const n of ['keydown', 'wheel', 'pointerdown']) window.removeEventListener(n, stop, true); return; }
    if (box && now != null && Math.abs(now - top) > 1) box.scrollTop += (now - top) / paintScaleOf(box);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** SOMETHING STANDS BESIDE HER PAGE (a Board, a person, her World), and her two menus are hidden while it does: Search opened behind it, unseen. It gives Search its place, and has it back when Search shuts. */
let beside: { page: string; ref: SplitRef } | null = null;
export function askBeside(page: string): void {
  const ref = getSplit(page);
  if (!ref) return;
  beside = { page, ref };
  closeSplit();
}

/** Search is opening: her caret and her page are noted, once for each opening, before anything moves. */
export function noteBefore(entry: JournalEntry): void {
  if (was) return;
  const editor = editorOf();
  was = { entryId: entry.id, at: editor ? getCaretOffset(editor) : null, scroll: scrollerOf(editor)?.scrollTop ?? 0, script: entry.pageType === 'script' ? openScriptPlace(entry.id) : null, top: entry.pageType === 'script' ? lineTop(cap()) : null };
}

/** Search has shut on this page, at this find of it (null: she went to none). */
export function giveBack(entry: JournalEntry, find: { at: number; len: number } | null): void {
  const from = was?.entryId === entry.id ? was : null, back = beside?.page === entry.id ? beside : null;
  was = null; beside = null;
  if (entry.pageType === 'board') return;
  window.requestAnimationFrame(() => {
    if (back && document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') !== 'true') openSplit(back.page, back.ref);   // (she went on to another menu: it stays away)
    const a = document.activeElement;
    if (a && a !== document.body && !a.closest('.wz-tutor-panel, .wz-tutor-grip')) return;
    if (entry.pageType === 'script') {
      const place = find ? scriptPlaceOf(entry.id, find.at) : null;
      if (place && find) restOpenScript(entry.id, { line: place.id, offset: place.at + find.len, scroll: -1 });
      else if (from?.script) { restOpenScript(entry.id, { ...from.script, scroll: -1 }); if (from.top != null) holdLine(from.top); }
      return;
    }
    const editor = editorOf();
    if (!editor) return;
    const at = find ? find.at + find.len : from?.at ?? null;
    if (at == null) editor.focus({ preventScroll: true }); else setCaretOffset(editor, at, { preventScroll: true });
    const scroller = scrollerOf(editor);
    if (!find && from && scroller) scroller.scrollTop = from.scroll;
  });
}

/** Asked for by a key: what she types before the field has come (a slow machine, a long Page) is the word she is looking for, not her writing. It is held, and is in the field when the field is. */
export function holdForField(): void {
  const isField = (el: EventTarget | null): boolean => (el as HTMLElement | null)?.matches?.('[data-search-q]') ?? false;
  if (isField(document.activeElement)) return;
  let typed = '';
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { done(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault(); e.stopImmediatePropagation();
    typed += e.key;
  };
  const come = (e: FocusEvent) => { if (!isField(e.target)) return; done(); if (typed) queueMicrotask(() => setSearchQ(typed)); };
  const timer = window.setTimeout(() => done(), 2000);
  const done = () => { window.clearTimeout(timer); window.removeEventListener('keydown', key, true); document.removeEventListener('focusin', come, true); };
  window.addEventListener('keydown', key, true);
  document.addEventListener('focusin', come, true);
}
