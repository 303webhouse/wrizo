import { useEffect, useRef, useState, type ReactNode, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getDrawer, pinPageToBoard } from '../store/persistence';
import { useTheme } from '../store/theme';
import { rackReadout } from '../store/fluxReadouts';
import {
  UNSORTED, createSet, isDefaultRoot, ensureSet, moveToJournal, reorderSections, sectionsOf, setsOfDrawer, showSetHeadings, undoMoveToJournal,
  type MoveToken, type Place, type SectionGroup,
} from '../store/place';
import { usePlace } from '../store/usePlace';
import { ThemeIcon } from './ThemeIcon';
import { unbornHref, encodeDeckAnswers } from '../store/unbornPage';
import { useBoardKinds } from '../reorg/boardKinds/useBoardKinds';
import { askNewBoard } from '../reorg/boardKinds/newBoardAsk';
import { NameField, nameRow, useNamed } from '../reorg/panels/onePages';
import { RowMenu } from '../reorg/panels/RowMenu';
import { openExportWindow } from '../reorg/exportDoor';
import { goesOut } from '../store/boardGoesOut';
import { AddToSheet } from './AddToSheet';
import type { HelpLanding } from '../decks/helpMeChoose';
import { routeForEntry } from '../store/routeForEntry';
import { firstLine } from '../store/entryText';
import { TEMPLATE_ORDER, TemplateSketch, type TemplateKey } from './TemplateSketch';
import { DECKS } from '../decks/library';
import { VISUAL_PRESETS } from '../decks/visual';
import { later } from './later';
import type { BoardDoor } from './BoardPresets';
import { thumbKind } from '../store/boardKind';
import { KindMark, listMarkOf } from '../reorg/boardKinds/kindParts';
import { isPlanBoard, PlanFlag, planName } from './PlanFlag';
import { RowPin } from '../reorg/panels/RowPin';
import { useReorgPiece } from '../reorg/themeGate';
import { walkOrder } from '../store/walk';
import { liveBoxes } from '../store/boxTombstones';
import { kindled } from '../store/guided';
import type { JournalEntry } from '../types';

// the presets' window comes when she asks for it (./later.tsx)
const HelpMeChoose = later(12, () => import('./HelpMeChoose').then((m) => m.HelpMeChoose), (p) => p.onClose());
const BoardPresets = later(2, () => import('./BoardPresets').then((m) => m.BoardPresets));

// the Pages pop-out (and, in boards mode, the Boards tab): it never deletes (X moves to the Journal) and never writes an order except a deliberate reorder; the old list's hooks are kept; rows use no native drag [SectionsPopout §1]

const TEMPLATE_TERM = { blank: 'templateBlank', screenplay: 'templateScreenplay', outline: 'templateOutline', title: 'templateTitlePage', bibliography: 'templateBibliography' } as const;

function titleOf(entry: JournalEntry): string {
  const hasInk = (entry.strokes?.length ?? 0) > 0;
  if (!entry.text.trim()) return hasInk ? 'A sketch' : entry.pageType === 'board' ? 'Untitled board' : 'Untitled';
  return firstLine(entry.text).slice(0, 60);
}

/** The set a new page files into: the place's own set, else the Drawer's first (made lazily if the Drawer has none). Null in a Journal. */
function targetSetId(place: Place): string | null {
  if (place.kind === 'journal') return null;
  if (place.setId) return place.setId;
  const first = setsOfDrawer(place.id)[0];
  if (first) return first.id;
  return place.id === UNSORTED ? null : ensureSet(place.id)?.id ?? null;
}

