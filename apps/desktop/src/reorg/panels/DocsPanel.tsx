import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { CascadeContext } from '../../components/cascade/shared';
import type { JournalEntry } from '../../types';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { firstLine } from '../../store/entryText';
import { getJournalEntries, getJournalEntry, getSystemKind, isPairedPlanBoard } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { GuidePanel } from '../GuidePanel';
import { newGuideDoc } from '../presetGuideActs';
import type { GuidePick } from '../presetGuide';
import { openWalk } from '../walk/walkDoor';
import { playPresetArrival } from '../PresetArrival';
import { presetMark, structureMark } from '../doors/shapeMarks';
import { PRESETS, presetParts } from '../docKinds';
import { planOfPage, walksToContinue } from '../walk/walkData';
import { structureOfPlan } from '../walk/structureOfPlan';
import { liveBoxes } from '../../store/boxTombstones';
import { setDocSetting } from '../docSettings';
import { openExportWindow } from '../exportDoor';
import { holdsSheets } from '../../store/inkSheet';
import { unbornHref, type UnbornDescriptor } from '../../store/unbornPage';
import { wordCount } from '../../store/wordCount';
import { wordsInTotal } from '../../store/wordsInTotal';
import { openInText } from '../pageStage';
import { NewDoors } from '../doors/NewDoors';
import { rememberUsed } from '../doors/doorMemory';
import { plansOn } from '../../store/plansGate';
import { PresetPicker, type PickerDoor } from '../backMenu/PresetPicker';
import { makePageFromPreset } from '../backMenu/myPresetMake';
import { useMyPresets, type MyPreset } from '../backMenu/myPresets';
import { makeBoardFromPreset, useMyBoardPresets, type MyBoardPreset } from '../backMenu/myBoardPresets';
import type { SearchKind } from '../searchWords';
import { RowPin } from './RowPin';
import { RowMenu } from './RowMenu';
import { requestPageAct, sectionIds, trashAsk } from '../pageActs';
import { softDeleteEntry } from '../../store/persistence';
import { requestDelete } from '../../store/deleteGate';
import { allDocRows, newTargetOf, projectOfEntry, RECENT_DOCS } from '../railData';
import { useTheme } from '../../store/theme';
import { useReorgPiece } from '../themeGate';
import { useProjectName, useWhereSheIs } from '../ReorgRail';

// DOCS (step 5, frame R7). NEW DOC is the door cards (PRESETS-B item 8, Nov 28; reorg/doors/NewDoors.tsx): Blank, Story, Script, Paper, Work, Guide, then More, the ticks and New Board; it replaced the six rows of kinds. Each act goes through today's own route into the
// Project she is in (an unborn page or board in its set, made by the first keystroke, or the Guide's Start for a preset or a structure). THE GUIDE opens its own panel over the dimmed room (GuidePanel.tsx; never by itself, writing nothing).
// In Unfiled writing they land loose, as today. RECENT: her most recently changed Docs, anywhere, each with its Project and its words.
// LONG (Fable, Nov 20, 12:15 pm and 1:27 pm): up to 25 of them in a box five rows tall that scrolls past the fifth (a thin scrollbar), with a
// sort: Changed (newest first, the default), Name (A to Z, numbers as numbers), Words (most first); a tie keeps the newest first. The sort is
// the menu's own state while it is open: nothing is stored (a saved sort would be a new users.prefs key, which waits on Nick's word).
// PAGE DEFAULTS, EVERY DOC: Typewriter mode and Progress bars are today's two saved settings (the Tools strip's own switches), unchanged in
// meaning; this is one more door to them. Opening a Recent row is a departure with the return chip.
// THE SESSION (Fable, Nov 20, 12:15 pm; shared since Nov 22: reorg/session/SessionGroup.tsx): DOCS' last group, closed each time DOCS opens (in-session state; nothing stored), moved here from the
// Front menu's foot. Its rows follow the stage table (accepted as drawn, Nick's walk Nov 20): SPRINT the goal, what it counts, the timer,
// progress; BUILD the goal, the timer, progress; EDIT progress only. Each row writes today's own saved setting (store/writingGoal.ts, the
// timer and Progress tracking in store/writingSettings.ts): nothing new is stored. A Board has no session.
// MOVED (POLISH, Dec 2; Nick's yes, Nov 30): Page defaults and the Session are SETTINGS' now (reorg/panels/SettingsMore.tsx), and "+ New Board" is the Boards pop-out's own door (SectionsPopout); nothing here but the doors, the Guide's walks and Recent.

