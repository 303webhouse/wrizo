import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { DeskFrame, useDeskFrameViewport } from '../components/DeskFrame';
import { ModeStage } from '../components/ModeStage';
import { ForwardOnlyEditor, type ForwardGate } from '../components/ForwardOnlyEditor';
import { takeToWord, shortOfWord } from '../store/intakeHalt';
import { RhizomeField } from '../components/RhizomeField';
import { useMonotonicWordCount } from '../components/FirstRunGate';
import { FIRST_RUN_WORD_TARGET } from './pageEditor/useFirstRunGate';
import { wearTheme } from '../store/theme';
import { clearIntake, readIntake, writeIntake, type IntakeRecord } from '../store/deviceWords';
import { wordCount } from '../store/wordCount';
import { noteFirstStep } from '../store/firstSteps';
import { ThemeTiles } from '../components/ThemeTiles';
import { intakeSplash } from '../components/IntakeSplash';
import { setFirstRunGateActive } from '../store/firstRunGateActive';
import { setDeskFrameMounted } from '../store/deskFrameActive';
import { useDeskLexicon } from '../store/deskLexicon';
import { PAGE_PT_FALLBACK } from '../store/fontSize';
import { newPageSize } from '../store/pageDefaults';
import { editorLine } from '../store/pageDress';
import type { WritingGoal } from '../store/writingGoal';

