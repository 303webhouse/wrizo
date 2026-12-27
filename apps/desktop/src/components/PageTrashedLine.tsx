// The line after the Page she was on went to the Trash, and the way there (store/pageTrashed.ts; TRUST, Fable, Dec 25, 4:36 pm). The line lies over the page and moves nothing. It ends when she puts the Page
// back, when she goes anywhere else, and when she writes.
import { useEffect, useMemo, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry, getJournalEntryIncludingDeleted, pairBoardWithPage, restoreTogether, restoreWholeProject } from '../store/persistence';
import { planName, planNameOf } from './PlanFlag';
import { routeForEntry } from '../store/routeForEntry';
import { afterTrash, setPageTrashed, usePageTrashed } from '../store/pageTrashed';
import { isUndoKey } from '../reorg/trashNote';

/** The address names another place already: whoever threw this Page away took her there first (the Undo of a Page made from her notes), and on a slow machine this one is only still drawn. Sending her on from here
 *  as well would take her away from where she was put (seen Dec 26: Undo left her on some other Page of the Project instead of her notes). */
function goneOn(id: string): boolean {
  const { hash } = window.location;
  if (!hash.startsWith('#/')) return false;
  const at = /^#\/page\/([^/?#]+)/.exec(hash)?.[1];
  return at !== id && at !== encodeURIComponent(id) && at !== 'new';
}

/** Drawn where a Page that is in the Trash would have been: she is sent on, and the line is raised. A Page that is not there at all goes to the front door, as before. */
export function GoneHere({ id }: { id: string }) {
  const gone = useMemo(() => (goneOn(id) ? null : afterTrash(id)), [id]);
  useEffect(() => { if (gone) setPageTrashed(gone); }, [gone]);
  if (goneOn(id)) return null;
  return <Navigate to={gone?.to ?? '/'} replace />;
}

export function PageTrashedLine() {
  const note = usePageTrashed();
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // where she was sent (the Shelf's address turns into its Board's): going anywhere else from there ends the line
  const here = useRef<string | null>(null);
  useEffect(() => {
    if (!note) { here.current = null; return; }
    if (pathname === '/shelf' || pathname === '/shelf-board' || pathname === `/page/${note.id}`) return;
    if (here.current === null) here.current = pathname;
    else if (here.current !== pathname) setPageTrashed(null);
  }, [note, pathname]);
  useEffect(() => {
    if (!note) return undefined;
    const wrote = () => setPageTrashed(null);
    document.addEventListener('input', wrote, true);
    return () => document.removeEventListener('input', wrote, true);
  }, [note]);
  const putBack = () => {
    if (!note) return;
    if (note.project) restoreWholeProject(note.project); else restoreTogether(note.id);
    if (note.owner) pairBoardWithPage(note.id, note.owner);   // trashing a Page's Plan unpaired it: put back is as it was
    flushNow();
    const back = getJournalEntry(note.id);
    setPageTrashed(null);
    if (back) navigate(routeForEntry(back));
  };
  // while the line stands, Ctrl + Z is its Put It Back (Fable, Dec 25, 4:36 pm): the line is gone once she writes, so her words' undo is never taken from her
  const putBackRef = useRef(putBack);
  putBackRef.current = putBack;
  useEffect(() => {
    if (!note) return undefined;
    const key = (e: KeyboardEvent) => { if (!isUndoKey(e)) return; e.preventDefault(); e.stopPropagation(); putBackRef.current(); };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [note]);
  if (!note || pathname === `/page/${note.id}`) return null;
  // a Board with no name of its own is called what her lists call it (a Page's own goes by its Page's)
  const said = (): string => {
    if (note.name) return note.name;
    const owner = note.owner ? getJournalEntry(note.owner) : null;
    if (owner) return planNameOf(owner, t('cascadePlanOwnSuffix'));
    const gone = getJournalEntryIncludingDeleted(note.id);
    return (gone && planName(gone, t('cascadePlanOwnSuffix'))) || t(gone?.pageType === 'board' ? 'reorgUntitledBoard' : 'reorgUntitled');
  };
  return (
    <div className="action-toast wz-page-trashed" data-shown="true" data-page-trashed="" role="status">
      <span data-page-trashed-said="">{t('reorgPartTrashed').replace('{name}', () => said())}</span>
      <button type="button" data-page-put-back="" onClick={putBack}>{t('reorgPartPutBack')}</button>
    </div>
  );
}
