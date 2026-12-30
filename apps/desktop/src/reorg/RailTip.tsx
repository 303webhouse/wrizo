import { useEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { ownWords } from '../nomad/wordsFact';

// WITH RAIL NAMES OFF (D8), a name comes out beside the rail while a pointer or the keyboard's focus rests on its icon. It is a drawing only (the button already carries its name for a screen
// reader), laid over the room: it takes no press and moves nothing. A mouse press, a lifted finger, Escape or any typing takes it away; a finger on the icon shows it while it rests there. It is portalled to <body> so the rail's own clipping cannot cut it.
const ITEMS = '.wz-reorg-where-item, .wz-reorg-doors > .wz-strip-item, .wz-strip-foot .wz-strip-item';

// On Arbor's diamonds (wood) a pin has no name beside it, so a pin's name comes out this way whether Rail names is on or off.
export function RailTip({ rail, doors = true, pins = false, wood = false }: { rail: RefObject<HTMLDivElement>; doors?: boolean; pins?: boolean; wood?: boolean }) {
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const named = [doors ? ITEMS : '', pins ? '.wz-reorg-pin' : ''].filter(Boolean).join(', ');
    const itemOf = (t: EventTarget | null) => (named && t instanceof Element ? t.closest<HTMLElement>(named) : null);
    const show = (item: HTMLElement) => {
      const text = item.dataset.railWord;
      if (!text || ownWords()) return;   // Nomad's marks have their words from nomad/markWords.ts
      const r = item.getBoundingClientRect();
      setTip({ text, left: Math.round(el.getBoundingClientRect().right + 6), top: Math.round(r.top + r.height / 2) });
      // opened by a key, a rail that slides out (Nomad's) hands the focus over on its way: the name is set right once it stands
      window.clearTimeout(settle);
      settle = window.setTimeout(() => { const q = item.getBoundingClientRect(); setTip((t) => (t && t.text === text && q.height > 0 ? { text, left: Math.round(el.getBoundingClientRect().right + 6), top: Math.round(q.top + q.height / 2) } : t)); }, 420);
    };
    let settle = 0;
    const hide = () => { window.clearTimeout(settle); setTip(null); };
    const over = (e: PointerEvent) => { const i = e.pointerType === 'touch' ? null : itemOf(e.target); if (i) show(i); };
    // a touch screen has no hover (Fable, Dec 13): the name shows while a finger is on the icon, and goes when it lifts or the press is taken over
    const down = (e: PointerEvent) => { const i = e.pointerType === 'touch' ? itemOf(e.target) : null; if (i) show(i); else hide(); };
    const out = (e: PointerEvent) => { const from = itemOf(e.target); if (from && itemOf(e.relatedTarget) !== from) hide(); };
    const focus = (e: FocusEvent) => { const i = itemOf(e.target); if (i && i.matches(':focus-visible')) show(i); else hide(); };
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerout', out);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', hide);
    el.addEventListener('pointercancel', hide);
    el.addEventListener('focusin', focus);
    el.addEventListener('focusout', hide);
    return () => {
      window.clearTimeout(settle);
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerout', out);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerup', hide);
      el.removeEventListener('pointercancel', hide);
      el.removeEventListener('focusin', focus);
      el.removeEventListener('focusout', hide);
    };
  }, [rail, doors, pins]);
  // typing takes a name back, and the rail listens for it only while a name is out: a key in her Page is none of its business the rest of the time
  const out = tip !== null;
  useEffect(() => {
    if (!out) return;
    const key = (e: KeyboardEvent) => { if (e.key !== 'Tab' && e.key !== 'Shift') setTip(null); };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [out]);
  return tip ? createPortal(<span className="wz-rail-tip" data-rail-tip="" data-wood={wood ? '' : undefined} aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null;
}
