// THE WAY OUT BY KEY (moved here from FluxJackedIn for #149, unchanged): an Esc TAP or F9 asks the page editor for Draft on the same doc (it owns the mode). A popup open on the page takes its own Esc first.
// Used by Wire In (FluxJackedIn) and by Free Write and Sprint (components/WriteQuiet.tsx).
import { useEffect } from 'react';
import { openPopupCount } from '../store/escapeExit';
import { LEAVE_KEY, LEAVE_KEY_BACKUP, leaveJackedIn } from './jackIn';

export const ESC_TAP_MS = 500;         // an Esc held shorter than this is a tap (leaves); longer is a hold (the browser's full-screen exit)

export function useLeaveKeys(active: boolean): void {
  useEffect(() => {
    if (!active) return undefined;
    let escAt = 0;
    const leave = leaveJackedIn;
    const down = (e: KeyboardEvent) => {
      if (e.key === LEAVE_KEY_BACKUP && !e.repeat) { e.preventDefault(); leave(); return; }
      if (e.key === LEAVE_KEY && !e.repeat && !e.isComposing && openPopupCount() === 0) escAt = performance.now();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key !== LEAVE_KEY) return;
      const tap = escAt > 0 && performance.now() - escAt < ESC_TAP_MS;
      escAt = 0;
      if (tap) leave();
    };
    document.addEventListener('keydown', down, true);
    document.addEventListener('keyup', up, true);
    // Chrome/Edge: lock Escape while full screen so a tap reaches the page and only a hold exits full screen (other browsers: F9 is the way out)
    const kb = (navigator as unknown as { keyboard?: { lock?: (keys: string[]) => Promise<void>; unlock?: () => void } }).keyboard;
    const lock = () => { if (document.fullscreenElement) kb?.lock?.(['Escape'])?.catch(() => { /* unsupported or refused: F9 stays */ }); };
    lock();
    document.addEventListener('fullscreenchange', lock);
    return () => {
      document.removeEventListener('keydown', down, true);
      document.removeEventListener('keyup', up, true);
      document.removeEventListener('fullscreenchange', lock);
      try { kb?.unlock?.(); } catch { /* none */ }
    };
  }, [active]);
}
