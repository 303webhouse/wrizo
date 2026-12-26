import { useEffect } from 'react';
import { rangeFromPlainOffsets } from '../../store/caretOffset';
import { findAll } from './searchFind';
import { paintScaleOf } from '../../store/paintScale';
import { canLight, lightSearch, unlightSearch } from './searchLight';

// THE FOUND WORDS ON THE PAGE, while the search is over the Doc she is in (the prototype marks each one; #F6ECBE): a PAINT LAYER, the CSS Custom
// Highlight API, so no letter's box changes and her words never re-wrap; nothing is written into the editor. A range lives in the editor's text
// nodes, which a re-render replaces, so the marks are drawn again whenever the editor's text changes (a MutationObserver), and on every word or
// find change: every find in the open Part, and the one she is on (./searchLight.ts holds the names and the colours). The find she is on is brought
// into view when it changes. Where the API is missing, nothing is drawn (the results list still works). A page that has just opened may mount its editor a frame
// after the menu: the hook looks for it for up to a second.
// A SCREENPLAY'S PAGE (Fable, Dec 25: a find there moved nothing and lit nothing): its words are drawn a line at a time (.script-el, a long line in parts over two pages), so each line is looked through, and the find she is on
// is named by its line and its place in it.

const LOOK_FRAMES = 60;

function textOf(el: HTMLElement): string {
  let s = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) s += (n as Text).data;
  return s;
}

export const clearSearchMarks = (): void => unlightSearch();

/** A find on a screenplay's page: which of its lines, counted from the top, and where in the line. */
export interface ScriptAt { line: number; at: number }

/** Draw the finds of `q` in the open page's editor; `curAt` is the offset of the find she is on in this page, or null. On a screenplay it is `inScript` that names it. */
export function useSearchMarks(q: string, curAt: number | null, script = false, inScript: ScriptAt | null = null): void {
  const line = inScript?.line ?? null, col = inScript?.at ?? null;
  useEffect(() => {
    if (!canLight() || !q) { clearSearchMarks(); return undefined; }
    let mo: MutationObserver | null = null;
    let raf = 0;
    let frames = 0;
    let again: number[] = [];
    const start = () => {
      const editor = document.querySelector<HTMLElement>(script ? '.script-sequence' : '.forward-only-editor');
      if (!editor) { if (frames++ < LOOK_FRAMES) raf = requestAnimationFrame(start); return; }
      const draw = (): Range | null => {
        const ranges: Range[] = [];
        let cur: Range | null = null;
        if (script) {
          let near: Range | null = null;   // a line drawn in capitals can be longer than its words (ß): then the first find in the line
          for (const el of editor.querySelectorAll<HTMLElement>('.script-el')) {
            const mine = Number(el.dataset.docIndex) === line, from = Number(el.dataset.charOffset) || 0;
            for (const at of findAll(textOf(el), q)) {
              const range = rangeFromPlainOffsets(el, at, at + q.length);
              if (!range) continue;
              ranges.push(range);
              if (mine) { near ??= range; if (from + at === col) cur = range; }
            }
          }
          cur ??= near;
          lightSearch(ranges, cur);
          return cur;
        }
        for (const at of findAll(textOf(editor), q)) {
          const range = rangeFromPlainOffsets(editor, at, at + q.length);
          if (!range) continue;
          ranges.push(range);
          if (at === curAt) cur = range;
        }
        lightSearch(ranges, cur);
        return cur;
      };
      // the find she is on, into view in the page's own scroller (never the window)
      const show = (cur: Range | null) => {
        const scroller = cur && editor.closest<HTMLElement>(script ? '.desk-frame-scroll-cap' : '.mode-scroll');
        const box = cur?.getBoundingClientRect();
        if (scroller && box?.height) {
          const s = scroller.getBoundingClientRect();
          if (box.top < s.top + 40 || box.bottom > s.bottom - 40) scroller.scrollTop += (box.top - (s.top + s.height / 3)) / paintScaleOf(scroller);   // screen px to the page's px (#133)
        }
      };
      show(draw());
      if (script) again = [260, 600].map((ms) => window.setTimeout(() => show(draw()), ms));   // a script that has just opened rests on her own line once it is drawn: the find is shown after that
      mo = new MutationObserver(() => { draw(); });
      mo.observe(editor, { childList: true, subtree: true, characterData: true });
    };
    start();
    return () => { cancelAnimationFrame(raf); again.forEach((x) => window.clearTimeout(x)); mo?.disconnect(); };
  }, [q, curAt, script, line, col]);
  useEffect(() => () => clearSearchMarks(), []);
}
