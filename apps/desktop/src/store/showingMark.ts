// HAND OVER'S MARK ON THE DEVICE (MOBILE-B; Fable, Dec 24, 4:14 pm). While her phone is in a reader's hands, a mark kept here says so: which Doc and which Sections, never the code. The phone app reads it before it
// draws anything, and the desk's front door reads it and goes back to the phone app. Keeping it is something new, so it waits on Nick's yes: the phone writes it only with its switch on (mobile/handOver.ts).
export const SHOWING_KEY = 'wz.showing';

// THE SWITCH, OPEN (Nick, Dec 24, 5:12 pm: the phone remembers that it is handed over and which Sections it shows, until she unlocks it; then the mark is gone; not who read, not when). The phone app and the desk's one
// door both read it.
export const HAND_OVER_ON = true;
export const handOverOn = (): boolean => HAND_OVER_ON || (window as unknown as { wrizoHandOver?: boolean }).wrizoHandOver === true;

export function showingKept(): string | null {
  try { return localStorage.getItem(SHOWING_KEY); } catch { return null; }
}
