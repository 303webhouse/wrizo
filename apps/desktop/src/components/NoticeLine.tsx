// TRUST: THE LINE THAT SAYS THE PRIVACY NOTICE CHANGED (store/noticeLine.ts says who is owed it). It is a tool, so it orbits the page as the Alpha card does: drawn on <body> in the lower right, never moving the page, never taking focus,
// waiting while she free-writes and while the Alpha card is up. It goes when she closes it or opens the notice from it.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

// The lower right is shared: a theme's own notice stands along the foot, and Arbor draws the signature mark there, over anything. The card lifts itself above whichever it would meet, and where that brings it up beside the page it narrows into the room there.
function keepClear(el: HTMLElement): void {
  el.style.bottom = '';
  el.style.maxWidth = '';
  delete el.dataset.narrow;
  for (let pass = 0; pass < 3; pass += 1) {
    const a = el.getBoundingClientRect();
    let top = Infinity;
    for (const other of document.querySelectorAll<HTMLElement>('.wz-mode-notice, .brand-mark')) {
      const r = other.getBoundingClientRect();
      const s = getComputedStyle(other);
      if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') continue;
      if (r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top) top = Math.min(top, r.top);
    }
    if (top === Infinity) return;
    el.style.bottom = Math.ceil(window.innerHeight - top + 8) + 'px';
    const page = document.querySelector<HTMLElement>('.desk-frame-stage .mode-page')?.getBoundingClientRect();
    if (page && el.getBoundingClientRect().top < page.bottom) {
      const room = window.innerWidth - page.right - 16;
      if (room < a.width) {
        el.style.maxWidth = Math.max(200, Math.floor(room)) + 'px';
        el.dataset.narrow = '';
      }
    }
  }
}

export function NoticeLine() {
  const alpha = useAlpha();
  const { pathname } = useLocation();
  const quiet = useWriteQuiet();
  const { t } = useDeskLexicon();
  const [user, setUser] = useState(getCurrentUser);
  const [, putAway] = useState(0);
  useEffect(() => subscribeCurrentUser(setUser), []);
  const box = useRef<HTMLDivElement>(null);
  const shown = !!user && !quiet && !isLegalRoute(pathname) && !showAlphaCard(alpha, pathname) && owesNoticeLine(user);
  const place = useCallback(() => { if (box.current) keepClear(box.current); }, []);
  useLayoutEffect(() => {
    if (!shown) return undefined;
    place();
    // the theme's notice and the mark come and go on their own; the card looks again a couple of times a second, and only while it is up
    const again = window.setInterval(place, 500);
    window.addEventListener('resize', place);
    return () => { window.clearInterval(again); window.removeEventListener('resize', place); };
  }, [shown, pathname, place]);

  if (!user || !shown) return null;
  const gone = () => { noticeTold(user.id); putAway((n) => n + 1); };
  return createPortal(
    <div ref={box} className="wz-alpha-card wz-notice-line" role="status" data-notice-line>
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
