import { useEffect, useRef } from 'react';
import { getJournalEntries, getBoardsPinning, pinPageToBoard, getSystemKind, isPairedPlanBoard } from '../store/persistence';
import { partsOfDoc } from '../reorg/partsSeam';
import { walkRows } from '../reorg/smallWindow';
import { useProjectName } from '../reorg/ReorgRail';
import { projectOfEntry } from '../reorg/railData';
import { useLexicon } from '../store/themeLexicon';
import { useDeskLexicon } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import type { JournalEntry } from '../types';
import { headOf } from '../reorg/pageHead';
import { clearOfMenu } from './board/useBoardBox';

// B2 S5 — the Board's own Add flow gains "Existing page…" beside FX6's New
// page card: a quiet picker that PINS a chosen page onto this board —
// membership, never filing (pinPageToBoard never touches the referenced
// page's own origin/projectId; verified live in b2.mjs). Reuses "the Pin
// sheet's leaf pattern" (PinToBoardSheet.tsx's own flat, scrollable
// `.board-dest-row` list) rather than its destination-first drill-down —
// the direction here is inverted (picking a PAGE for a known board, not a
// board for a known page), so the drill-down itself doesn't apply; only
// its leaf-level list styling is the reused part.
function itemTitle(e: JournalEntry): string {
  const hasInk = (e.strokes?.length ?? 0) > 0;
  const head = headOf(e);
  if (!head) return hasInk ? 'A sketch' : 'Untitled';
  return head.slice(0, 60);   // plain text, through the one reader [ExistingPagePicker §1]
}

export function ExistingPagePicker({ boardId, onClose, beforePick, onPlaced, onNew, byName, word }: { boardId: string; onClose: () => void; beforePick?: () => void; onPlaced?: (board: JournalEntry | null, pageId: string) => void;
  /** a new Page, made and placed in one act: the first row (Fable, Dec 25: the old Front menu's New Page had no door on a Board any more) */ onNew?: () => void;
  /** her Pages by their names, one row a Page as the one list has them (the menu build, piece H); else every page and Board by its first line, as before */ byName?: boolean;
  /** the word of the door she pressed: it heads the window */ word?: 'beginConnectPage' | 'boardEdgePage' }) {
  const { t: lex } = useLexicon();
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const theme = useTheme();

  // Every live, non-system page not already pinned here (and not the board
  // itself — the same self-pin guard PinToBoardSheet.tsx's own leaf list
  // already carries).
  const candidates = getJournalEntries().filter(e => (
    e.id !== boardId
    && getSystemKind(e) === undefined
    && !getBoardsPinning(e.id).some(b => b.id === boardId)
  ));

  // one row a Page, by its name; a Page any part of which is on this Board already is not offered again
  const seen = new Set<string>(), named: { id: string; name: string; at?: string }[] = [];
  if (byName) for (const e of getJournalEntries().filter((x) => !x.deletedAt && !x.purgedAt && !getSystemKind(x) && !isPairedPlanBoard(x.id) && x.pageType !== 'board').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
    const p = partsOfDoc(e);
    if (seen.has(p.doc.id)) continue;
    seen.add(p.doc.id);
    if (p.parts.some((x) => x.id === boardId || getBoardsPinning(x.id).some((b) => b.id === boardId))) continue;
    named.push({ id: p.parts[0]?.id ?? e.id, name: p.doc.name || t('reorgUntitled'), at: projectOfEntry(e) ? nameOf(projectOfEntry(e)) : undefined });
  }
  const rows: { id: string; name: string; at?: string }[] = byName ? named : candidates.map((e) => ({ id: e.id, name: itemTitle(e) }));

  // Esc shuts it, and the first row takes the keyboard
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelector<HTMLElement>('.wz-win-row, .wz-win-cancel')?.focus();   // the first row as they stand, as in a menu (with no Page to give, New Page)
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !root.current) return;   // Tab goes round in the window, as in the others: it went on over the Board it covers (the walk with no mouse, Dec 25)
      const l = [...root.current.querySelectorAll<HTMLElement>('button')], at = l.indexOf(document.activeElement as HTMLElement);
      e.preventDefault(); l[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + l.length) % l.length]?.focus();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (pageId: string) => {
    // PW1 S3 — BOARD-SIDE ("Add an existing page", from the board's own sheet).
    // past the open Front menu, where the Board has one over it. The open Board is told: it draws the new card at once, and its next save holds it (beforePick: an unborn board gets its row first)
    beforePick?.();
    onPlaced?.(pinPageToBoard(pageId, boardId, { display: true, x: clearOfMenu(0.3) }), pageId);
    onClose();
  };

  // "existing Pages", no article; the product noun is capitalized [ExistingPagePicker §2]
  // with the one set of words on, the heading is the act's own word from that set ("Place Pages", the buttons that open this sheet); otherwise as it was
  // on a Board that has the squares, the window is called by the word she pressed (Fable, Dec 25)
  const head = byName ? t('winAddPage') : oneWordsFor(theme) ? t('beginConnectPage') : `Add existing ${lex('page')}`;
  return (
    <div className={byName ? 'board-sheet wz-place-window' : 'board-sheet'} role="dialog" aria-label={head} ref={root} {...(byName ? { 'data-place-page': '', onClick: (e) => { if (e.target === e.currentTarget) onClose(); } } : {})}>
      <div className="board-sheet-inner wz-win">
        <div className="board-sheet-title wz-win-head">{head}</div>
        {rows.length === 0 && !byName && <p className="wz-win-note">Nothing else to add yet.</p>}
        <div className="wz-win-rows" onKeyDown={walkRows}>
          {rows.map(e => (
            <button key={e.id} type="button" className="dz-row board-dest-row wz-win-row" onClick={() => choose(e.id)}>
              <span className="dz-rowtitle">{e.name}</span>
              {e.at && <span className="wz-win-at">{e.at}</span>}
            </button>
          ))}
          {byName && onNew && <button type="button" className="dz-row wz-place-new wz-win-row" data-place-new="" onClick={() => { onClose(); onNew(); }}><span className="dz-rowtitle">+ {t('boardNewPageCard')}</span></button>}
        </div>
        <div className="wz-win-foot"><button type="button" className="btn-quiet wz-win-cancel" data-place-cancel="" onClick={onClose}>{t('scriptRenameCancel')}</button></div>
      </div>
    </div>
  );
}
