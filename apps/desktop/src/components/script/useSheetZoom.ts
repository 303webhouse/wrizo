import { useEffect, type RefObject } from 'react';
import { ZOOM, ZOOM_GUTTER } from '../../store/pageScale';

// THE SCREENPLAY'S ZOOM (item 17a): Free Write paints the same sheets larger by a transform, so no line reflows and no page break moves (pagination is arithmetic, not layout).
// The scale is the page's own ZOOM (1.6), held back to what the stage's width has room for beside ZOOM_GUTTER, and never below 1.
// A transform takes no room: the scroller would stop at the unscaled bottom, so the room the larger sheets use is handed back as `--seq-extra` (the sequence's bottom margin).
// The scroll cap (`.desk-frame-scroll-cap`) carries both, so the Typewriter engine and the styles read them from the box it already measures.
export function useSheetZoom(capRef: RefObject<HTMLElement | null>, on: boolean): void {
  useEffect(() => {
    const cap = capRef.current;
    if (!cap || !on) return;
    const apply = () => {
      const seq = cap.querySelector('.script-sequence') as HTMLElement | null;
      const w = seq?.offsetWidth ?? 0;
      const z = w > 0 ? Math.max(1, Math.min(ZOOM, (cap.clientWidth - ZOOM_GUTTER) / w)) : 1;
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
