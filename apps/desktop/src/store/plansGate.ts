// THE PLANS GATE (VISUAL-B, Dec 7; Fable, Dec 7, 1:49 am: "the Plan's basics behind ?plans=1, made like ?intake=1"). The shape of intakeGate.ts: opening the app ONCE with ?plans=1 turns the Plan's
// basics on for THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?plans=0 turns them off. Off, the app is exactly as it was. Read once at load.
// The Plan tab reads it (reorg/backMenu/BackPlan.tsx) with the theme: Arbor and Flux draw that tab too, and for them the Plan is as it was, switch on or off (Fable, Dec 7, 3:53 am).
const KEY = 'wrizo-plans';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('plans');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** The Plan's basics are on for this device. Decided once, at load. */
export const PLANS_GATE: boolean = read();
