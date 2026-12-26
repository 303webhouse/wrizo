// MACHINA v2 MOCKUP, r4 - THE TOP BAR FLUSH TO THE WINDOW'S TOP, WITH THE "..." INSIDE IT (Fable, Nov 1: "as in Arbor (page rect unchanged)";
// Arbor's src/arbor2/chrome.ts, r5 §2c.1, is the model). THE PAGE NEVER MOVES: the bar (each surface's `.chrome-top.sprint-nav`) keeps its place
// in the layout and is DRAWN higher by a transform (styles/machina-v2.css), so nothing below it is laid out again. This module only measures:
//   --machina2-bar-lift    the gap above the bar's laid-out top (its rect's top, plus the lift already applied), so the drawn bar sits at 0
//   --machina2-dots-top    where App.tsx's fixed "..." control goes: centred in the drawn bar's height,
//   --machina2-dots-right  and inside the bar's right end (the bar's own right padding makes the room, beside its last item)
//   data-machina2-dots     'in' while a bar is on screen to hold them (otherwise the "..." keeps its own corner)
//   --machina2-bar-left    r5 (spec draft 9 §13b): the bar's left edge, where the NAMEPLATE goes (16 px in from it; nameplate.tsx)
//   --machina2-plate-w     r5: the nameplate's own width (the mark and its tick), so the bar's left padding makes room before the crumb
// Two rect reads, on resize, on route change and every 300 ms (never on a keystroke). Nothing is stored.
// THE SHIP (Fable, Nov 19: look only): the command line's door stays out, so its measure (--machina2-door-right) is not written.
const INSET = 12;   // the "..." sits this far inside the bar's right edge

export function mountChrome(root: HTMLElement): void {
  let last = '';
  let dots = { w: 30, h: 30 };   // the "..." as last measured: between two Sections it is not there to measure, and a guess moved it and back, restyling the window each time
  const update = () => {
    const bar = [...document.querySelectorAll<HTMLElement>('.chrome-top.sprint-nav')].find((b) => b.getBoundingClientRect().height > 0);
    if (!bar) {
      if (last !== 'none') { last = 'none'; root.style.removeProperty('--machina2-bar-lift'); root.removeAttribute('data-machina2-dots'); }
      return;
    }
    const lifted = parseFloat(getComputedStyle(root).getPropertyValue('--machina2-bar-lift')) || 0;
    const r = bar.getBoundingClientRect();
    // no lift while the corner holds words instead of the "..." (under 1100 px): drawn at the window's top, the bar would pass under them
    const laid = Math.round((r.top + lifted) * 10) / 10;
    const lift = document.querySelector('[data-corner-inline]') ? 0 : Math.max(0, laid);
    const barTop = Math.max(0, laid - lift);
    const glyph = document.querySelector<HTMLElement>('.gh-corner-glyph');
    const gb = glyph?.getBoundingClientRect();
    if (gb?.height) dots = { w: gb.width || 30, h: gb.height };
    const gh = dots.h, gw = dots.w;
    const top = Math.max(0, (r.height - gh) / 2);
    const right = Math.max(0, innerWidth - r.right + INSET);
    const plate = document.querySelector<HTMLElement>('.machina2-nameplate');
    const pw = plate ? Math.round(plate.getBoundingClientRect().width * 10) / 10 : 0;
    const left = Math.round(r.left * 10) / 10;
    const key = `${lift}|${barTop}|${top}|${right}|${gw}|${left}|${pw}`;
    if (key === last) return;
    last = key;
    root.style.setProperty('--machina2-bar-lift', `${lift}px`);
    root.style.setProperty('--machina2-bar-top', `${barTop}px`);
    root.style.setProperty('--machina2-dots-top', `${Math.round(top * 10) / 10}px`);
    root.style.setProperty('--machina2-dots-right', `${Math.round(right * 10) / 10}px`);
    root.style.setProperty('--machina2-bar-h', `${Math.round(r.height * 10) / 10}px`);
    root.style.setProperty('--machina2-bar-left', `${left}px`);
    if (pw > 0) root.style.setProperty('--machina2-plate-w', `${pw}px`);
    root.setAttribute('data-machina2-dots', 'in');
  };
  update();
  addEventListener('resize', update);
  addEventListener('hashchange', () => requestAnimationFrame(update));
  setInterval(update, 300);
}
