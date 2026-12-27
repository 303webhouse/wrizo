// TAB BRINGS HER BACK TO HER SENTENCE (Fable, Dec 26): wherever Tab brings the keyboard to her Page, from a menu or a docked Card, her caret stands where it last stood, not at the start. The browser
// sets a field's caret at its start when Tab comes into it; her place is read before that and put back just after.
import { useEffect, type RefObject } from 'react';
import { getSelectionOffsets, setSelectionOffsets } from './caretOffset';
import { CARET_PLACED } from './caretPlaced';

const LINE = '[contenteditable]:not([contenteditable="false"])';

/** `root` is the Page's own field. (A script needs none of this: the one line she is in keeps her place already.) */
export function useTabPlace(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    let stood: { line: HTMLElement; start: number; end: number } | null = null;
    let tabbed = false, holding = false;
    const inside = (n: unknown): boolean => n instanceof Node && !!root.current?.contains(n);
    const note = () => {
      if (holding) return;
      const s = window.getSelection(), at = s?.anchorNode;
      if (!s || !at || !inside(at)) return;
      const line = (at instanceof Element ? at : at.parentElement)?.closest<HTMLElement>(LINE);
      const spot = line ? getSelectionOffsets(line) : null;
      if (line && spot) stood = { line, ...spot };
    };
    const onKey = (e: KeyboardEvent) => { if (e.key !== 'Tab') return; tabbed = true; window.setTimeout(() => { tabbed = false; }, 0); };
    const onFocus = (e: FocusEvent) => {
      if (!tabbed || !stood || !stood.line.isConnected || !inside(e.target) || inside(e.relatedTarget)) return;
      const want = stood;
      holding = true;   // the start the browser is about to give her is not her place
      window.setTimeout(() => {
        holding = false;
        if (!want.line.isConnected) return;
        setSelectionOffsets(want.line, want.start, want.end);
        if (document.activeElement !== want.line) want.line.focus();
        want.line.dispatchEvent(new CustomEvent(CARET_PLACED, { bubbles: true }));
      }, 0);
    };
    document.addEventListener('selectionchange', note);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('focusin', onFocus);
    return () => { document.removeEventListener('selectionchange', note); document.removeEventListener('keydown', onKey, true); document.removeEventListener('focusin', onFocus); };
  }, [root]);
}
