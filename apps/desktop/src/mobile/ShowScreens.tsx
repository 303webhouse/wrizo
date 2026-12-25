// HAND OVER, READ ONLY: THE TWO SCREENS (MOBILE-B; Fable, hand-over-brief-dec24.md, part 2; MOBILE's screens 7 and 8). Show: her Sections, nothing ticked (a lone one is), a code for this sitting, and the one honest line. Then the
// piece alone: a lock, the text smaller or larger, Done Reading. No Library, no Plan, no Board, no way to her other work: Back, a swipe, a typed address and a link all stay here, and nothing can be changed. Her
// Comments, highlights and struck words are not in it. Leaving takes the code; after a reload or a closed app there is no code (it was in memory), and leaving takes her own sign-in, as the same account.
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { DeskTermId } from '../store/deskLexicon';
import { apiLogin, apiLogout, apiWho } from '../store/api';
import { ACCOUNT_POINTER_KEY } from './noteQueue';
import { hasCode, tryCode } from './handOver';

type T = (term: DeskTermId) => string;
export interface ShownPart { id: string; name: string }

const Lock = () => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4" /></svg>;
const digits = (s: string): string => s.replace(/\D/g, '').slice(0, 4);

/** Which Sections, and the code. Everything starts unticked, but where there is only one Section it is ticked already (Fable, Dec 25). */
export function ShowPicker({ t, parts, onGo }: { t: T; parts: ShownPart[]; onGo: (ids: string[], code: string) => void }): ReactNode {
  const [ticked, setTicked] = useState<readonly string[]>(() => (parts.length === 1 ? [parts[0]!.id] : []));
  const [code, setCode] = useState('');
  const ready = ticked.length > 0 && code.length === 4;
  return (
    <form className="mc-body mc-show" onSubmit={(e) => { e.preventDefault(); if (ready) onGo(parts.filter((p) => ticked.includes(p.id)).map((p) => p.id), code); }}>
      <p className="mc-label">{t('mobileShowWhich')}</p>
      <ul className="mc-list mc-picks">
        {parts.map((p) => (
          <li key={p.id}><label className="mc-row mc-line mc-pick"><input type="checkbox" data-mc-pick={p.id} checked={ticked.includes(p.id)} onChange={(e) => setTicked(e.target.checked ? [...ticked, p.id] : ticked.filter((x) => x !== p.id))} /><span className="mc-name">{p.name}</span></label></li>
        ))}
      </ul>
      <label className="mc-label" htmlFor="mc-newcode">{t('mobileShowCode')}</label>
      {/* masked by style, not a password box: a phone would offer to save a password */}
      <input id="mc-newcode" data-mc-newcode="" className="mc-title mc-code" type="text" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => setCode(digits(e.target.value))} />
      <p className="mc-oncomputer">{t('mobileShowHome')}</p>
      <button type="submit" className="mc-btn mc-solid" data-mc-showgo="" disabled={!ready}>{t('mobileShowGo')}</button>
    </form>
  );
}

