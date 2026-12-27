import { setPageOverride } from '../store/themePrefs';
import { onTurn, roomOver, turnBack } from './turn';

// NOMAD'S ROOM: day or night, from the clock unless she chose (the same <html data-room> every theme's Room row writes: light = Day, dark = Night, absent = Automatic; store/roomPref.ts
// keeps it on her account). data-nomad-room is the room in force, the one styles/nomad-v1.css reads: light = Nomad's day (the sand, the high horizon), dark = night (the fire, the low horizon).
// THE ROOM CHANGES ONLY WHILE SHE ISN'T WRITING (Machina's rule, and Fable's brief: nothing Nomad draws is on the typing path). It reads no key at all: <html data-wz-writing> is the app's own
// "she is writing" mark (components/useChromeDissolve), so the clock's change waits for that mark to leave, or for her to open a Page; a pick in the Room row is her own act and lands at once.
// Nomad has no paper, so the page's tone follows the room (setPageOverride): the Page row is not drawn in Nomad (components/ThemePicker.tsx).
export type Room = 'light' | 'dark';
export type Choice = 'clock' | Room;

export const DAY_START = 330;    // 05:30, minutes after midnight: where the day horizon's ramp begins (nomad/horizon.ts)
export const DAY_END = 1140;     // 19:00

export const choiceOf = (dataRoom: string | null): Choice => (dataRoom === 'light' || dataRoom === 'dark' ? dataRoom : 'clock');
export const clockRoom = (minutes: number): Room => { const m = ((minutes % 1440) + 1440) % 1440; return m >= DAY_START && m < DAY_END ? 'light' : 'dark'; };
/** The room Nomad's tile wears in the theme list: the room in force while Nomad is the theme, else the one her Room choice and the clock would give it. */
export const tileTone = (inForce: string | null, dataRoom: string | null, minutes: number): Room => {
  if (inForce === 'light' || inForce === 'dark') return inForce;
  const c = choiceOf(dataRoom);
  return c === 'clock' ? clockRoom(minutes) : c;
};
const nowMinutes = (): number => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };

let onChange: (explicit: boolean) => void = () => {};

function apply(explicit: boolean): void {
  const root = document.documentElement;
  if (root.getAttribute('data-theme') !== 'nomad') return;
  const choice = choiceOf(root.getAttribute('data-room'));
  const want: Room = roomOver() ?? (choice === 'clock' ? clockRoom(nowMinutes()) : choice);   // her goals may have turned it, for this sitting (nomad/turn.ts)
  const cur = root.getAttribute('data-nomad-room');
  const writing = root.getAttribute('data-wz-writing') === 'true';
  const next: Room = cur !== 'light' && cur !== 'dark' ? want : explicit || cur === want ? want : writing ? (cur as Room) : want;
  if (cur !== next) { if (cur && roomOver() !== next) turnBack(); root.setAttribute('data-nomad-room', next); }
  setPageOverride(next);   // her words sit on the ground: the page's tone is the room's (a light room, a light page)
  onChange(explicit);
}

/** The panel's Room row: a choice ('clock' removes data-room, as every theme's row does). Lands at once. */
export function setRoom(c: Choice): void {
  const r = document.documentElement;
  turnBack();   // her own pick is the last word, also when it is the one that stood there: Automatic pressed on Automatic changes no mark, and the room her goals had turned stayed turned
  if (c === 'clock') r.removeAttribute('data-room'); else r.setAttribute('data-room', c);
  apply(true);
}

/** { choice, room }: the row's choice and the room in force. */
export function readRoom(): { choice: Choice; room: Room } {
  const r = document.documentElement;
  return { choice: choiceOf(r.getAttribute('data-room')), room: r.getAttribute('data-nomad-room') === 'light' ? 'light' : 'dark' };
}

/** Called by mount.tsx: resolves the room now, and watches the choice, the theme, her writing mark and the clock (every 30 s). `changed` hears every resolve. */
export function initRoom(changed: (explicit: boolean) => void): void {
  onChange = changed;
  apply(true);
  onTurn(() => apply(true));
  new MutationObserver((records) => {
    // her pick (data-room) lands at once; the theme arriving as Nomad resolves at once; her writing mark leaving lets a waiting change land
    const explicit = records.some((r) => r.attributeName === 'data-room' || r.attributeName === 'data-theme');
    if (records.some((r) => r.attributeName === 'data-room')) turnBack();   // her own pick is the last word
    apply(explicit);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-room', 'data-theme', 'data-wz-writing'] });
  setInterval(() => apply(false), 30000);
  // opening a Page is an act of departure, not writing: a waiting change lands (a page route is #/page/<id>)
  window.addEventListener('hashchange', () => { if (/^#\/page\//.test(location.hash)) apply(true); });
  document.addEventListener('visibilitychange', () => apply(false));
}
