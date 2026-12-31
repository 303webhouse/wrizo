// THE NOTES GATE (TRUST; the notes brief of Dec 9, notes-build-brief-dec9.md). ON BY DEFAULT since Dec 16 (Nick's standing rule: what is decided goes live for everyone). The way back: opening the app
// ONCE with ?notes=0 turns tags and finding notes off for THIS DEVICE (kept in this browser's localStorage; nothing is saved on the account), ?notes=1 turns them on again. Off, the app is as it was before them.
// Read once at load. Each reader asks notesIn(theme): a theme joins DRESSED with the tip that dresses it, and until then draws today's Card, switch on or off.
const KEY = 'wrizo-notes';

function read(): boolean {
  try {
    if (typeof location === 'undefined' || typeof localStorage === 'undefined') return false;
    const asked = new URLSearchParams(location.search).get('notes');
    if (asked === '0') { localStorage.setItem(KEY, '0'); return false; }
    if (asked === '1') { localStorage.removeItem(KEY); return true; }
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
}

/** Tags and finding notes are on unless this device turned them off. Decided once, at load. */
export const NOTES_GATE: boolean = read();

const DRESSED: readonly string[] = ['machina', 'plateau', 'flux', 'nomad', 'volant'];

/** Tags and finding notes are drawn here: on for this device, and in a theme that is dressed for them. */
export const notesIn = (theme: string | null | undefined): boolean => NOTES_GATE && !!theme && DRESSED.includes(theme);
