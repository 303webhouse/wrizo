import { openDrawerNow } from '../store/menusDrawers';
import { searchIsOpen, subscribeSearch } from '../reorg/search/searchStore';
import { menusAway } from '../store/pageEdge';
import { paperOf, paperSeen, wordsOf } from './paper';
import { foldAll } from './folds';

// THE WAYS IN BESIDE THE DOORS (Nomad sky spec §2; Fable's build brief S2): Ctrl+[ opens the Front menu and Ctrl+] the Back menu (Cmd on a Mac); a right-click on the bare ground opens the
// Front menu from the left of the page and the Back menu from the right (Nick, Oct 22). The Front and Back menus are the app's own drawers (components/Sliver.tsx, Tutor.tsx), opened through the
// openers they register (store/menusDrawers.ts); where they open and how they are drawn beside a door is S2b. Esc closing them, and focus returning, is the drawers' own.
// Esc folds away "Here" and the modes (S2b); it counts as used only when something was open, so the drawers' own Esc is untouched.
// THE TYPING PATH: this is the ONE key listener in src/nomad, and its first statement returns unless the key is Escape or Ctrl or Cmd is held (nomad-s2.mjs K3): every key she writes with pays one test.
export type Side = 'left' | 'right';

interface KeyLike { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean }
/** The side a key asks for: Ctrl or Cmd with [ or ] and nothing else held; null for every other key. */
export function menuForKey(e: KeyLike): Side | null {
  if (!e.ctrlKey && !e.metaKey) return null;
  if (e.altKey || e.shiftKey) return null;
  return e.key === '[' ? 'left' : e.key === ']' ? 'right' : null;
}

