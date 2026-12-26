// HER CARET LINE STAYS ABOVE A MENU FROM THE FOOT (MOBILE-B; Fable, Dec 26, 1:18 pm). When a menu comes up, her Page's own scroll brings the line she is on above it; while the menu stands the scroller keeps
// that much room under her words, so the last line can rise too. Closed, the room goes; her scroll stays where it is. Never while she types: only when a menu comes or goes.
const SHEETS = '.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"], .desk-frame-cascade-anchor > .wz-cascade-panel:not([data-visible="false"]), .desk-frame-cascade-anchor > .wz-cascade-survey';
let was = false;

export function keepCaretAbove(stage: HTMLElement, standing: boolean): void {
  if (standing === was) return;
  was = standing;
  const scroller = stage.querySelector<HTMLElement>('.mode-scroll');
  if (!scroller) return;
  if (!standing) { scroller.style.removeProperty('padding-bottom'); return; }
  // the menu is drawn a frame or two after it is asked for
  window.setTimeout(() => {
    const sheets = [...document.querySelectorAll<HTMLElement>(SHEETS)].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 2);
    const sel = window.getSelection();
    if (!sheets.length || !sel?.rangeCount || !scroller.contains(sel.anchorNode)) return;
    const range = sel.getRangeAt(0);
    const node = range.startContainer;
    const line = range.getClientRects()[0] ?? (node.nodeType === 1 ? node as Element : node.parentElement)?.getBoundingClientRect();
    if (!line) return;
    const top = Math.min(...sheets.map((r) => r.top));
    const over = line.bottom - (top - 12);
    if (over <= 0) return;
    const k = scroller.offsetHeight > 0 ? scroller.getBoundingClientRect().height / scroller.offsetHeight : 1;
    scroller.style.setProperty('padding-bottom', `${Math.ceil((window.innerHeight - top) / k)}px`);
    scroller.scrollTop += Math.ceil(over / k);
  }, 450);
}
