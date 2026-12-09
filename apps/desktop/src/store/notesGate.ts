// THE NOTES GATE (the notes build brief, Dec 9: "everything below sits behind a new switch, ?notes=1, Machina first"). The shape of plansGate.ts: opening the app ONCE with ?notes=1 turns the notes slices on for
// THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?notes=0 turns them off. Off, the app is exactly as it was. Read once at load.
const KEY = 'wrizo-notes';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('notes');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** The notes slices are on for this device. Decided once, at load. */
export const NOTES_GATE: boolean = read();