// N2 (round 2, Nick's B; pictures 04a, 04b): THE MENU FLOATS FROM ITS POINT. The point she pressed (a door, the ground she right-clicked, or for Ctrl+[ / ] that side's highest door) is kept on <html>
// for its side: data-nomad-front-at / data-nomad-back-at say 'high' or 'low', and four numbers say the box (styles/nomad-v1.css places the menu by them). Below a high point, above a low one; inside the
// side's own margin (between the rail and her words, or between her words and the window's edge), never over her words, and within the page's band (its top and bottom: clear of the top bar and the corner signs);
// taller than its room, it scrolls inside itself (Nick's ruling 4 on 1366).
// A margin narrower than FLOAT_MIN keeps the drawer as it was (no attribute). Nothing here runs while she types: it runs on a press.
// PARKED, NOT DELETED (N2 mend, Fable, Dec 21, 7:32 am, item 1: the margin ran to her WORDS, so at 2560 the menu lay 63 to 119 px over the sheet; and at 1366 no margin reached 300, so the Front menu
//   never floated there): const FLOAT_W = 441, FLOAT_MIN = 300, FLOAT_GAP = 22, FLOAT_EDGE = 12, FLOAT_LOW = 160;
// The margin runs to the page's SHEET (the Wrizors' choice 3: inside its own margin). Where the sheet's margin is narrower than FLOAT_MIN (1366), the menu floats in the margin to her words instead,
// as narrow as that is down to FLOAT_MIN (Nick's ruling 4: it scrolls inside itself), never over her words; narrower than that, the drawer stays as it was.
// PARKED, NOT DELETED (N2 mend B: the size table's Nomad column gives the menu 380 at 2560 and 286 at 1366): const FLOAT_W = 441, FLOAT_MIN = 240, FLOAT_GAP = 22, FLOAT_EDGE = 12, FLOAT_LOW = 160;
// PARKED, NOT DELETED (mend H, Fable 11:46 am, item 4: 'The point and the menu touch'): const FLOAT_MIN = 240, FLOAT_GAP = 22, FLOAT_EDGE = 12, FLOAT_LOW = 160;
// The menu's edge stands at the point's ring: a door's or a handle's ring is measured (Point.r); a click on bare ground has none, and the menu stands FLOAT_BARE from it.
const FLOAT_MIN = 240, FLOAT_BARE = 10, FLOAT_EDGE = 12, FLOAT_LOW = 160;
export interface Point { x: number; y: number; r?: number }
/** A ring's radius: the box's half height less its ::after inset (nomad-v1.css draws a door's ring as ::after; a handle's glyph is its ::before, 20 across). */
export function ringOf(e: Element, b: DOMRect): number { const a = getComputedStyle(e, '::after'); const inset = parseFloat(a.top); return Math.max(0, Math.round(Number.isFinite(inset) && a.content !== 'none' ? b.height / 2 - inset : Math.min(10, b.height / 2))); }
/** The menu's width from the size table's Nomad column: 286 at 1366 wide or narrower, 380 at 2560 or wider, in a straight line between. */
function floatW(): number { const t = Math.max(0, Math.min(1, (window.innerWidth - 1366) / (2560 - 1366))); return Math.round(286 + (380 - 286) * t); }
const FLOAT_ATTR: Record<Side, string> = { left: 'data-nomad-front-at', right: 'data-nomad-back-at' };
const FLOAT_VAR: Record<Side, string> = { left: '--nomad-front', right: '--nomad-back' };
export interface FloatBox { left: number; top: number; width: number; maxHeight: number; low: boolean }
/** The floating menu's box from her point and its side's margin [from, to]; null where the margin is too narrow for it. */
export function floatBox(at: Point, margin: [number, number], band: [number, number], mid: number = (band[0] + band[1]) / 2): FloatBox | null {
  const room = margin[1] - margin[0];
  if (room < FLOAT_MIN) return null;
  // PARKED, NOT DELETED (mend B): const width = Math.min(FLOAT_W, room);
  const width = Math.min(floatW(), room);
  const left = Math.round(Math.max(margin[0], Math.min(margin[1] - width, at.x - width / 2)));
  // PARKED, NOT DELETED (mend H, item 4: the rule is the window's middle, and the menu touches the point's ring):
  //> const low = at.y > (band[0] + band[1]) / 2;
  //> const maxHeight = Math.round(Math.max(FLOAT_LOW, low ? at.y - FLOAT_GAP - band[0] : band[1] - at.y - FLOAT_GAP));
  //> const top = Math.round(low ? at.y - FLOAT_GAP : at.y + FLOAT_GAP);
  const gap = at.r ?? FLOAT_BARE;
  const low = at.y > mid;   // above the window's middle it opens down, below it up
  const maxHeight = Math.round(Math.max(FLOAT_LOW, low ? at.y - gap - band[0] : band[1] - at.y - gap));
  const top = Math.round(low ? at.y - gap : at.y + gap);   // a low menu's BOTTOM edge (the CSS stands it on this line)
  return { left, top, width, maxHeight, low };
}
/** The page's band: its top and bottom (the window's, less an edge, where there is no page). */
function bandOf(): [number, number] {
  if (rootHas('data-nomad-board')) return standRoom();   // a Board is the window: between the top bar and the corner signs
  const p = paperSeen();
  return p ? [Math.max(0, p.top), Math.min(window.innerHeight, p.bottom)] : [FLOAT_EDGE, window.innerHeight - FLOAT_EDGE];
}
// NOTHING OF THE LAND OVER A MENU (Fable, Dec 21, 7:32 am, N2 item 2: "A menu is always above the land, the paths and the points of light"). The page's stage is a layer of its own, under the
// doors' layer, so the doors' layer has each open floating menu's box cut out of it: --nomad-land-cut, a polygon with a hole for each (nomad-v1.css reads it). Its box is read from the layout (left,
// top, its own width and height), never from the unfurl's scale. Watched, not polled: a menu opening, closing or changing size, and the window's size. nomad-n2-mend M3
function landCut(): void {
  const root = document.documentElement;
  const holes: string[] = [];
  for (const [attr, sel] of [['data-nomad-front-at', '.wz-sliver-panel'], ['data-nomad-back-at', '.wz-tutor-panel']] as const) {
    const at = root.getAttribute(attr);
    const p = at ? document.querySelector<HTMLElement>(sel) : null;
    if (!p || p.getAttribute('data-open') !== 'true') continue;
    const cs = getComputedStyle(p);
    const l = parseFloat(cs.left), w = p.offsetWidth, h = p.offsetHeight, t = parseFloat(cs.top) - (at === 'low' ? h : 0);
    if (!(w > 0 && h > 0) || Number.isNaN(l) || Number.isNaN(t)) continue;
    // each hole goes round and back to the corner, so two holes never make a third shape between them
    holes.push(`${l}px ${t}px, ${l + w}px ${t}px, ${l + w}px ${t + h}px, ${l}px ${t + h}px, ${l}px ${t}px, 0px 0px`);
  }
  if (holes.length === 0) { root.style.removeProperty('--nomad-land-cut'); return; }
  root.style.setProperty('--nomad-land-cut', `polygon(evenodd, 0px 0px, 100% 0px, 100% 100%, 0px 100%, 0px 0px, ${holes.join(', ')})`);
}
// A CUT MENU SAYS SO (Fable, Dec 21, 3:48 pm, mend I item 1): every scroller inside an open menu that holds more than it shows wears data-nomad-cut ('more' while there is more below it,
// 'end' at its foot); nomad-v1.css draws the thin scrollbar on a cut one and fades its last 24 px while there is more. One that fits wears nothing. Watched, not polled. nomad-n2-cut I1, I2
function markCut(): void {
  for (const s of ['.wz-sliver-panel', '.wz-tutor-panel']) {
    const p = document.querySelector<HTMLElement>(s);
    if (!p) continue;
    const open = p.getAttribute('data-open') === 'true';
    for (const e of [p, ...p.querySelectorAll<HTMLElement>('*')]) {
      const was = e.getAttribute('data-nomad-cut');
      const oy = open ? getComputedStyle(e).overflowY : '';
      const cut = open && (oy === 'auto' || oy === 'scroll') && e.clientHeight > 40 && e.scrollHeight > e.clientHeight + 1;
      const now = cut ? (e.scrollTop + e.clientHeight < e.scrollHeight - 1 ? 'more' : 'end') : null;
      if (now !== was) { if (now) e.setAttribute('data-nomad-cut', now); else e.removeAttribute('data-nomad-cut'); }
    }
  }
}
let cutQueued = false;
// PARKED, NOT DELETED (mend J: a menu opened beside its point is refitted before its cut is marked): function cutSoon(): void { if (cutQueued) return; cutQueued = true; requestAnimationFrame(() => { cutQueued = false; markCut(); }); }
function cutSoon(): void { if (cutQueued) return; cutQueued = true; requestAnimationFrame(() => { cutQueued = false; refit('left'); refit('right'); markCut(); }); }
let landWatched = false;
// the watcher of the menus' insides: on the body (a menu's rows are React's), so it is connected only while a menu is open, and gone when both are shut (N2 last list, Fable, Dec 22, 7:05 am)
let inner: MutationObserver | null = null, innerOn = false;
function innerFit(): void {
  if (!inner) return;
  const open = ['.wz-sliver-panel', '.wz-tutor-panel'].some((s) => document.querySelector(s)?.getAttribute('data-open') === 'true');
  if (open && !innerOn) { inner.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'aria-expanded', 'data-nomad-part', 'data-open'] }); innerOn = true; }
  else if (!open && innerOn) { inner.disconnect(); innerOn = false; }
}
function watchLand(): void {
  if (landWatched || typeof MutationObserver === 'undefined') return;
  landWatched = true;
  const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => landCut());
  const seen = new WeakSet<Element>();
  const look = () => {
    floatUnasked();
    innerFit();
    for (const s of ['.wz-sliver-panel', '.wz-tutor-panel']) { const p = document.querySelector(s); if (p && sized && !seen.has(p)) { seen.add(p); sized.observe(p); } }
    landCut();
    cutSoon();
  };
  new MutationObserver(look).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-open'] });
  new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ['data-nomad-front-at', 'data-nomad-back-at'] });
  window.addEventListener('resize', landCut);
  window.addEventListener('resize', cutSoon);
  // a fold opened or shut, a part pressed, a list shown: only changes inside a menu are looked at; and a scroll inside one moves its fade
  // PARKED, NOT DELETED (N2 last list, Fable, Dec 22, 7:05 am: "A watcher runs while she types ... Connect it while a menu is open; disconnect when both are shut"), verbatim:
  //> new MutationObserver((ms) => { if (ms.some((m) => m.target instanceof Element && !!m.target.closest('.wz-sliver-panel, .wz-tutor-panel'))) cutSoon(); })
  //>   .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'aria-expanded', 'data-nomad-part', 'data-open'] });
  inner = new MutationObserver((ms) => { if (ms.some((m) => m.target instanceof Element && !!m.target.closest('.wz-sliver-panel, .wz-tutor-panel'))) cutSoon(); });
  document.addEventListener('scroll', (e) => { if (e.target instanceof Element && e.target.closest('.wz-sliver-panel, .wz-tutor-panel')) cutSoon(); }, true);
  look();
}
function marginOf(side: Side, to: 'sheet' | 'words' = 'sheet'): [number, number] | null {
  // ON A BOARD THERE IS NO PAGE TO KEEP CLEAR OF (Fable, Dec 22, 3:56 pm: the Board is the window): a menu lies over it, as in the other themes, anywhere between the rail and the window's edge
  if (rootHas('data-nomad-board')) {
    const r = document.querySelector('.wz-reorg-rail'), strip = r && getComputedStyle(r).visibility !== 'hidden' ? document.querySelector('.desk-frame-strip')?.getBoundingClientRect() : undefined;
    return [(strip && strip.width > 0 ? strip.right : 0) + FLOAT_EDGE, window.innerWidth - FLOAT_EDGE];
  }
  // PARKED, NOT DELETED (item 1): const words = document.querySelector('.forward-only-editor') ?? document.querySelector('.mode-page');
  const words = to === 'sheet' ? paperOf() : wordsOf();
  if (!words) return null;
  const r = words.getBoundingClientRect();
  if (!(r.width > 0)) return null;
  // PARKED, NOT DELETED (N2 mend D: a rail folded into "Here" is not there, so it is not the margin's edge): const rail = document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
  const railEl = document.querySelector('.wz-reorg-rail');
  const folded = !!railEl && getComputedStyle(railEl).visibility === 'hidden';
  const rail = folded ? undefined : document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
  return side === 'left' ? [(rail ? rail.right : 0) + FLOAT_EDGE, r.left - FLOAT_EDGE] : [r.right + FLOAT_EDGE, window.innerWidth - FLOAT_EDGE];
}
/** The side's highest door, for a menu asked by key: its centre, or null where the side has none. */
function highestDoor(side: Side): Point | null {
  let best: DOMRect | null = null, el: Element | null = null;
  for (const d of document.querySelectorAll(`.nomad-door[data-side='${side}']`)) { const b = d.getBoundingClientRect(); if (b.width && (!best || b.top < best.top)) { best = b; el = d; } }
  return best && el ? { x: best.left + best.width / 2, y: best.top + best.height / 2, r: ringOf(el, best) } : null;
}
function setFloat(side: Side, at: Point | null): void {
  const root = document.documentElement;
  // PARKED, NOT DELETED (item 1): const margin = at ? marginOf(side) : null;
  // PARKED, NOT DELETED (item 1): const box = at && margin ? floatBox(at, margin, bandOf()) : null;
  const sheet = at ? marginOf(side, 'sheet') : null;
  const words = at ? marginOf(side, 'words') : null;
  // PARKED, NOT DELETED (mend H, item 4: up or down by the WINDOW's middle): const box = !at ? null : (sheet && floatBox(at, sheet, bandOf())) || (words && floatBox(at, words, bandOf())) || null;
  const mid = window.innerHeight / 2;
  const box = !at ? null : (sheet && floatBox(at, sheet, bandOf(), mid)) || (words && floatBox(at, words, bandOf(), mid)) || null;
  if (!box) { root.removeAttribute(FLOAT_ATTR[side]); delete lastAt[side]; return; }
  watchLand();
  // PARKED, NOT DELETED (mend J: the same lines, now place(), so a refit sets the box the same way):
  //> const v = FLOAT_VAR[side];
  //> root.style.setProperty(`${v}-ox`, `${Math.round(Math.max(0, Math.min(box.width, (at as { x: number }).x - box.left)))}px`);
  //> root.style.setProperty(`${v}-left`, `${box.left}px`);
  //> root.style.setProperty(`${v}-top`, `${box.top}px`);
  //> root.style.setProperty(`${v}-width`, `${box.width}px`);
  //> root.style.setProperty(`${v}-max`, `${box.maxHeight}px`);
  //> root.setAttribute(FLOAT_ATTR[side], box.low ? 'low' : 'high');
  lastAt[side] = at as Point;
  place(side, at as Point, box, box.low ? 'low' : 'high');
  cutSoon();
}
/** Set the floating box on <html>: its four numbers, where the point stands across it and down it (the unfurl's origin), and which way it opened. */
function place(side: Side, at: Point, box: FloatBox, way: 'low' | 'high' | 'beside' | 'over'): void {
  const root = document.documentElement, v = FLOAT_VAR[side];
  // the menu unfurls from her point (item 4; nomad-v1.css: transform-origin): how far across the menu the point stands, and (beside it) how far down
  root.style.setProperty(`${v}-ox`, `${Math.round(Math.max(0, Math.min(box.width, at.x - box.left)))}px`);
  root.style.setProperty(`${v}-oy`, `${Math.round(Math.max(0, at.y - box.top))}px`);
  root.style.setProperty(`${v}-left`, `${box.left}px`);
  root.style.setProperty(`${v}-top`, `${box.top}px`);
  root.style.setProperty(`${v}-width`, `${box.width}px`);
  root.style.setProperty(`${v}-max`, `${box.maxHeight}px`);
  if (root.getAttribute(FLOAT_ATTR[side]) !== way) root.setAttribute(FLOAT_ATTR[side], way);
}
// A DOOR AT MID HEIGHT OPENS BESIDE IT (Fable, Dec 21, 9:23 pm, mend J item 3). When what the open menu holds fits the way the rule opens it (below the window's middle up, above it down), the rule
// stands; when it fits only the other way, it opens that way; when it fits neither, it opens BESIDE the point: its near side edge at the ring, toward the side with more room in its margin (never over
// her words), standing wherever it fits between the top bar and the foot, BESIDE_CLEAR from each. Only where the window cannot hold it is it cut (mend I's fade and bar). Measured once the menu is open
// (what it holds: its height as drawn plus what its scroller hides); once beside, it stays there until her next press. A margin narrower than BESIDE_MIN beside the point keeps the rule. nomad-n2-beside J4-J6
// PARKED, NOT DELETED (Dec 23): const BESIDE_CLEAR = 16, BESIDE_MIN = 200;   (Nick's Decision 4: under 200 px beside the point it opens the roomier way)
// AS WIDE AS A MENU MAY BE AT LEAST (Fable, Dec 23, 10:04 am: the menu that "now and then comes up 151 wide at 1366"). With 200 to 239 beside its point it stood there, squeezed, and whether it had them turned on whether the rail had folded away
// when it was measured. Since a long tab takes the column over its point (overBox), there is a better place for it. nomad-menu-width-dec23.mjs
const BESIDE_CLEAR = 16, BESIDE_MIN = FLOAT_MIN;
const PANEL_OF: Record<Side, string> = { left: '.wz-sliver-panel', right: '.wz-tutor-panel' };
const lastAt: Partial<Record<Side, Point>> = {};
/** Between the top bar's foot and the corner signs' top, BESIDE_CLEAR from each. */
function standRoom(): [number, number] {
  const h = window.innerHeight;
  const bar = [...document.querySelectorAll('.chrome-top')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top < h / 2).reduce((a, r) => Math.max(a, r.bottom), 0);
  const foot = [...document.querySelectorAll('.nomad-here')].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top > h / 2).reduce((a, r) => Math.min(a, r.top), h);
  return [bar + BESIDE_CLEAR, foot - BESIDE_CLEAR];
}
// PARKED, NOT DELETED (mend J second pass: the margin to her words only, and the wider side; at 2560 it stood 12 px over the sheet):
//> function besideBox(side: Side, at: Point, want: number): FloatBox | null {
//>   const words = marginOf(side, 'words');
//>   if (!words) return null;
//>   const gap = at.r ?? FLOAT_BARE;
//>   const after = words[1] - (at.x + gap), before = (at.x - gap) - words[0];
//>   const room = Math.floor(Math.max(after, before));
//>   if (room < BESIDE_MIN) return null;
//>   const [lo, hi] = standRoom();
//>   if (hi - lo < FLOAT_LOW) return null;
//>   const width = Math.min(floatW(), room);
//>   const height = Math.min(want, hi - lo);
//>   const top = Math.round(Math.max(lo, Math.min(hi - height, at.y - height / 2)));
//>   return { left: Math.round(after >= before ? at.x + gap : at.x - gap - width), top, width, maxHeight: Math.floor(hi - top), low: false };
//> }
function besideBox(side: Side, at: Point, want: number): FloatBox | null {
  const [lo, hi] = standRoom();
  if (hi - lo < FLOAT_LOW) return null;
  const gap = at.r ?? FLOAT_BARE;
  for (const m of [marginOf(side, 'sheet'), marginOf(side, 'words')]) {
    if (!m) continue;
    const after = Math.floor(m[1] - (at.x + gap)), before = Math.floor((at.x - gap) - m[0]);
    const pageSide = side === 'left' ? after : before, farSide = side === 'left' ? before : after;
    const toPage = pageSide >= BESIDE_MIN && (pageSide >= floatW() || pageSide >= farSide);
    const room = toPage ? pageSide : farSide;
    if (room < BESIDE_MIN) continue;
    const width = Math.min(floatW(), room);
    const right = (side === 'left') === toPage;   // the menu stands to the point's right
    const height = Math.min(want, hi - lo);
    const top = Math.round(Math.max(lo, Math.min(hi - height, at.y - height / 2)));
    return { left: Math.round(right ? at.x + gap : at.x - gap - width), top, width, maxHeight: Math.floor(hi - top), low: false };
  }
  return null;
}
// A LONG TAB ON A LAPTOP (Fable, Dec 23, 12:39 am, 2: "When what it holds needs more, let it take the column down to the glyphs' row, over its own point (its × closes it, and the land is cut away under a menu already). Short tabs stay
// as they are."). At 1366 no margin has room beside the point, so a menu that fits neither way stood at a third of a Paper's tab. It takes the column between the top bar and the corner signs, as much of it as it needs, over the point.
// A shorter tab gives it back: 'over' is read again each time, as 'low' and 'high' are. `now`: its height by the rule's way; it only ever grows. nomad-walk.mjs L1-L3
function overBox(side: Side, at: Point, want: number, now: number | null): FloatBox | null {
  const [lo, hi] = standRoom(), sheet = marginOf(side, 'sheet'), words = marginOf(side, 'words');
  const by = (sheet && floatBox(at, sheet, [lo, hi], Infinity)) || (words && floatBox(at, words, [lo, hi], Infinity)) || null;
  if (!by || hi - lo < FLOAT_LOW || (now !== null && Math.min(want, hi - lo) <= now + 1)) return null;
  // once it stands over its point its head stays where it is (her tabs are in it): a taller tab only lifts it as far as it must
  const height = Math.min(want, hi - lo), was = now === null ? parseFloat(document.documentElement.style.getPropertyValue(`${FLOAT_VAR[side]}-top`)) : NaN;
  const top = Math.round(Math.max(lo, Math.min(hi - height, Number.isFinite(was) ? was : at.y - height / 2)));
  return { left: by.left, top, width: by.width, maxHeight: Math.floor(hi - top), low: false };
}
function refit(side: Side): void {
  const root = document.documentElement, at = lastAt[side], way = root.getAttribute(FLOAT_ATTR[side]);
  if (!at || !way) return;
  const panel = document.querySelector<HTMLElement>(PANEL_OF[side]);
  if (!panel || panel.getAttribute('data-open') !== 'true' || !(panel.offsetHeight > 0)) return;
  const body = panel.querySelector<HTMLElement>('.wz-drawer-body');
  // the Back menu scrolls by itself, where the Front menu's body does: what either hides is counted (the walk at 1366, Dec 23: the Consultant's 674 stood in 399). nomad-laptop-dec23 B1
  const want = panel.offsetHeight + Math.max(0, panel.scrollHeight - panel.clientHeight, body ? body.scrollHeight - body.clientHeight : 0);
  // beside its point it stays (mend J), but for a taller tab it grows: it kept the height of the tab it was opened on, 460 of the Consultant's 660 (Dec 23, nomad-laptop-dec23 B1)
  if (way === 'beside') { if (want <= panel.offsetHeight + 1) return; const grown = besideBox(side, at, want); if (grown && grown.maxHeight > panel.offsetHeight + 1) place(side, at, grown, 'beside'); return; }
  const sheet = marginOf(side, 'sheet'), words = marginOf(side, 'words'), band = bandOf();
  const opened = (mid: number): FloatBox | null => (sheet && floatBox(at, sheet, band, mid)) || (words && floatBox(at, words, band, mid)) || null;
  const fits = (b: FloatBox | null): b is FloatBox => !!b && want <= b.maxHeight + 1;
  // PARKED, NOT DELETED (a menu that stood over its point goes back when its tab is short): if (fits(opened(window.innerHeight / 2))) return;   // the rule's way holds it
  const rule = opened(window.innerHeight / 2);
  if (fits(rule)) { if (way === 'over') place(side, at, rule, rule.low ? 'low' : 'high'); return; }   // the rule's way holds it
  const other = opened(way === 'low' ? Infinity : -Infinity);
  if (fits(other)) { place(side, at, other, other.low ? 'low' : 'high'); return; }
  const by = way === 'over' ? null : besideBox(side, at, want);   // over its point it stays: a rail that folds away must not make it jump
  if (by) { place(side, at, by, 'beside'); return; }
  const down = overBox(side, at, want, way === 'over' ? null : panel.offsetHeight);
  if (down) place(side, at, down, 'over');
}

