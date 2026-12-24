// HAND OVER, WHAT IS HELD (MOBILE-B; Fable, hand-over-brief-dec24.md, part 2). The code is held in memory only: never saved, never sent, never in a log. The mark that keeps the reader's page across a reload or a
// closed app is kept on the device (store/showingMark.ts). THE SWITCH IS SHUT until Nick says whether that may be kept: the door is not drawn and no mark is written. `window.wrizoHandOver` opens it for a check.
import { SHOWING_KEY, showingKept } from '../store/showingMark';

export const HAND_OVER_ON = false;
export const handOverOn = (): boolean => HAND_OVER_ON || (window as unknown as { wrizoHandOver?: boolean }).wrizoHandOver === true;

export interface Showing { doc: string; parts: string[] }

let now: Showing | null = null;
let code: string | null = null;
let wrong = 0, waitUntil = 0;

function read(): Showing | null {
  try {
    const v = JSON.parse(showingKept() ?? 'null') as Showing | null;
    return v && typeof v.doc === 'string' && Array.isArray(v.parts) && v.parts.every((p) => typeof p === 'string') ? v : null;
  } catch { return null; }   // a mark that can't be read is no mark
}

/** What a reader has in their hands, or null: from this sitting, else from the mark left by it (a reload, a closed app). */
export const showing = (): Showing | null => now ?? read();

export function startShowing(doc: string, parts: string[], theCode: string): void {
  now = { doc, parts };
  code = theCode;
  wrong = 0; waitUntil = 0;
  if (handOverOn()) try { localStorage.setItem(SHOWING_KEY, JSON.stringify(now)); } catch { /* blocked storage: the sitting still holds until a reload */ }
}

export function endShowing(): void {
  now = null; code = null; wrong = 0; waitUntil = 0;
  try { localStorage.removeItem(SHOWING_KEY); } catch { /* nothing kept */ }
}

/** Is there a code to ask for? (After a reload there is none: it was in memory.) */
export const hasCode = (): boolean => code !== null;

/** `wait`: seconds still to wait after three wrong codes. */
export function tryCode(said: string): { ok: boolean; wait: number } {
  const left = () => Math.max(0, Math.ceil((waitUntil - Date.now()) / 1000));
  if (left()) return { ok: false, wait: left() };
  if (code !== null && said === code) return { ok: true, wait: 0 };
  wrong += 1;
  if (wrong >= 3) { wrong = 0; waitUntil = Date.now() + 30000; }
  return { ok: false, wait: left() };
}
