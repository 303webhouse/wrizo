import { useState } from 'react';
import type { JournalEntry } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { setWritingSettings, useWritingSettings } from '../../store/writingSettings';
import { pageStageOf } from '../pageStage';
import { setWordsOn, useWordsOn } from '../../nomad/wordsFact';
import { oldNomad } from '../../nomad/newLand';
import { useTheme } from '../../store/theme';
import { setRailNames, useRailNames } from '../railNames';
import { setSectionQuestions, useSectionQuestions } from '../sectionAskHere';
import { SessionGroup } from '../session/SessionGroup';
import { AppSwitch } from '../../components/settings/Seg';

// PAGE DEFAULTS and THE SESSION, in SETTINGS (POLISH; Nick, Nov 30, "Pages pop-out move"; nov30-review-plan.md section 4: Page defaults and Session leave the Pages pop-out for Settings, as closed folds).
// The rows are the ones that stood at the foot of DOCS, unchanged in meaning: Progress bars is today's saved setting, and the Session group is SessionGroup itself (closed each time it mounts; nothing stored).
// A Board has no session (the host decides, as it did in DOCS). The subject is the Page she is on, as the rail's pop-outs read it.
// TWO ROWS' GROUPS STAND APART (Fable, Dec 23: Settings in groups): the rail's names stand with the look-of-things switches, the two folds in a group of their own.
export function RailNamesRow() {
  const { t } = useDeskLexicon();
  const named = useRailNames(), theme = useTheme(), words = useWordsOn();
  // in Nomad the words beside every mark have a switch of their own in this place (Nick, Dec 30, 6:53 am; nomad/markWords.ts)
  if ((theme === 'nomad' && !oldNomad(theme)) || theme === 'volant') {
    return (
      <button type="button" className="wz-cascade-switch" role="switch" data-nomad-words-switch="" aria-checked={words ? 'true' : 'false'} onClick={() => setWordsOn(!words)}>
        <span>{t('settingsFloatingText')}</span>
        <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
      </button>
    );
  }
  return (
    /* D8: the rail's names, on until she takes them off; saved with the account */
    <button type="button" className="wz-cascade-switch" role="switch" data-rail-names-switch aria-checked={named ? 'true' : 'false'} onClick={() => setRailNames(!named)}>
      <span>{t('settingsRailNames')}</span>
      <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
    </button>
  );
}

/** The questions a Preset's empty Sections ask (reorg/sectionAskHere.ts; Fable, Dec 26): beside the other thing the app offers her while she writes. This browser's alone. */
export function SectionQuestionsRow() {
  const { t } = useDeskLexicon();
  const on = useSectionQuestions();
  return (
    <button type="button" className="wz-cascade-switch" role="switch" data-section-questions="" aria-checked={on ? 'true' : 'false'} onClick={() => setSectionQuestions(!on)}>
      <span>{t('sectionQuestions')}</span>
      <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
    </button>
  );
}

/** Her goal and the timer: the first row of Settings, for it is what a writer comes here for (Fable, Dec 31). A Board has none. */
export function SettingsGoal({ entry }: { entry: JournalEntry }) {
  return entry.pageType === 'board' ? null : <div className="wz-settings-more" data-settings-goal=""><SessionGroup stage={pageStageOf(entry)} /></div>;
}

export function SettingsFolds() {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const [open, setOpen] = useState(false);
  return (
    <div className="wz-settings-more" data-settings-more="">
      <section className="wz-reorg-group" data-reorg-group="defaults" aria-label={t('reorgDefaults')}>
        <button type="button" className="wz-reorg-group-head wz-reorg-session-fold" data-defaults-fold aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span>{t('reorgDefaults')}</span>
        </button>
        {open && (
          <div className="wz-reorg-default" data-reorg-default="progress">
            <AppSwitch name="progressBars" label={t('reorgProgressBars')} labelClass="wz-reorg-default-label" on={settings.instrumentsOn} onPick={(on) => setWritingSettings({ instrumentsOn: on })} />
          </div>
        )}
      </section>
    </div>
  );
}
