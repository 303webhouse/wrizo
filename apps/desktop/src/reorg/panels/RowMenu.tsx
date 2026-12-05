import { useSyncExternalStore } from 'react';
import type { JournalEntry } from '../../types';
import { MoreMenu } from './MoreMenu';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { ContextMenuItem } from '../../store/contextMenu';
import { requestDelete } from '../../store/deleteGate';
import { flushNow, softDeleteEntry, subscribe } from '../../store/persistence';
import { assetColour, assetHex, setAssetColour } from '../assetColour';
import { COLOUR_SLOTS, SLOT_WORD, slotLetter, type ColourSlot } from '../colourSlots';
import { togglePinSaved } from '../railSaved';
import { usePinnedHere } from '../pins';

// ONE MENU PER ROW (Nick, Dec 1, "defaults": every row's right-click opens the same menu as its ⋯; Fable's 10:47 am entry). A rail row (a Page or a Board in
// Recent, a Project's own list, the Shelf) carries one ⋯ that opens the menu at the button, and the same list opens at the pointer on a right-click and at the
// row on the menu key or Shift+F10. It is the Board's own host (ContextMenuHost: an overlay, arrow keys, Esc, focus back), so nothing under it moves.
// A BOARD'S COLOUR (VISUAL 2.9; Fable, Dec 3, 5:15 pm): a Board's list also holds Sources' own "Colour: …" lines and "No colour", writing the same
// pageSettings.color through the same writer (reorg/assetColour.ts), and its row wears the slot's tag (RowTag). A Page's list is as it was.
// The ⋯ is a quiet icon that shows on hover or focus (see 28-menus-clean.css); the list holds what the row's icons held, plus the acts that had no door.
export function RowMenu({ entry, name, open, file }: { entry: JournalEntry; name: string; open: () => void; file?: () => void }) {
  const { t } = useDeskLexicon();
  const pinned = usePinnedHere(entry.id);
  const kind = entry.pageType === 'board' ? 'board' : 'page';
  const colour = (c: ColourSlot | null) => { setAssetColour({ entryId: entry.id }, c); flushNow(); };
  // read when the list opens, so it shows what the Board wears now: one line of swatches, "no colour" first (her own custom colour wears none of them)
  const colourItems = (): ContextMenuItem[] => {
    const worn = assetColour({ entryId: entry.id });
    const none = !worn && !assetHex({ entryId: entry.id });
    return [
      null,
      { group: t('reorgColour'), picks: [
        { id: 'none', label: t('reorgColourNone'), colour: 'none', checked: none, onSelect: () => colour(null) },
        ...COLOUR_SLOTS.map((c) => ({ id: c, label: t(SLOT_WORD[c]), colour: c, checked: worn === c, onSelect: () => colour(c) })),
      ] },
    ];
  };
  const items = (): ContextMenuItem[] => [
    { label: t('reorgBoxOpen').replace('{name}', name), onSelect: open },
    { label: t(pinned ? 'reorgUnpin' : 'reorgPin').replace('{name}', name), onSelect: () => togglePinSaved(entry.id, kind) },
    ...(file ? [{ label: t('reorgFile').replace('{name}', name), onSelect: file } as ContextMenuItem] : []),
    ...(kind === 'board' ? colourItems() : []),
    null,
    { label: t('reorgTrashOne').replace('{name}', name), onSelect: () => requestDelete(() => { softDeleteEntry(entry.id); }) },
  ];
  return <MoreMenu id={entry.id} name={name} items={items} />;
}

// The slot's tag on a Board's row, as Sources draws it (the letter first, the colour second; its name on hover and for a screen reader). It listens for itself, so a pick shows at once.
export function RowTag({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const read = (): ColourSlot | null => (entry.pageType === 'board' ? assetColour({ entryId: entry.id }) : null);
  const slot = useSyncExternalStore(subscribe, read, read);
  if (!slot) return null;
  return <span className="wz-back-tag wz-row-tag" data-colour-slot={slot} role="img" title={t(SLOT_WORD[slot])} aria-label={t(SLOT_WORD[slot])}>{slotLetter(slot)}</span>;
}
