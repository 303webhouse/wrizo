import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { firstLine } from '../../store/entryText';
import { getJournalEntries, getSystemKind, isPairedPlanBoard } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { pickRecent } from '../../store/recentlySaved';
import { projectOfEntry } from '../../reorg/railData';
import { useProjectName } from '../../reorg/ReorgRail';

// "RECENTLY SAVED" under the Tutor's answer (TUTOR-B, B3 part 2): the app's own list, read from this device's store. The model never sees it and nothing is fetched. A row is an ordinary in-app move, so the
// Page opens by the list rule (store/listOpen.ts: Draft, or the Draft or Revise she left it in) and the page she leaves keeps its way back (components/useWayBack.ts).
export function RecentlySaved({ hereId, searchDoor }: { hereId: string; searchDoor: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const nameOf = useProjectName();
  const rows = pickRecent(getJournalEntries(), hereId, (e) => !!getSystemKind(e) || isPairedPlanBoard(e.id));
  if (!rows.length) return null;
  const when = (iso: string): string => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  return (
    <div className="wz-tutor-recent" data-recent-list="">
      <div className="wz-tutor-h">{t('tutorRecentTitle')}</div>
      <div className="wz-tutor-frag-list">
        {rows.map((e) => (
          <button key={e.id} type="button" className="wz-tutor-frag-item" data-recent-saved={e.id} onClick={() => navigate(routeForEntry(e))}>
            {e.text.trim() ? firstLine(e.text).slice(0, 60) : t((e.strokes?.length ?? 0) > 0 ? 'reorgSketch' : 'reorgUntitled')}
            <span className="wz-tutor-recent-meta">{nameOf(projectOfEntry(e))} · {when(e.updatedAt)}</span>
          </button>
        ))}
      </div>
      {/* the Search field stands atop the Back menu only, so the line is said only where that field is */}
      {searchDoor && <div className="wz-tutor-empty" data-recent-search="">{t('tutorRecentSearch').replace('{search}', () => t('reorgSearch')).replace('{all}', () => t('reorgSearchReachAll'))}</div>}
    </div>
  );
}
