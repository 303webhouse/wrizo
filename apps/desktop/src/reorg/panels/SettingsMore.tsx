import { useState } from 'react';
import type { JournalEntry } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { setWritingSettings, useWritingSettings } from '../../store/writingSettings';
import { pageStageOf } from '../pageStage';
import { setRailNames, useRailNames } from '../railNames';
import { SessionGroup } from '../session/SessionGroup';

// PAGE DEFAULTS and THE SESSION, in SETTINGS (POLISH; Nick, Nov 30, "Pages pop-out move"; nov30-review-plan.md section 4: Page defaults and Session leave the Pages pop-out for Settings, as closed folds).
// The rows are the ones that stood at the foot of DOCS, unchanged in meaning: Progress bars is today's saved setting, and the Session group is SessionGroup itself (closed each time it mounts; nothing stored).
// A Board has no session (the host decides, as it did in DOCS). The subject is the Page she is on, as the rail's pop-outs read it.
export function SettingsMore({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const [open, setOpen] = useState(false);
  const named = useRailNames();
  return (
    <>
    {/* D8: the rail's names, on until she takes them off; saved with the account */}
    <button type="button" className="wz-cascade-switch" role="switch" data-rail-names-switch aria-checked={named ? 'true' : 'false'} onClick={() => setRailNames(!named)}>
      <span>{t('settingsRailNames')}</span>
      <span className="wz-cascade-switch-track" aria-hidden="true"><i /></span>
    </button>
    <div className="wz-settings-more" data-settings-more="">
      <section className="wz-reorg-group" data-reorg-group="defaults" aria-label={t('reorgDefaults')}>
        <button type="button" className="wz-reorg-group-head wz-reorg-session-fold" data-defaults-fold aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span>{t('reorgDefaults')}</span>
        </button>
        {open && (
          <div className="wz-reorg-default" data-reorg-default="progress">
            <span className="wz-reorg-default-label" id="wz-reorg-default-progress">{t('reorgProgressBars')}</span>
            <span className="wz-reorg-toggle" role="group" aria-labelledby="wz-reorg-default-progress">
              <button type="button" data-toggle="off" aria-pressed={!settings.instrumentsOn} onClick={() => setWritingSettings({ instrumentsOn: false })}>{t('reorgOff')}</button>
              <button type="button" data-toggle="on" aria-pressed={settings.instrumentsOn} onClick={() => setWritingSettings({ instrumentsOn: true })}>{t('reorgOn')}</button>
            </span>
          </div>
        )}
      </section>
      {entry.pageType !== 'board' && <SessionGroup stage={pageStageOf(entry)} />}
    </div>
    </>
  );
}
