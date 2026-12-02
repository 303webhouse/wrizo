import type { JournalEntry } from '../../types';
import { MoreMenu } from './MoreMenu';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { ContextMenuItem } from '../../store/contextMenu';
import { requestDelete } from '../../store/deleteGate';
import { softDeleteEntry } from '../../store/persistence';
import { togglePinSaved } from '../railSaved';
import { usePinnedHere } from '../pins';

// ONE MENU PER ROW (Nick, Dec 1, "defaults": every row's right-click opens the same menu as its ⋯; Fable's 10:47 am entry). A rail row (a Page or a Board in
// Recent, a Project's own list, the Shelf) carries one ⋯ that opens the menu at the button, and the same list opens at the pointer on a right-click and at the
// row on the menu key or Shift+F10. It is the Board's own host (ContextMenuHost: an overlay, arrow keys, Esc, focus back), so nothing under it moves.
// The ⋯ is a quiet icon that shows on hover or focus (see 28-menus-clean.css); the list holds what the row's icons held, plus the acts that had no door.
export function RowMenu({ entry, name, open, file }: { entry: JournalEntry; name: string; open: () => void; file?: () => void }) {
  const { t } = useDeskLexicon();
  const pinned = usePinnedHere(entry.id);
  const kind = entry.pageType === 'board' ? 'board' : 'page';
  const items = (): ContextMenuItem[] => [
    { label: t('reorgBoxOpen').replace('{name}', name), onSelect: open },
    { label: t(pinned ? 'reorgUnpin' : 'reorgPin').replace('{name}', name), onSelect: () => togglePinSaved(entry.id, kind) },
    ...(file ? [{ label: t('reorgFile').replace('{name}', name), onSelect: file } as ContextMenuItem] : []),
    null,
    { label: t('reorgTrashOne').replace('{name}', name), onSelect: () => requestDelete(() => { softDeleteEntry(entry.id); }) },
  ];
  return <MoreMenu id={entry.id} name={name} items={items} />;
}
