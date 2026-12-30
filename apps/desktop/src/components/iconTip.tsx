import { useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ownWords } from '../nomad/wordsFact';

/** An icon button's name in the rail's small pop-up, under a resting pointer or the keyboard's focus: a drawing only (the button carries its name for a screen reader). Shared with Split Screen's Board (reorg/split).
 *  On an upright strip it stands BESIDE its button (`side`), as on the rail: under it, it lay over the next one down (Fable, Dec 25). */
export function useIconTip(side?: 'right' | 'left') {
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const hide = () => setTip(null);
  const show = (button: HTMLElement, text: string) => { if (ownWords()) return;   /* Nomad's marks have their words from nomad/markWords.ts, after two seconds */ const r = button.getBoundingClientRect(); setTip(side ? { text, left: Math.round(side === 'right' ? r.right + 8 : r.left - 8), top: Math.round(r.top + r.height / 2) } : { text, left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 6) }); };
  const names = (text: string) => ({
    'aria-label': text, 'data-mark-word': side ?? 'under',
    onPointerEnter: (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== 'touch') show(e.currentTarget, text); }, onPointerLeave: hide, onPointerDown: hide,
    onFocus: (e: FocusEvent<HTMLElement>) => { if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget, text); }, onBlur: hide, onKeyDown: (e: KeyboardEvent<HTMLElement>) => { if (e.key === 'Escape') hide(); },
  });
  return { hide, names, node: tip ? createPortal(<span className="wz-rail-tip" data-below={side ? undefined : ''} data-leftward={side === 'left' ? '' : undefined} data-view-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null };
}
