import { useWritingSettings } from '../store/writingSettings';
import { ProgressBar, useGoalProgress, WORD_GOAL } from './WritingIncentives';
import { RhizomeField } from './RhizomeField';
import { GlitchMeter } from './GlitchMeter';
import { RunStrip, useRunStripActive } from './RunStrip';
import { PageCount } from './PageCount';
import { getJournalEntry } from '../store/persistence';
import { buildsOf } from '../store/worldSections';
import { PlainTracker } from './PlainTracker';
import { sessionDoor } from '../store/sessionDoor';
// the flourish spec: the "mode on" notice (§2, every theme) and Flux's GLITCH switch beside the page count (§4.1)
import { ModeNotice } from './ModeNotice';
import { FluxGlitchSwitch } from '../flux3/FluxGlitchSwitch';
import { flourishPinned, useDistractionFree, useFlourish } from '../store/flourish';
import { QuietCount } from './QuietCount';
import { useTheme } from '../store/theme';
import { useDeskLexicon } from '../store/deskLexicon';
// FLUX3 S3 - mount points only: under ?flux3=1 the idle glitch takes GlitchMeter's place, the Glitch bar the bar style's, and the doc's frame
// (gutter + ports) stands beside the page (src/flux3/); without the flag every line below renders exactly as before
import { FLUX3 } from '../flux3/flag';
import { FluxIdleGlitch } from '../flux3/FluxIdleGlitch';
import { FluxGlitchBar } from '../flux3/FluxGlitchBar';
import { FluxPlainMeter } from '../flux3/FluxPlainMeter';
import { FluxDoc } from '../flux3/FluxDoc';
import { FluxFoot, FluxFootPlus } from '../flux3/FluxFoot';   // Nick, Dec 2: the footer's words, connections, page and one +
// FLUX3 S4 - a mount point only: Jacked In's burst edge, which drains with this lane's own lap (src/flux3/FluxBurstEdge.tsx)
import { FluxBurstEdge } from '../flux3/FluxBurstEdge';
import { FluxCheckpointPop } from '../flux3/FluxCheckpointPop';
import { useJacked } from '../flux3/jackIn';
import { useVisitGoalOn } from '../store/writingGoal';

