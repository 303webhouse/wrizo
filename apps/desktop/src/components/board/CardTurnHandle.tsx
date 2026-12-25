import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import type { Box } from '../../types';
import { TURN_OUT, turnPlace } from '../../store/cardShape';
import type { BoardView } from '../../store/cardShape';
import { useBoardScale } from '../../flux3/boardZoom';

// NOMAD N3. The Board's own control, drawn by styles/nomad-board.css (.nomad-turn) and shown in Nomad alone (components/BoardEditor.tsx). It is here and not in src/nomad because it answers keys: nothing in src/nomad listens
// for one (nomad-s1.mjs P2), and this hears them only while it has the focus, never while she types.
/** What can be seen of the Board this stands on, looked at again when the Board scrolls, zooms or changes size. */
export function useBoardView(ref: RefObject<HTMLElement | null>): BoardView | null {
  const [view, setView] = useState<BoardView | null>(null), s = useBoardScale();
  useLayoutEffect(() => {
    const canvas = ref.current?.closest<HTMLElement>('.board-canvas'), wrap = canvas?.closest<HTMLElement>('.board-canvas-wrap');
    if (!canvas || !wrap) return undefined;
    const look = () => {
      const c = canvas.getBoundingClientRect(), w = wrap.getBoundingClientRect(), k = c.width / canvas.offsetWidth || 1, from = w.top + wrap.clientTop;
      const top = Math.round((from - c.top) / k), bottom = Math.round((Math.min(from + wrap.clientHeight, window.innerHeight) - c.top) / k);
      setView((was) => (was && was.top === top && was.bottom === bottom ? was : { top, bottom }));
    };
    look();
    const ro = new ResizeObserver(look); ro.observe(wrap); ro.observe(canvas);
    wrap.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { ro.disconnect(); wrap.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, [ref, s]);
  return view;
}
/** The same in screen px: her controls keep their size on the screen at every zoom (nomad-board.css), so their places are worked out there and handed back in the Board's own px. At 100% it is the view itself. */
export const onScreen = (view: BoardView | null, s: number): BoardView | null => (view ? { top: view.top * s, bottom: view.bottom * s } : null);

/** The handle that turns the selected Card: a small ring on a stem, where turnPlace puts it (above the top edge, below the foot, or over a Card taller than the window). The drag is useBoardGestures' own; the arrow keys turn it a degree at a time, fifteen with Shift. */
export function TurnHandle({ card, pageWidthPx, turn, label, onTurn }: { card: Box; pageWidthPx: number; turn: number; label: string; onTurn: (deg: number) => void }) {
  const ref = useRef<HTMLDivElement | null>(null), kept = useRef<number | null>(null), view = useBoardView(ref), s = useBoardScale();
  // a turn under way keeps the place it began on
  const at = kept.current !== null && ref.current?.closest<HTMLElement>('.board-canvas')?.dataset.turning === 'true' ? kept.current : turnPlace(card, pageWidthPx * s, onScreen(view, s)) / s;
  kept.current = at;
  const past = (card.h * pageWidthPx) / 2 + TURN_OUT / s, over = Math.abs(at) < past - 0.5 / s;
  const onKey = (e: KeyboardEvent) => {
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!way || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation();
    onTurn(turn + way * (e.shiftKey ? 15 : 1));
  };
  return (
    <div className="nomad-turn" role="slider" tabIndex={0} ref={ref} data-below={!over && at < 0 ? 'true' : undefined} data-over={over ? 'true' : undefined} style={over ? { top: `calc(50% - ${at + 16}px)`, bottom: 'auto' } : undefined} aria-label={label} title={label} aria-valuemin={-179} aria-valuemax={180} aria-valuenow={turn} aria-valuetext={`${turn}°`} onKeyDown={onKey} />
  );
}
