import { useRef, useState, useSyncExternalStore } from 'react';
import { InkTip } from '../ink/InkTip';
import { castSwatch } from './ToneSeg';
import { SWATCHES, TODAY_PAGE, fitPick, setColour, toneOf, useColour, type ColourKey } from '../../store/themeColours';
import { usePageTone } from '../../store/themePrefs';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { setDistractionFree, setFlourishOff, setScreenTears, useDistractionFree, useFlourishChosen, useScreenTears } from '../../store/flourish';
import { customValue, setCustomOn, setCustomValue, setMenusLaidOut, setMenusOnPage, useCustomOn, useMenusLaidOut, useMenusOnPage, type CustomKey } from '../../store/themeCustom';
import { subscribePrefs } from '../../reorg/prefsSaved';
import { setWritingSettings, useWritingSettings } from '../../store/writingSettings';
import { setCast, useCast } from '../../store/themeCast';
import type { ThemeId } from '../../store/theme';
// Nomad's two small bridges: neither imports anything but React, so the other themes load nothing more of Nomad's
import { calmMode, setCalmMode, type CalmMode } from '../../nomad/calm';
import { NEW_LAND } from '../../nomad/newLand';
import { turnBack } from '../../nomad/turn';
import { askClearSky, askLookUp, askUndoClear, useCanUndoClear, useFinishedGoals, useSkyKept } from '../../nomad/lookUp';

// THE THEMES PANEL BELOW ITS THEMES (Nick's Nov 30 review §7; themes-panel-v1.png and nov30-frames §3): DISTRACTION FREE, shared by every theme, with a box that
// lists what it turns off in this one; then CUSTOMIZE, a fold closed until she has opened it on this device. A switch DF overrides is greyed while DF is on and
// keeps her choice. Each switch here changes something the app really draws; a row the Wrizors drew with nothing behind it yet is not drawn.

type T = (k: DeskTermId) => string;
const THEME_NAME: Record<ThemeId, string> = { plateau: 'Arbor', machina: 'Machina', flux: 'Flux', nomad: 'Nomad', volant: 'Fugue' };
const DF_LIST: Record<ThemeId, DeskTermId> = { plateau: 'themesDfArbor', machina: 'themesDfMachina', flux: 'themesDfFlux', nomad: 'themesDfNomad', volant: 'themesDfFugue' };
const OPEN_KEY = 'wrizo-themes-customize-open';
const readOpen = (): boolean => { try { return localStorage.getItem(OPEN_KEY) === '1'; } catch { return false; } };

function Switch({ id, name, hint, on, onPick, off }: { id: string; name: string; hint?: string; on: boolean; onPick: (on: boolean) => void; off?: boolean }) {
  return (
    <div className="wz-tc-row" data-tc-row={id} data-tc-quieted={off ? 'true' : undefined}>
      <span className="wz-tc-label">
        <span className="wz-tc-name" id={`wz-tc-${id}`}>{name}</span>
        {hint && <span className="wz-tc-hint" id={`wz-tc-${id}-hint`}>{hint}</span>}
      </span>
      <button type="button" role="switch" className="wz-tc-switch" aria-checked={on} aria-labelledby={`wz-tc-${id}`} aria-describedby={hint ? `wz-tc-${id}-hint` : undefined}
        disabled={off} onClick={() => onPick(!on)}><i aria-hidden="true" /></button>
    </div>
  );
}

