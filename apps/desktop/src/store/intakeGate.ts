// THE INTAKE GATE (FIX, piece E; Fable, Dec 5, 6:10 pm: "behind ?intake=1 until Nick has tried it, then on for everyone"). The shape of nomadGate.ts: opening the app ONCE with ?intake=1 turns the
// first-time intake on for THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?intake=0 turns it off. Off, the app is exactly as it was. Read once at load.
const KEY = 'wrizo-intake';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('intake');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** The intake is on for this device. Decided once, at load. */
export const INTAKE_GATE: boolean = read();
