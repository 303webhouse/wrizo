import { useSyncExternalStore } from 'react';
import type { JournalEntry } from '../../types';
import { MoreMenu } from './MoreMenu';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import type { ContextMenuItem } from '../../store/contextMenu';
import { requestDelete } from '../../store/deleteGate';
import { flushNow, isPairedPlanBoard, softDeleteEntry, subscribe } from '../../store/persistence';
import { assetColour, assetHex, setAssetColour } from '../assetColour';
import { SLOT_WORD, slotLetter, type ColourSlot } from '../colourSlots';
import { colourPicks } from '../menuMarks';
import { togglePinSaved } from '../railSaved';
import { usePinnedHere } from '../pins';
import { boardsFor, liveProject, requestPageAct, sectionIds, trashAsk } from '../pageActs';
import { projectOfEntry } from '../railData';

// ONE MENU PER ROW (Nick, Dec 1, "defaults": every row's right-click opens the same menu as its ⋯; Fable's 10:47 am entry). A rail row (a Page or a Board in
// Recent, a Project's own list, the Shelf) carries one ⋯ that opens the menu at the button, and the same list opens at the pointer on a right-click and at the
// row on the menu key or Shift+F10. It is the Board's own host (ContextMenuHost: an overlay, arrow keys, Esc, focus back), so nothing under it moves.
// A BOARD'S COLOUR (VISUAL 2.9; Fable, Dec 3, 5:15 pm): a Board's list also holds Sources' own colours and "no colour", writing the same
// pageSettings.color through the same writer (reorg/assetColour.ts), and its row wears the slot's tag (RowTag). A Page's list is as it was.
// The ⋯ is a quiet icon that shows on hover or focus (see 28-menus-clean.css); the list holds what the row's icons held, plus the acts that had no door.
// THE PAGES POP-OUT'S ROWS (TRUST, Dec 19; Nick approved, 12:54 pm): with `acts`, a Page's list also holds Move, Copy To and, when she is in a Project the Page is not already in, Add to This Project, each asking before it writes
// (reorg/pageActs.ts, PageActDialog.tsx), and its Trash names the Page. `acts.here` is the Project she is in. A list without `acts` is as it was.
/** What a list says of a Page or a Board, read when it opens: a row's ⋯ and right-click, and the Page's own Card on the Shelf (./shelfCard.ts). `loose`: in no Project, so it is ADDED to one where another is moved. */
export interface RowLines { entry: JournalEntry; name: string; open: () => void; pinned: boolean; t: (id: DeskTermId) => string; file?: () => void; acts?: { here: string | null }; loose?: boolean; /** the list can draw this row's name as a field */ rename?: () => void; extra?: () => ContextMenuItem[] }
export function rowLines({ entry, name, open, pinned, t, file, acts, loose, rename, extra }: RowLines): ContextMenuItem[] {
  const kind = entry.pageType === 'board' ? 'board' : 'page';
  const colour = (c: ColourSlot | null) => { setAssetColour({ entryId: entry.id }, c); flushNow(); };
  // read when the list opens, so it shows what the Board wears now (reorg/menuMarks.tsx: one line of swatches)
  const colourItems = (): ContextMenuItem[] => {
    const worn = assetColour({ entryId: entry.id });
    return [null, colourPicks(t, worn, !worn && !assetHex({ entryId: entry.id }), colour)];
  };
  const goHere = acts ? liveProject(acts.here) : null;
  // ADDED OR MOVED, NEVER BOTH (a journal keeper's walk; Fable, Dec 26): a loose Page's list held Add to This Project, Add to a Project… and Move…, three lines for one act, and the middle one opened the old sheet with the
  // old words in it (MOVES, COPIES, "File here as new Page"). What is in no Project is added to one, what is in one is moved, and both ask in the same window. A Page's own Board goes where its Page does.
  const actItems = (): ContextMenuItem[] => !acts || (kind === 'board' && (!loose || isPairedPlanBoard(entry.id))) ? [] : [
    ...(kind === 'page' && goHere && projectOfEntry(entry) !== goHere ? [{ label: t('rowActAdd'), onSelect: () => requestPageAct({ verb: 'add', entryId: entry.id, name, target: goHere }) } as ContextMenuItem] : []),
    loose ? { label: t('rowActFile'), onSelect: () => requestPageAct({ verb: 'add', entryId: entry.id, name }) } : { label: t('rowActMove'), onSelect: () => requestPageAct({ verb: 'move', entryId: entry.id, name }) },
    ...(kind === 'page' ? [{ label: t('rowActCopy'), onSelect: () => requestPageAct({ verb: 'copy', entryId: entry.id, name }) } as ContextMenuItem] : []),
  ];
  return [
    { label: t('rowActOpen'), onSelect: open },
    ...(rename ? [{ label: t('reorgTagsRename'), group_: 'change' as const, icon: 'edit' as const, onSelect: rename }] : []),
    { label: t(pinned ? 'rowActUnpin' : 'rowActPin'), onSelect: () => togglePinSaved(entry.id, kind) },
    ...(acts && boardsFor(entry.id).length ? [{ label: t('pageFacePin'), onSelect: () => requestPageAct({ verb: 'pin', entryId: entry.id, name }) } as ContextMenuItem] : []),
    ...(file ? [{ label: t('rowActFile'), onSelect: file } as ContextMenuItem] : []),
    ...(kind === 'board' ? colourItems() : []),
    ...actItems(),
    ...(extra ? extra() : []),   // the one list's own lines (piece E): Export, Take Out, Move Up and Down
    null,
    // a Recent row stands for the Page, as its Move and Copy To do, so its Trash takes the Page too (Fable, Dec 25)
    { label: t('rowActTrash'), onSelect: () => requestDelete(() => { if (acts && kind !== 'board') { const at = new Date().toISOString(); sectionIds(entry.id).forEach((pid) => softDeleteEntry(pid, at)); } else softDeleteEntry(entry.id); }, acts && kind !== 'board' ? { title: trashAsk(entry.id, name, t('pageActTrashAsk'), t('pageActTrashAskParts')) } : undefined) },
  ];
}

export function RowMenu({ entry, name, open, file, acts, loose, rename, extra, row }: Omit<RowLines, 'pinned' | 't'> & { row?: string }) {
  const { t } = useDeskLexicon();
  const pinned = usePinnedHere(entry.id);
  const items = (): ContextMenuItem[] => rowLines({ entry, name, open, pinned, t, file, acts, loose, rename, extra });
  return <MoreMenu id={entry.id} name={name} items={items} row={row} />;
}

// The slot's tag on a Board's row, as Sources draws it (the letter first, the colour second; its name on hover and for a screen reader). It listens for itself, so a pick shows at once.
export function RowTag({ entry }: { entry: JournalEntry }) {
  const { t } = useDeskLexicon();
  const read = (): ColourSlot | null => (entry.pageType === 'board' ? assetColour({ entryId: entry.id }) : null);
  const slot = useSyncExternalStore(subscribe, read, read);
  if (!slot) return null;
  return <span className="wz-back-tag wz-row-tag" data-colour-slot={slot} role="img" title={t(SLOT_WORD[slot])} aria-label={t(SLOT_WORD[slot])}>{slotLetter(slot)}</span>;
}
