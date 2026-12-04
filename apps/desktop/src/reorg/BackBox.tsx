import { useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type Ref } from 'react';
import { useNavigate } from 'react-router-dom';
import { getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { useDeskLexicon } from '../store/deskLexicon';
import { placesBut } from '../store/lastPlaces';
import { entryName } from './pins';

// The mark is a curved return arrow (Nick, Dec 3, 4:57 pm: "I meant a curved return arrow").
// THE BACK BOX (POLISH; Nick, Dec 2, note A2; Fable, Dec 2, 4:17 pm item 4: "the '‹ Back to …' text becomes one square box with a back arrow. Its hover names the place and offers 'Last places':
// the last three other places of this session. Nothing is saved."). The box does what the words did when pressed. The words stay inside it, undrawn, so a screen reader hears them as before.
// On hover or keyboard focus a card drops below it, over the room (it moves nothing): where the box goes, and, behind "Last places", up to three others to go to.
const MOST = 3;

export function BackBox({ words, name, here, hereName, to, onBack, leave, buttonRef, step, stepTitle, ariaLabel }: {
  /** what the chip said (still its content) */ words: string; /** where it goes */ name: string; here: string; hereName: string; to: string;
  onBack: () => void; /** her words saved before she goes elsewhere */ leave: () => void;
  buttonRef?: Ref<HTMLButtonElement>; step?: boolean; stepTitle?: string; ariaLabel?: string;
}) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const shut = () => { setOpen(false); setMore(false); };
  // the card hangs from the box's left edge, or from its right edge when that would carry it out of the window (the box stands at the end of the top row)
  const card = useRef<HTMLDivElement>(null);
  const [fromRight, setFromRight] = useState(false);
  const places = open ? placesBut(here, to).map((id) => getJournalEntry(id)).filter((e) => !!e && !e.deletedAt).slice(0, MOST) : [];
  useLayoutEffect(() => {
    if (!open || !card.current || !wrap.current) return;
    setFromRight(wrap.current.getBoundingClientRect().left + card.current.getBoundingClientRect().width > window.innerWidth - 8);
  }, [open, more, places.length]);
  const blur = (e: FocusEvent) => { if (!wrap.current?.contains(e.relatedTarget as Node)) shut(); };
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { e.stopPropagation(); shut(); } };
  return (
    <span className="wz-back-wrap" ref={wrap} onMouseEnter={() => setOpen(true)} onMouseLeave={() => { if (!wrap.current?.contains(document.activeElement)) shut(); }}
      onFocus={() => setOpen(true)} onBlur={blur} onKeyDown={key}>
      <button type="button" ref={buttonRef} className="btn-quiet wz-back-to-board wz-back-box" data-back-box="" data-return-chip={step ? 'step' : undefined} title={stepTitle} aria-label={ariaLabel}
        onClick={() => { shut(); onBack(); }}>
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 3 3 6.5 6.5 10" /><path d="M3 6.5h6.75a3.25 3.25 0 0 1 0 6.5H7" /></svg>
        <span className="wz-sr-only">{words}</span>
      </button>
      {open && (
        <div ref={card} className={`wz-back-tip${fromRight ? ' is-right' : ''}`} data-back-tip="">
          <div className="wz-back-tip-name">{t('backBoxTo').replace('{name}', () => name)}</div>
          {places.length > 0 && (
            <>
              <button type="button" className="wz-back-tip-more" data-back-last="" aria-expanded={more} onClick={() => setMore((m) => !m)}>
                <span>{t('backBoxLast')}</span><span aria-hidden="true">{more ? '▾' : '▸'}</span>
              </button>
              {more && (
                <ul className="wz-back-tip-list">
                  {places.map((e) => (
                    <li key={e!.id}><button type="button" data-back-place={e!.id} onClick={() => { shut(); leave(); navigate(routeForEntry(e!), { state: { fromBoardId: here, fromBoardTitle: hereName } }); }}>{entryName(e, t('reorgUntitled'))}</button></li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      )}
    </span>
  );
}
