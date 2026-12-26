import { useState, useLayoutEffect, type MutableRefObject } from 'react';
import { useStandingHands, menusOpenInward, DRAWER_MIN } from '../../store/menusDrawers';
import { onePanelAt } from '../../store/pageScale';
import { useTheme } from '../../store/theme';
import { isArbor2 } from '../../arbor2/flag';
import { useRailNames } from '../../reorg/railNames';
import { NEW_LAND } from '../../nomad/newLand';
import { outerBox } from '../../store/cardShape';
import { strokeBox } from '../../store/ink';
import { liveBoxes } from '../../store/boxTombstones';
import type { Box, Stroke } from '../../types';

// WHAT SHE ADDS LANDS WHERE SHE CAN SEE IT: on a Board whose menus lie over it, the open Front menu covers the Board's left strip, so a thing added from there starts
// past the menu. Read at the moment of adding; with the menu shut, or on any other Board, the place is the one it always was. w is the new thing's width, as a share of the Board's.
export function clearOfMenu(w: number, usual = 0.05): number {
  const stage = '.desk-frame-stage--board[data-menus-inward]';
  const canvas = document.querySelector(`${stage} .board-canvas`);
  const panel = document.querySelector(`${stage} .desk-frame-sliver-anchor--board .wz-sliver[data-open='true'] .wz-sliver-panel`);
  const c = canvas?.getBoundingClientRect();
  if (!c || !c.width || !panel) return usual;
  return Math.max(usual, Math.min((panel.getBoundingClientRect().right + 16 - c.left) / c.width, 1 - w - 0.01));
}

/** A NEW CARD LANDS WHERE SHE IS LOOKING (Fable, Dec 25: it went under all her Cards, mostly out of sight, and the press seemed to have made nothing): the first free place, left to right and then down, in the part of the
 *  Board that is on her screen and under no open menu, clear of her Cards and of what she drew. Null where there is none: then it goes under her Cards, as it always did, and the Board is brought to it. */
export function freeInView(boxes: Box[], strokes: readonly Stroke[], w: number, h: number): { x: number; y: number } | null {
  const canvas = document.querySelector('.desk-frame-stage--board .board-canvas');
  const c = canvas?.getBoundingClientRect(), v = canvas?.closest('.board-canvas-wrap')?.getBoundingClientRect();
  if (!c || !v || !c.width) return null;
  const menu = document.querySelector(".desk-frame-stage--board .wz-tutor-panel[data-open='true']")?.getBoundingClientRect();
  const gap = 0.02, share = (px: number) => px / c.width;
  const left = Math.max(clearOfMenu(w), share(v.left - c.left) + gap), right = Math.min(share(Math.min(v.right, menu?.width ? menu.left : v.right) - c.left), 1) - w - gap;
  const top = Math.max(share(v.top - c.top), 0) + gap, bottom = share(Math.min(v.bottom, window.innerHeight) - c.top) - h - gap;
  const taken = [
    ...liveBoxes(boxes).filter((b) => b.kind !== 'board-meta' && b.kind !== 'connection').map((b) => { const o = outerBox(b); return { x0: o.x, y0: o.y, x1: o.x + o.w, y1: o.y + o.h }; }),
    ...strokes.flatMap((s) => { const b = s.eraser ? null : strokeBox(s); return b ? [b] : []; }),
  ];
  for (let y = top; y <= bottom; y += gap) for (let x = left; x <= right; x += gap) {
    if (!taken.some((b) => x < b.x1 + gap && x + w + gap > b.x0 && y < b.y1 + gap && y + h + gap > b.y0)) return { x, y };
  }
  return null;
}

