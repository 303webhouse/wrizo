// THE DRAWER ALIGNMENT (Nick, via Fable, Nov 1; all themes, built in this mockup under its flag). Open, a drawer stands flush against the page
// and its opener tab rides the drawer's OUTER edge. This module only measures, into CSS variables on <html> (in memory; nothing is stored):
//   <prefix>-r    the right panel's width (Tutor.tsx sets it when it opens): the right tab's travel
//   <prefix>-gl   the left panel's scrollbar strip (its outer side, the panel is rtl), and
//   <prefix>-gr   the right panel's (its outer side): when a drawer's content scrolls, its sliding box is inset by that strip, so the closed
//                 box is parked that much further in and travels the same distance as the tab (they move together, the strip between them)
// and sets data-wz2-drawer-edge, which tells Tutor.tsx to keep the open panel's geometry while it closes (it slides back from where it stood).
// THE TWO STRIPS ARE WRITTEN ON THEIR OWN PANELS, not on <html>: a value on <html> restyles every element of her Page, and a strip comes and goes each time a menu's content grows or shrinks past its height (some
// 400 ms on a very long Page at a quarter speed; MOBILE-B, Dec 23). Only the sliding box inside the panel reads it (styles/machina-v2.css).
// ResizeObservers follow the panels and their sliding boxes; a cheap lookup (on a pointer press and every 400 ms, never on a keystroke) follows
// the elements themselves when a surface mounts new ones.
export function mountDrawerEdge(root: HTMLElement, prefix: string): void {
  root.setAttribute('data-wz2-drawer-edge', '');
  const SEL = ['.wz-tutor-panel', '.wz-sliver-panel', '.wz-tutor-panel > .wz-drawer-slide', '.wz-sliver-panel > .wz-drawer-slide'];
  let els: (HTMLElement | null)[] = [];
  const strip = (p: HTMLElement) => `${Math.max(0, p.offsetWidth - p.clientWidth)}px`;
  const write = () => {
    // a panel her last Section took away with it has no width to tell: writing 0 and then the new panel's width restyled the whole window twice
    const [rp, lp] = els.map((e) => (e?.isConnected ? e : null));
    // (all read, then all written: a value on <html> restyles the whole window, and a measure taken between two of them had it done again each time; Fable, Dec 26)
    const r = rp ? `${Math.round(rp.offsetWidth)}px` : '', gr = rp ? strip(rp) : '', gl = lp ? strip(lp) : '';
    if (rp) { root.style.setProperty(`${prefix}-r`, r); rp.style.setProperty(`${prefix}-gr`, gr); }
    if (lp) lp.style.setProperty(`${prefix}-gl`, gl);
  };
  const ro = new ResizeObserver(write);
  const find = () => {
    const next = SEL.map((s) => document.querySelector<HTMLElement>(s));
    if (next.every((e, i) => e === els[i])) return;
    ro.disconnect();
    els = next;
    els.forEach((e) => { if (e) ro.observe(e); });
    write();
  };
  find();
  document.addEventListener('pointerdown', find, true);
  setInterval(find, 400);
}
