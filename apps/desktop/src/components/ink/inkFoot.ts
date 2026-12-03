// A DRAWING TALLER THAN ITS PAGE'S WORDS (MOBILE step 3b; a phone's pad is about two page widths tall): a Page's sheet ends where its text ends and ink is painted no lower than the sheet, so the foot of such a drawing
// was neither painted nor reachable. When saved ink reaches below what an empty page shows, the sheet takes the ink's height (18-desk-rail.css reads the two set here), inside the paper's own scroll.
// The paper never moves or resizes. A page with no ink, or ink that already fits, is not touched.
import { useEffect } from 'react';
import type { Stroke } from '../../types';

const PAD = 24;   // px below the lowest point: the widest nib and its cap

export function useSheetReachesInk(sheetRef: React.RefObject<HTMLElement>, strokes: Stroke[]): void {
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet?.classList.contains('wz-ink-sheet')) return;   // a Page's sheet only: a Board's is its own size
    const clear = () => { sheet.removeAttribute('data-ink-foot'); sheet.style.removeProperty('--wz-ink-foot'); };
    let low = 0;
    for (const s of strokes) if (!s.eraser) for (const p of s.points) if (p.y > low) low = p.y;
    const scroller = sheet.closest<HTMLElement>('.mode-scroll');
    if (!low || !scroller) { clear(); return; }   // before any layout is read: typing on a page without ink costs nothing
    const fit = () => {
      const css = getComputedStyle(sheet);
      const foot = (parseFloat(css.paddingTop) || 0) + low * sheet.offsetWidth;   // x and y are both in page widths
      // once grown it lets go only a little lower down, so a width that changes with the scroll cannot set it flapping
      if (foot <= scroller.clientHeight - (sheet.hasAttribute('data-ink-foot') ? PAD : 0)) { clear(); return; }
      sheet.style.setProperty('--wz-ink-foot', `${Math.ceil(foot + PAD + Math.max(0, -(parseFloat(css.marginBottom) || 0)))}px`);
      sheet.setAttribute('data-ink-foot', '');
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(fit);
    ro.observe(sheet, { box: 'border-box' });
    ro.observe(scroller);
    return () => ro.disconnect();
  }, [sheetRef, strokes]);
}
