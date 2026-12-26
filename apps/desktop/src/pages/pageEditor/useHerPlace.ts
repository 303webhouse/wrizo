import { useEffect, useRef, type MutableRefObject } from 'react';
import { getSelectionOffsets, setSelectionOffsets } from '../../store/caretOffset';
import { endOpenSettles } from '../../store/caretInView';
import { CARET_PLACED } from '../../store/caretPlaced';
import { editorPlainText, rowsIn } from '../../store/lineRows';
import { paintScaleOf } from '../../store/paintScale';

// HER PLACE HOLDS THROUGH A CHANGE OF MODE (Fable, Dec 25). Draft, Revise and Free Write each make her editor anew, and a new one sets her caret at the end of her words and brings that line into view: in the middle of a long chapter a press on Revise threw her to its last line.
// Draft and Revise hold the same words, so the line she is on stays where it stands on the screen, and her caret (or what she had chosen) is where it was. Free Write writes at the end: out of it with nothing written she is back where she was, and with something written she stands after it (a screenplay's rule since Dec 4).
interface Place { text: string; at: { start: number; end: number } | null; row: number; y: number }
const ACTS = ['keydown', 'wheel', 'pointerdown', 'touchstart'] as const;

/** The row that shows first under the scroller's edge: the rows stand in order, so a few looks find it. */
function firstShown(rows: HTMLElement[], edge: number): number {
  let lo = 0, hi = rows.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid].getBoundingClientRect().bottom > edge + 1) hi = mid; else lo = mid + 1; }
  return lo;
}

export function useHerPlace({ mode, editorRef, textRef, scrollEl }: { mode: string; editorRef: MutableRefObject<HTMLDivElement | null>; textRef: MutableRefObject<string>; scrollEl: () => HTMLElement | null }): { note: () => void; back: MutableRefObject<boolean> } {
  const kept = useRef<Place | null>(null);
  const back = useRef(false);   // her place was given back by this change: nothing else puts her caret at the end
  const note = () => {
    if (mode === 'journal') return;   // the place she had when she went into Free Write is the one to come back to
    kept.current = null;
    const ed = editorRef.current, sc = scrollEl();
    if (!ed || !ed.isConnected || !sc) return;
    const rows = rowsIn(ed), box = sc.getBoundingClientRect(), at = getSelectionOffsets(ed);
    if (!rows.length) return;
    const node = at ? window.getSelection()?.focusNode ?? null : null;
    const own = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('.wz-row') ?? null;
    const shows = (r: DOMRect): boolean => r.bottom > box.top + 1 && r.top < Math.min(box.bottom, window.innerHeight) - 1;
    const row = own && shows(own.getBoundingClientRect()) ? rows.indexOf(own) : firstShown(rows, box.top);
    if (row >= 0) kept.current = { text: textRef.current, at, row, y: rows[row].getBoundingClientRect().top };
  };
  // a passive effect on purpose: the new editor's own mount (a child's passive effect) lands her caret at the end, and this runs after it, before anything is drawn
  useEffect(() => {
    back.current = false;
    const was = kept.current;
    if (!was || mode === 'journal') return undefined;
    kept.current = null;
    const ed = editorRef.current, sc = scrollEl();
    if (!ed || !ed.isConnected || !sc || was.text !== textRef.current) return undefined;
    back.current = true;
    endOpenSettles();
    if (was.at) { const n = editorPlainText(ed).length; setSelectionOffsets(ed, Math.min(was.at.start, n), Math.min(was.at.end, n)); ed.dispatchEvent(new Event(CARET_PLACED)); }
    // the line is held where it stood until the page has settled (rows are laid out as they are needed, and the page draws back out of Free Write's zoom), or she acts
    let raf = 0, still = 0, hers = false;
    const from = performance.now(), act = () => { hers = true; };
    const done = () => { cancelAnimationFrame(raf); ACTS.forEach((n) => window.removeEventListener(n, act, true)); };
    ACTS.forEach((n) => window.addEventListener(n, act, { capture: true, passive: true }));
    const hold = () => {
      const spent = performance.now() - from;
      if (hers || !ed.isConnected || spent > 900) { done(); return; }
      const row = sc.getAttribute('data-typewriter') === 'true' ? undefined : rowsIn(ed)[was.row];   // the Typewriter keeps her line where it keeps it
      const off = row ? row.getBoundingClientRect().top - was.y : 0;
      if (Math.abs(off) > 1) { sc.scrollTop += off / paintScaleOf(sc); still = 0; } else still += 1;
      if (still > 8 && spent > 400) { done(); return; }
      raf = requestAnimationFrame(hold);
    };
    hold();
    return done;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  return { note, back };
}