// the progress instrument's framed home: bar and rhizome share the rhizome's lane under the page, and the goal flare fires there on the same `celebrating` transition, for both styles [DeskInstrument §1]
export function DeskInstrument({ unitCount, text, seedKey, paperRef, glitch = false }: {
  unitCount: number;
  text: string;
  seedKey: string;
  paperRef: React.RefObject<HTMLElement | null>;
  // the glitch meter, Flux's progress animation: it gates itself on the theme and settings; writing pages only (the Journal sheet does not pass it) [DeskInstrument §2]
  glitch?: boolean;
}) {
  const jacked = useJacked();
  // THE PLAIN PROGRESS TRACKER (components/PlainTracker.tsx; Nick, Nov 20): with the session's "Use Theme Progress Tracker" switch off, the lane
  // carries the one plain row in every theme and none of the theme's own progress art (the vines, the glitch meter, the Run, the count row).
  // Wire In's edge and checkpoint are Flux's sprint, not its tracker, and stay. With the switch on (the default) every line below is as before.
  const settings = useWritingSettings();
  const plain = settings.instrumentsOn && settings.themeTracker === false;
  // Machina with its flourish (the Run) off shows the plain row, as with its tracker off (store/flourish.ts)
  const laneTheme = useTheme();
  const runWanted = useFlourish('machina');
  const runQuiet = settings.instrumentsOn && laneTheme === 'machina' && !runWanted;
  const runOn = useRunStripActive(text);
  // a Page opened by a signed-in Start Writing carries a goal of its own for the visit (store/writingGoal.ts setVisitGoal): its lane is the plain row, "{n} of 250 words"
  const visitGoal = useVisitGoalOn();
  // DISTRACTION FREE (the flourish spec §7.2, §7.3): no meter, flourish, reward or notice - one still count line. Flux's page frame (still readouts) and room
  // ground stay mounted; what they do while it is on is theirs
  const quiet = useDistractionFree();
  // Flux's footer and its "+" belong to a writing page, where FluxDoc draws the box the + opens
  const footId = FLUX3 && glitch && laneTheme === 'flux' ? seedKey : null;
  const plus = footId ? <FluxFootPlus entryId={footId} /> : undefined;
  // A SECTION THAT BUILDS ITSELF holds no words of hers: nothing is counted under it (Fable, Dec 24, 7:31 am). The lane keeps its place, so the page does not move
  const here = seedKey && !text.trim() ? getJournalEntry(seedKey) : null, b = here ? buildsOf(here) : null;
  if (b && !b.own?.v) return <div className="desk-frame-instrument wz-pagecount-alone" data-style="count" data-built-quiet="" />;
  if (quiet) {
    return (
      <>
        {FLUX3 && glitch && <FluxDoc paperRef={paperRef} entryId={seedKey} />}
        <QuietCount text={text} entryId={seedKey} end={plus} />
      </>
    );
  }
  // Both children self-gate on the settings (RhizomeField already did, and
  // still does, verbatim) — rendered as SIBLINGS rather than as a ternary so
  // the rhizome's own mount lifecycle is byte-identical to pre-M4: toggling
  // Bar<->Rhizome must not unmount/remount the growth layer and replay every
  // segment's 180ms grow animation.
  return (
    <>
      {!plain && <RhizomeField text={text} seedKey={seedKey} paperRef={paperRef} />}
      {!plain && glitch && (FLUX3 ? <FluxIdleGlitch paperRef={paperRef} /> : (jacked ? null : <GlitchMeter text={text} />))}   {/* WIRE IN without the flag: no glitch while wired in (the compile owns the lines above the writing line), as FluxIdleGlitch does under it */}
      {!plain && glitch && <RunStrip text={text} page={seedKey} pageRef={paperRef} />}
      {FLUX3 && glitch && <FluxDoc paperRef={paperRef} entryId={seedKey} />}
      {glitch && <FluxBurstEdge unitCount={unitCount} />}   {/* Wire In's own: self-gated on Flux and a running Wire In, no flag */}
      {glitch && <FluxCheckpointPop unitCount={unitCount} />}   {/* likewise: the CHECKPOINT letters and the pop */}
      {plain || runQuiet || visitGoal ? <PlainTracker text={text} end={plus} /> : <DeskGoalLane unitCount={unitCount} entryId={seedKey} runShown={glitch && runOn} foot={!!footId} />}
      {glitch && <ModeNotice />}   {/* writing pages only, as the meters are */}
    </>
  );
}

