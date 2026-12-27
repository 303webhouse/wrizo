// FACES STANDS WHERE SILHOUETTES STOOD (INK; Fable's cast\brief.md, section 3; Nick, Dec 26). The way back, for one device: opening the app ONCE with ?faces=0 puts the Silhouettes doors back (the tray's mark, the Card's
// row, the Character screen's mark), kept in this browser until ?faces=1. Nothing is saved on the account, and a face already kept is drawn either way. Read once at load, as studioGate.ts is.
const KEY = 'wrizo-faces';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return true;
    const asked = new URLSearchParams(location.search).get('faces');
    if (asked === '0') {
      try { localStorage.setItem(KEY, '0'); } catch { /* not kept, but off for this load */ }
      return false;
    }
    if (asked === '1') localStorage.setItem(KEY, '1');
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

export const FACES_GATE: boolean = read();
