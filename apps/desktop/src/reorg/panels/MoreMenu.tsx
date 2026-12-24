import { useEffect, useRef } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
import { openContextMenu, type ContextMenuItem } from '../../store/contextMenu';

// THE ROW'S ONE MENU (Nick, Dec 1, "defaults": every row's right-click opens the same menu as its three dots; Fable's 10:47 am entry). A quiet "more" button opens the list
// at the button, and the same list opens at the pointer on a right-click and at the row on the menu key or Shift+F10. It is the Board's own host (ContextMenuHost: an overlay,
// arrow keys, Esc, focus back), so nothing under it moves. `items` is read when it opens, so it always names what the row holds at that moment.
export function MoreMenu({ id, name, items, row = 'li' }: { id: string; name: string; items: () => ContextMenuItem[]; row?: string }) {
  const { t } = useDeskLexicon();
  const btn = useRef<HTMLButtonElement | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const nameRef = useRef(name);
  nameRef.current = name;   // the list's own name for a screen reader: its items say the act alone
  // the row (its <li>) answers the right-click and the menu keys with the same list, so the gesture is a shortcut and never the only path
  useEffect(() => {
    const host = btn.current?.closest(row);
    if (!host) return undefined;
    const onCtx = (e: Event) => {
      const m = e as MouseEvent;
      // a right-click on a field she can type in keeps the browser's own menu (its spelling suggestions and copy/paste)
      if ((m.target as HTMLElement | null)?.closest?.('input, textarea, [contenteditable="true"]')) return;
      m.preventDefault(); m.stopPropagation(); openContextMenu(m.clientX, m.clientY, itemsRef.current(), nameRef.current);
    };
    const onKey = (e: Event) => {
      const k = e as KeyboardEvent;
      if (k.key !== 'ContextMenu' && !(k.shiftKey && k.key === 'F10')) return;
      const at = (k.target as HTMLElement | null)?.getBoundingClientRect() ?? (host as HTMLElement).getBoundingClientRect();
      k.preventDefault(); k.stopPropagation();
      openContextMenu(at.left, at.bottom, itemsRef.current(), nameRef.current);
    };
    host.addEventListener('contextmenu', onCtx);
    host.addEventListener('keydown', onKey);
    return () => { host.removeEventListener('contextmenu', onCtx); host.removeEventListener('keydown', onKey); };
  }, [row]);
  const word = t('reorgPartMore').replace('{part}', name);
  return (
    <button ref={btn} type="button" className="wz-reorg-icon-btn wz-row-more" data-row-more={id} aria-haspopup="menu" aria-label={word} title={word}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); openContextMenu(r.left, r.bottom, items(), name); }}>
      <span aria-hidden="true">⋯</span>
    </button>
  );
}
