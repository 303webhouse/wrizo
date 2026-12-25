import { useDeskLexicon } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import type { JournalEntry } from '../../types';
import { openSplit, splitBlocked } from '../split/splitStore';
import { drawerOfEntry, worldHas, worldOn } from './worldData';

// THE WORLD AT THE HEAD OF WHAT SHE CAN STAND BESIDE HER PAGE (PRESETS-B; the World room brief, 3a): one row, in a Project that has a World. It wears the list's own head and the list's own beside button (the Back
// menu's drawn look dresses both: no size, no border, no face of its own). Not offered where Split Screen is not (Free Write, the Typewriter): the button says why. In this list it is Your World (Fable, Dec 25, 3:11 am).
export function WorldBesideRow({ page, mode }: { page: JournalEntry; mode?: string }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const drawerId = drawerOfEntry(page);
  if (!drawerId || !worldOn(theme) || !worldHas(drawerId, t)) return null;
  const why = splitBlocked(mode);
  const note = why === 'freewrite' ? t('reorgSplitNoFreewrite') : why === 'typewriter' ? t('reorgSplitNoTypewriter') : null;
  return (
    <div className="wz-graft-gh wz-world-besiderow" data-world-beside-row="">
      <span>{t('exportScopeWorld')}</span>
      <button type="button" className="wz-graft-dock wz-back-beside" data-world-beside="" disabled={!!note} title={note ?? t('reorgSplitOpen')} aria-label={`${t('reorgSplitOpen')}: ${t('exportScopeWorld')}`}
        onClick={() => { if (!splitBlocked(mode)) openSplit(page.id, { entryId: `world:${drawerId}` }); }}>
        <svg className="wz-back-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
          <rect x="1.5" y="2.5" width="13" height="11" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M8 2.5v11" stroke="currentColor" strokeWidth="1.2" /><path d="M10 6l2 2-2 2" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="wz-sr-only">{t('reorgSplitOpen')}</span>
      </button>
    </div>
  );
}
