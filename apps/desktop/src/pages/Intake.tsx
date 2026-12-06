import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DeskFrame } from '../components/DeskFrame';
import { ModeStage } from '../components/ModeStage';
import { ForwardOnlyEditor, type ForwardGate } from '../components/ForwardOnlyEditor';
import { takeToWord, shortOfWord } from '../store/intakeHalt';
import { RhizomeField } from '../components/RhizomeField';
import { useMonotonicWordCount } from '../components/FirstRunGate';
import { FIRST_RUN_WORD_TARGET } from './pageEditor/useFirstRunGate';
import { wearTheme } from '../store/theme';
import { setFirstRunGateActive } from '../store/firstRunGateActive';
import { useDeskLexicon } from '../store/deskLexicon';
import type { WritingGoal } from '../store/writingGoal';

// THE FIRST-TIME INTAKE, STAGE 1 (FIX, piece E; Nick's rulings of Dec 5; behind ?intake=1, store/intakeGate.ts): the 100-word screen. Arbor's Typewriter with nothing but the Page: no rail, no menus,
// no top row. One instruction, a count, and the rhizome scaled so word 100 is the whole goal. Esc or the X goes back to the two doors.
// Her words are held IN MEMORY ONLY here: nothing is saved and nothing is sent. The device-only record that keeps them is TRUST's piece D. At word 100 the Page stops taking keys, the rhizome
// turns brass and a notice comes (stage 2); the tiles it opens and the account step are the next stages. Arbor is WORN, never saved (store/theme.ts wearTheme), and the goal of 100 is handed to the rhizome, never written as hers.
const GOAL: WritingGoal = { n: FIRST_RUN_WORD_TARGET, unit: 'words' };
// STAGE 2, THE STOP (Nick, Dec 5): the notice 1.2 s after the last key; its button takes the keyboard 1.5 s after that, so a key still in her fingers cannot press it
const NOTICE_AT_MS = 1200;
const BUTTON_AT_MS = 1500;

export function Intake() {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const [text, setText] = useState('');
  const words = useMonotonicWordCount(text, true);
  const surfaceRef = useRef<HTMLDivElement>(null);
  // shut is a ref (the very next key must see it, before any render) and a state (the screen follows it)
  const fullRef = useRef(false);
  const [full, setFull] = useState(false);
  const [notice, setNotice] = useState(false);
  const pickRef = useRef<HTMLButtonElement>(null);
  const gate = useMemo<ForwardGate>(() => ({
    noPaste: true,
    shut: () => fullRef.current,
    take: (before, data) => {
      const r = takeToWord(before, data, FIRST_RUN_WORD_TARGET);
      if (r.full) { fullRef.current = true; setFull(true); }
      return r.take;
    },
  }), []);

  useEffect(() => {
    if (!full) return;
    const id = window.setTimeout(() => setNotice(true), NOTICE_AT_MS);
    return () => window.clearTimeout(id);
  }, [full]);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => pickRef.current?.focus(), BUTTON_AT_MS);
    return () => window.clearTimeout(id);
  }, [notice]);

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
      <DeskFrame pageKind="prose" rhizome={<RhizomeField text={full ? text : shortOfWord(text, FIRST_RUN_WORD_TARGET)} seedKey="intake" paperRef={surfaceRef} goalOverride={GOAL} />}>
        <ModeStage mode="journal" words={words} surfaceRef={surfaceRef} framed>
          {({ noteWrite, penColor }) => (
            <ForwardOnlyEditor initialText="" mode="journal" autoFocus onChange={setText} onForward={noteWrite} placeholder="" ariaLabel="Page writing surface" penColor={penColor} gate={gate} />
          )}
        </ModeStage>
      </DeskFrame>
      {notice && (
        <div className="wz-intake-notice" role="status">
          <p className="wz-intake-notice-title">{t('intakeUnlocked')}</p>
          <p className="wz-intake-notice-line">{t('intakeKept')}</p>
          {/* the five theme tiles it opens are the next stage */}
          <button type="button" className="wz-intake-pick" ref={pickRef}>{t('intakePick')}</button>
        </div>
      )}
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
