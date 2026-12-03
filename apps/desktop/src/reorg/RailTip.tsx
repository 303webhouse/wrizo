import { useEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';

// WITH RAIL NAMES OFF (D8), a name comes out beside the rail while a pointer or the keyboard's focus rests on its icon. It is a drawing only (the button already carries its name for a screen
// reader), laid over the room: it takes no press and moves nothing. A press, Escape or any typing takes it away. It is portalled to <body> so the rail's own clipping cannot cut it.
const ITEMS = '.wz-reorg-where-item, .wz-reorg-doors > .wz-strip-item, .wz-strip-foot .wz-strip-item';

export function RailTip({ rail }: { rail: RefObject<HTMLDivElement> }) {
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const itemOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>(ITEMS) : null);
    const show = (item: HTMLElement) => {
      const text = item.dataset.railWord;
      if (!text) return;
      const r = item.getBoundingClientRect();
      setTip({ text, left: Math.round(el.getBoundingClientRect().right + 6), top: Math.round(r.top + r.height / 2) });
    };
    const hide = () => setTip(null);
    const over = (e: PointerEvent) => { const i = e.pointerType === 'touch' ? null : itemOf(e.target); if (i) show(i); };
    const out = (e: PointerEvent) => { const from = itemOf(e.target); if (from && itemOf(e.relatedTarget) !== from) hide(); };
    const focus = (e: FocusEvent) => { const i = itemOf(e.target); if (i && i.matches(':focus-visible')) show(i); else hide(); };
    const key = (e: KeyboardEvent) => { if (e.key !== 'Tab' && e.key !== 'Shift') hide(); };
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerout', out);
    el.addEventListener('pointerdown', hide);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', hide);
    window.addEventListener('keydown', key, true);
    return () => {
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerout', out);
      el.removeEventListener('pointerdown', hide);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', hide);
      window.removeEventListener('keydown', key, true);
    };
  }, [rail]);
  return tip ? createPortal(<span className="wz-rail-tip" data-rail-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null;
}
