import { useEffect, useLayoutEffect, useRef, type MutableRefObject } from 'react';
import { getSelectionOffsets, setSelectionOffsets } from '../../store/caretOffset';
import { endOpenSettles, revealCaret } from '../../store/caretInView';
import { CARET_PLACED } from '../../store/caretPlaced';
import { keepPlace, placeOn, type HerPlace } from '../../store/herPlaces';
import { editorPlainText, rowsIn } from '../../store/lineRows';
import { paintScaleOf } from '../../store/paintScale';
import { onThemeGoing } from '../../store/theme';
import { mapCaretThrough } from '../../store/textMerge';

// HER PLACE HOLDS THROUGH A CHANGE OF MODE (Fable, Dec 25). Draft, Revise and Free Write each make her editor anew, and a new one sets her caret at the end of her words and brings that line into view: in the middle of a long chapter a press on Revise threw her to its last line.
// Draft and Revise hold the same words, so the line she is on stays where it stands on the screen, and her caret (or what she had chosen) is where it was. Free Write writes at the end: out of it with nothing written she is back where she was, and with something written she stands after it (a screenplay's rule since Dec 4).
// AND WHEN SHE COMES BACK to a Page she has been on while the app is open (store/herPlaces.ts), she is where she was. A move of the app's own to a place in it (a find, a note, a tag) wins: the hold lets go the moment anything else puts her caret or the page somewhere.
const ACTS = ['keydown', 'wheel', 'pointerdown', 'touchstart'] as const;

/** The row that shows first under the scroller's edge: the rows stand in order, so a few looks find it. */
function firstShown(rows: HTMLElement[], edge: number): number {
  let lo = 0, hi = rows.length - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid].getBoundingClientRect().bottom > edge + 1) hi = mid; else lo = mid + 1; }
  return lo;
}
/** The row her caret is in. */
function caretRow(ed: HTMLElement): HTMLElement | null {
  const node = window.getSelection()?.focusNode ?? null;
  return node && ed.contains(node) ? (node instanceof Element ? node : node.parentElement)?.closest<HTMLElement>('.wz-row') ?? null : null;
}
function look(ed: HTMLElement, sc: HTMLElement, text: string, left: number | null): HerPlace | null {
  const rows = rowsIn(ed);
  if (!rows.length) return null;
  const box = sc.getBoundingClientRect(), at = getSelectionOffsets(ed) ?? (left === null ? null : { start: left, end: left });
  const mine = caretRow(ed), r = mine?.getBoundingClientRect();
  const own = !!r && r.bottom > box.top + 1 && r.top < Math.min(box.bottom, window.innerHeight) - 1;
  const row = own ? rows.indexOf(mine!) : firstShown(rows, box.top);
  return row < 0 ? null : { text, at, row, y: rows[row].getBoundingClientRect().top, own, edge: box.top, first: sc.scrollTop <= 1 };
}

