// THE INTAKE GATE (FIX, piece E). ON FOR EVERYONE since Dec 16 (Nick, 6:18 pm: what is decided goes live for everyone; Fable, 6:20 pm: this switch comes off). The way back is kept, per device:
// opening the app ONCE with ?intake=0 turns the first-time intake off in THIS browser (kept in its localStorage; nothing is saved on the account), ?intake=1 turns it on again. Read once at load.
const KEY = 'wrizo-intake';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return true;
    const asked = new URLSearchParams(location.search).get('intake');
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') { localStorage.removeItem(KEY); return true; }
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

/** The intake is on unless this device turned it off. Decided once, at load. */
export const INTAKE_GATE: boolean = read();
