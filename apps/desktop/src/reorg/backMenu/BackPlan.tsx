import { memo, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { MoreMenu } from '../panels/MoreMenu';
import type { ContextMenuItem } from '../../store/contextMenu';
import { useNavigate } from 'react-router-dom';
import type { Box, JournalEntry } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { flushNow, generateId, getJournalEntry, getPlanBoardId, isUnborn, saveBoardBoxes, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { liveBoxes } from '../../store/boxTombstones';
import { getOrCreatePlanBoard } from '../../store/persistence/planPairing';
import { cache } from '../../store/persistence/core';
import { hidePlanCard, unhidePlanCard } from '../../store/grafts';
import { REORG } from '../flag';
import { ensureDoc } from '../parts';
import { docOfPage, partOfRow, toPartHref } from './planPart';
import { openInText } from '../pageStage';
import type { PlanPreset } from './planPresets';
import { PresetsMenu } from './PresetsMenu';
import { PlanIcon } from './sourceIcons';
import { openSplit, splitBlocked } from '../split/splitStore';
import { loadPlanPreset } from './planPresetLoad';
import { addPlanRow, indentPlanRow, movePlanRow, outdentPlanRow, placePlanRow, planRows, planShape, renamePlanRow, titleOfText, withPlanShape } from './planOps';
import { useRowDrag } from '../useRowDrag';
import { usePublishing, useIncludePlan, setIncludePlan } from '../publishPick';
import { setDocSetting } from '../docSettings';
import { openWalk } from '../walk/walkDoor';
import { walkSteps } from '../walk/stepModel';
import { splitOutlineText } from '../../store/outlineRow';

// THE BACK MENU'S PLAN TAB (the reorg, phase 4.3, behind ?reorg=1 in Machina). An ordered outline of this Page's own board: numbered rows, indented
// as the board's Plan view indents them, each with one grip at its left edge and "Remove from the plan", a name that renames on Enter or blur, and one field at the foot to add a row.
// #150 (Nick, Nov 28: no move arrows): a row is dragged by its grip or its number (a drag sideways nests or unnests), or moved from the keyboard with Alt+Up, Down, Right (nest) and Left (unnest).
// An empty Plan says one quiet line and prompts nothing (R10, the laws table: "an empty Plan is silent").
//
// IT NEVER RE-RENDERS ON A KEYSTROKE (law L): the snapshot is the board's own `boxes` array plus the hidden cards' ids as a string, so a keystroke
// in the page (which saves the PAGE, never this board) changes neither. It is mounted only while the Plan tab is the one showing.

interface PlanSnap { key: string; board: unknown; boardId: string | null; cards: Box[]; hiddenKey: string }
let planMemo: (PlanSnap & { pageId: string }) | null = null;
// read from the store's own cache, never through getJournalEntry (which CLONES the whole entry, text and all, on every call): this runs on every store
// notification, including each keystroke's save, and must cost nothing and return the SAME object until the board or the hidden list has changed
function planSnapshot(pageId: string): PlanSnap {
  const page = cache.journalEntries.find((e) => e.id === pageId && !e.deletedAt);
  const boardId = page?.planBoardId ?? null;
  const board = boardId ? cache.journalEntries.find((e) => e.id === boardId && !e.deletedAt) : undefined;
  const hiddenKey = (page?.pageSettings?.hiddenPlanCards ?? []).join(',');
  // the board is compared by IDENTITY: every save replaces the cache's row, so two saves inside one millisecond (a board born and a row added in one act) still read as two
  const key = `${board ? boardId : ''}|${hiddenKey}`;
  if (planMemo && planMemo.pageId === pageId && planMemo.key === key && planMemo.board === board) return planMemo;
  planMemo = { pageId, key, board, boardId: board ? boardId : null, cards: liveBoxes(board?.boxes), hiddenKey };
  return planMemo;
}


// THE SPEED CHECK'S COUNTER (the rail's wrizoRailRenders pattern): how many times the Plan has rendered, read through a window seam that exists only under the switch.
let planRenders = 0;
if (REORG && typeof window !== 'undefined') (window as unknown as { wrizoPlanRenders?: () => number }).wrizoPlanRenders = () => planRenders;

// the parent re-renders with every page save (App's persistence subscription), and the entry it hands down is a new object each time: only the page's id matters here
export const BackPlan = memo(BackPlanImpl, (a, b) => a.entry.id === b.entry.id && a.mode === b.mode);

function BackPlanImpl({ entry, mode }: { entry: JournalEntry; mode?: string }) {
  planRenders += 1;
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const pageId = entry.id;
  const snap = useSyncExternalStore(subscribe, () => planSnapshot(pageId), () => planSnapshot(pageId));
  const [adding, setAdding] = useState('');
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set());
  const [undo, setUndo] = useState<{ line: string; run: () => void } | null>(null);
  const addRef = useRef<HTMLInputElement | null>(null);
  const hidden = useMemo(() => new Set(snap.hiddenKey ? snap.hiddenKey.split(',') : []), [snap.hiddenKey]);
  const rows = useMemo(
    () => planRows(snap.cards, hidden, (b) => (b.entryId ? titleOfText(getJournalEntry(b.entryId)?.text) : '')),
    [snap.cards, hidden],
  );

  // the one write door: the board's LIVE cards through the store's own write boundary for a board (saveBoardBoxes: the tombstones and markers stored with the board are carried back, so
  // nothing a writer deleted is brought back and nothing is stripped), so it syncs like every other edit of a board
  // THE GUIDE'S WALK (reorg/walk/): offered while the Plan has a step to walk
  const canWalk = useMemo(() => walkSteps(snap.cards, hidden, () => false).length > 0, [snap.cards, hidden]);
  const isSkipped = (boxId: string): boolean => { const b = snap.cards.find((c) => c.id === boxId); return !!b?.planSkipped && !splitOutlineText(b.text).body.trim() && !partOfRow(snap.boardId, boxId, docOfPage(pageId))?.written; };
  const writeBoxes = (next: Box[] | null): void => {
    if (!next || !snap.boardId) return;
    saveBoardBoxes(snap.boardId, next);
  };
  const boxesNow = (): Box[] => (snap.boardId ? liveBoxes(getJournalEntry(snap.boardId)?.boxes) : []);

  // #150 - A MOVE: written at once, said (to a screen reader too) and undone from that line. Undo puts back the order and the indents only, never a word.
  const [said, setSaid] = useState<{ text: string; undo?: () => void } | null>(null);
  const listRef = useRef<HTMLOListElement | null>(null);
  const keepFocus = useRef<string | null>(null);
  // a row that moves in the list loses the focus with it: it is given back to the same control
  useLayoutEffect(() => {
    if (!keepFocus.current) return;
    listRef.current?.querySelector<HTMLElement>(keepFocus.current)?.focus();
    keepFocus.current = null;
  });
  const move = (boxId: string, fn: (b: Box[]) => Box[], nesting: boolean): void => {
    const cur = boxesNow();
    const next = fn(cur);
    if (next === cur) return;
    const shape = planShape(cur);
    writeBoxes(next);
    const now = planRows(liveBoxes(next), hidden);
    const at = now.findIndex((r) => r.boxId === boxId);
    if (at < 0) return;
    const text = nesting ? t('reorgRowLevel').replace('{n}', String(now[at].depth + 1)) : t('reorgRowMoved').replace('{n}', String(at + 1)).replace('{total}', String(now.length));
    setSaid({ text, undo: () => { writeBoxes(withPlanShape(boxesNow(), shape)); setSaid({ text: t('reorgPartsUndone') }); } });
  };
  const rowKey = (boxId: string) => (e: ReactKeyboardEvent<HTMLLIElement>): void => {
    if (!e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    const on = (e.target as HTMLElement).hasAttribute('data-plan-name') ? '[data-plan-name]' : '[data-row-grip]';
    keepFocus.current = `[data-plan-row="${CSS.escape(boxId)}"] ${on}`;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') move(boxId, (b) => movePlanRow(b, boxId, e.key === 'ArrowUp' ? -1 : 1), false);
    else move(boxId, (b) => (e.key === 'ArrowRight' ? indentPlanRow : outdentPlanRow)(b, boxId), true);
  };
  const drag = useRowDrag(listRef, 'data-plan-row', (d) => {
    if (d.to !== d.from) move(d.from, (b) => placePlanRow(b, d.from, d.to, d.after), false);
    // let go on its own row, well to one side: nest or unnest
    else if (Math.abs(d.dx) > 24) move(d.from, (b) => (d.dx > 0 ? indentPlanRow : outdentPlanRow)(b, d.from), true);
  });

  const remove = (boxId: string, title: string): void => {
    hidePlanCard(pageId, boxId);
    setUndo({ line: t('graftHiddenLine').replace('{title}', title || t('reorgUntitled')), run: () => unhidePlanCard(pageId, boxId) });
  };
  const add = (): void => {
    const text = adding.trim();
    if (!text) return;
    // the Page's board is born the first time something is put on it (never before: empty boards do not pile up), and never from an unborn page
    const board = snap.boardId ? getJournalEntry(snap.boardId) : getOrCreatePlanBoard(pageId);
    if (!board) return;
    const next = addPlanRow(liveBoxes(board.boxes), text, generateId);
    saveBoardBoxes(board.id, next);
    setAdding('');
    addRef.current?.focus();
  };
  const canAdd = !isUnborn(pageId);
  // INCLUDE THE PLAN IN WHAT GOES OUT (item 5a, stage menus L4): only while the publishing sheet is open; the tick is the sheet's own state (publishPick.ts), never stored
  const publishing = usePublishing(pageId);
  const includePlan = useIncludePlan(pageId);

  // PRESETS (planPresets.ts): a starting shape appended to the Plan as ordinary rows. The page's board is born the first time something is put on it, as the add field does. The Acts of a grouped preset start folded
  // closed (the Hero's Journey's twelve steps stay under three Acts, so the Plan stays short); a fold is a look, never stored.
  const fill = (preset: PlanPreset): void => {
    const made = loadPlanPreset(pageId, preset, (k) => t(k));   // the one loader (planPresetLoad.ts): the Guide's Start uses it too
    if (made && made.leaders.length) setFolded((was) => new Set([...was, ...made.leaders]));
  };
  const toggleFold = (id: string): void => setFolded((was) => { const n = new Set(was); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // rows below a folded row are not drawn (depth is the board's own indent); a folded row keeps its place and its number
  const shownRows = useMemo(() => {
    const out: typeof rows = [];
    let hideDeeperThan: number | null = null;
    for (const r of rows) {
      if (hideDeeperThan !== null && r.depth > hideDeeperThan) continue;
      hideDeeperThan = folded.has(r.boxId) && r.underIds.length > 1 ? r.depth : null;
      out.push(r);
    }
    return out;
  }, [rows, folded]);

  // "-> PART": W2's "Write this" aimed at the Doc (planPart.ts). A row that has its Part opens it; otherwise the door opens a fresh page in this Doc for the card, named for the row.
  // Both open in Draft (Flux's Text), never Free Write (Wire In): #151, Nick, Nov 28, the same rule and path as the Guide's door (#146, reorg/pageStage.ts).
  // The press writes nothing for the Part (her first word births it and the link in one act); a page with no Doc of her own is made one first, as the Parts list's "New part" does.
  const docNow = docOfPage(pageId);
  // THE PLAN BOARD'S HEAD AND THE TWO DOORS (Nick's Nov 30 review, section 10: "At the top of The Plan: two icons only, full screen and split screen"; "It is clear which Board is the Plan Board"). The Plan lists the Plan
  // Board's rows alone; every other board connected to the Page is listed in Sources (sourceKinds.ts). Both doors wait for a board: it is born with the Plan's first card, as before, and a press here saves nothing.
  const planBoard = snap.boardId ? cache.journalEntries.find((e) => e.id === snap.boardId && !e.deletedAt) : undefined;
  const planName = titleOfText(planBoard?.text);
  const planCards = rows.length === 1 ? t('graftPlanCardsOne') : t('graftPlanCardsMany').replace('{n}', String(rows.length));
  const splitWhy = splitBlocked(mode);
  const splitNote = splitWhy === 'freewrite' ? t('reorgSplitNoFreewrite') : splitWhy === 'typewriter' ? t('reorgSplitNoTypewriter') : null;
  const openFull = (): void => { if (!planBoard) return; flushNow(); navigate(routeForEntry(planBoard)); };
  const openBeside = (): void => { if (planBoard && !splitBlocked(mode)) openSplit(pageId, { entryId: planBoard.id }); };
  const toPart = (r: { boxId: string; title: string }): void => {
    const boardId = snap.boardId;
    flushNow();
    const have = partOfRow(boardId, r.boxId, docNow);
    if (have) { openInText(have.id); const e = getJournalEntry(have.id); if (e) navigate(routeForEntry(e)); return; }
    if (!boardId) return;
    let into = docNow;
    if (!into) {
      const made = ensureDoc(pageId);
      if (!made.ok) return;
      into = made.docId;
      flushNow();
    }
    navigate(toPartHref(into, boardId, r.boxId, r.title, getJournalEntry(pageId)?.pageType === 'script' ? 'screenplay' : null, true));
  };

  return (
    <div className="wz-back-plan" data-back-plan="">
      <div className="wz-plan-top" data-plan-top="">
        <button type="button" className="wz-plan-icon" data-plan-full="" disabled={!planBoard} aria-label={t('reorgSplitFull')} title={t('reorgSplitFull')} onClick={openFull}><PlanIcon name="full" /></button>
        <button type="button" className="wz-plan-icon" data-plan-split="" disabled={!planBoard || !!splitNote} aria-label={t('reorgPlanSplit')} title={splitNote ?? t('reorgPlanSplit')} onClick={openBeside}><PlanIcon name="split" /></button>
      </div>
      {planBoard && (
        <div className="wz-plan-board" data-plan-board={planBoard.id}>
          <span className="wz-plan-flag" data-plan-flag=""><PlanIcon name="flag" /></span>
          <span className="wz-plan-board-name" data-plan-board-name="">{planName || t('graftPlanBoard')}</span>
          {canWalk && (
            <button type="button" className="wz-plan-icon" data-plan-walk="" aria-label={t('guideWalkOpenPlan')} title={t('guideWalkOpenPlan')} onClick={() => { flushNow(); openWalk(pageId); }}><PlanIcon name="walk" /></button>
          )}
          <span className="wz-plan-board-note" data-plan-board-note="">{planName ? `${t('graftPlanBoard')} · ${planCards}` : planCards}</span>
        </div>
      )}
      {publishing && (
        <label className="reorg-plan-include" data-plan-include="">
          <input type="checkbox" checked={includePlan && rows.length > 0} disabled={rows.length === 0} onChange={(e) => { setIncludePlan(pageId, e.target.checked); setDocSetting(pageId, { export: { includePlan: e.target.checked ? true : null } }); }} />
          <span>{rows.length === 0 ? t('reorgPlanIncludeNone') : t('reorgPlanInclude')}</span>
        </label>
      )}
      {rows.length === 0 ? (
        <div className="wz-back-quiet" data-back-plan-empty="">{t('reorgPlanEmpty')}</div>
      ) : (
        <ol ref={listRef} className="wz-back-plan-list" aria-label={t('reorgBackPlan')}>
          {shownRows.map((r) => (
            <li key={r.boxId} className="wz-back-plan-row wz-grip-row" data-plan-row={r.boxId} data-plan-depth={r.depth} style={{ ['--grip-at' as string]: `${r.depth * 14}px` } as CSSProperties} {...drag.marks(r.boxId)} onKeyDown={rowKey(r.boxId)}>
              <button type="button" className="wz-row-grip" data-row-grip="" aria-label={`${t('reorgRowGrip')}: ${r.number}`} title={t('reorgRowGripPlan')} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowRight Alt+ArrowLeft" onPointerDown={drag.start(r.boxId)} />
              <span className="wz-back-plan-num" aria-hidden="true" onPointerDown={drag.start(r.boxId)}>{r.number}</span>
              {r.underIds.length > 1 && (
                <button type="button" className="wz-back-plan-btn wz-back-plan-fold" data-plan-fold={folded.has(r.boxId) ? 'closed' : 'open'} aria-expanded={!folded.has(r.boxId)}
                  aria-label={`${folded.has(r.boxId) ? t('reorgPlanUnfold') : t('reorgPlanFold')}: ${r.number}`} onClick={() => toggleFold(r.boxId)}>{folded.has(r.boxId) ? '▸' : '▾'}</button>
              )}
              {r.isPin || r.isInk ? (
                <span className="wz-graft-title wz-back-plan-name" data-plan-name="">{r.isInk ? t('reorgSketch') : (r.title || t('reorgUntitled'))}</span>
              ) : (
                <input type="text" className="wz-back-plan-name wz-back-plan-input" data-plan-name="" defaultValue={r.title} key={`${r.boxId}:${r.title}`}
                  aria-label={`${t('reorgPlanRename')}: ${r.number}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur(); }
                    if (e.key === 'Escape') { (e.target as HTMLInputElement).value = r.title; (e.target as HTMLInputElement).blur(); }
                  }}
                  onBlur={(e) => { const v = e.target.value; if (snap.boardId) writeBoxes(renamePlanRow(boxesNow(), r.boxId, v)); }} />
              )}
              {(() => {
                if (r.isPin || r.isInk) return null;
                const part = partOfRow(snap.boardId, r.boxId, docNow);
                return (
                  <>
                    {part && part.written && <span className="wz-back-plan-tick" data-plan-tick="" role="img" aria-label={t('reorgPlanTick')} title={t('reorgPlanTick')}>{'✓'}</span>}
                    <button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-part={part ? 'open' : 'new'} aria-label={`${part ? t('reorgPlanOpenPart') : t('reorgPlanToPart')}: ${r.number}`} onClick={() => toPart(r)}>
                      {part ? t('reorgPlanOpenPart') : t('reorgPlanToPart')}
                    </button>
                  </>
                );
              })()}
              <span className="wz-back-plan-acts">
                <button type="button" className="wz-back-plan-btn wz-links-x wz-graft-x" data-plan-remove="" aria-label={`${t('reorgPlanRemove')}: ${r.number}`} title={t('reorgPlanRemove')} onClick={() => remove(r.boxId, r.title)}>×</button>
              </span>
              {/* the row's one menu: its three dots, a right-click and the menu key open the same list (Nick, Dec 1); the buttons above wake on hover or focus (28-menus-clean.css) */}
              <MoreMenu id={r.boxId} name={r.number} row="li" items={() => {
                const part = r.isPin || r.isInk ? null : partOfRow(snap.boardId, r.boxId, docNow);
                return [
                  ...(r.isPin || r.isInk ? [] : [{ label: part ? t('reorgPlanOpenPart') : t('reorgPlanToPart'), onSelect: () => toPart(r) } as ContextMenuItem, null]),
                  { label: t('reorgPlanRemove'), onSelect: () => remove(r.boxId, r.title) },
                ];
              }} />
              {isSkipped(r.boxId) && <span className="wz-back-plan-skipped" data-plan-skipped="">{t('guideWalkStateSkipped')}</span>}
              {r.hint && !r.underIds.some((id) => partOfRow(snap.boardId, id, docNow)?.written) && <span className="wz-back-plan-hint" data-plan-hint="">{r.hint}</span>}
            </li>
          ))}
        </ol>
      )}
      <div className="wz-row-said" role="status">
        {said && (
          <>
            <span data-row-said="">{said.text}</span>
            {said.undo && <button type="button" data-row-undo="" onClick={said.undo}>{t('reorgPartsUndo')}</button>}
          </>
        )}
      </div>
      {undo && (
        <div className="wz-graft-undo" data-graft-undo="">
          <span>{undo.line}</span>
          <button type="button" onClick={() => { undo.run(); setUndo(null); }}>{t('graftUndo')}</button>
        </div>
      )}
      <PresetsMenu t={t} disabled={!canAdd} onPick={fill} />
      <div className="wz-back-plan-add">
        <input ref={addRef} type="text" className="wz-back-plan-input" data-plan-add="" value={adding} disabled={!canAdd}
          placeholder={t('reorgPlanAdd')} aria-label={t('reorgPlanAdd')}
          onChange={(e) => setAdding(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
      </div>
    </div>
  );
}
