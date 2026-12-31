import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useTheme } from '../store/theme';
import { useCast } from '../store/themeCast';
import { useWritingSettings } from '../store/writingSettings';
import { goalBasis, goalCount, useWritingGoal } from '../store/writingGoal';
import { prefersReducedMotion, useAmbianceDial } from '../store/ambianceDial';
import { useGoalProgress } from './WritingIncentives';
import { SamePageLine } from './SamePageNotice';
import { PageCount } from './PageCount';
import { useDeskLexicon } from '../store/deskLexicon';
import { sessionDoor } from '../store/sessionDoor';
import { useFlourish } from '../store/flourish';
import { GoalEdge } from './GoalEdge';

// Run, Machina's only progress instrument (not behind the style slot): twenty units, an orange notch on the unit in progress, the whole strip orange at the goal; sparks under NEUTRAL only; fixed counts and angles; a still state under reduced motion [RunStrip §1]
const UNITS = 20;
const BURST_ANGLES = [-90, -64, -38, -12, 12, 38, 64, 90];
// the goals she has reached on each Page while this window is open: a small square each, beside the count (Fable, Dec 30). A goal is reached once: words taken out and written again past it bring no second line. In memory only, never saved
const sitting = new Map<string, { stands: string; best: number; kept: number }>();
const SQUARES = 8;

/** True when the Run strip draws (the same gate RunStrip reads). */
export function useRunStripActive(text: string): boolean {
  const theme = useTheme();
  const settings = useWritingSettings();
  const goal = useWritingGoal();
  void text;
  const n = goal?.n ?? 0;
  const wanted = useFlourish('machina');   // on until she turns Machina's flourish off (store/flourish.ts)
  return theme === 'machina' && settings.instrumentsOn && settings.progress === 'words' && goal != null && n > 0 && wanted;
}

export function RunStrip({ text, page, pageRef }: { text: string; page: string; pageRef: RefObject<HTMLElement | null> }) {
  const theme = useTheme();
  const { t } = useDeskLexicon();
  const cast = useCast();
  const settings = useWritingSettings();
  const goal = useWritingGoal();
  const dial = useAmbianceDial();
  const n = goal?.n ?? 0;
  const count = goal ? goalCount(text, goal) : 0;
  const { frac, celebrating } = useGoalProgress(count, n, goalBasis(goal));
  const active = useRunStripActive(text);   // ONE gate (DeskInstrument's lane reads it too, for where the page count stands)
  // THE GOAL MOMENT: the brass line round her page (GoalEdge.tsx), then the strip empties square by square
  const strip = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState(0), [emptying, setEmptying] = useState(false), [kept, setKept] = useState(0);
  const laps = n > 0 ? Math.floor(count / n) : 0, stands = `${n}${goal?.unit}|${goalBasis(goal)}`;
  useEffect(() => {
    const had = sitting.get(page);
    if (had?.stands !== stands) sitting.set(page, { stands, best: laps, kept: had?.kept ?? 0 });   // another Page, another goal, or her lines counted anew: what stands past it now was not reached now
    setKept(sitting.get(page)!.kept);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, stands]);
  useEffect(() => {
    if (!celebrating || !active) return undefined;
    const at = sitting.get(page);
    if (at && laps > at.best) { at.best = laps; at.kept += 1; setKept(at.kept); setEdge((k) => k + 1); }
    return () => { setEmptying(true); window.setTimeout(() => setEmptying(false), 900); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrating]);
  if (!active) return null;

  const done = celebrating ? UNITS : Math.min(UNITS, Math.floor(frac * UNITS));
  const here = celebrating ? UNITS - 1 : done;
  const shown = celebrating ? n : count % n;
  const still = prefersReducedMotion() || dial === 0;
  const sparks = celebrating && cast === 'neutral' && !still;
  return (
    <div className="machina-run" data-closed={celebrating ? 'true' : 'false'} data-emptying={emptying ? '' : undefined} data-still={still ? 'true' : 'false'}>
      <div ref={strip} className="machina-run-strip" role="img" aria-label={`Run: ${shown} of ${n}`}>
        {Array.from({ length: UNITS }, (_, i) => (
          <i key={i} className={`${i < done ? 'on' : ''}${i === here ? ' here' : ''}`.trim() || undefined} data-unit={i} style={{ ['--i' as string]: i } as CSSProperties} />
        ))}
        {sparks && (
          <span className="machina-run-burst" aria-hidden="true">
            {BURST_ANGLES.map((deg, i) => <span key={deg} style={{ ['--r' as string]: `${deg}deg`, animationDelay: `${i * 20}ms` } as React.CSSProperties} />)}
          </span>
        )}
      </div>
      <div className="machina-run-count" {...sessionDoor(t('reorgSession'))}>{shown} / {n}</div>
      {kept > 0 && <div className="machina-run-kept" data-goals-kept={kept} aria-hidden="true">{kept > SQUARES ? <><i /><b>{kept}</b></> : Array.from({ length: kept }, (_, i) => <i key={i} />)}</div>}
      {edge > 0 && <GoalEdge key={edge} page={pageRef} strip={strip} still={still} onDone={() => setEdge(0)} />}
      <span className="wz-pagecount-div" aria-hidden="true" /><PageCount />   {/* PAGE BREAKS (spec draft 3, section 3): the open page's count, right of the Run's count */}
      <SamePageLine />
    </div>
  );
}
