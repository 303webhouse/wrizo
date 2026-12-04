// THE PHOTO GATE (Fable, Dec 3, 5:15 pm: "Add Photo shows only on a device that has opened ?photos=1 once (remembered on the device, as Workshop's gate is)"). Photos are the first files Wrizo keeps for anyone, and the
// privacy notice that says so is not live yet. WHEN IT IS, THIS FILE GOES, with its one use in Companion.tsx. The choice is kept in this browser's localStorage only; nothing is saved on the account.
//   /m/?photos=1  on, and remembered on this device
//   /m/?photos=0  TEST-ONLY: off, and the memory cleared
// Read once at load, as store/workshopGate.ts reads its own: the query sits before the hash route, so moving around the companion never changes it. No window or no storage is a plain "off".
const KEY = 'wrizo-photos';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('photos');
    if (asked === '0') { localStorage.removeItem(KEY); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Add Photo is offered on this device: it asked once with ?photos=1. Decided once, at load. */
export const PHOTO_GATE: boolean = read();
