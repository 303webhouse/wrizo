// The Page's part of "her marks go with her words" (store/inkFollow.ts). With nothing drawn nothing listens, and a key costs one look at an empty list. With ink: where the marks lie is noted at her
// press or key, before anything changes; when her words change they are settled before the screen is drawn again, so a mark moves in the same frame as her words.
import { useEffect, useRef, type MutableRefObject } from 'react';
import { flushSync } from 'react-dom';
import { followMarks, holdMarks, stillHolds, type Holding } from '../../store/inkFollow';
import { inkMoved } from '../../store/inkHistory';
import type { Stroke } from '../../types';

const BEFORE = ['keydown', 'pointerdown', 'beforeinput', 'paste', 'drop', 'cut'] as const;

/** Returns what to call with her new words, before they are taken in. */
export function useMarksFollow({ on, sheetRef, textRef, strokes, inkKey, keep }: {
  /** the Page is laid out as it was drawn on (a narrow screen re-wraps her words, and nothing there may move her ink) */
  on: boolean;
  sheetRef: MutableRefObject<HTMLElement | null>;
  textRef: MutableRefObject<string>;
  strokes: Stroke[];
  /** the drawing's name in the ink's own Undo (store/inkHistory.ts) */
  inkKey: string;
  /** saves her words and the moved strokes together, and shows them */
  keep: (next: Stroke[]) => void;
}): (next: string) => void {
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;
  const keepRef = useRef(keep);
  keepRef.current = keep;
  const held = useRef<Holding | null>(null);
  const coming = useRef<string | null>(null);
  const page = () => sheetRef.current?.querySelector<HTMLElement>('.forward-only-editor') ?? null;
  const drawn = on && strokes.length > 0;
  useEffect(() => {
    if (!drawn) return;
    const hold = () => {
      const editor = page(), list = strokesRef.current;
      if (editor && list.length && coming.current === null && !stillHolds(held.current, editor, list, textRef.current)) held.current = holdMarks(editor, list, textRef.current);
    };
    BEFORE.forEach((kind) => window.addEventListener(kind, hold, true));
    return () => BEFORE.forEach((kind) => window.removeEventListener(kind, hold, true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn]);
  return (next: string) => {
    if (!on) return;
    if (coming.current !== null) { coming.current = next; return; }   // two changes in one act of hers: settled once, on the last
    const was = held.current;
    if (!was || !was.marks.length || was.text !== textRef.current || was.strokes !== strokesRef.current) return;
    coming.current = next;
    queueMicrotask(() => {   // her words are laid out by now, and nothing has been drawn
      const after = coming.current ?? next;
      coming.current = null;
      const editor = page();
      if (!editor) return;
      const moved = followMarks(editor, was, after);
      textRef.current = after;
      if (moved) { inkMoved(inkKey, was.strokes, moved); flushSync(() => keepRef.current(moved)); }
      held.current = holdMarks(editor, moved ?? was.strokes, after);
    });
  };
}