// ROUND 2, D (Customize Nomad; pictures 05a, 05b): "Menus Laid Out as in Arbor and Machina" stands every menu beside the page at its margin's full height (no float: DeskFrame lets the page yield, as in
// Machina); "Menus on the Page" alone makes the page's two handles the doors, so a menu asked by key, or by a press on its handle, unfurls from that handle.
const GRIP_OF: Record<Side, string> = { left: '.wz-sliver-grip', right: '.wz-tutor-grip' };
const rootHas = (a: string): boolean => document.documentElement.hasAttribute(a);
function gripAt(side: Side): Point | null {
  for (const g of document.querySelectorAll(GRIP_OF[side])) { const b = g.getBoundingClientRect(); if (b.width) return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(10, Math.round(b.height / 2)) }; }
  return null;
}
/** THE WINDOW'S SIDE (Fable, Dec 23, 2:40 pm: "By key, at the window's side ... Search floats"): the outer top corner of this side's room, for a menu nobody asked from a point. On a Board the highest point of light stood in the middle of her Cards. */
function sideAt(side: Side): Point | null {
  const sheet = marginOf(side, 'sheet'), m = sheet && sheet[1] - sheet[0] >= FLOAT_MIN ? sheet : marginOf(side, 'words');
  return m && m[1] - m[0] >= FLOAT_MIN ? { x: side === 'left' ? m[0] : m[1], y: Math.max(standRoom()[0], ...[...document.querySelectorAll('[data-board-window] [data-filter-funnel]')].map((e) => Math.round(e.getBoundingClientRect().bottom) + 2)), r: 0 } : null;   // under a Board's filter sign, which it half hid
}
/** Search opens the Back menu by itself (the top row's sign, Ctrl+F, the menus' own field): it narrowed her Page, where every other menu here floats beside it. */
function floatSearch(): void {
  const root = document.documentElement;
  if (!searchIsOpen() || root.getAttribute('data-theme') !== 'nomad' || rootHas('data-nomad-laid-out')) return;
  // a menu that floats already stays where it is; one that was shut opens at the side, not where a point last left it
  if (rootHas(FLOAT_ATTR.right) && document.querySelector(PANEL_OF.right)?.getAttribute('data-open') === 'true') return;
  setFloat('right', rootHas('data-nomad-on-page') ? gripAt('right') : sideAt('right'));
}
/** A menu that opened by itself on a Board (a Map opens its Ink tab) stands at the side as one asked by key does: with no point to stand from it was laid against the window's edge, in the other themes' square boxes. */
export function floatUnasked(): void {
  if (!rootHas('data-nomad-board') || rootHas('data-nomad-laid-out') || rootHas('data-nomad-on-page') || document.documentElement.getAttribute('data-theme') !== 'nomad') return;
  for (const side of ['left', 'right'] as const) if (!rootHas(FLOAT_ATTR[side]) && document.querySelector(PANEL_OF[side])?.getAttribute('data-open') === 'true') setFloat(side, sideAt(side));
}
function startAt(side: Side, at?: Point): Point | null {
  if (rootHas('data-nomad-laid-out')) return null;
  // a Board so full that a side has no point clear of its Cards keeps that side's handle, and the menu opens from it
  // PARKED, NOT DELETED (Dec 23): return at ?? (rootHas('data-nomad-on-page') ? gripAt(side) : highestDoor(side) ?? (rootHas('data-nomad-board') ? gripAt(side) : null));
  return at ?? (rootHas('data-nomad-on-page') ? gripAt(side) : rootHas('data-nomad-board') ? sideAt(side) : highestDoor(side));
}
/** A press on a handle opens the app's own drawer by itself: in Nomad, say first where it opens (from the handle under "Menus on the Page" alone; beside the page otherwise, never where a door last left it). */
function onGrip(e: MouseEvent): void {
  if (document.documentElement.getAttribute('data-theme') !== 'nomad') return;
  const g = (e.target as Element | null)?.closest?.('.wz-sliver-grip, .wz-tutor-grip');
  if (!g || g.getAttribute('aria-expanded') === 'true') return;
  const side: Side = g.classList.contains('wz-sliver-grip') ? 'left' : 'right';
  setFloat(side, (rootHas('data-nomad-on-page') || rootHas('data-nomad-board')) && !rootHas('data-nomad-laid-out') ? gripAt(side) : null);
}

