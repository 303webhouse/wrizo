// THE NOMAD GATE. Since Dec 16 it is OPEN for everyone (Nick, 6:18 pm: "when we decide on new features for the site or finalize revisions, I want them going up on the live site"; Fable's 6:20 pm order):
// Nomad shows in Themes on every browser. ?nomad=0 turns it off on a device and the device remembers that; ?nomad=1 turns it back on. What follows is how it began.
// (Nick, Dec 1 2026: "move ahead with building Nomad (it doesn't have to ship before the Alpha testers)"; Fable's build brief, nomad-build-brief.md "The gate").
// Nomad is built but hidden. Opening the app ONCE with ?nomad=1 turns it on for THIS DEVICE only: the choice is kept in this browser's localStorage and nothing is saved on the account,
// so a device that never asked never sees the id, the tile or a line of Nomad's look. If she picked Nomad on a gated device and then opens a device without the gate, store/theme.ts loads
// Arbor's look there and leaves the stored id alone; her pages are untouched (a theme never changes her content).
//   (none)    on (since Dec 16)
//   ?nomad=0  off on this device, and remembered
//   ?nomad=1  on again on this device
// Browser only, for now (Fable, Dec 1, 9:31 pm): in the desktop app (Electron) Nomad waits, ?nomad=1 does nothing there. Read once at load, like flux3/flag.ts: the query sits before the hash route
// (/?nomad=1#/), so in-app navigation never changes it. No window, no location, no storage (a Node read of the source) is a plain "off", never a throw.
const KEY = 'wrizo-nomad';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    if (typeof navigator !== 'undefined' && /Electron\//.test(navigator.userAgent ?? '')) return false;
    const asked = new URLSearchParams(location.search).get('nomad');
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return false;
  }
}

/** Nomad is available on this device: any browser, unless this device said ?nomad=0. Decided once, at load. */
export const NOMAD_GATE: boolean = read();
