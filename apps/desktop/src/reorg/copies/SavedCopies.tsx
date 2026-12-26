// THE SAVED COPIES FOLD (the brief, section 2): in the Text menu, under Track Changes, closed as it comes. A name if she likes, Save a Copy, and her copies,
// newest first. A press opens one beside her Page; the bin on a row deletes it, with Undo until her next act.
import { memo, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { DrawerNote } from '../../components/DrawerNote';
import { FootFold } from '../TextFolds';
import { useDeskLexicon } from '../../store/deskLexicon';
import { subscribe } from '../../store/persistence';
import { deleteCopy, saveCopy, savedCopiesOf, undoDeleteCopy } from '../../store/savedCopies';
import { closeCopy, openCopy, useCopyBeside } from '../../store/copyBeside';
import { openMenuAt } from '../../store/menusDrawers';
import { docOfPage } from '../pageActs';
import { dayOf, momentOf, timeOf, wordsOf } from './copyWords';
import './copies.css';

const hold = (e: MouseEvent) => e.preventDefault();
const SHOW = 'wz-show-copies';
let asked = false;   // asked for before the fold was drawn (the Text menu was shut)

/** Find or Do: the Text menu, this fold open, the caret in the name's field. From Free Write she goes to Draft first, where the menu is. */
export function askCopies(tries = 0): void {
  asked = true;
  openMenuAt('text');
  window.setTimeout(() => {
    if (!asked) return;
    if (document.querySelector('[data-copies]')) { window.dispatchEvent(new CustomEvent(SHOW)); return; }
    if (tries === 0) document.querySelector<HTMLElement>('[data-mode-key="draft"]')?.click();
    if (tries < 12) askCopies(tries + 1); else asked = false;
  }, 150);
}

// (memoised: her keys redraw the menu, never this; it reads her copies when the store says something changed)
export const SavedCopies = memo(function SavedCopies({ entryId, foot }: { entryId: string; /** a row of the Text menu's foot, as its neighbours are (Fable, Dec 26); else a fold with its own heading */ foot?: boolean }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [lit, setLit] = useState<string | null>(null);
  const [gone, setGone] = useState<{ id: string; held: string } | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const beside = useCopyBeside();
  const stamp = useSyncExternalStore(subscribe, () => savedCopiesOf(entryId).map((c) => `${c.id} ${c.name} ${c.words}`).join('|'));
  const copies = stamp ? savedCopiesOf(entryId) : [];

  useEffect(() => {
    const show = (): void => { asked = false; if (foot) root.current?.querySelector<HTMLElement>('[data-text-fold="copies"][aria-expanded="false"]')?.click(); else setOpen(true); window.setTimeout(() => field.current?.focus(), 60); };
    window.addEventListener(SHOW, show);
    if (asked) show();
    return () => window.removeEventListener(SHOW, show);
  }, []);
  useEffect(() => { if (!lit) return undefined; const h = window.setTimeout(() => setLit(null), 1800); return () => window.clearTimeout(h); }, [lit]);
  // "Copy deleted." stands until her next act: a press or a key anywhere but its own Undo
  useEffect(() => {
    if (!gone) return undefined;
    const next = (e: Event): void => { if (!(e.target as Element | null)?.closest?.('[data-copies-undo]') && !(e instanceof KeyboardEvent && (e.key === 'Tab' || e.key === 'Shift'))) setGone(null); };
    const h = window.setTimeout(() => { document.addEventListener('pointerdown', next, true); document.addEventListener('keydown', next, true); }, 0);
    return () => { window.clearTimeout(h); document.removeEventListener('pointerdown', next, true); document.removeEventListener('keydown', next, true); };
  }, [gone]);

  const save = (): void => {
    const id = saveCopy(entryId, name);
    if (!id) return;
    setName('');
    setLit(id);
  };
  const bin = (id: string): void => {
    const held = deleteCopy(id);
    if (!held) return;
    if (beside?.copy === id) closeCopy();
    setGone({ id, held });
  };

  const inside = (
    <>
        <div className="wz-copies-new">
          <input ref={field} className="wz-copies-name" data-copy-name="" type="text" maxLength={120} value={name} placeholder={t('copyNameHint')} aria-label={t('copyNameHint')}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); save(); } }} />
          <button type="button" className="wz-copies-save" data-copy-save="" onMouseDown={hold} onClick={save}>{t('copySave')}</button>
          {foot && <span className="wz-copies-help"><DrawerNote label={t('copyHelpLabel')}>{t('copyHelp')}</DrawerNote></span>}
        </div>
        {gone && (
          <p className="wz-copies-gone" role="status">
            {t('copyDeleted')} <button type="button" data-copies-undo="" onMouseDown={hold} onClick={() => { undoDeleteCopy(gone.id, gone.held); setLit(gone.id); setGone(null); }}>{t('copyUndo')}</button>
          </p>
        )}
        {copies.length > 0 && (
          <ul className="wz-copies-list">
            {copies.map((c) => (
              <li key={c.id} data-copy-row={c.id} data-lit={lit === c.id ? '' : undefined} data-open={beside?.copy === c.id ? '' : undefined}>
                <button type="button" className="wz-copies-row" data-copy-open="" onMouseDown={hold} onClick={() => openCopy(c.id, entryId, docOfPage(entryId)?.parts.map((p) => p.id) ?? [entryId])}>
                  <span className="wz-copies-title">{c.name || dayOf(c.at)}</span>
                  <span className="wz-copies-meta">{c.name ? momentOf(t, c.at) : timeOf(c.at)} · {wordsOf(t, c.words)}</span>
                </button>
                <button type="button" className="wz-copies-bin" data-copy-delete="" aria-label={t('copyDelete')} title={t('copyDelete')} onMouseDown={hold} onClick={() => bin(c.id)}>
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.6 8.5h6.8l.6-8.5M6.6 7v4M9.4 7v4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
                </button>
              </li>
            ))}
          </ul>
        )}
    </>
  );

  if (foot) {
    return (
      <div ref={root} className="wz-copies wz-copies--foot" data-copies="">
        <FootFold k="copies" label={t('savedCopies')} quiet={copies.length ? String(copies.length) : undefined}><div className="wz-copies-body">{inside}</div></FootFold>
      </div>
    );
  }
  return (
    <div ref={root} className="reorg-text-fold wz-copies" data-text-fold-wrap="copies" data-copies="">
      <div className="reorg-text-fold-head">
        <button type="button" className="reorg-text-fold-btn" data-text-fold="copies" data-copies-fold="" aria-expanded={open ? 'true' : 'false'} onMouseDown={hold} onClick={() => setOpen((o) => !o)}>
          <span className="wz-sliver-h reorg-text-fold-word">{t('savedCopies')}</span><span className="reorg-text-fold-mark" aria-hidden="true">{open ? '▾' : '▸'}</span>
        </button>
        <span className="reorg-text-fold-aside"><DrawerNote label={t('copyHelpLabel')}>{t('copyHelp')}</DrawerNote></span>
      </div>
      <div className="reorg-text-fold-body wz-copies-body" data-text-fold-body="copies" hidden={!open}>
        {inside}
      </div>
    </div>
  );
});