// ON ARBOR'S DIAMONDS THE RAIL'S NAMES STAND BESIDE IT, past its own box (36-arbor-diamonds.css: a column --dia-x past each diamond's middle, 132 px at most): a Board that takes the room starts after them.
// Read from where a name WOULD stand, not from where it is painted, so the Board does not move when the names step aside for an open menu. With Rail names off, or in a window of 1180 or less, there are none.
function namesRight(): number {
  const rail = document.querySelector('.desk-frame-strip [data-pergola]');
  if (!rail || rail.getAttribute('data-rail-names') === 'off' || window.innerWidth <= 1180) return 0;
  return Math.max(0, ...Array.from(rail.querySelectorAll<HTMLElement>('.wz-strip-item > .wz-strip-label'), (label) => {
    const item = label.parentElement as HTMLElement;
    const r = item.getBoundingClientRect();
    const past = parseFloat(getComputedStyle(item).getPropertyValue('--dia-x')) || 48;
    return r.left + r.width / 2 + past + Math.min(label.scrollWidth, 132);
  }));
}

// areaRef is the Board's area, which stands in every view. The Open view's canvas does not: a Board shown another way first was never placed, and picking Open left the Front's grip under the rail (Dec 9).
// narrows: only the Open view's canvas gives the drawers room. In the Walk, and the other views, a drawer lies over the Board and nothing under it moves (PAGE IS PRIMARY).
export function useBoardBox({ areaRef, narrows, framed }: {
  areaRef: MutableRefObject<HTMLDivElement | null>;
  narrows: boolean;
  framed: boolean;   // crossing the desk frame's width draws the area anew (useBoardMeasure.ts)
}) {
  // drawers never cover a board's cards: the board area narrows to the room beside the open drawers while the canvas keeps its natural width (the board scrolls); the CSS reads --board-l / --board-r [BoardEditor §28]
  const hands = useStandingHands();
  const theme = useTheme();
  const inward = menusOpenInward(theme, 'board');
  // IN NOMAD THE BOARD IS THE WINDOW (the Wrizors' picture 06; Fable, Dec 22, 3:56 pm: "no box, no edge, no column. The sky and the sand are its ground"): the Open view runs from edge to edge and to the foot. Every other view
  // (Fable, Dec 22, 7:48 pm: "Every view of a Board takes the window") runs from lane to lane, 104 px a side: Nomad's own rail column (84, and it lies over the Board: a handle under it takes no press) and a lane of 20, as Machina's, where the menus' handles stand. data-nomad-board on <html> tells the sky, the points of light and the menus (nomad/DoorsLayer.tsx, nomad/keys.ts, styles/nomad-board.css)
  // ON THE NEW LAND (nomad/newLand.ts) it is the Board every look has, from the rail to the window's edge, its menus over it; the land is still its ground, so <html> carries the same mark
  const land = theme === 'nomad' && NEW_LAND, asWindow = theme === 'nomad' && !NEW_LAND && narrows, asLanes = theme === 'nomad' && !NEW_LAND && !narrows;
  const railNames = useRailNames();
  const [boardBox, setBoardBox] = useState<{ l: number; w: number; r: number; natural: number } | null>(null);
  useLayoutEffect(() => {
    const stage = areaRef.current?.closest('.desk-frame-stage') as HTMLElement | null;
    if (!stage) { setBoardBox(null); return; }
    const apply = () => {
      const s = stage.getBoundingClientRect();
      const W = stage.clientWidth;
      const natural = Math.min(W, 1100);
      const m = (W - natural) / 2;
      const strip = document.querySelector('.desk-frame-strip')?.getBoundingClientRect();
      const intrusion = strip && strip.width > 0 ? Math.max(0, strip.right - s.left) : 0;
      const openW = Math.max(320, Math.min(0.34 * window.innerWidth, 460));   // --tutor-panel-open-w
      // ARBOR v2 MOCKUP r22 (Nick's walk, Nov 8, via Fable: "On a Board, the Tutor drawer opens INSIDE the board; it must open at the
      // surface's edge, as on the Page"): under the flag the board keeps its rect and the drawers open at its edge (the page-primacy law);
      // where the margin is too narrow for one they overlay, as on the Page. Off the flag the board still narrows.
      const keep = isArbor2();
      const l = keep ? m : Math.max(m, narrows && hands.tools ? DRAWER_MIN + intrusion : 0);
      // ABOVE THE ONE-PANEL WIDTHS THE ROOM PAST THE STAGE IS THE BACK'S FIRST (POLISH; Fable, Dec 3, Machina at 2560): the Back's anchor runs `over` past the stage's right edge, into the window beside the
      // Board, and the Board gives up only what the window lacks. `over` does not turn on whether the Back is open, so a closing panel fades where it stood.
      const spare = onePanelAt(window.innerWidth) ? 0 : Math.max(0, document.documentElement.clientWidth - s.right);
      const over = keep || inward || asWindow || asLanes ? 0 : Math.floor(Math.min(spare, Math.max(0, 16 + openW - m)));
      const r = keep ? m : Math.max(m, narrows && hands.tutor ? 16 + openW - over : 0);
      let w = Math.max(240, W - l - r);
      let box = { l, r, natural };
      // #139: the Board runs from the rail to the window's edge, past the stage's own padding, less a lane each side for the closed menus' tabs; it never moves for a menu
      if (inward) {
        // the Back's side keeps a wider lane, so its closed tab stands clear of the window's edge on a large screen (Nick, Dec 2, A11)
        const LANE = 20, BACK_LANE = 40;
        const from = Math.max(strip?.right ?? 0, namesRight(), 0) + LANE, to = document.documentElement.clientWidth - BACK_LANE;
        w = Math.max(240, to - from);
        box = { l: from - s.left, r: s.right - to, natural: w };
      }
      if (asWindow) {
        w = document.documentElement.clientWidth;
        box = { l: -s.left, r: s.right - w, natural: w };
      }
      if (asLanes) {
        const LANE = 104, wide = document.documentElement.clientWidth;
        w = Math.max(240, wide - 2 * LANE);
        box = { l: LANE - s.left, r: s.right - (wide - LANE), natural: w };
      }
      stage.style.setProperty('--board-l', `${box.l}px`);
      stage.style.setProperty('--board-r', `${box.r}px`);
      stage.style.setProperty('--board-strip', `${intrusion}px`);
      stage.style.setProperty('--board-over', `${over}px`);
      stage.toggleAttribute('data-board-window', asWindow);
      stage.toggleAttribute('data-board-lanes', asLanes);
      document.documentElement.toggleAttribute('data-nomad-board', asWindow || asLanes || land);
      stage.toggleAttribute('data-menus-inward', inward);   // the anchors' rules for a Board whose menus lie over it (13-desk-frame.css; Flux's own are in flux-v3.css)
      setBoardBox((prev) => (prev && prev.l === box.l && prev.r === box.r && prev.w === w && prev.natural === box.natural ? prev : { ...box, w }));
      document.dispatchEvent(new Event('wz-board-moved'));   // the Tutor re-measures its panel against the board's new edge
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    // #139: this Board is placed from the rail and the window, so those are watched too. The rail has no width at the first measure, and a wider window may leave
    // the stage's size alone (it has a ceiling) and still move the window's edge
    let frame = 0;
    if (inward || asWindow || asLanes) {   // Nomad's Board is placed from the window too: without this it stood off to one side and short of the foot in the new look (Fable, Dec 22, 9:19 pm)
      const rail = document.querySelector('.desk-frame-strip');
      if (rail) ro.observe(rail);
      // the app holds the old side rail's space until just after the first measure; giving it up moves the stage without resizing it
      const main = stage.closest('.app-main');
      if (main) ro.observe(main);
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(apply); });
    }
    window.addEventListener('resize', apply);
    return () => { ro.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('resize', apply); stage.removeAttribute('data-board-window'); stage.removeAttribute('data-board-lanes'); document.documentElement.removeAttribute('data-nomad-board'); };
  }, [hands.tools, hands.tutor, inward, asWindow, asLanes, land, railNames, narrows, framed]);
  return { boardBox };
}
