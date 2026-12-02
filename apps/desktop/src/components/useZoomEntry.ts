import { useEffect, type RefObject } from 'react';
import { tuckDrawers } from '../store/menusDrawers';

// ENTERING THE ZOOM (the Typewriter's page, ModeStage §7/§8; moved out of ModeStage so a screenplay's Free Write enters it the same way - Fable, Dec 1, 12:32 pm).
// Entering tucks both drawers; a focus that was inside one of them would be stranded in an inert panel, so it goes to the page's editor. Once the zoom has
// painted (and again when it ends) the caret and the painted page's edge are said to have moved, which the Flux block caret and the Tutor's own width and grip measure against.
export function useZoomEntry(zoomed: boolean, scrollRef: RefObject<HTMLElement | null>, editorSelector: string): void {
  useEffect(() => {
    if (!zoomed) return;
    const a = document.activeElement as HTMLElement | null;
    const stranded = !!a?.closest?.('.wz-sliver, .wz-tutor-panel, .desk-frame-tutor-panel-anchor');
    tuckDrawers();
    if (stranded) (scrollRef.current?.querySelector(editorSelector) as HTMLElement | null)?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomed]);
  useEffect(() => {
    const raf = requestAnimationFrame(() => { document.dispatchEvent(new Event('wz-caret-moved')); document.dispatchEvent(new Event('wz-zoom-changed')); });
    return () => cancelAnimationFrame(raf);
  }, [zoomed]);
}
