// TRACK CHANGES IS ON, AND HER PAGE SAYS SO (EXPORT; Fable, Dec 25, 2:44 am: "while it is on the Page itself shows it ... a press on that sign turns it off from Draft too"). The Text menu's switch stands in Revise
// now, and the pencil marks beside her words show only once something has changed, so this one small pencil stands at the sheet's top left corner whenever tracking is on, in Draft and in Revise. Pressed, it asks
// the switch's own question with its two answers. A layer like the marks beside it (TrackSigns.tsx): fixed, her page never moves; it is placed at a scroll and a resize, never at a key; nothing is kept.
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { seenFrom, sheetOf } from '../components/MarkNumbers';
import { useDeskLexicon } from '../store/deskLexicon';
import { dayInWords } from '../store/legalFacts';
import { markSubscribe, markView, type MarkCause } from '../store/markState';
import { stopTracking, trackOf, useTracked } from './TrackChanges';
import './trackSigns.css';

const listen = (id: string) => (fn: () => void) => markSubscribe(id, (cause: MarkCause) => { if (cause !== 'text' && cause !== 'sel') fn(); });

/** The sheet's top left corner, as far as the window shows it. */
function corner(): { left: number; top: number } | null {
  const ed = document.querySelector<HTMLElement>('.forward-only-editor');
  if (!ed) return null;
  const sheet = sheetOf(ed), seen = seenFrom(ed, sheet);
  return { left: Math.max(4, Math.round(sheet.left + 8)), top: Math.round(seen.top + 8) };
}

export function TrackOnSign({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const on = !!useTracked(entryId);
  const eye = useSyncExternalStore(listen(entryId), () => markView(entryId).show);   // the Marks eye hides this with the other marks
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const [asked, setAsked] = useState(false);
  const shown = on && eye;

  useLayoutEffect(() => {
    if (!shown) { setAt(null); setAsked(false); return undefined; }
    let frame = 0;
    const put = () => { const next = corner(); setAt((was) => (was && next && was.left === next.left && was.top === next.top ? was : next)); };
    const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(put); };
    put();
    const later = window.setTimeout(put, 400);   // her page's letters and the drawers may still be settling
    window.addEventListener('resize', soon);
    document.addEventListener('scroll', soon, true);
    return () => { cancelAnimationFrame(frame); window.clearTimeout(later); window.removeEventListener('resize', soon); document.removeEventListener('scroll', soon, true); };
  }, [shown, entryId]);

  // the question shuts at Escape, a press elsewhere and a letter
  useEffect(() => {
    if (!asked) return undefined;
    const shut = () => setAsked(false);
    const inside = (e: Event) => e.target instanceof Element && !!e.target.closest('[data-track-on], [data-track-on-ask]');
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } };
    const away = (e: Event) => { if (!inside(e)) shut(); };
    document.addEventListener('keydown', key, true);
    document.addEventListener('mousedown', away, true);
    document.addEventListener('input', shut, true);
    return () => { document.removeEventListener('keydown', key, true); document.removeEventListener('mousedown', away, true); document.removeEventListener('input', shut, true); };
  }, [asked]);

  if (!shown || !at || typeof document === 'undefined') return null;
  const day = trackOf(entryId)?.at;
  const said = day ? `${t('trackChanges')} · ${t('trackSince').replace('{d}', dayInWords(day))}` : t('trackChanges');
  return createPortal(
    <>
      <button type="button" className="wz-track-on" data-track-on="" title={said} aria-label={said} aria-haspopup="dialog" aria-expanded={asked} style={at}
        onMouseDown={(e) => e.preventDefault()} onClick={() => setAsked((was) => !was)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5l.8-3.1 7.4-7.4a1.3 1.3 0 0 1 1.8 0l.5.5a1.3 1.3 0 0 1 0 1.8l-7.4 7.4-3.1.8z M9.7 4l2.3 2.3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>
      </button>
      {asked && (
        <div className="wz-tbox wz-track-on-ask" role="dialog" aria-label={t('trackChanges')} data-track-on-ask="" style={{ left: at.left, top: at.top + 32 }}>
          <p>{t('trackOffAsk')}</p>
          <div className="wz-tbox-acts">
            <button type="button" className="wz-tbox-main" data-track-off="" onMouseDown={(e) => e.preventDefault()} onClick={() => { setAsked(false); stopTracking(entryId); }}>{t('trackTurnOff')}</button>
            <button type="button" data-track-keep="" onMouseDown={(e) => e.preventDefault()} onClick={() => setAsked(false)}>{t('trackKeep')}</button>
          </div>
        </div>
      )}
    </>,
    document.body,
  );
}