const RECENT = RECENT_DOCS;
/** the rows the box shows before it scrolls */
const RECENT_SHOWN = 5;
type RecentSort = 'changed' | 'name' | 'words';
const SORTS: { id: RecentSort; word: DeskTermId }[] = [
  { id: 'changed', word: 'reorgSortChanged' },
  { id: 'name', word: 'reorgSortName' },
  { id: 'words', word: 'reorgSortWords' },
];
const fill = (s: string, k: string, v: string | number): string => s.replace(`{${k}}`, String(v));
const actSvg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{children}</svg>
);
// the three acts' icons, each named on hover and focus (icons before words, Nick, Dec 4): Move (a page going out of its tray), Copy To (two pages), Trash
const MoveIcon = () => actSvg(<><path d="M4 7h9v10H4z" /><path d="M15 12h6M18 9l3 3-3 3" /></>);
const CopyIcon = () => actSvg(<><path d="M8 8h11v12H8z" /><path d="M5 16V4h11" /></>);
const TrashIcon = () => actSvg(<><path d="M4.5 7h15" /><path d="M10 7V4.5h4V7" /><path d="M6.5 7l1 14h9l1-14" /></>);
// Export (Nick, Dec 21: a way into the Export window from the Pages menu): an arrow down onto a line, as on the window's own cards
const ExportIcon = () => actSvg(<path d="M12 4v11M7 11l5 5 5-5M5 20h14" />);

function titleOf(e: JournalEntry, t: (k: DeskTermId) => string): string {
  // an empty Section keeps its name (the walk, Dec 24: a new World Bible's Sections all read "Untitled")
  if (!e.text.trim()) return e.pageSettings?.name?.trim() || (e.pageType !== 'board' && (e.strokes?.length ?? 0) > 0 ? t('reorgSketch') : t('reorgUntitled'));
  return firstLine(e.text).slice(0, 60);
}

function recentDocs(): JournalEntry[] {
  return getJournalEntries()
    .filter((e) => !e.deletedAt && !e.purgedAt && !getSystemKind(e) && !isPairedPlanBoard(e.id) && e.pageType !== 'board')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
    .slice(0, RECENT);
}

/** FLUX: Recent is one row a Doc (the Wrizors' rail pass 1, REAL 2: a set of Tracks is one Doc, as her Drive counts it): its name, its words, and the Track she changed last as the way in. */
function recentByDoc(t: (k: DeskTermId) => string) {
  return allDocRows().slice(0, RECENT).map((d) => ({ e: d.lead, title: d.set ? d.set.title : titleOf(d.lead, t), words: d.parts.reduce((n, p) => n + wordsInTotal(p), 0), ids: d.parts.map((p) => p.id) }));
}

/** Recent in the chosen order. `recentDocs` is newest first, so a stable sort leaves a tie newest first. */
function sortRecent<R extends { title: string; words: number }>(rows: R[], by: RecentSort): R[] {
  if (by === 'name') return [...rows].sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }));
  if (by === 'words') return [...rows].sort((a, b) => b.words - a.words);
  return rows;
}

