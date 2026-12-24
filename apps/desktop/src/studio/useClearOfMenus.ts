import { useEffect, useState, type RefObject } from 'react';

// A TRAY THAT STANDS CLEAR OF AN OPEN SIDE MENU (TUTOR-B): the menus lie over the Board, so a tray laid along its foot begins where an open one ends. A shut menu keeps its width and is only slid away, so what
// counts is whether it says it is open. Measured again whenever the tray is drawn, and when a menu opens or shuts.
export function useClearOfMenus(tray: RefObject<HTMLElement>): { left: number; right: number } {
  const [covered, setCovered] = useState({ left: 0, right: 0 });
  useEffect(() => {
    const within = tray.current?.offsetParent;
    if (!within) return;
    const box = within.getBoundingClientRect();
    const by = (side: 'left' | 'right') => {
      const menu = document.querySelector(`.wz-drawer-slide--${side}`);
      if (!menu || menu.parentElement?.getAttribute('data-open') !== 'true') return 0;
      const m = menu.getBoundingClientRect();
      return Math.max(0, Math.round(side === 'left' ? m.right - box.left : box.right - m.left));
    };
    const next = { left: by('left'), right: by('right') };
    if (next.left !== covered.left || next.right !== covered.right) setCovered(next);
  });
  const [, again] = useState(0);
  useEffect(() => {
    const measure = () => again((n) => n + 1);
    const watch = new MutationObserver(measure);
    const menus = Array.from(document.querySelectorAll('.wz-drawer-slide--left, .wz-drawer-slide--right'));
    for (const menu of menus) {
      if (menu.parentElement) watch.observe(menu.parentElement, { attributes: true, attributeFilter: ['data-open'] });
      menu.addEventListener('transitionend', measure);   // it slides: where it ends is what counts
    }
    return () => { watch.disconnect(); for (const menu of menus) menu.removeEventListener('transitionend', measure); };
  }, []);
  return covered;
}
