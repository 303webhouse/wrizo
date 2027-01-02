import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { viewsFor } from '../store/walk';
import type { BoardKind, BoardView } from '../store/boardKind';
// FLUX3 S2 - the Stack's button, a mount point only: it exists under ?flux3=1 in Flux (src/flux3/FluxStack.tsx), and Show as is unchanged without it
import { FLUX3 } from '../flux3/flag';
import { FluxStackTab } from '../flux3/FluxStack';
import { setStackView } from '../flux3/stackView';

// Show As replaces the view tabs: icons, olive at rest, brass for the chosen view [ShowAs §1]. NOTHING GROWS UNDER A POINTER (Nick, Dec 4: the words that opened beside the
// icons moved them): the view's name comes out in the rail's small pop-up under its icon, while a pointer or the keyboard's focus rests on it. Flux's Stack too.

const WORD: Record<BoardView, DeskTermId> = {
  open: 'boardModeOpen', storyboard: 'boardModeStoryboard', outline: 'boardModeOutline', walk: 'boardModeWalk', flip: 'boardModeFlip', thumbnails: 'boardModeThumbs', table: 'boardModeTable', chart: 'viewLineage', web: 'boardModeWeb', time: 'boardViewTimeline',
};

/** what each is for, in a line (More) */
const SAYS: Record<BoardView, DeskTermId> = {
  open: 'viewSayBoard', storyboard: 'viewSayStory', outline: 'viewSayPlan', walk: 'viewSayWalk', flip: 'viewSayFlip', thumbnails: 'viewSayThumbs', table: 'viewSayTable', chart: 'viewSayFamily', web: 'viewSayWeb', time: 'viewSayTime',
};

const PATH: Record<BoardView, string> = {
  open: 'M3 3h5v5H3zM10 3h5v5h-5zM3 10h5v5H3zM10 10h5v5h-5z',
  storyboard: 'M3 3h3.2v12H3zM7.4 3h3.2v12H7.4zM11.8 3h3.2v12h-3.2z',
  outline: 'M3 4h12M6 9h9M6 14h9',
  walk: 'M4 3h10v12H4z',
  flip: 'M9 4.5C7.5 3.5 5 3.5 3 4v10c2-.5 4.5-.5 6 .5 1.5-1 4-1 6-.5V4c-2-.5-4.5-.5-6 .5zM9 4.5V14.5',
  thumbnails: 'M3 3h3.5v5H3zM7.3 3h3.5v5H7.3zM11.6 3H15v5h-3.4zM3 10h3.5v5H3zM7.3 10h3.5v5H7.3zM11.6 10H15v5h-3.4z',
  table: 'M3 3h12v12H3zM3 7h12M3 11h12M8 7v8',
  // three circles joined (the Wrizors' Lineage mark; Nick's defaults, Dec 22)
  chart: 'M9 2a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM4 12a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM14 12a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM8 5.7L5 12.3M10 5.7l3 6.6M6 14h6',
  // one dot in the middle and three about it, joined (the Web; the dots are filled below)
  web: 'M9 9.5L4 4.5M9 9.5L14.5 6M9 9.5L7.5 15M14.5 6L15 12.5M15 12.5L7.5 15',
  time: 'M2 9h14M5 9V5M9 9v4M13 9V5M3.5 3h3v2h-3zM7.5 13h3v2h-3zM11.5 3h3v2h-3z',
};

