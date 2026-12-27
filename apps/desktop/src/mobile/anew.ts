// THE ONE SWITCH OF THE NEW PHONE (MOBILE-B).
/** THE NEW PHONE (Fable, Dec 26, 6:51 pm: Nick said yes) is built piece by piece behind the old screens until it is whole. Turn this to true then. Until then `?anew` in the address shows it. */
export const ANEW_ON = false;
export const anewOn = (): boolean => ANEW_ON || /[?&]anew(&|=|$)/.test(window.location.search);
