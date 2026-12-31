// A SCREENPLAY'S PAGE GIVES THE FRONT MENU ITS ROOM (Fable, Dec 4 5:52 am: "so a screenplay behaves as a prose Page does: the page yields from the menu's side
// while the menu is open, right edge, top and line breaks unmoved, back when it closes"). A prose page yields by its painted scale (DeskFrame.tsx); a screenplay
// sheet takes every measure from its column's width (09-board-card.css), so its column narrows from the left and nothing re-wraps. The menu's width is the prose
// law's own: at 1600 and narrower the Back's 320, the page giving what it needs and never under YIELD_FLOOR; wider, the page stays and the menu takes the room.
// Her scroll is held: the line she is on (or the top line in view) keeps its height, and an untouched view comes back exactly when the menu closes.
// THE RIGHT MENU TOO, ON A LAPTOP (Fable, Dec 25, 11:09 am: "as it already gives the left"). At 1600 and narrower, with the right menu open, the column narrows from its RIGHT edge (its left edge,
// top and every line break unmoved) and the menu is 320, or what YIELD_FLOOR leaves; wider, nothing changes. One menu stands at a time there (store/menusDrawers.ts).
import { menusFloat } from './menusFloat';
import { settled } from './settle';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { reorgFor } from '../reorg/flag';
import { chromeK } from '../reorg/chromeScale';
import { middleAt, MIDDLE_LANE, NARROW_FLOOR, narrowFrontFor, NARROW_W, onePanelAt, RAIL_CLEAR, YIELD_FLOOR } from './pageScale';
import { edgeHere, menuLane, menuOverRail } from './pageEdge';
import { DRAWER_MIN, fadeLeftMs } from './menusDrawers';

// what the page's own style reads (styles/32-front-menu.css)
const VARS = ['--wz-script-give', '--wz-script-half-l', '--wz-script-half-r', '--wz-front-yield'];
type Side = 'l' | 'r';

