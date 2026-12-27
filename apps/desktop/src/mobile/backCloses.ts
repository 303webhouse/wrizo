// WHAT LIES OVER HER PAGE IS CLOSED BY THE PHONE'S OWN BACK (MOBILE-B; Fable, Dec 26, 10:49 pm: "does the phone's own Back close Open first and leave the Page, every time? The same for the Menu and for
// New"). Opening it lays one step in the history; Back takes that step and closes it, and her page stays. Closed by a press, the step is taken back the same way, and only then does she go where she
// pressed, so no dead step is left for a later Back to walk.
import { useEffect, useRef } from 'react';

const laid = (): boolean => !!(window.history.state as { mcOver?: boolean } | null)?.mcOver;

/** While `open`, Back calls `close`. Returns the way to close it by a press: `then` (where she pressed to go) runs once the step is gone. */
export function useBackCloses(open: boolean, close: () => void): (then?: () => void) => void {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!open) return;
    window.history.pushState({ mcOver: true }, '');
    const back = () => latest.current();
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, [open]);
  return (then) => {
    latest.current();
    if (!laid()) { then?.(); return; }
    if (then) { const after = () => { window.removeEventListener('popstate', after); then(); }; window.addEventListener('popstate', after); }
    window.history.back();
  };
}
