// WHAT FOLDS (S2b): the rail into "Here" and the modes into the one she is in. The rail's fold is a mark on <html>; the modes' fold is the focus itself (styles/nomad-v1.css opens them while one of
// them holds it), so folding them is letting the focus go. No imports, no key, no frame loop.
export const HERE_ATTR = 'data-nomad-here';
export const SHUT_ATTR = 'data-nomad-modes-shut';

/** Fold both away. True when something was open: Esc then counts as used. */
export function foldAll(byKey = false): boolean {
  if (typeof document === 'undefined') return false;
  let used = false;
  const root = document.documentElement;
  if (root.getAttribute(HERE_ATTR) === 'open') { root.removeAttribute(HERE_ATTR); used = true; }
  const at = document.activeElement as HTMLElement | null;
  if (at && at.closest && at.closest('.desk-mode-strip, .wz-reorg-rail, .nomad-here') && root.hasAttribute('data-nomad-folds')) { at.blur(); used = true; }
  // N1c: the pointer resting on the modes also opens them (styles/nomad-v1.css); Esc (and only Esc: the rail's own leaving also folds, nomad/HereSign.tsx) shuts them under it too, until the pointer leaves them
  const strip = document.querySelector<HTMLElement>('.desk-mode-strip');
  if (strip && root.hasAttribute('data-nomad-folds') && byKey && strip.matches(':hover') && !strip.hasAttribute(SHUT_ATTR)) {
    strip.setAttribute(SHUT_ATTR, '');
    strip.addEventListener('pointerleave', () => strip.removeAttribute(SHUT_ATTR), { once: true });
    used = true;
  }
  document.querySelector('.wz-rail-tip[data-nomad-tip]')?.remove();   // a tab's name pop-up goes with them (nomad/tabTip.ts); it does not count as used
  return used;
}
