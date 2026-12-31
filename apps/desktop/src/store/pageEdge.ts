// THE EDGE'S SIZES (piece A of the menu build brief; Fable, Dec 25, 1:58 am). Three icons a side stand on the Page's edges, and an open menu stands beyond them, away from the Page. The lane between the Page and an open
// menu is therefore the icons' own width; it was the old handle's 16. Everything that gives a menu its room asks here: components/DeskFrame.tsx (a Page), store/scriptYield.ts (a script), components/Tutor.tsx (the Back menu).
// ONE SIZE, SHUT AND OPEN (Nick, Dec 30, 5:26 pm: "the two other menu tabs should expand down the side of the page but without changing the size of the opening tab"): the tab at rest, the ones that unfold under it and the row beside an open
// menu are the same 30 by 60, 44 wide for a finger; with names on the icons 72 by 66, 64 by 54 below 1600 ("Sections" and "Feedback" are 57 wide at 13 px). (They were squares of 46, 36 on a laptop.) Nomad has it too since it was drawn again (nomad/newLand.ts).
import { useSyncExternalStore } from 'react';
import { oldNomad } from '../nomad/newLand';
import { reorgFor } from '../reorg/flag';
import { railNamesOn, watchRailNames } from '../reorg/railNames';

export const HANDLE_LANE = 16;   // .wz-sliver-grip / .wz-tutor-grip as they were: the lane where the Edge does not stand
export const edgeHere = (theme: string | null | undefined): boolean => !oldNomad(theme) && !!reorgFor(theme ?? null);
const finger = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** One square, from the window's width, the names switch and the pointer. */
export function edgeSquare(winW: number, named: boolean, coarse: boolean): { w: number; h: number } {
  if (named) return winW > 0 && winW < 1600 ? { w: 64, h: 54 } : { w: 72, h: 66 };
  return { w: coarse ? 44 : 30, h: 60 };
}
const now = (): { w: number; h: number } => (typeof window === 'undefined' ? { w: 30, h: 60 } : edgeSquare(window.innerWidth, railNamesOn(), finger()));
/** A BOARD'S OWN TWO SQUARES on its right keep the size they had (styles/69-board-edge.css), and its right menu stands at their inner edge: it asks for theirs, not for a Page's tab, or it lies over half of them (Fable, Dec 30). */
export function boardSquare(winW: number, named: boolean, coarse: boolean): { w: number; h: number } {
  const small = winW > 0 && winW < 1600;
  if (named) return small ? { w: 56, h: 50 } : { w: 72, h: 66 };
  const side = coarse ? 44 : small ? 36 : 46;
  return { w: side, h: side };
}
const nowBoard = (): { w: number; h: number } => (typeof window === 'undefined' ? { w: 46, h: 46 } : boardSquare(window.innerWidth, railNamesOn(), finger()));
/** The lane between the Page and an open menu, in this theme. */
export const menuLane = (theme: string | null | undefined): number => (edgeHere(theme) ? now().w : HANDLE_LANE);

/** The menu last used on each side, for this sitting only (this window's own memory: it outlives a reload and goes with the window). IT IS THE TAB THAT STANDS AT REST (Nick, Dec 30, 5:26 pm: "whatever the last tab clicked on was should stay as the
 *  opening tab once the Front/Back menu is closed"), and a press on that tab opens it, on this Page or the next. The right side starts on Plan (Fable, Dec 25, 2:59 am), the left on Text. */
const FIRST = { left: 'text', right: 'plan' } as const, SITTING = 'wz-last-menus';
const last: { left: string; right: string } = { ...FIRST };
try { const was = JSON.parse(sessionStorage.getItem(SITTING) ?? 'null') as { left?: unknown; right?: unknown } | null; if (typeof was?.left === 'string') last.left = was.left; if (typeof was?.right === 'string') last.right = was.right; } catch { /* the two it starts on */ }
export const lastMenu = (side: 'left' | 'right'): string => last[side];
export function noteLastMenu(side: 'left' | 'right', id: string): void { if (last[side] === id) return; last[side] = id; try { sessionStorage.setItem(SITTING, JSON.stringify(last)); } catch { /* in memory, then */ } }
/** The tab at rest on this Page: the one last used on that side where this Page has it, else the side's own first, else the first there is. */
export function restTab(side: 'left' | 'right', items: readonly { id: string; disabled?: boolean; locked?: boolean }[]): string {
  const here = (id: string): boolean => items.some((i) => i.id === id && !i.disabled && !i.locked);
  return [last[side], FIRST[side]].find(here) ?? items.find((i) => here(i.id))?.id ?? FIRST[side];
}

