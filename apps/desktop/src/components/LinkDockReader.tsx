// the link dock's reader: a linked card or page, read-only, beside the page; its words as plain lines, live from the store [LinkDockReader §1]
// ONE EXCEPTION (Fable, Dec 25, 4:13 pm): a Source Card stands here with its boxes, so a source is filled beside her Paper, where "+" put it.
import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import { getJournalEntry, saveJournalEntry, subscribe } from '../store/persistence';
import { SOURCE_KIND_ID } from '../store/sourceKind';
import { CardFacts } from '../reorg/CardFields';
import { plainLines } from '../store/entryText';
import { useDeskLexicon } from '../store/deskLexicon';
import { recordCopy } from '../store/voiceWall';
import { liveBoxes } from '../store/boxTombstones';   // a reader never sees a tombstoned or purged card (box-tombstones T11)
import type { LinkDockRef } from '../store/linkDock';

// TAB STAYS IN THE MENU WHILE A CARD IS DOCKED (walk, Dec 26; Fable, 8:45 am). Past the last control, or back before the first, the Page took the keyboard with its caret at the very start, and what she
// typed next went in before her first sentence. Tab goes round the docked menu instead; Esc still leaves the dock, and a press on the Page is a press on the Page.
function useTabStays(ref: RefObject<HTMLDivElement | null>): void {
  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>('.wz-tutor-panel') ?? ref.current;
    if (!root) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const all = [...root.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]')].filter((x) => x.tabIndex >= 0 && !(x as HTMLButtonElement).disabled && x.getClientRects().length > 0);
      const at = all.indexOf(e.target as HTMLElement);
      if (at < 0 || at !== (e.shiftKey ? 0 : all.length - 1)) return;
      e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus();
    };
    root.addEventListener('keydown', onKey);
    return () => root.removeEventListener('keydown', onKey);
  });
}

export function LinkDockReader({ dock, onClose }: { dock: LinkDockRef; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const read = useRef<HTMLDivElement | null>(null);
  useTabStays(read);
  // the item's text, re-read whenever the store changes (an edit to the card elsewhere shows here)
  const text = useSyncExternalStore(subscribe, () => {
    const e = getJournalEntry(dock.entryId);
    if (!e) return null;
    if (dock.boxId) { const b = liveBoxes(e.boxes).find((x) => x.id === dock.boxId); return b && b.kind === 'text' ? (b.text ?? '') : null; }
    return e.text ?? '';
  });
  const source = useSyncExternalStore(subscribe, () => !!dock.boxId && liveBoxes(getJournalEntry(dock.entryId)?.boxes).find((x) => x.id === dock.boxId)?.cardKind === SOURCE_KIND_ID);
  const lines = text == null ? [] : plainLines(text);
  const talk = !!dock.boxId && !!liveBoxes(getJournalEntry(dock.entryId)?.boxes).find((x) => x.id === dock.boxId)?.talk;   // a saved talk's Card
  const title = lines[0] ?? t('linkDockGone');
  const body = lines.length > 1 ? lines.slice(1) : lines;
  if (source) return <SourceDock dock={dock} onClose={onClose} />;
  return (
    // text copied from the reader is the writer's own, so it passes the Voice Wall when pasted [LinkDockReader §2]
    <div ref={read} className="wz-link-dock" onCopy={() => { const sel = String(document.getSelection() || ''); if (sel) recordCopy(sel); }} data-talk-card={talk ? '' : undefined} data-link-dock-entry={dock.entryId} {...(dock.boxId ? { 'data-link-dock-box': dock.boxId } : {})}>
      {/* the header carries the item's kind word, its name, and Undock - which returns the Grafts list (one item at a time: to swap, Undock, then Dock) */}
      <div className="wz-link-dock-head">
        <span className="wz-link-dock-kind">{dock.boxId ? t('linksKindCard') : t('linksKindPage')}</span>
        <button type="button" className="wz-link-dock-close" aria-label={t('linkDockCloseAria')} onClick={onClose}>{t('linkDockUndock')}</button>
      </div>
      <div className="wz-link-dock-title">{title}</div>
      <div className="wz-link-dock-text">{body.map((l, i) => <p key={i}>{l}</p>)}</div>
    </div>
  );
}

// A SOURCE BESIDE HER PAPER: the Card's own boxes (reorg/CardFields.tsx), written to its Board as she types. A new one, with nothing in it, takes her caret into the first box; one she has filled is only shown.
function SourceDock({ dock, onClose }: { dock: LinkDockRef; onClose: () => void }) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => getJournalEntry(dock.entryId)?.updatedAt ?? '');
  const boxes = liveBoxes(getJournalEntry(dock.entryId)?.boxes);
  const card = boxes.find((x) => x.id === dock.boxId);
  const ref = useRef<HTMLDivElement | null>(null);
  useTabStays(ref);
  useEffect(() => {
    if (card && !card.text && !Object.values(card.fields ?? {}).some(Boolean)) ref.current?.querySelector<HTMLInputElement>('input.wz-cf-value')?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dock.boxId]);
  if (!card) return null;
  return (
    <div ref={ref} className="wz-link-dock wz-link-dock--source" data-link-dock-entry={dock.entryId} data-link-dock-box={dock.boxId}>
      <div className="wz-link-dock-head">
        <span className="wz-link-dock-kind">{t('linksKindCard')}</span>
        <button type="button" className="wz-link-dock-close" aria-label={t('linkDockCloseAria')} onClick={onClose}>{t('linkDockUndock')}</button>
      </div>
      <div className="wz-link-dock-title">{plainLines(card.text ?? '')[0] ?? t('sourceKind')}</div>
      <CardFacts boxes={boxes} card={card} boardId={dock.entryId} pages={() => []}
        apply={(change) => { const board = getJournalEntry(dock.entryId); if (board) saveJournalEntry({ ...board, boxes: change(board.boxes ?? []) }); }} />
    </div>
  );
}
