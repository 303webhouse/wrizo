// TRUST T1: THE QUIET "SAVED" (Fable, Dec 1, 3:40 pm, option B). "Saving…" shows while a save is out; "Saved" shows for about 2 seconds after it lands, then fades; nothing the rest of the time. It says what
// happened to HER WORDS: a save is out when the sync is pending AND something is waiting to be pushed, and it has landed when the sync comes back to synced after that. A pull with nothing to save says nothing, offline and
// signed-out say nothing here (the existing offline notice speaks; a signed-out writer has no account to save to). It only ever speaks when components/ChromeControls.tsx's SyncIndicator has no warning to give.
// Pure over injected timers, so scripts/harness/saved-word-unit.mjs can move time by hand.
export type SaveWord = 'saving' | 'saved' | 'fading' | null;
export type SaveStatus = 'synced' | 'pending' | 'offline';

export const SAVED_SHOW_MS = 2000;
export const SAVED_FADE_MS = 400;

export interface SaveWordInput { signedIn: boolean; status: SaveStatus; dirty: boolean }
interface Timers { set: (fn: () => void, ms: number) => unknown; clear: (handle: unknown) => void }

export function createSaveWord(onChange: (word: SaveWord) => void, timers: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>) }) {
  let word: SaveWord = null;
  let sawSaving = false;   // a save went out and has not landed yet
  let handle: unknown = null;
  const set = (next: SaveWord) => { if (next !== word) { word = next; onChange(next); } };
  const clear = () => { if (handle !== null) { timers.clear(handle); handle = null; } };
  return {
    update({ signedIn, status, dirty }: SaveWordInput): void {
      if (!signedIn || status === 'offline') { clear(); sawSaving = false; set(null); return; }
      if (status === 'pending' && dirty) { clear(); sawSaving = true; set('saving'); return; }
      if (status === 'synced' && sawSaving) {
        sawSaving = false;
        clear();
        set('saved');
        handle = timers.set(() => {
          set('fading');
          handle = timers.set(() => { handle = null; set(null); }, SAVED_FADE_MS);
        }, SAVED_SHOW_MS);
      }
      // anything else (a pull with nothing to save, a synced writer at rest): leave what is showing; a "saved" fades on its own timer
    },
    word: (): SaveWord => word,
    dispose(): void { clear(); },
  };
}
