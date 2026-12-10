import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { NAMED_KINDS, withNamedKind, type NamedKind } from '../../store/boardKind';
import { birth, mintUnbornId, readDescriptor, unbornHref } from '../../store/unbornPage';
import { flushNow, generateId } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { requestBoardInk } from '../../components/ink/boardInkIntent';
import { KIND_LINE, KIND_WORD, KindMark } from './kindParts';
import { closeNewBoard, useNewBoardAsk, type NewBoardAsk } from './newBoardAsk';

// NEW BOARD (mockup B10a): a name, the six kinds with their one line, Cancel and "Make Board". Nothing is written until "Make Board": then the Board is born with its name and kind in one act.

function Dialog({ ask }: { ask: NewBoardAsk }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<NamedKind>('blank');
  const root = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    field.current?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeNewBoard(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('button, input')];
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : (at < 0 || at === items.length - 1 ? 0 : at + 1);
      e.preventDefault();
      items[next]?.focus();
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); was?.focus?.(); };
  }, []);

  const make = (): void => {
    const where = ask.where();
    closeNewBoard();
    if (!where) return;
    flushNow();
    const born = birth(mintUnbornId(), readDescriptor(unbornHref({ ...where, kind: 'board' }).split('?')[1] ?? ''), { text: name.trim(), boxes: withNamedKind([], kind, generateId) });
    flushNow();
    if (kind === 'map') requestBoardInk(born.id);
    navigate(routeForEntry(born), { state: ask.state });
  };
  // the tiles are one choice: the arrows move it
  const walk = (e: React.KeyboardEvent): void => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = NAMED_KINDS[(NAMED_KINDS.indexOf(kind) + step + NAMED_KINDS.length) % NAMED_KINDS.length];
    setKind(next);
    root.current?.querySelector<HTMLElement>(`[data-kind-tile="${next}"]`)?.focus();
  };

  return createPortal(
    <div className="wz-newboard-scrim" onPointerDown={(e) => { if (e.target === e.currentTarget) closeNewBoard(); }}>
      <div ref={root} className="wz-newboard" role="dialog" aria-modal="true" aria-label={t('newBoardTitle')} data-new-board="">
        <div className="wz-newboard-head">
          <KindMark kind="storyboard" size={16} />
          <span className="wz-newboard-title" data-new-board-title="">{t('newBoardTitle')}</span>
          <button type="button" className="wz-newboard-x" data-new-board-x="" aria-label={t('newBoardCancel')} title={t('newBoardCancel')} onClick={closeNewBoard}>×</button>
        </div>
        <div className="wz-newboard-body">
          <input ref={field} className="wz-newboard-name" data-new-board-name="" value={name} placeholder={t('newBoardName')} aria-label={t('newBoardName')}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); make(); } }} />
          <div className="wz-newboard-label" data-new-board-kind-label="" id="wz-newboard-kind">{t('newBoardKind')}</div>
          <div className="wz-newboard-tiles" role="radiogroup" aria-labelledby="wz-newboard-kind" onKeyDown={walk}>
            {NAMED_KINDS.map((k) => (
              <button key={k} type="button" role="radio" className="wz-newboard-tile" data-kind-tile={k} aria-checked={k === kind} onClick={() => setKind(k)}>
                <KindMark kind={k} size={22} />
                <span className="wz-newboard-tile-name" data-kind-name="">{t(KIND_WORD[k])}</span>
                <span className="wz-newboard-tile-line" data-kind-line="">{t(KIND_LINE[k])}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="wz-newboard-foot">
          <span className="wz-newboard-footnote" data-new-board-foot="">{t('newBoardFoot')}</span>
          <button type="button" className="wz-newboard-btn" data-new-board-cancel="" onClick={closeNewBoard}>{t('newBoardCancel')}</button>
          <button type="button" className="wz-newboard-btn wz-newboard-make" data-new-board-make="" onClick={make}>{t('newBoardMake')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function NewBoardHost() {
  const ask = useNewBoardAsk();
  return ask ? <Dialog ask={ask} /> : null;
}
