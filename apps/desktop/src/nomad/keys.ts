import { openDrawerNow } from '../store/menusDrawers';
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

/** Open the Front (left) or the Back (right) menu. False when this surface has no such menu. */
export function openMenu(side: Side): boolean {
  return openDrawerNow(side === 'left' ? 'tools' : 'tutor');
}

/** Which menu a right-click at this x asks for, given the page's left and right edges: left of it the Front menu, right of it the Back menu, on the page nothing. */
export function sideOfClick(x: number, pageLeft: number, pageRight: number): Side | null {
  if (x < pageLeft) return 'left';
  if (x > pageRight) return 'right';
  return null;
}

// what is NOT ground: the page, the rails and menus, a row or card (POLISH's app-wide right-click menu is theirs), a field, a button, a link. A kept star (S4d) is part of the sky, so it is ground.
const NOT_GROUND = '.mode-page, .desk-frame-strip, .wz-sliver, .wz-tutor-panel, .wz-cascade-panel, .wz-reorg-rail, .nomad-door, input, textarea, select, button:not(.nomad-kept-star), a, [contenteditable], [role=menu], [role=dialog], [role=row], .wz-row, .board-card, .board-canvas-wrap';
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
  if (openMenu(side)) e.preventDefault();
}

function onContext(e: MouseEvent): void {
  if (document.documentElement.getAttribute('data-theme') !== 'nomad') return;
  const t = e.target as Element | null;
  if (!isGround(t)) return;
  const page = document.querySelector('.mode-page');
  if (!page) return;
  const r = page.getBoundingClientRect();
  const side = sideOfClick(e.clientX, r.left, r.right);
  if (side && openMenu(side)) e.preventDefault();   // nothing opened (no such menu here): the browser's own menu stays
}

let started = false;
/** Called once by mount.tsx. */
export function initKeys(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  window.addEventListener('keydown', onKey);
  document.addEventListener('contextmenu', onContext);
}
