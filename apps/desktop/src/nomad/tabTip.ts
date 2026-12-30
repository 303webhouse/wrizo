import { isNomad } from './flag';
import { NEW_LAND } from './newLand';

// THE POP-UP THAT NAMES A GLYPH (Fable, Dec 4: "Nomad's mode and menu tabs growing a word on hover: yes, the rail's pop-up instead"). Nomad draws the mode tabs, the Boards switch and the menu tabs
// as glyphs alone, their words shrunk to nothing (styles/nomad-glyphs.css). A pointer or the keyboard's focus resting on one brings its name out beside it, in the rail's own pop-up (reorg/RailTip.tsx's
// class), and the tab neither moves nor grows. A drawing only: the button already carries its name for a screen reader, the pop-up takes no press, and a finger brings none (as on the rail).
// It goes when the pointer or the focus leaves, on a press, on a change of page, and on Esc (nomad/folds.ts takes it with the folds). No key listener and nothing on the typing path.
const TIP_NAMED = '.desk-mode-tab[data-mode-key], .page-plan-door[data-page-plan-door], .wz-drawer-tab, .wz-world-pages';
const GAP = 6, EDGE = 8;

let tip: HTMLElement | null = null;
const hide = (): void => { tip?.remove(); tip = null; };
const itemOf = (t: EventTarget | null): HTMLElement | null => (t instanceof Element ? t.closest<HTMLElement>(TIP_NAMED) : null);
// the name the button carries: its text without anything hidden from a screen reader (the Boards switch's arrow)
const wordOf = (el: HTMLElement): string => Array.from(el.childNodes).filter((n) => !(n instanceof Element && n.getAttribute('aria-hidden') === 'true')).map((n) => n.textContent ?? '').join('').trim();

/** Below the tab, or above it when there is no room below (the modes stand at the foot of the window); never past the window's sides. */
function show(item: HTMLElement): void {
  hide();
  // only where the word is really not drawn: a tab that shows its word needs no pop-up
  if (!isNomad() || parseFloat(getComputedStyle(item).fontSize) !== 0) return;
  const under = getComputedStyle(item, '::after').content;   // the mode she is in has its word under its glyph already (styles/nomad-desk.css): said once (Fable, Dec 25)
  const text = wordOf(item);
  if (!text || (under.length > 2 && under !== 'none' && under !== 'normal')) return;
  const el = document.createElement('span');
  el.className = 'wz-rail-tip';
  el.setAttribute('data-nomad-tip', '');
  el.setAttribute('aria-hidden', 'true');
  el.textContent = text;
  document.body.appendChild(el);
  const r = item.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  const below = r.bottom + GAP + h <= window.innerHeight - EDGE;
  el.style.left = `${Math.round(Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, r.left + r.width / 2 - w / 2)))}px`;
  el.style.top = `${Math.round(below ? r.bottom + GAP : r.top - GAP - h)}px`;
  // N1c: the modes stand in a column at the window's right edge (picture 03b): the word goes to the glyph's left, level with it, so it covers no other mode
  const column = item.closest('.desk-mode-strip');
  if (column && getComputedStyle(column).flexDirection === 'column') {
    el.style.left = `${Math.round(Math.max(EDGE, r.left - GAP - w))}px`;
    el.style.top = `${Math.round(Math.max(EDGE, Math.min(window.innerHeight - h - EDGE, r.top + r.height / 2 - h / 2)))}px`;
  }
  tip = el;
}

let started = false;
/** Called once by mount.tsx. */
export function initTabTip(): void {
  if (started || typeof document === 'undefined' || NEW_LAND) return;   // on the land drawn again every mark's word is nomad/markWords.ts's
  started = true;
  document.addEventListener('pointerover', (e) => { const item = e.pointerType === 'touch' ? null : itemOf(e.target); if (item) show(item); else hide(); });
  document.addEventListener('pointerout', (e) => { const from = itemOf(e.target); if (from && itemOf(e.relatedTarget) !== from) hide(); });
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('focusin', (e) => { const item = itemOf(e.target); if (item && item.matches(':focus-visible')) show(item); else hide(); });
  document.addEventListener('focusout', hide);
  window.addEventListener('hashchange', hide);
}
