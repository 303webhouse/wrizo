// THE FUGUE GATE (Fable, Dec 31). Nick, Dec 30, 4:49 pm: "1. Yes." to building Fugue, the fifth theme. Until it is whole it stands behind this builders' key and nobody meets it by chance:
//   ?fugue=1 (before the #)  on, on this device, and remembered     ?fugue=0  off again
// In the code the theme keeps its first name, `volant`; everything she reads says Fugue. Opened to every writer in one line: `return true`, with the desktop app's exception as Nomad has it (store/nomadGate.ts).
const KEY = 'wrizo-fugue';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('fugue');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Fugue is available on this device. Decided once, at load. */
export const FUGUE_GATE: boolean = read();
