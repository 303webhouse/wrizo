import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useScriptT } from './scriptPlanWords';
import type { Meeting } from './planPresetMeet';

// THE ONE QUESTION A PRESET ASKS OF A PLAN THAT HAS ROWS (step 4 S3; mockup B6): Add to This Plan · New Plan · Replace, each with a small picture of the result. It is a view only: nothing is written until she
// presses the button at its foot (planPresetMeet.ts does the writing), and Cancel, Escape, the x and a press outside write nothing. It lies over the desk; nothing under it moves.
// The box is A Plan From My Sections' own (.wz-pfs, PlanFromSections.tsx).

const WIDTHS = [58, 78, 55, 66, 42, 70, 50, 62, 74];
const Bars = ({ hers, theirs }: { hers: number; theirs: number }) => (
  <span className="wz-meet-pic" aria-hidden="true">
    {Array.from({ length: hers }, (_, i) => <i key={`h${i}`} data-meet-bar="hers" style={{ width: `${WIDTHS[i % WIDTHS.length]}%` }} />)}
    {Array.from({ length: theirs }, (_, i) => <i key={`t${i}`} data-meet-bar="preset" style={{ width: `${WIDTHS[(i + 3) % WIDTHS.length]}%` }} />)}
  </span>
);

export function PresetMeets({ script = false, preset, plan, have, adding, onPick, onClose }: { /** a screenplay's Structure: its own words */ script?: boolean; preset: string; plan: string; have: number; adding: number; onPick: (choice: Meeting) => void; onClose: () => void }) {
  const t = useScriptT(script);
  const [choice, setChoice] = useState<Meeting>('add');
  const go = useRef<HTMLButtonElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    go.current?.focus();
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

  const title = t('planMeetTitle').replace('{preset}', () => preset);
  const names: Record<Meeting, string> = { add: t('planMeetAdd'), new: t('planNew'), replace: t('planMeetReplace') };
  const says: Record<Meeting, string> = { add: t('planMeetAddLine'), new: t('planMeetNewLine'), replace: (have === 1 ? t('planMeetReplaceLineOne') : t('planMeetReplaceLine')).replace('{n}', String(have)) };
  const shown = Math.min(have, 4), come = Math.min(adding, 5);

  return createPortal(
    <div className="wz-pfs-scrim" data-plan-meets-scrim="" onKeyDown={(e) => e.stopPropagation()} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={root} tabIndex={-1} className="wz-pfs" role="dialog" aria-modal="true" aria-label={title} data-plan-meets="">
        <div className="wz-pfs-head">
          <span className="wz-pfs-title">{title}</span>
          <button type="button" className="wz-pfs-x" data-meet-close="" aria-label={t('planSecCancel')} title={t('planSecCancel')} onClick={onClose}>×</button>
        </div>
        <div className="wz-meet-body">
          <p className="wz-meet-line" data-meet-line="">{(have === 1 ? t('planMeetLineOne') : t('planMeetLine')).replace('{n}', String(have)).replace('{m}', String(adding)).replace('{plan}', () => plan)}</p>
          <div className="wz-meet-choices">
            {(['add', 'new', 'replace'] as const).map((c) => (
              <button key={c} type="button" className="wz-meet-choice" data-meet={c} aria-pressed={choice === c} onClick={() => setChoice(c)}>
                <span className="wz-meet-name" data-meet-name="">{names[c]}</span>
                <span className="wz-meet-says" data-meet-says="">{says[c]}</span>
                <Bars hers={c === 'add' ? shown : 0} theirs={come} />
              </button>
            ))}
          </div>
        </div>
        <div className="wz-pfs-foot">
          <span className="wz-pfs-footnote">{t('planMeetFoot')}</span>
          <button type="button" className="wz-pfs-btn" data-meet-cancel="" onClick={onClose}>{t('planSecCancel')}</button>
          <button ref={go} type="button" className="wz-pfs-btn wz-pfs-make" data-meet-go="" onClick={() => onPick(choice)}>{names[choice]}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