export function DocsPanel({ subject, navigate, travelFromCascade, closeCascade }: CascadeContext) {
  const { t } = useDeskLexicon();
  const nameOf = useProjectName();
  const here = useWhereSheIs(subject.entry);
  const [sort, setSort] = useState<RecentSort>('changed');
  const thisSaved = getJournalEntry(subject.entry.id);
  const thisPage = thisSaved && !thisSaved.deletedAt && !getSystemKind(thisSaved) && thisSaved.pageType !== 'board' && thisSaved.text.trim() ? { id: thisSaved.id, title: titleOf(thisSaved, t) } : null;
  const theme = useTheme();
  const reorgUplink = useReorgPiece('uplink');   // the theme has the reorg's Publish, so it has the Export window
  // a Board that holds Sheets goes out as This Board (reorg/ExportBoard.tsx); it has no other acts here
  const thisBoard = reorgUplink && thisSaved && !thisSaved.deletedAt && !getSystemKind(thisSaved) && thisSaved.pageType === 'board' && holdsSheets(thisSaved) ? { id: thisSaved.id, title: titleOf(thisSaved, t) } : null;
  const flux = theme === 'flux';
  // MY PRESETS (step 2 P2): under ?plans=1 in Machina only
  const minePossible = plansOn(theme);
  const mineList = useMyPresets();
  const myBoards = useMyBoardPresets();
  const [mineOpen, setMineOpen] = useState(false);
  const [doorAsk, setDoorAsk] = useState<PickerDoor | null>(null);
  useEffect(() => { if (doorAsk) setDoorAsk(null); }, [doorAsk]);   // NewDoors' own effect has taken it by now
  const recent = sortRecent<{ e: JournalEntry; title: string; words: number; ids?: string[] }>(flux ? recentByDoc(t) : recentDocs().map((e) => ({ e, title: titleOf(e, t), words: wordCount(e.text) })), sort);
  // the box is five rows tall: measured from the rows themselves (a row is two lines, set by the theme's type), again whenever the box
  // changes size (the pop-out opens from no width at all) and when a sort brings other rows to the top; a short list is never held to it
  const rowsRef = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const ul = rowsRef.current;
    if (!ul) return undefined;
    const fit = () => {
      const rows = ul.children;
      const h = rows.length > RECENT_SHOWN ? rows[RECENT_SHOWN].getBoundingClientRect().top - rows[0].getBoundingClientRect().top : 0;
      const want = h > 0 ? `${h}px` : '';
      if (ul.style.maxHeight !== want) ul.style.maxHeight = want;
    };
    fit();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(ul);
    return () => ro?.disconnect();
  }, [recent.length, sort]);
  const base = () => (here == null ? { origin: 'loose' as const } : newTargetOf(here, t('reorgUntitled')));
  const go = (extra: Partial<UnbornDescriptor>) => {
    const b = base();
    if (!b) return;
    navigate(unbornHref({ ...b, ...extra }));
  };
  const [guideOpen, setGuideOpen] = useState(false);
  const startFromGuide = (pick: GuidePick, guided = false, inText = false) => {
    setGuideOpen(false);
    if (!pick.preset && !pick.structure) { go({}); return; }
    const b = base();
    if (!b) return;
    const made = getJournalEntry(newGuideDoc(pick, b, t));
    if (!made) return;
    // a Doc picked from a door opens its first Part in Draft (Flux's Text), as the Guide's "Write this" does since #146: never in Free Write (Wire In)
    if (inText && made.pageType !== 'script') openInText(made.id);
    // a departure she can walk back from in one tap, when what she left is a page that exists
    const from = getJournalEntry(subject.entry.id);
    navigate(routeForEntry(made), from?.text.trim() ? { state: { fromBoardId: from.id, fromBoardTitle: firstLine(from.text).slice(0, 60) } } : undefined);
    // the second after she presses (part 2, B4): the mark and its Parts, once, over the page that is already there; not under the walk, which has its own screen
    const mark = structureMark(pick.structure) ?? presetMark(pick.preset);
    const preset = PRESETS.find((x) => x.id === pick.preset);
    if (!guided && mark) playPresetArrival({ pageId: made.id, mark, parts: preset ? presetParts(preset, pick.style ?? 'none') : [] });
    if (guided) openWalk(made.id);
  };
  // CONTINUE YOUR GUIDE (the walk's frames, state K): every Doc with a saved place; its x takes the place off (the Plan and every word stay)
  const [, setForgot] = useState(0);
  const toContinue = walksToContinue();
  // the row's second line: the count; in Flux the structure's name before it, and two figures ("Three-Act · step 05/09")
  const continueLine = (w: (typeof toContinue)[number]): string => {
    const num = (n: number) => (flux ? String(n).padStart(2, '0') : String(n));
    const line = fill(fill(t('guideWalkContinueLine'), 'n', num(w.step.number)), 'total', num(w.total));
    const structure = flux ? structureOfPlan(liveBoxes(planOfPage(w.pageId).board?.boxes), t) : null;
    return structure ? `${t(structure.name)} · ${line}` : line;
  };
  // THE DOOR CARDS (PRESETS-B, item 8; reorg/doors/NewDoors.tsx) are NEW DOC now. Every act is one that was already here: Blank and New Board are today's unborn page and board, a preset or a structure is the Guide's own Start with that one pick, a deck is today's deck board.
  const makeFromDoor = (kind: SearchKind, id: string) => {
    if (kind === 'deck') { go({ kind: 'board', deck: id }); return; }
    startFromGuide({ preset: kind === 'preset' ? id : null, structure: kind === 'structure' ? id : null, style: null }, false, true);
  };
  // her own preset makes a Page where any new Page would be born, and she lands on its first Section; leaving a page that exists, one tap returns her
  const makeFromMine = (preset: MyPreset) => {
    setMineOpen(false);
    const b = base();
    if (!b) return;
    const id = makePageFromPreset(preset, b);
    const made = id ? getJournalEntry(id) : undefined;
    if (!made) return;
    if (made.pageType !== 'script') openInText(made.id);
    const from = getJournalEntry(subject.entry.id);
    navigate(routeForEntry(made), from?.text.trim() ? { state: { fromBoardId: from.id, fromBoardTitle: firstLine(from.text).slice(0, 60) } } : undefined);
  };
  // her Board preset makes a new Board where any new Board would be born, and opens it
  const makeBoardFromMine = (preset: MyBoardPreset) => {
    setMineOpen(false);
    const b = base();
    if (!b) return;
    const made = makeBoardFromPreset(preset, b);
    const from = getJournalEntry(subject.entry.id);
    navigate(routeForEntry(made), from?.text.trim() ? { state: { fromBoardId: from.id, fromBoardTitle: firstLine(from.text).slice(0, 60), backHere: true } } : undefined);
  };
  const mineDoor = (door: PickerDoor) => {
    setMineOpen(false);
    setDoorAsk(door);
  };
  // a built-in preset made from the box is that preset's row pressed in its door
  const makeBuiltInFromMine = (id: string) => {
    setMineOpen(false);
    rememberUsed({ kind: 'preset', id });
    makeFromDoor('preset', id);
  };
  return (
    <div className="wz-cascade-panel-body wz-reorg-docs">
      {toContinue.length > 0 && (
        <section className="wz-reorg-group" data-reorg-group="guide" aria-label={t('guideWalkContinue')}>
          <div className="wz-reorg-group-head">{t('guideWalkContinue')}</div>
          <ul className="wz-reorg-rows">
            {toContinue.map((w) => (
              <li key={w.pageId} className="wz-reorg-list-row wz-reorg-continue" data-continue={w.pageId}>
                <button type="button" className="wz-reorg-list-open wz-reorg-two-line" onClick={() => { closeCascade?.(); openWalk(w.pageId); }}>
                  <span className="wz-reorg-list-title">{[w.doc, w.step.title].filter(Boolean).join(' · ')}</span>
                  <span className="wz-reorg-row-meta">{continueLine(w)} ›</span>
                </button>
                <button type="button" className="wz-reorg-continue-x" data-continue-forget="" aria-label={t('guideWalkForget')} title={t('guideWalkForget')}
                  onClick={() => { setDocSetting(w.pageId, { walk: null }); setForgot((n) => n + 1); }}>×</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <NewDoors onBlank={() => go({ openText: true })}onGuide={() => setGuideOpen(true)} onMake={makeFromDoor} ask={doorAsk} mine={minePossible ? { count: mineList.length + myBoards.length, open: () => setMineOpen(true) } : undefined} />
      {minePossible && mineOpen && <PresetPicker title="myPresetNewPage" action="myPresetMakePage" boards="beside" onMakeBoard={makeBoardFromMine} onClose={() => setMineOpen(false)} onUse={makeFromMine} onDoor={mineDoor} onMakeBuiltIn={makeBuiltInFromMine} />}
      {guideOpen && <GuidePanel onStart={(p) => startFromGuide(p)} onStartGuided={(p) => startFromGuide(p, true)} onClose={() => setGuideOpen(false)} />}
      {thisPage && (
        <section className="wz-reorg-group wz-reorg-pageacts" data-page-acts="" aria-label={t('pageActsHere')}>
          <div className="wz-reorg-group-head"><span>{t('pageActsHere')}</span></div>
          <div className="wz-pageacts-row">
            <span className="wz-pageacts-name">{thisPage.title}</span>
            <button type="button" className="wz-reorg-icon-btn" data-page-act="move" aria-label={t('pageActMoveWord')} title={t('pageActMoveWord')} onClick={() => requestPageAct({ verb: 'move', entryId: thisPage.id, name: thisPage.title })}><MoveIcon /></button>
            <button type="button" className="wz-reorg-icon-btn" data-page-act="copy" aria-label={t('pageActCopyWord')} title={t('pageActCopyWord')} onClick={() => requestPageAct({ verb: 'copy', entryId: thisPage.id, name: thisPage.title })}><CopyIcon /></button>
            {reorgUplink && <button type="button" className="wz-reorg-icon-btn" data-page-act="export" aria-label={t('exportTitle')} title={t('exportTitle')} onClick={() => openExportWindow(thisPage.id)}><ExportIcon /></button>}
            <button type="button" className="wz-reorg-icon-btn" data-page-act="trash" aria-label={t('reorgTrash')} title={t('reorgTrash')} onClick={() => requestDelete(() => { const at = new Date().toISOString(); sectionIds(thisPage.id).forEach((pid) => softDeleteEntry(pid, at)); }, { title: trashAsk(thisPage.id, thisPage.title, t('pageActTrashAsk'), t('pageActTrashAskParts')) })}><TrashIcon /></button>
          </div>
        </section>
      )}
      {thisBoard && (
        <section className="wz-reorg-group wz-reorg-pageacts" data-board-acts="" aria-label={t('exportScopeBoard')}>
          <div className="wz-reorg-group-head"><span>{t('exportScopeBoard')}</span></div>
          <div className="wz-pageacts-row">
            <span className="wz-pageacts-name">{thisBoard.title}</span>
            <button type="button" className="wz-reorg-icon-btn" data-page-act="export" aria-label={t('exportTitle')} title={t('exportTitle')} onClick={() => openExportWindow(thisBoard.id)}><ExportIcon /></button>
          </div>
        </section>
      )}
      <section className="wz-reorg-group" data-reorg-group="recent" aria-label={t('reorgRecent')}>
        <div className="wz-reorg-group-head wz-reorg-recent-head">
          <span>{t('reorgRecent')}</span>
          <span className="wz-reorg-recent-sort" role="group" aria-label={t('reorgRecentSort')} data-recent-sort>
            {SORTS.map((o) => (
              <button key={o.id} type="button" data-sort={o.id} aria-pressed={sort === o.id} onClick={() => setSort(o.id)}>{t(o.word)}</button>
            ))}
          </span>
        </div>
        <ul className="wz-reorg-rows wz-reorg-recent-rows" ref={rowsRef}>
          {recent.map(({ e, title, words, ids }) => {
            return (
              <li key={e.id} className="wz-reorg-list-row" data-entry-id={e.id} aria-current={(ids ?? [e.id]).includes(subject.entry.id) ? 'page' : undefined}>
                <button type="button" className="wz-reorg-list-open wz-reorg-two-line" onClick={() => travelFromCascade(e)}>
                  <span className="wz-reorg-list-title">{title}</span>
                  <span className="wz-reorg-row-meta">{nameOf(projectOfEntry(e))} · {fill(t(words === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), 'n', words.toLocaleString('en-US'))}</span>
                </button>
                <RowPin id={e.id} kind="page" name={title} />
                <RowMenu entry={e} name={title} open={() => travelFromCascade(e)} acts={{ here }} />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
