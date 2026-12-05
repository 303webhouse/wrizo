import { setThemePrefs, usePageTone } from '../../store/themePrefs';
import { useDeskLexicon } from '../../store/deskLexicon';
import { ToneSeg, SUN_ICON, MOON_ICON } from './ToneSeg';

// the Progress row's options, one list for the gear (ModeStage) and the Sliver's foot; Drawer only where a StoryPlan gives it something to count. The stored value stays 'project' (a storage id); only its label is a word [ModeStage §22]
export function progressOptions(hasMilestones: boolean, drawerWord: string): [string, string][] {
  const opts: [string, string][] = [['words', 'Words'], ['time', 'Time'], ['off', 'Off']];
  if (hasMilestones) opts.splice(2, 0, ['project', drawerWord]);
  return opts;
}

// the page's tone, one row for the gear's theme panel (ModeStage) and the theme picker
// (NICK RULED, Nov 18: in Arbor's day room the page is always light and no Page: Dark is offered - the row is not shown; at night it is)
export function PageToneRow({ page }: { page: 'dark' | 'light' }) {
  const { forced, taken } = usePageTone();
  const { t } = useDeskLexicon();
  if (forced) return null;
  // a sun and a moon, named Light and Dark (Nick, Dec 4: icons before words)
  const row = (
    <div className="mode-crow">
      <span>Page</span>
      <ToneSeg value={page} opts={[['light', 'Light', SUN_ICON], ['dark', 'Dark', MOON_ICON]]} onPick={(v) => setThemePrefs({ page: v as 'dark' | 'light' })} />
    </div>
  );
  // her page colour decides the tone (the Themes panel's Page picker): the row waits, and says why on hover
  return taken ? <fieldset className="wz-page-tone-taken" disabled title={t('themesPageTaken')}>{row}</fieldset> : row;
}
