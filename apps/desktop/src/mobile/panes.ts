// THE TABLET'S TWO PANES (MOBILE-B; Fable, Dec 24, 7:15 pm: yes to the ten lines): a finger for a pointer and 700 px or more, the lists at the left and what she opened at the right, each with its own scroll. What
// scrolls is then the right pane, not the window: the few things that move the page ask here. Nothing of the layout is remembered.
import { useEffect, useState } from 'react';

// (by the screen's shorter side, not the window's width, so a phone held sideways stays a phone; the screen's size, so a tablet's keyboard changes nothing: Fable, Dec 27, 4:54 am)
export const TWO = '(pointer: coarse) and (min-width: 700px) and (min-device-width: 600px) and (min-device-height: 600px)';

export function useTwoPanes(): boolean {
  const [two, setTwo] = useState(() => window.matchMedia(TWO).matches);
  useEffect(() => {
    const m = window.matchMedia(TWO), on = () => setTwo(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return two;
}

const pane = (): HTMLElement | null => document.querySelector<HTMLElement>('.mc-right');
/** Where what she has open stands scrolled to, and how to move it: the right pane where there are two, else the window. */
export const scrolledTo = (): number => pane()?.scrollTop ?? window.scrollY;
export function scrollPageTo(y: number): void { const p = pane(); if (p) p.scrollTop = y; else window.scrollTo(0, y); }
export function scrollPageBy(dy: number): void { const p = pane(); if (p) p.scrollTop += dy; else window.scrollBy(0, dy); }
/** Installed on the phone or tablet (not a tab of its browser). */
export const installed = (): boolean => window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
