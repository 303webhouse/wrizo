// WORKSHOP'S RIGHT SIDE WAITS FOR ITS SERVER (Fable, Dec 30): the face is drawn, and behind it stands an example until Wrizo can sign for Read (TRUST) and carry its words (WEAVE). Until then it is the builders' own:
// localStorage 'wrizo-circle' = '1', or 'none' for a writer who has no circle yet. A writer sees "Readers open here soon", as before.
const OPEN: boolean = false;
const key = (): string | null => { try { return localStorage.getItem('wrizo-circle'); } catch { return null; } };
export const circleOpen = (): boolean => OPEN || !!key();
/** which example the builders asked for */
export const circleExample = (): string => key() ?? '1';
/** The real road to Read, for the day the doors open; until then the stand-in answers (standin.ts). */
export const circleLive = (): boolean => OPEN;
/** how the builders' stand-in is to misbehave: 'slow', 'gone', 'arrive' or 'down' */
export const circleFault = (): string | null => { try { return localStorage.getItem('wrizo-circle-fault'); } catch { return null; } };
/** Where Read stands, for the way out to a piece on it; unset, there is no link. The stand-in has an address that leads nowhere. */
export const readOrigin = (): string => (OPEN ? (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_READ_ORIGIN ?? '' : 'https://read.example');
