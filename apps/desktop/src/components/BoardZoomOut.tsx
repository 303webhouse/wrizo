// PAST THE BOARD (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md). The camera asks here when she goes out at the Board's own limit (flux3/boardZoom.ts `askPast`); her Project's sheet is fetched then, the
// first time, and drawn over the Board's stage. The Board stays mounted and untouched under it, saved as if she had left it, her undo still there.
import { lazy, Suspense, useCallback, useEffect, useState, type RefObject } from 'react';
import { registerPast, setAway } from '../flux3/boardZoom';
import { flushNow } from '../store/persistence';

const ZoomOut = lazy(() => import('../studio/zoomOut/ZoomOut'));

export function BoardZoomOut({ boardId, wrapRef, enabled }: { boardId: string; wrapRef: RefObject<HTMLDivElement | null>; enabled: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => (enabled ? registerPast(() => { flushNow(); setAway(true); setOpen(true); return true; }) : undefined), [enabled]);
  useEffect(() => () => setAway(false), []);
  const close = useCallback(() => { setOpen(false); setAway(false); }, []);
  return open ? <Suspense fallback={null}><ZoomOut boardId={boardId} wrapRef={wrapRef} onClose={close} /></Suspense> : null;
}
