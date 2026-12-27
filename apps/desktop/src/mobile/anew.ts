// THE ONE SWITCH OF THE NEW PHONE (MOBILE-B).
import { TWO } from './panes';

/** THE NEW PHONE IS THE PHONE (Fable, Dec 27, 4:41 am: `?anew` comes off in L130). `?anew=0` in the address keeps the old frame: the tablet's two panes stand on it, and the checks that read it ask for it. */
export const ANEW_ON = true;
export const anewOn = (): boolean => !/[?&]anew=0(&|$)/.test(window.location.search) && (ANEW_ON || /[?&]anew(&|=|$)/.test(window.location.search));
/** The new phone as she sees it now: not on a tablet's two panes, which keep the old frame. */
export const anewHere = (): boolean => anewOn() && !window.matchMedia(TWO).matches;
