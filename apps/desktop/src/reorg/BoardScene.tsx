import { scriptFormOf } from '../store/scriptMetrics';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { boardScene, readScene, unboardScene, type SceneBoarded, type SceneReading } from '../store/sceneBoard';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { boardName } from '../store/entryText';
import { flushOpenScript } from './search/openScript';

// BOARD THIS SCENE, THE WINDOW (PRESETS-B; Fable, Dec 24, next-wave brief 3). Her scene's lines with a tick each: action stands ticked, speech not. One press makes the frames on the script's Storyboard
// (store/sceneBoard.ts), then offers it: open it (one tap brings her back), or take the frames back. Nothing is written until the press; the script is never written.

export function BoardScene({ sectionId, sceneId, onClose }: { sectionId: string; sceneId: string; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [reading] = useState<SceneReading | null>(() => { flushOpenScript(sectionId); flushNow(); const page = getJournalEntry(sectionId); return readScene(page?.script, sceneId, scriptFormOf(page)); });
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => new Set(reading?.lines.filter((l) => l.ticked).map((l) => l.id)));
  const [done, setDone] = useState<SceneBoarded | null>(null);
  const [undone, setUndone] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    root.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('input, button:not(:disabled)')];
      if (!items.length) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next].focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); if (was?.isConnected) was.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const n = reading ? reading.lines.filter((l) => ticked.has(l.id)).length : 0;
  const make = () => { const made = boardScene(sectionId, sceneId, ticked, t('boardKindStoryboard')); if (made) { flushNow(); setDone(made); setUndone(false); } };
  const open = () => {
    const board = done && getJournalEntry(done.boardId);
    if (!board) return;
    const page = getJournalEntry(sectionId);
    flushNow();
    onClose();
    navigate(routeForEntry(board), { state: { fromBoardId: sectionId, fromBoardTitle: boardName(page?.text ?? '', t('reorgUntitled')).slice(0, 60), backHere: true } });
  };

  return createPortal(
    <div className="wz-pfs-scrim wz-bs-scrim" data-board-scene-scrim="" onKeyDown={(e) => e.stopPropagation()}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-bs" role="dialog" aria-modal="true" aria-label={t('sceneBoardDoor')} data-board-scene="">
        <div className="wz-pfs-head">
          <span className="wz-bs-title">{t('sceneBoardDoor')}</span>
          <span className="wz-bs-heading" data-bs-heading="">{reading?.heading || t('reorgUntitled')}</span>
        </div>
        <div className="wz-bs-body">
          {done ? (
            <p className="wz-pfs-note" role="status" data-bs-done="">{undone ? t('sceneBoardUndone') : t(done.frames === 1 ? 'sceneBoardDoneOne' : 'sceneBoardDone').replace('{n}', String(done.frames))}</p>
          ) : !reading?.lines.length ? (
            <p className="wz-pfs-note" data-bs-none="">{t('sceneBoardNone')}</p>
          ) : (
            <ul className="wz-bs-lines">
              {reading.lines.map((l) => (
                <li key={l.id}>
                  <label className="wz-bs-line">
                    <input type="checkbox" data-bs-line={l.id} checked={ticked.has(l.id)} onChange={(e) => setTicked((was) => { const next = new Set(was); if (e.target.checked) next.add(l.id); else next.delete(l.id); return next; })} />
                    <span>{l.text}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="wz-pfs-foot wz-bs-foot">
          {done ? (
            <>
              {!undone && <button type="button" className="wz-pfs-btn" data-bs-undo="" onClick={() => { if (unboardScene(done)) { flushNow(); setUndone(true); } }}>{t('graftUndo')}</button>}
              <button type="button" className="wz-pfs-btn" data-bs-close="" onClick={onClose}>{t('sceneBoardClose')}</button>
              {!undone && <button type="button" className="wz-pfs-btn wz-pfs-make" data-bs-open="" onClick={open}>{t('sceneBoardOpen')}</button>}
            </>
          ) : (
            <>
              <button type="button" className="wz-pfs-btn" data-bs-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
              <button type="button" className="wz-pfs-btn wz-pfs-make" data-bs-make="" disabled={!n} onClick={make}>{t(n === 1 ? 'sceneBoardMakeOne' : 'sceneBoardMake').replace('{n}', String(n))}</button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
