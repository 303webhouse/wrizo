// TRUST Q5: THE ONE-TIME CARD that asks an invited writer whether Wrizo may note which doors she opens (the accepted words; Fable, Dec 2, 10:24 pm: no number of writers on it). It is a tool, so it orbits the page: drawn on <body> in the
// lower right, clear of the page where there is room, never moving it, never taking focus (its buttons keep hers on press), and waiting while she free-writes. It stands until she answers; either answer is remembered on the
// account (store/alphaRecord.ts). This lane also tells that store who is signed in, and when the page is hidden.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { totalsOutStore } from '../store/totalsOut';
import { staffActionsStore } from '../store/staffActions';
import { supportCopyStore } from '../store/supportCopy';
import { alphaStore, showAlphaCard, useAlpha } from '../store/alphaRecord';
import { subscribeCurrentUser } from '../store/currentUser';
import { useDeskLexicon } from '../store/deskLexicon';
import { useWriteQuiet } from '../flux3/jackIn';

export function AlphaCard() {
  const alpha = useAlpha();
  const { pathname } = useLocation();
  const quiet = useWriteQuiet();
  const { t } = useDeskLexicon();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shown = showAlphaCard(alpha, pathname) && !quiet;

  useEffect(() => subscribeCurrentUser((u) => { alphaStore.signIn(u ? String(u.id) : null); totalsOutStore.signIn(u ? String(u.id) : null); staffActionsStore.signIn(u ? String(u.id) : null); supportCopyStore.signIn(u ? String(u.id) : null); }), []);
  useEffect(() => {
    const away = () => { if (document.visibilityState === 'hidden') alphaStore.hidden(); };
    const leave = () => alphaStore.hidden();
    document.addEventListener('visibilitychange', away);
    window.addEventListener('pagehide', leave);
    return () => { document.removeEventListener('visibilitychange', away); window.removeEventListener('pagehide', leave); };
  }, []);

  // the lower right, narrowed into the room beside the page where the page reaches down there
  const place = useCallback(() => {
    const el = box.current;
    if (!el) return;
    el.style.maxWidth = '';
    const { width, height } = el.getBoundingClientRect();
    const page = document.querySelector<HTMLElement>('.desk-frame-stage .mode-page')?.getBoundingClientRect();
    if (!page || page.bottom <= window.innerHeight - 8 - height) return;
    const room = window.innerWidth - page.right - 16;
    if (room < width) el.style.maxWidth = `${Math.max(200, Math.floor(room))}px`;
  }, []);
  useLayoutEffect(() => {
    if (!shown) return undefined;
    place();
    const again = window.setTimeout(place, 350);   // the page of a new route may arrive a frame later
    window.addEventListener('resize', place);
    return () => { window.clearTimeout(again); window.removeEventListener('resize', place); };
  }, [shown, pathname, place]);

  if (!shown) return null;
  const say = (yes: boolean) => {
    setBusy(true);
    setFailed(false);
    void alphaStore.answer(yes).then((r) => { setBusy(false); setFailed(r !== 'ok'); });
  };
  return createPortal(
    <div ref={box} className="wz-alpha-card" role="dialog" aria-modal="false" aria-label={t('settingsShareDoors')} data-alpha-card>
      <p>{t('alphaCardAsk').replace('{place}', () => t('stripSettings'))}</p>
      <div className="wz-alpha-card-row">
        {/* mousedown is prevented so her focus and caret stay in the page */}
        <button type="button" data-alpha-yes disabled={busy} onMouseDown={(e) => e.preventDefault()} onClick={() => say(true)}>{t('alphaCardYes')}</button>
        <button type="button" data-alpha-no disabled={busy} onMouseDown={(e) => e.preventDefault()} onClick={() => say(false)}>{t('alphaCardNo')}</button>
        <a href="#/privacy" target="_blank" rel="noopener">{t('settingsPrivacy')}</a>
      </div>
      {failed && <p role="alert">{t('alphaCardFailed')}</p>}
    </div>,
    document.body,
  );
}
