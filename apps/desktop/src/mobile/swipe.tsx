// MOVING (MOBILE-B; Fable's phone brief, Dec 26, section 4): a long pull moves her. On the Note: right to the Note before, left to the one after (past the newest, a blank one), up to her last Page,
// down to her last Board; on that Page down comes back, on that Board up. Half the screen across, three tenths of it up or down; the next surface follows her finger; let go early and it slides back.
// Up and down only from the end of what scrolls. Never from the row, the top line, the keyboard's row or a list; the outer 20 px of both sides are the phone's own Back. While Draw is lit one finger
// draws and two move. A pen never moves anything.
// THE ROOM STANDS STILL (Fable, Dec 27, 12:45 am): the sheet she leaves and the sheet that comes move together, as two on one strip, neither with a ground of its own. The room is everything outside
// #mc-main (the body's color, its fixed layers: the sky and the sand); what moves is #mc-main's own, and never the drawing row, which stays where her thumb is.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export interface SwipeTo { peek: ReactNode; go: () => void }
export type SwipeTarget = (axis: 'x' | 'y', sign: 1 | -1) => SwipeTo | null;

const START = 7;        // px before a direction is read
const ACROSS = 0.5;     // of the screen's width
const UPDOWN = 0.3;     // of its height
const FINISH = 190;     // ms
const EDGE = 20;        // the phone's own Back
const AFTER_PEN = 700;  // ms: a hand that rests while she writes with a pen is not a swipe
const MOVES = '#mc-main > :not(.mc-note-screen), #mc-main > .mc-note-screen > :not(.mc-draw)';
const NOT_FROM = '.mc-row4, .mc-list4, .mc-head, .mc-top, .mc-draw, .mc-open, .mc-fog, ul:not(.mc-wall), ol, input, select, a, [role="dialog"], [role="menu"]';
// a button stops a pull, save one inside her Page or her Board (Fable, Dec 27: a short Page is mostly its Write at the End): a tap stays a tap, and a pull is no tap
const HELD = (at: HTMLElement): boolean => !!at.closest(NOT_FROM) || (!!at.closest('button') && !at.closest('#mc-main .mc-reading, #mc-main .mc-boardroom, #mc-main .mc-boardcards'));

type Pull = { x: number; y: number; fingers: number; top: boolean; end: boolean; axis: '' | 'x' | 'y'; sign: 1 | -1; d: number; to: SwipeTo | null };

