import { useEffect, useRef } from 'react';
import type { JournalEntry } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { openContextMenu, type ContextMenuItem } from '../../store/contextMenu';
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
  const btn = useRef<HTMLButtonElement | null>(null);
  const kind = entry.pageType === 'board' ? 'board' : 'page';
  const items = (): ContextMenuItem[] => [
    { label: t('reorgBoxOpen').replace('{name}', name), onSelect: open },
    { label: t(pinned ? 'reorgUnpin' : 'reorgPin').replace('{name}', name), onSelect: () => togglePinSaved(entry.id, kind) },
    ...(file ? [{ label: t('reorgFile').replace('{name}', name), onSelect: file } as ContextMenuItem] : []),
    null,
    { label: t('reorgTrashOne').replace('{name}', name), onSelect: () => requestDelete(() => { softDeleteEntry(entry.id); }) },
  ];
  const itemsRef = useRef(items);
  itemsRef.current = items;
  // the row (its <li>) answers the right-click and the menu keys with the same list, so the gesture is a shortcut and never the only path
  useEffect(() => {
    const row = btn.current?.closest('li');
    if (!row) return undefined;
    const onCtx = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); openContextMenu(e.clientX, e.clientY, itemsRef.current()); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
      const at = (e.target as HTMLElement | null)?.getBoundingClientRect() ?? row.getBoundingClientRect();
      e.preventDefault(); e.stopPropagation();
      openContextMenu(at.left, at.bottom, itemsRef.current());
    };
    row.addEventListener('contextmenu', onCtx);
    row.addEventListener('keydown', onKey);
    return () => { row.removeEventListener('contextmenu', onCtx); row.removeEventListener('keydown', onKey); };
  }, []);
  const word = t('reorgPartMore').replace('{part}', name);
  return (
    <button ref={btn} type="button" className="wz-reorg-icon-btn wz-row-more" data-row-more={entry.id} aria-haspopup="menu" aria-label={word} title={word}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); openContextMenu(r.left, r.bottom, items()); }}>
      <span aria-hidden="true">⋯</span>
    </button>
  );
}
