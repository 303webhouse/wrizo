import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { answerKeptWords, keptWordsFor, keptWordsPutAway, putAwayKeptWords, subscribeKeptWords } from '../store/deviceWords';

// THE ONE QUESTION (TRUST, piece D; Nick's yes, Dec 5, 5:56 pm): words written on this device while signed out enter an account only on her yes. How many and when, never the words; neither answer
// is chosen for her (focus goes to the panel, not to a button, and Enter answers nothing). Esc is no answer: she is asked again. An OVERLAY beside the routes: it moves and unmounts nothing.
const day = (iso: string): string => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };

export function KeptWordsAsk({ user }: { user: string | null }) {
  const { t } = useDeskLexicon();
  const [found, setFound] = useState<{ user: string; kept: ReturnType<typeof keptWordsFor>; away: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  // READ WHEN SHE ARRIVES AND WHEN SOMETHING MOVED, never on a redraw: the app redraws on every keystroke, and what is set aside can be large
  useEffect(() => {
    if (!user) { setFound(null); setFailed(false); return undefined; }
    const look = () => setFound({ user, kept: keptWordsFor(user), away: keptWordsPutAway(user) });
    look();
    return subscribeKeptWords(look);
  }, [user]);
  const kept = user && found?.user === user && !found.away ? found.kept : null;
  const visible = kept !== null;

  useEffect(() => {
    if (!visible) return undefined;
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (user) putAwayKeptWords(user); return; }
      const inside = e.target instanceof Node && panel.contains(e.target);
      // the keys stay in the question while it is open: nothing is typed onto the page behind it
      if (e.key === 'Tab') {
        const items = Array.from(panel.querySelectorAll<HTMLButtonElement>('button'));
        const at = items.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault(); e.stopPropagation();
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
        if (at < 0) items[e.shiftKey ? items.length - 1 : 0]?.focus();
      } else if (!inside) { e.preventDefault(); e.stopPropagation(); panel.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); if (before && document.contains(before)) before.focus(); };
  }, [visible, user]);

  if (!kept || !user) return null;
  const when = day(kept.from) === day(kept.to) ? day(kept.from) : `${day(kept.from)} to ${day(kept.to)}`;
  const line = (kept.pages === 1 ? t('keptWordsOne') : t('keptWordsMany').replace('{n}', String(kept.pages))).replace('{when}', when);
  const answer = (add: boolean) => setFailed(!answerKeptWords(user, add));

  return (
    <div className="wz-logout-sheet wz-kept-sheet" role="dialog" aria-modal="true" aria-labelledby="wz-kept-line" data-kept-words>
      <div className="wz-logout-sheet-panel wz-win" ref={panelRef} tabIndex={-1}>
        <p id="wz-kept-line" className="wz-logout-sheet-body">{line}</p>
        <p className="wz-logout-sheet-rejected">{t('keptWordsStays')}</p>
        {failed && <p className="wz-logout-sheet-rejected" role="alert">{t('keptWordsNoRoom')}</p>}
        <div className="wz-win-foot">
          <button type="button" className="wz-btn wz-win-cancel" data-kept-notmine onClick={() => answer(false)}>{t('keptWordsNotMine')}</button>
          <button type="button" className="wz-btn wz-win-go" data-kept-add onClick={() => answer(true)}>{t('keptWordsAdd')}</button>
        </div>
      </div>
    </div>
  );
}
