// ONE LIST FOR A PAGE, WHEREVER IT STANDS (Nick, Dec 1: every row's right-click opens the same menu as its ⋯). Its Card on the Shelf held "Pin to a Board…" and nothing else, while its row in the rail's Shelf could open it,
// add it to a Project, copy it, send it out and throw it away (a journal keeper's walk; Fable, Dec 26). The same lines now stand on both.
import type { JournalEntry } from '../../types';
import type { ContextMenuItem } from '../../store/contextMenu';
import { useDeskLexicon } from '../../store/deskLexicon';
import { requestDelete } from '../../store/deleteGate';
import { getJournalEntry, softDeleteEntry } from '../../store/persistence';
import { openExportWindow } from '../exportDoor';
import { howMany } from '../PageActDialog';
import { requestPageAct, sectionIds, sortedOf } from '../pageActs';
import { usePins } from '../pins';
import { projectOfEntry } from '../railData';
import { useWhereSheIs } from '../ReorgRail';
import { useReorgPiece } from '../themeGate';
import { useOneWords } from './onePages';
import { rowLines } from './RowMenu';

export interface ShelfLines { one: (entryId: string, open: () => void) => ContextMenuItem[]; /** several of its Cards in her hand: added, copied or thrown away together, each asked once */ several: (entryIds: readonly string[]) => ContextMenuItem[] }
export function useShelfCardLines(shelf: JournalEntry): ShelfLines {
  const { t } = useDeskLexicon(), w = useOneWords(), pins = usePins(), here = useWhereSheIs(shelf), canExport = useReorgPiece('uplink');
  const several = (entryIds: readonly string[]): ContextMenuItem[] => {
    const [first, ...also] = entryIds, ask = (verb: 'add' | 'copy') => requestPageAct({ verb, entryId: first, name: '', also });
    return [{ label: t('rowActFile'), onSelect: () => ask('add') }, { label: t('rowActCopy'), onSelect: () => ask('copy') }, null,
      { label: t('rowActTrash'), onSelect: () => requestDelete(() => { const at = new Date().toISOString(); entryIds.forEach((id) => (getJournalEntry(id)?.pageType === 'board' ? [id] : sectionIds(id)).forEach((pid) => softDeleteEntry(pid, at))); },
        { title: t('pageActTrashAskMany').replace('{what}', () => howMany(sortedOf(entryIds), t)) }) }];
  };
  const one: ShelfLines['one'] = (entryId, open) => {
    const e = getJournalEntry(entryId);
    if (!e) return [];
    return rowLines({ entry: e, name: w.titleOf(e), open, pinned: pins.some((p) => p.id === e.id), t, acts: { here }, loose: projectOfEntry(e) === null,
      extra: () => (canExport && e.pageType !== 'board' ? [{ label: t('exportTitle'), onSelect: () => openExportWindow(e.id) }] : []) });
  };
  return { one, several };
}
