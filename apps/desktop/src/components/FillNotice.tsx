// THE APP'S NOTICE AFTER FILL THIS SPACE (MOBILE-B; Fable, Dec 24, figures-build-brief-dec23.md F2): "Table 1 moved down." with one Undo, which puts her words back exactly. It goes after a while, or as soon as she
// types. A tool: drawn on <body>, never moving the page or taking focus.
import { useEffect, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { closeFill, fillDone, subscribeFill, undoFill } from '../store/fillSpaceAct';

const STAYS_MS = 9000;

export function FillNotice({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const done = useSyncExternalStore(subscribeFill, fillDone, fillDone);
  useEffect(() => {
    if (!done) return undefined;
    const timer = window.setTimeout(closeFill, STAYS_MS);
    document.addEventListener('beforeinput', closeFill, true);   // she is writing again: her words are hers to keep as they are now
    return () => { window.clearTimeout(timer); document.removeEventListener('beforeinput', closeFill, true); };
  }, [done]);
  useEffect(() => closeFill, [entryId]);
  if (!done || typeof document === 'undefined') return null;
  return createPortal(
    <div className="action-toast wz-fill-done" data-shown="true" data-fill-done="" role="status" onMouseDown={(e) => e.preventDefault()}>
      <span>{t('fillMoved').replace('{label}', done.label)}</span>
      <button type="button" data-fill-undo="" onClick={(e) => { e.stopPropagation(); undoFill(done.section === entryId); }}>{t('graftUndo')}</button>
    </div>,
    document.body,
  );
}