/** Done Reading: the code, or after a reload her own sign-in. */
function Ask({ t, onClose, onOut }: { t: T; onClose: () => void; onOut: () => void }): ReactNode {
  const [withCode] = useState(hasCode);
  const [said, setSaid] = useState('');
  const [email, setEmail] = useState('');
  const [needEmail, setNeedEmail] = useState(false);
  const [says, setSays] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const waiting = wait > 0;
  useEffect(() => {
    if (!waiting) return undefined;
    const id = window.setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => window.clearInterval(id);
  }, [waiting]);
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || waiting || !said) return;
    if (withCode) {
      const r = tryCode(said);
      if (r.ok) { onOut(); return; }
      setSaid('');
      setWait(r.wait);
      setSays(r.wait ? '' : t('mobileShowWrong'));
      return;
    }
    setBusy(true);
    try {
      // her own sign-in, checked by the account: with a session still standing it is that account's address; with none, she gives it, and it must be the account this phone was
      const who = await apiWho();
      if (who.kind === 'unreachable' || who.kind === 'busy') { setSays(t('mobileShowNoSignal')); return; }
      if (who.kind === 'none' && !needEmail) { setNeedEmail(true); return; }
      const done = await apiLogin(who.kind === 'user' ? who.user.email : email, said);
      if (!done.ok) { setSaid(''); setSays(t('mobileShowBadPassword')); return; }
      let was: string | null = null;
      try { was = localStorage.getItem(ACCOUNT_POINTER_KEY); } catch { /* blocked storage: nothing to compare */ }
      if (was && done.user && done.user.id !== was) { await apiLogout(); setSaid(''); setSays(t('mobileShowBadPassword')); return; }
      onOut();
    } catch { setSays(t('mobileShowNoSignal')); } finally { setBusy(false); }
  };
  return (
    <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('mobileShowDone')}>
      <form className="mc-sheet-in" onSubmit={(e) => void send(e)}>
        {withCode ? (
          <>
            <label className="mc-label" htmlFor="mc-askcode">{t('mobileShowAsk')}</label>
            <input id="mc-askcode" data-mc-code="" className="mc-title mc-code" type="text" inputMode="numeric" autoComplete="off" autoFocus disabled={waiting} value={said} onChange={(e) => setSaid(digits(e.target.value))} />
          </>
        ) : (
          <>
            {needEmail && <><label className="mc-label" htmlFor="mc-askemail">{t('mobileShowEmail')}</label><input id="mc-askemail" data-mc-email="" className="mc-title" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} /></>}
            <label className="mc-label" htmlFor="mc-askpass">{t('mobileShowPassword')}</label>
            {/* "new-password": a phone does not fill a saved one in for whoever is holding it */}
            <input id="mc-askpass" data-mc-password="" className="mc-title" type="password" autoComplete="new-password" autoFocus value={said} onChange={(e) => setSaid(e.target.value)} />
          </>
        )}
        <p className="mc-oncomputer" data-mc-says="" aria-live="polite">{waiting ? t('mobileShowWait').replace('{n}', String(wait)) : says}</p>
        <button type="submit" className="mc-btn mc-solid" data-mc-codego="" disabled={waiting || busy}>{t('mobileShowDone')}</button>
        <button type="button" className="mc-btn" onClick={onClose}>{t('mobileClose')}</button>
      </form>
    </div>
  );
}

export function Reader({ t, name, children, onOut }: { t: T; name: string; children: ReactNode; onOut: () => void }): ReactNode {
  const [zoom, setZoom] = useState(1);
  const [asking, setAsking] = useState(false);
  // Back and a swipe stay here: each step back is walked forward again
  useEffect(() => {
    const stay = () => window.history.pushState(null, '');
    stay();
    window.addEventListener('popstate', stay);
    window.scrollTo(0, 0);
    return () => window.removeEventListener('popstate', stay);
  }, []);
  const size = (by: number) => setZoom((z) => Math.min(1.8, Math.max(0.85, Math.round((z + by) * 100) / 100)));
  return (
    <div className="mc-shell mc-reader" data-mc-reader="" style={{ ['--mc-zoom' as string]: zoom }}
      onContextMenu={(e) => e.preventDefault()}
      onClickCapture={(e) => { if ((e.target as Element).closest('a')) e.preventDefault(); }}>
      <header className="mc-head mc-readerbar">
        <Lock />
        <h1 className="mc-h">{name}</h1>
        <button type="button" className="mc-ib" data-mc-smaller="" aria-label={t('mobileShowSmaller')} onClick={() => size(-0.15)}>A−</button>
        <button type="button" className="mc-ib" data-mc-larger="" aria-label={t('mobileShowLarger')} onClick={() => size(0.15)}>A+</button>
        <button type="button" className="mc-btn" data-mc-done="" onClick={() => setAsking(true)}>{t('mobileShowDone')}</button>
      </header>
      <main className="mc-body">{children}</main>
      {asking && <Ask t={t} onClose={() => setAsking(false)} onOut={onOut} />}
    </div>
  );
}
