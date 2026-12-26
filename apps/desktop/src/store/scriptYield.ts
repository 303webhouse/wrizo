// A SCREENPLAY'S PAGE GIVES THE FRONT MENU ITS ROOM (Fable, Dec 4 5:52 am: "so a screenplay behaves as a prose Page does: the page yields from the menu's side
// while the menu is open, right edge, top and line breaks unmoved, back when it closes"). A prose page yields by its painted scale (DeskFrame.tsx); a screenplay
// sheet takes every measure from its column's width (09-board-card.css), so its column narrows from the left and nothing re-wraps. The menu's width is the prose
// law's own: at 1600 and narrower the Back's 320, the page giving what it needs and never under YIELD_FLOOR; wider, the page stays and the menu takes the room.
// Her scroll is held: the line she is on (or the top line in view) keeps its height, and an untouched view comes back exactly when the menu closes.
// THE RIGHT MENU TOO, ON A LAPTOP (Fable, Dec 25, 11:09 am: "as it already gives the left"). At 1600 and narrower, with the right menu open, the column narrows from its RIGHT edge (its left edge,
// top and every line break unmoved) and the menu is 320, or what YIELD_FLOOR leaves; wider, nothing changes. One menu stands at a time there (store/menusDrawers.ts).
import { settled } from './settle';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { reorgFor } from '../reorg/flag';
import { chromeK } from '../reorg/chromeScale';
import { NARROW_W, onePanelAt, YIELD_FLOOR } from './pageScale';
import { edgeHere, menuLane, menuOverRail } from './pageEdge';
import { DRAWER_MIN, fadeLeftMs } from './menusDrawers';

// what the page's own style reads (styles/32-front-menu.css)
const VARS = ['--wz-script-give', '--wz-script-half-l', '--wz-script-half-r', '--wz-front-yield'];
type Side = 'l' | 'r';

