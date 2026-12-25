import type { KeyboardEvent } from 'react';

// THE COUNT UNDER THE PAGE IS A DOOR (FIX; the menu review's piece E, Fable, Dec 25, 1:43 am: the session goal and timer are Settings' Session; "one door where she looks for it: a press on the count under the
// Page opens that fold"). The ask is held in memory until the fold that answers it is mounted; nothing is kept.
export const OPEN_SESSION = 'wz-open-session';
let asked = false;
export function openSession(): void { asked = true; window.dispatchEvent(new Event(OPEN_SESSION)); }
export function takeSessionAsk(): boolean { const was = asked; asked = false; return was; }

/** What a count under the Page wears to be that door, for a finger, a pointer and the keyboard. */
export const sessionDoor = (name: string) => ({
  'data-session-door': '', role: 'button', tabIndex: 0, title: name,
  onClick: () => openSession(),
  onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSession(); } },
});