const WEB_DOTS = [[9, 9.5, 2], [4, 4.5, 1.4], [14.5, 6, 1.4], [15, 12.5, 1.2], [7.5, 15, 1.4]].map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`).join('');

export function ViewIcon({ view }: { view: BoardView }) {
  return (
    <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATH[view]} />{view === 'web' && <path fill="currentColor" d={WEB_DOTS} />}</svg>
  );
}

export function ShowAs({ kind, deck, narrow, table, chart, web, time, current, onPick, words }: { kind: BoardKind; deck: boolean; narrow: boolean; table?: boolean; chart?: boolean; web?: boolean; /** it holds events: her Timeline is a view of its own */ time?: boolean; current: BoardView; onPick: (view: BoardView) => void;
  /** the views as words, the daily ones in the row and the rest under More (the menu build brief, piece H); `extra` stands at the foot of More: the Board's own doors and its kind */ words?: { extra?: (close: () => void) => ReactNode; /** the word the Board's own canvas takes where it holds a land */ open?: 'map' | 'inside'; /** it holds a family: its chart stands in the row */ family?: boolean } }) {
  const { t } = useDeskLexicon();
  // a drawing only (the button carries its name for a screen reader), laid over the room: it takes no press and moves nothing. Portalled to <body> so no strip can cut it.
  const [tip, setTip] = useState<{ text: string; left: number; top: number } | null>(null);
  const showTip = (button: HTMLElement, text: string) => {
    const word = button.querySelector('.show-as-word');
    if (word && getComputedStyle(word).display !== 'none') return;   // a button that writes its word needs no pop-up
    const r = button.getBoundingClientRect();
    setTip({ text, left: Math.round(r.left + r.width / 2), top: Math.round(r.bottom + 6) });
  };
  const hideTip = () => setTip(null);
  const views: BoardView[] = [...viewsFor(kind, narrow, deck), ...(table ? ['table' as const] : []), ...(chart ? ['chart' as const] : []), ...(web ? ['web' as const] : []), ...(time ? ['time' as const] : [])];
  // More's list hangs from the body (the top row's own layer is under the Board): where it stands is read from its button when it opens
  const [more, setMore] = useState<{ left: number; top: number } | null>(null);
  const moreBtn = useRef<HTMLButtonElement>(null), moreMenu = useRef<HTMLDivElement>(null), byKey = useRef(false);   // opened by the keyboard, the list takes it (the walk with no mouse, Dec 25)
  useEffect(() => {
    if (!more) return;
    const stops = () => [...(moreMenu.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])];
    if (byKey.current) stops()[0]?.focus();
    const down = (e: PointerEvent) => { const n = e.target as Element; if (!moreMenu.current?.contains(n) && !moreBtn.current?.contains(n) && !n.closest?.('.wz-kind-menu')) setMore(null); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.wz-kind-menu')) { e.preventDefault(); e.stopPropagation(); setMore(null); moreBtn.current?.focus(); return; }
      const l = stops(), at = l.indexOf(document.activeElement as HTMLElement), way = e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey) ? -1 : e.key === 'ArrowDown' || e.key === 'Tab' ? 1 : 0;
      if (way && at >= 0) { e.preventDefault(); e.stopPropagation(); l[(at + way + l.length) % l.length]?.focus(); } };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('keydown', key, true); };
  }, [more]);
  if (words) {
    // a word stands only when the Board holds something for it (Fable, Dec 25, 1:58 am): a land names its canvas, events their line (Dec 26), a family its chart, and they stand first
    const named = words.open ? 'open' : null, family = words.family && views.includes('chart') ? 'chart' : null;
    const daily = [named, named ? null : time ? 'time' : null, family, named ? null : 'open', 'storyboard'].filter((v): v is BoardView => !!v && views.includes(v as BoardView)),
      // THE VIEW SHE IS IN SAYS ITS NAME (Nick, Dec 31: an Outline stood under the word "More"): one chosen from More stands in the row, beside it, for as long as it is shown
      front = views.includes(current) && !daily.includes(current) ? [...daily, current] : daily, rest = views.filter((v) => !front.includes(v));
    // one set of words in every look (Fable, Dec 25, 4:00 am): a look's own name for a view is not used here
    const said = (v: BoardView) => t(v === 'open' ? (words.open === 'map' ? 'boardViewMap' : words.open === 'inside' ? 'boardViewRooms' : 'boardViewCards') : v === 'time' ? 'boardViewTimeline' : v === 'chart' ? 'boardViewFamily'
      : v === 'storyboard' ? 'boardViewStoryboard' : v === 'outline' ? 'boardViewOutline' : v === 'walk' ? 'boardViewWalk' : v === 'table' ? 'boardViewTable' : v === 'web' ? 'boardViewWeb' : WORD[v]);
    // in More each view has its mark and says what it is for (Nick, Dec 31: its list was bare words)
    const one = (v: BoardView, line?: string) => (
      <button key={v} type="button" className="show-as-btn board-mode-tab" data-board-mode-tab={v} data-view={v} aria-pressed={v === current} onClick={(e) => { if (e.detail === 0 && moreMenu.current?.contains(e.currentTarget)) moreBtn.current?.focus(); setMore(null); setStackView({ on: false }); onPick(v); }}>{line && <ViewIcon view={v} />}<span className="show-as-word">{said(v)}</span>{line && <span className="wz-view-say">{line}</span>}</button>
    );
    return (
      <div className="show-as wz-view-words" role="group" aria-label={t('showAsLabel')}>
        {front.map((v) => one(v))}
        <button ref={moreBtn} type="button" className="show-as-btn board-mode-tab" data-board-more="" aria-haspopup="menu" aria-expanded={!!more} aria-pressed={rest.includes(current)}
          onClick={(e) => { byKey.current = e.detail === 0; const r = moreBtn.current!.getBoundingClientRect(); setMore(more ? null : { left: Math.min(r.left, window.innerWidth - 312), top: r.bottom + 6 }); }}><span className="show-as-word">{t('boardViewMore')}</span></button>
        {more && createPortal(<div ref={moreMenu} className="wz-view-words wz-view-menu" data-board-more-menu="" style={more}>{rest.map((v) => one(v, t(SAYS[v])))}{FLUX3 && kind === 'board' && views.includes('open') && <FluxStackTab line={t('viewSayStack')} current={current} onPick={(v) => { setMore(null); onPick(v); }} showTip={() => {}} hideTip={hideTip} />}{words.extra && <div className="wz-view-extra">{words.extra(() => setMore(null))}</div>}</div>, document.body)}
      </div>
    );
  }
  if (views.length < 2) return null;
  return (
    <div className="show-as" role="group" aria-label={t('showAsLabel')}>
      {views.map((v) => (
        <button key={v} type="button" className="show-as-btn board-mode-tab" data-board-mode-tab={v} data-view={v} aria-pressed={v === current} aria-label={t(WORD[v])} onClick={() => { hideTip(); onPick(v); }}
          onPointerEnter={(e) => { if (e.pointerType !== 'touch') showTip(e.currentTarget, t(WORD[v])); }} onPointerLeave={hideTip} onPointerDown={hideTip}
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) showTip(e.currentTarget, t(WORD[v])); }} onBlur={hideTip} onKeyDown={(e) => { if (e.key === 'Escape') hideTip(); }}>
          <ViewIcon view={v} />
          <span className="show-as-word">{t(WORD[v])}</span>
        </button>
      ))}
      {FLUX3 && kind === 'board' && views.includes('open') && <FluxStackTab current={current} onPick={onPick} showTip={showTip} hideTip={hideTip} />}
      {tip ? createPortal(<span className="wz-rail-tip" data-below="" data-view-tip="" aria-hidden="true" style={{ left: tip.left, top: tip.top }}>{tip.text}</span>, document.body) : null}
    </div>
  );
}
