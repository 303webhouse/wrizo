import { useEffect, useRef } from 'react';

// HER LETTERS NEVER GO NOWHERE (Fable, Dec 25). After Escape, or a press on a menu's tab, on the rail, on a mode, the keyboard stays on that button, and a button has no use for a letter: she wrote on, and nothing came. The first letter now takes her caret home to her words, where she left it, and is typed there.
// Only a letter, a figure or a mark, with no Ctrl or Alt: never Space, Enter, Tab or the arrows, which work the button she is on. Never where a letter means something (a field, a list that jumps to a letter), under a window that is open, on what stands beside her Page, or in the first run's drawing.
const DEAF = 'button, a[href], summary, [role="tab"], [role="button"], [role="switch"], [role="radio"], [role="checkbox"], input[type="checkbox"], input[type="radio"], input[type="button"], input[type="range"]';
const OWN = '[role="menu"], [role="listbox"], [role="tree"], [role="grid"], [role="combobox"], [role="dialog"], [aria-modal="true"], [contenteditable="true"]';
const OVER = '.wz-splash, [aria-modal="true"]';
const BESIDE = '.board-canvas-wrap, .wz-split-asset';   // a Board, or whatever stands beside her Page
const shows = (q: string): boolean => Array.from(document.querySelectorAll(q)).some((el) => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"]'));

/** A letter nobody would take: the keyboard is on nothing, or on something a letter means nothing to. */
export function isStray(e: KeyboardEvent, pressed: Element | null): boolean {
  if (e.defaultPrevented || e.isComposing || e.key.length !== 1 || e.key === ' ') return false;
  if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState('AltGraph')) return false;
  const on = document.activeElement;
  if (on && on !== document.body && (!on.matches(DEAF) || on.closest(OWN) || (on.hasAttribute('aria-haspopup') && on.getAttribute('aria-expanded') === 'true'))) return false;
  if (pressed?.isConnected && pressed.closest(BESIDE)) return false;
  return !shows(OVER);
}

/** `home` puts her caret back in her words, at once (the letter goes where the keyboard is when it is typed). */
export function useStrayLetters(home: () => void): void {
  const now = useRef(home);
  now.current = home;
  useEffect(() => {
    let pressed: Element | null = null;
    const press = (e: PointerEvent) => { pressed = e.target instanceof Element ? e.target : null; };
    const key = (e: KeyboardEvent) => { if (isStray(e, pressed)) now.current(); };
    window.addEventListener('pointerdown', press, true);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('pointerdown', press, true); window.removeEventListener('keydown', key); };
  }, []);
}
