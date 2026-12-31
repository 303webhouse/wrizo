// A WINDOW KEEPS ITS PLACE (Nick, Dec 31, 1:53 am: "the pop-out box moves up and down, which it shouldn't"). Every window is put in the middle by the layer behind it, so each change of its height moved its head as well as its foot.
// Held, it stands where it opened: what she has under her pointer stays there, the foot alone moves, and only where the foot would run out of the screen the window goes up, by as much as it needs.
import { useLayoutEffect, type RefObject } from 'react';

const EDGE = 14;

export function useHeldTop(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let top = 0, room = 0, held = false, gone = false;
    const place = (): void => {
      const h = el.offsetHeight, now = window.innerHeight;
      if (!held || now !== room) { room = now; top = Math.max(EDGE, Math.round((now - h) / 2)); }
      const inset = el.parentElement ? parseFloat(getComputedStyle(el.parentElement).paddingTop) || 0 : 0;   // the layer's own padding already sets it down by that much
      el.style.marginTop = `${Math.max(EDGE, Math.min(top, now - h - EDGE)) - inset}px`;
    };
    // the first time a face is used its letters come a moment after the window, and its lines break anew: it is put in the middle until they are in, and held from then on
    const settle = (): void => {
      if (gone) return;
      if (document.fonts?.status === 'loading') { void document.fonts.ready.then(() => window.requestAnimationFrame(settle)); return; }
      place(); held = true;
    };
    el.style.alignSelf = 'flex-start';
    place();
    window.requestAnimationFrame(() => window.requestAnimationFrame(settle));
    const watch = new ResizeObserver(place);
    watch.observe(el);
    window.addEventListener('resize', place);
    return () => { gone = true; watch.disconnect(); window.removeEventListener('resize', place); };
  }, [ref]);
}
