import { useEffect } from 'react';
import { useTheme } from '../store/theme';
import { reorgFor } from './flag';
import { liveQuery } from '../store/liveDom';
import { betweenSections } from './menuCarry';

// THE CHROME GROWS WITH THE WINDOW (reorg plan v2.1 §3b, ARBOR item 4; Team B row 5, Nick: "the page takes a much larger share of the width";
// the Wrizors: "the whole layout grows with the window, from 1366 up, by one zoom"; Fable, Nov 21 11:45 am, RULED: one chrome scale from the
// window's width / 1366, Machina under the reorg only, the page's rect rule untouched).
//
// k = max(1, min(innerWidth, 1920) / 1366) (the cap: #126, below), on <html> as --wz-chrome-k with data-wz-chrome-scale, while the reorg's rail is mounted in Machina (Machina is
// the only theme the reorg draws in). The rules that read it (styles/23-reorg-top.css, "THE CHROME SCALE") zoom the chrome's CONTENTS - the rail's,
// the bar's, the two drawers' and the split's side - and widen their tracks by the same k; never a box that script places by measuring, and never
// the page (the page already grows with its stage: store/pageScale.ts). Nothing is stored. At 1366 and below k is 1 and nothing changes.
// A probe (scripts/frames/zoom-probe.mjs, Actions 44947763063) chose the mechanism: zoom on <html> leaves 100vw at the unzoomed width (2880 px in
// a 1920 window at 1.5), so the whole document cannot be zoomed; a zoomed subtree keeps rects and pointer coordinates in the window's own pixels.

export const CHROME_BASE_W = 1366;
const ATTR = 'data-wz-chrome-scale';
const VAR = '--wz-chrome-k';
// THE FRONT DRAWER'S OWN SCALE: its track is the desk beside the page (min(200 x k, that desk)); a bigger page leaves less desk, so its contents grow
// only as far as its track allows - min(k, its width / 200) - and never run past its edge (Actions 44952123641: at 2560 a 222 px drawer at 1.874
// spilled 12 controls). Measured from the drawer's anchor (a box CSS places; reading it is a read only).
const FRONT_VAR = '--wz-front-k';
const FRONT_BASE = 200;
// THE FRONT DRAWER'S TRACK (Fable, Nov 21 3:05 pm, RULED: it scales by k like the rest). The track's own formula (13-desk-frame.css, --sliver-margin)
// counts the desk inside the stage only, as if the stage began at the window's edge; under Machina's reorg the stage is centred (at 2560 it spans
// about 415..2134 px), so the desk between the rail and the stage was lost (a 238 px track against a 614 px desk). The desk is measured here - the
// page's painted left edge, less the rail's right edge and the frame's 28 px gap - and published as --wz-front-desk; under the scale the track is
// min(200 x k, the larger of the formula and that desk). A read only, written only on a change.
const DESK_VAR = '--wz-front-desk';
// THE LAYOUT FITS THE WINDOW (the Wrizors' pass 2, REAL 2: at 1920 and 2560 the window scrolled a few px). The scaled bar is taller than the
// chrome budget the stage subtracts (--fx3-chrome-budget, a fixed 167 px in 01-tokens.css), so the document ran past the window. The overflow is
// measured and added to the budget (--wz-chrome-extra, read by 23-reorg-top.css), and it is BOUNDED (Fable, Nov 21 3:52 pm: an overflow the
// budget does not govern - a popover, a long panel - must not shrink the page tick by tick): it never exceeds what the scaled bar adds, the bar's
// height at k less its height at 1, plus 2 px (the bar is its padding and its zoomed contents, so that is the contents' height x (1 - 1/k)), and it
// is measured only while the scale settles - until the layout first fits (two quiet reads in a row, the fonts loaded), at most 3 s from the scale
// being set or the window resized - then held, so an overflow that comes later (K12: a 400 px block at 2 s) changes nothing. A resize restarts it.
const EXTRA_VAR = '--wz-chrome-extra';
const SETTLE_MS = 3000;
/** What the scaled bar adds to its own height: its contents (the zoomed children) are k times as tall as at 1, its padding is not. */
export const barGrowth = (contentsH: number, k: number): number => (Number.isFinite(contentsH) && contentsH > 0 && k > 1 ? contentsH - contentsH / k : 0);
const FRAME_GAP = 28;
export const frontScaleFor = (k: number, anchorW: number): number => (Number.isFinite(anchorW) && anchorW > 0 ? Math.max(1, Math.min(k, Math.round((anchorW / FRONT_BASE) * 1000) / 1000)) : k);

// #126 (Fable, Nov 24 11:15 am, RULED, from Nick's 30" 4K screen: at 2560 the menus' words overwhelmed the page): the menus and rails stop growing
// at their 1920-wide size, k = 1920 / 1366 = 1.406 at every wider window; the page keeps its own rule (store/pageScale.ts). scripts/harness/menu-cap-126.mjs.
// MACHINA'S CHROME IS ONE SIZE (Nick, Dec 4 12:46 am, "we still haven't fixed the enormous fonts/icons in Machina"; Fable, 12:47 am, RULED: k = 1 at
// every window width; the page keeps its own rule). The cap stands at the base width, so k is 1 everywhere, 'on' is never published and the rules and
// measures above that wait for it stay idle. #126's line as it stood: export const CHROME_CAP_W = 1920;  scripts/harness/machina-one-size-dec4.mjs.
export const CHROME_CAP_W = CHROME_BASE_W;

