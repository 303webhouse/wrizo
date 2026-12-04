import { useEffect, useRef } from 'react';

// THE FRONT MENU'S BAR (POLISH; Nick, Dec 3, 4:54 pm: "a scrollbar that sits outside of the Front menu edge that looks totally out of place"; Fable, 4:56 pm: "inside the menu, thin, in the theme's colours, or hidden
// until she scrolls"). The browser's own bar stands beside the menu's drawn box, so it is not drawn here (styles/36-front-bar.css). This thin mark stands inside the box, only while she scrolls. Nothing is pressed on it.
const STAYS = 900;

export function FrontBar() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const mark = ref.current;
    const panel = mark?.parentElement?.querySelector<HTMLElement>(':scope > .wz-sliver-panel');
    if (!mark || !panel) return;
    let timer = 0;
    const show = () => {
      const { scrollTop: at, scrollHeight: all, clientHeight: room } = panel;
      if (all <= room + 1) return;
      const tall = Math.max(24, (room * room) / all);
      // on the side the browser's bar stood: the left where the panel reads right to left, else the right
      const left = getComputedStyle(panel).direction === 'rtl' ? 3 : panel.offsetWidth - 6;
      mark.style.height = `${tall}px`;
      mark.style.top = `${panel.offsetTop + ((room - tall) * at) / (all - room)}px`;
      mark.style.left = `${panel.offsetLeft + left}px`;
      mark.dataset.on = '';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { delete mark.dataset.on; }, STAYS);
    };
    panel.addEventListener('scroll', show, { passive: true });
    return () => { panel.removeEventListener('scroll', show); window.clearTimeout(timer); };
  }, []);
  return <i ref={ref} className="wz-front-bar" aria-hidden="true" />;
}
