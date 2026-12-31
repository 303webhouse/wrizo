// MACHINA'S GOAL MOMENT (Fable, Dec 30; Nick, 5:26 pm: "there is no animation of any kind when a goal is hit": the strip under the page turned orange for a second, and nothing else). Her goal reached, a brass line leaves the strip and
// runs both ways round the page's edge, meets at the far side, holds with a soft light and goes. It is drawn once, over the page's own edge, and takes no press; with less motion asked for, the edge is simply brass for a moment.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';

export const EDGE_MS = 2500;

export function GoalEdge({ page, strip, still, onDone }: { page: RefObject<HTMLElement | null>; strip: RefObject<HTMLElement | null>; still: boolean; onDone: () => void }) {
  const [at, setAt] = useState<{ w: number; h: number; x: number; k: number; host: HTMLElement; left?: number; top?: number } | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  useLayoutEffect(() => {
    const p = page.current, from = strip.current?.getBoundingClientRect();
    if (!p) return;
    const starts = (box: DOMRect): number => (from && box.width ? Math.min(0.9, Math.max(0.1, (from.right - box.left) / box.width)) : 0.5);
    // Free Write's paper is the still sheet behind the zoomed page, which fades at its top and foot (machina2/sheet.ts): there the line runs round the sheet, over the page
    const sheet = p.closest('[data-zoom]') ? document.querySelector('.machina2-sheet')?.getBoundingClientRect() : undefined;
    if (sheet && sheet.width > 0) { setAt({ w: sheet.width, h: sheet.height, x: Math.round(starts(sheet) * sheet.width), k: 1, host: document.body, left: sheet.left, top: sheet.top }); return; }
    const box = p.getBoundingClientRect(), k = p.offsetWidth ? box.width / p.offsetWidth : 1;   // the page is painted larger or smaller than it is laid out
    setAt({ w: p.clientWidth, h: p.clientHeight, x: Math.round(starts(box) * p.clientWidth), k: k || 1, host: p });
  }, [page, strip]);
  useEffect(() => { const timer = window.setTimeout(() => done.current(), still ? 1600 : EDGE_MS); return () => window.clearTimeout(timer); }, [still]);
  if (!at) return null;
  const { w, h, x, k } = at, i = 1.5 / k, r = w - i, b = h - i, far = Math.min(r, Math.max(i, w - x));   // the two ways are as long as each other: they meet opposite where they began
  const ways = [`M${x} ${b}H${r}V${i}H${far}`, `M${x} ${b}H${i}V${i}H${far}`];
  return createPortal(
    <div className="machina-goal-edge" data-goal-edge="" data-still={still ? 'true' : undefined} aria-hidden="true"
      style={{ ['--edge-k' as string]: String(1 / k), width: w, height: h, ...(at.left === undefined ? {} : { position: 'fixed', left: at.left, top: at.top }) } as CSSProperties}>
      <i />
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{ways.map((d) => <path key={d} d={d} pathLength={1} />)}</svg>
    </div>,
    at.host,
  );
}
