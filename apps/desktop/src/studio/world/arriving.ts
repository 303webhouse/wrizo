// SHE HAS JUST COME IN: THE WORLD ROOM'S ARRIVAL (NOMAD, for every theme; Fable, Dec 23, 9:22 pm; the World room brief, section 3: "once, under a second, her Cards readable and pressable from the first frame, gone at
// her first key or click. Never with Minimal on, never with reduced motion"). This says only WHEN. It writes one word on the room, and each theme draws its own arrival in its own sheet, under [data-arriving='go']:
//   data-arriving="wait"  she is in, everything is there and can be pressed, and the land's picture is still being drawn (the first time it takes a second or more)
//   data-arriving="go"    the arrival, for ARRIVAL_MS. With `data-waited` where she has already seen the names on the map: those must not go away to come again
//   (nothing)             it is over, or it never was: at her first key, press or wheel, when she leaves, when a picture took longer than WAIT_MS, with Minimal or reduced motion on, and beside a Page
// One timer and one watcher at most, both gone when it is over. Nothing here is saved, and nothing here knows a theme.
import { useLayoutEffect } from 'react';
import { prefersReducedMotion } from '../../store/ambianceDial';
import { distractionFree } from '../../store/flourish';

export const ARRIVAL_MS = 960, WAIT_MS = 2500;
const HERS = ['keydown', 'pointerdown', 'wheel'] as const;

/** `picture`: what in the room shows that the land is drawn; null where the map has no land. Gives back the way to end it. */
export function arrive(room: HTMLElement, picture: string | null): () => void {
  if (prefersReducedMotion() || distractionFree()) return () => {};
  let timer = 0, watch: MutationObserver | null = null;
  const end = () => {
    window.clearTimeout(timer);
    watch?.disconnect();
    for (const e of HERS) window.removeEventListener(e, end, true);
    room.removeAttribute('data-arriving');
    room.removeAttribute('data-waited');
  };
  const go = (waited: boolean) => {
    window.clearTimeout(timer);
    watch?.disconnect();
    room.toggleAttribute('data-waited', waited);
    room.setAttribute('data-arriving', 'go');
    timer = window.setTimeout(end, ARRIVAL_MS);
  };
  for (const e of HERS) window.addEventListener(e, end, { capture: true, passive: true });
  if (!picture) { go(false); return end; }
  room.setAttribute('data-arriving', 'wait');
  const from = performance.now();
  watch = new MutationObserver(() => { if (room.querySelector(picture)) go(performance.now() - from > 250); });
  watch.observe(room, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-painted', 'data-stands'] });   // today's drawing says painted, the new map (studio/atlas) says that its land stands
  timer = window.setTimeout(end, WAIT_MS);
  return end;
}

/** once for a room, when it stands on the screen */
export function useArriving(room: HTMLElement | null, { off, picture }: { off: boolean; picture: string | null }): void {
  useLayoutEffect(() => (room && !off ? arrive(room, picture) : undefined), [room]);   // eslint-disable-line react-hooks/exhaustive-deps
}