// THE FIRST-TIME INTAKE, STAGE 1 (FIX, piece E; Nick's rulings of Dec 5; behind ?intake=1, store/intakeGate.ts): the 100-word screen. Arbor's Typewriter with nothing but the Page: no rail, no menus,
// no top row. One instruction, a count, and the rhizome scaled so word 100 is the whole goal. Esc or the X goes back to the two doors.
// Her words are held IN MEMORY ONLY here: nothing is saved and nothing is sent. The device-only record that keeps them is TRUST's piece D. At word 100 the Page stops taking keys, the rhizome
// turns brass and a notice comes (stage 2); the tiles it opens and the account step are the next stages. Arbor is WORN, never saved (store/theme.ts wearTheme), and the goal of 100 is handed to the rhizome, never written as hers.
const GOAL: WritingGoal = { n: FIRST_RUN_WORD_TARGET, unit: 'words' };
/** the letters her Page will have on the desk (pages/PageEditor.tsx): with none given, her first hundred words stood in the desk's own sans, larger than her Page's, and the oldest line was cut through (Fable, Dec 26) */
const HER_PAGE = { width: '100%', minHeight: '100%', color: 'var(--ink-on-paper)', fontFamily: 'var(--font-prose)', fontSize: `calc(${newPageSize('plateau')} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(null) };
// STAGE 2, THE STOP (Nick, Dec 5): the notice 1.2 s after the last key; its button takes the keyboard 1.5 s after that, so a key still in her fingers cannot press it
const NOTICE_AT_MS = 1200;
const BUTTON_AT_MS = 1500;

// STAGE 3 (FIX, piece E; TRUST's piece D keeps the record, store/deviceWords.ts): her words are kept on this device as she writes (a moment after the last key, and at once when she leaves or reaches word 100),
// never in a Page and never sent. Reopening the screen shows them, and "Not your words? Start fresh." clears them. A kept hundred reopens already stopped.
const KEEP_AFTER_MS = 400;

export function Intake() {
  const [run, setRun] = useState(0);
  const [kept, setKept] = useState<IntakeRecord | null>(() => readIntake());
  return <IntakeScreen key={run} kept={kept} onFresh={() => { clearIntake(); setKept(null); setRun((r) => r + 1); }} />;
}

function IntakeScreen({ kept, onFresh }: { kept: IntakeRecord | null; onFresh: () => void }) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const framed = useDeskFrameViewport();   // from 1100 px the Page stands in the desk frame; under it the frame is not drawn (15-boards-connected.css), so the Page stands in its own column (MOBILE-B's find, Dec 6)
  const [text, setText] = useState(kept?.text ?? '');
  const words = useMonotonicWordCount(text, true);
  const latest = useRef(text);
  latest.current = text;
  useEffect(() => {   // under 1100 px the frame is not drawn, yet the rail's 64 px gutter would still be kept beside her column and push it right of the window's middle: the intake takes the same signal the frame gives (the rail does not mount, the gutter is given back) so the head lines, her column and the count stand on the window's middle
    if (framed) return;
    setDeskFrameMounted(true);
    return () => setDeskFrameMounted(false);
  }, [framed]);
  const seed = useMemo(() => latest.current, [framed]);   // eslint-disable-line react-hooks/exhaustive-deps -- the editor remounts when the window crosses 1100 px: it reopens with her words, not with the kept ones
  const dropped = useRef(false);   // "Start fresh": what is on the screen is not to be kept again on the way out
  const keepNow = () => { if (!dropped.current && latest.current.trim()) writeIntake({ text: latest.current, theme: readIntake()?.theme ?? null }); };
  const surfaceRef = useRef<HTMLDivElement>(null);
  // shut is a ref (the very next key must see it, before any render) and a state (the screen follows it)
  const startsFull = !!kept && wordCount(kept.text) >= FIRST_RUN_WORD_TARGET;
  const fullRef = useRef(startsFull);
  const [full, setFull] = useState(startsFull);
  const [notice, setNotice] = useState(false);
  const [tiles, setTiles] = useState(false);   // "Pick Your Theme ›" was pressed: the five tiles take the whole window (a layer over the stopped Page, which stays mounted behind it)
  const pickRef = useRef<HTMLButtonElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  // Arbor or Machina: the pick is kept on the intake's record (it is worn at the claim, deviceWords.ts), and the account box follows
  const choose = (theme: 'plateau' | 'machina') => { noteFirstStep('theme'); intakeSplash.played = false; if (!dropped.current && latest.current.trim()) writeIntake({ text: latest.current, theme }); navigate('/', { replace: true, state: { intakeAccount: true } }); };
  const gate = useMemo<ForwardGate>(() => ({
    noPaste: true,
    shut: () => fullRef.current,
    take: (before, data) => {
      const r = takeToWord(before, data, FIRST_RUN_WORD_TARGET);
      if (r.take) noteFirstStep('started');   // S5 First Steps: a number going up by one, kept nowhere on this device (store/firstSteps.ts; OFF until the turn-on)
      if (r.full) { fullRef.current = true; setFull(true); noteFirstStep('reached'); }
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

  // the tiles' step: the stopped Page behind the layer is out of the keyboard's and a screen reader's reach (inert), her words kept as they are; the first open tile takes the keyboard 700 ms after the row appears,
  // so a key still held from her last word cannot press it
  useEffect(() => {
    if (!tiles) return undefined;
    const host = hostRef.current;   // the layer is drawn into the document body (below), so the whole screen is what stands behind it
    const behind = host ? [host] : [];
    behind.forEach((c) => { c.setAttribute('inert', ''); c.setAttribute('aria-hidden', 'true'); });
    const id = window.setTimeout(() => layerRef.current?.querySelector<HTMLButtonElement>('.wz-tile[data-open="true"]')?.focus(), 700);
    return () => { window.clearTimeout(id); behind.forEach((c) => { c.removeAttribute('inert'); c.removeAttribute('aria-hidden'); }); };
  }, [tiles]);

  // kept a moment after the last key; at once at the stop; and on the way out (Esc, the X, the tab closing)
  useEffect(() => {
    if (!text.trim()) return;
    if (full) { keepNow(); return; }
    const id = window.setTimeout(keepNow, KEEP_AFTER_MS);
    return () => window.clearTimeout(id);
  }, [text, full]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    window.addEventListener('pagehide', keepNow);
    return () => { window.removeEventListener('pagehide', keepNow); keepNow(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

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

  const rhizome = <RhizomeField text={full ? text : shortOfWord(text, FIRST_RUN_WORD_TARGET)} seedKey="intake" paperRef={surfaceRef} goalOverride={GOAL} />;
  const stage = (
    <ModeStage mode="journal" words={words} surfaceRef={surfaceRef} framed>
      {({ noteWrite, penColor }) => (
        <ForwardOnlyEditor initialText={seed} mode="journal" autoFocus onChange={setText} onForward={noteWrite} placeholder="" ariaLabel="Page writing surface" penColor={penColor} gate={gate} style={HER_PAGE} />
      )}
    </ModeStage>
  );

  return (
    <div className="desk-frame-host wz-intake" ref={hostRef}>
      <div className="wz-intake-head">
        <p className="wz-intake-line">{t('intakeLine')}</p>
        <p className="wz-intake-sub">{t('intakeSub')}</p>
      </div>
      <button type="button" className="wz-intake-x" aria-label={t('partClose')} title={t('partClose')} onClick={() => navigate('/', { replace: true })}>×</button>
      {framed ? <DeskFrame pageKind="prose" rhizome={rhizome}>{stage}</DeskFrame> : <div className="wz-intake-narrow"><div className="desk-frame-rhizome-anchor">{rhizome}</div>{stage}</div>}
      {/* in the document body: a fixed layer inside the desk frame was boxed by the frame (the first frames, 1366: the row at the foot of the window, not the whole window) */}
      {notice && tiles && createPortal(<div className="wz-intake-tiles-layer" ref={layerRef}><ThemeTiles onPick={choose} justUnlocked="machina" /></div>, document.body)}
      {notice && !tiles && (
        <div className="wz-intake-notice" role="status">
          <p className="wz-intake-notice-title">{t('intakeUnlocked')}</p>
          <p className="wz-intake-notice-line">{t('intakeKept')}</p>
          {/* the five theme tiles stand between this button and the account box (Nick's tiles, Dec 6: components/ThemeTiles.tsx, placed by this page) */}
          <button type="button" className="wz-intake-pick" ref={pickRef} onClick={() => { keepNow(); setTiles(true); }}>{t('intakePick')}</button>
        </div>
      )}
      <div className="wz-intake-foot">
        <span className="wz-intake-count">{t('intakeCount').replace('{n}', String(words))}</span>
        {kept !== null && (
          <span className="wz-intake-account">
            {t('intakeNotYours')}{' '}
            <button type="button" className="wz-intake-fresh" onClick={() => { dropped.current = true; onFresh(); }}>{t('intakeFresh')}</button>
          </span>
        )}
        {words === 0 && kept === null && (
          <span className="wz-intake-account">
            {t('intakeHaveAccount')}{' '}
            <button type="button" className="wz-intake-signin" onClick={() => navigate('/', { replace: true, state: { signin: true } })}>{t('intakeSignIn')}</button>
          </span>
        )}
      </div>
    </div>
  );
}
