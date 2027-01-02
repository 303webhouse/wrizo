// THIS BROWSER REMEMBERS THAT SHE IS IN A CIRCLE (Fable, Jan 1, 12:39 pm), so that it is simply there the next time. Until it does, opening the Workshop asks nothing of Read. One key, for the account signed in here:
// another writer's is not hers, and it goes when she signs out (store/signedOutHere.ts). Nothing of it is kept in her account.
export const CIRCLE_KEY = 'wrizo-circle-in';
export function knownCircle(writer: string): boolean { try { return localStorage.getItem(CIRCLE_KEY) === writer; } catch { return false; } }
export function rememberCircle(writer: string, inOne: boolean): void { if (!inOne) return forgetCircle(); try { localStorage.setItem(CIRCLE_KEY, writer); } catch { /* blocked storage: she is asked to press again */ } }
export function forgetCircle(): void { try { localStorage.removeItem(CIRCLE_KEY); } catch { /* blocked storage: nothing was remembered */ } }