export function SectionsPopout({ view, currentId, navigate, boardId, journalLabel, zone, inList }: {
  /** pages: the Pages tab. boards: the Boards tab. */
  view?: 'pages' | 'boards';
  currentId: string;
  navigate: NavigateFunction;
  /** On a board, a row's secondary act places the page on it (PW1 S3, kept from the list this replaces). */
  boardId?: string;
  journalLabel: string;
  /** Boards mode only, until step 3 gives it a home in Grafts: the boards this page is connected to (PW1), shown above the sections when there are any. */
  zone?: ReactNode;
  /** IN THE ONE LIST (FIX; piece E; reorg/panels/OneList.tsx): the list's head, + New and tabs stand above; New Board and the presets are + New's, Notes has its own door, and a row's pin and Take Out stand in its ⋯. */
  inList?: boolean;
}) {
  const { t } = useDeskLexicon();
  const kinds = useBoardKinds();
  const mode: 'pages' | 'boards' = view === 'boards' ? 'boards' : 'pages';
  const place = usePlace();
  const [, setTick] = useState(0);
  const force = () => setTick(n => n + 1);
  const [undo, setUndo] = useState<{ token: MoveToken; title: string } | null>(null);
  const [filing, setFiling] = useState<string | null>(null);
  const canExport = useReorgPiece('uplink');
  const undoTimer = useRef<number | null>(null);
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const [naming, setNaming] = useState(false);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; over: number } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const helpDoorRef = useRef<HTMLButtonElement>(null);
  const [presetDoor, setPresetDoor] = useState<BoardDoor | null>(null);

  useEffect(() => () => { if (undoTimer.current != null) window.clearTimeout(undoTimer.current); }, []);

  useEffect(() => {
    if (!menuFor) return;
    const onDown = (e: MouseEvent) => {
      const row = (e.target as Element | null)?.closest?.('.wz-section-row');
      if (!row || row.getAttribute('data-entry-id') !== menuFor) setMenuFor(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuFor(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [menuFor]);

  const isJournal = place.kind === 'journal';
  const drawer = place.kind === 'drawer' && place.id !== UNSORTED ? getDrawer(place.id) : null;
  // FLUX V2: Root while the top drawer is untouched (render-time), and in Flux the header reads RACK ▸ <name> for a real drawer. Arbor shows the name as before.
  const theme = useTheme();
  const newRail = useReorgPiece('rail');   // the pins are the new rail's; where a theme has none, this list is untouched
  const inkStudio = useReorgPiece('front');   // PRESETS-B: the Visual presets are offered where a Board's Ink Studio is
  const shownName = drawer ? (isDefaultRoot(drawer) ? t('placeRootName') : drawer.name) : '';
  const placeName = isJournal ? journalLabel : place.id === UNSORTED ? t('switcherUnsorted') : shownName;
  const placeHead = theme === 'flux' && drawer ? rackReadout(shownName, t('drawerPlaceDrawers')) : placeName;
  const groups: SectionGroup[] = sectionsOf(place, mode);
  const headings = showSetHeadings(place);
  const currentSet = place.setId ?? groups[0]?.set?.id ?? null;

  const open = (e: JournalEntry) => { flushNow(); navigate(routeForEntry(e)); };

  const newPage = () => {
    const setId = targetSetId(place);
    navigate(unbornHref(setId ? { binderId: setId } : { origin: isJournal ? 'journal' : 'loose' }));
  };
  const newBoard = () => {
    if (kinds) { askNewBoard({ where: () => { const setId = targetSetId(place); return setId ? { binderId: setId } : { origin: isJournal ? 'journal' : 'loose' }; } }); return; }
    const setId = targetSetId(place);
    navigate(unbornHref({ kind: 'board', ...(setId ? { binderId: setId } : { origin: isJournal ? 'journal' as const : 'loose' as const }) }));
  };
  // W4 - the librarian's pick, dealt in the writer's CURRENT place (the same unborn board a preset opens, with the deck's pre-answered questions on the address); browsing opens the full library
  const helpBegin = (choice: { deck: string; answers: Record<string, string> }, landing: HelpLanding) => {
    const setId = targetSetId(place);
    setHelpOpen(false);
    navigate(unbornHref({ kind: 'board', deck: choice.deck, deckAnswers: encodeDeckAnswers(choice.answers), landing, ...(setId ? { binderId: setId } : { origin: isJournal ? 'journal' as const : 'loose' as const }) }));
  };
  const helpBrowse = () => {
    const setId = targetSetId(place);
    setHelpOpen(false);
    navigate(unbornHref({ kind: 'board', deck: 'library', ...(setId ? { binderId: setId } : { origin: isJournal ? 'journal' as const : 'loose' as const }) }));
  };
  const deckPreset = (deckId: string) => {
    const setId = targetSetId(place);
    navigate(unbornHref({ kind: 'board', deck: deckId, ...(setId ? { binderId: setId } : { origin: isJournal ? 'journal' as const : 'loose' as const }) }));
  };
  const preset = (key: TemplateKey) => {
    const setId = targetSetId(place);
    const base = setId ? { binderId: setId } : { origin: isJournal ? 'journal' as const : 'loose' as const };
    if (key === 'screenplay') navigate(unbornHref({ ...base, structure: 'screenplay' }));
    else navigate(unbornHref({ ...base, template: key === 'blank' ? null : key }));
  };

  const takeOut = (e: JournalEntry) => {
    const token = moveToJournal(e.id);
    if (!token) return;
    setUndo({ token, title: titleOf(e) });
    if (undoTimer.current != null) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 12000);
    force();
  };
  const undoTake = () => {
    if (!undo) return;
    undoMoveToJournal(undo.token);
    setUndo(null);
    force();
  };

  const placeOnBoard = (id: string) => {
    if (!boardId) return;
    pinPageToBoard(id, boardId, { display: true });
    setMenuFor(null);
    force();
  };

  // ---- reorder: a pointer drag on a row's grip, or the arrow keys on it. Order is the only sort, so there is no mode to be in. ----
  const startDrag = (ev: ReactPointerEvent, group: SectionGroup, from: number) => {
    if (ev.button !== 0) return;
    ev.preventDefault();
    const list = (ev.currentTarget as HTMLElement).closest('.wz-sections-rows') as HTMLElement | null;
    if (!list) return;
    const ids = group.items.map(e => e.id);
    const id = ids[from];
    let over = from;
    setDrag({ id, over });
    const indexAt = (y: number): number => {
      const rows = Array.from(list.querySelectorAll<HTMLElement>('.wz-section-row'));
      for (let i = 0; i < rows.length; i += 1) { const r = rows[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return i; }
      return rows.length - 1;
    };
    const onMove = (e: PointerEvent) => { over = indexAt(e.clientY); setDrag({ id, over }); };
    const finish = (commit: boolean) => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onCancel, true);
      setDrag(null);
      if (commit && over !== from) {
        const next = ids.slice();
        next.splice(from, 1);
        next.splice(over, 0, id);
        reorderSections(next);
      }
      force();
    };
    function onUp() { finish(true); }
    function onCancel() { finish(false); }
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onCancel, true);
  };
  const nudge = (ev: ReactKeyboardEvent, group: SectionGroup, from: number) => {
    const to = ev.key === 'ArrowUp' ? from - 1 : ev.key === 'ArrowDown' ? from + 1 : from;
    if (to === from || to < 0 || to >= group.items.length) return;
    ev.preventDefault();
    const ids = group.items.map(e => e.id);
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    reorderSections(ids);
    force();
  };

  const addSet = (name: string) => {
    setNaming(false);
    if (!name.trim() || place.kind !== 'drawer' || place.id === UNSORTED) return;
    createSet(place.id, name.trim());
    force();
  };

  // W1 - a Deck's fact under its thumbnail: how many of its cards the writer has BEGUN (kindled: the writer's words, or a graft to a page), in words - "4 of 9 begun" / Flux "LOAD 4/9" - never a bare 4 / 9.
  const deckFactOf = (e: JournalEntry): string => {
    const live = liveBoxes(e.boxes);   // the live cards: a deleted card is a tombstone in storage and is not a step
    const cards = walkOrder(live).filter((b) => !b.parentId);   // a Deck's fact counts its MAIN steps (a sub-step under a step is not one more of the nine)
    const n = cards.filter(b => kindled(e.id, b, live)).length;
    const fact = t('deckFact').replace('{n}', String(n)).replace('{m}', String(cards.length));
    return t('deckFactKind') ? `${t('deckFactKind')} · ${fact}` : fact;   // Machina's row reads "Agenda · 2 of 5 filled" (m5); the other themes' fact stands alone
  };

  const named = useNamed();
  const renderRow = (group: SectionGroup, e: JournalEntry, i: number) => (
    <div key={e.id} data-row-host={inList ? '' : undefined} className={`wz-section-row wz-open-pages-row${drag?.id === e.id ? ' dragging' : ''}${drag && drag.id !== e.id && drag.over === i ? ' drop-here' : ''}`}
      role="listitem" data-entry-id={e.id} data-page-id={e.id} data-link-entry={e.id}>
      <button type="button" className="wz-section-grip" data-reorder-grip="true" aria-label={t('sectionsReorder')} title={t('sectionsReorder')}
        onPointerDown={(ev) => startDrag(ev, group, i)} onKeyDown={(ev) => nudge(ev, group, i)}>{'⠿'}</button>
      {named === e.id && inList ? (
        <div className="wz-section-open wz-place-page-row wz-open-pages-open is-naming">
          <span className="wz-thumb" data-thumb={thumbKind(e)} aria-hidden="true">{thumbKind(e) === 'board' && <KindMark kind={listMarkOf(liveBoxes(e.boxes))} size={20} />}</span>
          <span className="wz-thumb-text"><NameField row={e.id} name={planName(e, t('cascadePlanOwnSuffix')) ?? titleOf(e)} /></span>
        </div>
      ) : (
      <button type="button" className="wz-section-open wz-place-page-row wz-open-pages-open"
        aria-current={e.id === currentId ? 'page' : undefined} onClick={() => open(e)}>
        {mode === 'boards' ? (
          <>
            <span className="wz-thumb" data-thumb={thumbKind(e)} aria-hidden="true">{inList && thumbKind(e) === 'board' && <KindMark kind={listMarkOf(liveBoxes(e.boxes))} size={20} />}</span>
            <span className="wz-thumb-text">
              <span className="wz-place-page-title">{isPlanBoard(e) && <PlanFlag />}{planName(e, t('cascadePlanOwnSuffix')) ?? titleOf(e)}</span>
              {thumbKind(e) === 'deck' && <span className="wz-thumb-fact">{deckFactOf(e)}</span>}
            </span>
          </>
        ) : <span className="wz-place-page-title">{titleOf(e)}</span>}
      </button>)}
      {/* Boards are pinnable (Nick, Nov 30): their rows carry the rail's pin */}
      {mode === 'boards' && newRail && !inList && <RowPin id={e.id} kind="board" name={planName(e, t('cascadePlanOwnSuffix')) ?? titleOf(e)} />}
      {mode === 'boards' && inList && (
        <RowMenu row="[data-row-host]" entry={e} name={planName(e, t('cascadePlanOwnSuffix')) ?? titleOf(e)} open={() => open(e)} rename={() => nameRow(e.id)} file={() => setFiling(e.id)}
          extra={() => [
            ...(goesOut(e) && canExport ? [{ label: t('exportTitle'), onSelect: () => openExportWindow(e.id) }] : []),
            ...(!isJournal ? [{ label: t('sectionsTakeOut'), onSelect: () => takeOut(e) }] : []),
          ]} />
      )}
      {mode === 'pages' && boardId && (
        <button type="button" className="wz-open-pages-more" aria-label={t('openPagesMore')} aria-haspopup="menu" aria-expanded={menuFor === e.id}
          onClick={() => setMenuFor(menuFor === e.id ? null : e.id)}>{'⋯'}</button>
      )}
      {mode === 'pages' && boardId && menuFor === e.id && (
        <div className="wz-open-pages-menu" role="menu">
          <button type="button" role="menuitem" className="wz-open-pages-place" onClick={() => placeOnBoard(e.id)}>{t('openPagesPlace')}</button>
        </div>
      )}
      {!isJournal && !inList && (
        <button type="button" className="wz-section-x" aria-label={t('sectionsTakeOut')} title={t('sectionsTakeOut')} onClick={() => takeOut(e)}>{'×'}</button>
      )}
    </div>
  );

  return (
    <div className={`wz-cascade-panel-body wz-sections${mode === 'pages' ? ' wz-open-pages' : ''}`} data-kind={mode}>
      {!inList && <div className="wz-sections-place">{drawer ? <ThemeIcon id="rack" fallback={null} size={14} /> : isJournal ? <ThemeIcon id="log" fallback={null} size={14} /> : null}<span className="wz-sections-place-name">{placeHead}</span></div>}
      {!inList && <button type="button" className="wz-cascade-action wz-cascade-action-door" onClick={mode === 'boards' ? newBoard : newPage}>{mode === 'boards' ? t('sectionsNewBoard') : t('cascadePageNewPage')}</button>}
      {mode === 'boards' && zone}
      {!inList && <div className="wz-sections-bar">
        <span className="wz-sections-heading">{t('sectionsHeading')}</span>
        <span className="wz-sections-sort" aria-label={`${t('openPagesSort')}: ${t('sectionsOrder')}`}>{t('sectionsOrder')}</span>
      </div>}
      {undo && (
        <div className="wz-sections-undo" role="status">
          <span>{`“${undo.title}” — ${t('sectionsMoved')}`}</span>
          <button type="button" onClick={undoTake}>{t('sectionsUndo')}</button>
        </div>
      )}
      {!inList && groups.length === 0 && <p className="wz-page-setup-note">{mode === 'boards' ? t('sectionsEmptyBoards') : t('sectionsEmpty')}</p>}
      {groups.map((group, gi) => {
        const set = group.set;
        const isOpen = !headings || !set || (folded[set.id] === undefined ? (set.id === currentSet || (currentSet == null && gi === 0)) : !folded[set.id]);
        return (
          <div key={set ? set.id : 'journal'} className="wz-set" data-set-id={set ? set.id : ''}>
            {headings && set && (
              <button type="button" className="wz-set-head" aria-expanded={isOpen} onClick={() => setFolded(f => ({ ...f, [set.id]: isOpen }))}>
                <ThemeIcon id="cartridge" fallback={null} size={14} /><span className="wz-set-name">{set.title}</span>
                <span className="wz-set-count">{group.items.length}</span>
                {inList && <span className="wz-one-chev" aria-hidden="true">{isOpen ? '⌄' : '›'}</span>}
              </button>
            )}
            {isOpen && (
              <div className="wz-sections-rows wz-place-page-list" role="list">
                {group.items.map((e, i) => renderRow(group, e, i))}
              </div>
            )}
          </div>
        );
      })}
      {mode === 'boards' && !inList && (
        <div className="wz-set" data-set-id="journal-book">
          <div className="wz-sections-rows wz-place-page-list" role="list">
            <div className="wz-journal-row" role="listitem" data-journal-book="true">{/* NOT a .wz-section-row: that class is a BOARD's row (data-entry-id, the grip, the drag reorder, the X) and every reader of the list counts it - the Journal is no board in this list */}
              <button type="button" className="wz-section-open wz-place-page-row" onClick={() => { flushNow(); navigate('/journal'); }}>
                <span className="wz-thumb" data-thumb="book" aria-hidden="true" />
                <span className="wz-thumb-text"><span className="wz-place-page-title">{t('drawerPlaceNotes')}</span></span>
              </button>
            </div>
          </div>
        </div>
      )}
      {place.kind === 'drawer' && place.id !== UNSORTED && (
        naming ? (
          <input className="wz-sections-newset-input" autoFocus aria-label={t(inList ? 'olFolderName' : 'sectionsNewSetName')} placeholder={t(inList ? 'olFolderName' : 'sectionsNewSetName')}
            onKeyDown={(ev) => { if (ev.key === 'Enter') addSet((ev.target as HTMLInputElement).value); else if (ev.key === 'Escape') setNaming(false); }}
            onBlur={() => setNaming(false)} />
        ) : (
          <button type="button" className="wz-sections-newset wz-cascade-link" onClick={() => setNaming(true)}>{t(inList ? 'olNewFolder' : 'sectionsNewSet')}</button>
        )
      )}
      {!inList && <div className="wz-sections-presets">
        <div className="wz-sections-heading">{t('sectionsPresets')}</div>
        {mode === 'boards' ? (
          // the same doors and cards as a Board's own Presets (components/BoardPresets.tsx); a press makes a new Board in her place
          <BoardPresets embedded door={presetDoor} onDoor={setPresetDoor} decks={DECKS} visual={inkStudio ? VISUAL_PRESETS : undefined} onPick={(deck) => deckPreset(deck.id)}
            onGuide={() => setHelpOpen(true)} guideRef={helpDoorRef} onClose={() => {}} />
        ) : TEMPLATE_ORDER.filter(k => k !== 'blank').map(k => (
          <button key={k} type="button" className="wz-sections-preset" data-preset={k} onClick={() => preset(k)}>
            <TemplateSketch kind={k} />
            <span>{t(TEMPLATE_TERM[k])}</span>
          </button>
        ))}
      </div>}
      {filing && <AddToSheet sourceIds={[filing]} onClose={() => setFiling(null)} onDone={() => { setFiling(null); force(); }} />}
      {helpOpen && <HelpMeChoose onBegin={helpBegin} onBrowse={helpBrowse} onClose={() => setHelpOpen(false)} returnFocusTo={helpDoorRef.current} />}
    </div>
  );
}
