import { useEffect, type RefObject } from 'react';
import { PAGE_W_BASE, ZOOM_DOCK_SIDE, fitScaleFor, zoomFor, zoomForType } from '../../store/pageScale';

// THE SCREENPLAY'S ZOOM (item 17a): Free Write paints the same sheets larger by a transform, so no line reflows and no page break moves (pagination is arithmetic, not layout).
// The scale is an ordinary Page's own in this window (Fable, Dec 22: one page size; store/pageScale.ts zoomFor and zoomForType, as DeskFrame asks them): ZOOM, held to the stage's width beside the rail, and never
// below 1. The whole sheet stays clear of the rail in every theme. Was: min(ZOOM, (cap - ZOOM_GUTTER) / sheet).
// A transform takes no room: the scroller would stop at the unscaled bottom, so the room the larger sheets use is handed back as `--seq-extra` (the sequence's bottom margin).
// The scroll cap (`.desk-frame-scroll-cap`) carries both, so the Typewriter engine and the styles read them from the box it already measures.
export function useSheetZoom(capRef: RefObject<HTMLElement | null>, on: boolean): void {
  useEffect(() => {
    const cap = capRef.current;
    if (!cap || !on) return;
    const apply = () => {
      const seq = cap.querySelector('.script-sequence') as HTMLElement | null;
      const w = seq?.offsetWidth ?? 0;
      const box = (cap.closest('.desk-frame-stage') ?? cap).getBoundingClientRect();
      const strip = document.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
      const inset = strip && strip.width > 0 ? strip.right - box.left : 0;
      const k = w / PAGE_W_BASE;
      const z = w > 0 ? zoomForType(zoomFor(box.width, k, inset, fitScaleFor(box.width, box.height, 0)), k, box.width, inset, 1, ZOOM_DOCK_SIDE) : 1;
      cap.style.setProperty('--wz-zoom', z.toFixed(4));
      cap.style.setProperty('--seq-extra', `${Math.round((seq?.offsetHeight ?? 0) * (z - 1))}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(cap);
    const seq = cap.querySelector('.script-sequence');
    if (seq) ro.observe(seq);
    return () => { ro.disconnect(); cap.style.removeProperty('--wz-zoom'); cap.style.removeProperty('--seq-extra'); };
  }, [capRef, on]);
}
