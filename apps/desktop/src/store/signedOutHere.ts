// signed out here, a per-device flag: set on explicit sign-out, cleared on sign-in; while set, writing routes go back to sign-in; it lives outside the collections resetLocalData clears; every access is wrapped [signedOutHere §1]

import { forgetCircle, forgetDrafts } from '../circle/memory';

export const SIGNED_OUT_KEY = 'wz.signedOutHere';   // exported so a window can hear another window set it (App.tsx, #81)
const KEY = SIGNED_OUT_KEY;

// TWO WAYS HERE (TRUST, piece D): '1' she signed out, and the device keeps nothing of hers; '2' the session ended without a sign-out (the server said there is none), and the device locks the same way but removes nothing
export function isSignedOutHere(): boolean {
  if (savingThrough) return false;
  try {
    const v = localStorage.getItem(KEY);
    return v === '1' || v === '2';
  } catch {
    return false;
  }
}

/** The session ended on its own (not she signed out), so a session that answers again at boot is simply hers again: the lock lifts. */
export function liftSessionEndedLock(): void {
  try {
    if (localStorage.getItem(KEY) === '2') localStorage.removeItem(KEY);
  } catch {
    // Nothing to lift if storage is blocked.
  }
}

export function markSessionEnded(): void {
  try {
    localStorage.setItem(KEY, '2');
  } catch {
    // Blocked storage: the lock is not remembered; the screen still goes to sign-in.
  }
}

// an ended session removes nothing, so what an editor still holds is saved even if the lock is already set (another window set it)
let savingThrough = false;
export function saveThroughLock(save: () => void): void {
  savingThrough = true;
  try { save(); } finally { savingThrough = false; }
}

export function markSignedOutHere(): void {
  forgetCircle(); forgetDrafts();   // that she is in a circle goes with her (circle/memory.ts)
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // Blocked storage: the logout still happens; the device simply does not remember it.
  }
}

export function clearSignedOutHere(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear if storage is blocked.
  }
}
