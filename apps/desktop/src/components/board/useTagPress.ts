import { useEffect, useRef, type RefObject } from 'react';

// A CHIP ON A CARD IS A DOOR (Fable, Dec 10): a press on it opens that tag's view, and Enter on a focused chip does the same. Heard on the Card's face and stopped there, as a tick box's press is
// (useTickPress.ts), so it neither selects, drags nor opens the Card; a press anywhere else on the face goes where it always did. A click counts only when its press began on the same chip here: while
// the Board's connection mode owns every press, a chip is no door.
export function useTagPress(face: RefObject<HTMLElement>, active: boolean, onTag?: (tag: string) => void): void {
  const go = useRef(onTag);
  go.current = onTag;
  useEffect(() => {
    const el = face.current;
    if (!active || !el) return;
    const chipOf = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>('.wz-tag') : null);
    let pressed: HTMLElement | null = null;
    const open = (e: Event, chip: HTMLElement) => { e.preventDefault(); e.stopPropagation(); if (chip.dataset.tag) go.current?.(chip.dataset.tag); };
    const down = (e: PointerEvent) => { pressed = e.button === 0 ? chipOf(e) : null; if (pressed) e.stopPropagation(); };
    const click = (e: Event) => { const chip = chipOf(e); const was = pressed; pressed = null; if (chip && chip === was) open(e, chip); };
    const twice = (e: Event) => { if (chipOf(e)) e.stopPropagation(); };
    const key = (e: KeyboardEvent) => { const chip = chipOf(e); if (chip && e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) open(e, chip); };
    el.addEventListener('pointerdown', down);
    el.addEventListener('click', click);
    el.addEventListener('dblclick', twice);
    el.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('click', click);
      el.removeEventListener('dblclick', twice);
      el.removeEventListener('keydown', key);
    };
  }, [face, active]);
}
