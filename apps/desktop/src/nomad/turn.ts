import { customValue } from '../store/themeCustom';
import { sinceALetter } from '../store/lastKey';
import { NEW_LAND } from './newLand';

// THE TURNING DAY (Nick, Dec 26, 6:02 pm: "It would be amazing if we offer a 'Transition' option for Nomad (and Arbor later, maybe) where every goal the writer hits starts to shift the day toward sunset or the night toward sunrise until at 5 goals, say?, the theme changes over to
// the other time of day"). Off until she turns it on in Customize Nomad. At each goal she reaches the light moves one step on (nomad/lights.ts); the fifth turns the room over, and the count begins again toward the other. How far it has gone is held for this sitting alone and
// written nowhere. It moves once what the goal brought has shown itself and gone (sky/NewSky.tsx, sky/walk/NewWalk.tsx), and never while she types.
export const STEPS = 5;
const AFTER = 5800;   // the brass outline, or the line along her walk, has been and gone
type Room = 'light' | 'dark';
const root = document.documentElement;
let step = 0;
let over: Room | null = null;
const tells = new Set<() => void>();
let turnRoom: (room: Room, set: () => void) => void = (_, set) => set();

export const transitionOn = (): boolean => NEW_LAND && customValue('nomad', 'transition') === 'on';
/** How far the light has moved from the hour's own: 0 to 4. */
export const stepNow = (): number => step;
/** The room her goals have turned it to, for this sitting; null while it is the clock's, or her own pick. */
export const roomOver = (): Room | null => over;
export const onTurn = (fn: () => void): (() => void) => { tells.add(fn); return () => { tells.delete(fn); }; };
/** The land's hand on it: it has the other room painted before the room turns, so that the two can cross (duneRoom.ts). */
export const turnsBy = (fn: typeof turnRoom): void => { turnRoom = fn; };

const say = (): void => { if (step) root.setAttribute('data-nomad-step', String(step)); else root.removeAttribute('data-nomad-step'); tells.forEach((fn) => fn()); };
// what a goal brought still shows itself: the brass outline, or a walk that waits for its line (she wrote on at her goal, and it comes when she rests)
const showing = (): boolean => !!document.querySelector('.nomad-prints[data-ends], .nomad-lines[data-kind="goal"]');
const quiet = (): Promise<void> => new Promise((done) => { const look = (): void => { if (sinceALetter() > 1200 && !showing()) done(); else window.setTimeout(look, 300); }; look(); });

async function moveOn(): Promise<void> {
  await quiet();
  if (!transitionOn() || root.getAttribute('data-theme') !== 'nomad') return;
  if (step + 1 < STEPS) { step += 1; say(); return; }
  const next: Room = root.getAttribute('data-nomad-room') === 'light' ? 'dark' : 'light';
  turnRoom(next, () => { step = 0; over = next; say(); });
}
/** A goal was reached (progress.ts). */
export function goalReached(): void { if (transitionOn()) window.setTimeout(() => { void moveOn(); }, AFTER); }
// for the browser checks: one step, as a goal would move it, without the wait for the goal's own moment
(window as unknown as { wrizoNomadTurn?: () => void }).wrizoNomadTurn = () => { void moveOn(); };
/** She picked a room herself, the clock turned it, or she switched this off: the light is the hour's again. */
export function turnBack(): void { if (!step && !over) return; step = 0; over = null; say(); }
