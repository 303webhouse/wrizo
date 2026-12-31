// THE FUGUE GATE. Open for everyone (Fable, Dec 31; Nick, Dec 30, 4:49 pm: "1. Yes." to building Fugue, the fifth theme; Dec 16, 6:18 pm: "I want them going up on the live site not waiting in some sort of testing area").
//   (none)     on
//   ?fugue=0   off on this device, and remembered (before the #)     ?fugue=1  on again
// In the code the theme keeps its first name, `volant`; everything she reads says Fugue. In the desktop app (Electron) it waits, as Nomad does (store/nomadGate.ts). Read once, at load.
// The check harness holds it shut (window.__wrizoFuguePin, scripts/runtime-verify.mjs) but where a check asks for it by its key: the older checks count the tiles that stood before it.
const KEY = 'wrizo-fugue';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    if (typeof navigator !== 'undefined' && /Electron\//.test(navigator.userAgent ?? '')) return false;
    const asked = new URLSearchParams(location.search).get('fugue');
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') localStorage.setItem(KEY, '1');
    const said = localStorage.getItem(KEY);
    return (window as unknown as { __wrizoFuguePin?: boolean }).__wrizoFuguePin ? said === '1' : said !== '0';
  } catch {
    return false;
  }
}

/** Fugue is available on this device. Decided once, at load. */
export const FUGUE_GATE: boolean = read();
