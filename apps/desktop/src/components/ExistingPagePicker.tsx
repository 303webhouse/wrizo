import { useEffect, useRef, useState } from 'react';
import { getJournalEntries, getJournalEntry, getBoardsPinning, pinPageToBoard, getSystemKind, isPairedPlanBoard } from '../store/persistence';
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
import { shownText } from '../store/shownWords';
import { plainLines } from '../store/entryText';
import '../styles/84-page-sheets.css';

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
  if (!head) return hasInk ? 'Sketch' : 'Untitled';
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
  const seen = new Set<string>(), named: { id: string; name: string; at?: string; near?: boolean }[] = [];
  const board = getJournalEntry(boardId), home = board ? projectOfEntry(board) : null;
  const [query, setQuery] = useState('');
  if (byName) for (const e of getJournalEntries().filter((x) => !x.deletedAt && !x.purgedAt && !getSystemKind(x) && !isPairedPlanBoard(x.id) && x.pageType !== 'board').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))) {
    const p = partsOfDoc(e);
    if (seen.has(p.doc.id)) continue;
    seen.add(p.doc.id);
    if (p.parts.some((x) => x.id === boardId || getBoardsPinning(x.id).some((b) => b.id === boardId))) continue;
    named.push({ id: p.parts[0]?.id ?? e.id, name: p.doc.name || t('reorgUntitled'), at: projectOfEntry(e) ? nameOf(projectOfEntry(e)) : undefined, near: projectOfEntry(e) === home });
  }
  const rows: { id: string; name: string; at?: string; near?: boolean }[] = byName ? named : candidates.map((e) => ({ id: e.id, name: itemTitle(e) }));

  // Esc shuts it, and the first row takes the keyboard
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    (root.current?.querySelector<HTMLElement>('.wz-win-row') ?? root.current?.querySelector<HTMLElement>('.wz-win-cancel'))?.focus();   // the first row as they stand, as in a menu (with no Page to give, New Page)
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
  // EACH PAGE AS A SHEET (Nick, Dec 31: "very sparse, text-heavy"; it was a list of first lines): her own first lines on it, its name under it. A blank sheet stands first; this Project's Pages stand before the others
  const q = query.trim().toLowerCase(), found = q ? rows.filter((r) => `${r.name} ${r.at ?? ''}`.toLowerCase().includes(q)) : rows, near = found.filter((r) => r.near), far = found.filter((r) => !r.near);
  const sheet = (e: (typeof rows)[number]) => {
    const page = getJournalEntry(e.id), lines = page ? plainLines(shownText(page.text.slice(0, 700))).filter((l) => l.trim()) : [];
    return (
      <button key={e.id} type="button" className="board-dest-row wz-win-row wz-pg" data-page-sheet={e.id} onClick={() => choose(e.id)}>
        <span className="wz-pg-sheet" aria-hidden="true">{lines.join('\n').slice(0, 420)}</span>
        <span className="dz-rowtitle">{e.name}</span>
        {e.at && !e.near && <span className="wz-win-at">{e.at}</span>}
      </button>
    );
  };
  if (byName) {
    return (
      <div className="board-sheet wz-place-window" role="dialog" aria-label={head} ref={root} data-place-page="" data-drawn="" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="board-sheet-inner wz-win wz-pgs">
          <div className="wz-pgs-head">
            <div className="board-sheet-title wz-win-head">{head}</div>
            {rows.length > 9 && <input type="search" className="drawn-box wz-pgs-find" data-pages-find="" value={query} placeholder={t('importFind')} aria-label={t('importFind')} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />}
            <button type="button" className="wz-pgs-x wz-win-cancel" data-place-cancel="" aria-label={t('scriptRenameCancel')} onClick={onClose}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></svg></button>
          </div>
          <div className="wz-win-rows wz-pgs-all" onKeyDown={walkRows}>
            <div className="wz-pgs-grid">
              {onNew && !q && <button type="button" className="wz-place-new wz-win-row wz-pg" data-place-new="" onClick={() => { onClose(); onNew(); }}><span className="wz-pg-sheet wz-pg-blank" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" /></svg></span><span className="dz-rowtitle">{t('boardNewPageCard')}</span></button>}
              {(near.length ? near : far).map(sheet)}
            </div>
            {near.length > 0 && far.length > 0 && <><h3 className="wz-pgs-h">{t('importFar')}</h3><div className="wz-pgs-grid">{far.map(sheet)}</div></>}
          </div>
        </div>
      </div>
    );
  }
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
