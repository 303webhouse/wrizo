import { useCallback, useEffect, useRef } from 'react';
import { beginSitting, keyIn, recordSession, type SessionSurface, type Sitting } from '../store/sessionLog';

// F5 — a writing-surface session recorder. Mount = session start; the returned
// `noteKeystroke` (wired into the SAME onForward/noteWrite seam F2's warm release
// uses — one seam, another consumer) stamps firstKeystrokeAt once and keeps her
// time at the keys. The row is written when she leaves the Page, when the window
// is put away and when it closes (store/sessionLog.ts; Fable, Dec 30). Getters are
// read then, via a ref, so the recorded projectId/words are never stale. `enabled`
// gates read-only surfaces (a capture that's viewed, not authored) out of the
// funnel entirely.
interface Getters {
  projectId: () => string | null;
  words: () => number;
  enabled?: () => boolean;
}

export function useSessionLog(surface: SessionSurface, get: Getters): () => void {
  const sitting = useRef<Sitting | null>(null);
  const getRef = useRef(get);
  getRef.current = get;

  useEffect(() => {
    sitting.current = beginSitting(surface, getRef.current.words());
    const write = (leaving: boolean): void => {
      const s = sitting.current;
      if (!s || (getRef.current.enabled && !getRef.current.enabled())) return;
      recordSession(s, getRef.current.projectId(), getRef.current.words(), leaving);
    };
    const hidden = (): void => { if (document.visibilityState === 'hidden') write(false); };
    const closing = (): void => write(true);
    // what she pastes is not what she wrote here, and what she cuts to put elsewhere is not a loss: a paragraph moved counts for nothing. Read off the Page before and after, so what the Page refused counts for nothing either
    const moved = (e: Event): void => {
      const s = sitting.current;
      if (!s || !(e.target instanceof Node) || !(e.target instanceof Element ? e.target : e.target.parentElement)?.closest('[contenteditable]:not([contenteditable="false"])')) return;
      const before = getRef.current.words();
      window.setTimeout(() => { if (sitting.current === s) s.pasted += getRef.current.words() - before; }, 0);
    };
    const MOVES = ['paste', 'cut', 'drop'] as const;
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', closing);
    MOVES.forEach((m) => document.addEventListener(m, moved, true));
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', closing);
      MOVES.forEach((m) => document.removeEventListener(m, moved, true));
      write(true);
      sitting.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useCallback(() => {
    const s = sitting.current;
    if (!s || !keyIn(s)) return;
    // she was away for half an hour: that sitting is over as it stood, and this key begins the next
    const now = getRef.current.words();
    recordSession(s, getRef.current.projectId(), now, true);
    sitting.current = beginSitting(surface, now);
    keyIn(sitting.current);
  }, [surface]);
}