// The lane itself: the bar (S3) and the flare (S4). Scoped to Progress:Words
// exactly like the Bar|Rhizome control that selects between the two styles
// (ModeStage.tsx's SettingsPanel: `showProgressStyle = framed && progress ===
// 'words'`) and exactly like RhizomeField's own `active` gate — the lane is
// the Progress:Words instrument's lane, and Bar|Rhizome is the axis inside
// it. Time / Drawer / Off keep the framed home they have today (none): the
// brief names the bar-and-rhizome PAIR, and giving the other three metrics a
// framed home is a different question from the one SV15 answered.
function DeskGoalLane({ unitCount, entryId, runShown, foot }: { unitCount: number; entryId: string; runShown: boolean; foot: boolean }) {
  const saved = useWritingSettings();
  const theme = useTheme();
  const { t } = useDeskLexicon();
  // Arbor's lane follows its flourish (the Rhizome on until she turns it off), not the shared style; Flux's still reads the style until Glitch v2 (store/flourish.ts)
  const arborRhizome = useFlourish('plateau');
  const settings = theme === 'plateau' ? { ...saved, progressStyle: arborRhizome ? 'rhizome' as const : 'bar' as const } : saved;
  // The SAME pure hook the bar itself calls, on the SAME unit the host
  // already computes — the M2 precedent (RhizomeField.tsx's own header) for
  // "one celebration grammar, two consumers", not a second timing engine.
  const { frac, celebrating } = useGoalProgress(unitCount, WORD_GOAL);
  // PAGE BREAKS (spec draft 3, section 3): the count is shown in all three themes - after the word count (Arbor, Flux), right of the Run's count
  // (Machina, drawn by RunStrip), and where neither is drawn, alone, centred under the page
  const count = <PageCount entryId={entryId} />;
  // Flux's GLITCH switch (the flourish spec §4.1) stands at the page's bottom right corner wherever the lane counts words, and hides while she writes (Nick, Dec 2: A8)
  const glitchSwitch = FLUX3 && theme === 'flux' && settings.instrumentsOn && settings.progress === 'words' ? <FluxGlitchSwitch /> : null;
  const fluxFlourish = useFlourish('flux');
  // Flux's footer line: her words (the app's one count, handed in), her connections, the page, one "+"
  const footLine = foot
    ? <FluxFoot entryId={entryId} page={count} words={<span className="flux3-glitchbar-count" {...sessionDoor(t('reorgSession'))}>{unitCount} {unitCount === 1 ? t('flux3WordOne') : t('flux3WordMany')}</span>} />
    : null;
  const alone = <div className="desk-frame-instrument wz-pagecount-alone" data-style="count">{footLine ?? count}</div>;
  if (settings.progress !== 'words') return runShown ? null : alone;
  // FLUX3 S3 - under ?flux3=1 in Flux, the bar style's lane carries the Glitch bar instead of the bar (ruling A); its own return, so the lane
  // below stays exactly as it is for every other case (th-machina-source M19 reads its gate)
  // GLITCH v2 (the flourish spec §1.5, §7): Flux's lane follows its flourish, never the shared style - on, the CHECKPOINT meter; off or Distraction Free, the plain meter
  // (older checks run pinned to the style-decided lane: store/flourish.ts flourishPinned)
  if (FLUX3 && theme === 'flux' && (!flourishPinned() || settings.progressStyle === 'bar')) {
    const checkpoint = flourishPinned() || fluxFlourish;
    return (
      <div className="desk-frame-instrument" data-style={checkpoint ? 'bar' : 'plain'}>
        <div className={`desk-frame-goalflare${celebrating ? ' lit' : ''}`} aria-hidden="true" />
        {checkpoint
          ? <FluxGlitchBar unitCount={unitCount} frac={frac} celebrating={celebrating} foot={footLine} pageCount={footLine ? null : count} />
          : <FluxPlainMeter frac={frac} celebrating={celebrating} label={`${unitCount} word${unitCount === 1 ? '' : 's'}`} pageCount={footLine ?? count} />}
        {glitchSwitch}
      </div>
    );
  }
  return (
    <div className="desk-frame-instrument" data-style={settings.progressStyle}>
      {/* S4 — the flare. Decorative and inert: it carries no text, no number,
          and nothing that outlives its own ~1.1s window. */}
      <div className={`desk-frame-goalflare${celebrating ? ' lit' : ''}`} aria-hidden="true" />
      {/* under Machina the Run strip is the only progress instrument, so the thin bar is not drawn on the framed page (unframed surfaces keep it) [DeskInstrument §3] */}
      {settings.progressStyle === 'bar' && theme !== 'machina' && (
        <ProgressBar
          frac={frac}
          celebrating={celebrating}
          label={`${unitCount} word${unitCount === 1 ? '' : 's'}`}
          metricLabel="words"
          labelDoor={sessionDoor(t('reorgSession'))}
          samePageLine={theme !== 'flux'}   /* Flux carries the line in its page frame's header readouts instead */
          labelAfter={<><span className="wz-pagecount-sep" aria-hidden="true"> · </span>{count}</>}
        />
      )}
      {!(settings.progressStyle === 'bar' && theme !== 'machina') && !runShown && <div className="wz-pagecount-alone-inline">{footLine ?? count}</div>}
    </div>
  );
}
