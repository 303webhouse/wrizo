// THE NEW TEXT TAB'S SWITCH (POLISH, Dec 13; turned on for everyone Dec 16, Fable's order of 6:20 pm on Nick's rule of 6:18 pm). ON by default. Opening the app once with ?textv2=0 (in the address or its hash) turns it
// off for THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?textv2=1 turns it back on. Read once at load, as studioGate.ts is.
function param(name: string): string | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get(name);
  if (q !== null) return q;
  const h = window.location.hash; const i = h.indexOf('?');
  return i >= 0 ? new URLSearchParams(h.slice(i + 1)).get(name) : null;
}

const KEY = 'wrizo-textv2';

function read(): boolean {
  const asked = param('textv2');
  try {
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') { localStorage.removeItem(KEY); return true; }
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return asked !== '0';
  }
}

const ON = read();

export function textV2On(): boolean { return ON; }

