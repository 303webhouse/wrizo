import { Fragment, useEffect, useState } from 'react';
import { OPEN_SESSION, takeSessionAsk } from '../../store/sessionDoor';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { setWritingSettings, useWritingSettings } from '../../store/writingSettings';
import { DEFAULT_GOAL_LINES, goalFrom, leastGoal, setWritingGoal, useSavedWritingGoal, type GoalUnit } from '../../store/writingGoal';
import type { PageStage } from '../pageStage';
import { setFlourishOff, setScreenTears, setThemeTracker, themeTrackerOn, useDistractionFree, useFlourish, useScreenTears } from '../../store/flourish';
import { useTheme } from '../../store/theme';
import { AppSwitch } from '../../components/settings/Seg';

// THE SESSION, SHARED (Fable, Nov 22, 1:40 am; the Arbor spec section 7: "the session as the LAST item of the rail's DOCS menu (Arbor: PAGES): theme tracker ·
// goal · timer · progress, from the settings already on main"). One group for every theme's docs menu: Machina's DOCS renders it
// (reorg/panels/DocsPanel.tsx), Arbor's PAGES mounts the same one behind reorgFor('plateau') (ARBOR dresses it). Closed each time it mounts (in-session state,
// nothing stored). Its rows follow the stage table below; each writes today's own saved setting (store/writingGoal.ts; the timer, Progress tracking and
// themeTracker in store/writingSettings.ts): nothing new is stored. A Board has no session (the host decides).

// The stage table (Nick's walk Nov 20, accepted as drawn). Its order since Dec 31 (Fable, sitting down as a new writer: she wants a goal, and it stood under a switch, in a fold named for the sitting, under seven others at the foot of
// Settings): the goal first, what it counts, the timer, then how it is shown. The fold is called Goal and Timer and is the first row of Settings; it holds the same rows in every mode, for a goal is set for the next sitting, not for this mode.
export const SESSION_ROWS: Record<PageStage, ('goal' | 'counts' | 'timer' | 'progress' | 'tracker')[]> = {
  sprint: ['goal', 'counts', 'timer', 'tracker', 'progress'],
  build: ['goal', 'counts', 'timer', 'tracker', 'progress'],   // #149: 'what it counts' stood only in SPRINT, which has no menus now
  edit: ['goal', 'counts', 'timer', 'tracker', 'progress'],
};

function SessionToggle({ row, label, on, onPick, off }: { row: string; label: string; on: boolean; onPick: (on: boolean) => void; t: (k: DeskTermId) => string; off?: boolean }) {
  return (
    <div className="wz-reorg-default" data-session-row={row} data-session-quieted={off ? 'true' : undefined}>
      <AppSwitch name={row} label={label} labelClass="wz-reorg-default-label" on={on} onPick={onPick} disabled={off} />
    </div>
  );
}

// GLITCH v2 (the flourish spec §1.5, build notes): under the tracker's switch, the theme's meter style - Flux "Meter style · Bar | Glitch" and its Flicker; Arbor "Progress style · Bar | Rhizome".
// The style is her flourish on or off (store/flourish.ts); Flicker is today's saved switch. Machina keeps its tracker switch alone.
function FlourishRows({ t, off }: { t: (k: DeskTermId) => string; off?: boolean }) {
  const theme = useTheme();
  const settings = useWritingSettings();
  const flux = useFlourish('flux');
  const arbor = useFlourish('plateau');
  const tears = useScreenTears();
  if (theme !== 'flux' && theme !== 'plateau') return null;
  const on = theme === 'flux' ? flux : arbor;
  return (
    <>
      <div className="wz-reorg-default" data-session-row="meterstyle" data-session-quieted={off ? 'true' : undefined}>
        <span className="wz-reorg-default-label" id="wz-reorg-session-meterstyle">{theme === 'flux' ? t('sessionMeterStyle') : t('progressStyleLabel')}</span>
        <span className="wz-reorg-toggle" role="group" aria-labelledby="wz-reorg-session-meterstyle">
          <button type="button" data-pick="bar" aria-pressed={!on} disabled={off} onClick={() => setFlourishOff(theme, true)}>{t('progressStyleBar')}</button>
          <button type="button" data-pick="flourish" aria-pressed={on} disabled={off} onClick={() => setFlourishOff(theme, false)}>{t('progressStyleRhizome')}</button>
        </span>
      </div>
      {theme === 'flux' && (
        <>
          <p className="wz-reorg-session-hint" data-session-hint="meterstyle">{on ? t('sessionGlitchHint') : t('sessionBarHint')}</p>
          <SessionToggle row="flicker" label={t('footMenuFlicker')} on={settings.flicker} onPick={(v) => setWritingSettings({ flicker: v })} t={t} off={off} />
          <p className="wz-reorg-session-hint" data-session-hint="flicker">{t('sessionFlickerHint')}</p>
          {/* flourish-v3 brief §2: directly under Flicker, off until she turns it on (store/flourish.ts) */}
          <SessionToggle row="tears" label={t('sessionTears')} on={tears} onPick={setScreenTears} t={t} off={off} />
          <p className="wz-reorg-session-hint" data-session-hint="tears">{t('sessionTearsHint')}</p>
        </>
      )}
    </>
  );
}

