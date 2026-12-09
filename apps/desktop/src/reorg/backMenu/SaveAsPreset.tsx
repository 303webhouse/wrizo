import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { DeskTermId } from '../../store/lexicon/terms';
import type { StyleGuide } from '../../types';
import { InkTip } from '../../components/ink/InkTip';
import { colorHex, colorSlot } from '../parts';
import { savePreset, shapeFromPage } from './myPresets';

// SAVE AS PRESET (My Presets, step 2 P1; mockup A2). Her Page's shape: the name she types, what the preset will make, what is Kept and what is Left Behind. A view over myPresets.ts: the Page is read once when the box opens and
// nothing is written until "Save Preset". Reached from the foot of the Plan tab's Presets list, under ?plans=1. The Kind shows Page only: Board and Project presets are not built yet.

const GUIDE_TERM: Record<StyleGuide, DeskTermId> = { mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' };
// the slot's EDGE colour, as A Plan From My Sections draws it (slot a's fill is transparent)
const bar = (colour: string | undefined): CSSProperties => {
  const slot = colorSlot(colour);
  return { background: colorHex(colour) ?? (slot ? `var(--reorg-tag-${slot}-edge)` : 'var(--ink-border-strong)') };
};
const SaveGlyph = () => (
  <svg className="wz-pfs-glyph" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1">
    <path d="M1.5 1.5h9l2 2v9h-11z" /><path d="M4 1.5v3.5h5.5V1.5M4 12.5V8h6v4.5" />
  </svg>
);

export function SaveAsPreset({ pageId, onSaved, onClose }: { pageId: string; onSaved: (presetId: string, name: string) => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const shape = useMemo(() => shapeFromPage(pageId), [pageId]);
  const [name, setName] = useState('');
  const [full, setFull] = useState(false);
  const field = useRef<HTMLInputElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    field.current?.focus();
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
    return () => { window.removeEventListener('keydown', key, true); was?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!shape) return null;

  const count = (n: number, one: DeskTermId, many: DeskTermId): string => (n === 1 ? t(one) : t(many).replace('{n}', n.toLocaleString('en-US')));
  const first = shape.sections[0]?.name;
  const last = shape.sections[shape.sections.length - 1]?.name;
  const sections = count(shape.sections.length, 'myPresetSectionOne', 'myPresetSections');
  const span = shape.sections.length > 1 && first && last ? `${sections} · ${t('myPresetSpan').replace('{first}', first).replace('{last}', last)}` : sections;
  const setup = [t('myPresetPaper'), shape.style ? t(GUIDE_TERM[shape.style]) : ''].filter(Boolean).join(' · ');
  const kept: [DeskTermId, string][] = [
    ['myPresetKeptSections', span], ['myPresetKeptColours', ''], ['myPresetKeptSetup', setup],
    ['myPresetKeptRows', count(shape.rows.length, 'myPresetRowOne', 'myPresetRows')], ['myPresetKeptAsks', t('myPresetKeptAsksSub')],
  ];
  const left: [DeskTermId, string][] = [
    ['myPresetLeftWords', count(shape.words, 'myPresetStayOne', 'myPresetStay')], ['myPresetLeftSources', ''], ['myPresetLeftFeedback', ''],
  ];
  // "What It Will Make": her Plan's rows, or her Sections when there is no Plan
  const lines = shape.rows.length
    ? shape.rows.map((r) => ({ text: r.name, level: r.level, colour: r.colour ?? (r.section !== undefined ? shape.sections[r.section]?.colour : undefined) }))
    : shape.sections.map((s) => ({ text: s.name ?? t('myPresetUnnamed'), level: s.level, colour: s.colour }));
  const save = (): void => {
    const done = savePreset(name, shape);
    if (done.ok) onSaved(done.id, name.trim());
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

  // the side panel closes itself on a key typed outside it (Tutor.tsx, on the document), and this box is outside it: its keys stop here, so the panel and its Undo line are still there after Save
  return createPortal(
    <div className="wz-pfs-scrim" data-save-preset-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className="wz-pfs wz-sap" role="dialog" aria-modal="true" aria-label={t('myPresetSave')} data-save-preset="">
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
            <div className="wz-sap-kind" data-sap-kind="page">{t('myPresetKindPage')}</div>
            <div className="wz-pfs-colhead">{t('myPresetWillMake')}</div>
            <ul className="wz-pfs-list wz-sap-make" data-sap-make="">
              {lines.map((l, i) => (
                <li key={i} className="wz-pfs-line" data-sap-line={l.level}>
                  <span className="wz-pfs-bar" style={bar(l.colour)} aria-hidden="true" />
                  <span className="wz-pfs-dots" aria-hidden="true">⠿</span>
                  <span className="wz-pfs-name" style={{ paddingLeft: l.level * 16 }}>{l.text}</span>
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
          <button type="button" className="wz-pfs-btn" data-save-preset-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
          <button type="button" className="wz-pfs-btn wz-pfs-make" data-save-preset-save="" disabled={!name.trim()} onClick={save}>{t('myPresetSaveBtn')}</button>
        </div>
        <InkTip root={root} />
      </div>
    </div>,
    document.body,
  );
}
