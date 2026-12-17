// THE STUDIO GATE (TUTOR-B, Dec 14; ON FOR EVERYONE Dec 16: Nick's standing rule of 6:18 pm, Fable's order of 6:20 pm). Find Places and What's Missing? are on unless this device said otherwise: opening the app ONCE with
// ?studio=0 turns them off for THIS DEVICE, and the off is kept (in this browser's localStorage; nothing is saved on the account) until ?studio=1 turns them on again. Off, nothing is drawn and no call is made. Read once at load.
// It is only HALF the switch. The other half is the server's `STUDIO_ON` (apps/server/src/studio.ts), true since the turn-on (Dec 16): with it false the two routes do not exist, whatever this device says. And "No AI" on takes
// the buttons away on top of both (reorg/backMenu/StudioFeedback.tsx reads useNoAi).
const KEY = 'wrizo-studio';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return true;
    const asked = new URLSearchParams(location.search).get('studio');
    if (asked === '0') {
      try { localStorage.setItem(KEY, '0'); } catch { /* not kept, but off for this load */ }
      return false;
    }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

/** Studio's first pair is on for this device. Decided once, at load. */
export const STUDIO_GATE: boolean = read();
