import { useEffect, useMemo, useRef, type PointerEvent } from 'react';

// WHERE SHE IS GOING (Fable, Jan 1, 2027). In a gallery the tile she points at stands large at the right, with its Start; on her way there she crosses other tiles, and the last one she crossed took the place of the one she meant. So a tile she comes
// into while her hand is going right waits until the hand slows, turns or rests. A finger and a pen are not made to wait, and nothing is kept.
const REST = 140;
export interface Aim<T> { onMove: (e: PointerEvent) => void; enter: (e: PointerEvent, x: T) => void; leave: () => void }
export function useAim<T>(show: (x: T) => void): Aim<T> {
  const go = useRef(show); go.current = show;
  const last = useRef({ x: 0, y: 0 }), held = useRef<{ x: T } | null>(null), timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useMemo(() => {
    const stepOf = (e: PointerEvent) => { const l = last.current, dx = e.clientX - l.x, dy = e.clientY - l.y; last.current = { x: e.clientX, y: e.clientY }; return { dx, dy, right: e.pointerType === 'mouse' && dx > 2 && Math.abs(dy) < dx * 0.9 }; };
    const now = () => { window.clearTimeout(timer.current); const h = held.current; held.current = null; if (h) go.current(h.x); };
    const wait = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(now, REST); };
    return {
      onMove: (e) => { const s = stepOf(e); if (!held.current || (!s.dx && !s.dy)) return; if (s.right) wait(); else now(); },
      enter: (e, x) => { const s = stepOf(e); held.current = { x }; if (s.right) wait(); else now(); },
      leave: () => { held.current = null; window.clearTimeout(timer.current); },
    };
  }, []);
}
