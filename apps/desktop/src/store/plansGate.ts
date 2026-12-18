// THE PLANS GATE (VISUAL-B, Dec 7, as a switch; ON FOR EVERYONE since Dec 16: Nick's standing rule of 6:18 pm that what is decided goes live, Fable, Dec 16, 6:20 pm). Plans and My Presets are on unless THIS DEVICE
// opened the app once with ?plans=0 (kept in this browser's localStorage; nothing is saved on the account); ?plans=1 takes that back. A device that asked for nothing is on and nothing is written to it. Read once at load.
// MACHINA ONLY: every reader asks the theme as well as this. The two tables it adds to (the "Session Notes" preset, the Tabletop Campaign type) are read through a theme check of their own.
const KEY = 'wrizo-plans';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('plans');
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') { localStorage.setItem(KEY, '1'); return true; }
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;   // storage blocked: the default
  }
}

/** Plans and My Presets are on for this device. Decided once, at load. */
export const PLANS_GATE: boolean = read();
