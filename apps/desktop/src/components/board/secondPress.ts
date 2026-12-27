// THE SECOND PRESS OF A DOUBLE CLICK (Fable, Dec 26, the walk of L127). One press on an empty Board makes a Card and opens it in the middle of the window; who presses twice, as other apps taught her to, then pressed on whatever lay there by that time (Kind, Write This, the ground
// that shuts it), and the words she typed next were lost. A second press at the same place and at once belongs to the first: it does nothing in what the first one opened.
let last = { x: 0, y: 0, t: -1e9 };
if (typeof window !== 'undefined') window.addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY, t: e.timeStamp }; }, { capture: true, passive: true });
const KINDS = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'] as const;

/** Called by what a press has just opened; what comes back takes it off again. */
export function takeSecondPress(): () => void {
  const by = last; let hers = false;
  if (performance.now() - by.t > 1000) return () => undefined;
  const hear = (e: Event): void => {
    const m = e as MouseEvent; if (e.type === 'pointerdown') hers = e.timeStamp - by.t < 500 && Math.hypot(m.clientX - by.x, m.clientY - by.y) < 8;
    if (hers) { e.preventDefault(); e.stopImmediatePropagation(); }
  };
  KINDS.forEach((k) => window.addEventListener(k, hear, true));
  const off = (): void => KINDS.forEach((k) => window.removeEventListener(k, hear, true)), t = window.setTimeout(off, 1200);
  return () => { window.clearTimeout(t); off(); };
}