export function useScriptYield(stageRef: RefObject<HTMLElement | null>, rootRef: RefObject<HTMLElement | null>, screenplay: boolean, toolsOpen: boolean, backOpen: boolean): void {
  const given = useRef<{ px: number; side: Side }>({ px: 0, side: 'l' });   // px taken from the page, and from which edge
  // under NARROW_W the sheet also moves sideways (rests right of the rail; slides aside for a menu before it narrows): how far it stands moved now
  const moved = useRef(0);
  const place = useRef<{ rest: number; held: number } | null>(null);   // her scroll before the page gave, and what holding her line made of it
  const typed = useRef(0);
  const held = useRef(false);
  const roomed = useRef<HTMLElement | null>(null);   // the rail's anchor this hook gave a list its width on (a middle size): taken back when the list goes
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
    stage.style.removeProperty('--wz-script-shift'); stage.removeAttribute('data-script-slid'); moved.current = 0;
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
      const floats = menusFloat;
      const front = toolsOpen && !floats('data-nomad-front-at');
      // the right menu takes room on a laptop alone: wider, it has its own beside the sheet
      const back = !front && backOpen && onePanelAt(window.innerWidth) && !floats('data-nomad-back-at');
      const side: Side = front ? 'l' : back ? 'r' : given.current.side;
      const open = (front || back) && !zoomed && !stage.hasAttribute('data-split') && !!reorgFor(document.documentElement.getAttribute('data-theme'));   // beside something both menus are out of sight, as for a prose Page
      const gave = stage.hasAttribute('data-yield');
      // AT A MIDDLE SIZE a menu or a list lies over the desk and the sheet's empty margin; where that is not enough the sheet slides; smaller only where even that is too little (Fable, Dec 26, 11:20 pm).
      // A script's left margin is an inch and a half of its 8.5, its right one inch (the page number stands there and may be covered): her words never.
      // AND BESIDE SOMETHING, AT EVERY WIDTH (Fable, Dec 31): a list of the rail is 320 there, and the sheet slides toward what stands beside it, its right margin going under that, as a prose Page does (DeskFrame.tsx). It had opened at 560 over
      // the first two thirds of every line.
      const beside = stage.hasAttribute('data-split') ? document.querySelector<HTMLElement>('.wz-split-asset')?.getBoundingClientRect() ?? null : null;
      const middle = (beside ? beside.width > 0 : middleAt(window.innerWidth) && !stage.hasAttribute('data-split')) && !zoomed && !!reorgFor(document.documentElement.getAttribute('data-theme'));
      const anchor = middle ? stage.querySelector<HTMLElement>(':scope > .desk-frame-cascade-anchor') : null;
      const pop = !front && !back ? anchor?.querySelector<HTMLElement>(':scope > .wz-cascade-panel:not([data-visible="false"])') ?? null : null;   // a list of the rail
      const showing = open || !!pop;
      // as a prose page: a menu that closes because she typed does not resize the page under her keys, and the page comes back only once the menu has gone
      if (showing || zoomed) held.current = false;
      else if (gave && given.current.px > 0 && performance.now() - typed.current < 400) held.current = true;
      if (held.current) return false;
      window.clearTimeout(fading);
      if (!showing && !zoomed && gave) {
        const left = fadeLeftMs(given.current.side === 'r' ? '.wz-tutor-panel' : '.wz-sliver-panel');
        if (left > 0) { fading = window.setTimeout(apply, left + 20); return false; }
      }
      let give = 0, room = 0, half = 0, other = 0, over = false;   // over: under NARROW_W, no room that keeps her words readable (the sheet stands, the menu lies over it)
      const narrow = window.innerWidth < NARROW_W;
      let rest = 0, slide = 0;   // under NARROW_W: how far the sheet rests from the stage's middle, and how far it slides from there for a menu
      let halfL: number | null = null, halfR: number | null = null, underRail = false;   // at a middle size: where each side's icons stand
      const s = stage.getBoundingClientRect(), c = col.getBoundingClientRect();
      const strip = rootRef.current?.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
      // the sheet as it would stand with no menu and unmoved
      const bareLeft = c.left - moved.current - (given.current.side === 'l' ? given.current.px : 0), bareRight = c.right - moved.current + (given.current.side === 'r' ? given.current.px : 0);
      if (narrow && !zoomed && strip && strip.width > 0) {
        const lane = menuLane(document.documentElement.getAttribute('data-theme'));
        rest = Math.max(0, Math.min(strip.right + lane - bareLeft, window.innerWidth - lane - bareRight));
      }
      if (middle && showing) {
        const left = bareLeft, right = bareRight, width = right - left, mid = s.left + s.width / 2, inch = width / 8.5;
        const theme = document.documentElement.getAttribute('data-theme'), lane = menuLane(theme), want = 320 * chromeK();
        const railRight = strip && strip.width > 0 ? strip.right : s.left;
        const wl = left + 1.5 * inch - 6, wr = right - inch + 6;   // her words' own column, with a breath
        const overRail = edgeHere(theme) ? 0 : railRight;   // a Front menu lies over the rail side where the icons stand
        let need = 0, viewRight = s.right;   // need: how far the sheet has to move (to the right where positive)
        if (pop && anchor) {
          const from = anchor.getBoundingClientRect().left, oneList = !!pop.querySelector(':scope > .wz-onelist');
          // as beside a Page (DeskFrame.tsx): the one list is 360 where her words still clear the icons at the window's edge, else 320
          const least = from + 360 + 14 + (wr - wl) > window.innerWidth - lane - 4 ? 320 : 360;
          const popW = oneList ? (beside ? 320 : Math.round(Math.max(least, Math.min(560, left - 4 - from)))) : 300;
          anchor.style.setProperty('--wz-rail-room', `${popW}px`);
          roomed.current = anchor;
          anchor.toggleAttribute('data-list-narrow', oneList && popW < 360);
          const popEnd = beside ? (pop.offsetParent?.getBoundingClientRect().left ?? 0) + pop.offsetLeft + pop.offsetWidth : 0;   // a look's list may have a width of its own (Fugue's)
          need = Math.max(0, Math.max(from + popW, popEnd) + 14 - wl);
        } else if (side === 'l') {
          need = Math.max(0, overRail + want + lane - wl);
        } else {
          if (viewRight - want - lane < railRight + RAIL_CLEAR + (wr - wl)) viewRight = Math.max(s.right, document.documentElement.clientWidth);   // the stage's edge is too near: the window's
          need = -Math.max(0, wr - (viewRight - want - lane));
        }
        const mostRight = Math.max(0, (beside ? beside.left - 10 : window.innerWidth - MIDDLE_LANE) - wr), mostLeft = Math.max(0, wl - railRight - RAIL_CLEAR);
        slide = Math.max(-mostLeft, Math.min(need, mostRight));
        const rem = Math.abs(need - slide);
        if (rem > 0.5) {   // even so too little: the column gives what is left, from the menu's side (its margin narrows with it)
          const share = need > 0 ? 1.5 / 8.5 : 1 / 8.5;
          give = Math.min(Math.ceil(rem / (1 - share)), Math.floor(width * (1 - YIELD_FLOOR)));
        }
        if (beside && need > 0) {   // between two: her words begin past the list and end before what stands beside the sheet, both margins narrowing with it
          const begin = wl + need, end = beside.left - 10, w1 = Math.max(width * YIELD_FLOOR, Math.min(width, (end - begin) / (1 - 2.5 / 8.5)));
          give = Math.round(width - w1); slide = begin - (1.5 / 8.5) * (width - give) - left - give;
        }
        const sheetL = left + slide + (need > 0 ? give : 0), sheetR = right + slide - (need > 0 ? 0 : give);
        underRail = left + slide < railRight - 1 && side !== 'l';
        if (open && side === 'l') { room = Math.floor(want); halfL = mid - Math.max(sheetL, overRail + want + lane); }
        else if (open) { halfR = Math.min(sheetR, viewRight - want - lane, window.innerWidth - lane - 2) - mid; }
        stage.toggleAttribute('data-back-at-window', open && side === 'r' && viewRight > s.right);
      } else if (open) {
        const left = bareLeft + rest, right = bareRight + rest, width = right - left, mid = s.left + s.width / 2;
        const small = onePanelAt(window.innerWidth);
        // above 1600 the menu runs out to the rail, past the stage's edge, as a prose Page's does (DeskFrame's railRight; Fable, Dec 22, 2:04 pm: from the stage's edge it opened at 288 where a Page's opens at 540)
        const theme = document.documentElement.getAttribute('data-theme'), lane = menuLane(theme);   // the Edge's icons between the sheet and the menu, and a laptop's menu over the rail side, as a prose Page's (DeskFrame.tsx)
        const rail = small && edgeHere(theme) ? 0 : strip && strip.width > 0 ? (small ? Math.max(strip.right, s.left) : strip.right) : s.left;
        const k = chromeK();
        const back = Math.max(320 * k, Math.min(0.34 * window.innerWidth, 460 * k));
        const beyond = s.right - c.right;
        // above 1600 both menus take one width, DeskFrame's --wz-menu-common (the sheet is an ordinary Page's width, Fable, Dec 22); where it has published none, the rule that stood
        const common = small ? 0 : parseFloat(document.documentElement.style.getPropertyValue('--wz-menu-common')) || 0;
        // under NARROW_W the Front menu gives a few px first, as beside a prose Page
        const want = narrow && side === 'l' ? narrowFrontFor(320 * k, window.innerWidth, rail, lane) : small ? 320 * k : common || Math.round(beyond >= DRAWER_MIN ? Math.min(beyond, lane + back) - lane : back);
        // a screenplay yields by its own rule, giving its width. Under NARROW_W it slides first, its margin going past the window's edge, gives no further than 85 of 100, and past that the menu lies over it
        const most = Math.floor(width * (1 - (narrow ? NARROW_FLOOR : YIELD_FLOOR)));
        if (side === 'r') {
          // the right menu ends at the stage's edge, as beside a prose Page: components/Tutor.tsx measures the room this leaves it
          const need = Math.ceil(right + lane + want - s.right);
          // (a script's left margin is an inch and a half of its own width, which the give narrows too: her words stay RAIL_CLEAR right of the rail)
          const back = narrow && strip ? Math.min(Math.max(0, need), Math.max(0, Math.floor((left + (1.5 * (width - need)) / 8.5 - strip.right - RAIL_CLEAR) / (1 - 1.5 / 8.5)))) : 0;
          over = narrow && need - back > most;
          slide = over ? 0 : -back;
          give = over ? 0 : Math.max(0, Math.min(need - back, most));
          half = over ? s.right - want - lane - mid : right + slide - give - mid;
          other = mid - (left + slide);
        } else {
          const need = Math.ceil(rail + want + lane - left);
          // (its right margin is an inch of its own width, which the give narrows too: her words stay inside the window)
          const aside = narrow ? Math.min(Math.max(0, need), Math.max(0, Math.floor((document.documentElement.clientWidth - right + (width - need) / 8.5) / (1 - 1 / 8.5)))) : 0;
          over = narrow && need - aside > most;
          slide = over ? 0 : aside;
          if (small && !over) give = Math.max(0, Math.min(need - slide, most));
          room = Math.floor(over ? want : Math.min(want, left + slide + give - rail - lane));
          half = over ? mid - (rail + want + lane) : mid - (left + slide + give);
          other = right + slide - mid;
        }
      }
      const shift = Math.round((rest + slide) * 100) / 100, shifted = shift !== moved.current;
      const set = () => {
        for (const v of VARS) stage.style.removeProperty(v);
        if (shift) { stage.style.setProperty('--wz-script-shift', `${shift}px`); stage.setAttribute('data-script-slid', ''); }
        else { stage.style.removeProperty('--wz-script-shift'); stage.removeAttribute('data-script-slid'); }
        moved.current = shift;
        stage.toggleAttribute('data-split-lent', !!beside && showing && (shift !== 0 || give !== 0));   // a loan, as in DeskFrame.tsx: what stands beside is measured without it
        if (open && over) stage.setAttribute('data-over', side); else stage.removeAttribute('data-over');
        stage.toggleAttribute('data-under-rail', underRail);
        if (!pop && roomed.current) { roomed.current.style.removeProperty('--wz-rail-room'); roomed.current.removeAttribute('data-list-narrow'); roomed.current = null; }
        if (!showing) stage.removeAttribute('data-yield');
        else if (middle) {
          stage.style.setProperty('--wz-script-give', `${give}px`);
          if (halfL != null) { stage.style.setProperty('--wz-script-half-l', `${halfL.toFixed(2)}px`); stage.style.setProperty('--wz-front-yield', `${room}px`); }
          if (halfR != null) stage.style.setProperty('--wz-script-half-r', `${halfR.toFixed(2)}px`);
          stage.setAttribute('data-yield', open ? side : 'p');
        }
        else {
          stage.style.setProperty('--wz-script-give', `${give}px`);
          stage.style.setProperty(side === 'l' ? '--wz-script-half-l' : '--wz-script-half-r', `${half.toFixed(2)}px`);
          if (narrow) stage.style.setProperty(side === 'l' ? '--wz-script-half-r' : '--wz-script-half-l', `${other.toFixed(2)}px`);   // the other side's tabs ride the moved sheet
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
      const key = `${open} ${side} ${give} ${room} ${shift}${over ? ' over' : ''}${pop ? ' list' : ''}`;
      if (key === last || !(showing || gave || shifted)) return false;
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
    document.addEventListener('wz-rail-popout', apply);   // a list of the rail came or went
    return () => {
      window.clearTimeout(fading); ro.disconnect(); beside.disconnect();
      document.removeEventListener('keydown', onType, true); document.removeEventListener('pointermove', release, true); document.removeEventListener('pointerdown', release, true);
      window.removeEventListener('resize', apply); document.removeEventListener('wz-zoom-changed', apply); document.removeEventListener('wz-rail-popout', apply);
    };
  }, [screenplay, toolsOpen, backOpen]);
}
