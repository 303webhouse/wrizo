// THE PLANS GATE (VISUAL-B, Dec 7, as a switch; ON FOR EVERYONE since Dec 16: Nick's standing rule of 6:18 pm that what is decided goes live, Fable, Dec 16, 6:20 pm). Plans and My Presets are on unless THIS DEVICE
// opened the app once with ?plans=0 (kept in this browser's localStorage; nothing is saved on the account); ?plans=1 takes that back. A device that asked for nothing is on and nothing is written to it. Read once at load.
// WHICH THEMES: plansOn(theme), below, is the one question every reader asks (Fable, Dec 17, 1:51 pm: "the one gate that takes a theme"); no reader names a theme. A theme gets Plans by joining THEMES, in the tip that dresses it.
// PLANS_GATE alone is for what is the same in every theme: registering the two tables' rows (the "Session Notes" preset, the Tabletop Campaign type), mounting a host, a test seam. Where a row is OFFERED is plansOn.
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

/** The themes Plans and My Presets are on in: Machina, Arbor ('plateau'), Flux and Nomad. */
const THEMES: readonly string[] = ['machina', 'plateau', 'flux', 'nomad', 'volant'];

/** Plans and My Presets are on: this device, in this theme. */
export const plansOn = (theme: string): boolean => PLANS_GATE && THEMES.includes(theme);
