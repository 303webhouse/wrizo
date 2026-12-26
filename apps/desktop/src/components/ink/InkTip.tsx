import { useEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';

// EVERY PICTURE IN THE INK TAB NAMES ITSELF (Nick's rule, Dec 4): while a pointer or the keyboard's focus rests on a control marked data-tip, its name stands under it (above it, at the foot of the
// window). It is a drawing only, in the rail's own pop-up look (the button carries its name for a screen reader): it takes no press and moves nothing. A press, Escape or typing takes it away.
// Portalled to <body> so the drawer's own clipping cannot cut it.
// `beside`: on an upright strip its name stands to its right, as on the rail; under it, it lay over the next one down (Fable, Dec 25).
export function InkTip({ root, beside = false }: { root: RefObject<HTMLElement>; beside?: boolean }) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number; above: boolean } | null>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let on: HTMLElement | null = null;
    const itemOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-tip]') : null);
    const show = (item: HTMLElement) => {
      on = item;
      const text = item.dataset.tip;
      if (!text) return;
      const r = item.getBoundingClientRect();
      if (beside) { setTip({ text, x: Math.round(r.right + 8), y: Math.round(r.top + r.height / 2), above: false }); return; }
      const above = r.bottom + 36 > window.innerHeight;
      setTip({ text, x: Math.round(r.left + r.width / 2), y: Math.round(above ? r.top - 6 : r.bottom + 6), above });
    };
    const hide = () => { on = null; setTip(null); };
    const over = (e: PointerEvent) => { const i = e.pointerType === 'touch' ? null : itemOf(e.target); if (i) show(i); };
    const out = (e: PointerEvent) => { const from = itemOf(e.target); if (from && itemOf(e.relatedTarget) !== from) hide(); };
    const focus = (e: FocusEvent) => { const i = itemOf(e.target); if (i && i.matches(':focus-visible')) show(i); else hide(); };
    // Space and Enter press the control that holds the focus: the name stays; anything else but Tab takes it away
    const key = (e: KeyboardEvent) => { if (!['Tab', 'Shift', ' ', 'Enter'].includes(e.key)) hide(); };
    // a control that is gone (its row folded, its line left the face) takes its name with it
    const gone = new MutationObserver(() => { if (on && !on.isConnected) hide(); });
    gone.observe(el, { childList: true, subtree: true });
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerout', out);
    el.addEventListener('pointerdown', hide);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', hide);
    window.addEventListener('keydown', key, true);
    window.addEventListener('scroll', hide, true);
    return () => {
      gone.disconnect();
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerout', out);
      el.removeEventListener('pointerdown', hide);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', hide);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', hide, true);
    };
  }, [root, beside]);
  return tip ? createPortal(<span className="wz-rail-tip wz-ink-pop" data-ink-pop="" data-above={tip.above ? '' : undefined} data-beside={beside ? '' : undefined} aria-hidden="true" style={{ left: tip.x, top: tip.y }}>{tip.text}</span>, document.body) : null;
}
