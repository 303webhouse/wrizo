// THE COUNT UNDER THE PAGE IS A DOOR (FIX; the menu review's piece E, Fable, Dec 25, 1:43 am: the session goal and timer are Settings' Session; "one door where she looks for it: a press on the count under the
// Page opens that fold"). The ask is held in memory until the fold that answers it is mounted; nothing is kept.
export const OPEN_SESSION = 'wz-open-session';
let asked = false;
export function openSession(): void { asked = true; window.dispatchEvent(new Event(OPEN_SESSION)); }
export function takeSessionAsk(): boolean { const was = asked; asked = false; return was; }

// The page's own column runs down over the count in several layouts (the count was drawing only, until now), and takes the press: a press on the column itself, never on anything of hers inside it, that falls
// on a count is a press on the count.
export function watchSessionDoor(): () => void {
  const press = (e: MouseEvent): void => {
    const t = e.target as Element | null;
    if (!t?.classList?.contains('mode-pagecol')) return;
    const on = [...document.querySelectorAll('[data-session-door]')].some((d) => { const r = d.getBoundingClientRect(); return r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    if (on) openSession();
  };
  document.addEventListener('click', press);
  return () => document.removeEventListener('click', press);
}

/** What a count under the Page wears to be that door, for a finger or a pointer. It is a second way only (Settings, Session, is the first, and the keyboard's), so it takes no place among the page's controls. */
export const sessionDoor = (name: string) => ({ 'data-session-door': '', title: name, onClick: () => openSession() });
