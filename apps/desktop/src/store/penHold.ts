// PEN DISCIPLINE, AND A FINGER STILL SCROLLS HER WORDS (the tablet walk, Dec 25). `touch-action: none` on a field of hers stops a finger's swipe as surely as a pen's: on a tablet a long Page could be
// scrolled only by its thin margins. So on a screen fingers touch, the field lets a finger pan and zoom, and while a pen is near every field is as it was (I0, touch-action none): a pen hovers before it
// lands, and once it has been gone about a second the fingers have her words again (Fable, Dec 25, 8:55 pm: held for the whole sitting, a tablet with a pen could not be scrolled again until the app was
// shut). A pen that lands unannounced is held at its own touchstart. handwriting="false" and each field's own pen handlers stand as they were. Nothing is saved.
const GONE_MS = 1000;
const fields = new Set<HTMLElement>();
let penNear = false, going = 0;
const fingers = (): boolean => typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches;
const rest = (el: HTMLElement): void => { el.style.touchAction = !penNear && fingers() ? 'manipulation' : 'none'; };
const near = (on: boolean): void => { if (on !== penNear) { penNear = on; fields.forEach(rest); } };
const came = (e: PointerEvent): void => { if (e.pointerType !== 'pen') return; window.clearTimeout(going); near(true); };
// a pen crossing from one thing to another is "out" of the first and at once "over" the next, which takes the wait back
const left = (e: PointerEvent): void => { if (e.pointerType !== 'pen') return; window.clearTimeout(going); going = window.setTimeout(() => near(false), GONE_MS); };
if (typeof window !== 'undefined') {
  for (const k of ['pointerover', 'pointerdown'] as const) window.addEventListener(k, came, true);
  for (const k of ['pointerout', 'pointercancel'] as const) window.addEventListener(k, left, true);
}

/** Set a writing field's touch-action, and hold a pen that touches it. Returns the undoing. */
export function penField(el: HTMLElement): () => void {
  let pen = false;
  const down = (e: PointerEvent) => { pen = e.pointerType === 'pen'; };
  const start = (e: TouchEvent) => { if (pen && e.cancelable) e.preventDefault(); };
  fields.add(el);
  rest(el);
  el.addEventListener('pointerdown', down, true);
  el.addEventListener('touchstart', start, { passive: false });
  return () => { fields.delete(el); el.removeEventListener('pointerdown', down, true); el.removeEventListener('touchstart', start); };
}
