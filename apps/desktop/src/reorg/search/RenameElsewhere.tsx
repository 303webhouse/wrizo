import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { countLeft, placesLeft, renamePlaces } from './elsewhere';
import { snippet, findAll } from './searchFind';
import type { JournalEntry } from '../../types';

export interface ElseDone { from: string; to: string; undo: () => void }

/** Rename Everywhere, for what Replace leaves (Fable, Dec 27): both names filled in, the Cards and notes listed, one press, one Undo. */
export function RenameElsewhere({ entry, from, to, onDone, onClose }: { entry: JournalEntry; from: string; to: string; onDone: (done: ElseDone) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const [was, setWas] = useState(from);
  const [now, setNow] = useState(to);
  const places = useMemo(() => placesLeft(entry, was.trim()), [entry, was]);
  const n = countLeft(places);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, []);
  const go = () => {
    if (!n || !now.trim() || now === was) return;
    const done = renamePlaces(places, was.trim(), now.trim());
    onDone({ from: was.trim(), to: now.trim(), undo: done.undo });
  };
  return createPortal(
    <div className="wz-refs-veil" data-rename-else-window="">
      <div ref={box} tabIndex={-1} className="wz-refs wz-win" role="dialog" aria-modal="true" aria-label={t('scriptRename')}
        onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); onClose(); } if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); go(); } }}>
        <div className="wz-refs-head wz-win-head">{t('scriptRename')}</div>
        <div className="wz-win-pairs">
          <label className="wz-refs-file"><span>{t('scriptRenameOld')}</span><input type="text" data-rename-else-old="" value={was} maxLength={60} onChange={(e) => setWas(e.target.value)} /></label>
          <label className="wz-refs-file"><span>{t('scriptRenameNew')}</span><input type="text" data-rename-else-new="" value={now} maxLength={60} onChange={(e) => setNow(e.target.value)} /></label>
        </div>
        <ul className="wz-refs-list wz-rn-else">
          {places.map((p) => {
            const words = [p.title, p.text].filter(Boolean).join(' · '), at = findAll(words, was.trim())[0] ?? 0, [before, hit, after] = snippet(words, at, was.trim().length);
            return <li key={`${p.boardId} ${p.boxId}`} data-rename-else-place="">{before}<mark>{hit}</mark>{after}</li>;
          })}
        </ul>
        <p className="wz-refs-note">{t('scriptRenameNothing')}</p>
        <div className="wz-refs-acts wz-win-foot">
          <button type="button" className="wz-win-cancel" data-rename-else-cancel="" onClick={onClose}>{t('scriptRenameCancel')}</button>
          {n > 0 && !!now.trim() && now !== was && <button type="button" className="wz-win-go" data-rename-else-go="" onClick={go}>{t('scriptRenameGo').replace('{n}', String(n))}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
