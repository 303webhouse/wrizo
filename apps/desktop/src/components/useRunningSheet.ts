import { useLayoutEffect, type RefObject } from 'react';
import { PAGE_H_BASE, SHEET_END_GAP } from '../store/pageScale';

// THE RUNNING SHEET (Nick, Dec 16): the prose page's box stands from its top to the slim bar at the window's foot, and the sheet it shows is a Letter page, or as long as
// her words. The words still scroll in .mode-scroll (everything that reads that scroller keeps it); what says "this is a sheet going by" is which of its two edges is
// drawn (styles/50-running-sheet.css): the top one only at the top, the bottom one only at the end. The box's height never follows her typing.
// Written on the column, never the page: the page-break count re-reads on a style change to the page and not on one to its column (usePageBreaks.ts)
export function useRunningSheet(on: boolean, colRef: RefObject<HTMLElement | null>, scrollRef: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const col = colRef.current, scroll = scrollRef.current;
    const stage = col?.closest<HTMLElement>('.desk-frame-stage--prose');
    if (!on || !col || !scroll || !stage) return;
    let sheet = PAGE_H_BASE, room = 0, ended = false;
    const wrote: Record<string, string> = {};
    const set = (name: string, px: number) => {
      const v = `${px.toFixed(2)}px`;
      if (wrote[name] !== v) { wrote[name] = v; col.style.setProperty(name, v); }
    };
    const paint = () => {
      col.toggleAttribute('data-sheet-under', scroll.scrollTop > 1);
      col.toggleAttribute('data-sheet-runs', sheet > room + 1 && !ended);
      if (room > 0) set('--wz-sheet-hl', Math.min(sheet, ended ? room - SHEET_END_GAP : room));
    };
    // only a scroll takes the sheet to its end or away from it: her typing lengthens the sheet and must not resize the box
    const onScroll = () => {
      // read from the scroller itself: the measured sheet can lag a long page whose rows are still being laid out
      const left = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop;
      if (!ended && sheet > room + 1 && left <= 1) ended = true;
      else if (ended && left > SHEET_END_GAP + 1) ended = false;
      paint();
    };
    const measure = () => {
      room = parseFloat(stage.style.getPropertyValue('--wz-sheet-room')) || 0;
      let end = 0;
      for (const c of Array.from(scroll.children) as HTMLElement[]) {
        // the ink layer is as tall as the box and more: it asks for as far as her strokes reach
        if (c.classList.contains('wz-ink-sheet')) {
          const foot = parseFloat(c.style.getPropertyValue('--wz-ink-foot')) || 0;   // it carries the layer's spare run under the strokes, which its negative margin names: that is not drawing
          if (foot) end = Math.max(end, foot - Math.max(0, -(parseFloat(getComputedStyle(c).marginBottom) || 0)));
          continue;
        }
        if (getComputedStyle(c).position === 'absolute') continue;
        end = Math.max(end, c.offsetTop + c.offsetHeight);
      }
      sheet = Math.max(PAGE_H_BASE, end + (parseFloat(getComputedStyle(scroll).paddingBottom) || 0));
      set('--wz-sheet-h', sheet - 2);   // inside the page's two 1px edges
      if (sheet <= room + 1) ended = false;
      paint();
    };
    col.setAttribute('data-sheet', '');
    stage.setAttribute('data-sheet', '');
    document.dispatchEvent(new Event('wz-zoom-changed'));   // DeskFrame measures the room under the page again
    measure();
    const ro = new ResizeObserver(measure);
    const watch = () => { ro.disconnect(); ro.observe(scroll); for (const c of Array.from(scroll.children)) ro.observe(c); };
    watch();
    const kids = new MutationObserver(() => { watch(); measure(); });
    kids.observe(scroll, { childList: true });
    const roomMoved = new MutationObserver(measure);
    roomMoved.observe(stage, { attributes: true, attributeFilter: ['style'] });
    scroll.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect(); kids.disconnect(); roomMoved.disconnect();
      scroll.removeEventListener('scroll', onScroll);
      for (const a of ['data-sheet', 'data-sheet-under', 'data-sheet-runs']) col.removeAttribute(a);
      for (const v of ['--wz-sheet-h', '--wz-sheet-hl']) col.style.removeProperty(v);
      stage.removeAttribute('data-sheet');
      document.dispatchEvent(new Event('wz-zoom-changed'));
    };
  }, [on, colRef, scrollRef]);
}
