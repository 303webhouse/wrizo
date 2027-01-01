import { backToScript } from '../reorg/search/openScript';
import { NOTE_HERE } from '../store/newNote';
import { liveBoxes } from '../store/boxTombstones';
import { StoryBible } from '../reorg/StoryBible';
import { menuTypeOf } from '../reorg/docSettings';
import { tabWordFor } from '../reorg/pageTypes';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { useWritingSession } from './WritingSession';
import { createPortal } from 'react-dom';
import { useWriteQuiet, WIRE_PROMPT_EVENT } from '../flux3/jackIn';
import { useNavigate } from 'react-router-dom';
import { usePhoneMark } from '../store/phoneMark';
import { useDeskLexicon } from '../store/deskLexicon';
import type { JournalEntry, Project, Fact } from '../types';
import { generateId, getBinderPages, getJournalEntry, peekJournalEntry, appendTutorMessage, advanceTutorCursor, isUnborn } from '../store/persistence';
import { removeTutorMessages, saveTalkToPlan, saveTalkToSources } from '../store/tutorSave';
import { apiSprintPrompt, apiTutorChat } from '../store/api';
import { computeConsistencyObservations } from '../store/tutorConsistency';
import { computeStructureFacts, computeFragmentItems } from '../store/tutorLenses';
// FX12 S1 — the computeNudges import is retired; store/tutorNudges.ts sleeps dormant.
import { estimateTurnCostUSD, formatEstimatedUSD } from '../store/tutorCostEstimates';
import { addTutorSessionCost } from '../store/tutorMeter';
import { useBibleFacts, getBibleFacts, addFact, editFact, deleteFact, FACT_TEXT_CAP } from '../store/tutorBible';
import { TutorNotes } from './TutorNotes';
import { IconButton, PlusMark, SendMark } from './TutorIcons';
import type { EditorMode } from './ForwardOnlyEditor';
import { FREE_WRITE_POOLS, DRAW_CEILING, REFILL_WORDS, drawFrom, recentMemoryFor, type FreeWritePresetId } from '../store/tutorFreeWriteDeck';
import { useMonotonicWordCount } from './FirstRunGate';
import { capTutorHistory } from '../store/tutorHistory';
import { drawerArrow, setDrawerInert } from '../store/drawerShell';
import { SideDrawer, type DrawerTabsConfig } from './SideDrawer';
import type { DrawerTabItem } from './DrawerTabs';
import { isArbor2 } from '../arbor2/flag';
import { useTheme } from '../store/theme';
import { DrawerNote } from './DrawerNote';
import { TutorAgree, MadeByAi } from './TutorAgree';
import { getTutorDisclosureSeen } from '../store/tutorDisclosure';
import { HelpButton } from './HelpButton';
import { ConnectionsDrawerPanel } from './ConnectionsDrawerPanel';
import { RIGHT_TABS, type RightTab } from '../store/drawerSet';
import { REORG, SPRINT_CONSULTANT } from '../reorg/flag';
import { setWritingSettings, useWritingSettings } from '../store/writingSettings';
import { later } from './later';
import { BeforeExport } from '../reorg/BeforeExport';
import { reorgFor, themeHas } from '../reorg/themeGate';
import { isJournalPage } from '../reorg/railData';
import { usePublishing } from '../reorg/publishPick';
import { useNoAi } from '../store/noAi';
import { isWalking } from '../store/escapeExit';
import { STUDIO_GATE } from '../store/studioGate';
import { FeedbackHead, FootRow, ReadyAsks } from '../reorg/backMenu/FeedbackHome';
import { scriptFormOf } from '../store/scriptMetrics';
import { AiMark } from './AiMark';
import { asksWhereItWent } from '../store/recentlySaved';
import { RecentlySaved } from './tutor/RecentlySaved';
import { answerCame, answerSeen } from '../nomad/pinPlaces';
import { feedbackOpenOn, newestAnswer } from '../store/feedbackSeen';
import { clearTalk, exchangeIds, exchangeText, holdTalk, isKept, routeMessage, setVisitCursor, subscribeTalk, talkVersion, threadOf, visitCursor } from '../store/tutorTalk';
import type { TutorMessage } from '../types';
import { FeedbackLenses, WorkshopCounts } from '../reorg/backMenu/LensPanel';
import { analyzeOn, useAnalyzeKept } from '../reorg/backMenu/analyzeKept';
import { MarksList } from '../reorg/backMenu/MarksList';
import { CcSwitch, SaidSwitch, WhereSaidDoor } from '../reorg/SaidDoors';
import { ReadAloudMark } from '../reorg/ReadAloudMark';
import { TrackList } from '../reorg/TrackChanges';
import { saidCarried, shutSaid, useSaidSummon } from '../reorg/whereSaidState';
import { ccOnPage } from '../reorg/continuityState';
import { carryPlan, takeCarriedPlan } from '../reorg/backMenu/planCarry';
import { docIdOf, saidOffered } from '../reorg/whereSaidRead';
import { docOfPage } from '../reorg/backMenu/planPart';
import { SplitHost } from '../reorg/split/SplitHost';
import { chromeK } from '../reorg/chromeScale';
import { SprintFeedback } from '../reorg/backMenu/SprintFeedback';
import { SearchMenu } from '../reorg/search/SearchMenu';
import { SearchField } from '../reorg/search/SearchField';
import { closeSearch, noteWasOpen, restoreAfterSearch, useSearch } from '../reorg/search/searchStore';
import { requestOpen, noteClosed, registerDrawer, registerOpener, registerTabOpener } from '../store/menusDrawers';
import { DRAWER_MIN, fadeLeftMs, menusOpenInward, closeDrawer, openDrawerNow } from '../store/menusDrawers';
import { edgeHere, menusAway, lastMenu, menuLane, noteLastMenu, noteOpenTab, restTab, useEdgeSquare } from '../store/pageEdge';
import { useRailNames } from '../reorg/railNames';
import { EdgeHandleMark, PageEdge, HeadTool } from '../reorg/edge/PageEdge';
import { middleAt, onePanelAt } from '../store/pageScale';
import { menuWidthFor } from '../store/sizeAt';
import { splitBlocked } from '../reorg/split/splitStore';
import { getLinkDock, setLinkDock, useLinkDock } from '../store/linkDock';
import { LinkDockReader } from './LinkDockReader';   // its own line: one-drawer.mjs O6 reads the line above verbatim
import { CopyView } from '../reorg/copies/CopyView';
import { closeCopy, COPY_FOLDS_FRONT_UNDER, COPY_MARGIN, copyWidthFor, useCopyBeside } from '../store/copyBeside';
import { TUTOR_STAGE_EVENT } from '../store/tutorStage';
import { pendingAssetsFocus, subscribeAssetsFocus, takeAssetsFocus } from '../reorg/backMenu/assetsFocus';
import { takeStoryOpen } from '../reorg/story/storyStore';
import { assembleTutorDelta, capSelection, assembleBible, whatWasRead, type ReadSaid } from './tutor/assemble';
import { FREE_WRITE_PRESETS, NO_DRAWS, DRAFT_ASKS } from './tutor/presets';
import { liveQuery, registerLiveSite } from '../store/liveDom';

// (only a press shows it: it waits in a file of its own, fetched by itself once the app is quiet; late-parts-dec26.mjs)
const BackPlan = later(5, () => import('../reorg/backMenu/BackPlan').then((m) => m.BackPlan));
const StudioFeedback = later(19, () => import('../reorg/backMenu/StudioFeedback').then((m) => m.StudioFeedback));
const AnalyzeProject = later(20, () => import('../reorg/backMenu/AnalyzeProject').then((m) => m.AnalyzeProject));

const ScriptCheck = lazy(() => import('../reorg/ScriptCheck'));   // a script's own check: loaded where a script is open

// THE LIVE PAGE, NEVER ITS MEASURING COPY (Fable, Nov 20; store/liveDom.ts): page breaks keep a hidden copy of the page column in <body>, so
// the stage and the paper this panel measures against are always the live page's
const tutorStage = (): Element | null => liveQuery('.desk-frame-stage');
const tutorPaper = (): Element | null => liveQuery('.desk-frame-stage--prose .mode-page') ?? liveQuery('.mode-pagecol, .entry-full, .board-canvas-wrap');
registerLiveSite('tutor.stage', tutorStage);
registerLiveSite('tutor.paper', tutorPaper);

// the Tutor: two DeskFrame anchors (the grip's small safe box; the open panel pinned to the stage's edge), rendered bare; it receives only entry/project/pageText/selectionText - nothing that could write onto a page; no badge, toast or count ever knocks [Tutor §2]
const DOCK_FLOOR_PX = 120;
const BOARD_TAB_RIDES_EDGE = true;   // see the retired grip-move effect [Tutor §4]
const TUTOR_TAB_PX = 16;   // .wz-tutor-grip{ width:16px } - the drawer mirror counts the tab in the drawer's width, as the Tools drawer does
const USABLE_PANEL_FLOOR_PX = 280;   // the measure-effect's floor is DRAWER_MIN (200); this constant is kept as the record [Tutor §5]
void USABLE_PANEL_FLOOR_PX;


// TU2 S5 — the session meter's own timing. Split into a fully-opaque hold
// plus a separate fade-out span (rather than one flat 4000ms) so the
// reduced-motion branch below has something concrete to SKIP: under
// ordinary motion the line holds, then visibly fades over METER_FADE_MS;
// under reduced motion it holds at full opacity for the exact same total
// window and is then simply removed — a REAL scheduled removal each time,
// never a CSS transition alone (which `prefers-reduced-motion` would just
// suppress, leaving the line stuck on-screen forever under that setting —
// the brief's own explicit "actually schedule/remove it" instruction).
const METER_VISIBLE_MS = 3600;
const METER_FADE_MS = 400;
const METER_TOTAL_MS = METER_VISIBLE_MS + METER_FADE_MS; // ~4s, the brief's own figure


// the margin past the paper's right edge, measured (the mirror of Cascade's availableCascadeMargin); .board-canvas-wrap is a paper too, or a board reads an unlimited margin; linkDockRoom: the true margin, so the page is never covered [Tutor §7]
function linkDockRoom(): boolean {
  const stage = tutorStage();
  const paper = tutorPaper();
  return !!stage && !!paper && stage.getBoundingClientRect().right - paper.getBoundingClientRect().right >= DRAWER_MIN;
}
// on a Page just opened the drawer is shut and the Page stands in the middle: the room asked is the room once it has given way (a Page at a middle size leaves under 200 px at its right until then, so her docked item was not drawn after a reload)
function linkDockRoomOnceItGivesWay(): boolean {
  const stage = tutorStage();
  const paper = tutorPaper();
  return !!stage && !!paper && stage.getBoundingClientRect().width - paper.getBoundingClientRect().width >= DRAWER_MIN;
}
function availableTutorMargin(): number {
  if (typeof document === 'undefined') return Infinity;
  const stage = tutorStage();
  // PAGE-SIZE - the prose page is PAINTED by a transform, ~1.6x and in a stage-wide column while zoomed: the margin is the painted page's (lane 3,
  // tu1 S2: read from the column it was ~0, and the dock control closed the panel)
  const paper = tutorPaper();
  if (!stage || !paper) return Infinity;
  const stageRect = stage.getBoundingClientRect();
  const paperRect = paper.getBoundingClientRect();
  const frameGapRaw = getComputedStyle(document.documentElement).getPropertyValue('--frame-gap').trim();
  const frameGap = parseFloat(frameGapRaw);
  const gap = Number.isFinite(frameGap) ? frameGap : 0;
  return (stageRect.right - paperRect.right) + gap;
}

export interface TutorProps {
  entry: JournalEntry;
  project: Project | null;
  // The host's own live text state — mirrors Sliver's `goalText` prop
  // exactly (the page's current raw text, computed fresh every render;
  // cheap). Used by the Consistency lens's own scope, and — as of TU2 S2 —
  // also read by `assembleTutorDelta` at send time ONLY, never on mount,
  // never on a timer: this is the one narrow, disclosed exception to TU1's
  // "only what the writer types into the composer ever leaves the device"
  // (see the v2 disclosure wording, S3). Still never touched by anything
  // that could WRITE through this prop — it is read-only here, always.
  pageText: string;
  // Selects the `--prose`/`--screenplay`/`--board` anchor modifier — mirrors
  // how DeskFrame.tsx itself applies `pageKind` to the sliver/goalGlow
  // anchors; threaded through here instead since this component now owns its
  // own anchor markup directly (see this file's own header comment). TU2 S4
  // — `'board'` joins the union: BoardEditor.tsx now mounts this component
  // (the two-anchor formulas below already reference `--tutor-paper-half`/
  // `--tutor-panel-paper-half` as plain custom properties, so a `--board`
  // modifier class overriding just those two — same technique
  // `.desk-frame-sliver-anchor--board` already established — is the whole
  // fix; no new geometry code, only a wider union and two CSS overrides).
  pageKind: 'prose' | 'screenplay' | 'board';
  // ITEM 84, THE DECK PHASE — THE MODE SEAM. The census's headline finding
  // was that this panel is MODE-BLIND: until this prop, not one branch in
  // this file read the writing mode, and the panel rendered identically in
  // Free Write, Draft and Revise. This is the first mode-aware layer the
  // Tutor has ever carried — new law, not renovated law.
  //
  // OPTIONAL on purpose, and absent means "no mode": BoardEditor mounts this
  // component from a surface that has no ModeStrip and no EditorMode at all,
  // so it passes nothing rather than being made to invent a mode it doesn't
  // have. The Free Write roster mounts on `'journal'` and NOWHERE else —
  // Draft ('drafting'), screenplay (Draft-only by its own law) and Board all
  // render exactly the panel they rendered before this ticket.
  //
  // ITEM 112-A — 'revise' joins the union, and it deliberately selects NEITHER
  // roster (see the `drafting` branch below). Revise's own roster is 112-D.
  mode?: EditorMode;
  // ITEM 84, TD4 — THE SELECTION, and it is a STRING. The build brief's §5 draws
  // this line and the component keeps to it exactly: "a read-only selection value
  // may reach the component as a prop; a reference to the editor may not." The
  // host owns the surface and computes this (useSurfaceSelection.ts); the panel
  // only ever reads it, exactly as it only ever reads `pageText`.
  //
  // OPTIONAL, and absent means "no stretch": Board and Free Write pass nothing,
  // because neither mounts the Draft roster. Absent leaves TD4's chip
  // disabled-visible, which is its lawful resting state.
  selectionText?: string;
  // Workshop is the selected view over this page (ModeStrip's Workshop tab): the lenses are Workshop's two, with its counts
  workshop?: boolean;
}


