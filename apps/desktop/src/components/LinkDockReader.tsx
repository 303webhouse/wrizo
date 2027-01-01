// the link dock's reader: a linked card or page, read-only, beside the page; its words as plain lines, live from the store [LinkDockReader §1]
// ONE EXCEPTION (Fable, Dec 25, 4:13 pm): a Source Card stands here with its boxes, so a source is filled beside her Paper, where "+" put it (reorg/backMenu/SourcePane.tsx).
import { useRef, useSyncExternalStore } from 'react';
import { getJournalEntry, subscribe } from '../store/persistence';
import { SOURCE_KIND_ID } from '../store/sourceKind';
import { SourcePane } from '../reorg/backMenu/SourcePane';
import { plainLines } from '../store/entryText';
import { useDeskLexicon } from '../store/deskLexicon';
import { recordCopy } from '../store/voiceWall';
import { liveBoxes } from '../store/boxTombstones';   // a reader never sees a tombstoned or purged card (box-tombstones T11)
import type { LinkDockRef } from '../store/linkDock';


export function LinkDockReader({ dock, pageId, canCite, onClose }: { dock: LinkDockRef; pageId: string; canCite: boolean; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const read = useRef<HTMLDivElement | null>(null);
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
  if (source) return <SourcePane dock={dock} pageId={pageId} canCite={canCite} onClose={onClose} />;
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
