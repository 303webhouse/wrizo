import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { setTheme, type ThemeId } from '../store/theme';
import { ensureThemeFonts } from '../store/themeFonts';
import { deskTerm } from '../store/deskLexicon';
import { getAmbianceDial, prefersReducedMotion } from '../store/ambianceDial';
import { ArborGrow, ArborPlate, FluxLockedPlate, MachinaPlate, NomadPlate, UNBUILT_TILES, VolantPlate } from './ThemePicker';
import { NOMAD_GATE } from '../store/nomadGate';

// THE FIRST-OPEN CHOOSER (flourish-v3 brief §4, Nick, Nov 28): the splash, sign-up, THEN this, then the 100-word gate in the theme she picked, then the desk. Shown once: only on the first run, and only while
// no theme has ever been chosen (store/theme.ts themeChosen). Her pick is saved as her theme, as every theme choice is; nothing new is saved. Wrizo's plain voice: no theme is on yet, so it follows her
// system's light or dark and wears no theme's colours - only the two tiles wear their own. Focus moves in and stays; no Escape: it resolves in a choice.
// THE KEYBOARD OPENS ON THE DIALOG ITSELF (Fable, Dec 27, 2:43 am): a writer still typing when it came pressed Space, and Space pressed the first tile, so Arbor was chosen for her. No tile is ringed; Tab goes to the
// first; a letter, a Space or Enter does nothing until she has gone to one.

const CHOICES: { id: ThemeId; name: string; card: string; wordmark: string }[] = [
  { id: 'plateau', name: 'Arbor', card: 'wz-theme-card-arbor', wordmark: 'wz-theme-wm-arbor' },
  { id: 'machina', name: 'Machina', card: 'wz-theme-card-machina', wordmark: 'wz-theme-wm-machina' },
  // NOMAD (Dec 1): the third choice, only on a device that asked for it (?nomad=1, store/nomadGate.ts)
  ...(NOMAD_GATE ? [{ id: 'nomad' as ThemeId, name: 'Nomad', card: 'wz-theme-card-nomad', wordmark: 'wz-theme-wm-nomad' }] : []),
];

function useLightSystem(): boolean {
  const query = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: light)').matches;
  const [light, setLight] = useState(query);
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-color-scheme: light)');
    if (!m) return undefined;
    const on = () => setLight(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return light;
}

export function ThemeChooser({ onChosen }: { onChosen: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const light = useLightSystem();
  const still = prefersReducedMotion() || getAmbianceDial() === 0;
  const tone = light ? 'light' : 'dark';

  useEffect(() => { CHOICES.forEach((c) => ensureThemeFonts(c.id)); }, []);

  // focus moves in and stays in: the page under it takes no key
  useEffect(() => {
    const tiles = () => [...(box.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const inside = () => !!box.current && box.current.contains(document.activeElement);
    const take = () => { if (!inside()) box.current?.focus(); };
    take();
    const later = window.setTimeout(take, 60);   // the editor's own opening focus may land a tick after this
    const onFocus = (e: FocusEvent) => { if (box.current && !box.current.contains(e.target as Node)) box.current.focus(); };
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); return; }
      if (e.key !== 'Tab') { if (!inside() || (document.activeElement === box.current && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Enter'))) e.preventDefault(); return; }
      const list = tiles();
      if (!list.length) return;
      e.preventDefault();
      const at = list.indexOf(document.activeElement as HTMLButtonElement);
      list[at < 0 ? (e.shiftKey ? list.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();   // at < 0: from the dialog, to its first tile or its last
    };
    document.addEventListener('focusin', onFocus);
    window.addEventListener('keydown', onKey, true);
    return () => { window.clearTimeout(later); document.removeEventListener('focusin', onFocus); window.removeEventListener('keydown', onKey, true); };
  }, []);

  const pick = (id: ThemeId) => { setTheme(id); onChosen(); };

  return createPortal(
    <div ref={box} className="wz-chooser wz-theme-picker" tabIndex={-1} style={{ outline: 'none' }} data-theme-chooser data-tone={tone} data-still={still ? 'true' : 'false'} role="dialog" aria-modal="true" aria-labelledby="wz-chooser-head">
      <div className="wz-chooser-col">
        <h1 id="wz-chooser-head" className="wz-chooser-head">{deskTerm('chooserHead')}</h1>
        <p className="wz-chooser-text">{deskTerm('chooserBody')}</p>
        <div className="wz-chooser-tiles">
          {CHOICES.map((c) => {
            const label = deskTerm('chooserStart').replace('{name}', c.name);
            return (
              <button key={c.id} type="button" className={`wz-theme-card wz-chooser-tile ${c.card}`} data-tone={tone} data-pick-theme={c.id} aria-label={label} onClick={() => pick(c.id)}>
                <div className="wz-theme-plate" aria-hidden="true">{c.id === 'plateau' ? <ArborPlate /> : c.id === 'nomad' ? <NomadPlate /> : <MachinaPlate />}</div>
                <div className="wz-theme-nameblock" aria-hidden="true"><div className={`wz-theme-wm ${c.wordmark}`}>{c.name}</div></div>
                {c.id === 'plateau' && <ArborGrow />}
                <div className="wz-chooser-start" data-start-label>{label} ›</div>
              </button>
            );
          })}
        </div>
        <p className="wz-chooser-text">{deskTerm('chooserReward')} <strong>{deskTerm('chooserGate')}</strong> {deskTerm('chooserMore')}</p>
        <div className="wz-chooser-locked">
          <div className="wz-theme-card wz-chooser-small wz-theme-card-flux locked" data-tone="dark" data-locked-tile>
            <div className="wz-theme-plate" aria-hidden="true"><FluxLockedPlate /></div>
            <div className="wz-theme-nameblock"><div className="wz-theme-wm wz-theme-wm-flux">Flux</div></div>
            <div className="wz-theme-band" data-locked-note>{deskTerm('chooserFluxAt')}</div>
          </div>
          {UNBUILT_TILES && !NOMAD_GATE && (
          <div className="wz-theme-card wz-chooser-small wz-theme-card-nomad locked" data-locked-tile>
            <div className="wz-theme-plate" aria-hidden="true"><NomadPlate /></div>
            <div className="wz-theme-nameblock"><div className="wz-theme-wm wz-theme-wm-nomad">Nomad</div></div>
            <div className="wz-theme-band" data-locked-note>{deskTerm('themeNotYet')}</div>
          </div>
          )}
          {/* Fugue is the shown name (the brief); the code keeps `volant`. D11: not drawn */}
          {UNBUILT_TILES && (
          <div className="wz-theme-card wz-chooser-small wz-theme-card-volant locked" data-locked-tile>
            <div className="wz-theme-plate" aria-hidden="true"><VolantPlate /></div>
            <div className="wz-theme-nameblock"><div className="wz-chooser-fugue">Fugue</div></div>
            <div className="wz-theme-band" data-locked-note>{deskTerm('themeNotYet')}</div>
          </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
