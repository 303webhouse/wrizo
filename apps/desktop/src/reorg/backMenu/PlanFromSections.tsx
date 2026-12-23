import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useScriptT } from './scriptPlanWords';
import { menuTypeOf } from '../docSettings';
import { sectionsForPlan, type SectionLine } from './planSections';

// A PLAN FROM MY SECTIONS (the Plan's basics, slice S3; mockup B9): her Sections on the left in their own order with their words, the rows they will make on the right, "Make the Plan" and Cancel.
// It is only a view over planSections.ts: the Sections are read when it opens and nothing is written until "Make the Plan". Reached from the empty Plan and from the foot of the Presets list.

// the slot's EDGE colour: slot a's fill is transparent (its tag is an outline), so its edge is what shows
const bar = (s: SectionLine): CSSProperties => ({ background: s.hex ?? (s.color ? `var(--reorg-tag-${s.color}-edge)` : 'var(--ink-border-strong)') });
const SectionGlyph = () => (
  <svg className="wz-pfs-glyph" viewBox="0 0 12 14" width="12" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.1">
    <rect x="1" y="1" width="10" height="12" /><path d="M3.5 4.5h5M3.5 7h5M3.5 9.5h5" />
  </svg>
);

export function PlanFromSections({ pageId, onMake, onClose }: { pageId: string; onMake: () => void; onClose: () => void }) {
  const t = useScriptT(menuTypeOf(pageId) === 'script');
  const lines = useMemo(() => sectionsForPlan(pageId), [pageId]);
  const rows = lines.filter((s) => !s.hasRow);
  const make = useRef<HTMLButtonElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    (make.current && !make.current.disabled ? make.current : root.current)?.focus();
    const key = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('button:not(:disabled)')];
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
  const wordsOf = (n: number): string => (n <= 0 ? t('planSecNoWords') : n === 1 ? t('planSecWordsOne') : t('planSecWords').replace('{n}', n.toLocaleString('en-US')));

  return createPortal(
    <div className="wz-pfs-scrim" data-plan-sections-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className="wz-pfs" role="dialog" aria-modal="true" aria-label={t('planSecTitle')} data-plan-sections="">
        <div className="wz-pfs-head">
          <SectionGlyph />
          <span className="wz-pfs-title">{t('planSecTitle')}</span>
          <button type="button" className="wz-pfs-x" data-plan-sections-close="" aria-label={t('planSecCancel')} title={t('planSecCancel')} onClick={onClose}>×</button>
        </div>
        <div className="wz-pfs-body">
          <div className="wz-pfs-col" data-plan-sections-left="">
            <div className="wz-pfs-colhead">{(lines.length === 1 ? t('planSecLeftOne') : t('planSecLeft')).replace('{n}', String(lines.length))}</div>
            <ul className="wz-pfs-list">
              {lines.map((s) => (
                <li key={s.id} className="wz-pfs-line" data-pfs-section={s.id}>
                  <span className="wz-pfs-bar" style={bar(s)} aria-hidden="true" />
                  <SectionGlyph />
                  <span className="wz-pfs-name">{s.name}</span>
                  <span className="wz-pfs-words" data-pfs-words={s.words}>{wordsOf(s.words)}</span>
                </li>
              ))}
            </ul>
          </div>
          <span className="wz-pfs-arrow" aria-hidden="true">→</span>
          <div className="wz-pfs-col" data-plan-sections-right="">
            <div className="wz-pfs-colhead">{(rows.length === 1 ? t('planSecRightOne') : t('planSecRight')).replace('{n}', String(rows.length))}</div>
            <ul className="wz-pfs-list">
              {rows.map((s) => (
                <li key={s.id} className="wz-pfs-line" data-pfs-row={s.id}>
                  <span className="wz-pfs-bar" style={bar(s)} aria-hidden="true" />
                  <span className="wz-pfs-dots" aria-hidden="true">⠿</span>
                  <span className="wz-pfs-name">{s.name}</span>
                  {s.words > 0 && <span className="wz-pfs-tick" data-pfs-tick="" aria-hidden="true">✓</span>}
                </li>
              ))}
            </ul>
            <p className="wz-pfs-note">{t('planSecNote')}</p>
          </div>
        </div>
        <div className="wz-pfs-foot">
          <span className="wz-pfs-footnote">{t('planSecFoot')}</span>
          <button type="button" className="wz-pfs-btn" data-plan-sections-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
          <button ref={make} type="button" className="wz-pfs-btn wz-pfs-make" data-plan-sections-make="" disabled={rows.length === 0} onClick={onMake}>{t('planSecMake')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
