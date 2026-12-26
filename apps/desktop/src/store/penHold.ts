// PEN DISCIPLINE, AND A FINGER STILL SCROLLS HER WORDS (the tablet walk, Dec 25). `touch-action: none` on a field of hers stops a finger's swipe as surely as a pen's: on a tablet a long Page could be
// scrolled only by its thin margins. So on a screen fingers touch, the field lets a finger pan and zoom, until a pen shows itself: a pen hovers before it lands, and from then every field is as it was
// (I0, touch-action none) for the sitting. A pen that lands unannounced is held at its own touchstart. handwriting="false" and each field's own pen handlers stand as they were. Nothing is saved.
const fields = new Set<HTMLElement>();
let penSeen = false;
const fingers = (): boolean => typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches;
const rest = (el: HTMLElement): void => { el.style.touchAction = !penSeen && fingers() ? 'manipulation' : 'none'; };
const note = (e: PointerEvent): void => { if (e.pointerType === 'pen' && !penSeen) { penSeen = true; fields.forEach(rest); } };
if (typeof window !== 'undefined') { window.addEventListener('pointerover', note, true); window.addEventListener('pointerdown', note, true); }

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