function DistractionRow({ theme, t, quiet }: { theme: ThemeId; t: T; quiet: boolean }) {
  // the box shows while the pointer rests on the name, and while the keyboard is on its switch
  const [over, setOver] = useState(false);
  const shown = over;
  return (
    <div className="wz-tc-df" data-tc-df={quiet ? 'on' : 'off'} onMouseLeave={() => setOver(false)}>
      <div className="wz-tc-row">
        <span className="wz-tc-label wz-tc-df-label" onMouseEnter={() => setOver(true)}>
          <span className="wz-tc-name" id="wz-tc-df">{t('sessionQuiet')}</span>
        </span>
        {/* piece O: no "i" — what Minimal turns off is the switch's own tip, under the pointer on its name or with the keyboard on it */}
        <button type="button" role="switch" className="wz-tc-switch" aria-checked={quiet} aria-labelledby="wz-tc-df" aria-describedby="wz-tc-df-box"
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setOver(true); }} onBlur={() => setOver(false)}
          onKeyDown={(e) => { if (e.key === 'Escape' && over) { e.stopPropagation(); setOver(false); } }}
          onClick={() => setDistractionFree(!quiet)}><i aria-hidden="true" /></button>
      </div>
      <div className="wz-tc-df-box" id="wz-tc-df-box" role="note" hidden={!shown}>
        <strong>{t('themesDfHead')}</strong>
        <ul>{t(DF_LIST[theme]).split('|').map((line) => <li key={line}>{line}</li>)}</ul>
        <p>{t('themesDfStays')}</p>
      </div>
      {quiet && <p className="wz-tc-quiet" role="status">{t('sessionQuietOn')}</p>}
    </div>
  );
}

function CustomRow({ id, name, hint, t, off }: { id: CustomKey; name: DeskTermId; hint: DeskTermId; t: T; off?: boolean }) {
  const on = useCustomOn(id);
  return <Switch id={id} name={t(name)} hint={t(hint)} on={on} onPick={(v) => setCustomOn(id, v)} off={off} />;
}

// A COLOUR PICKER (themes-panel-v1.png): the row's name with the chosen colour's own, three swatches and "+" (the browser's own picker). The first swatch is
// today's look. Distraction Free leaves colours alone, so these rows stay hers while it is on.
// THE FIRST PAGE SWATCH is today's own page, which follows the Page row: its dot is that page's colour, and it keeps the drawn name only while the row stands at
// the drawn tone ("Navy" on a dark page); at the other tone it says "As set above".
const COLOUR_NAME: Record<ColourKey, DeskTermId> = { tabs: 'themesTabs', page: 'themesPagePick', accent: 'themesAccent', glow: 'themesGlow' };
function ColourRow({ theme, k, t }: { theme: ThemeId; k: ColourKey; t: T }) {
  const value = useColour(theme, k);
  const [moved, setMoved] = useState<string | null>(null);   // what her own pick was moved to, said once in one line
  const swatches = SWATCHES[theme][k] ?? [];
  const { row } = usePageTone();
  const drawn = k !== 'page' || !swatches[0] || toneOf(swatches[0].hex) === row;
  const nameOf = (i: number): DeskTermId => (i === 0 && !drawn ? 'themesAsSet' : swatches[i].name);
  const dotOf = (i: number): string => (i === 0 && k === 'page' ? (value ? TODAY_PAGE[theme][row] : 'var(--paper)') : swatches[i].hex);
  const at = value ? swatches.findIndex((s) => s.hex === value) : 0;
  const pick = (i: number) => { setMoved(null); setColour(theme, k, i === 0 ? undefined : swatches[i].hex); };
  const own = (raw: string) => {
    const kept = fitPick(theme, k, raw);
    setMoved(kept === raw.toUpperCase() ? null : kept);
    setColour(theme, k, kept);
  };
  return (
    <div className="wz-tc-colour" data-tc-colour={k}>
      <div className="wz-tc-row">
        <span className="wz-tc-label">
          <span className="wz-tc-name" id={`wz-tc-${k}`}>{t(COLOUR_NAME[k])}</span>
          <span className="wz-tc-hint">{t(at < 0 ? 'themesOwn' : nameOf(at))}</span>
        </span>
        <span className="wz-tc-swatches" role="group" aria-labelledby={`wz-tc-${k}`}>
          {swatches.map((s, i) => (
            <button key={s.name} type="button" className="wz-tc-swatch" data-swatch={i} aria-pressed={at === i} aria-label={t(nameOf(i))} title={t(nameOf(i))}
              style={{ background: dotOf(i) }} onClick={() => pick(i)} />
          ))}
          <label className="wz-tc-own" data-on={at < 0 ? 'true' : undefined} title={t('themesOwnPick')} style={at < 0 ? { background: value } : undefined}>
            <span aria-hidden="true">+</span>
            <input type="color" aria-label={`${t(COLOUR_NAME[k])}: ${t('themesOwnPick')}`} value={(value ?? swatches[0]?.hex ?? '#000000').toLowerCase()} onChange={(e) => own(e.target.value)} />
          </label>
        </span>
      </div>
      {moved && moved === value && <p className="wz-tc-moved" role="status" data-tc-moved>{t(k === 'page' ? 'themesMovedPage' : 'themesMoved')}</p>}
    </div>
  );
}

