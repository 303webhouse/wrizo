import { useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { openWalk } from '../walk/walkDoor';
import { planOfPage, walksToContinue } from '../walk/walkData';
import { structureOfPlan } from '../walk/structureOfPlan';
import { liveBoxes } from '../../store/boxTombstones';
import { setDocSetting } from '../docSettings';
import { useTheme } from '../../store/theme';

const fill = (s: string, k: string, v: string | number): string => s.replace(`{${k}}`, String(v));

// CONTINUE YOUR GUIDE (the walk's frames, state K): every Doc with a saved place; its x takes the place off (the Plan and every word stay). Moved out of DocsPanel.tsx as it stood, so the one list
// (the menu review's piece E) draws the very same rows.
export function ContinueGuide({ closeCascade }: { closeCascade?: () => void }) {
  const { t } = useDeskLexicon();
  const flux = useTheme() === 'flux';
  const [, setForgot] = useState(0);
  const toContinue = walksToContinue();
  if (!toContinue.length) return null;
  // the row's second line: the count; in Flux the structure's name before it, and two figures ("Three-Act · step 05/09")
  const continueLine = (w: (typeof toContinue)[number]): string => {
    const num = (n: number) => (flux ? String(n).padStart(2, '0') : String(n));
    const line = fill(fill(t('guideWalkContinueLine'), 'n', num(w.step.number)), 'total', num(w.total));
    const structure = flux ? structureOfPlan(liveBoxes(planOfPage(w.pageId).board?.boxes), t) : null;
    return structure ? `${t(structure.name)} · ${line}` : line;
  };
  return (
    <section className="wz-reorg-group" data-reorg-group="guide" aria-label={t('guideWalkContinue')}>
      <div className="wz-reorg-group-head">{t('guideWalkContinue')}</div>
      <ul className="wz-reorg-rows">
        {toContinue.map((w) => (
          <li key={w.pageId} className="wz-reorg-list-row wz-reorg-continue" data-continue={w.pageId}>
            <button type="button" className="wz-reorg-list-open wz-reorg-two-line" onClick={() => { closeCascade?.(); openWalk(w.pageId); }}>
              <span className="wz-reorg-list-title">{[w.doc, w.step.title].filter(Boolean).join(' · ')}</span>
              <span className="wz-reorg-row-meta">{continueLine(w)} ›</span>
            </button>
            <button type="button" className="wz-reorg-continue-x" data-continue-forget="" aria-label={t('guideWalkForget')} title={t('guideWalkForget')}
              onClick={() => { setDocSetting(w.pageId, { walk: null }); setForgot((n) => n + 1); }}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