/** Open the Front (left) or the Back (right) menu, floating from `at` (her point; a key's is the side's highest door). False when this surface has no such menu. */
export function openMenu(side: Side, at?: Point): boolean {
  if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'nomad') setFloat(side, startAt(side, at));
  return openDrawerNow(side === 'left' ? 'tools' : 'tutor');
}

/** Which menu a right-click at this x asks for, given the page's left and right edges: left of it the Front menu, right of it the Back menu, on the page nothing. */
export function sideOfClick(x: number, pageLeft: number, pageRight: number): Side | null {
  if (x < pageLeft) return 'left';
  if (x > pageRight) return 'right';
  return null;
}

// what is NOT ground: the page, the rails and menus, a row or card (POLISH's app-wide right-click menu is theirs), a field, a button, a link. A kept star (S4d) is part of the sky, so it is ground.
const NOT_GROUND = '.mode-page, .script-sheet, .desk-frame-strip, .wz-sliver, .wz-tutor-panel, .wz-cascade-panel, .wz-reorg-rail, .nomad-door, input, textarea, select, button:not(.nomad-kept-star), a, [contenteditable], [role=menu], [role=dialog], [role=row], .wz-row, .board-card, .board-canvas-wrap';
/** The click landed on bare ground: nothing the app already answers a right-click on is under it. */
export function isGround(target: { closest: (sel: string) => unknown } | null): boolean {
  return !!target && typeof target.closest === 'function' && !target.closest(NOT_GROUND);
}

function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape' && !(e.ctrlKey || e.metaKey)) return;
  if (e.key === 'Escape') {
    if (foldAll(true)) e.preventDefault();
    return;
  }
  const side = menuForKey(e);
  if (!side) return;
  if (document.documentElement.getAttribute('data-theme') !== 'nomad') return;
  if (menusAway() || openMenu(side)) e.preventDefault();
}

function onContext(e: MouseEvent): void {
  if (document.documentElement.getAttribute('data-theme') !== 'nomad') return;
  const t = e.target as Element | null;
  if (!isGround(t)) return;
  const page = paperOf();
  if (!page) return;
  const r = page.getBoundingClientRect();
  const side = sideOfClick(e.clientX, r.left, r.right);
  if (side && openMenu(side, { x: e.clientX, y: e.clientY })) e.preventDefault();   // nothing opened (no such menu here): the browser's own menu stays
}

let started = false;
/** Called once by mount.tsx. */
export function initKeys(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener('keydown', onKey);
  subscribeSearch(floatSearch);
  document.addEventListener('contextmenu', onContext);
  document.addEventListener('click', onGrip, true);   // capturing: before the drawer's own press
}
