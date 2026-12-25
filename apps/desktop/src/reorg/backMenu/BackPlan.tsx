import { memo, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { MoreMenu } from '../panels/MoreMenu';
import type { ContextMenuItem } from '../../store/contextMenu';
import { useNavigate } from 'react-router-dom';
import type { Box, JournalEntry } from '../../types';
import { useScriptT } from './scriptPlanWords';
import { actCounts, actSections } from './scriptActs';
import { flushNow, generateId, getJournalEntry, isUnborn, saveBoardBoxes } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { liveBoxes } from '../../store/boxTombstones';
import { cache } from '../../store/persistence/core';
import { hidePlanCard, unhidePlanCard } from '../../store/grafts';
import { REORG } from '../flag';
import { ensureDoc } from '../parts';
import { docOfPage, partOfRow, toPartHref } from './planPart';
import { openInText } from '../pageStage';
import { GENRE_SETS, STAGE_PLANS, type PlanPreset } from './planPresets';
import { scriptFormOf } from '../../store/scriptMetrics';
import { PlanSetTag } from './PlanSetTag';
import { planSetOf } from '../../store/planSet';
import { PresetsMenu } from './PresetsMenu';
import { PlanIcon } from './sourceIcons';
import { openSplit, splitBlocked } from '../split/splitStore';
import { loadPlanPreset } from './planPresetLoad';
import { meetPreset, type Meeting } from './planPresetMeet';
import { PresetMeets } from './PresetMeets';
import { addPlanRow, indentPlanRow, movePlanRow, outdentPlanRow, placePlanRow, planRows, planShape, renamePlanRow, titleOfText, withPlanShape } from './planOps';
import { useRowDrag } from '../useRowDrag';
import { usePublishing, useIncludePlan, setIncludePlan } from '../publishPick';
import { HeadTool } from '../edge/PageEdge';
import { menuTypeOf, setDocSetting } from '../docSettings';
import { openWalk } from '../walk/walkDoor';
import { walkSteps } from '../walk/stepModel';
import { splitOutlineText } from '../../store/outlineRow';
import { plansOn } from '../../store/plansGate';
import { useTheme } from '../../store/theme';
import { PlanFromSections } from './PlanFromSections';
import { SaveAsPreset } from './SaveAsPreset';
import { PresetPicker } from './PresetPicker';
import { planDoors } from './builtInDoors';
import { fillPlanFromPreset } from './myPresetMake';
import { removePreset } from './myPresets';
import { StoryPlanHead } from '../story/StoryPlanHead';
import { storySourceOf } from '../story/sessionStory';
import { makePlanFromSections, sectionsForPlan, undoPlanFromSections } from './planSections';
import { firstPlanOf, newPlanFor, pagePlanIds, pageSections, planSection, planToFill, severalPlansOn, showPlan, shownPlanId, subscribePlans } from '../../store/planShowing';
import { partById } from '../parts';
import { PlanSwitcher } from './PlanSwitcher';
import { BOOK_NOT_MADE, booksOfProject, projectOf, rowBooks, seriesPlanIds, withRowBook } from '../../store/seriesPlan';

// THE BACK MENU'S PLAN TAB (the reorg, phase 4.3, behind ?reorg=1 in Machina). An ordered outline of this Page's own board: numbered rows, indented
// as the board's Plan view indents them, each with one grip at its left edge and "Remove from the plan", a name that renames on Enter or blur, and one field at the foot to add a row.
// #150 (Nick, Nov 28: no move arrows): a row is dragged by its grip or its number (a drag sideways nests or unnests), or moved from the keyboard with Alt+Up, Down, Right (nest) and Left (unnest).
// An empty Plan says one quiet line and prompts nothing (R10, the laws table: "an empty Plan is silent").
// THE PLAN'S BASICS (?plans=1, store/plansGate.ts; Fable, Dec 7: mockups B4 foot, B5, B9; spec: plan-presets-build-brief-dec6.md step 1), the switch alone: an empty Plan on a born Page says what the Plan is and offers three ways
// in (S1); the add field wears a "+" and its hint (S2); "From My Sections" makes a row for each Section, linked to it (S3: planSections.ts, PlanFromSections.tsx); a row with no Section says so quietly and the foot counts the
// rows that have one (S4, counted at draw, never stored). Off, none of it is drawn and the Plan is as it was.
//
// MORE THAN ONE PLAN (step 4 S2; mockup B4; store/planShowing.ts): this tab draws the Plan SHOWING. "New Plan" makes another; with more than one, a switcher stands where the Plan Board's name did and the foot says what reads it.
// The Walk and the export's line stay with the first Plan.
//
// THE PROJECT'S SERIES PLAN (step 4 S5; mockup B8; store/seriesPlan.ts): offered under "From the Project". Showing, the other books' rows are dimmed (their heading says "Other Book") and take no Section from here;
// a row's menu says which book it is for; the foot says whose Plan it is. Presets and From My Sections are not offered on it.
//
// IT NEVER RE-RENDERS ON A KEYSTROKE (law L): the snapshot is the board's own `boxes` array plus the hidden cards' ids as a string, so a keystroke
// in the page (which saves the PAGE, never this board) changes neither. It is mounted only while the Plan tab is the one showing.

interface PlanSnap { key: string; board: unknown; boardId: string | null; cards: Box[]; hiddenKey: string; plansKey: string }
let planMemo: (PlanSnap & { pageId: string }) | null = null;
// read from the store's own cache, never through getJournalEntry (which CLONES the whole entry, text and all, on every call): this runs on every store
// notification, including each keystroke's save, and must cost nothing and return the SAME object until the board or the hidden list has changed
function planSnapshot(pageId: string): PlanSnap {
  const page = cache.journalEntries.find((e) => e.id === pageId && !e.deletedAt);
  const boardId = shownPlanId(pageId);
  const board = boardId ? cache.journalEntries.find((e) => e.id === boardId && !e.deletedAt) : undefined;
  // the Plan is the Page's: a row she took out of it in one Section is out in all of them
  const hiddenKey = [...new Set([page, ...pageSections(pageId)].flatMap((s) => s?.pageSettings?.hiddenPlanCards ?? []))].join(',');
  // the board is compared by IDENTITY: every save replaces the cache's row, so two saves inside one millisecond (a board born and a row added in one act) still read as two
  // the Page's Plans as one string (each id and its name's first line), so the switcher follows a new or renamed Plan; empty off the switch
  const named = (id: string): [string, string] => [id, titleOfText(cache.journalEntries.find((e) => e.id === id)?.text)];
  const ofProject = severalPlansOn() ? seriesPlanIds(pageId) : [];   // one of them may be this Page's own first Plan: it is listed once, as the Project's
  // a Plan hanging from another Section than the first Plan's is listed under that Section's name (Fable, Dec 25)
  const own = severalPlansOn() ? pagePlanIds(pageId).filter((id) => !ofProject.includes(id)) : [];
  const home = own.length > 1 ? planSection(pageId, own[0])?.id : undefined;
  const listed = (id: string): [string, string] => { const at = own.length > 1 && id !== own[0] ? planSection(pageId, id)?.id : undefined; return at && at !== home ? [id, partById(at)?.name ?? named(id)[1]] : named(id); };
  const plansKey = severalPlansOn() ? JSON.stringify([...own.map(listed), ...ofProject.map((id) => [...named(id), 1])]) : '';
  const key = `${board ? boardId : ''}|${hiddenKey}|${plansKey}`;
  if (planMemo && planMemo.pageId === pageId && planMemo.key === key && planMemo.board === board) return planMemo;
  planMemo = { pageId, key, board, boardId: board ? boardId : null, cards: liveBoxes(board?.boxes), hiddenKey, plansKey };
  return planMemo;
}


// THE SPEED CHECK'S COUNTER (the rail's wrizoRailRenders pattern): how many times the Plan has rendered, read through a window seam that exists only under the switch.
let planRenders = 0;
if (REORG && typeof window !== 'undefined') (window as unknown as { wrizoPlanRenders?: () => number }).wrizoPlanRenders = () => planRenders;

// the parent re-renders with every page save (App's persistence subscription), and the entry it hands down is a new object each time: only the page's id matters here
export const BackPlan = memo(BackPlanImpl, (a, b) => a.entry.id === b.entry.id && a.mode === b.mode);

/** A row that has its Section wears a small link (Fable, Dec 23: in place of "no Section" on every row that has none). */
const LinkMark = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M6.3 9.7l3.4-3.4M7.3 4.7l1-1a2.7 2.7 0 0 1 3.9 3.9l-1 1M8.7 11.3l-1 1a2.7 2.7 0 0 1-3.9-3.9l1-1" /></svg>
);

