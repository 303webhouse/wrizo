import { useDeskLexicon } from '../store/deskLexicon';

// A START THE SERVER ASKED TO WAIT (TRUST, Dec 6; the /auth limiter plan, Fable 4:55 am). The server answered "too many asks, come back in a moment" to the app's first question (who is here), so the app does not yet
// know whether she has a session. Until it does it shows nothing it cannot know: never the sign-in door (she may be signed in), no lock, no sync. After half a minute it says so, in one line, and offers one button.
// An OVERLAY beside the routes (the same sheet as the one question about kept words): it moves nothing and unmounts nothing.
export function StartBusy({ onTry }: { onTry: () => void }) {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-logout-sheet wz-kept-sheet" role="status" data-start-busy>
      <div className="wz-logout-sheet-panel">
        <p className="wz-logout-sheet-body">{t('startBusy')}</p>
        <button type="button" className="wz-btn" onClick={onTry}>{t('startBusyTry')}</button>
      </div>
    </div>
  );
}
