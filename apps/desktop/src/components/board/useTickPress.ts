import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

// A PRESS ON A TICK BOX (T6). Heard on the Card's face itself and stopped there, so it neither starts a drag nor opens the Card: the Board's drag listens on its canvas and its double click above the face.
// Space or Enter on a focused box does the same. The face is redrawn by the tick, so the box takes its focus back (and Ctrl+Z still reaches the Board it is on).
export function useTickPress(face: RefObject<HTMLElement>, active: boolean, drawn: string, onTick?: (line: number) => void): void {
  const tick = useRef(onTick);
  tick.current = onTick;
  const back = useRef<string | null>(null);
  useEffect(() => {
    const el = face.current;
    if (!active || !el) return;
    const boxOf = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('.wz-tick-box') : null);
    const hold = (e: Event) => { if (boxOf(e)) e.stopPropagation(); };
    const flip = (e: Event, box: HTMLElement) => {
      e.preventDefault();
      e.stopPropagation();
      if (!tick.current || box.dataset.tick === undefined) return;
      back.current = box.dataset.tick;
      tick.current(Number(box.dataset.tick));
    };
    const onClick = (e: Event) => { const box = boxOf(e); if (box) flip(e, box); };
    const onKey = (e: KeyboardEvent) => { const box = boxOf(e); if (box && (e.key === ' ' || e.key === 'Enter') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) flip(e, box); };
    el.addEventListener('pointerdown', hold);
    el.addEventListener('dblclick', hold);
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('pointerdown', hold);
      el.removeEventListener('dblclick', hold);
      el.removeEventListener('click', onClick);
      el.removeEventListener('keydown', onKey);
    };
  }, [face, active]);
  useLayoutEffect(() => {
    if (back.current === null) return;
    face.current?.querySelector<HTMLElement>(`.wz-tick-box[data-tick="${back.current}"]`)?.focus({ preventScroll: true });
    back.current = null;
  }, [face, drawn]);
}