/** Fugue's one: the light behind her Page is its flourish, as the Rhizome is Arbor's */
function FugueRows({ t, quiet }: { t: T; quiet: boolean }) {
  const light = useFlourishChosen('volant');
  return <Switch id="light" name={t('themesLight')} hint={t('themesLightHint')} on={light} onPick={(v) => setFlourishOff('volant', !v)} off={quiet} />;
}

function ArborRows({ t, quiet }: { t: T; quiet: boolean }) {
  const rhizome = useFlourishChosen('plateau');
  return (
    <>
      {/* the rail's shape is not a distraction: Distraction Free leaves this one hers */}
      <CustomRow id="pergola" name="themesPergola" hint="themesPergolaHint" t={t} />
      <CustomRow id="pergolaShadow" name="themesPergolaShadow" hint="themesPergolaShadowHint" t={t} off={quiet} />
      <CustomRow id="leaves" name="themesLeaves" hint="themesLeavesHint" t={t} off={quiet} />
      <Switch id="rhizome" name={t('themesRhizome')} hint={t('themesRhizomeHint')} on={rhizome} onPick={(v) => setFlourishOff('plateau', !v)} off={quiet} />
      <ColourRow theme="plateau" k="tabs" t={t} />
      <ColourRow theme="plateau" k="page" t={t} />
      <ColourRow theme="plateau" k="accent" t={t} />
    </>
  );
}

function FluxRows({ t, quiet }: { t: T; quiet: boolean }) {
  const settings = useWritingSettings();
  const tears = useScreenTears();
  const glitch = useFlourishChosen('flux');
  return (
    <>
      <Switch id="glitch" name={t('themesGlitch')} hint={t('themesGlitchHint')} on={glitch} onPick={(v) => setFlourishOff('flux', !v)} off={quiet} />
      <Switch id="flicker" name={t('footMenuFlicker')} hint={t('themesFlickerHint')} on={settings.flicker} onPick={(v) => setWritingSettings({ flicker: v })} off={quiet} />
      <Switch id="tears" name={t('sessionTears')} hint={t('themesTearsHint')} on={tears} onPick={setScreenTears} off={quiet} />
      <CustomRow id="ground" name="themesGround" hint="themesGroundHint" t={t} off={quiet} />
      <CustomRow id="hologram" name="themesHologram" hint="themesHologramHint" t={t} off={quiet} />
      {/* Distraction Free leaves the grid, so its row stays hers while DF is on */}
      <CustomRow id="grid" name="themesGrid" hint="themesGridHint" t={t} />
      <ColourRow theme="flux" k="page" t={t} />
      <ColourRow theme="flux" k="glow" t={t} />
    </>
  );
}