function BackPlanImpl({ entry, mode }: { entry: JournalEntry; mode?: string }) {
  planRenders += 1;
  // A SCREENPLAY'S TAB IS ITS STRUCTURE (Fable, Dec 23; the Wrizors' menus-r2 02): its own words, acts that say their scenes, numbered beats with her words under them
  const script = menuTypeOf(entry.id) === 'script';
  const plays = script && scriptFormOf(getJournalEntry(entry.id)) === 'stage' ? STAGE_PLANS : undefined;   // a stage play's own structures
  const t = useScriptT(script);
  // THE PLAN'S BASICS are Machina's alone (Fable, Dec 7: "Arbor and Flux draw this tab too"): the switch and the theme, so Arbor and Flux read the Plan as it was
  const theme = useTheme();
  const plans = plansOn(theme);
  const drawn = script || plans;   // the drawn head (its name with Presets at the right, no box) and folds: a script's always, a Page's with Plans on
  const navigate = useNavigate();
  const pageId = entry.id;
  // a chapter made from a session (Session to Story): its rows are whole questions, so each name wraps. A screenplay's Structure wraps its names too (a narrow tab cut them). Everywhere else a name is one line.
  const asks = plans && (script || !!storySourceOf(pageId));
  const snap = useSyncExternalStore(subscribePlans, () => planSnapshot(pageId), () => planSnapshot(pageId));
  const sectionsSig = useSyncExternalStore(subscribePlans, () => (script ? JSON.stringify(actSections(pageId)) : ''), () => '');
  const [adding, setAdding] = useState('');
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set());
  const [undo, setUndo] = useState<{ line: string; run: () => void } | null>(null);
  const addRef = useRef<HTMLInputElement | null>(null);
  const [mineOpen, setMineOpen] = useState(false);   // My Presets (step 2 P2), the box open
  const [saveOpen, setSaveOpen] = useState(false);   // Save as Preset (My Presets, step 2), the box open
  const [sectionsOpen, setSectionsOpen] = useState(false);   // A Plan From My Sections (S3), the dialog open
  const [presetsAsk, setPresetsAsk] = useState(0);   // the empty Plan's "From a Preset" opens the Presets list (S1)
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
    setUndo({ line: t('graftHiddenLine').replace('{title}', title || t('reorgUntitled')), run: () => pageSections(pageId).forEach((s) => unhidePlanCard(s.id, boxId)) });
  };
  const add = (): void => {
    const text = adding.trim();
    if (!text) return;
    // the Page's board is born the first time something is put on it (never before: empty boards do not pile up), and never from an unborn page
    const board = snap.boardId ? getJournalEntry(snap.boardId) : planToFill(pageId);
    if (!board) return;
    const next = addPlanRow(liveBoxes(board.boxes), text, generateId);
    saveBoardBoxes(board.id, next);
    setAdding('');
    addRef.current?.focus();
  };
  const canAdd = !isUnborn(pageId);
  // MORE THAN ONE PLAN: the choices, the first Plan's id and rows (the export carries that one), and the new-Plan act
  const choices = useMemo(() => (snap.plansKey ? (JSON.parse(snap.plansKey) as [string, string, number?][]).map(([id, name, project]) => ({ id, name: name || t('graftPlanBoard'), project: !!project })) : []), [snap.plansKey, t]);
  // the series Plan showing; the switcher stands whenever it is, so she can see it is the Project's
  const series = plans && choices.some((c) => c.project && c.id === snap.boardId);
  const several = plans && (choices.length > 1 || series);
  const firstId = firstPlanOf(pageId);
  const onFirst = !several || snap.boardId === firstId;
  const newPlan = (): void => { if (newPlanFor(pageId, (n) => t('planNewName').replace('{n}', String(n)))) { setUndo(null); setSaid(null); } };
  const choosePlan = (id: string): void => { setUndo(null); setSaid(null); showPlan(pageId, id); };
  // S3: "Make the Plan" makes the rows, closes the dialog and leaves ONE Undo line that takes back exactly those rows and records
  const hasSections = plans && sectionsForPlan(pageId).length > 0;
  const makeFromSections = (): void => {
    setSectionsOpen(false);
    const made = makePlanFromSections(pageId);
    if (!made) return;
    setUndo({ line: (made.cardIds.length === 1 ? t('planSecMadeOne') : t('planSecMade')).replace('{n}', String(made.cardIds.length)), run: () => undoPlanFromSections(made) });
  };
  // INCLUDE THE PLAN IN WHAT GOES OUT (item 5a, stage menus L4): only while the publishing sheet is open; the tick is the sheet's own state (publishPick.ts), never stored
  const publishing = usePublishing(pageId);
  const includePlan = useIncludePlan(pageId);

  // PRESETS (planPresets.ts): a starting shape appended to the Plan as ordinary rows. The page's board is born the first time something is put on it, as the add field does. The Acts of a grouped preset start folded
  // closed (the Hero's Journey's twelve steps stay under three Acts, so the Plan stays short); a fold is a look, never stored.
  // A PRESET MEETS A PLAN (step 4 S3; mockup B6; ?plans=1): a Plan with rows asks first (PresetMeets.tsx) and the answer leaves one Undo; an empty Plan takes the preset at once, as does every Plan with the switch off
  const [meeting, setMeeting] = useState<PlanPreset | null>(null);
  const fold = (leaders: string[]): void => { if (leaders.length) setFolded((was) => new Set([...was, ...leaders])); };
  const fill = (preset: PlanPreset): void => {
    if (plans && !series && rows.length > 0) { setUndo(null); setSaid(null); setMeeting(preset); return; }
    const made = loadPlanPreset(pageId, preset, (k) => t(k));   // the one loader (planPresetLoad.ts): the Guide's Start uses it too
    if (made && !script) fold(made.leaders);   // a script's acts stand open, their beats under them (the drawing)
  };
  const meet = (choice: Meeting): void => {
    const preset = meeting;
    setMeeting(null);
    if (!preset) return;
    const done = meetPreset(pageId, choice, preset, (k) => t(k), rows.map((r) => r.boxId));
    if (!done) return;
    if (!script) fold(done.leaders);
    const line = t(choice === 'add' ? 'planMeetAdded' : choice === 'new' ? 'planMeetMade' : 'planMeetReplaced');
    setUndo({ line: line.replace('{n}', String(preset.rows.length)).replace('{preset}', () => t(preset.name)), run: done.undo });
  };
  const toggleFold = (id: string): void => setFolded((was) => { const n = new Set(was); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // THE GENRE SET (step 4 S4; store/planSet.ts): the tag stands while any of the set's rows is on the Plan. The eye is a look, as folds are (the Plan Board whose set is off the screen), never stored.
  // Its cross takes each of those rows off as "Remove from Plan" does: no Card is deleted and the settings are not rewritten, so one Undo puts back rows and tag alike.
  const kept = plans ? planSetOf(snap.cards) : null;
  const setInfo = kept ? GENRE_SETS.find((s) => s.id === kept.id) : undefined;
  const setIds = rows.filter((r) => setInfo && kept?.rows.includes(r.boxId)).map((r) => r.boxId);
  const [awayOn, setAwayOn] = useState<string | null>(null);
  const away = setIds.length > 0 && awayOn === snap.boardId;
  const removeSet = (): void => {
    if (!setInfo) return;
    const ids = setIds;
    ids.forEach((id) => hidePlanCard(pageId, id));
    setAwayOn(null);
    setSaid(null);
    setUndo({ line: t('planSetRemoved').replace('{name}', () => t(setInfo.name)), run: () => ids.forEach((id) => unhidePlanCard(pageId, id)) });
  };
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
  // the series Plan's rows by book: another book's row is dimmed here, and this book's rows (not its heading) are the ones that can want a Section
  const books = series ? rowBooks(snap.cards, rows) : null;
  const project = series ? projectOf(snap.boardId ?? '') : null;
  const marked = (id: string): boolean => !!snap.cards.find((c) => c.id === id)?.planBook;
  const isAct = (r: { depth: number; underIds: string[] }): boolean => drawn && r.depth === 0 && r.underIds.length > 1;
  const counts = script ? actCounts(rows.filter(isAct).map((r) => ({ id: r.boxId, title: r.title, linked: partOfRow(snap.boardId, r.boxId, docNow)?.id ?? null })), JSON.parse(sectionsSig || '[]')) : null;
  const grouped = rows.some(isAct);
  const beats = new Map(script || grouped ? rows.filter((r) => !isAct(r)).map((r, i) => [r.boxId, i + 1]) : []);   // the rows under the folds are numbered on through them
  const scenesWords = (n: number): string => (n ? t(n === 1 ? 'storyBibleScene' : 'storyBibleScenes').replace('{n}', String(n)) : t('scriptNoScenesYet'));
  const otherBook = (id: string): boolean => !!books && !!docNow && !!books.get(id) && books.get(id) !== docNow;
  const bookItems = (boxId: string): ContextMenuItem[] => (project ? [
    null,
    ...booksOfProject(project.id).map((b) => ({ label: t('planRowForBook').replace('{book}', b.title), onSelect: () => writeBoxes(withRowBook(boxesNow(), boxId, b.id)) })),
    { label: t('planRowForUnmade'), onSelect: () => writeBoxes(withRowBook(boxesNow(), boxId, BOOK_NOT_MADE)) },
    { label: t('planRowForEvery'), onSelect: () => writeBoxes(withRowBook(boxesNow(), boxId, null)) },
  ] : []);
  // THE PLAN BOARD'S HEAD AND THE TWO DOORS (Nick's Nov 30 review, section 10: "At the top of The Plan: two icons only, full screen and split screen"; "It is clear which Board is the Plan Board"). The Plan lists the Plan
  // Board's rows alone; every other board connected to the Page is listed in Sources (sourceKinds.ts). Both doors wait for a board: it is born with the Plan's first card, as before, and a press here saves nothing.
  const planBoard = snap.boardId ? cache.journalEntries.find((e) => e.id === snap.boardId && !e.deletedAt) : undefined;
  const planName = titleOfText(planBoard?.text);
  // the Walk reads the first Plan. With the switch on it stands beside Presets (Fable, Dec 9: the name keeps the row); off it, on the Plan Board's card as before
  const walk = canWalk && (!plans || snap.boardId === firstId)
    ? <button type="button" className="wz-plan-icon" data-plan-walk="" aria-label={t('guideWalkOpenPlan')} title={t('guideWalkOpenPlan')} onClick={() => { flushNow(); openWalk(pageId); }}><PlanIcon name="walk" /></button>
    : null;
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

  const emptyBasics = rows.length === 0 && plans && canAdd && !series;
  const addRow = (
    <div className="wz-back-plan-add" data-plan-add-wrap={plans ? 'basics' : undefined}>
      {plans && <span className="wz-back-plan-plus" aria-hidden="true">+</span>}
      <input ref={addRef} type="text" className="wz-back-plan-input" data-plan-add="" value={adding} disabled={!canAdd}
        placeholder={series ? t('planSeriesAdd') : plans ? t('planAddHint') : t('reorgPlanAdd')} aria-label={t('reorgPlanAdd')}
        onChange={(e) => setAdding(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
    </div>
  );

  const planTools = (
      <div className="wz-plan-top" data-plan-top="">
        <button type="button" className="wz-plan-icon" data-plan-full="" disabled={!planBoard} aria-label={t('reorgSplitFull')} title={t('reorgSplitFull')} onClick={openFull}><PlanIcon name="full" /></button>
        <button type="button" className="wz-plan-icon" data-plan-split="" disabled={!planBoard || !!splitNote} aria-label={t('reorgPlanSplit')} title={splitNote ?? t('reorgPlanSplit')} onClick={openBeside}><PlanIcon name="split" /></button>
        {drawn && walk}
      </div>
  );

  return (
    <div className="wz-back-plan" data-back-plan="" data-plan-basics={plans ? '' : undefined} data-script={script ? '' : undefined} data-plan-drawn={drawn ? '' : undefined}>
      {!drawn && planTools}
      {drawn && (
        <div className="wz-plan-head" data-plan-head="" data-plan-board={planBoard?.id}>
          {several ? <PlanSwitcher t={t} plans={choices} showing={snap.boardId} onChoose={choosePlan} onNew={newPlan} /> : <span className="wz-plan-head-name" data-plan-board-name="" data-fallback={!planName || planName === t(script ? 'scriptStructure' : 'reorgBackPlan') ? '' : undefined}>{planName || t(script ? 'scriptStructure' : 'reorgBackPlan')}</span>}
          {/* the window mark, the split mark and the presets stand in the menu's head beside the ×, and the word under it that said the head again goes (Fable, Dec 25, 4:19 am); Nomad has no such head and keeps them here */}
          <HeadTool side="right"><span className="wz-plan-headtools" data-plan-head-tools="">
            {planTools}
            {plans && planBoard && !series && !several && <button type="button" className="wz-plan-icon" data-plan-new="" disabled={!canAdd} aria-label={t('planNew')} title={t('planNew')} onClick={newPlan}>+</button>}
            {!series && <PresetsMenu t={t} mark kind={menuTypeOf(entry.id)} play={plays} disabled={!canAdd} onPick={fill} {...(plans ? { openNonce: presetsAsk, onSections: () => setSectionsOpen(true), onSave: () => setSaveOpen(true), onMine: () => setMineOpen(true), sectionsDisabled: !hasSections, sets: GENRE_SETS } : {})} />}
          </span></HeadTool>
        </div>
      )}
      {planBoard && !several && !drawn && (
        <div className="wz-plan-board" data-plan-board={planBoard.id}>
          <span className="wz-plan-flag" data-plan-flag=""><PlanIcon name="flag" /></span>
          <span className="wz-plan-board-name" data-plan-board-name="">{planName || t('graftPlanBoard')}</span>
          {/* off the switch the wrapper is no box at all (display:contents): the card is laid out as it was */}
          <span className={plans ? 'wz-plan-board-acts' : 'wz-plan-board-keep'}>
            {!plans && walk}
            {plans && <button type="button" className="wz-plan-icon" data-plan-new="" disabled={!canAdd} aria-label={t('planNew')} title={t('planNew')} onClick={newPlan}>+</button>}
          </span>
          <span className="wz-plan-board-note" data-plan-board-note="">{planName ? `${t('graftPlanBoard')} · ${planCards}` : planCards}</span>
        </div>
      )}
      {/* SESSION TO STORY (?plans=1): the chip that opens the session's notes beside, and the one Undo on a chapter just made */}
      <StoryPlanHead pageId={pageId} mode={mode} />
      {several && !drawn && (
        <PlanSwitcher t={t} plans={choices} showing={snap.boardId} onChoose={choosePlan} onNew={newPlan} />
      )}
      {setInfo && setIds.length > 0 && (
        <PlanSetTag t={t} id={setInfo.id} name={t(setInfo.name)} away={away} onEye={() => setAwayOn(away ? null : snap.boardId)} onRemove={removeSet} />
      )}
      {publishing && (() => {
        // the export carries the FIRST Plan whichever is showing; with more than one, the line names it
        const outRows = onFirst ? rows.length : planRows(liveBoxes(getJournalEntry(firstId ?? '')?.boxes), hidden).length;
        const outName = several ? choices.find((c) => c.id === firstId)?.name : undefined;
        return (
          <label className="reorg-plan-include" data-plan-include="">
            <input type="checkbox" checked={includePlan && outRows > 0} disabled={outRows === 0} onChange={(e) => { setIncludePlan(pageId, e.target.checked); setDocSetting(pageId, { export: { includePlan: e.target.checked ? true : null } }); }} />
            <span>{outRows === 0 ? t('reorgPlanIncludeNone') : outName ? `${t('reorgPlanInclude')}: ${outName}` : t('reorgPlanInclude')}</span>
          </label>
        );
      })()}
      {emptyBasics ? (
        /* an empty Plan: her sentence, one line to type in, then From a Preset and From My Sections; no "nothing yet" and no button that only does what the line does (Fable, Dec 25, 3:11 am) */
        <div className="wz-plan-empty" data-back-plan-empty="" data-plan-empty-basics="">
          <p className="wz-plan-empty-line" data-plan-empty-line="">{t('planEmptyLine')}</p>
          {addRow}
          <button type="button" className="wz-plan-empty-btn" data-plan-empty-preset="" onClick={() => setPresetsAsk((n) => n + 1)}>{t('planEmptyPreset')}</button>
          <button type="button" className="wz-plan-empty-btn" data-plan-empty-sections="" disabled={!hasSections} title={hasSections ? undefined : t('planSecNone')} onClick={() => setSectionsOpen(true)}>{t('planEmptySections')}</button>
        </div>
      ) : rows.length === 0 ? (
        <div className="wz-back-quiet" data-back-plan-empty="">{t('reorgPlanEmpty')}</div>
      ) : (
        <ol ref={listRef} className="wz-back-plan-list" aria-label={t('reorgBackPlan')} data-asks={asks ? '' : undefined}>
          {shownRows.filter((r) => !(away && setIds.includes(r.boxId))).map((r) => (
            <li key={r.boxId} className="wz-back-plan-row wz-grip-row" data-plan-row={r.boxId} data-plan-depth={r.depth} data-act={isAct(r) ? '' : undefined} data-beat={script && !isAct(r) ? '' : undefined} data-plan-other={otherBook(r.boxId) ? '' : undefined} style={{ ['--grip-at' as string]: `${(script ? Math.max(0, r.depth - 1) : r.depth) * 14}px` } as CSSProperties} {...drag.marks(r.boxId)} onKeyDown={rowKey(r.boxId)}>
              <button type="button" className="wz-row-grip" data-row-grip="" aria-label={`${t('reorgRowGrip')}: ${r.number}`} title={t('reorgRowGripPlan')} aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Alt+ArrowRight Alt+ArrowLeft" onPointerDown={drag.start(r.boxId)} />
              <span className="wz-back-plan-num" aria-hidden="true" onPointerDown={drag.start(r.boxId)}>{script || grouped ? beats.get(r.boxId) ?? '' : r.number}</span>
              {r.underIds.length > 1 && (
                <button type="button" className="wz-back-plan-btn wz-back-plan-fold" data-plan-fold={folded.has(r.boxId) ? 'closed' : 'open'} aria-expanded={!folded.has(r.boxId)}
                  aria-label={`${folded.has(r.boxId) ? t('reorgPlanUnfold') : t('reorgPlanFold')}: ${r.number}`} onClick={() => toggleFold(r.boxId)}>{folded.has(r.boxId) ? '▸' : '▾'}</button>
              )}
              {r.isPin || r.isInk ? (
                <span className="wz-graft-title wz-back-plan-name" data-plan-name="" title={r.isInk ? t('reorgSketch') : (r.title || t('reorgUntitled'))}>{r.isInk ? t('reorgSketch') : (r.title || t('reorgUntitled'))}</span>
              ) : asks ? (
                <span className="wz-story-name" key={`${r.boxId}:${r.title}`} data-says={r.title}>
                  <textarea rows={1} className="wz-back-plan-name wz-back-plan-input" data-plan-name="" defaultValue={r.title}
                    aria-label={`${t('reorgPlanRename')}: ${r.number}`}
                    onInput={(e) => { const f = e.currentTarget; if (/[\r\n]/.test(f.value)) f.value = f.value.replace(/[\r\n]+/g, ' '); (f.parentElement as HTMLElement).dataset.says = f.value; }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); }
                      if (e.key === 'Escape') { e.currentTarget.value = r.title; (e.currentTarget.parentElement as HTMLElement).dataset.says = r.title; e.currentTarget.blur(); }
                    }}
                    onBlur={(e) => { const v = e.target.value; if (snap.boardId) writeBoxes(renamePlanRow(boxesNow(), r.boxId, v)); }} />
                </span>
              ) : (
                <input type="text" className="wz-back-plan-name wz-back-plan-input" data-plan-name="" title={r.title || undefined} defaultValue={r.title} key={`${r.boxId}:${r.title}`}
                  aria-label={`${t('reorgPlanRename')}: ${r.number}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur(); }
                    if (e.key === 'Escape') { (e.target as HTMLInputElement).value = r.title; (e.target as HTMLInputElement).blur(); }
                  }}
                  onBlur={(e) => { const v = e.target.value; if (snap.boardId) writeBoxes(renamePlanRow(boxesNow(), r.boxId, v)); }} />
              )}
              {script && isAct(r) && <span className="wz-plan-scenes" data-plan-scenes="" data-n={counts?.get(r.boxId) ?? 0} title={scenesWords(counts?.get(r.boxId) ?? 0)}>{scenesWords(counts?.get(r.boxId) ?? 0)}</span>}
              {(() => {
                const pinned = r.isPin || r.isInk;
                const other = otherBook(r.boxId);
                const part = pinned || other ? null : partOfRow(snap.boardId, r.boxId, docNow);
                const tick = !script && part && part.written ? (
                  <span className="wz-back-plan-tick" data-plan-tick="" role="img" aria-label={t('reorgPlanTick')} title={t('reorgPlanTick')}>{'✓'}</span>
                ) : null;
                const door = pinned || other ? null : (
                        <button type="button" className="wz-back-plan-btn wz-back-plan-part" data-plan-part={part ? 'open' : 'new'} aria-label={`${part ? t('reorgPlanOpenPart') : t('reorgPlanToPart')}: ${r.number}`} onClick={() => toPart(r)}>
                          {part ? t('reorgPlanOpenPart') : t('reorgPlanToPart')}
                        </button>
                );
                // the row's one menu: its three dots, a right-click and the menu key open the same list (Nick, Dec 1); the buttons wake on hover or focus (28-menus-clean.css)
                const acts = (
              <span className="wz-back-plan-acts">
                <button type="button" className="wz-back-plan-btn wz-links-x wz-graft-x" data-plan-remove="" aria-label={`${t('reorgPlanRemove')}: ${r.number}`} title={t('reorgPlanRemove')} onClick={() => remove(r.boxId, r.title)}>×</button>
              </span>
                );
                const more = (
              <MoreMenu id={r.boxId} name={r.number} row="li" items={() => {
                const part = r.isPin || r.isInk ? null : partOfRow(snap.boardId, r.boxId, docNow);
                return [
                  ...(r.isPin || r.isInk || other ? [] : [{ label: part ? t('reorgPlanOpenPart') : t('reorgPlanToPart'), onSelect: () => toPart(r) } as ContextMenuItem, null]),
                  { label: t('reorgPlanRemove'), onSelect: () => remove(r.boxId, r.title) },
                  ...bookItems(r.boxId),
                ];
              }} />
                );
                if (!plans) return <>{tick}{door}{acts}{more}</>;
                // THE PLAN'S BASICS, S4 and the row's width (Fable, Dec 7: "the name has the row's width at rest, the tick or 'no Section' at the right edge as B4 draws it"): the tick or the quiet "no Section" stands at the right edge, and the doors
                // (the Section door, the remove, the three dots) lie OVER the row's right end on hover or focus (40-plan-basics.css); a pointer-less screen draws them in the row always, as before
                return (
                  <>
                    <span className="wz-plan-edge">{tick}{!script && part && <span className="wz-plan-linked" data-plan-linked="" role="img" aria-label={t('planHasPart')} title={t('planHasPart')}><LinkMark /></span>}{other && marked(r.boxId) && <span className="wz-plan-other-book" data-plan-other-book="">{t('planOtherBook')}</span>}</span>
                    <span className="wz-plan-doors">{door}{acts}{more}</span>
                  </>
                );
              })()}
              {isSkipped(r.boxId) && <span className="wz-back-plan-skipped" data-plan-skipped="">{t('guideWalkStateSkipped')}</span>}
              {/* her own words under a row (the drawing; a Page's too, Fable Dec 23); the preset's grey prompt stands there until she has some */}
              {drawn && r.body.trim() ? <span className="wz-back-plan-hint wz-plan-words" data-plan-words="">{r.body.trim()}</span>
                : r.hint && !r.underIds.some((id) => partOfRow(snap.boardId, id, docNow)?.written) && <span className="wz-back-plan-hint" data-plan-hint="">{r.hint}</span>}
            </li>
          ))}
        </ol>
      )}
      {series && <div className="wz-plan-count" data-plan-count="">{t('planSeriesFoot').replace('{project}', project?.name ?? '')}</div>}
      {plans && !series && !script && rows.length > 0 && (() => {
        const have = rows.filter((r) => !r.isPin && !r.isInk && !!partOfRow(snap.boardId, r.boxId, docNow)).length;
        if (!have) return null;   // no zeros (the menu review, rule 3): the count comes with the first row that has its Section
        const count = (rows.length === 1 ? t('planFootCountOne') : t('planFootCount')).replace('{n}', String(have)).replace('{total}', String(rows.length));
        return <div className="wz-plan-count" data-plan-count="">{several ? t('planFootShowing').replace('{count}', count) : count}</div>;
      })()}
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
      {!series && !drawn && <PresetsMenu t={t} kind={menuTypeOf(entry.id)} play={plays} disabled={!canAdd} onPick={fill} {...(plans ? { openNonce: presetsAsk, onSections: () => setSectionsOpen(true), onSave: () => setSaveOpen(true), onMine: () => setMineOpen(true), sectionsDisabled: !hasSections, beside: walk, sets: GENRE_SETS } : {})} />}
      {!emptyBasics && addRow}
      {plans && !series && rows.length > 0 && drawn && <button type="button" className="wz-plan-from" data-plan-from-preset="" onClick={() => setPresetsAsk((n) => n + 1)}>{t('planEmptyPreset')}<span aria-hidden="true">›</span></button>}
      {meeting && <PresetMeets script={script} preset={t(meeting.name)} plan={planName || t('graftPlanBoard')} have={rows.length} adding={meeting.rows.length} onPick={meet} onClose={() => setMeeting(null)} />}
      {plans && sectionsOpen && <PlanFromSections pageId={pageId} onMake={makeFromSections} onClose={() => setSectionsOpen(false)} />}
      {plans && mineOpen && (
        <PresetPicker title="reorgPlanPresets" action="myPresetFill" builtInDoors={planDoors(t, (preset) => { setMineOpen(false); fill(preset); }, menuTypeOf(entry.id))} onClose={() => setMineOpen(false)} onUse={(preset) => {
          setMineOpen(false);
          const made = fillPlanFromPreset(pageId, preset);
          if (made) setUndo({ line: (made.cardIds.length === 1 ? t('myPresetFilledOne') : t('myPresetFilled').replace('{n}', String(made.cardIds.length))).replace('{name}', () => preset.name), run: () => undoPlanFromSections(made) });
        }} />
      )}
      {plans && saveOpen && <SaveAsPreset pageId={pageId} onClose={() => setSaveOpen(false)} onSaved={(presetId, name) => { setSaveOpen(false); setUndo({ line: t('myPresetSaved').replace('{name}', name), run: () => removePreset(presetId) }); }} />}
    </div>
  );
}
