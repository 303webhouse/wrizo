// HER MARKS, THE LIST (INK, Dec 23; Marks tip 1, Fable's brief 8:53 am section 1 and 2): at the head of Feedback, on a Page in Draft or Revise: `MARKS 6`, an eye at its right, the three colours, then a row for each mark in the order they run down the page.
// A press on a row sends the page there; a press on a colour marks the words she has selected; the bin takes one mark off. It reads the open Page's marks (store/markState.ts) and asks the Page's editor by window event (store/markEvents.ts): the Tutor holds no editor and no text setter (A13).
// A mousedown on any of its buttons is kept from taking focus, so her selection on the page stands while she presses.
import { useMemo, useSyncExternalStore } from 'react';
import { getJournalEntry } from '../../store/persistence';
import { marksOfSettings } from '../../store/partMarks';
import { partsOfDoc } from '../parts';
import type { DeskTermId } from '../../store/lexicon/terms';
import { askMarks } from '../../store/markEvents';
import { markSelected, markSubscribe, markView, type MarkCause } from '../../store/markState';
import type { MarkColour } from '../../store/markOps';

const COLOURS: Array<{ c: MarkColour; term: DeskTermId }> = [{ c: 1, term: 'marksBlue' }, { c: 2, term: 'marksRose' }, { c: 3, term: 'marksStone' }];
const keep = (e: { preventDefault: () => void }) => e.preventDefault();
// the list follows what she does at her pause and at each press, never each key (the 'text' cause is for the rows; this reads 'pause')
const listen = (id: string) => (fn: () => void) => markSubscribe(id, (cause: MarkCause) => { if (cause !== 'text') fn(); });

function CommentGlyph() {
  return <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2.5 3h11v7.5H7L4 13v-2.5H2.5z" /></svg>;
}

function Eye({ on }: { on: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z" />
      <circle cx="8" cy="8" r="2" />
      {!on && <path d="M2.5 13.5l11-11" />}
    </svg>
  );
}

// IN OTHER SECTIONS (brief 2.8): the list is the Section she is on; if the Doc's other Sections hold marks, one folded line says how many, and open it groups them by Section. A press goes there.
function otherSections(entryId: string): { total: number; rows: Array<{ id: string; name: string; n: number }> } {
  const doc = getJournalEntry(entryId)?.projectId;
  if (!doc) return { total: 0, rows: [] };
  const rows = partsOfDoc(doc).filter((p) => p.id !== entryId)
    .map((p) => ({ id: p.id, name: p.name, n: marksOfSettings(getJournalEntry(p.id)?.pageSettings).filter((m) => !m.gone).length }))
    .filter((r) => r.n > 0);
  return { total: rows.reduce((a, r) => a + r.n, 0), rows };
}

export function MarksList({ t, entryId, onGo, heading }: { t: (k: DeskTermId) => string; entryId: string; onGo?: (id: string) => void; /** in Feedback on a Page: this word over the list, with no count and no "none yet" line */ heading?: string }) {
  const snap = useSyncExternalStore(listen(entryId), () => markView(entryId));
  const others = useMemo(() => otherSections(entryId), [entryId, snap]);   // eslint-disable-line react-hooks/exhaustive-deps
  const selected = useSyncExternalStore(listen(entryId), () => markSelected(entryId));
  return (
    <div className="wz-marks" data-marks="" data-drawn="" data-marks-count={snap.count}>
      <div className="wz-marks-head">
        <span className="wz-marks-title" data-marks-title="">{heading ?? `${t('marksHead')} ${snap.count}`}</span>
        <button type="button" className="wz-marks-eye drawn-btn" data-marks-eye="" aria-pressed={snap.show} aria-label={t(snap.show ? 'marksHide' : 'marksShow')} title={t(snap.show ? 'marksHide' : 'marksShow')}
          onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'eye' })}><Eye on={snap.show} /><span className="wz-marks-word" aria-hidden="true">{t(snap.show ? 'marksHide' : 'marksShow')}</span></button>
      </div>
      <div className="wz-marks-colours" role="group">
        {COLOURS.map(({ c, term }) => (
          <button key={c} type="button" className={`wz-marks-colour drawn-btn wz-marks-${c}`} data-mark-colour={c} disabled={!selected || snap.atCap}
            onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'paint', c })} title={t(term)} aria-label={t(term)}>
            <span className="wz-marks-chip" aria-hidden="true">{t('marksChip')}</span>
          </button>
        ))}
        <button type="button" className="wz-marks-colour drawn-btn wz-marks-comment" data-mark-comment="" disabled={!selected} onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'comment' })} title={t('marksComment')} aria-label={t('marksComment')}>
          <CommentGlyph /><span className="wz-marks-word" aria-hidden="true">{t('marksComment')}</span>
        </button>
      </div>
      {snap.atCap && <p className="wz-marks-note" data-marks-cap="">{t('marksAtCap')}</p>}
      {snap.count === 0 && !snap.atCap && !heading && <p className="wz-marks-note" data-marks-none="">{t('marksNone')}</p>}
      {snap.count > 0 && (
        <ul className="wz-marks-rows" data-marks-rows="">
          {snap.rows.map((r) => (
            <li key={r.id} className="wz-marks-row" data-mark-row={r.id} data-mark-colour={r.c} data-comment={r.note !== null ? 'true' : undefined} data-gone={r.gone ? 'true' : undefined} data-lit={snap.lit.includes(r.id) ? 'true' : undefined} data-open={snap.box === r.id ? 'true' : undefined}>
              <button type="button" className={`wz-marks-go wz-marks-${r.c}`} disabled={r.gone} onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'jump', mark: r.id })}>
                {r.n !== null ? <span className={`wz-marks-num wz-marknum-${r.c}`} data-mark-n={r.n} aria-hidden="true">{r.n}</span> : <span className="wz-marks-swatch" aria-hidden="true" />}
                {r.note !== null
                  ? <span className="wz-marks-said"><span className="wz-marks-comment-words">{r.note}</span><span className="wz-marks-words">{r.gone ? t('marksGoneNote') : r.words}</span></span>
                  : <span className="wz-marks-words">{r.words}</span>}
              </button>
              {/* a Comment's row has Delete Comment in plain sight, which takes the words alone (Fable, Dec 30); the x beside it takes the whole mark, as ever */}
              {r.note !== null && (
                <button type="button" className="wz-marks-uncomment" data-mark-uncomment={r.id} aria-label={t('marksCommentDelete')} title={t('marksCommentDelete')} onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'uncomment', mark: r.id })}>
                  <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2.5 3.5h11v7H8l-3 2.5v-2.5H2.5zM6.2 5.2l3.6 3.6M9.8 5.2L6.2 8.8" /></svg>
                </button>
              )}
              <button type="button" className="wz-marks-bin" data-mark-bin={r.id} aria-label={t('marksBin')} title={t('marksBin')} onMouseDown={keep} onClick={() => askMarks(entryId, { op: 'bin', mark: r.id })}>{'×'}</button>
            </li>
          ))}
        </ul>
      )}
      {others.total > 0 && (
        <details className="wz-marks-others" data-marks-others={others.total}>
          <summary>{t('marksOthers')} {others.total}</summary>
          <ul className="wz-marks-rows">
            {others.rows.map((r) => (
              <li key={r.id} className="wz-marks-row"><button type="button" className="wz-marks-go" data-marks-other={r.id} onClick={() => onGo?.(r.id)}><span className="wz-marks-words">{r.name}</span><span>{r.n}</span></button></li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
