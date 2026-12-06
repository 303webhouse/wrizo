import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeskFrame } from '../components/DeskFrame';
import { ModeStage } from '../components/ModeStage';
import { ForwardOnlyEditor } from '../components/ForwardOnlyEditor';
import { RhizomeField } from '../components/RhizomeField';
import { useMonotonicWordCount } from '../components/FirstRunGate';
import { FIRST_RUN_WORD_TARGET } from './pageEditor/useFirstRunGate';
import { wearTheme } from '../store/theme';
import { setFirstRunGateActive } from '../store/firstRunGateActive';
import { useDeskLexicon } from '../store/deskLexicon';
import type { WritingGoal } from '../store/writingGoal';

// THE FIRST-TIME INTAKE, STAGE 1 (FIX, piece E; Nick's rulings of Dec 5; behind ?intake=1, store/intakeGate.ts): the 100-word screen. Arbor's Typewriter with nothing but the Page: no rail, no menus,
// no top row. One instruction, a count, and the rhizome scaled so word 100 is the whole goal. Esc or the X goes back to the two doors.
// Her words are held IN MEMORY ONLY here: nothing is saved and nothing is sent. The device-only record that keeps them is TRUST's piece D; the halt at word 100, the notice, the tiles and the
// account step are the next stages. Arbor is WORN, never saved (store/theme.ts wearTheme), and the goal of 100 is handed to the rhizome, never written as hers.
const GOAL: WritingGoal = { n: FIRST_RUN_WORD_TARGET, unit: 'words' };

export function Intake() {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const [text, setText] = useState('');
  const words = useMonotonicWordCount(text, true);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    wearTheme('plateau');
    setFirstRunGateActive(true);   // the app's own header stands aside, as it does under the first-run gate
    return () => { wearTheme(null); setFirstRunGateActive(false); };
  }, []);

  // Esc leaves, before the Page's own keys see it
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      navigate('/', { replace: true });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [navigate]);

  return (
    <div className="desk-frame-host wz-intake">
      <div className="wz-intake-head">
        <p className="wz-intake-line">{t('intakeLine')}</p>
        <p className="wz-intake-sub">{t('intakeSub')}</p>
      </div>
      <button type="button" className="wz-intake-x" aria-label={t('partClose')} title={t('partClose')} onClick={() => navigate('/', { replace: true })}>×</button>
      <DeskFrame pageKind="prose" rhizome={<RhizomeField text={text} seedKey="intake" paperRef={surfaceRef} goalOverride={GOAL} />}>
        <ModeStage mode="journal" words={words} surfaceRef={surfaceRef} framed>
          {({ noteWrite, penColor }) => (
            <ForwardOnlyEditor initialText="" mode="journal" autoFocus onChange={setText} onForward={noteWrite} placeholder="" ariaLabel="Page writing surface" penColor={penColor} />
          )}
        </ModeStage>
      </DeskFrame>
      <div className="wz-intake-foot">
        <span className="wz-intake-count">{t('intakeCount').replace('{n}', String(words))}</span>
        {words === 0 && (
          <span className="wz-intake-account">
            {t('intakeHaveAccount')}{' '}
            <button type="button" className="wz-intake-signin" onClick={() => navigate('/', { replace: true, state: { signin: true } })}>{t('intakeSignIn')}</button>
          </span>
        )}
      </div>
    </div>
  );
}
