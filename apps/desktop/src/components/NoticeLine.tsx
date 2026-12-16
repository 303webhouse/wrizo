// TRUST: THE LINE THAT SAYS THE PRIVACY NOTICE CHANGED (store/noticeLine.ts says who is owed it). It is a tool, so it orbits the page as the Alpha card does: drawn on <body> in the lower right, never moving the page, never taking focus,
// waiting while she free-writes and while the Alpha card is up. It goes when she closes it or opens the notice from it.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { showAlphaCard, useAlpha } from '../store/alphaRecord';
import { getCurrentUser, setCurrentUser, subscribeCurrentUser } from '../store/currentUser';
import { useDeskLexicon } from '../store/deskLexicon';
import { isLegalRoute } from '../store/legalRoutes';
import { noticeDay, noticeTold, owesNoticeLine } from '../store/noticeLine';
import { useWriteQuiet } from '../flux3/jackIn';

// the harness's door, as the Alpha card's: it stands a signed-in writer up without a server
if (typeof window !== 'undefined') (window as unknown as { wrizoNoticeLine?: { signIn: typeof setCurrentUser } }).wrizoNoticeLine = { signIn: setCurrentUser };

export function NoticeLine() {
  const alpha = useAlpha();
  const { pathname } = useLocation();
  const quiet = useWriteQuiet();
  const { t } = useDeskLexicon();
  const [user, setUser] = useState(getCurrentUser);
  const [, putAway] = useState(0);
  useEffect(() => subscribeCurrentUser(setUser), []);

  if (!user || quiet || isLegalRoute(pathname) || showAlphaCard(alpha, pathname) || !owesNoticeLine(user)) return null;
  const gone = () => { noticeTold(user.id); putAway((n) => n + 1); };
  return createPortal(
    <div className="wz-alpha-card wz-notice-line" role="status" data-notice-line>
      <p>{t('noticeChangedLine').replace('{day}', () => noticeDay())}</p>
      {/* mousedown is prevented so her focus and caret stay in the page */}
      <a href="#/privacy" target="_blank" rel="noopener" onMouseDown={(e) => e.preventDefault()} onClick={gone}>{t('noticeChangedRead')}</a>
      <button type="button" data-notice-close aria-label={t('noticeChangedClose')} onMouseDown={(e) => e.preventDefault()} onClick={gone}>
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" /></svg>
      </button>
    </div>,
    document.body,
  );
}