interface DisplayMessage {
  id: string;
  role: 'writer' | 'tutor';
  text: string;
  kind?: 'feedback';   // kept on the Page (formal feedback); the rest is this visit's talk
}

export function Tutor({ entry, project, pageText, pageKind, mode, selectionText, workshop }: TutorProps) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { isWriting } = useWritingSession();
  // PHASE 1 (S3) - the right drawer's tab: the Tutor (today's contents, untouched) or the theme's links word (empty for now).
  // THE REORG'S BACK MENU (phase 4, behind ?reorg=1, Machina only, on a page - a board keeps its two tabs): the drawer's tab row reads PLAN | ASSETS | FEEDBACK
  // and it opens on ASSETS (Cursor's frames: app.js S.back.tab). FEEDBACK is today's Tutor body, moved whole (rightTab 'tutor'); ASSETS is the links pane
  // (rightTab 'links'); PLAN is new. With the switch off, or in any other theme, `back` is false and nothing below differs from before.
  const tutorTheme = useTheme();
  const inward = menusOpenInward(tutorTheme, pageKind);   // #139: on a Flux Board the menu opens over the Board, its tab on the inner side
  const back = reorgFor(tutorTheme) && themeHas('back', tutorTheme) && pageKind !== 'board';   // reorgFor: the switch-over's Machina-only default (Fable, Nov 21, 9:40 pm)
  const splitOn = reorgFor(tutorTheme) && themeHas('split', tutorTheme);
  // SPRINT (Free Write, mode 'journal'): the Back menu keeps its handle but only FEEDBACK can be used, and it offers the one writing prompt (reorg/backMenu/SprintFeedback.tsx)
  // THE JOURNAL'S BACK MENU (Nick, Nov 30; nov30-review-plan.md section 8): FEEDBACK only, in every stage, and it offers writing prompts and search, nothing else. A Journal page is railData's read; nothing is saved.
  const inJournal = back && isJournalPage(entry);
  const sprint = back && mode === 'journal' && !inJournal;   // a Journal page follows its own rule, so it never carries Sprint's marks (Flux hides search under them)
  const promptsOnly = sprint || inJournal;
  // THE "NO AI" SWITCH (Settings; PANEL D6): the Tutor's Feedback tab holds nothing but the AI, so with it on the tab, its composer, lenses and notes are gone, not greyed. The prompts-only surfaces keep
  // their button: it draws from the local deck and sends nothing, so it is no AI.
  const noAi = useNoAi();
  const noAiRef = useRef(noAi);
  noAiRef.current = noAi;
  const noAiHere = noAi && !promptsOnly;
  // THE LENS FRAME (reorg/backMenu/feedbackLenses.ts; Nick's F2 and F3): in BUILD and EDIT the Back menu's FEEDBACK is Structure / Tone / Consistency (EDIT adds Usage / Punctuation / Citations above them) plus "Ask Your Own"; it replaces the four-ask roster and the three computed sections
  const lensFrame = back && !promptsOnly;
  // WORKSHOP (Fable, Dec 5, 6:10 pm): its two lenses and its counts take the stage's place. A Journal page and Sprint keep their own rule.
  const inWorkshop = back && !!workshop && !promptsOnly;
  const lensStage = inWorkshop ? 'workshop' : mode === 'revise' ? 'edit' : 'build';
  // (the two source shapes drawers-p1 K5/K5b read stay verbatim: the state below opens on the TUTOR tab, and the tab body lines read `rightTab`; PLAN is its own flag, folded into `rightTab`)
  const [tabState, setTabState] = useState<RightTab>('tutor');
  const [planOn, setPlanOn] = useState(false);
  const [studioStep, setStudioStep] = useState(false);   // STUDIO: a step (the Pages, the list, the questions) is open, so the rest of Feedback steps aside (a class, not a :has(), which cost the typing run its restyles)
  // BEFORE YOU EXPORT (reorg-plan-v2, INK queue item 4): a fourth Back menu tab that exists only while the publishing sheet is open on this page; with the sheet closed the drawer is back on a tab that is there
  const publishing = usePublishing(entry.id) && !inJournal;   // the Journal's menu has nothing about publishing
  const [exportOn, setExportOn] = useState(false);
  // Arbor and Flux fold it into their own main tab (arbor-reorg-spec section 5: "Before you publish in TUTOR", three tabs); Machina keeps it as a fourth tab
  const foldExport = tutorTheme !== 'machina';
  const exportTab = back && publishing && !foldExport;
  // with No AI on, the tab stays only where Before you publish is folded into it (Arbor and Flux); anywhere else it is gone and the drawer rests on Sources
  const hasKept = (peekJournalEntry(entry.id)?.tutor?.messages ?? entry.tutor?.messages ?? []).some(isKept);   // kept feedback stays readable and deletable with No AI on
  // ANALYZE MY PROJECT (build step 5; behind ?plans=1, Machina, a Project's document): it calls no AI, so the tab stays for it with No AI on. lensFrame is the Back menu, asked of the theme table above
  const analyzeHere = analyzeOn(tutorTheme) && lensFrame && !!docOfPage(entry.id);
  // HER MARKS (Marks tip 1, Dec 23): the list at the head of Feedback on a Page in Draft or Revise; it uses no AI, so the tab stays for it with No AI on
  const marksHere = lensFrame && (mode === 'drafting' || mode === 'revise') && !inJournal;
  const [analyzeKept, keepAnalyze] = useAnalyzeKept(entry.id);
  // WHERE DID I SAY THAT? (MOBILE-B; reorg/WhereSaid.tsx): a door under Feedback's lenses on a Page of words or a script; it uses no AI, so the tab stays for it with No AI on
  // asked when the Page or the menu's opening changes, never on a key: it reads her Project's Boards
  const saidHere = useMemo(() => lensFrame && !inJournal && saidOffered(entry.id), [lensFrame, inJournal, entry.id, open]);   // eslint-disable-line react-hooks/exhaustive-deps
  const summon = useSaidSummon();   // the one thing of the list this menu watches: a whole redraw of it on a very long Page is the cost, so the list watches itself (SaidSwitch)
  const noTutorTab = noAiHere && pageKind !== 'board' && !hasKept && !(back && foldExport && publishing) && !inWorkshop && !analyzeHere && !marksHere && !saidHere;   // a Board keeps it: its own checks use no AI (Fable, Dec 25, 9:44 pm)   // in Workshop the tab holds the counts, which use no AI
  const rightTab: RightTab | 'plan' | 'export' = promptsOnly ? 'tutor' : exportOn && exportTab ? 'export' : planOn ? 'plan' : noTutorTab && tabState === 'tutor' ? 'links' : tabState;
  // MOBILE-B (Send to Desk): a quiet dot on the Assets tab while a Board of this Doc holds a note from the phone she has not looked at yet; looking is device memory (store/phoneMark.ts)
  const phoneMark = usePhoneMark(entry.id, open && rightTab === 'links');
  const setRightTab = (v: RightTab | 'plan' | 'export'): void => { if (promptsOnly) return; if (v === 'export') { setExportOn(true); return; } setExportOn(false); if (v === 'plan') setPlanOn(true); else { setPlanOn(false); setTabState(v); } };
  // NEW NOTE HERE (store/newNote.ts): the menu opens on Notes, where the note begun takes the caret; stopping the event says this menu has it
  useEffect(() => { const show = (e: Event) => { if (promptsOnly) return; e.preventDefault(); setRightTab('links'); setOpen(true); }; window.addEventListener(NOTE_HERE, show); return () => window.removeEventListener(NOTE_HERE, show); });
  // Before You Export's "Sources Going Out" (SCRIPT, Dec 22) is a press: it asks for the Sources tab
  useEffect(() => { const show = () => setRightTab('links'); window.addEventListener('wz-show-sources', show); return () => window.removeEventListener('wz-show-sources', show); });
  // Track Changes' line in the Text tab ("Since December 24, 7 Changes") is a press: the drawer opens on Feedback, where the list is
  useEffect(() => { const show = () => { setRightTab('tutor'); setOpen(true); }; window.addEventListener('wz-show-track', show); return () => window.removeEventListener('wz-show-track', show); });
  // the Export window's "Plan Rows With No Section" (EXPORT, Dec 23) is a press too: it asks for The Plan, with the drawer open
  useEffect(() => { const show = () => { setRightTab('plan'); setOpen(true); }; window.addEventListener('wz-show-plan', show); return () => window.removeEventListener('wz-show-plan', show); });
  // the Back menu opens on ASSETS (the drawer is closed at mount, so nothing shows of the first render)
  useEffect(() => { if (back) setTabState('links'); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  // a press on a line of Where Did I Say That? brought her here: the menu opens on the list again; a Page opened any other way starts with it shut
  useEffect(() => { if (back && saidCarried(entry.id)) { setExportOn(false); setPlanOn(false); setTabState('tutor'); setOpen(true); } else shutSaid(); }, [back, entry.id]);
  // the Continuity Check's pairs go when she opens another Page (a Section of this one, or a Card and back, keeps them)
  useEffect(() => { if (back) ccOnPage(docIdOf(entry)); }, [back, entry.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the Names tab's Mentions number asks for that name's lines: the menu opens on them
  const summoned = useRef(summon);
  useEffect(() => { if (summon === summoned.current) return; summoned.current = summon; if (back) { setExportOn(false); setPlanOn(false); setTabState('tutor'); setOpen(true); } }, [back, summon]);
  // THE REORG'S SEARCH (reorg/search/, POLISH): while it is open it takes this menu's place (the tab row and every tab's body give way to the
  // search menu) and the drawer stands open; closing it gives the menu back as it was (open on its tab, or shut). The search outlives a page,
  // so a page that opens while it is open opens this drawer on it. With the switch off `back` is false and none of this runs.
  const search = useSearch();
  // a Board's menu is not the Back menu, and the search takes its place the same way (Fable, Dec 25)
  const findable = back || (pageKind === 'board' && reorgFor(tutorTheme) && themeHas('back', tutorTheme));
  const searching = findable && search.open;
  const searchSeen = useRef(false);
  useEffect(() => {
    if (!findable) return;
    if (search.open) { noteWasOpen(open); searchSeen.current = true; setOpen(true); return; }
    if (searchSeen.current) { searchSeen.current = false; setOpen(restoreAfterSearch()); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.open, search.opened]);   // R3 (POLISH's audit, Fable Nov 22): the door pressed on a search that is already open only bumps `opened`; the drawer she shut by clicking back into the page must open again on it
  // SEARCH GOES WITH ITS PANEL (Fable, Dec 25): the × shut the panel and left the search on, every find still lit on her page and nothing to put them out. The × and Ctrl + ] shut Search as Esc does (handleGripClick); where the
  // panel goes another way (Esc in her words, another menu in its place), the search goes with it and the menu stays shut
  const searchShown = useRef(false);
  useEffect(() => {
    if (!searching) { searchShown.current = false; return; }
    if (open) { searchShown.current = true; return; }
    if (searchShown.current) { searchShown.current = false; searchSeen.current = false; closeSearch(); }
  }, [open, searching]);
  // A PART ROW'S LINK BADGE (reorg/backMenu/assetsFocus.ts): its press opens this drawer on ASSETS; the Assets tab opens that Part (mounting
  // fresh or already drawn). Off the Back menu there is no Assets tab to take it, so the ask is spent here.
  useEffect(() => subscribeAssetsFocus(() => {
    const f = pendingAssetsFocus();
    if (!f) return;
    if (!back || inJournal) { takeAssetsFocus(f.tick); return; }
    setPlanOn(false); setTabState('links'); setOpen(true);
  }), [back, inJournal]);
  // SESSION TO STORY (?plans=1; mockup C13): the chapter just made opens with this drawer on The Plan, once
  useEffect(() => { if (back && takeStoryOpen(entry.id)) { setExportOn(false); setPlanOn(true); setOpen(true); } }, [back, entry.id]);
  // THE PLAN IS THE PAGE'S (Fable, Dec 25): open on The Plan, it stays open as she moves to another Section of this Page (backMenu/planCarry.ts)
  const planOpen = useRef(false); planOpen.current = back && open && rightTab === 'plan';
  useEffect(() => { if (back && takeCarriedPlan(docIdOf(entry))) { setExportOn(false); setPlanOn(true); setOpen(true); } const page = docIdOf(entry); return () => { if (planOpen.current) carryPlan(page); }; }, [back, entry.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  // ARBOR v2 MOCKUP (?arbor2=1, Arbor only; spec §9, Fable's ruling 3): a third cloth tab, BOARD - "connect this page to a board". It is a
  // VIEW of the Grafts pane (rightTab stays 'links'), showing only its board parts and the same "+ Graft..." picker: no new behaviour, no
  // new state beyond this in-session flag. Off the flag the drawer is byte-for-byte today's.
  const arbor2 = isArbor2() && tutorTheme === 'plateau';
  const [arborBoard, setArborBoard] = useState(false);
  const [docked, setDocked] = useState(false);
  // one drawer at a time: a layout effect keyed on `open`, so every path announces and no frame shows both drawers open [Tutor §10]
  useLayoutEffect(() => {
    if (open) requestOpen('tutor');
    else noteClosed('tutor');
  }, [open]);
  useEffect(() => registerDrawer('tutor', () => setOpen(false)), []);
  useEffect(() => registerOpener('tutor', () => setOpen(true)), []);   // Nomad's doors, Ctrl+] and a right-click on the ground open this menu (store/menusDrawers.ts)
  // #147: Wire In has no menus - whatever asked for this one (search, a Part's link, a dock found on mount, a step's help), it is shut before it is painted
  const wired = useWriteQuiet();   // #149: Free Write and Sprint too
  useLayoutEffect(() => { if (wired && (open || docked)) { setOpen(false); setDocked(false); } }, [wired, open, docked]);
  // the open panel's width, measured: flush to the paper's right edge where a usable panel fits, natural open-w (overlay) below that; null on a board and while docked (CSS owns those) [Tutor §11]
  const [panelWidthPx, setPanelWidthPx] = useState(null);
  // how far the open panel stands in from the stage's edge, so its left edge meets its tab on the page's edge (the Tools drawer's mirror) [Tutor §12]
  const [panelOffsetPx, setPanelOffsetPx] = useState(0);
  // SAVE A COPY (Fable, Dec 26): a saved copy of this Page stands here, docked, so typing does not put it away. Under 1700 the Front menu folds away while it
  // stands. What she had open comes back when it closes; the menu shut by any other road takes the copy with it.
  const copyAsked = useCopyBeside();
  const copyHere = !!copyAsked && pageKind !== 'board' && copyAsked.pages.includes(entry.id);
  const copyWas = useRef<{ back: boolean; front: boolean } | null>(null);
  useEffect(() => { if (copyAsked && !copyAsked.pages.includes(entry.id)) closeCopy(); }, [entry.id]);   // eslint-disable-line react-hooks/exhaustive-deps -- another Page's copy does not follow her
  useEffect(() => {
    if (copyHere && !copyWas.current) {
      const front = window.innerWidth < COPY_FOLDS_FRONT_UNDER && !!document.querySelector('.wz-sliver-grip[aria-expanded="true"]');
      copyWas.current = { back: open && !docked, front };
      if (front) closeDrawer('tools');
      setOpen(true); setDocked(true);
    } else if (!copyHere && copyWas.current) {
      const was = copyWas.current;
      copyWas.current = null;
      setDocked(false); setOpen(was.back);
      if (was.front) window.setTimeout(() => openDrawerNow('tools'), 0);
    }
  }, [copyHere]);   // eslint-disable-line react-hooks/exhaustive-deps
  const stoodOpen = useRef(false);
  useEffect(() => { if (stoodOpen.current && !open && copyWas.current) { copyWas.current = null; setDocked(false); closeCopy(); } stoodOpen.current = open && copyHere; }, [open, copyHere]);
  // closed by its own button or Escape: her place in her words comes back
  const leaveNow = () => { closeCopy(); window.setTimeout(() => document.querySelector<HTMLElement>('.forward-only-editor, .script-el-active')?.focus({ preventScroll: true }), 30); };
  const leave = useRef(leaveNow); leave.current = leaveNow;
  const leaveCopy = useRef(() => leave.current()).current;   // one function for good: the copy's view is memoised

  // a linked card or page docked beside this page (this device's slot), carried by the Tutor's dock; a dock found on mount docks again [Tutor §13]
  const linkDock = useLinkDock(pageKind === 'board' ? null : entry.id);
  useEffect(() => {
    // K2: the reader stands beside the page or not at all - with no room for it (a drawer's narrowest, beside the page's edge), the page keeps the stage
    const onOpen = () => { if (linkDockRoom()) { setOpen(true); setDocked(true); } };
    document.addEventListener('wz-link-dock-open', onOpen);
    return () => document.removeEventListener('wz-link-dock-open', onOpen);
  }, []);
  const dockedOnMount = useRef(false);
  useEffect(() => {
    if (dockedOnMount.current || !linkDock) return;
    dockedOnMount.current = true;
    const id = setTimeout(() => { if (linkDockRoomOnceItGivesWay()) { setOpen(true); setDocked(true); } }, 0);
    return () => clearTimeout(id);
  }, [linkDock]);
  // Undock: the reader goes and the docked panel's own content (the Grafts list) returns; the panel stays docked and open
  const closeLinkDock = () => { setLinkDock(entry.id, null); };
  // the grip's open position is measured from the panel's rendered rect, correct whichever of three regimes sized it [Tutor §14]
  const [gripLeftPx, setGripLeftPx] = useState<number | null>(null);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [composerText, setComposerText] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'offline' | 'error' | 'unborn'>('idle');
  // A11Y AUDIT A8 — a DEDICATED polite live region for the Tutor's replies
  // only. Set EXACTLY ONCE per genuine reply (the result.reply success
  // branch below), never on the writer's own message, never on mount, never
  // on the draw/offline/error branches — so a screen reader announces each
  // new answer once and nothing else. Deliberately NOT `aria-live` on the
  // conversation log itself (`.wz-tutor-convo-log`, rendered below): that
  // div also gains the writer's OWN message on every send, which a live
  // region on the whole list would announce too — exactly what "nothing
  // else" rules out. Rendered inside `.wz-tutor-panel`, which carries
  // `aria-hidden` while closed — an aria-hidden ancestor already keeps a
  // live region inside it silent, so nothing new is needed to stay quiet
  // while the Tutor is closed.
  const [replyAnnouncement, setReplyAnnouncement] = useState('');
  // TU2 S2 — set per-send, alongside `status`; true only when THIS send's
  // delta had to be tail-capped. Not sticky across turns for the same
  // reason `status` isn't: it describes what just happened, not a
  // standing page property.
  const [readSaid, setReadSaid] = useState<(ReadSaid & { on: string }) | null>(null);   // under the answer: what was read for it
  const [lostOn, setLostOn] = useState<string | null>(null);   // the Page on which her last typed ask was where something went (B3: the app's own list, drawn below the answer)
  // TU5 S3 — the book's Bible: writer-authored facts read off the project
  // record (reactive via the store's own subscribe seam). The gate is
  // `entry.projectId` — a loose/journal page has none, so the section below
  // never mounts (quiet absence, not a disabled door).
  const bibleFacts = useBibleFacts(entry.projectId);
  const [bibleInput, setBibleInput] = useState('');
  const [bibleEditingId, setBibleEditingId] = useState<string | null>(null);
  const [bibleEditText, setBibleEditText] = useState('');
  // TU2 S5 — the session meter's own display state: `null` when nothing has
  // rendered yet (no call has been made this mount) or once the removal
  // timer has fired; `fading` flips true only under ordinary motion, at
  // METER_VISIBLE_MS, to trigger the CSS opacity transition below — under
  // reduced motion it never flips, so the line holds at full opacity right
  // up until the same removal timer unmounts it outright (see
  // showMeterLine below).
  const [meterState, setMeterState] = useState<{ text: string; fading: boolean } | null>(null);
  const meterFadeTimeoutRef = useRef<number | null>(null);
  const meterRemoveTimeoutRef = useRef<number | null>(null);

  // ==========================================================================
  // ITEM 84, THE DECK PHASE — the Free Write roster's own state.
  // ==========================================================================
  // Free Write is mode key 'journal' (ModeStrip.tsx maps t('modeFreeWrite') to
  // exactly this value). Absent mode (Board) is not Free Write.
  const freeWrite = mode === 'journal';
  // the prompt press answers in Free Write and, on a Journal page, in any stage
  const prompting = freeWrite || inJournal;

  // one standing draw for the whole roster - a second press replaces it; component state, not a message, because a press must not conjure a thread; it commits on the writer's Send [Tutor §15]
  const [draw, setDraw] = useState<{ preset: FreeWritePresetId; text: string } | null>(null);
  // The anti-deliberation ceiling: three draws behind one ask, then that ask is
  // spent. Per preset, not per roster — "up to 3 prompts may exist behind an
  // ask" is a property of the ask.
  const [drawCounts, setDrawCounts] = useState<Record<FreeWritePresetId, number>>(NO_DRAWS);
  // FX15/idleNudges' no-near-repeat ring, one per preset — per MOUNT, like the
  // nudge engine's own recentRef (a deck that repeats itself within a sitting
  // reads as broken; across sittings nobody notices, and a persisted draw
  // history would be a store this feature has no business creating).
  const recentDrawsRef = useRef<Record<FreeWritePresetId, string[]>>({ writingPrompt: [], unblock: [], tips: [] });
  // the page's word count when an ask was spent (its third draw); a ref because it must not cause a render [Tutor §16]
  const spentAnchorRef = useRef<Record<FreeWritePresetId, number | null>>({ writingPrompt: null, unblock: null, tips: null });
  // which spent ask was pressed a fourth time, so it answers with a note [Tutor §17]
  const [refillNote, setRefillNote] = useState<FreeWritePresetId | null>(null);
  // HB1's own monotone reading of the page's words (F1's whitespace-delimited
  // instrument, at F1's own 100-word threshold). `active: true` — this count has
  // no gate to end; each ask's anchor is what turns the running max into a
  // delta. Never gated on `freeWrite`: a hook cannot be called conditionally,
  // and the cost is one word-count per page edit.
  const pageWords = useMonotonicWordCount(pageText, true);
  // (A) of the roster — "blank space with a flashing cursor where anything can
  // be asked." The composer already renders blank; what it never did was take
  // focus, so there was no cursor until the writer clicked. See the focus
  // effect below.
  const composerRef = useRef<HTMLInputElement | null>(null);
  // ITEM word-diet — the last-attempted request, for "Try again" (see
  // `attemptSend`/`lastSendArgsRef.current` below).
  const lastSendArgsRef = useRef<{ history: { role: 'writer' | 'tutor'; text: string }[]; delta?: string; bible?: string; selection?: string; formal?: string; read: ReadSaid | null } | null>(null);
  // THE AI'S HISTORY: the lens or Draft ask she pressed and has not yet sent; it marks that send and its reply as formal feedback (kept). Anything else she sends is general talk (held in memory).
  const armedFormalRef = useRef<string | null>(null);
  const [savedNote, setSavedNote] = useState(false);

  // ==========================================================================
  // ITEM 84, THE DRAFT ROSTER — the Draft asks' own state.
  // ==========================================================================
  // Draft is mode key 'drafting' (ModeStrip.tsx maps t('modeDraft') to exactly
  // this value). The two rosters are SIBLINGS on one branch and can never
  // co-render: Free Write is not Draft, and an absent mode (Board) is neither.
  //
  // ITEM 112-A — CORRECTED, BECAUSE ITS REASON EXPIRED. This comment used to
  // read: "Revise cannot reach here at all — `EditorMode` has no 'revise' member
  // and the Revise tab is `live: false`, so the brief's 'cannot render in Revise'
  // holds by the TYPE, not by a branch." Both halves of that reason are now false:
  // 'revise' IS an EditorMode and the tab IS live, so Revise reaches this line on
  // every render of a Revise page.
  //
  // THE CONCLUSION IS UNCHANGED, and now it holds by the branch. `drafting` is
  // false in Revise and `freeWrite` is false in Revise, so NEITHER roster renders
  // — which is what 112-A requires: the Revise Counsel roster is 112-D, and §6
  // forbids any of it appearing early. The panel itself DOES mount in Revise,
  // carrying its conversation, lenses and Bible exactly as on any other page —
  // that is the Counsel hand having content on day one (§4), and it is why only
  // the DESK drawer opens empty.
  const drafting = mode === 'drafting';

  // THE ARMED SELECTION — the whole of the disclosure's "only then", expressed as
  // a mechanism rather than a rule anyone has to remember. It is FROZEN AT THE
  // PRESS, and it has to be: pressing a button collapses the page's own DOM
  // selection, so a send-time read would send nothing at all, or something else
  // the writer never pointed at. Null on every other path, so the wire key is
  // simply absent and asks 1-3 travel byte-identically to how they travelled
  // before this ticket existed.
  const [armedSelection, setArmedSelection] = useState<string | null>(null);
  // Set at the press that armed an over-long stretch, cleared by any press that
  // arms nothing — it describes what is standing ready to travel, so unlike
  // `deltaTruncated` (which describes what just happened) it is set BEFORE the
  // send rather than during it.
  const [selectionTruncated, setSelectionTruncated] = useState(false);
  // The {n} tutorSelectionTruncated names — set alongside selectionTruncated,
  // same lifetime (armed by the press, cleared by any press that arms nothing).
  const [selectionSentWords, setSelectionSentWords] = useState(0);
  const stretch = (selectionText ?? '').trim();
  const hasStretch = stretch.length > 0;

  // Staging must arrive VISIBLY EDITABLE — "cursor in the text, never styled as
  // final" — so the press places a real caret at the end of the staged string.
  // A TICK rather than a watch on `composerText`: pressing the same chip twice
  // stages an identical string, React bails on the identical value, and an effect
  // keyed on the text would silently skip placing the caret exactly then. The
  // effect runs after the DOM already carries the new value, so no timer is
  // needed and none is used (an animation frame here would be a race).
  const [stageTick, setStageTick] = useState(0);
  useEffect(() => {
    if (stageTick === 0) return; // nothing has been staged this mount
    const el = composerRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, [stageTick]);

  // The vanishing law with the dock rider (A15), inherited whole via the
  // SAME mechanism Cascade.tsx already established (an explicit keydown
  // reset, not the ambient chrome-fade class — the ambient system has no
  // per-instance "survives while docked" concept, and the Tutor needs one,
  // same as the cascade's own reach panel/survey). Typing inside the
  // Tutor's OWN chrome (the composer, the disclosure) never counts as "the
  // writer resumed writing" — guarded by the `.wz-tutor-zone` closest()
  // check (the marker class both of this file's own anchors carry), the
  // exact precedent Cascade.tsx's own listener already uses.
  // ON A PAGE THE BACK MENU STAYS (Fable, Dec 25, from the menu review: it shut at her first key and never came back). It does what the Front menu does: it fades with
  // the rest while she types and is there again when she stops. Her own hand still shuts it (the tab, Esc); a Board keeps the older law.
  const stays = back;   // (`back` is a Page's own: a Board's menu is not one)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (showDisclosure) return; // the disclosure has no Escape-dismiss, by design (hb1.1's own UnlockCeremony precedent)
      // a key held for another (Ctrl, before Ctrl + ]) is not typing, and Ctrl + ] shuts this menu itself, below: on a Board, where typing puts the menu away, it shut here and that key opened it again (NOMAD, Dec 25)
      if (e.key === 'Control' || e.key === 'Meta' || e.key === 'Alt' || e.key === 'Shift' || ((e.ctrlKey || e.metaKey) && e.key === ']') || isWalking(e)) return;
      const target = e.target as HTMLElement | null;
      if (e.key === 'Escape' && !e.defaultPrevented && copyHere) { leaveCopy(); return; }
      // Esc closes the drawer from inside it too, unless a control already handled it; focus returns to the PAGE's editor (her caret where it was) when it was in the drawer, the tab when the page has no editor [Tutor §18, bug-list #49]
      if (e.key === 'Escape' && !e.defaultPrevented) {
        const inDrawer = !!target?.closest?.('.wz-tutor-zone') || document.activeElement === document.body;   // (or nowhere: as in Sliver.tsx)
        if (getLinkDock(entry.id)) setLinkDock(entry.id, null);   // Esc leaves a docked reader with the dock [Tutor §19]
        setOpen(false); setDocked(false);
        if (inDrawer && !backToScript()) (document.querySelector<HTMLElement>('.forward-only-editor') ?? document.querySelector<HTMLElement>(".wz-edge-right [aria-pressed='true']") ?? document.querySelector<HTMLElement>('.wz-tutor-grip'))?.focus({ preventScroll: true });
        return;
      }
      if (target?.closest?.('.wz-tutor-zone')) return;
      if (e.key === 'Escape') { setOpen(false); setDocked(false); return; }
      if (docked) return; // a docked panel survives keystrokes
      if (stays) return;
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, docked, showDisclosure, stays, copyHere]);

  // occupy the margin at min(margin, open-w) where a usable panel fits, else overlay at open-w; the paper rect is stable open or closed, so one read plus a resize listener suffices [Tutor §20]
  useLayoutEffect(() => {
    // the board joins the mirror (it narrows to the drawer); a docked link reader is measured like the open drawer, never by the docked CSS clamp [Tutor §21]
    // THE DRAWER ALIGNMENT (Nick, via Fable, Nov 1; the theme mockup's flag only - its drawerEdge.ts sets data-wz2-drawer-edge): closing keeps
    // the open geometry, so the drawer slides back from where it stood and its tab, on its outer edge, travels with it (it snapped to the
    // pre-open width first: 37 px apart at half the close, run 41336050132). The next open measures again.
    if (!open && document.documentElement.hasAttribute('data-wz2-drawer-edge')) return;
    // #144: while it fades the closing drawer keeps its open size and place; it goes back to rest only once gone. (Snapped back at once, it was wider than the
    // room beside the page and was drawn over it.)
    if (!open) {
      let wait = 0;
      const gone = () => { const left = fadeLeftMs('.wz-tutor-panel'); if (left > 0) wait = window.setTimeout(gone, left + 20); else { setPanelWidthPx(null); setPanelOffsetPx(0); } };
      wait = window.setTimeout(gone, 0);
      return () => window.clearTimeout(wait);
    }
    // Undock in the reorg's looks: the list is measured as it was when she opened it (the CSS docked width grew over the Page, its own tabs across the list)
    if (docked && !linkDock && !reorgFor(document.documentElement.getAttribute('data-theme'))) { setPanelWidthPx(null); setPanelOffsetPx(0); return; }
    const measure = () => {
      const stage = tutorStage();
      // PAGE-SIZE - the prose page is PAINTED larger than its column by a transform, so the margin is measured from the painted page itself
      const paper = tutorPaper();
      if (!stage || !paper) { setPanelWidthPx(null); return; }
      // §3b item 4 (reorg/chromeScale.ts): under the reorg's chrome scale the drawer opens k times as wide (its words are k times as large); k is 1 everywhere else
      const ck = chromeK();
      // S2a (the size tables): above 1600, with the redesign on, the open width is the table's menu width (store/pageScale.ts menuWidthFor); PARKED (before S2a): the clamp(320, 34vw, 460) below
      // S2a, equal menus (Fable, Dec 19, 7:01 pm): DeskFrame publishes the one width both menus take (--wz-menu-common), the narrower of the table's and the room each side of the page; where it has not, the table's. PARKED (S2a as first built): the openW below without the published width.
      const published = parseFloat(document.documentElement.style.getPropertyValue('--wz-menu-common'));
      const openW = copyHere ? copyWidthFor(window.innerWidth) : reorgFor(document.documentElement.getAttribute('data-theme')) && !onePanelAt(window.innerWidth) ? (published > 0 ? published : menuWidthFor(window.innerWidth)) : Math.max(320 * ck, Math.min(0.34 * window.innerWidth, 460 * ck)); // --tutor-panel-open-w
      const over = pageKind === 'board' ? parseFloat((stage as HTMLElement).style.getPropertyValue('--board-over')) || 0 : 0;   // a Board's Back may run past the stage into the window (board/useBoardBox.ts)
      // S2a: above 1600 with the redesign on, the room beside the page runs to the window's edge, not only to the stage's (the stage stops at 1720 wide)
      const wideMenus = reorgFor(document.documentElement.getAttribute('data-theme')) && !onePanelAt(window.innerWidth) && (pageKind === 'prose' || pageKind === 'screenplay');   // a script's sheet is an ordinary Page's width now (Fable, Dec 22), so its menus stand as a prose Page's do
      const stageMargin = stage.getBoundingClientRect().right + over - paper.getBoundingClientRect().right;   // to the stage's edge: where the panel's own container ends, so its offset is read from here
      const geoMargin = wideMenus ? Math.max(stageMargin, document.documentElement.clientWidth + over - paper.getBoundingClientRect().right) : stageMargin;
      // a drawer narrows to fit beside the page down to DRAWER_MIN before it overlays; where it fits, tab and panel are anchored to the page's right edge, so the tab never moves [Tutor §22]
      // #138: on a writing page at 1600 and narrower the page yields to the open drawer (DeskFrame), and the drawer takes ALL the room beside it, never over the page.
      // (Wider windows, the zoom, Boards and the other surfaces keep their older measure.)
      const beside = pageKind === 'prose' && onePanelAt(window.innerWidth) && !liveQuery('.mode-pagecol[data-zoom="true"]');
      const tab = pageKind === 'board' ? (edgeHere(document.documentElement.getAttribute('data-theme')) ? 0 : TUTOR_TAB_PX) : menuLane(document.documentElement.getAttribute('data-theme'));   // the Edge's icons stand between the Page and the menu (store/pageEdge.ts)
      // under 1100 with no room beside the page (DeskFrame's data-over) the menu lies over it at its open width, never squeezed
      // at a middle size it keeps its own narrow width and lies over the Page's margin: DeskFrame slides the sheet so her words stand clear of it (pageScale.ts middleYieldFor)
      if ((beside || (pageKind === 'screenplay' && onePanelAt(window.innerWidth) && !liveQuery('.mode-pagecol[data-zoom="true"]'))) && middleAt(window.innerWidth)) {
        const w = Math.round(320 * ck);
        setPanelWidthPx(w);
        setPanelOffsetPx(stage.hasAttribute('data-back-at-window') ? Math.round(stage.getBoundingClientRect().right - document.documentElement.clientWidth) : Math.max(0, Math.round(geoMargin - tab - w)));
      } else if (!stage.getAttribute('data-over')?.includes('r') && (beside || geoMargin >= DRAWER_MIN)) {
        const drawerW = beside ? Math.max(geoMargin, tab + DRAWER_MIN) : Math.min(geoMargin - (copyHere && wideMenus ? COPY_MARGIN : 0), tab + openW);
        setPanelWidthPx(beside ? Math.floor(drawerW - tab) : Math.round(drawerW - tab));   // beside the page, never a rounded pixel onto it
        setPanelOffsetPx(wideMenus ? Math.round(stageMargin - drawerW) : Math.max(0, Math.round(geoMargin - drawerW)));   // S2a: past the stage's edge the panel runs out of its container by a negative margin
      } else {
        setPanelWidthPx(Math.round(openW));
        setPanelOffsetPx(0);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('wz-zoom-changed', measure);   // PAGE-SIZE - the painted page's edge moves when the zoom toggles
    document.addEventListener('wz-board-moved', measure);    // the board narrows after the drawer opens [Tutor §23]
    window.addEventListener('wz-chrome-scale', measure);     // §3b item 4: the chrome scale arrived or changed
    window.addEventListener('wz-menu-common', measure);      // S2a: DeskFrame published a new width for both menus
    return () => { window.removeEventListener('wz-menu-common', measure); window.removeEventListener('resize', measure); document.removeEventListener('wz-zoom-changed', measure); document.removeEventListener('wz-board-moved', measure); window.removeEventListener('wz-chrome-scale', measure); };
  }, [open, docked, pageKind, linkDock, copyHere]);

  // on a writing surface the tab never moves (the CSS formula places it); the board narrows beside the drawer too, so this effect is inert, kept as the record of the move [Tutor §24]
  useEffect(() => {
    // THE FLUX CORRIDOR (Wire In is the Typewriter zoom; the reorg's Back menu keeps its opener there, spec section 5): the page's half is widened, so the CSS formula's grip lands inside the opened panel; it is measured from the panel here, as a board's is
    if (!open || (pageKind !== 'board' && !back) || (pageKind === 'board' && BOARD_TAB_RIDES_EDGE)) { setGripLeftPx(null); return; }
    const GRIP_GUTTER_PX = 16;
    const GRIP_WIDTH_PX = 16; // .wz-tutor-grip{ width:16px }
    const measure = () => {
      const stage = tutorStage();
      const panel = document.querySelector('.wz-tutor-panel');
      if (!stage || !panel || (pageKind !== 'board' && !document.documentElement.hasAttribute('data-flux3-jacked'))) { setGripLeftPx(null); return; }
      const stageRect = stage.getBoundingClientRect();
      const panelRect = panel.getBoundingClientRect();
      setGripLeftPx(Math.round(panelRect.left - GRIP_GUTTER_PX - GRIP_WIDTH_PX - stageRect.left));
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('wz-zoom-changed', measure);   // PAGE-SIZE - the painted page's edge moves when the zoom toggles
    return () => { window.removeEventListener('resize', measure); document.removeEventListener('wz-zoom-changed', measure); };
  }, [open, docked, pageKind, panelWidthPx, back, sprint]);

  // #139: on a Flux Board the menu lies over the Board, so its tab goes to the panel's inner side (after the effect above, which leaves a board's tab on its edge)
  useEffect(() => {
    if (!inward || !open) return;
    const measure = () => {
      const stage = tutorStage();
      const panel = document.querySelector('.wz-tutor-panel');
      if (stage && panel) setGripLeftPx(Math.round(panel.getBoundingClientRect().left - 16 - stage.getBoundingClientRect().left));
    };
    measure();
    window.addEventListener('resize', measure);
    document.addEventListener('wz-board-moved', measure);
    return () => { window.removeEventListener('resize', measure); document.removeEventListener('wz-board-moved', measure); setGripLeftPx(null); };
  }, [open, docked, inward, panelWidthPx]);

  // the disclosure modal no longer opens (its text sits behind a "?" by the Ask box); showDisclosure stays declared and is never set, so the guards that read it are dormant [Tutor §25]
  const handleGripClick = () => {
    if (copyHere) { leaveCopy(); return; }
    if (docked) { if (linkDock) setLinkDock(entry.id, null); setDocked(false); return; } // reopening the grip while docked restores the panel; a docked reader is left with it [Tutor §26]
    if (searching && open) { closeSearch(); return; }
    // THE EDGE: opened for the first time on this Page, it opens on the menu last used on this side, Plan to begin with (store/pageEdge.ts)
    if (!open && !openedHere.current && back && edgeHere(tutorTheme) && !searching) setRightTab(lastMenu('right') as RightTab | 'plan' | 'export');
    if (!open && !openedHere.current && pageKind === 'board' && edgeHere(tutorTheme) && !searching) setRightTab(lastMenu('right') === RIGHT_TABS[0] ? RIGHT_TABS[0] : RIGHT_TABS[1]);   // a Board has Bring In and Feedback: Bring In to begin with
    setOpen((o) => !o);
  };
  const openedHere = useRef(false);
  useEffect(() => { if (!open || searching || !(back || (pageKind === 'board' && edgeHere(tutorTheme)))) return; openedHere.current = true; noteLastMenu('right', rightTab); }, [open, back, searching, rightTab]);

  // Ctrl + ] in every look, as Ctrl + [ opens and shuts the Front menu (Sliver.tsx; Fable, Dec 25: piece A); Nomad's own is nomad/keys.ts's
  const byKey = useRef(handleGripClick);
  byKey.current = handleGripClick;
  useEffect(() => {
    if (!edgeHere(tutorTheme)) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key !== ']' || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (!wired && !menusAway()) byKey.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tutorTheme, wired]);

  const handleDockButton = () => {
    if (docked) { setDocked(false); setOpen(false); return; } // the docked panel's own explicit close
    if (availableTutorMargin() >= DOCK_FLOOR_PX) { setDocked(true); return; }
    setOpen(false); // the dock affordance is unavailable below the floor — a plain close instead
  };

  // TU5 S3 — the writer's own Bible edits. These handlers ONLY ever call the
  // writer-authored store functions (addFact/editFact/deleteFact) — never
  // anything that could place a byte on a page. A13 holds structurally: no
  // editorRef, no setText, nothing outside the store; the Tutor never calls
  // any of these — they fire only on the writer's own click/Enter.
  const addBibleFact = () => {
    if (!entry.projectId) return;
    const text = bibleInput.trim();
    if (!text) return;
    addFact(entry.projectId, text);
    setBibleInput('');
  };
  const startBibleEdit = (f: Fact) => { setBibleEditingId(f.id); setBibleEditText(f.text); };
  const cancelBibleEdit = () => { setBibleEditingId(null); setBibleEditText(''); };
  const commitBibleEdit = (id: string) => {
    if (!entry.projectId) return;
    const text = bibleEditText.trim();
    if (text) editFact(entry.projectId, id, text);
    setBibleEditingId(null);
    setBibleEditText('');
  };
  const removeBibleFact = (id: string) => {
    if (!entry.projectId) return;
    deleteFact(entry.projectId, id);
    if (bibleEditingId === id) cancelBibleEdit();
  };

  // --- S3/S4 — lenses + nudges, DERIVED, computed only while the panel is
  // actually visible (never on every keystroke while closed — the parent
  // host re-renders this component on every keystroke via its own `text`
  // state, so gating the heavier computations here is what keeps an idle
  // Tutor cheap). Nothing here is ever written back to storage.
  const panelVisible = open;
  // TU2 S4 — "Lenses on a Board should scope to the board's members where
  // meaningful" (the brief's own words). Of the three lenses, only
  // Consistency takes a multi-page SCOPE at all (Structure/Fragments each
  // compute facts about `entry` itself, or scan every entry app-wide by
  // recency/tag — neither reads a project's binder, so neither has a
  // "binder vs. board" distinction to make). The reasonable reading,
  // disclosed: a Board's own binder-wide scope (every OTHER page in the
  // same project) is the wrong default here — a board is a curated
  // grouping, and a name repeated across its own pinned members is exactly
  // the kind of thing Consistency exists to catch, while pulling in the
  // whole project binder would dilute that with pages the board's own
  // membership deliberately excludes. `page-pin` boxes (Box.entryId) ARE
  // the board's membership roster (AB4 S2's own definition); read those
  // entries' texts live (never cached/stored) instead of the binder when
  // `pageKind === 'board'`. A pin to a since-deleted entry (`getJournalEntry`
  // returning undefined) is filtered out rather than crashing — the same
  // tolerance BoardPinBox itself already extends to a missing referent.
  const consistencyScope = panelVisible
    ? (pageKind === 'board'
        ? [pageText, ...liveBoxes(entry.boxes)
            .filter((b) => b.kind === 'page-pin' && b.entryId)
            .map((b) => getJournalEntry(b.entryId!)?.text)
            .filter((t): t is string => t != null)]
        : entry.projectId
          ? [pageText, ...getBinderPages(entry.projectId).filter((p) => p.id !== entry.id).map((p) => p.text)]
          : [pageText])
    : [];
  const consistencyObservations = panelVisible ? computeConsistencyObservations(consistencyScope) : [];
  const structure = panelVisible ? computeStructureFacts(entry, project) : null;
  const fragments = panelVisible ? computeFragmentItems(entry) : [];
  // FX12 S1 — the nudge-generation engine sleeps entire: computeNudges is no longer
  // called here (its only call site), so no computation and no injection happen. The
  // engine (store/tutorNudges.ts) and its data are left dormant, untouched.

  // --- S5 — the conversation. Read fresh off the record every render (the
  // App.tsx force-render-on-any-write subscription already covers this —
  // appendTutorMessage's own saveJournalEntry call is what triggers it).
  const liveEntry = panelVisible ? peekJournalEntry(entry.id) : null;   // a look, never a copy: this draws on every key when her marks move
  // THE AI'S HISTORY (Nick, Dec 1, 3:26 pm; Fable, Dec 2, 5:03 am): what is KEPT on the Page (formal feedback, marked) plus this visit's general talk, held in memory and never written (store/tutorTalk.ts), in the order it happened
  useSyncExternalStore(subscribeTalk, talkVersion);
  const keptMessages = liveEntry?.tutor?.messages ?? entry.tutor?.messages ?? [];
  const thread = threadOf(keptMessages, entry.id);
  const messages: DisplayMessage[] = thread.map((m) => ({ id: m.id, role: m.role, text: m.text, kind: m.kind }));
  // a Page's general talk goes when she leaves it
  useEffect(() => () => clearTalk(entry.id), [entry.id]);

  // TU2 S5 — shows one meter line, replacing whatever line (if any) is
  // still showing, and restarts its own fade/removal clock from zero. Both
  // timeouts are re-armed from scratch on every call (the stale ones are
  // cleared first) so a second reply arriving mid-fade doesn't race its own
  // removal against the new line's — only ever one pair of timers live at
  // once, matching this component's own single-flight `sending` gate.
  const showMeterLine = (text: string) => {
    if (meterFadeTimeoutRef.current !== null) window.clearTimeout(meterFadeTimeoutRef.current);
    if (meterRemoveTimeoutRef.current !== null) window.clearTimeout(meterRemoveTimeoutRef.current);
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMeterState({ text, fading: false });
    if (!reduce) {
      meterFadeTimeoutRef.current = window.setTimeout(() => {
        setMeterState((s) => (s ? { ...s, fading: true } : s));
      }, METER_VISIBLE_MS);
    }
    // Unconditional: fires whether or not the fade timeout above was even
    // armed, which is exactly the "actually schedule/remove it" behavior
    // reduced-motion still needs — see METER_VISIBLE_MS's own comment.
    meterRemoveTimeoutRef.current = window.setTimeout(() => setMeterState(null), METER_TOTAL_MS);
  };

  // Both timers are per-MOUNT, not per-render — cleared on unmount only
  // (an empty dependency array), the same reason `showMeterLine` clears its
  // own stale pair on every call rather than relying on a per-effect
  // cleanup: this component can navigate away (a real route change unmounts
  // it, per this file's own header comment on why the session total lives
  // in tutorMeter.ts's module scope, not here) mid-fade, and a bare
  // `setTimeout` with no cleanup would otherwise fire `setState` on an
  // already-unmounted instance.
  useEffect(() => () => {
    if (meterFadeTimeoutRef.current !== null) window.clearTimeout(meterFadeTimeoutRef.current);
    if (meterRemoveTimeoutRef.current !== null) window.clearTimeout(meterRemoveTimeoutRef.current);
  }, []);

  // the composer takes focus when the panel opens in Free Write (blank space with a cursor); preventScroll, and held off while the disclosure is up [Tutor §27]
  useEffect(() => {
    if (!open || !freeWrite || showDisclosure || sprint) return;   // SPRINT has no composer: the command-line default retires
    composerRef.current?.focus({ preventScroll: true });
  }, [open, freeWrite, showDisclosure, sprint]);

  // the refill: an ask's draws reset after 100 words written on this page since its third draw (HB1's monotone count, which never goes backwards under forward lock); the standing draw survives a refill [Tutor §28]
  useEffect(() => {
    const refilled: FreeWritePresetId[] = [];
    for (const p of FREE_WRITE_PRESETS) {
      const anchor = spentAnchorRef.current[p.id];
      if (anchor !== null && pageWords - anchor >= REFILL_WORDS) {
        spentAnchorRef.current[p.id] = null;
        refilled.push(p.id);
      }
    }
    if (refilled.length === 0) return;
    setDrawCounts((c) => {
      const next = { ...c };
      for (const id of refilled) next[id] = 0;
      return next;
    });
    setRefillNote((n) => (n !== null && refilled.includes(n) ? null : n));
  }, [pageWords]);

  // ITEM 84, THE DECK PHASE — THE PRESS. The whole of the deck law lives in
  // these few lines, and what matters most is what is NOT here: no fetch, no
  // await, no apiTutorChat, nothing asynchronous at all. The draw is a
  // synchronous read of a frozen local array, so "this press sent nothing" is a
  // structural fact rather than a promise — a model-composed line could not be
  // a member of the pool the harness checks against.
  //
  // THE BUTTON LAW (lock record §10): "a counsel's button names what its own
  // press sends." This press sends NOTHING, which is why this phase needs no
  // disclosure gate and no carve-out sentence — and why the harness asserts
  // zero network calls on press. That assertion IS this phase's disclosure
  // obligation, discharged by proof rather than by prose.
  const pressPreset = (id: FreeWritePresetId) => {
    if (!prompting) return;
    const used = drawCounts[id];
    // a spent ask answers a fourth press with a note, which is why the button is never `disabled` [Tutor §29]
    if (used >= DRAW_CEILING) { setRefillNote(id); return; }
    const pool = FREE_WRITE_POOLS[id];
    const recent = recentDrawsRef.current[id];
    const text = drawFrom(pool, recent);
    recent.push(text);
    if (recent.length > recentMemoryFor(pool)) recent.shift();
    // The anchor is stamped on the THIRD draw only — the hundred words are
    // counted from the moment the ask was spent, not from each draw.
    if (used + 1 >= DRAW_CEILING) spentAnchorRef.current[id] = pageWords;
    setDraw({ preset: id, text });          // REPLACES — never appends
    setDrawCounts((c) => ({ ...c, [id]: c[id] + 1 }));
    setRefillNote(null);                    // a real draw answers any standing note
  };

  // SPRINT'S PROMPT FROM THE CONSULTANT (FIX's queue item 6; behind ?sprint=consultant, default OFF: the deck press above is what ships for Monday and stays untouched). The press asks the server for ONE prompt under the strict rules
  // (server/tutor.ts POST /tutor/sprint-prompt): the body is exactly { seen: [the last prompts shown] }, nothing of her page. The ceiling is the deck's. Any failure answers from the local deck, so a press always answers. A press in flight
  // is ignored (busy), so one press is one request.
  const [agreeAsked, setAgreeAsked] = useState(false);   // she has tried to send and has not agreed yet (components/TutorAgree.tsx)
  const [sprintBusy, setSprintBusy] = useState(false);
  const sprintBusyRef = useRef(false);
  const sprintSeenRef = useRef<string[]>([]);
  const writerConsultant = useWritingSettings().consultant;
  const consultantOn = SPRINT_CONSULTANT && writerConsultant && !noAi;   // the build has it AND the writer has not turned it off: only then does a press leave the page
  const pressSprint = () => {
    if (!consultantOn) { pressPreset('writingPrompt'); return; }
    if (!prompting || sprintBusyRef.current) return;
    const used = drawCounts.writingPrompt;
    if (used >= DRAW_CEILING) { setRefillNote('writingPrompt'); return; }   // the spent ask answers with its note and makes no request
    if (!getTutorDisclosureSeen()) { setAgreeAsked(true); return; }   // nothing is sent before "I Agree"
    sprintBusyRef.current = true;
    setSprintBusy(true);
    void apiSprintPrompt(sprintSeenRef.current.slice(-3)).then((text) => {
      sprintBusyRef.current = false;
      setSprintBusy(false);
      if (!text) { pressPreset('writingPrompt'); return; }   // offline, an error, "not configured", a daily limit: the local deck answers
      sprintSeenRef.current = [...sprintSeenRef.current, text].slice(-3);
      if (used + 1 >= DRAW_CEILING) spentAnchorRef.current.writingPrompt = pageWords;
      setDraw({ preset: 'writingPrompt', text });          // REPLACES - never appends
      setDrawCounts((c) => ({ ...c, writingPrompt: c.writingPrompt + 1 }));
      setRefillNote(null);
    });
  };

  // #148 - the prompt button beside Wire In's X (flux3/FluxJackedHints.tsx) is this same press; the one prompt stands in a small card of its own, since Wire In draws no menu
  const [card, setCard] = useState(false);
  const promptPress = useRef(pressSprint);
  promptPress.current = pressSprint;
  useEffect(() => {
    if (!wired) { setCard(false); return undefined; }
    const onAsk = () => { setCard(true); promptPress.current(); };
    window.addEventListener(WIRE_PROMPT_EVENT, onAsk);
    return () => window.removeEventListener(WIRE_PROMPT_EVENT, onAsk);
  }, [wired]);
  const cardText = draw && draw.preset === 'writingPrompt' ? draw.text : null;
  const promptCard = wired && card && typeof document !== 'undefined' ? createPortal(
    <div className="flux3-prompt-card" data-flux3-prompt-card="" role="status" aria-live="polite" aria-busy={sprintBusy ? 'true' : undefined}>
      <div className="flux3-prompt-body">
        {agreeAsked && !getTutorDisclosureSeen()
          // a prompt sends nothing of her page, and the card says so above the notice, whose words are its own (Fable, Dec 25, 9:44 pm)
          ? <><p data-prompt-travels="" style={{ marginBottom: 8 }}>{t('reorgSprintTravels')}</p><TutorAgree asked onAgree={() => setCard(false)} /></>
          : <p data-prompt-text="">{refillNote === 'writingPrompt' ? t('tutorFreeWriteRefill') : cardText ?? '\u2026'}</p>}
        {consultantOn && <MadeByAi />}
      </div>
      <button type="button" data-prompt-close="" aria-label={t('tutorClose')} title={t('tutorClose')} onMouseDown={(e) => e.preventDefault()} onClick={() => setCard(false)}>{'\u00d7'}</button>
    </div>,
    document.body,
  ) : null;

  // ITEM 84, THE DRAFT ROSTER — THE PRESS. Staging, not sending: the ask lands in
  // the composer as ordinary editable text and NOTHING goes on the wire. As with
  // the deck phase's own press, what matters most is what is NOT here — no fetch,
  // no await, nothing asynchronous at all — so "this press sent nothing" is a
  // structural fact rather than a promise. The writer edits if they wish and
  // presses Send, which is the existing, unchanged send path. No auto-send exists
  // anywhere in this feature, ask 4 included.
  //
  // THE BUTTON LAW (lock record §10): "a counsel's button names what its own press
  // sends", and consent is PER-PRESS. That is why the else-branch below clears the
  // arm rather than leaving it: ask 1's button names no selection, so ask 1's press
  // must not inherit ask 4's payload. One chip cannot consent for another's wire,
  // and here that is a line of code rather than a paragraph of intent.
  // a lens prompt STAGES its words in the composer as ordinary editable text and sends nothing, in BUILD and in EDIT; like ask 1's press it names no selection, so any armed one is cleared
  const pressLens = (text: string, lens?: string) => {
    armedFormalRef.current = lens ?? 'lens';
    setArmedSelection(null);
    setSelectionTruncated(false);
    setSelectionSentWords(0);
    setComposerText(text);
    setStageTick((n) => n + 1);
  };
  // Analyze My Project's "Ask": HER question, laid in the composer unsent, exactly as if she had typed it there (no lens is armed and no selection rides with it)
  const stageOwn = (text: string) => {
    armedFormalRef.current = null;
    setArmedSelection(null);
    setSelectionTruncated(false);
    setSelectionSentWords(0);
    setComposerText(text);
    setStageTick((n) => n + 1);
  };
  const pressAsk = (ask: typeof DRAFT_ASKS[number]) => {
    if (!drafting) return;
    armedFormalRef.current = ask.id;
    const text = t(ask.term);
    if (ask.sendsSelection) {
      // The chip is `disabled` without a stretch; this is the belt to that brace.
      if (!hasStretch) return;
      const capped = capSelection(stretch, pageText);
      setArmedSelection(capped.text);       // FROZEN — see the state's own note
      setSelectionTruncated(capped.truncated);
      setSelectionSentWords(capped.wordsSent);
    } else {
      setArmedSelection(null);
      setSelectionTruncated(false);
      setSelectionSentWords(0);
    }
    setComposerText(text);                  // REPLACES — the composer stages one ask
    setStageTick((n) => n + 1);
  };

  // W3 / W11a - a step's "more" (components/StepHelp.tsx) STAGES an ask here: the drawer opens on the Tutor tab and the ask lands in the composer as ordinary editable text,
  // caret at the end - the same arrival as a roster chip's press. It is staging and nothing else: no fetch, no await, no auto-send. Like ask 1's press it names no selection, so any
  // armed one is cleared (one chip cannot consent for another's wire).
  useEffect(() => {
    const onStage = (e: Event) => {
      const text = (e as CustomEvent<{ text?: string }>).detail?.text;
      if (!text || noAiRef.current) return;   // No AI: a staged ask finds no door
      setRightTab('tutor');
      setOpen(true);
      setArmedSelection(null);
      setSelectionTruncated(false);
      setSelectionSentWords(0);
      setComposerText(text);
      setStageTick((n) => n + 1);
    };
    window.addEventListener(TUTOR_STAGE_EVENT, onStage);
    return () => window.removeEventListener(TUTOR_STAGE_EVENT, onStage);
  }, []);

  // where a message goes: formal feedback is KEPT on the Page's record, everything else is held in memory for this visit (store/tutorTalk.ts)
  const say = (m: TutorMessage): void => { routeMessage(m, { keep: (k) => appendTutorMessage(entry.id, k), hold: (h) => holdTalk(entry.id, h) }); };
  // she deletes kept feedback: the ask and its reply go together
  const deleteKept = (id: string): void => removeTutorMessages(entry.id, exchangeIds(keptMessages, id));
  // she saves this talk, as plain text, into a thing of her own (her press, nothing automatic)
  const saveTalk = (to: 'plan' | 'source'): void => {
    const text = exchangeText(thread, { writer: t('tutorYouName'), tutor: t('tutorTitle').replace(/^The\s+/i, '') });
    const done = to === 'plan' ? saveTalkToPlan(entry.id, text) : saveTalkToSources(entry.id, text);
    setSavedNote(done);
  };

  // a press that is no longer in the composer (she cleared it) marks nothing
  useEffect(() => { if (!composerText.trim()) armedFormalRef.current = null; }, [composerText]);

  const send = async (ready?: string) => {
    const text = (ready ?? composerText).trim();
    if (!text || sending) return;
    setLostOn(asksWhereItWent(text) ? entry.id : null);   // read here, on this device: a new blank page may be where she asks it, and what is sent is unchanged
    // an unborn surface refuses a send out loud and keeps the composer's text: a chat message must not birth the row [Tutor §30]
    if (isUnborn(entry.id)) { setStatus('unborn'); return; }
    if (!getTutorDisclosureSeen()) { if (ready) setComposerText(ready); setAgreeAsked(true); return; }   // nothing is sent before "I Agree"; her words stay in the box
    if (ready) { armedFormalRef.current = 'ready'; setArmedSelection(null); setSelectionTruncated(false); setSelectionSentWords(0); }   // a ready question is formal feedback, kept with the Page
    setComposerText('');
    setStatus('idle');
    setReadSaid(null);
    // ITEM 84, TD4 — THE ARMED SELECTION IS CONSUMED HERE, and cleared in the same
    // breath it is read. "Only then" means one press, one send: a second send
    // cannot re-carry a stretch the writer pressed for once, and a failed send
    // does not leave the wire armed behind it. Read into a local first for the
    // same reason `composerText` is — the state clear below must not race the
    // request that is about to be assembled from it.
    const selection = armedSelection;
    setArmedSelection(null);
    const formal = armedFormalRef.current;   // one press, one send: consumed here
    armedFormalRef.current = null;
    // TU2 S2 — read the cursor BEFORE this send's own appendTutorMessage
    // call below (which, via its lastRead-preserving spread, wouldn't
    // disturb it anyway — but reading it first keeps the delta's
    // provenance obviously tied to "what the Tutor had read as of the
    // moment the writer hit send," not an incidental side effect of
    // append ordering).
    const lastRead = visitCursor(entry.id) ?? getJournalEntry(entry.id)?.tutor?.lastRead;   // this visit's cursor first (general talk keeps no thread), else the kept thread's
    const { delta, truncated } = assembleTutorDelta(pageText, lastRead);
    const read = whatWasRead({ delta, truncated }, !lastRead, !!selection);
    // the standing draw commits into the thread here, just ahead of the writer's message, so the model sees the spur it answers; a send does not refill the deck [Tutor §31]
    if (draw) {
      say({ id: generateId(), role: 'tutor', text: draw.text, at: new Date().toISOString() });
      setDraw(null);
    }
    const writerMsg: TutorMessage = { id: generateId(), role: 'writer' as const, text, at: new Date().toISOString(), ...(formal ? { kind: 'feedback' as const, lens: formal } : {}) };
    // her question, sent again because no answer came (it is back in the box): it stands in the thread once
    const before = threadOf(getJournalEntry(entry.id)?.tutor?.messages, entry.id), last = before[before.length - 1];
    if (!(last?.role === 'writer' && last.text === text)) say(writerMsg);
    setSending(true);
    // send only the most recent messages within the server's cap, ending with the writer's; the stored thread is untouched [Tutor §32]
    const fullHistory = threadOf(getJournalEntry(entry.id)?.tutor?.messages, entry.id);
    const history = capTutorHistory(fullHistory).map((m) => ({ role: m.role, text: m.text }));
    // TU5 S4 — assemble the Bible at send time only (never ambiently): read the
    // project's saved facts fresh and join them; absent when there are none, so
    // JSON.stringify drops the key and the wire stays byte-free of any bible.
    const bible = entry.projectId ? assembleBible(getBibleFacts(entry.projectId)) : null;
    // ITEM 84, TD4 — `selection` is the ONE key this ticket adds, and it is absent
    // (never an empty string) unless the chip whose own words name it was the
    // press that staged this ask. `pageText` is not passed and never becomes a
    // key: it stays a render prop, per the lock record's own wire precision.
    const args = { history, delta: delta ?? undefined, bible: bible ?? undefined, selection: selection ?? undefined, formal: formal ?? undefined };
    // ITEM word-diet — the EXACT request just assembled, kept for "Try
    // again" (tutorConversationError's own new button): a retry replays
    // this SAME call rather than re-reading armedSelection/re-assembling
    // the delta against `lastRead`, both of which the lines above already
    // consumed/advanced past — re-deriving them on retry would silently
    // send a DIFFERENT, smaller request than the one that actually failed.
    // (`read` is for the line under the answer alone: it is never sent)
    lastSendArgsRef.current = { ...args, read };
    await attemptSend({ ...args, read });
  };

  // which Page's Feedback is in front of her now ('' for none: it is shut, another tab stands there, or she has left the Page, with an answer still on its way, say); that moment is kept (store/feedbackSeen.ts)
  const inFront = useRef(''), answered = newestAnswer(keptMessages);
  useEffect(() => { if (!open || rightTab !== 'tutor') return undefined; inFront.current = entry.id; answerSeen(entry.id); feedbackOpenOn(entry.id); return () => { inFront.current = ''; }; }, [open, rightTab, entry.id, answered]);
  const attemptSend = async (args: { history: { role: 'writer' | 'tutor'; text: string }[]; delta?: string; bible?: string; selection?: string; formal?: string; read: ReadSaid | null }) => {
    if (inFront.current === entry.id) feedbackOpenOn(entry.id);   // (a Page that was not made yet when Feedback opened is by now)
    setSending(true);
    const result = await apiTutorChat(args.history, args.delta, args.bible, args.selection);
    setSending(false);
    const asked = args.history[args.history.length - 1];
    // nothing came in the time: Try again, and her question back in the box (where she has typed nothing else, and picked no words that a fresh send would leave behind)
    if (!result.ok) { setStatus('error'); if (result.gaveUp && !args.selection && asked?.role === 'writer') setComposerText((c) => c || asked.text); return; }
    if (!result.configured) { setStatus('offline'); return; }
    setComposerText((c) => (c === asked?.text ? '' : c));
    setReadSaid(args.read && { ...args.read, on: entry.id });
    if (result.reply) {
      say({ id: generateId(), role: 'tutor', text: result.reply, at: new Date().toISOString(), ...(args.formal ? { kind: 'feedback' as const, lens: args.formal } : {}) });
      if (inFront.current !== entry.id) answerCame(entry.id);   // it came while this Page's Feedback was not in front of her: her Project's pin says so (nomad/PinCircles.tsx)
      // A11Y AUDIT A8 — the one and only place this fires: a genuine new
      // reply, received. A repeated identical reply (an edge case, not a
      // real one today) would not re-announce from React state alone
      // (same string, no change) — acceptable, since "the same answer
      // again" announced twice is not what "each new reply" asks for either.
      setReplyAnnouncement(result.reply);
      // Cursor advances to the page's current length ONLY here — a
      // successful reply received — never on the offline/error branches
      // above, and never pre-emptively before the call. `pageText` is
      // this render's own live prop, the same value `assembleTutorDelta`
      // just read from above.
      advanceTutorCursor(entry.id, pageText.length);   // a no-op unless the Page keeps a thread
      setVisitCursor(entry.id, pageText.length);
      // TU2 S5 — the session meter. `result.usage`/`result.model` are only
      // ever set on tutor.ts's own success branch (see api.ts's own
      // comment), so this is naturally absent on the offline/error paths
      // above — nothing to meter when no model call actually completed,
      // same reasoning as the cursor advance just above it.
      if (result.usage) {
        const { inputTokens, outputTokens } = result.usage;
        const totalTokens = inputTokens + outputTokens;
        const tokensStr = `${totalTokens.toLocaleString()} ${t('tutorMeterTokensUnit')}`;
        // `estimateTurnCostUSD` returns null for any model absent from the
        // cost table (store/tutorCostEstimates.ts) — deepseek-v4-pro,
        // anything TU6's later BYO-keys seam ever points this route at, or
        // simply an env override this build's table hasn't heard of. That
        // null is the brief's own "unknown provider" case: tokens only,
        // never an invented dollar figure.
        const turnCostUSD = result.model ? estimateTurnCostUSD(result.model, inputTokens, outputTokens) : null;
        const line = turnCostUSD === null
          ? `${t('tutorMeterTokensOnly')} ${tokensStr}`
          : `${t('tutorMeterTurnCost')} ${tokensStr}, ${formatEstimatedUSD(turnCostUSD)} · ${t('tutorMeterSessionTotal')} ${formatEstimatedUSD(addTutorSessionCost(turnCostUSD))}`;
        showMeterLine(line);
      }
    }
  };

  // the right drawer's tab row: TUTOR | the theme's links word (from the lexicon); its "?" is the shared HelpButton [Tutor §33]
  // A BOARD'S ROW SAYS WHAT A PAGE'S SAYS (Fable, Dec 22: "Since Dec 9 that tab is Notes"): Notes, then Feedback. A Board with the new Back menu only; otherwise the row is as it was.
  const boardBack = pageKind === 'board' && reorgFor(tutorTheme) && themeHas('back', tutorTheme);
  const linksWord = boardBack ? t('drawerPlaceNotes') : t('drawerLinks');
  // the row's read-aloud name and the Notes tab's "?" say what the new row says (Fable, Dec 22); a Page's Back has the same Notes, so its "?" says the same
  const rowName = boardBack ? t('drawerBoardTabsLabel') : t('drawerRightTabsLabel');
  const notesHelp = back || boardBack
    ? <HelpButton helpKey="helpGathered" subjectLabel={t('drawerPlaceNotes')} />
    : <HelpButton helpKey="helpGrafts" subjectLabel={t('drawerLinks')} />;
  const notesFirst = <T extends { id: string }>(items: T[]): T[] => (boardBack ? [...items].sort((a, b) => Number(b.id === RIGHT_TABS[1]) - Number(a.id === RIGHT_TABS[1])) : items);
  const arborRightTabs: DrawerTabsConfig<RightTab | 'board'> | undefined = arbor2 ? {
    items: notesFirst([{ id: RIGHT_TABS[0], label: t('tutorTabTutor') }, { id: RIGHT_TABS[1], label: linksWord, mark: phoneMark }, { id: 'board', label: t('railBoard') }]).filter((tab) => !(noTutorTab && tab.id === RIGHT_TABS[0]) && !(boardBack && tab.id === 'board')) as DrawerTabsConfig<RightTab | 'board'>['items'],   // the new Back has no third tab (Fable, Dec 22): what it listed is in Notes
    // ARBOR v2 MOCKUP r18 (the Wrizors, Nov 4: a stray "?" stood in the room beside the GRAFTS folder tab): the Grafts "?" is drawn on the Grafts
    // pane's own first row instead (ConnectionsDrawerPanel's `help`), inside the drawer
    value: rightTab === 'links' && arborBoard ? 'board' : (rightTab === 'plan' || rightTab === 'export' ? (noTutorTab ? RIGHT_TABS[1] : RIGHT_TABS[0]) : rightTab),
    onChange: (v: RightTab | 'board') => { setArborBoard(v === 'board'); setRightTab(v === 'board' ? 'links' : v); },
    onPress: (v: RightTab | 'board') => { leaveDock(); setArborBoard(v === 'board'); setRightTab(v === 'board' ? 'links' : v); },
    label: rowName,
  } : undefined;
  // A PRESS ON A TAB SHOWS THAT TAB (a dissertation walk, Dec 26: with a source's Card docked, Feedback's tab lit and the Card stayed, so there was no Ask box to type in)
  function leaveDock(): void { if (linkDock && docked) { closeLinkDock(); setDocked(false); } }
  function pickRightTab(id: RightTab | 'plan' | 'export'): void { leaveDock(); setRightTab(id); }
  const rightTabs: DrawerTabsConfig<RightTab | 'plan' | 'export'> = back ? {
    items: [{ id: 'plan' as const, label: tabWordFor(menuTypeOf(entry.id), 'plan') ?? t('reorgBackPlan'), locked: sprint, lockedNote: 'wz-sprint-note' }, { id: RIGHT_TABS[1], label: tabWordFor(menuTypeOf(entry.id), 'gathered') ?? t('drawerPlaceNotes'), mark: phoneMark, locked: sprint, lockedNote: 'wz-sprint-note' }, { id: RIGHT_TABS[0], label: t('tutorTabTutor') }, ...(exportTab ? [{ id: 'export' as const, label: t('reorgBackExport') }] : [])].filter((tab) => (!inJournal || tab.id === RIGHT_TABS[0]) && !(noTutorTab && tab.id === RIGHT_TABS[0])),   // the Journal: Feedback only, so SideDrawer draws no tab row (never a single lonely tab)
    value: rightTab,
    onChange: setRightTab,
    onPress: pickRightTab,
    label: t('reorgBackTabsLabel'),
  } : {
    items: notesFirst([{ id: RIGHT_TABS[0], label: t('tutorTabTutor') }, { id: RIGHT_TABS[1], label: linksWord, mark: phoneMark }]).filter((tab) => !(noTutorTab && tab.id === RIGHT_TABS[0])),
    notes: { links: notesHelp },
    value: rightTab,
    onChange: setRightTab,
    onPress: pickRightTab,
    label: rowName,
  };

  // THE EDGE (reorg/edge/PageEdge.tsx; Fable, Dec 25): this menu's tabs stand as icons on the Page's right edge, in Machina, Arbor and Flux; a Board has its own strip
  const edge = back && edgeHere(tutorTheme);
  // A BOARD'S RIGHT MENU, IN THE SAME FRAME (Fable, Dec 25, 4:00 am): its tabs are the Board's own two squares, Bring In and Feedback (board/BoardEdge.tsx), and the old handle is only its ×
  const boardFrame = boardBack && edgeHere(tutorTheme);
  // and its Feedback wears the Page's dress (Fable, Dec 25, 4:19 am): Ask, the Board's own two asks, and the same two rows at the foot
  const fbFrame = lensFrame || boardFrame;
  const boardRow = rightTabs.items.map((i) => i.id).join('|');
  useEffect(() => { noteOpenTab('right', open && !searching ? rightTab : null, boardRow.split('|')); }, [open, searching, rightTab, boardRow]);
  useEffect(() => () => noteOpenTab('right', null, []), []);
  const atRest = edge ? restTab('right', rightTabs.items) : undefined;   // the tab last used here stands at rest (store/pageEdge.ts)
  const square = useEdgeSquare(boardFrame && !edge);
  const named = useRailNames();
  const edgeVars = edge || boardFrame ? { '--wz-edge-w': `${square.w}px`, '--wz-edge-h': `${square.h}px`, ...(panelWidthPx != null ? { '--wz-back-w': `${panelWidthPx}px` } : {}) } as CSSProperties : undefined;
  const edgePress = (id: string) => {
    // while a saved copy stands no icon is lit, and a press on one leaves the copy for that menu
    if (copyHere) { if (copyWas.current) copyWas.current.back = true; closeCopy(); setDocked(false); setRightTab(id as RightTab | 'plan' | 'export'); setOpen(true); return; }
    if (searching) { searchSeen.current = false; closeSearch(); setRightTab(id as RightTab | 'plan' | 'export'); setOpen(true); return; }   // Search lies over the menu: a press on an icon leaves it for that tab
    if (linkDock && docked) { pickRightTab(id as RightTab | 'plan' | 'export'); setOpen(true); return; }
    if (open && !docked && rightTab === id) { setOpen(false); return; }
    setRightTab(id as RightTab | 'plan' | 'export');
    setOpen(true);
  };
  // openMenuAt (store/menusDrawers.ts): the row as it stands on this surface, at the tab asked for; a tab that is not here, or is locked, opens nothing
  const rowNow = useRef<DrawerTabsConfig<string>>();
  rowNow.current = ((back ? rightTabs : arborRightTabs) ?? rightTabs) as DrawerTabsConfig<string>;
  const quietNow = useRef(wired);
  quietNow.current = wired;
  useEffect(() => registerTabOpener('tutor', (id) => {
    const row = rowNow.current, item = row?.items.find((i) => i.id === id);
    if (quietNow.current || !row || !item || item.disabled || item.locked) return false;
    if (row.value !== id) row.onChange(id);
    setOpen(true);
    return true;
  }), []);

  // the Bible: writer-authored, and nothing here can place text on a page [Tutor §45]; only when the page rides a project. On a Page it stands under What the AI Keeps
  const bibleSection = entry.projectId ? (

              <div className="wz-tutor-section">
                <div className="wz-tutor-h">{t('tutorBibleTitle')}</div>
                {bibleFacts.length === 0
                  ? lensFrame || boardBack ? null : <div className="wz-tutor-empty">{t('tutorBibleEmpty')}</div>
                  : (
                    <div className="wz-tutor-bible-list">
                      {bibleFacts.map((f) => (
                        <div key={f.id} className="wz-tutor-bible-fact">
                          {bibleEditingId === f.id ? (
                            <div className="wz-tutor-bible-edit">
                              <input
                                className="wz-tutor-bible-input"
                                type="text"
                                value={bibleEditText}
                                maxLength={FACT_TEXT_CAP}
                                onChange={(e) => setBibleEditText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') { e.preventDefault(); commitBibleEdit(f.id); }
                                  if (e.key === 'Escape') { e.preventDefault(); cancelBibleEdit(); }
                                }}
                                autoFocus
                              />
                              <button type="button" className="wz-tutor-bible-btn" onClick={() => commitBibleEdit(f.id)}>{t('tutorBibleSave')}</button>
                              <button type="button" className="wz-tutor-bible-btn" onClick={cancelBibleEdit}>{t('tutorBibleCancel')}</button>
                            </div>
                          ) : (
                            <>
                              <span className="wz-tutor-bible-text">{f.text}</span>
                              <span className="wz-tutor-bible-actions">
                                <button type="button" className="wz-tutor-bible-btn" onClick={() => startBibleEdit(f)}>{t('tutorBibleEdit')}</button>
                                <button type="button" className="wz-tutor-bible-btn" onClick={() => removeBibleFact(f.id)}>{t('tutorBibleDelete')}</button>
                              </span>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                <div className="wz-tutor-bible-row">
                  <input
                    className="wz-tutor-bible-input"
                    type="text"
                    value={bibleInput}
                    maxLength={FACT_TEXT_CAP}
                    placeholder={t('tutorBibleAddPlaceholder')}
                    onChange={(e) => setBibleInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addBibleFact(); } }}
                  />
                  <IconButton className="wz-tutor-bible-add" word={t('tutorBibleAdd')} icon={PlusMark} disabled={!bibleInput.trim()} onClick={addBibleFact} />
                </div>
              </div>
  ) : null;

  // what the app reads by itself, with no AI: the three plain sections of the panel; on a Board in the Page's dress they stand under Checks
  // a script's own check, with No AI on or off (reorg/ScriptCheck.tsx)
  const scriptCheck = lensFrame && pageKind === 'screenplay' ? <Suspense fallback={null}><ScriptCheck entryId={entry.id} form={scriptFormOf(entry)} open={open} /></Suspense> : null;
  const lensSections = (<>
            <div className="wz-tutor-section">
              <div className="wz-tutor-h">{t('tutorLensConsistency')}</div>
              {consistencyObservations.length === 0
                ? <div className="wz-tutor-empty">{t('tutorLensConsistencyEmpty')}</div>
                : consistencyObservations.map((o) => <div key={o} className="wz-tutor-obs">{o}</div>)}
            </div>

            <div className="wz-tutor-section">
              <div className="wz-tutor-h">{t('tutorLensStructure')}</div>
              <div className="wz-tutor-obs">{structure?.homeLabel}</div>
              {structure?.memberships.map((m) => <div key={m} className="wz-tutor-obs">{m}</div>)}
              {/* FX12 S2 — the beats sentence dies (V3): the beats system is dormant
                  (CD4), so the Structure lens no longer speaks a dead language — the
                  "Not linked to a beat." line is retired. Home + memberships
                  (home-derived, true) survive; the Thread arc gives Structure its true
                  linked-language later. Silence over falsehood until then. */}
            </div>

            <div className="wz-tutor-section">
              {/* the note sits behind a "?" beside the lens heading [Tutor §43] */}
              <div className="wz-tutor-h">
                {t('tutorLensFragments')}{' '}
                <DrawerNote label="About Fragments">{t('tutorLensFragmentsNote')}</DrawerNote>
              </div>
              {fragments.length === 0
                ? <div className="wz-tutor-empty">{t('tutorLensFragmentsEmpty')}</div>
                : (
                  <div className="wz-tutor-frag-list">
                    {fragments.map((f) => (
                      <button key={f.id} type="button" className="wz-tutor-frag-item" onClick={() => navigate(`/page/${f.id}`)}>
                        {f.title}
                      </button>
                    ))}
                  </div>
                )}
            </div>
  </>);

  const marksCard = marksHere ? <MarksList t={t} entryId={entry.id} heading={lensFrame ? t('fbOnPage') : undefined} onGo={(id) => navigate(`/page/${id}`)} /> : null;
  // READ ALOUD (TRUST, Dec 24; reorg/ReadAloudMark.tsx): a loudspeaker at the head of Feedback on a Page in Draft or Revise (a screenplay: Table Read); it uses no AI, and is not offered on a Board
  const readCard = marksHere ? <ReadAloudMark key={entry.id} entryId={entry.id} script={pageKind === 'screenplay'} /> : null;
  // TRACK CHANGES (TRUST, Dec 24): its two groups stand under her Comments, on a Page of words in Draft or Revise
  const trackCard = marksHere && pageKind === 'prose' ? <TrackList key={entry.id} entryId={entry.id} open={open} /> : null;
  const analyzeCard = analyzeHere ? (
    <AnalyzeProject t={t} entryId={entry.id} noAi={noAi} late={mode === 'revise' || publishing} inDraft={!inWorkshop} menuOpen={open}
      kept={analyzeKept} onKeep={keepAnalyze} onAsk={stageOwn} onShowPlan={() => setRightTab('plan')} />
  ) : null;

  return (
    <>
      {/* THE REORG'S SPLIT SCREEN (behind ?reorg=1; a prose page, and a screenplay since batch 3 item 18): an asset opened beside the page from the Assets tab; renders nothing until one is */}
      {back && splitOn && <SplitHost pageId={entry.id} />}
      <div className={`desk-frame-tutor-anchor desk-frame-tutor-anchor--${pageKind} wz-tutor-zone`} data-back={back ? 'true' : undefined} data-edge={edge ? '' : boardFrame ? 'board' : undefined} data-edge-tab={edge || boardFrame ? rightTab : undefined} style={edge || boardFrame ? edgeVars : gripLeftPx != null ? { left: `${gripLeftPx}px`, right: 'auto' } : undefined}>
        {edge && <PageEdge side="right" items={rightTabs.items as DrawerTabItem<string>[]} value={copyHere ? '' : rightTab} label={rightTabs.label} idPrefix="wz-tutor" open={open} named={named} onChange={(id) => setRightTab(id as RightTab | 'plan' | 'export')} onPress={edgePress} />}
        <button
          type="button"
          className="wz-tutor-grip"
          data-open={open ? 'true' : 'false'}
          data-docked={docked ? 'true' : 'false'}
          data-back={back ? 'true' : undefined}
          data-sprint={sprint ? 'true' : undefined}
          aria-expanded={open}
          aria-label={open ? t('tutorClose') : t('tutorOpen')}
          title={open ? t('tutorClose') : t('tutorOpen')}
          onClick={handleGripClick}
          tabIndex={(edge || boardFrame) && !open ? -1 : undefined}
        >
          {/* FX18 S1 (SV25): the RIGHT drawer mirrors the left. Closed → '›' (points right/
              outward); open → '‹' (points left/inward, toward the panel that slides out).
              The mirror of Sliver.tsx's left grip; that literal is left untouched. */}
          <span className="wz-tutor-grip-glyph" aria-hidden="true">{edge || boardFrame ? <EdgeHandleMark side="right" open={open} mark={boardFrame ? 'links' : atRest} word={named ? rightTabs.items.find((i) => i.id === atRest)?.label ?? t('reorgBackPlan') : undefined} /> : drawerArrow('right', open)}</span>
        </button>
      </div>

      <div className={`desk-frame-tutor-panel-anchor desk-frame-tutor-panel-anchor--${pageKind} wz-tutor-zone`} data-back={back ? 'true' : undefined} data-edge={edge ? '' : boardFrame ? 'board' : undefined} data-edge-tab={edge || boardFrame ? rightTab : undefined} style={edgeVars}>
        <div className={stays && !docked ? 'wz-tutor-panel chrome-fade desk-dissolve' : 'wz-tutor-panel'} ref={(el) => setDrawerInert(el, !open)} aria-hidden={!open} data-open={open ? 'true' : 'false'} data-docked={docked ? 'true' : 'false'} data-back-tab={back ? rightTab : undefined} data-back-sprint={sprint ? 'true' : undefined} style={panelWidthPx != null ? { width: `${panelWidthPx}px`, maxWidth: `${panelWidthPx}px`, marginRight: `${panelOffsetPx}px` } : undefined}>
          {/* PHASE 1 - the sliding layer: the panel above is the clip and the scroller; <SideDrawer> is what slides in from behind the tab.
              No tab row yet (S3 adds TUTOR | the theme's links word). */}
          {/* while a linked card or page stands docked, the docked panel is its reader [Tutor §34] */}
          {copyHere && copyAsked && docked ? <CopyView entryId={entry.id} beside={copyAsked} onClose={leaveCopy} /> : linkDock && docked ? <LinkDockReader dock={linkDock} pageId={entry.id} canCite={mode === 'drafting' && !splitBlocked(mode)} onClose={closeLinkDock} /> : searching ? (
            <SearchMenu entry={entry} open={open} backWord={search.wasOpen ? ((l) => (typeof l === 'string' ? l : null))(rightTabs.items.find((i) => i.id === rightTab)?.label) : null} />
          ) : (
          <SideDrawer quiet={{ shut: !open, typing: isWriting, page: entry.id }} side="right" idPrefix="wz-tutor" tabs={((back ? rightTabs : arborRightTabs) ?? rightTabs) as DrawerTabsConfig<string>} edge={edge ? {} : boardFrame ? { word: rightTab === RIGHT_TABS[0] ? t('boardEdgeFeedback') : t('boardEdgeBring') } : undefined}>
          {/* THE REORG'S SEARCH DOOR: a field atop every Back menu tab; a press turns the menu into the search menu (reorg/search/SearchField.tsx) */}
          {back && <SearchField from={rightTab === 'plan' ? 'plan' : rightTab === 'links' ? 'links' : 'tutor'} />}
          {/* A11Y AUDIT A8 — the reply announcement, visually hidden. Lives at
              the panel's own top level (not inside the `{open && …}` content
              body below), so closing/reopening the Tutor never remounts it and
              never re-announces the last reply as if it were new. */}
          <div className="wz-sr-only" role="status" aria-live="polite">{replyAnnouncement}</div>
          {/* the body renders unconditionally inside the faded panel (the Sliver's shape), so the close fades the content instead of unmounting it and fading an empty box [Tutor §35] */}
          {back && foldExport && publishing && !sprint && rightTab === 'tutor' && <BeforeExport entry={entry} />}
          {rightTab === 'tutor' && (
            <div className={['wz-tutor-body', studioStep ? 'wz-studio-step' : '', fbFrame ? 'wz-fb-body' : ''].filter(Boolean).join(' ')}>
            <CcSwitch entryId={entry.id} on={saidHere && !promptsOnly}><SaidSwitch entryId={entry.id} on={saidHere && !promptsOnly}>{promptsOnly ? (<>
              <SprintFeedback t={t} prompt={draw && draw.preset === 'writingPrompt' ? draw.text : null} refillNote={refillNote === 'writingPrompt'} onPress={pressSprint} busy={sprintBusy} travels={consultantOn} use={SPRINT_CONSULTANT ? consultantOn : undefined} onUse={(next) => setWritingSettings({ consultant: next })} noteId={inJournal ? undefined : 'wz-sprint-note'} />
              <TutorAgree asked={agreeAsked && consultantOn} />
              {consultantOn && <MadeByAi />}
            </>) : noAiHere ? (<>
              {/* No AI takes the asking away and nothing else: the head and On This Page stand as they do with the AI on (walk, Dec 25) */}
              {lensFrame && edge ? <HeadTool side="right">{readCard}</HeadTool> : lensFrame ? <FeedbackHead t={t} read={readCard} onClose={() => { setDocked(false); setOpen(false); }} /> : readCard}
              {lensFrame ? <div className="wz-fb-page">{marksCard}{trackCard}</div> : <>{marksCard}{trackCard}</>}
              {analyzeCard}
              {inWorkshop && open && <WorkshopCounts t={t} entryId={entry.id} blank={!pageText.trim()} head />}
              {scriptCheck}
              {saidHere && <WhereSaidDoor entryId={entry.id} />}
              {/* a Board's own checks, where they stand with the AI on */}
              {pageKind === 'board' && (boardFrame ? <div className="wz-fb-foot"><FootRow id="checks" name={t('fbChecks')} sub="">{lensSections}</FootRow></div> : <div className="wz-tutor-sections">{lensSections}</div>)}
              <div className="wz-tutor-kept-log" data-kept-log="">
                {keptMessages.filter(isKept).map((m) => (
                  <div key={m.id} className={`wz-tutor-msg wz-tutor-msg-${m.role}`} data-kept="feedback">
                    {m.text}
                    <span className="wz-tutor-kept-mark" data-kept-mark="">{t('tutorKeptMark')}</span>
                    {m.role === 'writer' && <button type="button" className="wz-tutor-kept-del" data-kept-delete="" aria-label={t('tutorKeptDelete')} title={t('tutorKeptDelete')} onClick={() => deleteKept(m.id)}>{'×'}</button>}
                  </div>
                ))}
              </div>
            </>) : (<>
            {/* no standing header (the tab row names it); the dock toggle is icon-only, its full wording on aria-label and title [Tutor §36] */}
            {/* on the Edge the menu's head is its own (the word, and the x is the handle): Read Aloud goes beside it */}
            {lensFrame && edge ? <HeadTool side="right">{readCard}</HeadTool> : lensFrame ? <FeedbackHead t={t} read={readCard} onClose={() => { setDocked(false); setOpen(false); }} /> : boardFrame ? null : (
            <button type="button" className="wz-tutor-dock-btn" aria-label={docked ? t('tutorClose') : t('tutorDockClose')} title={docked ? t('tutorClose') : t('tutorDockClose')} onClick={handleDockButton}>
              {docked ? '×' : '⊙'}
            </button>
            )}

            {/* FX10 S1 — the conversation is now the panel's own center of
                gravity ("with the room this much wider, the composer and
                the exchange must read as the main event, the lenses as
                sections around it" — the brief's own words): moved to
                render directly under the head, ahead of every lens. The
                log lost its own private `max-height`/`overflow-y` (S1's
                "no scroll-within-scroll" — see index.css's own comment on
                `.wz-tutor-convo-log` for the full before/after) — it grows
                with its content now, the panel's single `overflow-y:auto`
                is the only scrollbar in this whole subtree. */}
            {/* MENUS PIECE D: on a Page, Feedback opens on what is pointed at (her comments, then the changes), then Ask; the checks and what the AI keeps stand at the foot */}
            {lensFrame ? (<>
              <div className="wz-fb-page">{marksCard}{trackCard}</div>
            </>) : (<>
              {readCard}
              {marksCard}
              {trackCard}
              {analyzeCard}
              {inWorkshop && open && <WorkshopCounts t={t} entryId={entry.id} blank={!pageText.trim()} head={false} />}
              {saidHere && <WhereSaidDoor entryId={entry.id} />}
            </>)}
            <div className="wz-tutor-convo">
              {fbFrame ? <ReadyAsks t={t} busy={sending} questions={lensFrame} onAsk={(q) => void send(q)} /> : <div className="wz-tutor-h">{t('tutorConversationTitle')}</div>}
              <div className="wz-tutor-convo-log">
                {messages.length === 0 && !draw
                  ? fbFrame ? null : <div className="wz-tutor-empty">{t('tutorConversationEmpty')}</div>
                  : messages.map((m) => (
                      <div key={m.id} className={`wz-tutor-msg wz-tutor-msg-${m.role}`} data-kept={m.kind ? 'feedback' : undefined}>
                        {m.text}
                        {m.kind && <span className="wz-tutor-kept-mark" data-kept-mark="">{t('tutorKeptMark')}</span>}
                        {m.kind && m.role === 'writer' && <button type="button" className="wz-tutor-kept-del" data-kept-delete="" aria-label={t('tutorKeptDelete')} title={t('tutorKeptDelete')} onClick={() => deleteKept(m.id)}>{'×'}</button>}
                      </div>
                    ))}
                {/* the standing draw is the log's last turn, in this same window; there is one, never two; data-drawn is what the harness reads [Tutor §37] */}
                {draw && (
                  <div className="wz-tutor-msg wz-tutor-msg-tutor wz-tutor-draw" data-drawn={draw.preset}>{draw.text}</div>
                )}
              </div>
              {/* directly under her answer, above the talk's own acts (Fable, Dec 3); with no answer it stands under the line that says why, below */}
              {lostOn === entry.id && !sending && status === 'idle' && <RecentlySaved hereId={entry.id} searchDoor={back} />}
              {/* a talk is offered for saving once it has been answered: her question alone, with "unavailable" under it, is not one */}
              {thread.some((m) => m.role === 'tutor') && (
                <div className="wz-tutor-save" role="group" aria-label={t('tutorSaveTalk')} data-save-talk-group="">
                  <span>{t('tutorSaveTalk')}</span>
                  <button type="button" className="wz-tutor-bible-btn" data-save-talk="plan" onClick={() => saveTalk('plan')}>{t('tutorSaveToPlan')}</button>
                  <button type="button" className="wz-tutor-bible-btn" data-save-talk="source" onClick={() => saveTalk('source')}>{t('tutorSaveToSources')}</button>
                  {savedNote && <span role="status" data-save-talk-done="">{t('tutorSavedNote')}</span>}
                </div>
              )}
              {status === 'offline' && <div className="wz-tutor-convo-status">{t('tutorConversationOffline')}</div>}
              {/* "Try again" replays the exact request that failed (lastSendArgsRef) [Tutor §38] */}
              {status === 'error' && (
                <div className="wz-tutor-convo-status">
                  {t('tutorConversationError')}{' '}
                  <button type="button" className="wz-tutor-retry" onClick={() => { if (lastSendArgsRef.current) { setStatus('idle'); attemptSend(lastSendArgsRef.current); } }}>
                    {t('tutorConversationRetry')} <AiMark />
                  </button>
                </div>
              )}
              {status === 'unborn' && <div className="wz-tutor-convo-status">{t('tutorConversationUnborn')}</div>}
              {sending && <div className="wz-tutor-convo-status">{t('tutorConversationSending')}</div>}
              {lostOn === entry.id && !sending && status !== 'idle' && <RecentlySaved hereId={entry.id} searchDoor={back} />}
              {readSaid?.on === entry.id && !sending && status === 'idle' && <div className="wz-tutor-convo-status" data-read-said="">{t(readSaid.word).replace('{n}', () => (readSaid.n ?? 0).toLocaleString('en-US'))}</div>}
              {selectionTruncated && <div className="wz-tutor-convo-status">{t('tutorSelectionTruncated').replace('{n}', () => String(selectionSentWords))}</div>}
              {/* the Free Write roster mounts in the shared chip row above the composer; absent outright in Draft, on screenplay and on a board [Tutor §39] */}
              {freeWrite && (
                <div className="wz-tutor-fw-roster" role="group" aria-label={t('tutorFreeWriteRoster')}>
                  {FREE_WRITE_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="wz-tutor-fw-preset"
                      data-preset={p.id}
                      // never `disabled`: a spent ask must answer a fourth press with a note; data-spent carries the quiet styling [Tutor §40]
                      data-spent={drawCounts[p.id] >= DRAW_CEILING ? 'true' : 'false'}
                      onClick={() => pressPreset(p.id)}
                    >
                      {t(p.term)}
                    </button>
                  ))}
                </div>
              )}
              {/* THE REFILL NOTE — what a spent ask says instead of drawing.
                  One line, no number: a live countdown would be pace/progress
                  content, which this mode bars outright (M1/CD4 — the meter
                  stays the only number in the room, and it is a cost, not a
                  score). The threshold is a rule, so it may be named; the
                  writer's distance from it is a score, so it may not. */}
              {freeWrite && refillNote !== null && (
                <div className="wz-tutor-fw-note" data-note-for={refillNote}>{t('tutorFreeWriteRefill')}</div>
              )}
              {/* the Draft roster takes the same slot in its own mode; chips render with the panel, never animate in, never reshuffle; the two rosters never co-render [Tutor §41] */}
              {drafting && !lensFrame && (
                <div className="wz-tutor-draft-roster" role="group" aria-label={t('tutorDraftRoster')}>
                  {DRAFT_ASKS.map((ask) => {
                    // TD4 is the ONE lawful disabled-visible chip in this roster:
                    // its gate flips by the second as the writer selects and
                    // deselects, and layout stability outranks purity of absence
                    // for that case, so it holds its slot instead of appearing and
                    // vanishing. It is a TRANSIENT gate on real capability (never
                    // G3's locked door wearing paint), and it says why — the title
                    // below is the reason a disabled control otherwise cannot give.
                    const gated = ask.sendsSelection && !hasStretch;
                    return (
                      <button
                        key={ask.id}
                        type="button"
                        className="wz-tutor-draft-ask"
                        data-ask={ask.id}
                        // What the harness reads to prove, per button, that the
                        // wire carries exactly what the button names.
                        data-sends-selection={ask.sendsSelection ? 'true' : 'false'}
                        data-gated={gated ? 'true' : 'false'}
                        disabled={gated}
                        title={gated ? t('tutorDraftStretchNeedsSelection') : undefined}
                        onClick={() => pressAsk(ask)}
                      >
                        {t(ask.label ?? ask.term)}
                      </button>
                    );
                  })}
                </div>
              )}
              <TutorAgree asked={agreeAsked} />
              <div className="wz-tutor-convo-row">
                <input
                  ref={composerRef}
                  className="wz-tutor-convo-input"
                  type="text"
                  value={composerText}
                  placeholder={lensFrame ? t('fbOwn') : t('tutorConversationPlaceholder')}
                  onChange={(e) => setComposerText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void send(); } }}
                />
                <AiMark />
                <IconButton className="wz-tutor-convo-send" word={t('tutorConversationSend')} icon={SendMark} disabled={!composerText.trim() || sending} onClick={() => void send()} />
                {/* what travels when you ask: behind a "?" beside the Ask box, no standing text [Tutor §42]; on a Page it stands under What the AI Keeps */}
                {!fbFrame && <DrawerNote label="What travels when you ask">{t('tutorDisclosureBodyV4')}</DrawerNote>}
              </div>
              {/* the provider's terms (DeepSeek 8.1) want a reply marked as made by AI: on a Page the line stands under a reply, not on the resting menu */}
              {(!fbFrame || messages.length > 0 || !!draw) && <MadeByAi />}
              {/* menus piece D: her prompts switch stands in Settings now ("Free Write Prompts by AI", components/cascade/SettingsPanel.tsx) */}
            </div>

            {/* STUDIO (behind ?studio=1): FIND PLACES and WHAT'S MISSING? on a Board in a Project, under the talk and above the lenses (STUDIO's frame 1); nothing with No AI on */}
            {pageKind === 'board' && STUDIO_GATE && !noAi && <StudioFeedback entry={entry} onStep={setStudioStep} />}
            {/* FX10 S1 — the lenses now read as sections AROUND the conversation
                above, not the panel's own lead content (FX12 S1 retired the fourth
                section, nudges) — a single wrapper (a quiet top divider, index.css) is
                the whole demotion; no section here grows its own scrollbar (S1's "no
                scroll-within-scroll" applies just as much to these as to the
                conversation log). */}
            {fbFrame && (
              <div className="wz-fb-foot">
                <FootRow id="checks" name={t('fbChecks')} sub={lensFrame ? t('fbChecksSub') : ''}>
                  {lensFrame ? <>
                  {scriptCheck}
                  {analyzeCard}
                  {saidHere && <WhereSaidDoor entryId={entry.id} />}
                  <FeedbackLenses t={t} stage={lensStage} onPress={pressLens} />
                  </> : lensSections}
                  {inWorkshop && open && <WorkshopCounts t={t} entryId={entry.id} blank={!pageText.trim()} head={false} />}
                </FootRow>
                <FootRow id="keeps" name={t('fbKeeps')} sub={entry.projectId && bibleFacts.length ? (bibleFacts.length === 1 ? t('fbFactsOne') : t('fbFactsMany').replace('{n}', String(bibleFacts.length))) : ''}>
                  {bibleSection}
                  <TutorNotes open={open} />
                  <p className="wz-fb-travels" data-fb-travels="">{t('tutorDisclosureBodyV4')}</p>
                </FootRow>
              </div>
            )}
            <div className="wz-tutor-sections">
            {!fbFrame && lensSections}

            {/* the nudges sleep: their section does not render and the engine (tutorNudges.ts) has no caller; the engine and its data stay, dormant [Tutor §44] */}

            {!fbFrame && bibleSection}

            {/* the Tutor's notes on file (item 7): her own list on her account, kept only on her yes; renders nothing when signed out. A tool in the panel's own track: it never touches the page. */}
            {!fbFrame && <TutorNotes open={open} />}
            </div>

            {/* TU2 S5 — the session meter's own quiet foot line. Absent
                (not just invisible — unmounted, `meterState === null`)
                whenever no call has been made this mount yet, and again
                once its own removal timer fires — see showMeterLine above
                for why this is a real scheduled unmount, not a CSS-only
                fade reduced-motion could leave stuck on-screen. */}
            {meterState && (
              <div className="wz-tutor-meter" data-fading={meterState.fading ? 'true' : 'false'}>
                {meterState.text}
              </div>
            )}
            </>)}</SaidSwitch></CcSwitch>
            </div>
          )}
          {back && rightTab === 'plan' && <BackPlan entry={entry} mode={mode} />}
          {back && rightTab === 'export' && <BeforeExport entry={entry} onShowPlan={() => setRightTab('plan')} />}
          {/* STORY BIBLE (reorg/StoryBible.tsx): a script's second Back tab; her Cards above the Notes tab's own list */}
          {back && rightTab === 'links' && menuTypeOf(entry.id) === 'script' && <StoryBible entryId={entry.id} open={open} />}
          {rightTab === 'links' && <ConnectionsDrawerPanel only={arbor2 && !back && !boardBack ? (arborBoard ? 'board' : 'grafts') : undefined} back={back} mode={mode} beside={pageKind !== 'board'}
            help={(arbor2 && !arborBoard) || (back && tutorTheme === 'flux') ? notesHelp : undefined} />}
          {/* with No AI there is no What the AI Keeps to hold them, and her Project's facts are hers: they stand in Notes (Fable, Dec 25) */}
          {rightTab === 'links' && noAi && (back || boardBack) && bibleSection && <div className="wz-tutor-body wz-fb-facts" data-facts-in-notes="">{bibleSection}</div>}
          </SideDrawer>
          )}
        </div>
      </div>
      {promptCard}
    </>
  );
}