/** The chrome scale for a window this wide: 1 at every width while the cap stands at the base width (it grew to 1.406 at 1920 until Dec 4). */
export const chromeScaleFor = (w: number): number => (Number.isFinite(w) && w > CHROME_BASE_W ? Math.round((Math.min(w, CHROME_CAP_W) / CHROME_BASE_W) * 1000) / 1000 : 1);

/** The scale in force now: 1 unless the chrome scale is on (read from <html>, so a caller outside React needs no hook). */
export function chromeK(): number {
  if (typeof document === 'undefined') return 1;
  const r = document.documentElement;
  if (!r.hasAttribute(ATTR)) return 1;
  const k = parseFloat(r.style.getPropertyValue(VAR));
  return Number.isFinite(k) && k >= 1 ? k : 1;
}

// B4 (switching Sections is one document): the page view is rebuilt for each Section, so one rail leaves as the next arrives. The scale and the room it measured are taken away only when no rail
// takes over, or the window's chrome would drop for a frame and come back (at 1920 the layout jumped by a scrollbar).
let mounted = 0;
let kept = { scale: '', extra: 0 };

/** Mounted by the reorg's rail: publishes k while Machina is the theme, takes it away on leaving (another theme, or no rail). */
export function useChromeScale(): void {
  const theme = useTheme();
  useEffect(() => {
    if (!reorgFor(theme) || theme !== 'machina') return;
    const r = document.documentElement;
    let last = '';
    let lastFront = '';
    let lastDesk = '';
    let extra = 0;
    let settleUntil = 0;
    let quiet = 0;
    const cap = (): number => {
      const bar = [...document.querySelectorAll<HTMLElement>('.chrome-top.sprint-nav')].find((b) => b.getBoundingClientRect().height > 0);
      if (!bar) return 0;
      let c = 0;
      for (const ch of Array.from(bar.children)) c = Math.max(c, ch.getBoundingClientRect().height);
      return Math.ceil(barGrowth(c, chromeScaleFor(window.innerWidth)) + 2);
    };
    const fit = () => {
      if (r.getAttribute(ATTR) !== 'on' || performance.now() > settleUntil) return;
      const se = document.scrollingElement;
      if (!se) return;
      const over = Math.ceil(se.scrollHeight - window.innerHeight);
      if (over <= 0) {
        // the layout fits: two quiet reads in a row with the fonts loaded, and the measuring is over until the next resize
        quiet = document.fonts && document.fonts.status !== 'loaded' ? 0 : quiet + 1;
        if (quiet >= 2) settleUntil = 0;
        return;
      }
      quiet = 0;
      const next = Math.min(extra + over, cap());
      if (next === extra) return;
      extra = next;
      r.style.setProperty(EXTRA_VAR, `${extra}px`);
    };
    const front = () => {
      const page = liveQuery<HTMLElement>('.mode-page');
      const strip = liveQuery<HTMLElement>('.desk-frame-strip');
      const desk = page && strip ? Math.max(0, Math.floor(page.getBoundingClientRect().left - strip.getBoundingClientRect().right - FRAME_GAP)) : NaN;
      const d = Number.isFinite(desk) ? `${desk}px` : '';
      if (d !== lastDesk) { lastDesk = d; if (d) r.style.setProperty(DESK_VAR, d); else r.style.removeProperty(DESK_VAR); }
      const a = document.querySelector<HTMLElement>('.desk-frame-sliver-anchor');
      // #133: where the drawer lies over the page's margin its panel is wider than the anchor (desk-frame §24): the contents scale by what is drawn, tab included
      const panel = a?.querySelector<HTMLElement>('.wz-sliver-panel');
      const fk = String(frontScaleFor(chromeScaleFor(window.innerWidth), a ? Math.max(a.getBoundingClientRect().width, (panel?.offsetWidth ?? 0) + 16) : NaN));
      if (fk === lastFront) return;
      lastFront = fk;
      r.style.setProperty(FRONT_VAR, fk);
    };
    mounted += 1;
    // between two Sections, the rail before this one left the scale standing: carry on from what it had measured, and measure again from there
    if (betweenSections() && r.hasAttribute(ATTR) && r.style.getPropertyValue(VAR) === kept.scale) { last = kept.scale; extra = kept.extra; settleUntil = performance.now() + SETTLE_MS; }
    const set = () => {
      const k = chromeScaleFor(window.innerWidth);
      const s = String(k);
      if (s !== last) {
        last = s;
        extra = 0;
        settleUntil = performance.now() + SETTLE_MS;
        quiet = 0;
        r.style.removeProperty(EXTRA_VAR);
        r.style.setProperty(VAR, s);
        r.setAttribute(ATTR, k > 1 ? 'on' : 'base');
        window.dispatchEvent(new Event('wz-chrome-scale'));
      }
      front();
      requestAnimationFrame(fit);
    };
    set();
    window.addEventListener('resize', set);
    // the drawer's track also follows the page (another page, the zoom): re-read twice a second, writing only on a change (never on a keystroke)
    const tick = window.setInterval(() => { front(); fit(); }, 500);
    return () => {
      window.removeEventListener('resize', set);
      window.clearInterval(tick);
      mounted -= 1;
      kept = { scale: last, extra };
      queueMicrotask(() => {
        if (mounted > 0) return;
        r.style.removeProperty(VAR);
        r.style.removeProperty(FRONT_VAR);
        r.style.removeProperty(DESK_VAR);
        r.style.removeProperty(EXTRA_VAR);
        r.removeAttribute(ATTR);
        window.dispatchEvent(new Event('wz-chrome-scale'));
      });
    };
  }, [theme]);
}
