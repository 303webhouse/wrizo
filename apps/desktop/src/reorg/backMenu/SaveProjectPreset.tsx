import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import { InkTip } from '../../components/ink/InkTip';
import { presetBar } from './myPresets';
import { useProjectName } from '../ReorgRail';
import { saveProjectPreset } from './myProjectPresets';
import { readProject, shapeFromProject, tickKey } from './projectShape';

// SAVE AS PRESET, A PROJECT (mockup A2 with the Kind reading Project; Fable, Dec 10, 6:25 pm). The name she types; what the preset will make, its Pages by the names she typed and each Board's first lines under it: the Plan's
// rows kept as a Page preset keeps them, every other line with a tick, ALL UNTICKED. The names she typed ARE kept and are said so under Kept. The Project is read once when the box opens; nothing is written until "Save Preset".

const SaveGlyph = () => (
  <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1">
    <path d="M1.5 1.5h9l2 2v9h-11z" /><path d="M4 1.5v3.5h5.5V1.5M4 12.5V8h6v4.5" />
  </svg>
);

export function SaveProjectPreset({ drawerId, onSaved, onClose }: { drawerId: string; onSaved: (name: string) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const read = useMemo(() => readProject(drawerId, t('reorgUntitled')), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const nameOf = useProjectName();
  const [name, setName] = useState(() => nameOf(drawerId));   // the Project's own name, there to keep or to type over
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

  const count = (n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', String(n)));
  const names = read.pages.filter((p) => p.name).length + read.boards.filter((b) => b.name).length;
  const kept: [DeskTermId, string][] = [
    ['myPresetKeptNames', count(names, 'myPresetNameCountOne', 'myPresetNameCount')],
    ['myPresetKeptDocs', count(read.pages.length, 'myPresetDocCountOne', 'myPresetDocCount')],
    ['myPresetKeptEachBoard', count(read.boards.length, 'myPresetBoardsOne', 'myPresetBoards')],
    ['myPresetKeptLinks', ''],
    ['myPresetKeptBox', ''],
    ['myPresetKeptFirsts', ticked.size ? t('myPresetFirstCount').replace('{n}', String(ticked.size)) : t('myPresetFirstNone')],
  ];
  const left: [DeskTermId, string][] = [
    ['myPresetLeftAllText', t('myPresetLeftAllTextSub')], ['myPresetLeftValues', ''], ['myPresetLeftPictures', ''], ['myPresetLeftBoxPicture', ''], ['myPresetLeftOther', ''],
  ];
  const tick = (key: string): void => {
    setFull(false);
    setTicked((was) => { const next = new Set(was); if (!next.delete(key)) next.add(key); return next; });
  };
  const save = (): void => {
    const done = saveProjectPreset(name, shapeFromProject(read, ticked));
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
    <div className="wz-pfs-scrim" data-save-preset-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-sap wz-win wz-win-lg" role="dialog" aria-modal="true" aria-label={t('myPresetSave')} data-save-preset="" data-save-project-preset="">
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
            <div className="wz-sap-kind" data-sap-kind="project">{t('myPresetKindProject')}</div>
            <div className="wz-pfs-colhead">{t('myPresetWillMake')}</div>
            <div className="wz-psap-make" data-sap-make="">
              <ul className="wz-pfs-list">
                {read.pages.map((p, i) => (
                  <li key={i} className="wz-pfs-line" data-sap-page="">
                    <span className="wz-pfs-bar" style={{ background: presetBar(p.sections[0]?.colour) }} aria-hidden="true" />
                    <span className={p.name ? 'wz-pfs-name' : 'wz-pfs-name wz-bsap-blank'}>{p.name ?? t('myPresetUnnamedDoc')}</span>
                    <span className="wz-bsap-lane">{count(p.sections.length, 'myPresetSectionOne', 'myPresetSections')}</span>
                  </li>
                ))}
              </ul>
              {read.boards.some((b) => b.lines.some((l) => l.title && !b.plan.has(l.id))) && <div className="wz-bsap-hint">{t('myPresetTickHint')}</div>}
              {read.boards.map((b) => (
                <section key={b.key} data-sap-board="">
                  <div className={b.name ? 'wz-psap-board' : 'wz-psap-board wz-bsap-blank'}>{b.name ?? t('myPresetUnnamedBoard')}</div>
                  <ul className="wz-pfs-list">
                    {b.lines.map((l) => {
                      const planned = b.plan.has(l.id);
                      const key = tickKey(b.key, l.id);
                      return (
                        <li key={l.id} className="wz-pfs-line" data-sap-line={l.level}>
                          <span className="wz-pfs-bar" style={{ background: presetBar(l.colour) }} aria-hidden="true" />
                          <label className="wz-bsap-row" style={{ paddingLeft: l.level * 16 }}>
                            <input type="checkbox" data-sap-tick="" checked={planned || ticked.has(key)} disabled={planned || !l.title}
                              aria-label={l.title ? t('myPresetTick').replace('{name}', () => l.title) : t('myPresetBlankCard')} onChange={() => tick(key)} />
                            <span className={l.title ? 'wz-pfs-name' : 'wz-pfs-name wz-bsap-blank'}>{l.title || t('myPresetBlankCard')}</span>
                          </label>
                          {planned ? <span className="wz-bsap-lane">{t('myPresetPlanKept')}</span> : l.lane && <span className="wz-bsap-lane">{l.lane}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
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