/** Puts her there: her caret at once, the page held to it until it has settled (rows are laid out as they are needed, and the page draws back out of Free Write's zoom) or she acts. Returns the undoing. */
function give(ed: HTMLElement, sc: HTMLElement, was: HerPlace, now: string, how: 'mode' | 'arrives' | 'theme'): () => void {
  const same = was.text === now, to = (o: number): number => (same ? o : mapCaretThrough(was.text, now, o)), n = editorPlainText(ed).length;
  endOpenSettles();
  if (was.at && how !== 'theme') { setSelectionOffsets(ed, Math.min(to(was.at.start), n), Math.min(to(was.at.end), n)); ed.dispatchEvent(new Event(CARET_PLACED)); }
  const mine = same ? null : caretRow(ed), row = same ? was.row : was.own && mine ? rowsIn(ed).indexOf(mine) : -1;   // her words changed while she was away: her own row is the one that can still be told
  if (row < 0) { revealCaret(ed); return () => {}; }
  // WHERE HER LINE STANDS NOW. Not every theme's page begins at the same height: Nomad's begins 55 px over Machina's, and her first line, held where it had stood, was scrolled up out of sight there: her Page looked empty (Fable, Dec 30).
  // So: at the top of her Page she is at its top still; her own line stays where it stood, but always on the page; with her caret elsewhere, the first row that shows is as far under the page's edge as it was
  const stands = (row: HTMLElement): number => {
    const box = sc.getBoundingClientRect(), low = Math.min(box.bottom, window.innerHeight) - 40;
    if (was.first) { const top = row.getBoundingClientRect().top + sc.scrollTop * paintScaleOf(sc); if (top <= low) return top; }
    return Math.min(low, was.own ? Math.max(box.top + 24, was.y) : Math.max(box.top - 400, box.top + was.y - was.edge));
  };
  const caret = JSON.stringify(getSelectionOffsets(ed));
  let raf = 0, still = 0, hers = false, left = -1;
  const from = performance.now(), act = () => { hers = true; };
  const done = () => { cancelAnimationFrame(raf); ACTS.forEach((e) => window.removeEventListener(e, act, true)); };
  ACTS.forEach((e) => window.addEventListener(e, act, { capture: true, passive: true }));
  const hold = () => {
    const spent = performance.now() - from;
    if (hers || !ed.isConnected || spent > 900) { done(); return; }
    const at = sc.getAttribute('data-typewriter') === 'true' ? undefined : rowsIn(ed)[row];   // the Typewriter keeps her line where it keeps it
    const off = at ? at.getBoundingClientRect().top - stands(at) : 0;
    // she came to a place in it (a find, a note, a tag): that is where she wants to be
    if (how === 'arrives' && left >= 0 && ((Math.abs(sc.scrollTop - left) > 1 && Math.abs(off) > 1) || JSON.stringify(getSelectionOffsets(ed)) !== caret)) { done(); return; }
    if (Math.abs(off) > 1) { sc.scrollTop += off / paintScaleOf(sc); still = 0; } else still += 1;
    left = sc.scrollTop;
    if (still > 8 && spent > 400) { done(); return; }
    raf = requestAnimationFrame(hold);
  };
  hold();
  return done;
}

interface Host { id: string; mode: string; editorRef: MutableRefObject<HTMLDivElement | null>; textRef: MutableRefObject<string>; scrollEl: () => HTMLElement | null; /** where her caret was when the keyboard left her words */ caretLeft: MutableRefObject<number | null> }

/** `note` before a change of mode; `back` is true once her place was given by this change of mode or this arrival, and nothing else puts her caret at a start or an end. */
export function useHerPlace({ id, mode, editorRef, textRef, scrollEl, caretLeft }: Host): { note: () => void; back: MutableRefObject<boolean> } {
  const kept = useRef<HerPlace | null>(null);
  const back = useRef(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const read = (): HerPlace | null => { const ed = editorRef.current, sc = scrollEl(); return ed && ed.isConnected && sc ? look(ed, sc, textRef.current, caretLeft.current) : null; };
  const note = () => { if (mode !== 'journal') kept.current = read(); };   // the place she had when she went into Free Write is the one to come back to
  // a passive effect on purpose: the new editor's own mount (a child's passive effect) lands her caret at the end, and this runs after it, before anything is drawn
  const arrived = useRef(false);
  useEffect(() => {
    const arrives = !arrived.current;
    arrived.current = true;
    back.current = false;
    const was = arrives ? placeOn(id) : kept.current;
    if (!was || mode === 'journal') return undefined;
    kept.current = null;
    const ed = editorRef.current, sc = scrollEl();
    if (!ed || !ed.isConnected || !sc || !rowsIn(ed).length || (!arrives && was.text !== textRef.current)) return undefined;
    back.current = true;
    return give(ed, sc, was, textRef.current, arrives ? 'arrives' : 'mode');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);
  // another theme lays her words out anew (its own measure, its own letters): the line she is on stays where it stands, and the keyboard where she has it
  useEffect(() => {
    let undo = (): void => {}, raf = 0;
    const off = onThemeGoing(() => {
      const was = modeRef.current === 'journal' ? null : read();
      undo(); cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { const ed = editorRef.current, sc = scrollEl(); if (was && ed && ed.isConnected && sc && was.text === textRef.current) undo = give(ed, sc, was, was.text, 'theme'); });
    });
    return () => { off(); undo(); cancelAnimationFrame(raf); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // she leaves the Page: read while it still stands (a layout effect's cleanup runs before the page is taken down). Out of Free Write with nothing written, the place she had before it
  useLayoutEffect(() => () => { keepPlace(id, modeRef.current !== 'journal' ? read() : kept.current && kept.current.text === textRef.current ? kept.current : null); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return { note, back };
}
