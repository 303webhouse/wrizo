import { useRef } from 'react';
import { InkTip } from '../../components/ink/InkTip';
import type { DeskTermId } from '../../store/lexicon/terms';

// THE PLAN'S GENRE TAG (step 4 S4; mockup B7): under the Plan's label, the set's name with two pictures: the eye takes its rows off the screen (a look, never saved) and the cross takes them off the Plan.
// Each picture names itself under the pointer and on keyboard focus (InkTip), and to a screen reader.
export function PlanSetTag({ t, id, name, away, onEye, onRemove }: { t: (k: DeskTermId) => string; id: string; name: string; away: boolean; onEye: () => void; onRemove: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const eye = t(away ? 'planSetShow' : 'planSetHide');
  return (
    <div ref={root} className="wz-plan-set" data-plan-set={id} data-plan-set-away={away ? '' : undefined}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M8 2 14 5 8 8 2 5Z" /><path d="M2 8.2 8 11.2 14 8.2M2 11 8 14 14 11" /></svg>
      <span className="wz-plan-set-tag">
        <span className="wz-plan-set-name" data-plan-set-name="">{name}</span>
        <button type="button" className="wz-plan-set-act" data-plan-set-eye="" aria-label={eye} data-tip={eye} onClick={onEye}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M1.5 8C3 5 5.3 3.5 8 3.5S13 5 14.5 8C13 11 10.7 12.5 8 12.5S3 11 1.5 8Z" /><circle cx="8" cy="8" r="2" />{away && <path d="M3 13.5 13 2.5" />}</svg>
        </button>
        <button type="button" className="wz-plan-set-act" data-plan-set-x="" aria-label={t('planSetRemove')} data-tip={t('planSetRemove')} onClick={onRemove}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 4 12 12M12 4 4 12" /></svg>
        </button>
      </span>
      <InkTip root={root} />
    </div>
  );
}
