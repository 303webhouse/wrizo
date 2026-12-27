import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import type { Box } from '../../types';
import { InkTip } from '../../components/ink/InkTip';
import { cardLines, shapeFromBoard } from '../../store/boardPreset';
import { presetBar } from './myPresets';
import { saveBoardPreset } from './myBoardPresets';

// SAVE AS PRESET, A BOARD (mockup A2 with the Kind reading Board; Fable, Dec 10, 11:30 am). The name she types; what the preset will make, every Card's first line with a tick, ALL UNTICKED (the only way a
// word of hers is kept); what is Kept and what is Left Behind. The Board is read once when the box opens and nothing is written until "Save Preset". Reached from the Board's menu, under ?plans=1.

const SaveGlyph = () => (
  <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1">
    <path d="M1.5 1.5h9l2 2v9h-11z" /><path d="M4 1.5v3.5h5.5V1.5M4 12.5V8h6v4.5" />
  </svg>
);

export function SaveBoardPreset({ boxes, suggest, onSaved, onClose }: { boxes: Box[]; suggest: string; onSaved: (name: string) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const read = useMemo(() => ({ all: boxes, lines: cardLines(boxes), shape: shapeFromBoard(boxes, new Set()) }), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const [name, setName] = useState(suggest);   // the Board's own name, there to keep or to type over
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set<string>());
  const [full, setFull] = useState(false);
  const field = useRef<HTMLInputElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    field.current?.focus();
    field.current?.select();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('input:not(:disabled), button:not(:disabled)')];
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

  const { lines, shape } = read;
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', String(n)));
  const asks = shape.cards.filter((c) => c.ask || c.hint).length;
  const kept: [DeskTermId, string][] = [
    ['myPresetKeptBoard', ''],
    ['myPresetKeptLanes', count(shape.lanes.length, 'myPresetLaneCountOne', 'myPresetLaneCount')],
    ['myPresetKeptPlaces', count(shape.cards.length, 'myPresetCardCountOne', 'myPresetCardCount')],
    ['myPresetKeptTypes', count(shape.kinds.length, 'myPresetTypeCountOne', 'myPresetTypeCount')],
    ['myPresetKeptCardAsks', count(asks, 'myPresetAskCountOne', 'myPresetAskCount')],
    ['myPresetKeptFirsts', ticked.size ? t('myPresetFirstCount').replace('{n}', String(ticked.size)) : t('myPresetFirstNone')],
  ];
  const left: [DeskTermId, string][] = [
    ['myPresetLeftCardText', t('myPresetLeftCardTextSub')], ['myPresetLeftValues', ''], ['myPresetLeftPictures', ''], ['myPresetLeftPages', ''],
  ];
  const tick = (id: string): void => {
    setFull(false);
    setTicked((was) => { const next = new Set(was); if (!next.delete(id)) next.add(id); return next; });
  };
  const save = (): void => {
    const done = saveBoardPreset(name, shapeFromBoard(read.all, ticked));
    if (done.ok) onSaved(name.trim());
    else if ('why' in done && done.why === 'full') setFull(true);
  };
  const column = (items: [DeskTermId, string][], mark: string) => (
    <ul className="wz-sap-list">
      {items.map(([k, sub]) => (
        <li key={k} className="wz-sap-item" data-sap-item={k}>
          <span className="wz-sap-mark" aria-hidden="true">{mark}</span>
          <span><span className="wz-sap-what">{t(k)}</span>{sub && <span className="wz-sap-sub">{sub}</span>}</span>
        </li>
      ))}
    </ul>
  );

  return createPortal(
    <div className="wz-pfs-scrim" data-save-preset-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}
      onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-sap wz-win wz-win-lg" role="dialog" aria-modal="true" aria-label={t('myPresetSave')} data-save-preset="" data-save-board-preset="">
        <div className="wz-pfs-head">
          <SaveGlyph />
          <span className="wz-pfs-title">{t('myPresetSave')}</span>
          <button type="button" className="wz-pfs-x" data-save-preset-close="" aria-label={t('planSecCancel')} data-tip={t('planSecCancel')} onClick={onClose}>×</button>
        </div>
        <div className="wz-pfs-body wz-sap-body">
          <div className="wz-pfs-col" data-sap-left="">
            <label className="wz-pfs-colhead" htmlFor="wz-sap-name">{t('myPresetName')}</label>
            <input id="wz-sap-name" ref={field} className="wz-sap-name" data-sap-name="" type="text" maxLength={120} autoComplete="off" value={name}
              onChange={(e) => { setName(e.target.value); setFull(false); }} onKeyDown={(e) => { if (e.key === 'Enter' && name.trim()) { e.preventDefault(); save(); } }} />
            <div className="wz-pfs-colhead">{t('myPresetKind')}</div>
            <div className="wz-sap-kind" data-sap-kind="board">{t('myPresetKindBoard')}</div>
            <div className="wz-pfs-colhead">{t('myPresetWillMake')}</div>
            {lines.some((l) => l.title) && <div className="wz-bsap-hint">{t('myPresetTickHint')}</div>}
            <ul className="wz-pfs-list wz-sap-make" data-sap-make="">
              {lines.map((l) => (
                <li key={l.id} className="wz-pfs-line" data-sap-line={l.level}>
                  <span className="wz-pfs-bar" style={{ background: presetBar(l.colour) }} aria-hidden="true" />
                  <label className="wz-bsap-row" style={{ paddingLeft: l.level * 16 }}>
                    <input type="checkbox" data-sap-tick="" checked={ticked.has(l.id)} disabled={!l.title} aria-label={l.title ? t('myPresetTick').replace('{name}', () => l.title) : t('myPresetBlankCard')} onChange={() => tick(l.id)} />
                    <span className={l.title ? 'wz-pfs-name' : 'wz-pfs-name wz-bsap-blank'}>{l.title || t('myPresetBlankCard')}</span>
                  </label>
                  {l.lane && <span className="wz-bsap-lane">{l.lane}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div className="wz-pfs-col" data-sap-kept="">
            <div className="wz-pfs-colhead">{t('myPresetKept')}</div>
            {column(kept, '✓')}
          </div>
          <div className="wz-pfs-col wz-sap-leftbehind" data-sap-behind="">
            <div className="wz-pfs-colhead">{t('myPresetLeft')}</div>
            {column(left, '×')}
          </div>
        </div>
        <div className="wz-pfs-foot">
          <span className="wz-pfs-footnote" data-sap-foot="" {...(full ? { role: 'alert' } : {})}>{t(full ? 'myPresetFull' : 'myPresetFoot')}</span>
          <button type="button" className="wz-pfs-btn wz-pfs-make wz-win-go" data-save-preset-save="" disabled={!name.trim()} onClick={save}>{t('myPresetSaveBtn')}</button>
        </div>
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  );
}
