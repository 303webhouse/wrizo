import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';

/** An icon button's name in the rail's small pop-up, under a resting pointer or the keyboard's focus: a drawing only (the button carries its name for a screen reader). Shared with Split Screen's Board (reorg/split). */
export function useIconTip() {
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const hide = () => setTip(null);
  const show = (button: HTMLElement, text: string) => { const r = button.getBoundingClientRect(); setTip({ text, left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 6) }); };
  const names = (text: string) => ({
    'aria-label': text,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== 'touch') show(e.currentTarget, text); }, onPointerLeave: hide, onPointerDown: hide,
    onFocus: (e: FocusEvent<HTMLElement>) => { if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget, text); }, onBlur: hide, onKeyDown: (e: KeyboardEvent<HTMLElement>) => { if (e.key === 'Escape') hide(); },
  });
  return { hide, names, node: tip ? createPortal(<span className="wz-rail-tip" data-below="" data-view-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null };
}