/** WHAT STANDS OPEN, AND WHAT A SIDE HAS (Fable, Dec 25, 4:00 am: a Board's own squares are its menus' tabs). Each menu says here which of its tabs is open (none while it is shut) and which it has on this surface; a Board's strip
 *  (components/board/BoardEdge.tsx) lights the open one and draws no square that would open nothing. In memory only. */
type Side = 'left' | 'right';
const openTab: Record<Side, string | null> = { left: null, right: null };
const hasTabs: Record<Side, string> = { left: '', right: '' };
const told = new Set<() => void>();
export function noteOpenTab(side: Side, tab: string | null, has: readonly string[]): void {
  const row = has.join(' ');
  if (openTab[side] === tab && hasTabs[side] === row) return;
  openTab[side] = tab; hasTabs[side] = row; told.forEach((fn) => fn());
}
/** WHAT THE TWO SIDE MENUS HAVE ON THIS PAGE, for Nomad's one floating sign (nomad/OneSign.tsx): each row as its icons stand on the Page's edge, and what a press on one does. Told by reorg/edge/PageEdge.tsx, on a Board by components/board/BoardEdge.tsx (its tools and what comes in). In memory only. */
export interface EdgeRow { side: Side; /** a Board's own signs, not a Page's menus */ board?: boolean; /** where a sign's own drawing is asked for, `*` for its id: a menu's tab, a Board's square */ mark: string; /** a sign that can be pulled onto the Board as well (a Card), and what it carries */ carry?: { id: string; as: string };
  items: readonly { id: string; label: unknown; disabled?: boolean; locked?: boolean }[]; value: string; open: boolean; press: (id: string) => void }
let edgeRows: readonly EdgeRow[] = [];
export function noteEdge(side: Side, row: EdgeRow | null): void { edgeRows = [...edgeRows.filter((r) => r.side !== side), ...(row ? [row] : [])].sort((a, b) => (a.side < b.side ? -1 : 1)); told.forEach((fn) => fn()); }
export const useEdgeRows = (): readonly EdgeRow[] => useSyncExternalStore(listenTabs, () => edgeRows);
const listenTabs = (fn: () => void): (() => void) => { told.add(fn); return () => { told.delete(fn); }; };
export const useOpenTab = (side: Side): string | null => useSyncExternalStore(listenTabs, () => openTab[side]);
export const useHasTab = (side: Side, tab: string): boolean => useSyncExternalStore(listenTabs, () => ` ${hasTabs[side]} `.includes(` ${tab} `));
/** A Board's strip, or a Map's: what stands between the Board's left edge and its open menu. */
export const boardStrip = (): HTMLElement | null => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-board-strip], [data-map-tools]'));

/** ON A LAPTOP THE OPEN FRONT MENU LIES OVER THE RAIL'S SIDE, AND THE RAIL GOES WITH IT (Fable, Dec 25, 3:11 am: a stump of its ground showed under the menu's foot). The stage is the upper one and the rail is not drawn,
 *  both until the menu has gone. Told by components/DeskFrame.tsx (a Page) and store/scriptYield.ts (a script); styles/70-page-edge.css draws it. */
export function menuOverRail(stage: Element, frame: Element | null, on: boolean): void {
  stage.toggleAttribute('data-menu-over', on);
  frame?.querySelector('.desk-frame-strip')?.toggleAttribute('data-under-menu', on);
}

const watch = (fn: () => void): (() => void) => { const off = watchRailNames(fn); window.addEventListener('resize', fn); return () => { off(); window.removeEventListener('resize', fn); }; };
const useSquare = (read: () => { w: number; h: number }): { w: number; h: number } => {
  const key = useSyncExternalStore(watch, () => { const s = read(); return `${s.w}x${s.h}`; });
  const [w, h] = key.split('x').map(Number);
  return { w, h };
};
/** the tabs' size on the Page's edge; `board`: a Board's own two squares */
export const useEdgeSquare = (board = false): { w: number; h: number } => useSquare(board ? nowBoard : now);

/** Beside something (a Board, the Workshop) a Page's two menus are out of sight (styles/23-reorg-back.css): their keys do nothing there, or they would open one nobody sees (Fable, Dec 25). */
export const menusAway = (): boolean => !!document.querySelector('.desk-frame-stage[data-split]');
