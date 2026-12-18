import { useEffect, useReducer } from 'react';
import { useLocation } from 'react-router-dom';
import { flushNow, subscribe } from '../../store/persistence';
import { firstPullDone, subscribeSyncStatus } from '../../store/sync';
import { useDeskLexicon } from '../../store/deskLexicon';
import { journalMove, markJournalTold, moveJournalToTrash, putJournalBack } from '../../store/notes';

// THE MOVE, AND THE LINE THAT SAYS SO (TRUST, slice 1). Her unfiled Journal Pages go to the Trash once per account: only when she is signed in AND this device has had its first pull, so it has heard whether another device already did it.
// Then she is told once, with how many and Put Them Back. Mounted once, at the app's root.
export function JournalMoved({ signedIn }: { signedIn: boolean }) {
  const { t } = useDeskLexicon();
  const { pathname } = useLocation();
  const [, again] = useReducer((n: number) => n + 1, 0);
  useEffect(() => subscribe(again), []);
  useEffect(() => {
    // Test-only, as PlaceBootstrap: scripts/runtime-verify.mjs signs every harness boot in, and the move would take the Journal Pages a harness seeds. WS_PLACE=1 leaves it on (big-projects-1a E6 holds it); notes-s1 runs it through its seam.
    if (!signedIn || (window as unknown as { __wrizoNoBootstrap?: boolean }).__wrizoNoBootstrap === true) return undefined;
    const tryIt = () => {
      if (!firstPullDone() || journalMove()) return;
      moveJournalToTrash(/^#\/page\/([^/?]+)/.exec(window.location.hash)?.[1] ?? null);
      flushNow();
      again();
    };
    tryIt();
    return subscribeSyncStatus(tryIt);
  }, [signedIn]);
  const move = journalMove();
  if (!move || move.told || move.count === 0 || pathname === '/') return null;
  const done = () => { markJournalTold(); again(); };
  return (
    <div className="wz-note-moved" role="status" data-notes-moved="">
      <span className="wz-note-moved-words">{move.count === 1 ? t('notesMovedOne') : t('notesMovedMany').replace('{n}', String(move.count))}</span>
      <button type="button" data-notes-put-back="" onClick={() => { putJournalBack(); flushNow(); done(); }}>{t('notesPutBack')}</button>
      <button type="button" data-notes-moved-close="" aria-label={t('notesClose')} title={t('notesClose')} onClick={done}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}
