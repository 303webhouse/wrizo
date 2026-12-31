// NO WORD STANDS BESIDE A MARK (Nick, Dec 30, 6:53 am: "Let's have Nomad default to no floating words next to any of the menu icons anywhere unless the User hovers the mouse there for 2 seconds or more. Also, the text feels sort of
// detached, too far away, for the Rail menu icons. (Users should be able to turn on "Floating Menu Text" in the Nomad settings"; Fable, i to l). The sign's tabs, the rail, the top row, a Board's and a Map's strip: one rule, here.
//   A word comes when the pointer has rested on its mark for a second (it was two; Nick, 10:52 pm: "only last 1 second instead of 2") and goes as it leaves; while one is up the next mark's comes at once. By the keyboard it comes at once: a hand on the keys has no other way to ask.
//   It stands 8 px from the mark itself, not from the button round it, on the side it has: at the rail's right, under the top row, away from the sign.
//   "Floating Menu Text" (Settings, in the place Rail Names has in the other looks; saved with the account, off until she turns it on) draws them all, at the same 8 px (styles/nomad-one-sign.css, <html data-nomad-words>).
// A drawing only: every mark goes on saying its name to a screen reader. The browser's own tip (a title) is put away while the pointer is on a mark, or it would come after half a second. No key listener and nothing on the typing path.
import { subscribePrefs } from '../reorg/prefsSaved';
import { NEW_LAND } from './newLand';
import { ownWords, wordsOn } from './wordsFact';

const REST = 1000, NEXT = 350, GAP = 8, EDGE = 6;
// (a pin says its own title, at once: nomad/PinCircles.tsx)
const RAIL = '.wz-reorg-rail .wz-strip-item', TOP = '.desk-mode-strip > :is(.desk-mode-tab, .page-plan-door), .reorg-top-notes, .reorg-top-search, .wz-world-pages';
const MARKS = `[data-mark-word], ${RAIL}, ${TOP}, .wz-edge-btn, .wz-map-tools > button`;
type Hand = 'left' | 'right' | 'under';
const handOf = (el: HTMLElement): Hand => (el.dataset.markWord as Hand) || (el.matches(TOP) ? 'under' : el.closest('.wz-edge-right') ? 'left' : 'right');
const wordOf = (el: HTMLElement): string => (el.dataset.railWord || el.dataset.markName || Array.from(el.childNodes).filter((n) => !(n instanceof Element && n.getAttribute('aria-hidden') === 'true')).map((n) => n.textContent ?? '').join('').trim() || el.getAttribute('aria-label') || el.title).trim();
/** The mark itself: what is drawn in the button, not the room round it. */
function markBox(el: HTMLElement): { left: number; right: number; top: number; bottom: number } {
  const r = el.getBoundingClientRect(), half = (w: number, h: number) => ({ left: r.left + r.width / 2 - w / 2, right: r.left + r.width / 2 + w / 2, top: r.top + r.height / 2 - h / 2, bottom: r.top + r.height / 2 + h / 2 });
  if (el.matches('.nomad-one-of')) return r;   // a sign's own ring is part of it
  for (const e of [el, ...el.querySelectorAll('.wz-strip-glyph')]) { const b = getComputedStyle(e, '::before'), k = parseFloat(b.scale) || 1, w = parseFloat(b.width) * k, h = parseFloat(b.height) * k; if (b.content !== 'none' && w > 6 && h > 6 && w <= r.width) { if (e === el) return half(w, h); const q = e.getBoundingClientRect(); return { left: q.left + q.width / 2 - w / 2, right: q.left + q.width / 2 + w / 2, top: q.top + q.height / 2 - h / 2, bottom: q.top + q.height / 2 + h / 2 }; } }
  const own = [...el.querySelectorAll('svg, img, .wz-strip-glyph, i')].map((e) => e.getBoundingClientRect()).find((q) => q.width > 4 && q.height > 4);
  return own ?? r;
}

let word: HTMLElement | null = null, of: HTMLElement | null = null, waits = 0, gone = -1e9, titled: [HTMLElement, string] | null = null;
const hide = (): void => { window.clearTimeout(waits); if (word) { word.remove(); word = null; gone = performance.now(); } of = null; };
const giveTitle = (): void => { if (titled) { if (titled[0].isConnected && !titled[0].title) titled[0].title = titled[1]; titled = null; } };
function show(el: HTMLElement): void {
  if (!el.isConnected || document.documentElement.getAttribute('data-wz-writing') === 'true') return;
  const text = wordOf(el); hide(); if (!text) return;
  if (wordsOn()) return;   // drawn already (Floating Menu Text): said once
  const hand = handOf(el), b = markBox(el), s = document.createElement('span');
  s.className = 'nomad-word'; s.setAttribute('data-nomad-tip', ''); s.setAttribute('aria-hidden', 'true'); s.textContent = text; document.body.appendChild(s);
  const w = s.offsetWidth, h = s.offsetHeight, pad = parseFloat(getComputedStyle(s).paddingLeft) || 0;
  // (its ground is a little wider than its letters: the letters stand at 8)
  const left = hand === 'right' ? b.right + GAP - pad : hand === 'left' ? b.left - GAP - w + pad : (b.left + b.right) / 2 - w / 2, top = hand === 'under' ? b.bottom + GAP - 2 : (b.top + b.bottom) / 2 - h / 2;
  s.style.left = `${Math.round(Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, left)))}px`; s.style.top = `${Math.round(Math.max(EDGE, Math.min(window.innerHeight - h - EDGE, top)))}px`;
  word = s; of = el;
}
const markOf = (t: EventTarget | null): HTMLElement | null => (t instanceof Element && ownWords() ? t.closest<HTMLElement>(MARKS) : null);

let started = false;
/** Called once by mount.tsx, on the land drawn again. */
export function initMarkWords(): void {
  if (started || typeof document === 'undefined' || !NEW_LAND) return;
  started = true;
  const tell = (): void => { document.documentElement.toggleAttribute('data-nomad-words', wordsOn()); };
  tell(); subscribePrefs(tell);
  document.addEventListener('wz-rail-popout', () => { document.documentElement.toggleAttribute('data-nomad-rail-out', !!document.querySelector('.wz-cascade-panel:not([data-visible="false"]):not([data-leaving])')); });
  document.addEventListener('pointerover', (e) => {
    const el = e.pointerType === 'touch' ? null : markOf(e.target);
    if (el === of && el) return;
    const near = !!word || performance.now() - gone < NEXT; hide(); if (titled && titled[0] !== el) giveTitle();
    if (!el) return;
    if (el.title) { if (!el.getAttribute('aria-label') && !el.textContent?.trim()) el.setAttribute('aria-label', el.title); titled = [el, el.title]; el.removeAttribute('title'); if (!el.dataset.railWord && !el.getAttribute('aria-label')) el.dataset.markName = titled[1]; }
    of = el;
    if (near) show(el); else waits = window.setTimeout(() => { if (of === el) show(el); }, REST);
  });
  document.addEventListener('pointerout', (e) => { const from = markOf(e.target); if (from && markOf(e.relatedTarget) !== from) { hide(); giveTitle(); } });
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('focusin', (e) => { const el = markOf(e.target); if (el && el.matches(':focus-visible')) show(el); else if (word) hide(); });
  document.addEventListener('focusout', () => { if (word) hide(); });
  window.addEventListener('hashchange', hide);
}