/** The Session: the last item of the rail's docs menu (Machina's DOCS; Arbor's PAGES mounts the same group, ARBOR dresses it), closed each time it mounts. */
export function SessionGroup({ stage }: { stage: PageStage }) {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const goal = useSavedWritingGoal();   // the goal she sets is her saved one, never the visit's
  const theme = useTheme();
  useFlourish('machina');   // the tracker row also says whether Machina's Run is hers (store/flourish.ts)
  const quiet = useDistractionFree();   // while it is on, the rows under it are greyed; each keeps her choice (the flourish spec §7.1)
  // the count under the Page asks for this fold (store/sessionDoor.ts), whether it is mounted yet or not
  const [open, setOpen] = useState(() => takeSessionAsk());
  useEffect(() => {
    const show = () => { takeSessionAsk(); setOpen(true); };
    window.addEventListener(OPEN_SESSION, show);
    return () => window.removeEventListener(OPEN_SESSION, show);
  }, []);
  const [unit, setUnit] = useState<GoalUnit>(() => goal?.unit ?? 'lines');
  const [draft, setDraft] = useState(() => String(Math.max(goal?.n ?? DEFAULT_GOAL_LINES, leastGoal(theme, unit))));
  const [raised, setRaised] = useState(false);   // she asked for less than this theme's least (Nomad's page of words): the row says why the number moved
  // the goal's number is written as the goal box in the foot wrote it: a whole number above nothing, else the goal is cleared
  const commit = (u: GoalUnit = unit) => { const g = goalFrom(draft, u, theme); setWritingGoal(g); if (!g) return; setRaised(g.n > Math.round(Number(draft))); setDraft(String(g.n)); };
  // what it counts changes the stored goal only when there is one (a unit alone is not a goal)
  const pickUnit = (u: GoalUnit) => { setUnit(u); if (goal != null) commit(u); };
  return (
    <section className="wz-reorg-group" data-reorg-group="session" aria-label={t('reorgSession')}>
      <button type="button" className="wz-reorg-group-head wz-reorg-session-fold" data-session-fold aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{t('reorgSession')}</span>
      </button>
      {/* Distraction Free's own switch moved to the Themes panel (Nick's Nov 30 review §7; components/settings/ThemeCustomize.tsx). The rows here still grey while it is on, and say why */}
      {open && quiet && <p className="wz-session-quiet-hint" role="status">{t('sessionQuietOn')}</p>}
      {open && SESSION_ROWS[stage].map((row) => {
        if (row === 'goal') return (
          <Fragment key={row}>
          <label className="wz-reorg-default" data-session-row="goal" data-session-quieted={quiet ? 'true' : undefined}>
            <span className="wz-reorg-default-label">{t('reorgSessionGoal')}</span>
            <input type="number" min={leastGoal(theme, unit)} className="wz-reorg-session-goal" value={draft} aria-label={t('reorgSessionGoal')} disabled={quiet}
              onChange={(e) => setDraft(e.target.value)} onBlur={() => commit()}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
          </label>
          {raised && <p className="wz-session-quiet-hint" role="status" data-goal-least>{t('goalLeast').replace('{n}', () => draft).replace('{unit}', () => t(unit === 'words' ? 'goalUnitWords' : 'goalUnitLines'))}</p>}
          </Fragment>
        );
        if (row === 'counts') return (
          <div key={row} className="wz-reorg-default" data-session-row="counts" data-session-quieted={quiet ? 'true' : undefined}>
            <span className="wz-reorg-default-label" id="wz-reorg-session-counts">{t('reorgSessionCounts')}</span>
            <span className="wz-reorg-toggle" role="group" aria-labelledby="wz-reorg-session-counts">
              <button type="button" data-pick="lines" aria-pressed={unit === 'lines'} disabled={quiet} onClick={() => pickUnit('lines')}>{t('reorgSessionLines')}</button>
              <button type="button" data-pick="words" aria-pressed={unit === 'words'} disabled={quiet} onClick={() => pickUnit('words')}>{t('reorgSessionWords')}</button>
            </span>
          </div>
        );
        if (row === 'timer') return <SessionToggle key={row} row="timer" label={t('reorgSessionTimer')} on={settings.timer} onPick={(on) => setWritingSettings({ timer: on })} t={t} off={quiet} />;
        if (row === 'tracker') return <Fragment key={row}><SessionToggle row="tracker" label={t('plainTrackerSwitch')} on={themeTrackerOn(theme, settings.themeTracker)} onPick={(on) => setThemeTracker(theme, on)} t={t} off={quiet} /><FlourishRows t={t} off={quiet} /></Fragment>;
        return <SessionToggle key={row} row="progress" label={t('reorgSessionProgress')} on={settings.instrumentsOn} onPick={(on) => setWritingSettings({ instrumentsOn: on })} t={t} off={quiet} />;
      })}
    </section>
  );
}
