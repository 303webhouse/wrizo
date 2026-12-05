import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// FEEDBACK'S SEND AND ADD ARE ICONS (Nick, Dec 4: icons before words). The word stays on the button, unseen, and is its spoken name; it comes out in the rail's small pop-up (.wz-rail-tip) above
// the button while a pointer or the keyboard's focus rests on it, also while the button is off. The pop-up is a drawing only: it takes no press and moves nothing.
const line = (paths: ReactNode) => (
  <svg className="wz-tutor-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths}</svg>
);
export const SendMark = line(<path d="M3.5 11.5L20 4l-5.5 16-3.5-6.5zM11 13.5L20 4" />);
export const PlusMark = line(<path d="M12 5v14M5 12h14" />);

export function IconButton({ className, word, icon, disabled, onClick }: { className: string; word: string; icon: ReactNode; disabled: boolean; onClick: () => void }) {
  const [tip, setTip] = useState<{ left: number; top: number } | null>(null);
  const show = (button: HTMLElement) => {
    const r = button.getBoundingClientRect();
    setTip({ left: Math.round(r.left + r.width / 2), top: Math.round(r.top - 6) });
  };
  const hide = () => setTip(null);
  // any other key (typing, Escape, a shortcut that shuts the panel under a resting pointer) takes it away, as the rail's does
  useEffect(() => {
    if (!tip) return;
    const key = (e: KeyboardEvent) => { if (e.key !== 'Tab' && e.key !== 'Shift') setTip(null); };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [tip]);
  return (
    <>
      <button type="button" className={className} aria-label={word} disabled={disabled} onClick={() => { hide(); onClick(); }}
        onPointerEnter={(e) => { if (e.pointerType !== 'touch') show(e.currentTarget); }} onPointerLeave={hide} onPointerDown={hide}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget); }} onBlur={hide}>
        {icon}
        <span className="wz-tutor-ico-word">{word}</span>
      </button>
      {tip ? createPortal(<span className="wz-rail-tip" data-above="" data-icon-tip="" aria-hidden="true" style={tip}>{word}</span>, document.body) : null}
    </>
  );
}
