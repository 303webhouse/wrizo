// THE WORKSHOP GATE (PANEL D12; Nick, Dec 1, 2:10 pm, and "hide the Workshop tab with its side", 10:19 pm: Workshop is hidden "unless this device has opened ?workshop=1 once (remembered on the device;
// nothing saved on the account)"). Its readers' side is not built, so a writer is not shown a door to it; Nick and the lanes still see it. The choice is kept in this browser's localStorage only.
//   ?workshop=1  on, and remembered on this device
//   ?workshop=0  TEST-ONLY: off, and the memory cleared
// Read once at load, as store/nomadGate.ts reads its own: the query sits before the hash route (/?workshop=1#/), so in-app navigation never changes it. No window or no storage is a plain "off".
const KEY = 'wrizo-workshop';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('workshop');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Workshop is shown on this device: it asked once with ?workshop=1. Decided once, at load. */
export const WORKSHOP_GATE: boolean = read();
