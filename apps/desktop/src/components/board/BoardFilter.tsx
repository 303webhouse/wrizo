import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { COLOUR_SLOTS, SLOT_WORD, slotLetter, type ColourSlot } from '../../reorg/colourSlots';
import { filtering, NO_FILTER, type BoardFilter } from '../../store/boardFilter';

// THE FILTER ROW (T5, N6-d1): a funnel at the Board's head opens one row - six colour tags, "no words yet", the count, Dim the Rest or Only Matches, and the way out. It stands in the room ABOVE the Board
// (40-board-filter.css), so nothing on the Board moves when it opens. Every control is an icon that names itself in the rail's small pop-up, under a pointer or the keyboard's focus.

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const FUNNEL = svg(<path d="M3 4h12l-4.7 5.5v4.8l-2.6-1.5V9.5z" />);
const NO_WORDS = svg(<path d="M5 3h8v12H5z" strokeDasharray="2 1.8" />);
const DIM = svg(<><path d="M3 3h5v5H3z" /><path d="M10 3h5v5h-5zM3 10h5v5H3zM10 10h5v5h-5z" opacity=".35" /></>);
const ONLY = svg(<path d="M3 5h5v5H3zM10 5h5v5h-5z" />);
const CLOSE = svg(<path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />);

export function BoardFilterRow({ open, onOpen, filter, onFilter, only, onOnly, matched, total, gathers }: {
  open: boolean; onOpen: (open: boolean) => void; filter: BoardFilter; onFilter: (f: BoardFilter) => void; only: boolean; onOnly: (only: boolean) => void; matched: number; total: number; gathers: boolean;   // Only Matches is the Open view's
}) {
  const { t } = useDeskLexicon();
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const names = (text: string) => ({
    'aria-label': text,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType !== 'touch') show(e.currentTarget, text); },
    onPointerLeave: () => setTip(null),
    onPointerDown: () => setTip(null),
    onFocus: (e: React.FocusEvent<HTMLElement>) => { if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget, text); },
    onBlur: () => setTip(null),
  });
  const show = (el: HTMLElement, text: string) => { const r = el.getBoundingClientRect(); setTip({ text, left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 6) }); };
  const colour = (s: ColourSlot) => onFilter({ ...filter, colours: filter.colours.includes(s) ? filter.colours.filter((c) => c !== s) : [...filter.colours, s] });
  const close = () => { setTip(null); onFilter(NO_FILTER); onOnly(false); onOpen(false); };
  const on = filtering(filter);
  return (
    <div className="board-filter" data-open={open ? 'true' : 'false'} onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); close(); } }}>
      <button type="button" className="board-filter-btn" data-filter-funnel="" aria-expanded={open} {...names(t('boardFilter'))} onClick={() => { setTip(null); if (open) close(); else onOpen(true); }}>{FUNNEL}</button>
      {open && (
        <>
          <span className="board-filter-group" role="group" aria-label={t('reorgColour')}>
            {COLOUR_SLOTS.map((s) => (
              <button key={s} type="button" className="board-filter-btn" data-filter-colour={s} aria-pressed={filter.colours.includes(s)} {...names(t(SLOT_WORD[s]))} onClick={() => colour(s)}>
                <span className="wz-back-tag" data-colour-slot={s} aria-hidden="true">{slotLetter(s)}</span>
              </button>
            ))}
          </span>
          <button type="button" className="board-filter-btn" data-filter-nowords="" aria-pressed={filter.noWords} {...names(t('boardFilterNoWords'))} onClick={() => onFilter({ ...filter, noWords: !filter.noWords })}>{NO_WORDS}</button>
          <span className="board-filter-end">
            {on && <span className="board-filter-count" role="status">{t('boardFilterCount').replace('{n}', String(matched)).replace('{m}', String(total))}</span>}
            {on && gathers && (
              <span className="board-filter-group" role="group" aria-label={t('boardFilter')}>
                <button type="button" className="board-filter-btn" data-filter-view="dim" aria-pressed={!only} {...names(t('boardFilterDim'))} onClick={() => onOnly(false)}>{DIM}</button>
                <button type="button" className="board-filter-btn" data-filter-view="only" aria-pressed={only} {...names(t('boardFilterOnly'))} onClick={() => onOnly(true)}>{ONLY}</button>
              </span>
            )}
            <button type="button" className="board-filter-btn" data-filter-close="" {...names(t('boardFilterClose'))} onClick={close}>{CLOSE}</button>
          </span>
        </>
      )}
      {tip ? createPortal(<span className="wz-rail-tip" data-below="" data-filter-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null}
    </div>
  );
}