export function useSwipe(on: boolean, drawing: boolean, target: SwipeTarget): ReactNode {
  const [shown, setShown] = useState<{ axis: 'x' | 'y'; sign: 1 | -1; peek: ReactNode } | null>(null);
  const layer = useRef<HTMLDivElement | null>(null);
  const pull = useRef<Pull | null>(null);
  const now = useRef({ drawing, target });
  now.current = { drawing, target };
  const span = (axis: 'x' | 'y'): number => (axis === 'x' ? window.innerWidth : window.innerHeight);
  const moving = useRef<HTMLElement[]>([]);
  const shift = (axis: 'x' | 'y', by: number): string => `translate${axis === 'x' ? 'X' : 'Y'}(${by}px)`;
  const place = () => {
    const p = pull.current, el = layer.current;
    if (!p?.axis) return;
    if (el) el.style.transform = shift(p.axis, p.d - p.sign * span(p.axis));
    for (const m of moving.current) m.style.transform = shift(p.axis, p.d);
  };
  const rest = () => {
    for (const m of moving.current) { m.style.transform = ''; m.style.transition = ''; }
    moving.current = [];
    document.documentElement.classList.remove('mc-pulling');
  };
  useLayoutEffect(place);
  useEffect(() => {
    if (!on) return;
    let pen = 0, busy = false;
    const penned = (e: PointerEvent) => { if (e.pointerType === 'pen') { pen = Date.now(); if (busy) return; pull.current = null; rest(); setShown(null); } };
    const mid = (e: TouchEvent) => {
      const all = [...e.touches];
      return { x: all.reduce((a, f) => a + f.clientX, 0) / all.length, y: all.reduce((a, f) => a + f.clientY, 0) / all.length };
    };
    const start = (e: TouchEvent) => {
      if (busy) return;
      const n = e.touches.length, at = e.target as HTMLElement;
      pull.current = null;
      rest();
      setShown(null);
      if (Date.now() - pen < AFTER_PEN || n > 2 || (now.current.drawing ? n !== 2 : n !== 1)) return;
      if (HELD(at) || [...e.touches].some((f) => f.clientX < EDGE || f.clientX > window.innerWidth - EDGE)) return;
      if (document.querySelector('[data-open-panel], .mc-list4, [role="dialog"]')) return;   // something lies over the screen
      const page = document.documentElement;
      pull.current = { ...mid(e), fingers: n, top: window.scrollY <= 1, end: window.innerHeight + window.scrollY >= page.scrollHeight - 2, axis: '', sign: 1, d: 0, to: null };
    };
    const move = (e: TouchEvent) => {
      const p = pull.current;
      if (!p || busy || e.touches.length !== p.fingers) return;
      const m = mid(e), dx = m.x - p.x, dy = m.y - p.y;
      if (!p.axis) {
        if (Math.hypot(dx, dy) < START) return;
        const axis = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'x' : 'y', sign = (axis === 'x' ? dx : dy) > 0 ? 1 : -1;
        // up and down only from the end of what scrolls, and never while the keyboard is up (a focused field with the keyboard not raised, as on a fresh Note, is not typing)
        const field = /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName ?? '') || !!(document.activeElement as HTMLElement | null)?.isContentEditable;
        const typing = field && (window.visualViewport?.height ?? window.innerHeight) < window.screen.height * 0.7;
        const to = axis === 'y' && (typing || !(sign > 0 ? p.top : p.end)) ? null : now.current.target(axis, sign);
        if (!to) { pull.current = null; return; }
        p.axis = axis; p.sign = sign; p.to = to;
        moving.current = [...document.querySelectorAll<HTMLElement>(MOVES)];
        document.documentElement.classList.add('mc-pulling');
        setShown({ axis, sign, peek: to.peek });
      }
      const d = p.axis === 'x' ? dx : dy;
      p.d = Math.sign(d) === p.sign ? d : 0;
      if (e.cancelable) e.preventDefault();
      place();
    };
    const up = (e: TouchEvent) => {
      const p = pull.current;
      if (!p || busy) return;
      pull.current = null;
      if (!p.axis) return;
      const el = layer.current, yes = e.type !== 'touchcancel' && Math.abs(p.d) >= (p.axis === 'x' ? ACROSS : UPDOWN) * span(p.axis);
      const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : FINISH;
      busy = true;
      const slide = (m: HTMLElement, to: string) => { m.style.transition = `transform ${ms}ms ease-out`; m.style.transform = to; };
      if (el) slide(el, yes ? 'none' : shift(p.axis, -p.sign * span(p.axis)));
      for (const m of moving.current) slide(m, yes ? shift(p.axis, p.sign * span(p.axis)) : 'none');
      window.setTimeout(() => {
        if (yes) { (document.activeElement as HTMLElement | null)?.blur?.(); p.to!.go(); window.scrollTo(0, 0); }
        else rest();
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => { rest(); setShown(null); busy = false; }));
      }, ms);
    };
    document.addEventListener('pointerdown', penned, true);
    document.addEventListener('pointerup', penned, true);
    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchmove', move, { passive: false });
    document.addEventListener('touchend', up);
    document.addEventListener('touchcancel', up);
    return () => {
      document.removeEventListener('pointerdown', penned, true);
      document.removeEventListener('pointerup', penned, true);
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchmove', move);
      document.removeEventListener('touchend', up);
      document.removeEventListener('touchcancel', up);
      pull.current = null;
      rest();
      setShown(null);
    };
  }, [on]);   // eslint-disable-line react-hooks/exhaustive-deps -- the rest is read through refs
  return shown ? <div className="mc-peek" data-peek={`${shown.axis}${shown.sign}`} ref={layer} aria-hidden="true">{shown.peek}</div> : null;
}
