// THE SECOND PRESS OF A DOUBLE CLICK (Fable, Dec 26, the walk of L127). Many people press everything twice. The first press opened a window or a menu; the second, at the same place and at once, fell on whatever lay there by then: on the ground of the New window, of Search and of the
// Note Box, which shut them again before she had seen them; in a new Card on Kind, on Write This, which began a Page. A second press belongs to the first when it lands on another layer than the first did, or on the very thing that opens and shuts
// (New shut its own window again): then it does nothing. Anywhere else it is hers: a word she takes with two presses, a stepper pressed fast, a Card she opens with two. Heard once, for the whole app.
const SOON = 450, NEAR = 8;
const KINDS = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'] as const;
/** The nearest thing that lies over the rest: a dialog, a menu, whatever is fixed to the window; null for the page itself. */
function layerOf(t: EventTarget | null): Element | null {
  for (let e = t instanceof Element ? t : null; e && e !== document.body; e = e.parentElement) { const r = e.getAttribute('role'); if (r === 'dialog' || r === 'menu' || getComputedStyle(e).position === 'fixed') return e; }
  return null;
}
/** A thing that opens and shuts, or is on and off: pressed twice it would undo itself. */
const turns = (t: EventTarget | null): boolean => t instanceof Element && !!t.closest('[aria-haspopup], [aria-expanded], button[aria-pressed], [role="switch"]');
let last = { x: 0, y: 0, t: -1e9, layer: null as Element | null }, hers = false;   // `layer` is written down with the press: a moment later what was pressed may be gone

function hear(e: Event): void {
  if (!e.isTrusted) return;   // a press the app makes itself
  const m = e as PointerEvent;
  if (e.type === 'pointerdown') {
    const near = m.button === 0 && e.timeStamp - last.t < SOON && Math.hypot(m.clientX - last.x, m.clientY - last.y) < NEAR, layer = layerOf(e.target);
    hers = near && (layer !== last.layer || turns(e.target));
    if (hers) last.t = e.timeStamp;   // a third belongs to them too
    else last = { x: m.clientX, y: m.clientY, t: m.button === 0 ? e.timeStamp : -1e9, layer };
  }
  if (hers) { e.preventDefault(); e.stopImmediatePropagation(); }
}
export function hearSecondPress(): void { for (const k of KINDS) window.addEventListener(k, hear, true); }