function MachinaRows({ t, quiet }: { t: T; quiet: boolean }) {
  const cast = useCast();
  const run = useFlourishChosen('machina');
  const shades = useRef<HTMLSpanElement>(null);   // the two swatches, which name themselves (InkTip)
  return (
    <>
      <div className="wz-tc-row" data-tc-row="shade">
        <span className="wz-tc-label"><span className="wz-tc-name" id="wz-tc-shade">{t('themesShade')}</span></span>
        <span className="wz-tc-seg" role="group" aria-labelledby="wz-tc-shade" ref={shades}>
          <button type="button" data-pick="cool" aria-pressed={cast === 'cool'} aria-label={t('themesShadeCool')} data-tip={t('themesShadeCool')} onClick={() => setCast('cool')}>{castSwatch('cool')}</button>
          <button type="button" data-pick="neutral" aria-pressed={cast === 'neutral'} aria-label={t('themesShadeWarm')} data-tip={t('themesShadeWarm')} onClick={() => setCast('neutral')}>{castSwatch('neutral')}</button>
        </span>
        <InkTip root={shades} />
      </div>
      <Switch id="runStrip" name={t('themesRunStrip')} hint={t('themesRunStripHint')} on={run} onPick={(v) => setFlourishOff('machina', !v)} off={quiet} />
      <ColourRow theme="machina" k="accent" t={t} />
      <ColourRow theme="machina" k="page" t={t} />
    </>
  );
}

