// THE STUDIO GATE (TUTOR-B, Dec 14; Fable, Dec 14, 2:28 am: "the first pair behind ?studio=1, OFF by default"). The shape of plansGate.ts: opening the app ONCE with ?studio=1 turns Find Places and What's Missing? on for
// THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?studio=0 turns them off. Off, the app is exactly as it was: nothing is drawn and no call is made. Read once at load.
// It is only HALF the switch. The other half is the server's `STUDIO_ON` (apps/server/src/studio.ts), true since the turn-on (Dec 16): with it false the two routes do not exist, whatever this device says. And "No AI" on takes
// the buttons away on top of both (reorg/backMenu/StudioFeedback.tsx reads useNoAi).
const KEY = 'wrizo-studio';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('studio');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Studio's first pair is on for this device. Decided once, at load. */
export const STUDIO_GATE: boolean = read();