export function useScriptYield(stageRef: RefObject<HTMLElement | null>, rootRef: RefObject<HTMLElement | null>, screenplay: boolean, toolsOpen: boolean, backOpen: boolean): void {
  const given = useRef<{ px: number; side: Side }>({ px: 0, side: 'l' });   // px taken from the page, and from which edge
  const place = useRef<{ rest: number; held: number } | null>(null);   // her scroll before the page gave, and what holding her line made of it
  const typed = useRef(0);
  const held = useRef(false);
  // Free Write entered with the menu open: the page is given back in this same commit, before the editor (this frame's parent, whose effects run after) saves the
  // scroll it will restore on leaving. Without this it would save the narrowed page's scroll and give it to the full one.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!screenplay || !stage || !given.current.px) return;
    const col = stage.querySelector<HTMLElement>('.desk-frame-scroll-cap > .mode-pagecol');
    const cap = col?.parentElement;
    if (!col || !cap || col.dataset.zoom !== 'true') return;
    const untouched = !!place.current && Math.abs(cap.scrollTop - place.current.held) <= 1;
    const narrow = col.offsetWidth;
    for (const v of VARS) stage.style.removeProperty(v);
    stage.removeAttribute('data-yield');
    menuOverRail(stage, rootRef.current, false);
    // every measure of the sheet follows its width, so a scroll she moved herself scales with it
    cap.scrollTop = untouched && place.current ? place.current.rest : narrow > 0 ? cap.scrollTop * ((narrow + given.current.px) / narrow) : cap.scrollTop;
    given.current = { px: 0, side: 'l' };
    place.current = null;
  });
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!screenplay || !stage) return;
    let fading = 0, last = '';
    const look = (): boolean => {
      const col = stage.querySelector<HTMLElement>('.desk-frame-scroll-cap > .mode-pagecol');
      const cap = col?.parentElement;
      if (!col || !cap) return false;
      const zoomed = col.dataset.zoom === 'true';
      // NOMAD N2's rule, as for a prose Page (DeskFrame): a menu of his floating from the point she pressed takes no room
      const floats = (a: string): boolean => document.documentElement.getAttribute('data-theme') === 'nomad' && document.documentElement.hasAttribute(a);
      const front = toolsOpen && !floats('data-nomad-front-at');
      // the right menu takes room on a laptop alone: wider, it has its own beside the sheet
      const back = !front && backOpen && onePanelAt(window.innerWidth) && !floats('data-nomad-back-at');
      const side: Side = front ? 'l' : back ? 'r' : given.current.side;
      const open = (front || back) && !zoomed && !stage.hasAttribute('data-split') && !!reorgFor(document.documentElement.getAttribute('data-theme'));   // beside something both menus are out of sight, as for a prose Page
      const gave = stage.hasAttribute('data-yield');
      // as a prose page: a menu that closes because she typed does not resize the page under her keys, and the page comes back only once the menu has gone
      if (open || zoomed) held.current = false;
      else if (gave && given.current.px > 0 && performance.now() - typed.current < 400) held.current = true;
      if (held.current) return false;
      window.clearTimeout(fading);
      if (!open && !zoomed && gave) {
        const left = fadeLeftMs(given.current.side === 'r' ? '.wz-tutor-panel' : '.wz-sliver-panel');
        if (left > 0) { fading = window.setTimeout(apply, left + 20); return false; }
      }
      let give = 0, room = 0, half = 0, over = false;   // over: under NARROW_W, no room that keeps her words readable (the sheet stands, the menu lies over it)
      const narrow = window.innerWidth < NARROW_W;
      if (open) {
        const s = stage.getBoundingClientRect(), c = col.getBoundingClientRect();
        // the page as it stands with no menu
        const left = c.left - (given.current.side === 'l' ? given.current.px : 0), right = c.right + (given.current.side === 'r' ? given.current.px : 0), width = right - left;
        const strip = rootRef.current?.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
        const small = onePanelAt(window.innerWidth);
        // above 1600 the menu runs out to the rail, past the stage's edge, as a prose Page's does (DeskFrame's railRight; Fable, Dec 22, 2:04 pm: from the stage's edge it opened at 288 where a Page's opens at 540)
        const theme = document.documentElement.getAttribute('data-theme'), lane = menuLane(theme);   // the Edge's icons between the sheet and the menu, and a laptop's menu over the rail side, as a prose Page's (DeskFrame.tsx)
        const rail = small && edgeHere(theme) ? 0 : strip && strip.width > 0 ? (small ? Math.max(strip.right, s.left) : strip.right) : s.left;
        const k = chromeK();
        const back = Math.max(320 * k, Math.min(0.34 * window.innerWidth, 460 * k));
        const beyond = s.right - c.right;
        // above 1600 both menus take one width, DeskFrame's --wz-menu-common (the sheet is an ordinary Page's width, Fable, Dec 22); where it has published none, the rule that stood
        const common = small ? 0 : parseFloat(document.documentElement.style.getPropertyValue('--wz-menu-common')) || 0;
        const want = small ? 320 * k : common || Math.round(beyond >= DRAWER_MIN ? Math.min(beyond, lane + back) - lane : back);
        const most = Math.floor(width * (1 - YIELD_FLOOR));   // a screenplay yields by its own rule; under NARROW_W, past what that can give, the menu lies over it
        if (side === 'r') {
          // the right menu ends at the stage's edge, as beside a prose Page: components/Tutor.tsx measures the room this leaves it
          const need = Math.ceil(right + lane + want - s.right);
          over = narrow && need > most;
          give = over ? 0 : Math.max(0, Math.min(need, most));
          half = over ? s.right - want - lane - (s.left + s.width / 2) : right - give - (s.left + s.width / 2);
        } else {
          const need = Math.ceil(rail + want + lane - left);
          over = narrow && need > most;
          if (small && !over) give = Math.max(0, Math.min(need, most));
          room = Math.floor(over ? want : Math.min(want, left + give - rail - lane));
          half = over ? s.left + s.width / 2 - (rail + want + lane) : s.left + s.width / 2 - (left + give);
        }
      }
      const set = () => {
        for (const v of VARS) stage.style.removeProperty(v);
        if (open && over) stage.setAttribute('data-over', side); else stage.removeAttribute('data-over');
        if (!open) stage.removeAttribute('data-yield');
        else {
          stage.style.setProperty('--wz-script-give', `${give}px`);
          stage.style.setProperty(side === 'l' ? '--wz-script-half-l' : '--wz-script-half-r', `${half.toFixed(2)}px`);
          if (side === 'l') stage.style.setProperty('--wz-front-yield', `${room}px`);
          stage.setAttribute('data-yield', side);
        }
        menuOverRail(stage, rootRef.current, open && side === 'l' && onePanelAt(window.innerWidth) && edgeHere(document.documentElement.getAttribute('data-theme')));
      };
      if (give === given.current.px && (give === 0 || side === given.current.side)) set();
      else {
        const before = cap.scrollTop;
        const view = cap.getBoundingClientRect();
        const inView = (e: Element) => { const r = e.getBoundingClientRect(); return r.bottom > view.top && r.top < view.bottom; };
        const active = cap.querySelector('.script-el-active');
        const line = active && inView(active) ? active : Array.from(cap.querySelectorAll('.script-el')).find(inView);
        const at = line ? line.getBoundingClientRect().top - view.top : 0;
        const untouched = !!place.current && Math.abs(before - place.current.held) <= 1;
        const had = given.current.px;
        set();
        given.current = { px: give, side };
        if (give === 0 && untouched && place.current) cap.scrollTop = place.current.rest;
        else if (line && before > 0) cap.scrollTop += line.getBoundingClientRect().top - cap.getBoundingClientRect().top - at;
        if (give === 0) place.current = null;
        else if (had === 0) place.current = { rest: before, held: cap.scrollTop };
        else place.current = untouched && place.current ? { rest: place.current.rest, held: cap.scrollTop } : null;
      }
      // a size change here fires no observer on the stage: what measured the old edges is told once
      const key = `${open} ${side} ${give} ${room}${over ? ' over' : ''}`;
      if (key === last || !(open || gave)) return false;
      last = key;
      return true;
    };
    const apply = settled(look, () => { document.dispatchEvent(new Event('wz-caret-moved')); document.dispatchEvent(new Event('wz-board-moved')); window.dispatchEvent(new Event('resize')); });
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    const beside = new MutationObserver(apply);
    beside.observe(stage, { attributes: true, attributeFilter: ['data-split'] });
    const onType = (e: KeyboardEvent) => { if (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace') typed.current = performance.now(); };
    const release = () => { typed.current = 0; if (!held.current) return; held.current = false; apply(); };
    document.addEventListener('keydown', onType, true);
    document.addEventListener('pointermove', release, true);
    document.addEventListener('pointerdown', release, true);
    window.addEventListener('resize', apply);
    document.addEventListener('wz-zoom-changed', apply);
    return () => {
      window.clearTimeout(fading); ro.disconnect(); beside.disconnect();
      document.removeEventListener('keydown', onType, true); document.removeEventListener('pointermove', release, true); document.removeEventListener('pointerdown', release, true);
      window.removeEventListener('resize', apply); document.removeEventListener('wz-zoom-changed', apply);
    };
  }, [screenplay, toolsOpen, backOpen]);
}