// NOMAD's list. The switches are ON by default and are hers to turn off; Distraction Free quiets them. S3c adds the sky's: "Stars and walk" (its flourish), the calm test switch (Fable's brief: both
// behaviours, nothing saved, so Nick can try them) and "Look up", which plays her last finished goal again and waits for one to exist.
function NomadRows({ t, quiet }: { t: T; quiet: boolean }) {
  const sky = useFlourishChosen('nomad');
  const [calm, setCalm] = useState<CalmMode>(calmMode);
  const finished = useFinishedGoals();
  const kept = useSkyKept();
  const canUndo = useCanUndoClear();
  const clearEach = useSyncExternalStore(subscribePrefs, () => customValue('nomad', 'clearEachGoal') === 'on');   // off unless she picks it
  const transition = useSyncExternalStore(subscribePrefs, () => customValue('nomad', 'transition') === 'on');   // Nick, Dec 26: off until she turns it on (nomad/turn.ts)
  const pickCalm = (next: CalmMode) => { setCalmMode(next); setCalm(next); };
  const laidOut = useMenusLaidOut();   // round 2, D's second switch: off unless she picks it
  const onPage = useMenusOnPage();   // round 2, D: off unless she picks it (on from the start on a touch-only screen); where her menus open is not a flourish, so Distraction Free leaves it alone
  // drawn again, its doors and menus are every look's and the old horizon is not drawn (nomad/newLand.ts): what is left to choose is whether her words bring out the stars and the walk
  if (NEW_LAND) return (
    <>
      <Switch id="sky" off={quiet} name={t('themesSky')} hint={t('themesSkyHint')} on={sky} onPick={(v) => setFlourishOff('nomad', !v)} />
      <Switch id="transition" off={quiet || !sky} name={t('themesTransition')} hint={t('themesTransitionHint')} on={transition} onPick={(v) => { setCustomValue('nomad', 'transition', v ? 'on' : undefined); if (!v) turnBack(); }} />
      {(kept > 0 || canUndo) && (
        <div className="wz-tc-row" data-tc-row="clear">
          <span className="wz-tc-label"><span className="wz-tc-name">{t('themesClearSky')}</span><span className="wz-tc-hint">{t('themesClearSkyHint')}</span></span>
          <span className="wz-tc-seg">{!kept && canUndo
            ? <button type="button" data-pick="undo" disabled={quiet} onClick={() => askUndoClear()}>{t('themesClearSkyUndo')}</button>
            : <button type="button" data-pick="clear" disabled={quiet} onClick={() => askClearSky()}>{t('themesClearSkyDo')}</button>}</span>
        </div>
      )}
    </>
  );
  return (
    <>
      <Switch id="menusOnPage" name={t('themesMenusOnPage')} hint={t('themesMenusOnPageHint')} on={onPage} onPick={(v) => setMenusOnPage(v)} />
      <Switch id="menusLaidOut" name={t('themesMenusLaidOut')} hint={t('themesMenusLaidOutHint')} on={laidOut} onPick={(v) => setMenusLaidOut(v)} />
      <CustomRow id="horizon" name="themesHorizon" hint="themesHorizonHint" t={t} off={quiet} />
      <CustomRow id="ember" name="themesEmber" hint="themesEmberHint" t={t} off={quiet} />
      <Switch id="sky" off={quiet} name={t('themesSky')} hint={t('themesSkyHint')} on={sky} onPick={(v) => setFlourishOff('nomad', !v)} />
      <div className="wz-tc-row" data-tc-row="calm">
        <span className="wz-tc-label"><span className="wz-tc-name" id="wz-tc-calm">{t('themesCalm')}</span><span className="wz-tc-hint">{t('themesCalmHint')}</span></span>
        <span className="wz-tc-seg" role="group" aria-labelledby="wz-tc-calm">
          <button type="button" data-pick="pointer" aria-pressed={calm === 'pointer'} onClick={() => pickCalm('pointer')}>{t('themesCalmPointer')}</button>
          <button type="button" data-pick="goal" aria-pressed={calm === 'goal'} onClick={() => pickCalm('goal')}>{t('themesCalmGoal')}</button>
        </span>
      </div>
      <div className="wz-tc-row" data-tc-row="lookUp">
        <span className="wz-tc-label"><span className="wz-tc-name">{t('themesLastGoal')}</span><span className="wz-tc-hint">{t('themesLastGoalHint')}</span></span>
        <span className="wz-tc-seg"><button type="button" disabled={quiet || !sky || finished < 1} onClick={() => askLookUp()}>{t('themesLookUp')}</button></span>
      </div>
      <Switch id="clearEach" off={quiet} name={t('themesClearEach')} hint={t('themesClearEachHint')} on={clearEach} onPick={(v) => setCustomValue('nomad', 'clearEachGoal', v ? 'on' : undefined)} />
      <div className="wz-tc-row" data-tc-row="clear">
        <span className="wz-tc-label"><span className="wz-tc-name">{t('themesClearSky')}</span><span className="wz-tc-hint">{t('themesClearSkyHint')}</span></span>
        <span className="wz-tc-seg">{!kept && canUndo
          ? <button type="button" data-pick="undo" disabled={quiet} onClick={() => askUndoClear()}>{t('themesClearSkyUndo')}</button>
          : <button type="button" data-pick="clear" disabled={quiet || !kept} onClick={() => askClearSky()}>{t('themesClearSkyDo')}</button>}</span>
      </div>
    </>
  );
}

export function ThemeCustomize({ theme }: { theme: ThemeId }) {
  const { t } = useDeskLexicon();
  const quiet = useDistractionFree();
  const [open, setOpen] = useState(readOpen);
  const toggle = () => setOpen((o) => { const next = !o; try { localStorage.setItem(OPEN_KEY, next ? '1' : '0'); } catch { /* storage blocked: it opens for now */ } return next; });
  return (
    <>
      <DistractionRow theme={theme} t={t} quiet={quiet} />
      <section className="wz-tc" data-tc-theme={theme}>
        <button type="button" className="wz-tc-fold" data-tc-fold aria-expanded={open} onClick={toggle}>{t('themesCustomize').replace('{name}', THEME_NAME[theme])}</button>
        {open && (
          <div className="wz-tc-rows">
            {theme === 'plateau' ? <ArborRows t={t} quiet={quiet} /> : theme === 'flux' ? <FluxRows t={t} quiet={quiet} /> : theme === 'nomad' ? <NomadRows t={t} quiet={quiet} /> : theme === 'volant' ? <FugueRows t={t} quiet={quiet} /> : <MachinaRows t={t} quiet={quiet} />}
          </div>
        )}
      </section>
    </>
  );
}
