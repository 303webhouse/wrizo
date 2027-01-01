import { useCallback, Fragment, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { openContextMenu } from '../store/contextMenu';
import { notePress, pointOnLetter, pointOnRange, wordsSelectedIn } from './pageMenu';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { subscribe, flushNow, getDrawer, getJournalEntry, getProject, saveJournalEntry, patchJournalEntry, getBoardsConnecting, inJournalView, getOrCreatePlanBoard, isUnborn } from '../store/persistence';
import { setPageDress, editorLine } from '../store/pageDress';
import { setVisitGoal } from '../store/writingGoal';
import { INTAKE_GATE } from '../store/intakeGate';
import { pageTypeStyle, ensureFaceLoaded } from '../store/fontRoster';
import { isStoryKind, STORY_FACE, STORY_FACE_NAME, type StoryKind } from '../store/storyDocs';
import { PAGE_SIZE_DEFAULT, PAGE_PT_FALLBACK } from '../store/fontSize';
import { describePageHome } from '../store/pageHome';
import { LocationCrumb } from '../components/LocationCrumb';
import { TopRail, useReorgTop } from '../reorg/TopRail';
import { useReorgPiece } from '../reorg/themeGate';
import { PartFoot } from '../reorg/PartMoves';
import { StoryButton } from '../reorg/story/StoryViews';
import { PublishView } from '../reorg/PublishView';
import { BoardExportDoor, ExportWindowDoor, useExportDoor } from '../reorg/exportDoor';
import { REORG_JOIN_STATE, type PartsHost } from '../reorg/PartsList';
import { ensureDoc, joinPart, setPartTemplate, splitPart, undoSplit, type SplitToken } from '../reorg/parts';
import { FluxReadouts } from '../components/FluxReadouts';
import { firstLine } from '../store/entryText';
import { ownName } from '../reorg/pageHead';
import { ForwardOnlyEditor, type EditorMode } from '../components/ForwardOnlyEditor';
import { useSurfaceSelection } from '../components/useSurfaceSelection';
import { MarksBar } from '../components/MarksBar';
import { NameOffer } from '../components/NameOffer';
import { NoteSlip } from '../components/notes/NoteSlip';
import { useLineMeasure } from '../components/useLineMeasure';
import { isNotePage } from '../store/notePages';
import { FillNotice } from '../components/FillNotice';
import { MarkNumbers } from '../components/MarkNumbers';
import { TrackSigns } from '../reorg/TrackSigns';
import { TrackOnSign } from '../reorg/TrackOnSign';
import { trackMenu } from '../reorg/TrackChanges';
import { MarkBox } from '../components/MarkBox';
import { ModeSwitcher } from '../components/ModeSwitcher';
import { ModeStage, PEN_INKS } from '../components/ModeStage';
import type { InkPen, InkPermission } from '../components/InkStratum';
import type { InkOpts } from '../components/ink/InkTab';
import { requestBoardInk } from '../components/ink/boardInkIntent';
import { getBoardTrip, startBoardTrip } from '../reorg/split/fullTrip';
import { askedReturn, clearAskedReturn } from '../store/wayBack';
import { useListOpen } from '../store/listOpen';
import { InkLayer } from '../components/ink/InkLayer';
import { INK_DEFAULT_PEN } from '../store/ink';
import { useWarmStart } from '../components/useWarmStart';
import { useSessionLog } from '../components/useSessionLog';
import { noteSpoken } from '../store/sessionLog';
import { UnbornProvider, useUnborn } from '../components/UnbornSurface';
import { OPEN_IN_TEXT } from '../reorg/pageStage';
import { unbornHref } from '../store/unbornPage';
import { TEMPLATE_ORDER, type TemplateKey } from '../components/TemplateSketch';
import { outlineNextRowPrefix, outlineShift } from '../store/outlineText';
import { isTitlePageText } from '../store/titlePage';
import { TitlePageSheet } from '../components/TitlePageSheet';
import { TEMPLATE_WORD, TemplateSheet, TitleTemplateButtons } from '../components/TitleTemplates';
import { BuiltContents, BuiltList } from '../components/BuiltList';
import { ImportReferences, type RefItem } from '../components/ImportReferences';
import { requestDelete } from '../store/deleteGate';
import { bookDepth, buildsContents, buildsItself, citedInDoc, contentsRows, sourceList } from '../store/builtSources';
import { docRun } from '../store/pageMeasure';
import { buildsOf, buildsWorld, castEntries, worldText, worldTimeline } from '../store/worldSections';
import { CastBody } from '../components/CastBody';
import { MapBody } from '../components/MapBody';
import { TreeBody } from '../components/TreeBody';
import { treeCast } from '../store/familyTree';
import { mapCast } from '../store/worldMap';
import { isIndexSection } from '../store/bookIndex';
import { IndexSheet } from '../components/IndexSheet';
import { addWord, inIndex } from '../reorg/indexActs';
import { TimelineBody } from '../components/TimelineBody';
import { layoutStyleFor } from '../store/references';
import { addReferenceBoard } from '../store/referenceActs';
import { isLayout, isThesisLike, titleOffers, type LayoutId, type TemplateId } from '../store/titleTemplates';
import { applyStyleGuide } from '../reorg/docKindActs';
import { renamePart } from '../reorg/parts';
import { putTemplatesAway, subscribeTemplates, takeAsk, templatesPutAway, templatesVersion } from '../reorg/templateAsk';
import { bookPageOf, specialOf, type BookPage } from '../reorg/docKinds';
import { styleGuideOf, menuTypeOf } from '../reorg/docSettings';
import { askHere, headlineHere, useSectionQuestions } from '../reorg/sectionAskHere';
import { lineNumbersOn } from '../reorg/pageSetupScope';
import { useWayBack } from '../components/useWayBack';
import { takePartFocus, wantPartFocus } from '../reorg/partFocus';
import { onWantNote, takeNote } from '../reorg/noteJump';
import { markerAt, markersIn, readNotes, splitAboveNotes } from '../reorg/footnotes';
import { noteBase, numberNotes, type NoteBase } from '../store/noteMarks';
import { setCiteInsert } from '../store/citeInsert';
import { CiteBox } from '../components/CiteBox';
import { citeRuns, citesIn, insertCiteAt, printCites, setCiteAt, setCitePrinter } from '../store/citeMarks';
import { citesAreNotes, citeNamerFor, citeOrderFor, citePrinterFor, sourceCards } from '../store/citePrinter';
import { setLinkDock } from '../store/linkDock';
import { partsOfDoc } from '../reorg/partsSeam';
import { aboutWords } from '../store/submissionFacts';
import { readFigures } from '../store/figures';
import { rememberOnce } from '../store/figureBaseline';
import { movingToSection, NEW_SECTION, sectionNameWanted } from '../reorg/menuCarry';
import { SHOW_SECTIONS } from '../reorg/worldDoor';
import { BackBox } from '../reorg/BackBox';
import { backPath } from '../reorg/world/worldTrip';
import { notePlace } from '../store/lastPlaces';
import { markCommentAt } from '../store/markState';
import { noteHere } from '../store/newNote';
import { backToPage, setCaretOffset, setSelectionOffsets, getCaretOffset, getSelectionOffsets, rangeFromPlainOffsets } from '../store/caretOffset';
import { endOpenSettles, openCaret } from '../store/caretInView';
import type { Stroke } from '../types';
import { projectMilestones } from '../store/milestones';
import { copyText } from '../store/clipboard';
import { buildPageActions } from '../store/pageActions';
import { later } from '../components/later';
import { getSystemKind, purgeEntry } from '../store/persistence';
import { ScriptEditor } from '../components/ScriptEditor';
import { useLexicon } from '../store/themeLexicon';
import { useDeskLexicon } from '../store/deskLexicon';
import { useActionToast } from '../components/ActionToast';
import { GoneHere } from '../components/PageTrashedLine';
import { exportPageFiles, exportBinderDocument, exportEverythingDocument } from '../store/pageExport';
import { triggerDownload } from '../store/download';
import { DeskFrame, useDeskFrameViewport } from '../components/DeskFrame';
import { FluxPageRoom } from '../flux3/FluxPageRoom';
import { ModeStrip } from '../components/ModeStrip';
import { WorkshopSide } from '../reorg/split/WorkshopSide';
import { entryName } from '../reorg/pins';
import { isJournalPage } from '../reorg/railData';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import { closeSplit, openSplit, splitBlocked } from '../reorg/split/splitStore';
import { Sliver, CAPTURE_ITEMS, type SliverContent } from '../components/Sliver';
import { Tutor } from '../components/Tutor';
import { GoalGlow } from '../components/GoalGlow';
import { DeskInstrument } from '../components/DeskInstrument';
import { useCascade } from '../components/Cascade';
import type { PageFaceSubject } from '../components/PageFace';
import type { JournalEntry, PageKindSetting, PageSettings, StoredFace, StyleGuide } from '../types';
import { PAGE_KIND_DEFAULT, PAGE_SETTINGS_FALLBACK, STYLE_GUIDE_DEFAULT } from '../types';
import { PortToBoardSheet } from '../components/PortToBoardSheet';
import { PinToBoardSheet } from '../components/PinToBoardSheet';
import { useForwardLock, setForwardLock } from '../store/forwardLock';
import { listsForPlain } from '../store/listFile';
import { listInfoAt, type ListInfo } from '../store/listKeys';
import { applyFormat, marksAt, lineLeadAt, stripMarkdownConventions, applyFontPick, fontFaceAt, clearFontSpans, applySizePick, fontSizeAt, clearSizeSpans, type FormatAction } from '../store/draftFormat';
import { hiddenMarkEditingFor } from '../store/hiddenMarksEditing';
import { createTabChord, type TabAct } from '../store/tabChord';
import { escapeFromEditor, ESC_HINT_ID } from '../store/escapeExit';
import { BLOCK_TOKEN, MARK_OF, type MarkKind } from '../store/markRuns';
// card-held-italic: the strip's button for a held mark, read off the ONE reader's own table (`**` -> bold, `*` -> italic, ...)
const MARK_KIND: Record<string, MarkKind> = Object.fromEntries(Object.entries(MARK_OF).map(([k, m]) => [m, k as MarkKind]));
import { decorateEditorFor, decorateMarkdownForCard, readEditorPlainText } from '../store/draftDecoration';
import { editorPlainText, writeRows } from '../store/lineRows';
import { LEAVE_JACK_EVENT, getWriteQuiet } from '../flux3/jackIn';
import { carryUndoStack, getRegisteredUndoStack } from '../store/textUndo';
import { proseTextToScriptDoc, isProseEmpty } from '../store/structureConvert';
import { serializeScriptDoc } from '../store/scriptText';
import { FIRST_PULL_CAP_MS, getFirstRunComplete, setFirstRunComplete } from '../store/firstRun';
import { firstPullDone, whenFirstPulled } from '../store/sync';
import { authKnown, getCurrentUser } from '../store/currentUser';
import { setFirstRunGateActive } from '../store/firstRunGateActive';
import { useMonotonicWordCount, FirstRunVeil, FirstRunGateBanner, FirstRunGlow } from '../components/FirstRunGate';
import { ThemeChooser } from '../components/ThemeChooser';
import { themeChosen, useTheme, type ThemeId } from '../store/theme';
import DictateButton from '../components/DictateButton';
import { enterPageTypewriter, holdTypewriterPage, typewriterForPage } from '../store/writingSettings';   // PHASE 1 (S5) / typewriter-scope: per-page typewriter memory
import { countLineEquivalents } from '../store/lineEquivalents';

import { registerFlush } from '../store/flushRegistry';
import { celebrateReturnChip } from '../store/deckRewards';
import { wordCount, wordsIn } from '../store/wordCount';
import { useFirstRunGate, FIRST_RUN_WORD_TARGET } from './pageEditor/useFirstRunGate';
import { usePageTypewriter } from './pageEditor/usePageTypewriter';
import { useHerPlace } from './pageEditor/useHerPlace';
import { usePageAutosave } from './pageEditor/usePageAutosave';
import { useExternalPageText } from './pageEditor/useExternalPageText';
import { announceKeptBoth, noteMerge } from '../store/mergeNotice';
import { mapCaretThrough, mergeText } from '../store/textMerge';
import { throughArrival } from '../store/undoRebase';
import { noteOwnAct, stepOwnAct } from '../store/ownAct';
import { forgetPlace } from '../store/herPlaces';
import { routeForEntry } from '../store/routeForEntry';
import { CARET_HOME, CARET_PLACED } from '../store/caretPlaced';
import { useStrayLetters } from '../store/strayLetters';
import { lightPressed } from '../reorg/search/searchLight';
import { personNamed } from '../components/menu/personNamed';
import { MenuIcon } from '../components/menu/MenuIcon';
import { wantCard } from '../reorg/cardJump';
import { runSearch } from '../reorg/search/searchFind';
import { openSearch, setSearchQ, setSearchReach } from '../reorg/search/searchStore';
import type { ContextMenuItem } from '../store/contextMenu';
import { askMarks } from '../store/markEvents';
import { readClipboardText } from '../store/clipboard';
import { notePasteBlocked, shadowAllows } from '../store/voiceWall';
import { docCalled } from '../store/docName';
import { useMarksFollow } from './pageEditor/useMarksFollow';

// the address's own state, never stored: on a new Section she made from the end of another, which one; on the Section she comes back to by Ctrl + Z, the one whose words come home (`homing`: what the cut was)
const SECTION_AFTER = 'wrizo-section-after', SECTION_HOME = 'wrizo-section-home';
let homing: SplitToken | null = null;

/** W5 - the glow for a page born from a step: a STABLE ref callback (one function for the module), so a re-render never re-fires it; celebrateReturnChip itself is once-per-element. */
const glowStepChip = (el: HTMLElement | null): void => { if (el) celebrateReturnChip(el); };

// B1 Slice 3 — the manuscript page editor. A binder Page (a JournalEntry with
// projectId set) opens in the mode-aware editor (Free write / Draft / Format),
// operating on the PAGE's text — never the project's single `sprintText` body.
// This is what makes "write a book" work without touching the legacy body-vs-page
// debt: new Books/Stories live entirely as project + chapter Pages.
//
// The mode-aware editor (ModeStage + ForwardOnlyEditor) is generic — it takes
// initialText + reports clean derived text up — so the page just autosaves that
// to entry.text. Switching modes re-seeds with the current CLEAN text (struck
// runs excluded), exactly as the sprint surface does.


// ITEM 104 (THIRD) — a stable stand-in for a page that is not there.
//
// It exists ONLY so the render can reach the end of its hook list. Nothing it
// contains is ever shown: the guard below `useCascade` returns a redirect before
// any of it paints. It is frozen so a stray write announces itself loudly
// instead of silently mutating a shared object.
const MISSING_ENTRY = Object.freeze({
  id: '', text: '', projectId: null, source: 'page',
  createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
}) as unknown as JournalEntry;

function PageEditorView({ id }: { id: string }) {
  const navigate = useNavigate();
  const { t: lex, tMany: lexMany } = useLexicon();
  const { t: dt } = useDeskLexicon();
  // AB1 S1 — DeskFrame owns the viewport at >=1100px only; below that this
  // component's legacy JSX (byte-identical to pre-AB1) renders instead. See
  // docs/wrizo-alpha/ab1-shell-inventory.md.
  const framed = useDeskFrameViewport();
  // THE REORG'S TOP RAIL: on only under ?reorg=1 in Machina (reorg/TopRail.tsx); off, this header is byte-for-byte what it was
  const reorgTop = useReorgTop();
  // FLUX's bar keeps CIRCUITS → as a live door (flux-reorg-spec.md section 3); elsewhere the reorg's bar holds only its strut
  const barTheme = useTheme();
  const fluxBar = barTheme === 'flux';
  // THE ONE SET OF WORDS (Nick, Nov 30): the writing modes end in the Boards switch in every theme (it was Flux's alone; elsewhere its box was a hidden strut)
  const boardsSwitch = fluxBar || oneWordsFor(barTheme);
  const reorgUplink = useReorgPiece('uplink');
  // non-null only while this surface has no row yet; every use below reads "if this page is still unborn", so the born path is the ordinary one, and `entry` resolves from the unborn slot meanwhile [PageEditor §1]
  const unborn = useUnborn(id);
  // ITEM 104 (THIRD) — `entry` MUST NOT be able to change this component's HOOK
  // COUNT. `realEntry` is the truth; `entry` is a never-null stand-in so every
  // hook below runs unconditionally, and the vanished-page decision happens
  // AFTER the last hook (see the guard below `useCascade`). See that guard for
  // the full mechanism.
  const realEntry = getJournalEntry(id);
  const entry = realEntry ?? MISSING_ENTRY;
  const project = entry?.projectId ? getProject(entry.projectId) : null;
  const drawer = project?.drawerId ? getDrawer(project.drawerId) : null;
  // ADD TO INDEX on selected words (Fable, Dec 24): for a Page in a Project that isn't a script
  const indexDoc = project && realEntry && realEntry.pageType !== 'script' && realEntry.pageType !== 'board' ? project.id : null;
  const selIndex = indexDoc ? { has: (term: string) => inIndex(indexDoc, term), add: (term: string) => { addWord(indexDoc, term); } } : undefined;
  // ITEM 83 M3 (R6) — publish THIS page's dress so the sheet wears it (the
  // paper is the preview). Cleared on unmount so a page with no settings can
  // never inherit the last page's margins — an undressed page must render
  // exactly as it did before M3, and a stale dress would break that quietly.
  useEffect(() => {
    setPageDress(entry?.pageSettings ?? null);
    return () => setPageDress(null);
  }, [entry?.id, entry?.pageSettings]);
  // ITEM 207 — the page's own face and size. Both are ABSENT on a page that never chose, and then `typeStyle` is
  // empty and the editor's style below is the one it always had (byte-identical). A face other than the eager three
  // is fetched when a page that uses it OPENS (here) or when the writer chooses it (the Type control).
  const pageFace = entry?.pageSettings?.face;
  const typeStyle = pageTypeStyle(pageFace, entry?.pageSettings?.size);
  const pageLetters = { fontFamily: typeStyle.fontFamily ?? 'var(--font-prose)', fontSize: typeStyle.fontSize ?? `calc(${PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings) };   // the letters of her page, for what is drawn on it before her first word
  useEffect(() => { void ensureFaceLoaded(pageFace?.name); }, [pageFace?.name]);
  const storyFace = isStoryKind(entry?.pageSettings?.template) ? STORY_FACE_NAME[entry!.pageSettings!.template as StoryKind] : undefined;
  useEffect(() => { void ensureFaceLoaded(storyFace); }, [storyFace]);
  // M1 — null on any plan-less project (Journal pages never reach this
  // surface at all); ModeStage silently degrades Progress:Project to Words
  // when this is null, per the canon's no-greyed-states rule.
  const milestones = projectMilestones(id);

  // Per-page last-used mode. Default: a manuscript chapter opens in Free
  // write (forward-only generation); other untyped support pages open in
  // Draft (free edit). CD1 S8 (A7) — a LOOSE-origin page (the Desk's
  // start-writing/home-base door, origin==='loose' only — no pageType is
  // ever stamped there) ALSO opens in Free Write, matching the front-door
  // posture; this is deliberately narrower than "any untyped page" — a
  // filed-but-untyped support page (origin 'journal'/'project'/null) still
  // opens in Draft, unchanged.
  // ITEM 112-A (§2's S0 check, answered and recorded in
  // docs/menus/tutor/item112a-s0.md) — MODE PERSISTS PER PAGE, under this key,
  // written on every switch and read once at mount behind the allowlist below.
  // Revise is ADMITTED TO THAT RULE and given no rule of its own: no new key, no
  // new default, no new lifetime. The allowlist is the whole mechanism, and that
  // is exactly why it had to change — a stored 'revise' not named here falls
  // through to the DEFAULT, so Revise would have silently forgotten itself on
  // every reload while Draft remembered. The default expression is untouched:
  // nothing opens INTO Revise, which is the brief's "no new entry point" holding
  // — a writer reaches Revise by the strip, and only ever returns to it because
  // they themselves left the page in it.
  const modeKey = `wrizo-mode-page-${id}`;
  // A RETURN IS NOT AN OPENING (PAGE IS PRIMARY: a return restores the stage she left): the Board's Back (the trip) and the return chip come back to her saved stage
  const isReturn = () => { const trip = getBoardTrip(); return (trip?.back === true && trip.pageId === id) || askedReturn() === id; };
  // B2 (Nick, Dec 2; Fable, Dec 2, 11:14 pm): a Page that has a row restores its saved stage on every road, and with none saved opens in Draft, whatever its type or origin. From a menu or list a saved Free Write
  // becomes Draft too (a resume, a reload or a return keeps it). The old defaults stand only for a page with no row yet: the first-run door, a card's "Write this", a brand-new Journal Page.
  const listed = useListOpen(() => reorgTop && !unborn && !!realEntry && !isReturn());
  const [mode, setMode] = useState<EditorMode>(() => {
    if (listed) {   // the stage a list opened her in is this page's saved stage at once, so a reload and the menus that read it (reorg/pageStage.ts) agree with the page
      const stage: EditorMode = localStorage.getItem(modeKey) === 'revise' ? 'revise' : 'drafting';
      try { localStorage.setItem(modeKey, stage); } catch { /* blocked: the page opens in Draft again next time */ }
      return stage;
    }
    const saved = localStorage.getItem(modeKey);
    if (saved === 'journal' || saved === 'drafting' || saved === 'revise') return saved;
    if (!unborn) return 'drafting';
    // no row yet. THE JOURNAL OPENS IN FREE WRITE (Nick, Nov 30; nov30-review-plan.md section 8)
    // Dec 13 (Nick, 2:58 am): a door that asks for Draft (`openText`: the rail's Blank card, the Guide's "Write this") beats it; the Journal's own New Page asks for nothing and stays in Free Write
    if (reorgTop && realEntry && isJournalPage(realEntry) && !unborn.descriptor.openText) return 'journal';
    // W2: a page opened by "Write this" is written FOR a card, in Free Write (birth() leaves the device its own `journal` mark, so a reload agrees)
    // #146: the Guide's "Write this" asks for Draft (`openText`), against the Free Write rule below
    return !unborn.descriptor.openText && (entry?.pageType === 'manuscript' || entry?.origin === 'loose' || unborn.descriptor.graft) ? 'journal' : 'drafting';
  });
  // a page born where it stands keeps the stage it was born in, so a reload or a return restores it (the same device key; nothing new is saved)
  const wasUnborn = useRef(!!unborn);
  useEffect(() => {
    if (!wasUnborn.current || unborn) return;
    try { if (!localStorage.getItem(modeKey)) localStorage.setItem(modeKey, mode); } catch { /* blocked: a reload opens it in Draft */ }
  }, [!!unborn]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ITEM 84, TD4 — the selected stretch, read HERE (this surface's owner) and
  // handed to the Tutor as a plain read-only string. The panel gets text, never a
  // reference: A13 says it may hold no editor ref and no text setter, and the
  // build brief's §5 names the prop as the lawful shape. Gated on Draft because
  // that is the only mode whose roster can ask about a selection — Free Write
  // does no listening at all, and a selection drag fires per character.
  const draftSelection = useSurfaceSelection('.forward-only-editor', mode === 'drafting');


  const initialText = entry?.text ?? '';
  const [text, setText] = useState(initialText);
  const [modeSeed, setModeSeed] = useState(initialText);
  // THE NEXT EDITOR IS MADE FROM HER WORDS AS THEY STAND WHEN IT IS MADE, not as they stood when the change of mode was asked for (Fable, Dec 25). On a busy machine a letter typed between the two went into the old editor, and was gone with it: Escape out of Free Write, and on she writes
  const [seededFor, setSeededFor] = useState(mode);
  if (seededFor !== mode) { setSeededFor(mode); setModeSeed(text); }
  // #76 part 1: bumped when words another window saved are adopted; the editor is keyed on it, so it mounts again on the new text
  const [remount, setRemount] = useState(0);
  const caretAfterAdopt = useRef<{ start: number; end: number; focused: boolean } | null>(null);
  const focusBeforeAdopt = useRef<HTMLElement | null>(null);
  const [receded, setReceded] = useState(false);
  const [focused, setFocused] = useState(false);
  const [showPublish, setShowPublish] = useState(false); // Publish stub dialog (matches QuickSprint)
  // THE REORG: the whole-Doc publishing view laid over the paper (reorg/PublishView.tsx). Session state only: saved nowhere, and gone when she leaves the page.
  const [publishing, setPublishing] = useState(false);
  useEffect(() => { setPublishing(false); }, [entry.id]);
  // THE EXPORT WINDOW (Fable, Dec 23; Machina first): over the app, the page under it untouched. Session state only; the sheet it came from stays as it was, and the two share one pick of what goes out.
  const [exporting, setExporting] = useState(false);
  useEffect(() => { setExporting(false); }, [entry.id]);
  useEffect(() => { clearAskedReturn(); }, [id]);   // the return chip's press is spent once this page has opened
  // WORKSHOP (Nick, Nov 30; reorg/split/WorkshopSide.tsx): 'side' = she is in it with the right side up, 'in' = she closed the side and stayed. Session state only, like publishing: saved nowhere.
  const [workshop, setWorkshop] = useState<'off' | 'side' | 'in'>('off');
  useEffect(() => { setWorkshop('off'); }, [entry.id]);
  // WHERE SHE LAYS OUT (Fable, Dec 30, on Nick's word): Revise and Publish mark a page's end and a Section's. The Workshop opened from Revise does not: she is there for her readers
  const layingOut = (mode === 'revise' && workshop === 'off') || publishing;
  // E1 S2 — Publish's own quiet confirmation line (the existing ActionToast
  // pattern, reused per the brief's own "don't invent a new one" instruction).
  const publishToast = useActionToast();
  // AB2 S2 — ink color, lifted out of ModeStage so the sliver (CD1:
  // components/Sliver.tsx, a DeskFrame sibling) can control it; ModeStage
  // falls back to its own internal state when this isn't passed
  // (unframed/below-the-gate, untouched).
  const [penColor, setPenColor] = useState(PEN_INKS[0]);

  // Free Write is a typewriter for text and a sketch pad for drawing; `instrument` is which one the page is now. TEXT by default and not persisted (session-scoped): a page that remembered INK would open unable to type. [PageEditor §2]
  const [instrument, setInstrument] = useState<'text' | 'ink'>('text');
  // The page's ink, seeded from the row. Held in state (not read from `entry`
  // each render) for the same reason the Journal holds it: the stratum owns
  // the paint loop and a re-seed mid-stroke would fight it.
  const [strokes, setStrokes] = useState<Stroke[]>(() => getJournalEntry(id)?.strokes ?? []);
  // I4 — the drawer's "current pen", last-used, session-scoped like the mode.
  const [inkPen, setInkPen] = useState<InkPen>(INK_DEFAULT_PEN);
  const [eraserArmed, setEraserArmed] = useState(false);
  const inkSheetRef = useRef<HTMLDivElement>(null);
  const inkCaretRef = useRef<number | null>(null);   // VISUAL 1a.3: where her caret was when she left the words (read at blur, never on a keystroke)

  // what this mode lets the writer do to the page's ink, derived from mode and instrument, never stored: Free Write is `edit` in INK and `inert` in TEXT; Draft and Revise are `movable`. The ternary reaches `movable` only past `mode === 'journal'`, so Free Write can never acquire it by accident. [PageEditor §3]
  // VISUAL 1a.3: BUILD and EDIT have an INK tab in the reorg's Front menu. In the reorg SPRINT draws no menu, so it is never in ink (she could not get out), and the publishing view is words only
  const reorgFrontOn = useReorgPiece('front');
  const pageInk = reorgFrontOn && mode !== 'journal' && framed;   // the Front menu is framed only: a narrowed window has no INK tab, so no pen
  const instrumentNow: 'text' | 'ink' = (mode === 'journal' ? !reorgTop : pageInk && !publishing) ? instrument : 'text';
  const inkPermission: InkPermission =
    instrumentNow === 'ink' ? 'edit' : mode === 'journal' ? 'inert' : 'movable';
  // VISUAL 1a.3: another stage, the publishing view or another page puts the pen down, so typing always comes back with her
  useEffect(() => { if (reorgFrontOn) setInstrument('text'); }, [mode, publishing, id, reorgFrontOn, framed]);
  useEffect(() => { inkCaretRef.current = null; }, [mode, id]);
  // her caret back in her words, where she left it (the end, if she had none)
  const penDownToPage = () => {
    const el = editorRef.current;
    if (!el || !el.isConnected) return;
    el.focus({ preventScroll: true });
    setCaretOffset(el, inkCaretRef.current ?? splitAboveNotes(editorPlainText(el)).words.length, { preventScroll: true });
  };
  useStrayLetters(() => { if (instrument === 'text' && !publishing) penDownToPage(); });
  // the same way back for whoever covered the page and has left (the Guide walk): asked for by an event, nothing on the typing path
  useEffect(() => {
    const home = (e: Event) => { if (!editorRef.current?.isConnected) return; e.preventDefault(); penDownToPage(); };
    window.addEventListener(CARET_HOME, home);
    return () => window.removeEventListener(CARET_HOME, home);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // HOW A BUTTON CAME TO HOLD THE FOCUS (walk 6), noted as it arrives: at the key itself Chrome calls any focused button keyboard-focused, and her first space was taken as a press of the tab her mouse had pressed
  const heldByMouse = useRef(false);
  useEffect(() => {
    const came = (e: FocusEvent) => { heldByMouse.current = !(e.target as Element | null)?.matches?.(':focus-visible'); };
    document.addEventListener('focusin', came, true);
    return () => document.removeEventListener('focusin', came, true);
  }, []);
  // VISUAL 1a.3 - TYPING LANDS, ALWAYS (Fable, Nov 25). In BUILD and EDIT with the pen down, a typed character puts the pen down and goes into her words (the focus moves before the key's own
  // default act, so that very character lands). Fields keep their keys; a focused button keeps Space and Enter. Attached only while the pen is down, so nothing is on the typing path.
  useEffect(() => {
    if (!pageInk || instrumentNow !== 'ink') return;
    const onKey = (e: KeyboardEvent) => {
      // typing: a character, Enter, or an accent's dead key. AltGr reports Ctrl+Alt on Windows and is typing; any other Ctrl, Cmd or Alt chord is a shortcut
      const altGr = e.getModifierState?.('AltGraph');
      if (e.defaultPrevented || e.metaKey || (!altGr && (e.ctrlKey || e.altKey)) || (e.key.length !== 1 && e.key !== 'Enter' && e.key !== 'Dead')) return;
      const a = document.activeElement as HTMLElement | null;
      const inWords = !!a?.classList.contains('forward-only-editor');
      if (!inWords && a && (a.matches('input, textarea, select') || a.isContentEditable)) return;
      if (a?.closest('[role="dialog"], [role="alertdialog"], [aria-modal="true"], .wz-split-asset')) return;   // a dialog, or the Board beside the page, keeps its own keys
      // only a button her KEYBOARD brought the focus to keeps them: one her mouse pressed (the Ink tab, a color) still holds it (walk 6)
      if ((e.key === ' ' || e.key === 'Enter') && !heldByMouse.current && a?.matches('button, a, [role="button"], [role="tab"], [role="radio"]')) return;
      setInstrument('text');
      if (!inWords) penDownToPage();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageInk, instrumentNow]);

  // persist strokes, merging the LIVE text so a pending typed run is never clobbered (Free Write's text autosave is debounced). An unborn page has no row and a stroke is content: the row is written WITH the ink in one synchronous act (`birthWith`), never created empty first; an ink-only page is not empty. [PageEditor §4]
  const persistStrokes = (next: Stroke[]) => {
    setStrokes(next);
    if (unbornRef.current) {
      if (next.length === 0) return; // nothing drawn, nothing to be born for
      unbornRef.current.birthWith({ text: textRef.current, strokes: next });
      return;
    }
    const latest = getJournalEntry(id);
    if (!latest) return;
    saveJournalEntry({ ...latest, text: textRef.current, strokes: next });
  };

  // Entering INK puts the typewriter down: the editable is blurred, so the
  // caret is visibly dormant and keystrokes have nowhere to type. Leaving INK
  // does NOT auto-focus — the writer taps to resume, which is the same
  // "restored but blurred" rule the Journal's own stroke hardening uses, and
  // it keeps a mode flip from stealing focus out from under a click.
  useEffect(() => {
    if (instrumentNow !== 'ink') return;
    const el = inkSheetRef.current?.querySelector<HTMLElement>('.forward-only-editor');
    try { el?.blur(); } catch { /* */ }
    try { window.getSelection()?.removeAllRanges(); } catch { /* */ }
  }, [instrumentNow]);
  const forwardLock = useForwardLock();
  // ITEM 121 I6 (R15) — Free Write's Bold/Italic/Underline bracket state and
  // `applyFreeWriteFormat` are GONE with the STYLING zone that drove them.
  // The mechanism they used (Draft's FORMAT_MARK conventions and
  // ForwardOnlyEditor's `insertMarkerRef` escape hatch) is Draft's and stays;
  // only this surface's door onto it closes. See Sliver.tsx's I6 comment.
  // AB2 S4 — the Structure picker's one-time confirmation (prose page with
  // words -> screenplay). Switching an empty page is free (no modal).
  const [structureConfirm, setStructureConfirm] = useState(false);
  // AB3 S2 — the Page face's sending verbs. Genuinely new capability here
  // (PageEditor never had Move/Copy or Port-to-Board before this ticket —
  // "everything about a page" now includes typed/filed pages too, not just
  // the Journal's own authored surface). B2 S4 — Move/Copy (`addOpen`,
  // AddToSheet) RETIRES: superseded by the Places panel.
  const [portOpen, setPortOpen] = useState(false);
  // AB4 S2 — Pin, the fourth sending verb.
  const [pinOpen, setPinOpen] = useState(false);

  const textRef = useRef(text);
  textRef.current = text;
  // under 1100px words wrap differently, so a drawing on a Page WITH words stays out of sight there and a line says so (Fable, Dec 3). Taken once per narrow view, so nothing moves while she types
  const narrowWorded = useRef<boolean | null>(null);
  if (framed) narrowWorded.current = null;
  else if (narrowWorded.current === null) narrowWorded.current = text.trim() !== '';
  // PB1 — the live unborn handle, read from inside effect closures (flush, the
  // unmount teardown) that would otherwise capture a stale `unborn` from the
  // render in which they were created. Nulls itself at birth, so every guard
  // below stops applying the instant the row exists.
  const unbornRef = useRef(unborn);
  unbornRef.current = unborn;
  // "+ New Section" asks the Front menu's row for the new Section to take the caret (for its name), so this blank page does not take it at mount; read once, here (reorg/menuCarry.ts)
  const [nameFirst] = useState(() => sectionNameWanted() && isUnborn(id));
  const lastSavedRef = useRef(initialText);
  const editorRef = useRef<HTMLDivElement>(null);
  const citeAtRef = useRef<(cardId: string) => void>(() => {});
  // the small box under a cite (components/CiteBox.tsx): which cite, and whether it asked for her keys
  const [citeBox, setCiteBox] = useState<{ n: number; ask: boolean; /** her caret stood after the full stop it went before */ stop?: boolean } | null>(null);
  useEffect(() => { setCiteBox(null); }, [id]);
  // A SOURCES SECTION THAT BUILDS ITSELF (store/builtSources.ts; Fable, Dec 23): settled as she opens it (and again only when the editor is mounted anew), so the list never comes back over her caret
  const sourcesHere = reorgTop && !unborn && !!realEntry && specialOf({ id, name: entry.pageSettings?.name ?? '', template: entry.pageSettings?.template ?? null }) === 'sources';
  // A BOOK'S OWN PAGE, on a story (Fable, Dec 26): laid on the Page as a book lays it, with one gray line while it is empty (the app's, never in a file)
  const bookPage = reorgTop && !unborn && !!realEntry && menuTypeOf(id) === 'story' ? bookPageOf(entry.pageSettings?.name ?? '') : null;
  // THE QUESTION AN EMPTY SECTION OF A PRESET SHOWS (reorg/sectionAskHere.ts; Fable, Dec 26): the app's, gone at her first letter, never kept, counted or in a file. None in Free Write or Publish, and none where she turned them off
  const asking = useSectionQuestions();
  const wordless = !text.replace(/^\s*#{1,3}\s*$/, '').trim();   // (a heading she has emptied keeps its marker, and holds no word)
  // her Table of Contents, with nothing of hers in it: what it will say, in Draft and Revise (components/BuiltList.tsx)
  const contentsHere = reorgTop && mode !== 'journal' && !publishing && buildsContents({ ...entry, text }) ? contentsRows(id, docRun(id).parts) : [];
  const ask = asking && reorgTop && !unborn && !!realEntry && !bookPage && mode !== 'journal' && !publishing && wordless && !entry.strokes?.length ? askHere(id) : null;
  // (her first words in a preset's Headline are set as one: components/ForwardOnlyEditor.tsx)
  const headline = reorgTop && !unborn && !!realEntry && (mode === 'drafting' || mode === 'revise') && wordless && headlineHere(id);
  // A SECTION FROM HER WORLD builds itself the same way (store/worldSections.ts; Dec 24), and stays up with nothing to show: its page says so
  const worldHere = reorgTop && !unborn && !!realEntry && buildsWorld({ ...entry, text });
  // HER INDEX (store/bookIndex.ts) is settled the same way. `indexByHand`: she asked to write an empty one herself
  const [indexByHand, setIndexByHand] = useState<string | null>(null);
  const indexKey = `${id}|${mode === 'journal' ? 'free' : 'on'}|${remount}|${entry.pageSettings?.name ?? ''}`;
  const indexRef = useRef<{ key: string; on: boolean }>({ key: '', on: false });
  if (indexRef.current.key !== indexKey) indexRef.current = { key: indexKey, on: reorgTop && !unborn && !!realEntry && mode !== 'journal' && isIndexSection({ ...entry, text }) };
  const indexOn = indexRef.current.on && !publishing && indexByHand !== id;
  const listNow = () => (buildsOf(getJournalEntry(id) ?? entry) ? worldText(getJournalEntry(id) ?? entry) : sourceList(id, citedInDoc(getJournalEntry(id) ?? entry)));
  const builtKey = `${id}|${mode === 'journal' ? 'free' : 'on'}|${remount}`;
  const builtRef = useRef<{ key: string; on: boolean }>({ key: '', on: false });
  if (builtRef.current.key !== builtKey) builtRef.current = { key: builtKey, on: mode !== 'journal' && !publishing && (worldHere || (sourcesHere && buildsItself({ ...entry, text }) && !!listNow())) };
  const built = builtRef.current.on && !publishing;
  // while it is on the screen a change in what is cited draws it again
  const [, setBuiltDrawn] = useState(0);
  useEffect(() => (built ? subscribe(() => setBuiltDrawn((n) => n + 1)) : undefined), [built, id]);
  const [builtUndo, setBuiltUndo] = useState<{ id: string; text: string } | null>(null);
  // whether her caret is on a note's own line, as the page last saw it: a press in a menu takes the selection away and must not change the answer
  const noteLineRef = useRef(false);
  const citeOnNote = () => {
    const el = editorRef.current, sel = el && getSelectionOffsets(el);
    if (sel) { const at = Math.max(sel.start, sel.end); noteLineRef.current = textRef.current.startsWith('[^', textRef.current.lastIndexOf('\n', at - 1) + 1); }
    return noteLineRef.current;
  };
  const citeOnNoteRef = useRef(citeOnNote);
  citeOnNoteRef.current = citeOnNote;
  useEffect(() => { setCiteInsert((cardId) => citeAtRef.current(cardId), () => citeOnNoteRef.current()); return () => setCiteInsert(null); }, []);
  // TOOLS #14-r3: the size box's HELD highlight (see holdSizeSelection below). A hook, so it lives up here with the others, above the vanished-page early return - r2 put it below that return (hooks-order-ast red)
  const heldSelRef = useRef<{ start: number; end: number } | null>(null);
  // ITEM 122 — the Draft rail's active state. Read from the DOM caret rather
  // than threaded through a new prop: `editorRef` is already the editor's own
  // host div here (the same one `applyCaret` writes through), and
  // `getCaretOffset` is the shared reader every other caret path uses, so this
  // adds no plumbing and cannot disagree with the caret the formatter acts on.
  const [draftMarks, setDraftMarks] = useState({ bold: false, italic: false, underline: false, strike: false, sup: false, sub: false });
  // the caret line's heading level, and where the small floating +/- sits while a heading is selected [PageEditor §5]
  const [headingLevel, setHeadingLevel] = useState<number | null>(null);
  // the caret line is a quote: the Text menu's Quote Aa wears its line (EXPORT, Dec 25)
  const [quoteOn, setQuoteOn] = useState(false);
  // the lists' box reads the caret line's list: its kind, its start and whether it carries on (store/listKeys.ts listInfoAt); kept by value so a caret that stays in the same list does not draw the page again
  const [listInfo, setListInfo] = useState<ListInfo | null>(null);
  const [headingPop, setHeadingPop] = useState<{ x: number; y: number } | null>(null);
  // FONT-SPAN: whether words are highlighted on the page, and their face - the Typeface section's scope and brass read it
  const [fontSel, setFontSel] = useState<{ has: boolean; face: string | null | 'mixed'; size: number | null | 'mixed' }>({ has: false, face: null, size: null });   // and its size [PageEditor §6]
  // ITEM 121 I6 — FX7 S2's rail-driven marker-insertion escape hatch is gone
  // with the STYLING zone that was its only caller. ForwardOnlyEditor's
  // `insertMarkerRef` PROP is deliberately left standing: it is that shared
  // component's own seam, not this surface's chrome, and reaching into a
  // component three other hosts render to delete an API nobody currently
  // passes is past what R15 chartered. Disclosed in the offer as a now-unused
  // seam rather than swept on this lane's authority.
  // ITEM 158 — THE SEAM ITEM 121 LEFT STANDING FINALLY HAS A CALLER. The note
  // above records `insertMarkerRef` as a now-unused prop kept because it is
  // ForwardOnlyEditor's own seam rather than this surface's chrome. Free
  // Write's Tab is its first legitimate user: the editor sets it to its OWN
  // input path in forward-only mode (and to null in Draft), so a tab inserted
  // through it travels exactly the road a typed character does — persisted,
  // undone and decorated by the same machinery, with no second write path.
  const insertMarkerRef = useRef<((text: string) => void) | null>(null);
  // DICTATE (TUTOR-B): a finished phrase goes in as typed words do, once, with one space between it and what is there
  const speakRef = useRef<((text: string) => void) | null>(null);
  const say = (phrase: string) => { const now = textRef.current; noteSpoken(wordsIn(phrase)); speakRef.current?.(now === '' || /\s$/.test(now) ? phrase : ` ${phrase}`); };
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  // Warm start (F2) — captured once at mount (the hook strips the one-shot state).
  const location = useLocation();
  // A MENTION OPENED FROM HER INDEX (reorg/IndexWindow.tsx): its words are selected, in the middle of the window, once the page is drawn
  const showAt = (location.state as { wzShowAt?: { start: number; end: number } } | null)?.wzShowAt;
  useEffect(() => {
    if (!showAt || mode === 'journal') return;
    let tries = 0, timer = 0;
    const go = () => {
      const el = editorRef.current;
      if (!el || !rangeFromPlainOffsets(el, showAt.start, showAt.end)) { if (tries++ < 40) timer = window.setTimeout(go, 50); return; }
      el.focus({ preventScroll: true });
      setSelectionOffsets(el, showAt.start, showAt.end);
      window.getSelection()?.anchorNode?.parentElement?.scrollIntoView({ block: 'center' });
    };
    timer = window.setTimeout(go, 50);
    return () => window.clearTimeout(timer);
  }, [id, location.key]);
  const warmRef = useRef(!!(location.state as { warmStart?: boolean } | null)?.warmStart);
  const warmWrapRef = useRef<HTMLDivElement>(null);
  const warm = useWarmStart(warmRef.current, editorRef, warmWrapRef);

  // HB1 S2/S3 — the first-run gate. Captured once at mount, the exact same
  // one-shot-navigation-state pattern as warmRef above (components/
  // Arrival.tsx's Write door sets this only on the page it just created,
  // only during first run) — never re-armed by a later reload of this same
  // page (location.state doesn't survive a reload; F3 rules that as an
  // accepted edge case, not a resume feature this ticket builds) and never
  // true on any OTHER page. F4 — framed (>=1100px) only; below the gate the
  // ref may be true but nothing ever reads it (legacy JSX stays untouched).
  const firstRunGateRequested = useRef(
    !!(location.state as { firstRunGate?: boolean } | null)?.firstRunGate && !getFirstRunComplete(),
  );
  // THE VISIT'S GOAL (piece E, behind ?intake=1): a Page a signed-in Start Writing opened carries a goal of 250 words for as long as it is open, held in memory and never saved
  const visitGoalRequested = useRef(INTAKE_GATE && !!(location.state as { visitGoal?: boolean } | null)?.visitGoal);
  useEffect(() => {
    if (!visitGoalRequested.current) return undefined;
    setVisitGoal({ n: 250, unit: 'words' });
    return () => setVisitGoal(null);
  }, []);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  // ITEM 122 — recompute on `selectionchange`, which is the ONLY event that
  // fires for every way a caret can move: typing, clicking, arrow keys, and the
  // programmatic moves the formatter itself makes. Listening to keyup or click
  // instead would leave the buttons lying after any of the others — which is
  // precisely the "stuck highlight" complaint this item exists to answer, and
  // it would be embarrassing to reintroduce it while fixing it.
  useEffect(() => {
    if (mode !== 'drafting') return;
    // The heading line the floating +/- sits beside, as plain offsets from the last full recompute. A scroll changes nothing the recompute derives, so it only re-places the pop, while one is shown, at most once a frame (the full recompute reads the whole page's innerText, and the typewriter scrolls on every line). [PageEditor §7]
    let popLine: { ls: number; le: number } | null = null;
    let raf = 0;
    const place = (ls: number, le: number) => {
      const el = editorRef.current;
      if (!el) return;
      const lineRange = rangeFromPlainOffsets(el, ls, le);
      const rects = lineRange ? [...lineRange.getClientRects()].filter(r => r.width > 0) : [];
      if (rects.length === 0) { setHeadingPop(null); return; }
      const last = rects[rects.length - 1];
      const col = el.getBoundingClientRect();
      const POP_W = 56;
      setHeadingPop(last.right + 8 + POP_W <= col.right
        ? { x: Math.round(last.right + 8), y: Math.round(last.top + (last.height - 24) / 2) }
        : { x: Math.round(col.left - POP_W - 8), y: Math.round(rects[0].top + (rects[0].height - 24) / 2) });
    };
    const recompute = () => {
      const el = editorRef.current;
      if (!el) return;
      const offset = getCaretOffset(el);
      const plain = editorPlainText(el);   // TYPING-LATENCY: the rows' shadow text (today's innerText read when it cannot be trusted)
      const lit = offset == null ? { bold: false, italic: false, underline: false, strike: false, sup: false, sub: false } : marksAt(plain, offset);
      // A held italic (an empty italic is not stored - store/draftFormat.ts) lights I while the caret is where it will be typed.
      const held = hiddenMarkEditingFor(el)?.pendingMark();
      if (held && !held.exit && held.mark === '*' && offset === held.at) lit.italic = true;
      // a held superscript or subscript (an empty subscript is never stored - `~~` is strike) lights its button the same way
      if (held && !held.exit && (held.mark === '^' || held.mark === '~') && offset === held.at) lit[held.mark === '^' ? 'sup' : 'sub'] = true;
      // card-held-italic: a style pressed OFF at its run's end is unlit while the caret waits there (the next letter will be plain)
      if (held && held.exit && offset === held.at) { const k = MARK_KIND[held.mark]; if (k) lit[k] = false; }
      setDraftMarks(lit);
      const lead = offset == null ? null : lineLeadAt(plain, offset);
      const level = lead?.level ?? null;
      setHeadingLevel(level);
      setQuoteOn(!!lead?.quote);
      { const li = offset == null ? null : listInfoAt(plain, offset); setListInfo((prev) => (JSON.stringify(prev) === JSON.stringify(li) ? prev : li)); }
      // FONT-SPAN: a highlight on the page, and the face of its words (the same selectionchange that lights B and I)
      {
        const fs = window.getSelection();
        const ranged = !!fs && fs.rangeCount > 0 && !fs.isCollapsed && !!fs.anchorNode && !!fs.focusNode && el.contains(fs.anchorNode) && el.contains(fs.focusNode);
        const fo = ranged ? getSelectionOffsets(el) : null;
        const lo = fo ? Math.min(fo.start, fo.end, plain.length) : 0;
        const hi = fo ? Math.min(Math.max(fo.start, fo.end), plain.length) : 0;
        const next = fo && hi > lo ? { has: true, face: fontFaceAt(plain, lo, hi), size: fontSizeAt(plain, lo, hi) } : { has: false, face: null, size: null };
        setFontSel((prev) => (prev.has === next.has && prev.face === next.face && prev.size === next.size ? prev : next));
      }
      // The floating +/-: shown only while a selection sits on a heading line, placed where it never covers a word (past the heading's last line, else in the column's left margin); a fixed overlay, so the page never moves. [PageEditor §8]
      const sel = window.getSelection();
      const o = level !== null && sel && !sel.isCollapsed ? getSelectionOffsets(el) : null;
      if (!o) { popLine = null; setHeadingPop(null); return; }
      const ls = plain.lastIndexOf('\n', Math.max(0, o.start - 1)) + 1;
      let le = plain.indexOf('\n', o.start);
      if (le === -1) le = plain.length;
      popLine = { ls, le };
      place(ls, le);
    };
    // A scroll anywhere (the page's own scroller included): no recompute - only the shown pop is re-placed, once per frame.
    const onScroll = () => {
      if (!popLine || raf) return;
      raf = requestAnimationFrame(() => { raf = 0; if (popLine) place(popLine.ls, popLine.le); });
    };
    document.addEventListener('selectionchange', recompute);
    window.addEventListener('scroll', onScroll, true);
    recompute();
    return () => {
      document.removeEventListener('selectionchange', recompute);
      window.removeEventListener('scroll', onScroll, true);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mode, text]);

  // AT THE HUNDREDTH WORD THE PAGE GOES OVER INTO DRAFT (Fable, Dec 25): her caret where it is, and no key stopped. After this task, so a key already waiting is typed on the Page she is on;
  // then in one go (flushSync), so none falls between the two editors. A word being composed (a phone keyboard, dictation) is let finish first.
  const composing = useRef(false);
  useEffect(() => {
    const on = () => { composing.current = true; }, off = () => { composing.current = false; };
    window.addEventListener('compositionstart', on, true); window.addEventListener('compositionend', off, true);
    return () => { window.removeEventListener('compositionstart', on, true); window.removeEventListener('compositionend', off, true); };
  }, []);
  const modeNow = useRef(mode);
  modeNow.current = mode;
  const toDraft = () => {
    window.setTimeout(function go() {
      if (composing.current) { window.addEventListener('compositionend', () => window.setTimeout(go, 0), { once: true }); return; }
      if (modeNow.current !== 'journal') return;
      caretToEndRef.current = true;
      flushSync(() => switchModeRef.current('drafting'));
    }, 0);
  };
  const { gateActive, gateWords, gateReached } = useFirstRunGate({ framed, firstRunGateRequested, gateUnlocked, text, setGateUnlocked, onReached: toDraft });
  // THE FIRST-OPEN CHOOSER (flourish-v3 §4): on the first run, before the gate, while no theme has ever been chosen. Read from the door's own mark, so a narrow window (no gate) is asked too
  const [choosing, setChoosing] = useState(() => !!(location.state as { firstRunGate?: boolean } | null)?.firstRunGate && !themeChosen());
  const chooser = choosing ? <ThemeChooser onChosen={() => { setChoosing(false); window.setTimeout(() => document.querySelector<HTMLElement>('.forward-only-editor')?.focus(), 0); }} /> : null;

  // F5 — TTFK session for this chapter/support page. projectId carries the binder;
  // firstKeystroke rides the same onForward seam as the warm release below.
  const noteSessionKeystroke = useSessionLog('page', {
    projectId: () => entry?.projectId ?? null,
    words: () => wordCount(textRef.current),
    // PB1 — a page that was never born leaves no session row: telemetry for a
    // room nobody entered is its own litter. The keystroke that BIRTHS the page
    // is still measured, because by the time this getter runs at teardown the
    // page has a row and `unbornRef` has nulled itself.
    enabled: () => !unbornRef.current,
  });

  usePageTypewriter({ mode, id, initialText, textRef });

  // W2 — the way back. Scroll lives on ModeStage's internal .mode-scroll box
  // (surfaceRef is the .mode-page ancestor the host already owns); caret
  // lives on the ForwardOnlyEditor host div (editorRef). Mode itself is
  // already restored independently via the per-page localStorage key above —
  // this hook doesn't need to touch it.
  useWayBack({
    entryId: id,
    // PB1 — an unborn page is not a place to be returned to: it has no row, so
    // a return chip pointing at it would resolve to nothing. Reuses the option
    // B1 already added for system boards rather than inventing a second way to
    // opt out.
    participatesInWayBack: !unborn,
    mode,
    scrollEl: () => surfaceRef.current?.querySelector<HTMLElement>('.mode-scroll') ?? null,
    editorEl: () => editorRef.current,
    applyScrollY: y => { const el = surfaceRef.current?.querySelector<HTMLElement>('.mode-scroll'); if (el) { endOpenSettles(); el.scrollTop = y; } },
    applyCaret: offset => { if (editorRef.current) { setCaretOffset(editorRef.current, offset); editorRef.current.dispatchEvent(new Event(CARET_PLACED)); } },
  });

  useLineMeasure(editorRef, `${id}|${mode}|${remount}|${typeStyle.fontFamily ?? ''}|${typeStyle.fontSize ?? ''}|${barTheme}`);   // how long a line of hers is, for a goal in lines
  const herPlace = useHerPlace({ id, mode, editorRef, textRef, caretLeft: inkCaretRef, scrollEl: () => surfaceRef.current?.querySelector<HTMLElement>('.mode-scroll') ?? null });
  const switchMode = (next: EditorMode) => {
    if (next === mode) return;
    herPlace.note();
    setMode(next);   // her words go with it where the new editor is made (`seededFor`)
    // Free Write puts the row of modes away, and the keyboard was on it: it goes into her words, as the other modes send it (the walk with no mouse, Dec 25: a space typed first went nowhere)
    const home = (tries: number): void => { if (document.activeElement === document.body) penDownToPage(); else if (tries) window.setTimeout(() => home(tries - 1), 150); };
    if (next === 'journal') window.setTimeout(() => home(4), 60);
    localStorage.setItem(modeKey, next);
  };

  // FLUX3 S4 (draft 21 §6): Flux's Jacked In is the free-writing mode; an Esc tap or F9 inside it leaves to BUILD (Draft) on this same doc, the caret at the end of
  // her text. The event comes from src/flux3/FluxJackedIn.tsx; nothing else sends it, so every other theme is untouched.
  const switchModeRef = useRef(switchMode);
  switchModeRef.current = switchMode;
  // THE TITLE PAGE'S TEMPLATE BUTTONS (PRESETS-B; store/titleTemplates.ts). What she picked lasts until she leaves the stage or the page, and the dismissal lasts the visit (reorg/templateAsk.ts): nothing is saved.
  const templatesTick = useSyncExternalStore(subscribeTemplates, templatesVersion, templatesVersion);
  const [layout, setLayout] = useState<{ id: string; pick: LayoutId } | null>(null);
  const [importing, setImporting] = useState<string | null>(null);   // Import References' sheet, over this Section
  useEffect(() => { setLayout(null); setImporting(null); }, [mode, id]);
  // a thesis or a dissertation, by its Sections' names (store/titleTemplates.ts)
  const thesisHere = (e: JournalEntry): boolean => isThesisLike(partsOfDoc(e).parts.map((p) => (p.named ? p.name : '')));
  // A PAPER'S FIRST PAGE IS ITS STYLE'S (Fable, Dec 26, 10:28): while her Title Page is empty and a guide is chosen, by its button or from the Style menu, that guide's page stands there to fill. A Section
  // with a word of hers in it is never touched; MLA's is called Heading Block, as its preset has it.
  const paperStyle = menuTypeOf(id) === 'paper' ? styleGuideOf(id) : null;
  useEffect(() => {
    if (mode !== 'drafting' || !paperStyle || textRef.current !== '' || templatesPutAway(id)) return;
    const guides: LayoutId | null = paperStyle === 'mla' ? 'mla' : paperStyle === 'apa' ? 'apa-student' : paperStyle === 'chicago' ? 'chicago' : null;
    const e = getJournalEntry(id), named = e?.pageSettings?.name ?? '';
    const pick: LayoutId | null = guides && e && thesisHere(e) ? 'dissertation' : guides;   // a thesis's first page is its own under any guide
    if (!pick || !e || specialOf({ id, name: named, template: e.pageSettings?.template ?? null }) !== 'title') return;
    const want = pick === 'mla' ? 'Heading Block' : 'Title Page';
    if (/^(title page|heading block)$/i.test(named.trim()) && named !== want) renamePart(id, want);
    if (e.pageSettings?.template === 'title') setPartTemplate(id, null);
    setLayout({ id, pick });
  }, [mode, id, paperStyle]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (takeAsk(id)) switchModeRef.current('drafting'); }, [id, templatesTick]);   // "Show Templates" from a Section's row: the buttons are a Draft thing
  // Free Write, however she gets there, is outside Workshop
  useEffect(() => { if (mode === 'journal') setWorkshop('off'); }, [mode]);
  // #146: the Guide sends her here to write (reorg/pageStage.ts openInText): a page already on screen in Free Write leaves it for Draft
  useEffect(() => {
    const onText = (e: Event) => { if ((e as CustomEvent).detail === id) switchModeRef.current('drafting'); };
    window.addEventListener(OPEN_IN_TEXT, onText);
    return () => window.removeEventListener(OPEN_IN_TEXT, onText);
  }, [id]);
  // Before You Export sends her to this Section's own tools (reorg/worldDoor.ts): the Publish view and Free Write have no Sections tab to show them in
  useEffect(() => {
    const show = () => { setPublishing(false); if (mode === 'journal') switchModeRef.current('drafting'); };
    window.addEventListener(SHOW_SECTIONS, show);
    return () => window.removeEventListener(SHOW_SECTIONS, show);
  }, [mode]);
  const caretToEndRef = useRef(false);
  useEffect(() => {
    const onLeave = () => { caretToEndRef.current = true; switchModeRef.current('drafting'); };
    window.addEventListener(LEAVE_JACK_EVENT, onLeave);
    return () => window.removeEventListener(LEAVE_JACK_EVENT, onLeave);
  }, []);
  useEffect(() => {
    if (mode !== 'drafting' || !caretToEndRef.current) return undefined;
    if (herPlace.back.current) { caretToEndRef.current = false; return undefined; }   // nothing was written in Free Write: she is where she was
    let raf = 0;
    let tries = 0;
    const place = () => {
      const ed = editorRef.current;
      // preventScroll (#112, with #53's opening cut): a plain focus() on a tall editable scrolls the page to its top, which undid the landing of the writing line and, on a page that only just overflows, cut the first line; openCaret rests the page on a whole line (store/caretInView.ts)
      if (ed && ed.isConnected) { caretToEndRef.current = false; ed.focus({ preventScroll: true }); setCaretOffset(ed, editorPlainText(ed).length, { preventScroll: true }); openCaret(ed); return; }
      if ((tries += 1) < 30) raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(place); });
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // R1 (Fable, Nov 22, MONDAY BLOCKER): a Part opened by her own move between Parts (the arrow, the Part foot's line, the Parts list: reorg/partFocus.ts) takes her caret - the focus in this editor, at the START of a Draft Part, at the end of a
  // Free Write one - so the next key types. PageEditor focused only an empty page and the move just opened this one, so the focus stayed on the body and her letters went nowhere. Any other way of opening a page leaves it as it was.
  useEffect(() => {
    if (!takePartFocus(entry.id)) return undefined;
    let raf = 0;
    let tries = 0;
    const place = () => {
      const ed = editorRef.current;
      if (ed && ed.isConnected) {
        const rows = !!ed.querySelector('.wz-row');   // Draft and Revise draw one row a line: a caret at the start; Free Write's insertion point is the end
        ed.focus({ preventScroll: true });
        if (herPlace.back.current) return;   // she has been on this Section while the app is open: she is where she was (store/herPlaces.ts)
        setCaretOffset(ed, rows ? 0 : editorPlainText(ed).length);
        return;
      }
      if ((tries += 1) < 40) raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(place); });
    return () => cancelAnimationFrame(raf);
  }, [entry.id]);

  const reconcileRef = useRef<() => boolean>(() => false);
  const lastTypedAtRef = useRef(0);   // when she last pressed a key in this editor: the page is not rebuilt under her fingers
  const { flush, onTextChange } = usePageAutosave({ unbornRef, id, textRef, lastSavedRef, setText, text, reconcileRef });
  // HER MARKS GO WITH HER WORDS (Fable's yes, Dec 26; pageEditor/useMarksFollow.ts): a mark on words moves with them, in the same frame, and is saved with them
  const follow = useMarksFollow({ on: framed, sheetRef: inkSheetRef, textRef, strokes, inkKey: id, keep: (moved) => { lastSavedRef.current = textRef.current; persistStrokes(moved); } });
  const onWords = (next: string) => { follow(next); onTextChange(next); };
  // THE REORG - moving between Parts (reorg/PartMoves.tsx) saves her typing first, then goes: one stable function, so the memoized moves never
  // need this render's closure (they render on a move, never on a keystroke)
  const leaveRef = useRef<() => void>(() => {});
  leaveRef.current = () => { flush(); flushNow(); };
  const [leaveStable] = useState(() => () => leaveRef.current());
  // THE EXPORT WINDOW'S OTHER WAYS IN (Nick, Dec 21): Export on This Page in the Pages menu, and Ctrl + Shift + E (reorg/exportDoor.ts). What she typed is saved first.
  useExportDoor(id, reorgUplink && reorgTop && !!realEntry, () => { leaveRef.current(); setExporting(true); }, () => leaveRef.current());
  // THE REORG - the Parts tab's "Split here" (Fable, Nov 19 9:20 pm; INK's splitPart): her words are saved first, then the Part is cut at her
  // caret (the editor's own plain offsets, the coordinates its text is stored in). The tail is a new Part directly below; this page keeps the head,
  // which the editor adopts through #76's own path (nothing unsaved here, so the stored head is shown). No caret in the page: nothing is cut.
  const splitRef = useRef<(/** where to cut; absent: her caret */ at?: number) => ReturnType<NonNullable<PartsHost['splitHere']>>>(() => ({ ok: false, why: 'text' }));
  splitRef.current = (at?: number) => {
    if (unbornRef.current) return { ok: false, why: 'text' };
    const ed = editorRef.current;
    const sel = at !== undefined ? { start: at } : ed && ed.isConnected ? getSelectionOffsets(ed) : null;
    if (!sel) return { ok: false, why: 'caret' };
    flush(); flushNow();
    const r = splitPart(id, sel.start, textRef.current);
    if (!r.ok) return { ok: false, why: 'text' };
    // P3-mode (Fable, Nov 22, RULED): the Part she cuts opens in the mode it was cut from - this page's own per-page mode (the key the mode switch writes) is put on the tail, nothing new is saved. Without it a
    // manuscript tail has no saved mode and opens in Free Write, the Typewriter zoom and no Front menu, on every split made in Draft.
    try { localStorage.setItem(`wrizo-mode-page-${r.tailId}`, mode); } catch { /* storage refused: the tail opens in its default posture */ }
    flushNow();
    return { ok: true, token: r.token };
  };
  // THE NEXT SECTION, FROM HER CARET (Fable, Dec 26; Nick, Dec 25: "is there a reason a writer can't just make every chapter a new section?"). Ctrl + Enter (Word's own key for a new page), the right-click's "New
  // Section From Here" and New Section at the foot of the last Section are one act, in Draft. At the end of the last Section it is the Sections list's New Section: nothing is kept until she writes in it. Anywhere
  // else the words below her caret go with it (`end`: none do). She lands on it, her caret at its start; Ctrl + Z there brings her back and puts the words together again. A Section that begins at her caret already is left alone.
  const sectionRef = useRef<(end?: boolean) => void>(() => {});
  sectionRef.current = (end = false) => {
    if (unbornRef.current || mode !== 'drafting') return;
    const ed = editorRef.current, sel = !end && ed && ed.isConnected ? getSelectionOffsets(ed) : null;
    const whole = textRef.current;
    let from = end ? whole.length : sel?.start;
    const now = getJournalEntry(id);
    while (from !== undefined && whole[from] === '\n') from += 1;   // pressed at the end of a line: the next Section begins with its words, not with an empty line
    if (from === undefined || !now || now.pageType === 'script' || !whole.slice(0, from).trim()) return;
    const doc = partsOfDoc(now);
    if (!whole.slice(from).trim() && doc.here === doc.parts.length) {
      leaveRef.current();
      const r = ensureDoc(id);
      if (!r.ok) return;
      flushNow();
      movingToSection(NEW_SECTION);
      navigate(unbornHref({ binderId: r.docId, structure: null, partName: '' }), { state: { [SECTION_AFTER]: id } });
      return;
    }
    const r = splitRef.current(from);
    if (!r.ok) return;
    const { token } = r;
    reconcileRef.current();   // this page takes its own half now, under her hand: nothing of the other is left in it to be saved back
    const back = routeForEntry(getJournalEntry(id)!);
    // (taken back, she is on the first of the two before the second goes, as a join does it: a page whose Section is gone sends her to the front door)
    noteOwnAct({ before: { [id]: token.whole }, after: { [id]: token.head, [token.tailId]: token.tail }, redo: () => false,
      undo: () => { if (getJournalEntry(id)?.text !== token.head || getJournalEntry(token.tailId)?.text !== token.tail) return false; homing = token; navigate(back, { replace: true, state: { [SECTION_HOME]: token.tailId } }); return true; } });
    forgetPlace(token.tailId);
    wantPartFocus(token.tailId);
    navigate(routeForEntry(getJournalEntry(token.tailId)!));
  };
  const [newSection] = useState(() => () => sectionRef.current(true));
  const sectionAfter = useRef<unknown>(null);   // a new Section made from the end of another: which one (in the address's own state, never stored)
  sectionAfter.current = (location.state as Record<string, unknown> | null)?.[SECTION_AFTER];
  useEffect(() => {
    if (mode !== 'drafting' || !reorgTop) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.isComposing || !(e.target as Element | null)?.closest?.('.forward-only-editor')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) sectionRef.current();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [mode, reorgTop]);
  const [partsHost] = useState<PartsHost>(() => ({ flush: () => leaveRef.current(), splitHere: () => splitRef.current() }));

  // #76 PART 1 - another window saved this page and this one has nothing unsaved: show the saved words now. The editor mounts again on them (keyed on `remount`), and a writer who was in it keeps focus and her caret (clamped to the new text).
  const adoptOtherWindowText = (next: string, how: { lastSaved: string; base?: string; theirs?: string; mapCaret?: (offset: number) => number }) => {
    const ed = editorRef.current;
    // #82: her undo history is kept: every state in it takes the other window's words (a three-way merge from the text this editor last agreed with the record on), and the editor that mounts on `next` takes it over
    const undo = ed && ed.isConnected ? getRegisteredUndoStack(ed) : undefined;
    if (undo && how.base !== undefined && undo.peek().text === textRef.current) {
      const base = how.base, theirs = how.theirs ?? next, shown = textRef.current;
      const carry = throughArrival(base, theirs);
      undo.rebase((t) => (t === shown ? next : carry(t)));
      carryUndoStack(undo);
    }
    const had = !!ed && ed.isConnected && !!document.activeElement && ed.contains(document.activeElement);
    // her caret is kept whether or not the editor has focus (a window she is not in still has a caret in it); a merged text maps it to where the same character now is
    const sel = ed && ed.isConnected ? getSelectionOffsets(ed) : null;
    const through = how.mapCaret ?? ((o: number) => mapCaretThrough(textRef.current, next, o));   // textRef still holds what the editor showed
    const place = sel ? { start: through(sel.start), end: through(sel.end) } : null;
    caretAfterAdopt.current = place ? { ...place, focused: had } : had ? { start: next.length, end: next.length, focused: true } : null;
    focusBeforeAdopt.current = !had && document.activeElement instanceof HTMLElement ? document.activeElement : null;   // a writer who was NOT in the page keeps her focus where it was
    lastSavedRef.current = how.lastSaved;   // what was adopted from the other window: when the merged text differs from it, the editor's next save writes the merge
    textRef.current = next;
    setText(next);
    setModeSeed(next);
    setRemount((n) => n + 1);
  };
  // #76 - RECONCILE this page with its record. `base` is what this editor last saved or loaded (lastSavedRef), `mine` what it shows, `theirs` what the record holds now. The record is the same as either: nothing to do. Nothing unsaved here: show
  // the record's words. Unsaved words here: the three are merged (store/textMerge.ts), the merge is SAVED at once and shown, and the page says so once. Never a save of `mine` over words `theirs` has that `mine` has not seen.
  const reconcilingRef = useRef(false);   // saving the merge tells every screen (notify), this one included: that echo must not merge the merge again
  const reconcile = (): boolean => {
    if (unbornRef.current || reconcilingRef.current) return false;
    reconcilingRef.current = true;
    try { return reconcileNow(); } finally { reconcilingRef.current = false; }
  };
  const reconcileNow = (): boolean => {
    const latest = getJournalEntry(id);
    if (!latest) return false;
    const theirs = latest.text ?? '', mine = textRef.current, base = lastSavedRef.current;
    if (theirs === base || theirs === mine) return false;
    if (mine === base) { noteMerge({ at: 'adopt', mine, theirs }); adoptOtherWindowText(theirs, { lastSaved: theirs, base, theirs }); return true; }
    const r = mergeText(base, mine, theirs);
    noteMerge({ at: 'merge', base, mine, theirs, out: r.text });
    saveJournalEntry({ ...latest, text: r.text });
    adoptOtherWindowText(r.text, { lastSaved: r.text, base, theirs, mapCaret: r.mapCaret });
    if (r.kept) announceKeptBoth(id);
    return true;
  };
  reconcileRef.current = reconcile;
  // Ctrl + Z right after a Replace or a Rename (store/ownAct.ts): what she typed is saved first, the act goes back everywhere, and this page takes its words from the record now, under her hand
  const ownStep = useCallback((way: 'undo' | 'redo'): boolean => {
    // a new Section with nothing in it yet: back to the end of the one it came from
    const source = unbornRef.current && way === 'undo' && typeof sectionAfter.current === 'string' ? getJournalEntry(sectionAfter.current) : null;
    if (source) { navigate(routeForEntry(source), { replace: true }); return true; }
    if (unbornRef.current || !stepOwnAct(id, () => { leaveRef.current(); return textRef.current; }, way)) return false;
    reconcileRef.current();
    return true;
  }, [id]);
  useExternalPageText({ id, unbornRef, lastTypedAtRef, reconcileRef });
  // THE REORG - a join of the Part she was on arrives here, on the Part above, as route state (reorg/PartsList.tsx): it runs once this page has
  // mounted, when the page it deletes is gone (so that page's not-found guard never fires), and after the subscription above, so this page
  // adopts the joined words through #76. The state is spent first (replaced away), so a reload or Back never joins again.
  const joinFrom = reorgTop ? (location.state as Record<string, unknown> | null)?.[REORG_JOIN_STATE] : undefined;
  useEffect(() => {
    if (typeof joinFrom !== 'string') return;
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    joinPart(joinFrom);
    flushNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinFrom]);
  const homeFrom = (location.state as Record<string, unknown> | null)?.[SECTION_HOME];
  useEffect(() => {
    if (typeof homeFrom !== 'string') return;
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    const token = homing;
    homing = null;
    if (token?.tailId !== homeFrom || token.sourceId !== id || !undoSplit(token)) return;
    purgeEntry(token.tailId);   // its words are all back here: nothing of it is left for the Trash
    flushNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeFrom]);
  // the notes of the Sections before this one, so the numbers drawn here run on (store/noteMarks.ts): read again when the store changes, not on a keystroke of hers
  const [notesBefore, setNotesBefore] = useState<NoteBase>({ fn: 0, en: 0 });
  // how many figures and tables the Sections above this one hold: the page's own numbers (store/figureNumbers.ts: an attribute on each caption) start after them; worked out, never saved
  const [figuresBefore, setFiguresBefore] = useState<{ f: number; t: number }>({ f: 0, t: 0 });
  const rebased = useRef<string | null>(null);
  // the cites on this page print by its guide, from the Source Cards (store/citePrinter.ts); a change in the store prints them again, and only where there are any
  const baseRef = useRef(notesBefore);
  baseRef.current = notesBefore;
  useEffect(() => {
    const print = () => { setCitePrinter(citePrinterFor(id, dt), citeNamerFor(dt), citeOrderFor(id)); const ed = editorRef.current; if (ed) { printCites(ed); numberNotes(ed, baseRef.current); } };
    print();
    return subscribe(() => { if (editorRef.current?.querySelector('.md-cite')) print(); });
  }, [id]);
  // a press on a cite opens its Source Card beside the page, by the dock a linked Card already opens in (no departure; the page stays)
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const cite = (e.target as Element | null)?.closest?.('.forward-only-editor .md-cite');
      if (!cite || cite.closest('.wz-letter-measure') || !window.getSelection()?.isCollapsed) return;
      // where APA stands a pair in another order than hers, the part she presses says which cite it reads as (citeMarks)
      const all = Array.from(cite.closest('.forward-only-editor')?.querySelectorAll('.md-cite') ?? []), of = cite.getAttribute('data-of'), n = of === null ? all.indexOf(cite) : Number(of);
      if (mode === 'drafting') setCiteBox((was) => (was?.n === n && was.ask ? was : { n, ask: false }));
      const source = sourceCards().get(all[n]?.getAttribute('data-cite') ?? '');
      if (!source) return;
      setLinkDock(id, { entryId: source.boardId, boxId: source.box.id });
      document.dispatchEvent(new Event('wz-link-dock-open'));
    };
    document.addEventListener('click', press);
    return () => document.removeEventListener('click', press);
  }, [id, mode]);
  useEffect(() => {
    const read = () => {
      const here = getJournalEntry(id);
      if (!here?.text?.includes('[^') && !here?.text?.includes('[@')) return;   // no mark and no cite on this Page, nothing to count: this runs on every change in the store
      const doc = here ? partsOfDoc(here) : null;
      const texts = doc ? doc.parts.slice(0, Math.max(0, doc.here - 1)).map((p) => getJournalEntry(p.id)?.text ?? '') : [];
      const chicago = layoutStyleFor(styleGuideOf(id) ?? 'none') === 'chicago';
      const next = noteBase(texts, (t) => { const r = readNotes(t), noted = new Set(r.notes.map((n) => n.label)); const hers = markersIn(r.body).filter((l) => noted.has(l)); return chicago ? [...hers, ...citeRuns(r.body).map((_, i) => `cite:${i}`)] : hers; });
      setNotesBefore((was) => (was.fn === next.fn && was.en === next.en ? was : next));
    };
    read();
    return subscribe(read);
  }, [id]);
  useEffect(() => {
    const read = () => {
      const here = getJournalEntry(id);
      const doc = here ? partsOfDoc(here) : null;
      let f = 0, t = 0;
      if (doc && rebased.current !== id) { rebased.current = id; rememberOnce(id, doc.parts.filter((p) => p.kind === 'text').map((p) => ({ id: p.id, text: getJournalEntry(p.id)?.text ?? '' }))); }   // how the figures stand when the Page is opened: a move made later is found against it
      if (doc) for (const p of doc.parts.slice(0, Math.max(0, doc.here - 1))) {
        const tx = getJournalEntry(p.id)?.text ?? '';
        if (!tx.includes('```figure:') && !tx.includes('![')) continue;
        for (const x of readFigures(tx)) { if (x.kind === 'table') t += 1; else f += 1; }
      }
      setFiguresBefore((was) => (was.f === f && was.t === t ? was : { f, t }));
    };
    read();
    return subscribe(read);
  }, [id]);
  // "press one and the page goes to it" (the Footnotes fold, reorg/noteJump.ts): the mark is brought into view and lit for a moment; in Draft and Revise her caret stands just after it (never selecting it, so typing cannot replace it)
  const showNoteRef = useRef<(label: string) => void>(() => {});
  showNoteRef.current = (label: string) => {
    const ed = editorRef.current;
    // the list names a cite '@' and its place among this Section's cites (reorg/PartsList.tsx)
    const cite = label.startsWith('@') ? citesIn(textRef.current)[Number(label.slice(1))] : undefined;
    const at = label.startsWith('@') ? (cite ? { start: cite.start, end: cite.end } : null) : markerAt(textRef.current, label);
    if (!ed || !ed.isConnected || !at) return;
    if (mode !== 'journal') { ed.focus({ preventScroll: true }); setCaretOffset(ed, at.end, { preventScroll: true }); }
    const range = rangeFromPlainOffsets(ed, at.start, at.end);
    if (!range) return;
    range.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
    lightPressed(range);   // Search's own mark, the one for the find she is on (reorg/search/searchLight.ts)
  };
  useEffect(() => {
    // two frames: after the editor's own mount has landed the caret
    const go = () => { const label = takeNote(id); if (label !== null) requestAnimationFrame(() => requestAnimationFrame(() => showNoteRef.current(label))); };
    go();
    return onWantNote(go);
  }, [id]);
  // a passive effect on purpose: the editor's own mount (a child's passive effect) lands the caret at the end and focuses, and this runs after it
  useEffect(() => {
    if (remount === 0) return;
    const at = caretAfterAdopt.current, was = focusBeforeAdopt.current;
    caretAfterAdopt.current = null; focusBeforeAdopt.current = null;
    const ed = editorRef.current;
    if (!ed || !ed.isConnected) return;
    const n = editorPlainText(ed).length;
    if (at && at.focused) {
      ed.focus({ preventScroll: true });
      setSelectionOffsets(ed, Math.min(at.start, n), Math.min(at.end, n));
      return;
    }
    // she was not in the editor: the mount put focus there, so it goes back to where it was, and the caret stays where she left it
    if (document.activeElement === ed) ed.blur();
    if (at) {
      const r = rangeFromPlainOffsets(ed, Math.min(at.start, n), Math.min(at.end, n)), s = window.getSelection();
      if (r && s) { s.removeAllRanges(); s.addRange(r); }
    }
    if (was && was.isConnected && was !== document.body) was.focus({ preventScroll: true });
  }, [remount]);

  // This hook sits ABOVE the early return below (the hooks-order guards enforce it); its body reads `applyFormatAt`, defined below, safely, since an effect runs after render, and its deps carry `!!realEntry` so the listener attaches once the editor mounts. Tab indents through draftFormat's own indent (a leading tab), the same formatter as the rail's arrows, so a key and a click cannot drift apart. It is a state machine (store/tabChord.ts): each Tab tap is one more first-line level, Shift+Tab one back, Tab held + 1 one whole-paragraph level per press; a tap applies on release, and a quick Tab-then-1 types its 1. Draft and Revise act everywhere; Free Write is forward-only, so it acts on a BLANK line only and never outdents. Capturing Tab costs a keyboard-only writer Tab-out; Escape leaves the surface (store/escapeExit.ts). While an Outline is in Draft it owns Tab and this machine stands aside (a ref, read at press time). [PageEditor §10]
  const outlineKeysRef = useRef(false);
  outlineKeysRef.current = mode === 'drafting' && realEntry?.pageSettings?.template === 'outline';
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const blankHere = (): boolean => {
      const caret = getCaretOffset(el);
      if (caret == null) return false;
      const t = textRef.current;
      const lineStart = t.lastIndexOf('\n', Math.max(0, caret - 1)) + 1;
      const lineEnd = t.indexOf('\n', caret);
      return t.slice(lineStart, lineEnd === -1 ? t.length : lineEnd).trim().length === 0;   // words already here: the tab would land behind the caret
    };
    const chord = createTabChord((shift) => mode !== 'journal' || (!shift && blankHere()));
    const perform = (act: TabAct) => {
      if (mode === 'drafting' || mode === 'revise') { applyFormatAt(act); return; }
      if (mode !== 'journal') return;
      if (act === 'outdent' || act === 'block-outdent') return;   // an outdent is a deletion; forward-only forbids it
      if (!blankHere()) return;
      insertMarkerRef.current?.(act === 'block-indent' ? BLOCK_TOKEN : '\t');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      // A1 (accessibility audit): Tab indents here, so Esc is the way OUT - to the current mode tab, after any open popup has
      // closed on its own Esc (store/escapeExit.ts). Every mode, the same key.
      if (getWriteQuiet() && e.key === 'Escape') return;   // in Free Write Esc is the way back to Draft (flux3/useLeaveKeys.ts), and she writes on there: on a busy machine this one's timer sent the keyboard to the tab
      if (escapeFromEditor(e, el)) return;
      if (outlineKeysRef.current && !typewriterForPage(id, textRef.current.trim().length === 0)) return;   // PAGE TEMPLATES: the Outline's own Tab (onLensKey) acts instead; typewriter-scope: THIS page's own value, never the shared mirror
      const step = chord.keydown(e);
      if (step.preventDefault) e.preventDefault();
      step.acts.forEach(perform);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (outlineKeysRef.current && !typewriterForPage(id, textRef.current.trim().length === 0)) return;
      const step = chord.keyup(e);
      if (step.preventDefault) e.preventDefault();
      step.acts.forEach(perform);
    };
    const onBlur = () => chord.reset();
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('blur', onBlur);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('blur', onBlur);
      window.removeEventListener('keyup', onKeyUp, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, !!realEntry]);

  // ITEM 104 HOTFIX — THESE TWO HOOKS LIVE ABOVE THE GUARD BELOW, DELIBERATELY.
  //
  // React counts hooks per render. Any hook below an early return runs a
  // DIFFERENT number of times depending on whether that return fired, and the
  // moment `entry` flips the count changes and React throws #300 ("rendered
  // fewer hooks than expected") — blanking the tree. The effect body still
  // reads `requestScreenplay`, defined far below: safe, because an effect body
  // runs AFTER the render function has finished, by which time that const is
  // initialised. Only the REGISTRATION has to be unconditional, and now it is.
  const structureDoorRef = useRef(false);
  useEffect(() => {
    if (structureDoorRef.current) return;
    if (!unbornRef.current) return;
    if (unbornRef.current.descriptor.structure !== 'screenplay') return;
    structureDoorRef.current = true;
    requestScreenplay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Exit lands where the page lives: its binder, the Journal if journal-
  // homed, else the Shelf (B2 S3 — the legacy `shelved` flag retires from
  // this read too: T3/inJournalView's own pinned-law verdict decides now,
  // not the dormant flag — a project-origin page un-filed via Places, or a
  // legacy grandfathered row, both correctly land here instead of the
  // Journal). AB3 — a loose-origin page (the Desk's home-base door) homes
  // NOWHERE, not the Journal (it was never nudged there) — Done returns to
  // the Desk instead.
  const backTo = project ? `/project/${project.id}` : inJournalView(entry) ? '/journal' : entry.origin === 'loose' ? '/' : '/shelf';
  // AB4 S4 — "way back guaranteed" for a page-pin card's double-click
  // travel (BoardEditor.tsx). Mirrors F2's warm-start precedent (above,
  // `location.state`) — a one-shot navigation signal, read once at render
  // and NOT stripped (a stable navigational chip, unlike warmStart's
  // one-time glow, is fine to persist across in-session back/forward).
  // Framed-only, matching the invariant that legacy (<1100px) stays
  // byte-identical — only the `if (framed)` branch below reads this.
  const fromBoard = (location.state as { fromBoardId?: string } | null)?.fromBoardId ?? null;
  // WRITE THIS ON A PICTURE CARD (Fable, Dec 26): her Page comes with the Board she came from beside it, and the Card she is writing lit (the split, wantCard)
  useEffect(() => {
    const b = (location.state as { besideBoard?: { boardId: string; boxId: string } } | null)?.besideBoard;
    if (!b) return;
    wantCard(b.boardId, b.boxId);
    openSplit(id, { entryId: b.boardId });
    // used once: the browser keeps a page's own state through a reload, and the Board came back after she had shut it (Fable, Dec 26)
    const { besideBoard: _used, ...rest } = location.state as Record<string, unknown>; void _used;
    navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, { replace: true, state: rest });
  }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps -- once, as she arrives
  // PW1 S4(ii) — THE CHIP NAMES THE SURFACE ACTUALLY LEFT. `fromBoardTitle`
  // has been carried on this very state object since BoardEditor's own travel
  // (`state: { fromBoardId: id, fromBoardTitle: title }`) and was never read:
  // the chip said "Back to the board" to everyone. A writer who reached this
  // surface through the RAIL never stood on a board, and sending them somewhere
  // they have never been is the destination-blind verb the Card pass named as
  // the enemy (CA1). The title is a plain read; the fallback keeps every
  // pre-existing caller's wording byte-identical.
  const fromBoardTitle = (location.state as { fromBoardTitle?: string } | null)?.fromBoardTitle ?? null;
  // W2 - a page born by "Write this" came from a STEP: the same chip, naming the Deck, with the step on its title ("Three-Act · Midpoint"); the way back is the Deck's own memory (its view and its place in the Walk - device-local) and the
  // way-back slot (the caret in the card). `fromStepLabel` is also what marks the chip as the step's, for the W5 glow.
  const fromStepLabel = (location.state as { fromStepLabel?: string } | null)?.fromStepLabel ?? null;
  // PAGE TEMPLATES - set by a template pick that opened THIS page (the words never moved): the chip then reads "Opened as a new page · Back".
  const openedByTemplate = (location.state as { openedByTemplate?: boolean } | null)?.openedByTemplate === true;
  const pageTitle = (entry && ownName(entry).slice(0, 40)) || (text.trim() ? firstLine(text).slice(0, 40) : 'Untitled');

  // the durable-relationship doors: pairing, porting and pinning outlive the visit, so they birth the page FIRST and then act on the real row, as one act: no dangling pointer, no orphan [PageEditor §11]
  const withBirth = (act: (pageId: string) => void) => () => {
    if (unbornRef.current) { const born = unbornRef.current.birthWith({ text: textRef.current }); act(born.id); return; }
    act(id);
  };

  // PLAN → : births the page, then mints the board, then pairs. Ruling 2's own
  // fixed order — getOrCreatePlanBoard writes planBoardId back onto the PAGE,
  // so the page must exist before the board is minted or the pointer would have
  // nothing to live on.
  const openPlanBoard = withBirth((pageId) => {
    flush(); flushNow();
    const board = getOrCreatePlanBoard(pageId);
    if (board) navigate(`/page/${board.id}`);
  });

  // AB3 S2 — star/tag mutations, new capability on this surface (mirrors
  // JournalEntry.tsx's own patch-based closures, now shared via
  // patchJournalEntry so both hosts can't drift on the "merge live text"
  // discipline).
  const toggleStar = () => { patchJournalEntry(id, textRef.current, { starred: !entry.starred }); flushNow(); };
  const addTag = (tag: string) => {
    const tags = entry.tags ?? [];
    if (!tags.includes(tag)) patchJournalEntry(id, textRef.current, { tags: [...tags, tag] });
    flushNow();
  };
  const removeTag = (tag: string) => {
    patchJournalEntry(id, textRef.current, { tags: (entry.tags ?? []).filter(t => t !== tag) });
    flushNow();
  };

  // AB3 S2 — the Page face's subject (canon amendment A1). `entry` here is
  // the render-time snapshot (re-fetched on every getJournalEntry(id) call
  // elsewhere in this component); star/tag edits above trigger the same
  // persistence-change re-render every other write in this app already
  // relies on (App.tsx's reactive-screens subscription), so the face reads
  // fresh values on the next render without any extra plumbing here.
  // AB4 S2 — every board currently pinning this page, for the truthful
  // "Also pinned to <board>." membership line(s).
  const pinnedBoardTitles = getBoardsConnecting(entry.id).map(b => b.title);
  const { homeLabel, memberships } = describePageHome(entry, project, pinnedBoardTitles);
  const pageFaceSubject: PageFaceSubject = {
    kind: 'page',
    entry,
    homeLabel,
    memberships,
    // the framed Page panel has no footer line [PageEditor §12]
    footer: undefined,
    // PB1 — ABSENT while unborn. patchJournalEntry resolves nothing to merge
    // into for a page with no row, so these would silently no-op: a star that
    // does not stick is the definition of half-work. They return the moment the
    // page has a word.
    onToggleStar: unborn ? undefined : toggleStar,
    onAddTag: unborn ? undefined : addTag,
    onRemoveTag: unborn ? undefined : removeTag,
    // ITEM 133 (A) — the name is reachable, and reaching it lands the caret at
    // the END of the first line: the writer arrives where they would type to
    // change the title, not at character zero where a keystroke would push the
    // name rightwards. Guarded on the editor actually being mounted, so the
    // gesture is offered only when there is a caret to place.
    onReachName: () => {
      const el = editorRef.current;
      if (!el) return;
      const firstLineEnd = (textRef.current.split('\n')[0] ?? '').length;
      el.focus();
      // PLACE THE CARET AFTER THE SURFACE SETTLES, not in the same tick as
      // the focus. `focus()` lets the editor run its OWN caret placement,
      // which collapses to the container's END (see ForwardOnlyEditor's note
      // on the trailing-newline-at-EOF state) — and that placement lands
      // AFTER a synchronous setCaretOffset, silently overwriting it.
      // MEASURED, NOT GUESSED: the harness read offset 35 on a 16-character
      // first line, which is the end of the whole text. This is the same law
      // that governs reading — a probe reads the settled state — applied to
      // WRITING: do not place a caret into a surface still arranging itself.
      requestAnimationFrame(() => {
        if (editorRef.current) setCaretOffset(editorRef.current, firstLineEnd);
      });
    },
    onOpenPortToBoard: withBirth(() => setPortOpen(true)),
    onOpenPin: withBirth(() => setPinOpen(true)),
  };

  // CD2 S1/S5 — the cascade, replacing the Drawer whole. One hook call
  // shares state between the strip (a DeskFrame grid track) and the
  // reach/survey layers (a DeskFrame stage overlay) — see Cascade.tsx's own
  // header comment for why a hook, not a component, is the right shape
  // here.
  const cascade = useCascade({ subject: pageFaceSubject, project, navigate });

  // ITEM 104 (THIRD) — THE GUARD LIVES BELOW THE LAST HOOK, DELIBERATELY.
  //
  // React counts hooks per render. While this check sat ABOVE `useCascade`, a
  // render in which `entry` was missing produced ONE FEWER HOOK than the render
  // before it, and React threw "Rendered fewer hooks than expected" — blanking
  // the tree. Two earlier passes did not close it: lifting this ticket's own two
  // hooks left `useCascade` behind, and moving the decision into the DISPATCHERS
  // only helps when the PARENT re-renders — a child-local re-render of this
  // component never re-runs the parent, so the parent guard is not consulted.
  // The invariant has to hold HERE: every hook above, the decision below.
  //
  // WHAT MADE `entry` VANISH, measured: `UnbornProvider` registers the unborn
  // slot during RENDER (a `useMemo`, so children see it on their first render)
  // but tears it down in an EFFECT CLEANUP. Those lifecycles differ. React 18
  // StrictMode simulates unmount/remount by cycling EFFECTS while PRESERVING
  // memo state — so the cleanup clears the slot, the memo does not re-run, and
  // the next render finds nothing. That is why this reproduces on a DEV serve
  // and not on a production bundle (StrictMode's double-invoke is dev-only),
  // which is also what reconciled the two desks' disagreeing cold-load reports.
  // The slot lifecycle is worth fixing on its own; this guard makes the crash
  // impossible either way.
  // THE PAGE'S OWN MENU (the hooks sit above the early return: the function it calls is set below, once the page's own format door exists)
  const pageMenuRef = useRef<(x: number | null, y: number | null) => boolean>(() => false);
  useEffect(() => {
    const inEditor = (e: Event) => !!editorRef.current && editorRef.current.contains(e.target as Node | null);
    // the Page's own bare paper round her words: its sheet, never a control on it (Fable, Dec 25, 6:59 am)
    const onPaper = (e: Event) => { const ed = editorRef.current, t = e.target as Element | null; return !!ed && !!t && !ed.contains(t) && !!ed.closest('.mode-page')?.contains(t) && !t.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]'); };
    const onCtx = (e: MouseEvent) => { if ((inEditor(e) || onPaper(e)) && pageMenuRef.current(e.clientX, e.clientY)) { e.preventDefault(); e.stopPropagation(); } };
    const onKey = (e: KeyboardEvent) => { if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return; notePress(); if (inEditor(e) && pageMenuRef.current(null, null)) { e.preventDefault(); e.stopPropagation(); } };
    const onDown = (e: MouseEvent) => { if (e.button === 2 || e.ctrlKey) notePress(); };
    document.addEventListener('mousedown', onDown, true);
    document.addEventListener('contextmenu', onCtx, true);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown, true); document.removeEventListener('contextmenu', onCtx, true); document.removeEventListener('keydown', onKey, true); };
  }, []);
  // TRACK CHANGES (TRUST, Dec 24; reorg/TrackChanges.tsx): Give Back and Take Out come in here, so they are an ordinary edit of her Page: one undo step, saved as her typing is, drawn through the rows
  const trackWrite = useRef<(next: string, caret: number) => void>(() => {});
  trackWrite.current = (next, caret) => {
    const el = editorRef.current;
    if (!el || (mode !== 'drafting' && mode !== 'revise')) return;
    getRegisteredUndoStack(el)?.record({ text: next, caret }, 'atomic');
    onTextChange(next);
    if (!writeRows(el, next, caret, null)) decorateEditorFor(el, next, caret, setCaretOffset, t => decorateMarkdownForCard(t, null));
  };
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent<{ id: string; text: string; caret: number }>).detail; if (d?.id === id) trackWrite.current(d.text, d.caret); };
    window.addEventListener('wz-track-write', on);
    return () => window.removeEventListener('wz-track-write', on);
  }, [id]);
  if (!realEntry) return <GoneHere id={id} />;

  // The template picker (Sliver, Templates; Draft and later strips, never Free Write): Blank, Screenplay, Outline, Title Page, Bibliography. The host owns the act: an EMPTY page (no words, no ink) takes the choice in place; a page WITH words or ink never moves, and the choice opens a NEW page in the same home, whose chip reads "Opened as a new page · Back". Pressing the current choice changes nothing. A template is a lens set through patchPageSettings, as `kind` is; on an unborn page it rides the address. [PageEditor §13]
  // an in-world document is none of the picker's rows (store/storyDocs.ts)
  const currentTemplate: TemplateKey = isStoryKind(entry.pageSettings?.template) ? 'blank' : (entry.pageSettings?.template as TemplateKey | undefined) ?? 'blank';
  const openTemplatePage = (template: Exclude<TemplateKey, 'blank' | 'screenplay'> | null, structure: 'screenplay' | null = null) => {
    flush(); flushNow();
    const href = unbornHref({
      origin: entry.origin === 'journal' ? 'journal' : 'loose',
      binderId: entry.projectId ?? null,
      structure,
      template,
    });
    navigate(href, { state: { fromBoardId: id, fromBoardTitle: pageTitle, openedByTemplate: true } });
  };
  const applyTemplate = (key: TemplateKey) => {
    if (key === currentTemplate) return;
    const empty = wordCount(textRef.current) === 0 && !(entry.strokes && entry.strokes.length > 0);
    if (key === 'screenplay') { if (empty) requestScreenplay(); else openTemplatePage(null, 'screenplay'); return; }
    const template = key === 'blank' ? null : key;
    if (!empty) { openTemplatePage(template); return; }
    if (unbornRef.current) { navigate(unbornHref({ ...unbornRef.current.descriptor, template }), { replace: true }); return; }
    patchPageSettings({ template: template ?? undefined });
  };
  const TEMPLATE_TERM = { blank: 'templateBlank', screenplay: 'templateScreenplay', outline: 'templateOutline', title: 'templateTitlePage', bibliography: 'templateBibliography' } as const;
  const pageTemplates = TEMPLATE_ORDER.map((key) => ({ key, label: dt(TEMPLATE_TERM[key]), selected: key === currentTemplate, onApply: () => applyTemplate(key) }));

  // The editor's own render-prop body — identical between the legacy and the
  // AB1-framed ModeStage instance, factored out so the two branches below
  // can't drift.
  const editorBody = ({ noteWrite, penColor }: { noteWrite: () => void; penColor?: string }) => (
    <div
      /* ITEM 121 I2 — THIS DIV IS THE SHEET. It is the scroller's own content
         wrapper: already position:relative, already full width, and it GROWS
         with the editor, so an absolutely positioned canvas at inset:0 covers
         the whole scrollable page and scrolls WITH the text as one sheet.
         `.mode-page` could not serve — it is a fixed-height window
         (min(60vh,580px), overflow:hidden) whose inner `.mode-scroll` does the
         scrolling, so a canvas there would nail the ink to the viewport and
         let screen two's ink land on screen one's. See InkStratum.tsx's own
         header and item121-s0-survey.md §3. */
      ref={el => { warmWrapRef.current = el; inkSheetRef.current = el; }}
      className="wz-ink-sheet"
      data-book-page={bookPage ?? undefined}
      data-note-sheet={isNotePage(entry) && mode !== 'journal' ? '' : undefined}   // every note, with ink or without, from the moment it is opened: nothing changes at a stroke (Fable, Dec 27). Free Write is every Page's Free Write: her words across the sheet, her drawing out of it until she is back (Fable, Dec 30: a note stood there in letters of 31 px with half the sheet empty)
      data-note-free={isNotePage(entry) && mode === 'journal' ? '' : undefined}
      style={{ position: 'relative', width: '100%', minHeight: '100%', ...(isNotePage(entry) ? { ['--note-letters' as string]: `calc(1.4 * (${pageLetters.fontSize}))` } : {}) }}
    >
      {ask && !layoutPick && !titleSheet && !built && !indexOn && <div id={SECTION_ASK_ID} className="wz-book-line" data-section-ask="" aria-hidden="true"
        style={{ fontFamily: typeStyle.fontFamily ?? 'var(--font-prose)', fontSize: typeStyle.fontSize ?? `calc(${PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings) }}>{headline ? <span className="md-h1">{ask}</span> : ask}</div>}
      {contentsHere.length > 0 && <BuiltContents rows={contentsHere} t={dt} type={{ fontFamily: typeStyle.fontFamily ?? 'var(--font-prose)', fontSize: typeStyle.fontSize ?? `calc(${PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings) }} />}
      {bookPage && !text.trim() && <div className="wz-book-line" data-book-line="" aria-hidden="true">{dt(BOOK_LINE[bookPage]).replace('{year}', String(new Date().getFullYear()))}</div>}
      {layoutPick ? (
        <TemplateSheet
          key={`${id}-${layoutPick}`}
          layout={layoutPick}
          type={pageLetters}
          text={text}
          onChange={onTextChange}
          onGone={() => { setModeSeed(textRef.current); setLayout(null); }}
          onForward={() => { lastTypedAtRef.current = Date.now(); noteWrite(); warm.release(); noteSessionKeystroke(); }}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); flush(); }}
        />
      ) : indexOn ? (
        <IndexSheet key={id} entryId={id} type={{ width: '100%', minHeight: '100%', color: 'var(--ink-on-paper)', fontFamily: typeStyle.fontFamily ?? 'var(--font-prose)', fontSize: typeStyle.fontSize ?? `calc(${PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings) }}
          onEditYourself={(words) => { if (words) { onTextChange(words); setModeSeed(words); setRemount((n) => n + 1); } else setIndexByHand(id); window.setTimeout(() => document.querySelector<HTMLElement>('.wz-ink-sheet .forward-only-editor')?.focus(), 60); }} />
      ) : built ? (
        <BuiltList text={listNow()} t={dt} onImport={!buildsOf(entry) && refStyle && mode === 'drafting' ? () => setImporting(id) : null}
          world={buildsOf(entry)?.kind === 'tree' ? { name: entry.pageSettings?.name ?? '', empty: treeCast(entry)?.seats.length ? '' : dt('worldTreeNone') } : buildsOf(entry)?.kind === 'map' ? { name: '', empty: mapCast(entry) ? '' : dt('worldLandNone') } : buildsOf(entry) ? { name: entry.pageSettings?.name ?? '', empty: dt(buildsOf(entry)?.kind === 'timeline' ? 'worldNoEvents' : buildsOf(entry)?.kind === 'places' ? 'worldNoPlaceNamed' : buildsOf(entry)?.kind === 'glossary' ? 'worldNoWordNamed' : 'worldNoneNamed') } : undefined}
          body={(() => { const at = getJournalEntry(id) ?? entry, tl = worldTimeline(at); if (tl) return <TimelineBody head={tl.builds.head?.v.trim() ?? ''} rows={tl.rows} />; const tree = treeCast(at); if (tree) return tree.seats.length ? <TreeBody tree={tree} /> : undefined; const map = mapCast(at); if (map) return <MapBody wish={map.wish} drawing={dt('worldDrawing')} />; const people = castEntries(at); return people?.some((x) => x.portrait) ? <CastBody entries={people} /> : undefined; })()}
          type={{ width: '100%', minHeight: '100%', color: 'var(--ink-on-paper)', fontFamily: typeStyle.fontFamily ?? 'var(--font-prose)', fontSize: typeStyle.fontSize ?? `calc(${PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings) }}
          onUndo={builtUndo?.id === id ? () => { const was = builtUndo.text; setBuiltUndo(null); if (buildsOf(entry)) takeOver(true); writeSection(was); } : null}
          onEdit={() => { setBuiltUndo(null); const words = listNow(); if (buildsOf(entry)) takeOver(true); writeSection(words); }} />
      ) : titleSheet ? (
        <TitlePageSheet
          key={`${id}-title`}
          type={pageLetters} text={text}
          autoFocus={offered.length === 0 && initialText.trim() === ''}
          offered={offered.length > 0}
          wordsHint={titleWords}
          onChange={onTextChange}
          onForward={() => { lastTypedAtRef.current = Date.now(); noteWrite(); warm.release(); noteSessionKeystroke(); }}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); flush(); }}
        />
      ) : (
      <ForwardOnlyEditor
        key={`${id}-${mode}-${remount}`}
        ref={editorRef}
        noteBase={notesBefore}
        figBase={figuresBefore}
        insertMarkerRef={insertMarkerRef}
        speakRef={speakRef}
        initialText={modeSeed}
        mode={mode}
        marksId={mode === 'journal' || !realEntry ? undefined : id}
        autoFocus={initialText.trim() === '' && !nameFirst}
        onChange={onWords}
        onFormatKey={mode === 'drafting' ? applyRailFormat : undefined}
        headline={headline}
        onOwnStep={ownStep}
        inkStrokes={mode === 'drafting' || mode === 'revise' ? () => getJournalEntry(id)?.strokes : undefined}
        lens={lensActive}
        asks={storyAsks}
        verse={verseOn}
        poem={poem}
        onLensKey={applyLensKey}
        onForward={() => { lastTypedAtRef.current = Date.now(); noteWrite(); warm.release(); noteSessionKeystroke(); }}
        onFocus={() => setFocused(true)}
        onBlur={() => { if (editorRef.current) inkCaretRef.current = getCaretOffset(editorRef.current) ?? inkCaretRef.current; setFocused(false); flush(); }}
        placeholder=""
        ariaLabel="Page writing surface"
        ariaDescribedBy={ask ? `${SECTION_ASK_ID} ${ESC_HINT_ID}` : ESC_HINT_ID}
        penColor={penColor}
        forwardLock={mode === 'journal' ? forwardLock : true}
        style={{
          width: '100%', minHeight: '100%', color: 'var(--ink-on-paper)',
          // an in-world document wears its own face where she chose none (PRESETS-B)
          fontFamily: typeStyle.fontFamily ?? (storyKind ? STORY_FACE[storyKind] : 'var(--font-prose)'),
          // scales with --paper-scale so the editor's type grows with the paper (the measure is the constant, not the pixel width); it reaches the contenteditable by inheritance (ForwardOnlyEditor spreads this style on its outer wrap). A page's default is 12 real points in page units (index.css --wz-pt). [PageEditor §14]
          // a letter in a hand is set larger than type (Fable, Dec 24)
          fontSize: typeStyle.fontSize ?? `calc(${storyKind === 'letter' ? 14 : PAGE_SIZE_DEFAULT} * var(--wz-pt, ${PAGE_PT_FALLBACK}))`, lineHeight: editorLine(entry?.pageSettings),
          ...(poem ? { ['--verse-turn' as string]: `calc(36em / ${entry?.pageSettings?.size ?? PAGE_SIZE_DEFAULT})` } : {}),   // half an inch, in her own size: the count's page is laid at another scale
        }}
      />
      )}
      {/* A1: said to a screen reader, never drawn (1px, clipped) - so it cannot move or resize the page. AFTER the editor, never
          the sheet's first child, so no first-child rule can ever take it for the page. */}
      <span id={ESC_HINT_ID} className="wz-sr-only">{dt('pageEscHint')}</span>
      {offered.length > 0 && <TitleTemplateButtons key={id} label="templGroup" type={pageLetters} offers={offered.map((o) => ({ id: o, word: guidesAsked && o !== 'custom' && o !== 'dissertation' ? (o === 'mla' ? 'styleGuideMla' : o === 'chicago' ? 'styleGuideChicago' : 'styleGuideApa') : TEMPLATE_WORD(o) }))} onPick={(o) => pickTemplate(o as TemplateId)} onAway={() => putTemplatesAway(id)} />}
      {offersRefs && <TitleTemplateButtons key={`${id}-refs`} label="refsTitle" type={pageLetters} offers={[{ id: 'import', word: 'refsTitle' }, { id: 'typing', word: 'refsTyping' }]} onPick={(o) => { if (o === 'import') setImporting(id); putTemplatesAway(id); }} onAway={() => putTemplatesAway(id)} />}
      {/* a note from her phone says so, and one press makes it a Page (Nick, Dec 30) */}
      <NoteSlip key={`${id}-slip`} note={isNotePage(entry)} name={firstLine(text) || dt('reorgUntitled')} turn={(note) => { patchJournalEntry(id, textRef.current, { pageType: note ? 'note' : undefined }); flushNow(); }} />
      {/* after Fill This Space: what moved, with one Undo (MOBILE-B) */}
      <FillNotice entryId={id} />
      {/* HER MARKS (Marks tip 1): the small bar over selected words, a portal over the page, never in it; none of it while Publish lies over the Page */}
      {realEntry && !unborn && !titleSheet && !layoutPick && !publishing && (mode === 'drafting' || mode === 'revise') && <><MarksBar entryId={id} onFormat={mode === 'drafting' ? applyRailFormat : undefined} index={mode === 'revise' ? selIndex : undefined} /><MarkNumbers entryId={id} /><TrackOnSign key={`on ${id}`} entryId={id} /><TrackSigns key={id} entryId={id} press={mode === 'revise'} /><MarkBox entryId={id} /></>}
      {/* a Card's name as she types it, offered under her caret; in Revise, the steel line under a connected one (MOBILE-B) */}
      {realEntry && !unborn && !titleSheet && !layoutPick && (mode === 'drafting' || mode === 'revise') && <NameOffer entryId={id} editorRef={editorRef} mode={mode} epoch={remount} />}
      {importing === id && refStyle && mode === 'drafting' && <ImportReferences style={refStyle} onAdd={addReferences} onClose={() => setImporting(null)} />}
      {/* THE REORG - the quiet line at a Part's foot, after her words in the same scroll (only under the switch, only in a Doc of 2+ Parts). Never in Free Write (Nick, Dec 3): it is for the sentence, not for organizing; to move she X's out to Draft */}
      {/* her own words in a Sources Section: the one quiet way back to the list that builds itself, asked first (store/builtSources.ts) */}
      {!!buildsOf(entry)?.own?.v && !built && mode === 'drafting' && !publishing && (
        <div className="wz-built-back"><button type="button" data-built-back="" onClick={() => requestDelete(() => { const was = text; setBuiltUndo({ id, text: was }); takeOver(false); writeSection(''); }, { title: dt('worldBuildAsk'), always: true, noDontAsk: true, word: 'replace' })}>{dt('refsBuildsItself')}</button></div>
      )}
      {sourcesHere && !built && mode === 'drafting' && !publishing && text.trim() !== '' && citedInDoc(entry).length > 0 && (
        <div className="wz-built-back"><button type="button" data-built-back="" onClick={() => requestDelete(() => { const was = text; setBuiltUndo({ id, text: was }); writeSection(''); }, { title: dt('refsBuildAsk'), always: true, noDontAsk: true, word: 'replace' })}>{dt('refsBuildsItself')}</button></div>
      )}
      {reorgTop && framed && !unborn && !titleSheet && !layoutPick && mode !== 'journal' && <PartFoot entry={entry} beforeLeave={leaveStable} onNew={mode === 'drafting' ? newSection : null} story={menuTypeOf(id) === 'story'} whole={layingOut} />}
      {warm.rect && (
        <div
          aria-hidden="true"
          className={`wz-warm${warm.settled ? ' wz-warm--settled' : ''}`}
          style={{ position: 'absolute', top: warm.rect.top, left: warm.rect.left, width: warm.rect.width, height: warm.rect.height }}
        />
      )}
      {/* the ink stratum paints OVER the text (a later sibling: ink under type would be hidden). It renders in every mode, since the ink is the page's. Below 1100px there is no pen: a Page with no words shows its saved ink, inert; a Page with words keeps it out of sight. Mode varies permission, not presence (`inkPermission`); both canvases stay pointer-events:none and routing belongs to the sheet. [PageEditor §15] */}
      {(framed || (strokes.length > 0 && !narrowWorded.current)) && (
        <InkLayer
          permission={framed ? inkPermission : 'inert'}
          sheetRef={inkSheetRef}
          strokes={strokes}
          onCommit={persistStrokes}
          pen={inkPen}
          eraserArmed={eraserArmed}
          onToggleEraser={() => setEraserArmed(a => !a)}
          letterKeys={false}
          historyKey={entry.id}
        />
      )}
      {citeBox && citesIn(textRef.current)[citeBox.n] && (
        <CiteBox key={citeBox.n} anchor={() => citeEl(citeBox.n)} page={citesIn(textRef.current)[citeBox.n].page} sentence={citesIn(textRef.current)[citeBox.n].sentence} ask={citeBox.ask} t={dt}
          onKeep={(p, inSentence) => keepCite(citeBox.n, p, inSentence)} onPreview={(p) => previewCite(citeBox.n, p)} onClose={(back) => closeCiteBox(back)} />
      )}
    </div>
  );

  // The rail's Bold/Italic/Heading/Spacing tools act on entry.text directly (markdown conventions, no separate rich-text state): read the selection by linear offset (store/caretOffset.ts), transform (store/draftFormat.ts), then re-decorate through ForwardOnlyEditor's own guarded helper (decorateEditorFor), never a bare innerHTML write, which would bring back Chromium's trailing-newline caret quirk; a rail click and a keystroke leave the same state. One implementation, two gates: `applyRailFormat`'s `mode !== 'drafting'` guard keeps a leaked Revise rail inert, so each caller brings its own scope (the rail Draft-only, Tab in Draft and Revise). [PageEditor §16]
  const applyFormatAt = (action: FormatAction) => {
    const el = editorRef.current;
    if (!el) return;
    backToPage(el);
    const sel = getSelectionOffsets(el) ?? { start: textRef.current.length, end: textRef.current.length };
    const result = applyFormat(textRef.current, sel.start, sel.end, action);
    // A pending mark (an empty italic cannot be stored as `**`): nothing is written; the editor wraps the next text typed here.
    // card-held-italic: the style pressed off at its run's end - nothing is written; the editor types what comes next outside the run
    if (result.exitPending) {
      hiddenMarkEditingFor(el)?.setPendingExit(result.exitPending, result.start);
      const k = MARK_KIND[result.exitPending];
      if (k) setDraftMarks(m => ({ ...m, [k]: false }));
      return;
    }
    if (result.pending) {
      hiddenMarkEditingFor(el)?.setPending(result.pending, result.start);
      // light the button now: the press moved no caret, so no selectionchange will recompute it
      if (result.pending === '*') setDraftMarks(m => ({ ...m, italic: true }));
      return;
    }
    // FX6 S1 — a rail Bold/Italic/Heading/Spacing click is a genuine edit
    // that bypasses the contenteditable's own input events entirely (a
    // direct programmatic decorate, same as this function always did) — so
    // it must record its OWN atomic step into ForwardOnlyEditor's own undo
    // stack (registered on this SAME `el`, store/textUndo.ts's own
    // registry — see that file's header comment for why a click here
    // can't just close over a local ref, unlike BoardCardPopup's own
    // applyBoardFormat), or the click would be invisible to undo entirely.
    // Always atomic: a format toggle never coalesces with anything else.
    getRegisteredUndoStack(el)?.record({ text: result.text, caret: result.start }, 'atomic');
    setText(result.text);
    // STEP 2: a marked SELECTION stays selected (so the same press can undo itself), and while a range is selected no marker
    // pair is revealed - the reveal belongs to a caret.
    const collapsed = result.end <= result.start;
    // TYPING-LATENCY: on the rows only the changed lines are rewritten (store/lineRows.ts), with the same reveal rule
    if (!writeRows(el, result.text, result.start, collapsed ? result.start : null)) decorateEditorFor(el, result.text, result.start, setCaretOffset, t => decorateMarkdownForCard(t, collapsed ? result.start : null));
    if (!collapsed) setSelectionOffsets(el, result.start, result.end);
  };
  // a face for the HIGHLIGHTED words only, by a format press's road: one atomic undo step, the same decorator, the highlight left on the same words [PageEditor §17]
  const applyFontAt = (slug: string | null) => {
    const el = editorRef.current;
    if (!el) return;
    backToPage(el);
    const sel = getSelectionOffsets(el);
    if (!sel || sel.start === sel.end) return;
    const cur = textRef.current;
    const result = applyFontPick(cur, Math.min(sel.start, cur.length), Math.min(sel.end, cur.length), slug);
    if (result.text !== cur) {
      getRegisteredUndoStack(el)?.record({ text: result.text, caret: result.start }, 'atomic');
      setText(result.text);
      // through the rows, as a format press is: a bare decorateEditorFor replaced the rows' DOM behind the row model's back, so the highlight and the face were lost [PageEditor §18]
      if (!writeRows(el, result.text, result.start, null)) decorateEditorFor(el, result.text, result.start, setCaretOffset, t => decorateMarkdownForCard(t, null));
    }
    setSelectionOffsets(el, result.start, result.end);
    setFontSel({ has: true, face: fontFaceAt(result.text, result.start, result.end), size: fontSizeAt(result.text, result.start, result.end) });
  };
  // a size for the HIGHLIGHTED words only, by the face's road (one atomic undo step, through the rows); the size box holds the highlight while it has focus (a text field takes the page's selection), so a typed size reaches the words that were highlighted [PageEditor §19]
  const holdSizeSelection = (): boolean => { const el = editorRef.current; const s = el ? getSelectionOffsets(el) : null; if (!s || s.start === s.end) return false; heldSelRef.current = s; return true; };
  const applySizeAt = (points: number) => {
    const el = editorRef.current;
    if (!el) return;
    // the held highlight is read BEFORE the editor takes focus back: that focus blurs the size box, and its blur lets the held range go
    const held = heldSelRef.current;
    backToPage(el);
    const sel = held ?? getSelectionOffsets(el);
    if (!sel || sel.start === sel.end) return;
    const cur = textRef.current;
    const result = applySizePick(cur, Math.min(sel.start, cur.length), Math.min(sel.end, cur.length), points);
    if (result.text !== cur) {
      getRegisteredUndoStack(el)?.record({ text: result.text, caret: result.start }, 'atomic');
      setText(result.text);
      if (!writeRows(el, result.text, result.start, null)) decorateEditorFor(el, result.text, result.start, setCaretOffset, t => decorateMarkdownForCard(t, null));
    }
    setSelectionOffsets(el, result.start, result.end);
    setFontSel({ has: true, face: fontFaceAt(result.text, result.start, result.end), size: fontSizeAt(result.text, result.start, result.end) });
  };
  // the whole-document SIZE pick: the spans' sizes go (the faces stay), one undo step, through the rows [PageEditor §20]
  const clearSizeSpansOnPage = () => {
    const el = editorRef.current;
    if (!el || (mode !== 'drafting' && mode !== 'revise')) return;
    const cur = textRef.current;
    const next = clearSizeSpans(cur);
    if (next === cur) return;
    const caret = Math.min(getCaretOffset(el) ?? next.length, next.length);
    getRegisteredUndoStack(el)?.record({ text: next, caret }, 'atomic');
    setText(next);
    if (!writeRows(el, next, caret, null)) decorateEditorFor(el, next, caret, setCaretOffset, t => decorateMarkdownForCard(t, null));
  };
  const clearFontSpansOnPage = () => {
    const el = editorRef.current;
    if (!el || (mode !== 'drafting' && mode !== 'revise')) return;
    const cur = textRef.current;
    const next = clearFontSpans(cur);
    if (next === cur) return;
    const caret = Math.min(getCaretOffset(el) ?? next.length, next.length);
    getRegisteredUndoStack(el)?.record({ text: next, caret }, 'atomic');
    setText(next);
    // TYPING-LATENCY x FONT-SPAN: through the rows (the same repair as applyFontAt's)
    if (!writeRows(el, next, caret, null)) decorateEditorFor(el, next, caret, setCaretOffset, t => decorateMarkdownForCard(t, null));
  };
  // PAGE TEMPLATES - THE LENS (docs/plans/page-templates.md section 1). An Outline or a Bibliography is the page's ordinary text drawn through one more wrapper
  // (store/draftDecoration.ts lensHtml, in the one decoration funnel); it applies in Draft and Revise, never in Free Write's forward-only runway. The Outline also
  // owns three keys in Draft: Tab / Shift+Tab change the level of the rows the selection touches (clamped, store/outlineText.ts), Enter opens the next row at the
  // same level. Each is ONE atomic undo step, written through the same road a format press takes. Typewriter still blocks them, as it blocks the Format group.
  // The Title Page is not a lens on the flowing editor: in Draft its five fields are a small structured editor over the same text (components/TitlePageSheet.tsx),
  // mounted only while the text parses as a Title Page (otherwise the page draws as plain Draft text and nothing is lost). Free Write and Revise draw the text plain.
  const titleSheet = mode === 'drafting' && entry.pageSettings?.template === 'title' && isTitlePageText(text);
  // An EMPTY Title Page offers its templates first, by its style guide (AP has no title page and offers none)
  const layoutPick = mode === 'drafting' && layout && layout.id === id ? layout.pick : null;
  const offering = reorgTop && mode === 'drafting' && !publishing && !unborn && !layoutPick && text === '' && !templatesPutAway(id);
  const specialHere = offering ? specialOf({ id, name: entry.pageSettings?.name ?? '', template: entry.pageSettings?.template ?? null }) : null;
  // (a script's Title Page has one layout, the one its PDF and its files read: Book Title and Report Cover are no play's, and while they stood over it Tab never came to the title. NOMAD, Dec 26)
  const ofScript = specialHere === 'title' && !!entry && partsOfDoc(entry).parts.some((p) => p.kind === 'script');
  // what the Title Page's empty word line offers: every Section's words but the Title Page's and her sources', rounded as a submission rounds them; a script has no such line, nor a paper (its type, or a paper's guide, as As a Submission knows one), but a book keeps it, Nonfiction Book with it: a book goes out with its count (Fable, Dec 26, 10:06, 10:28 and 10:34 am)
  const titleWords = (): string | null => {
    const { parts } = partsOfDoc(entry), guide = styleGuideOf(id), type = menuTypeOf(id), paper = type === 'paper' || (!!guide && guide !== 'ap');
    if (parts.some((p) => p.kind === 'script') || (paper && bookDepth(parts.map((p) => getJournalEntry(p.id)), type) === null)) return null;
    return aboutWords(parts.reduce((n, p) => { const s = p.id === id ? 'title' : specialOf({ id: p.id, name: p.named ? p.name : '', template: getJournalEntry(p.id)?.pageSettings?.template ?? null }); return s === 'title' || s === 'sources' ? n : n + p.words; }, 0));
  };
  // a paper with no guide yet is offered the guides by their own names
  const guidesAsked = specialHere === 'title' && !ofScript && menuTypeOf(id) === 'paper' && !styleGuideOf(id);
  const offered = specialHere === 'title' && !ofScript ? titleOffers(styleGuideOf(id) ?? 'none', menuTypeOf(id) === 'paper', menuTypeOf(id) === 'paper' && thesisHere(entry)) : [];
  // the sources Section's two (item 4), where its style keeps a list (AP has none)
  const refStyle = reorgTop ? layoutStyleFor(styleGuideOf(id) ?? 'none') : null;
  const offersRefs = specialHere === 'sources' && !!refStyle && !built;   // not over a list that builds itself: its own head holds Import References
  const writeSection = (next: string) => {
    if (!buildsOf(entry) && entry.pageSettings?.template !== 'bibliography') setPartTemplate(id, 'bibliography');
    onTextChange(next);
    setModeSeed(next);
    setRemount((n) => n + 1);
  };
  // Edit It Yourself and back again, on a Section from her world: her press, stamped, so two devices keep the newer (store/carryBuilds.ts)
  const takeOver = (v: boolean) => { const at = getJournalEntry(id), b = buildsOf(at); if (at?.pageSettings && b) saveJournalEntry({ ...at, pageSettings: { ...at.pageSettings, builds: { ...b, own: { v, at: new Date().toISOString() } } } }); };
  const addReferences = (items: RefItem[]) => {
    const next = items.map((x) => x.line).join('\n');
    if (entry.pageSettings?.template !== 'bibliography') setPartTemplate(id, 'bibliography');
    onTextChange(next);
    setModeSeed(next);
    setRemount((n) => n + 1);   // the editor mounts again on the written list
    addReferenceBoard(id, items.map((x) => ({ text: x.card, ref: x.ref })), dt('refsBoard'), dt);
    setImporting(null);
  };
  const pickTemplate = (pick: TemplateId) => {
    // her guide, pressed: the Style Guide is set as its menu sets it, and the effect above lays that guide's first page
    if (guidesAsked && pick !== 'custom' && pick !== 'dissertation') { applyStyleGuide(id, pick === 'apa-student' ? 'apa' : (pick as 'mla' | 'chicago')); return; }
    // Custom is the plain page: the Section lets go of the five-field sheet (the template key it already has, cleared)
    if (pick === 'custom') { if (entry.pageSettings?.template === 'title') setPartTemplate(id, null); setModeSeed(textRef.current); }
    else if (pick === 'manuscript') { if (entry.pageSettings?.template !== 'title') setPartTemplate(id, 'title'); }
    else if (isLayout(pick)) setLayout({ id, pick });
    putTemplatesAway(id);
  };
  const storyKind = mode !== 'journal' && isStoryKind(entry.pageSettings?.template) ? entry.pageSettings!.template as StoryKind : null;   // an in-world document (store/storyDocs.ts)
  const lensActive: 'outline' | 'bibliography' | StoryKind | null = mode !== 'journal' && (entry.pageSettings?.template === 'outline' || entry.pageSettings?.template === 'bibliography') ? entry.pageSettings.template : storyKind;
  const storyAsks: Record<string, string> | undefined = !storyKind ? undefined
    : storyKind === 'letter' ? { date: dt('storyAskDate'), greeting: dt('storyAskGreeting'), body: dt('storyAskBody'), signoff: dt('storyAskSignoff') }
    : storyKind === 'newspaper' ? { masthead: dt('storyAskMasthead'), dateline: dt('storyAskDateline'), headline: dt('storyAskHeadline'), body: dt('storyAskStory') }
    : storyKind === 'log' ? { logdate: dt('storyAskDate'), body: dt('storyAskEntry') }
    : { to: dt('storyAskGreeting'), strip: dt('storyAskWire'), from: dt('storyAskSender') };
  // THE VERSE PAGE (store/verse.ts): a Page whose type is Poem asks for no capitals, and shows its line numbers in Draft and Revise where they are switched on
  const poem = menuTypeOf(id) === 'poem';
  const verseOn = poem && mode !== 'journal' && lineNumbersOn(entry.id);
  const applyLensKey = (e: KeyboardEvent): boolean => {
    if (lensActive !== 'outline' || mode !== 'drafting' || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.key !== 'Tab' && !(e.key === 'Enter' && !e.shiftKey)) return false;
    if (typewriterForPage(id, textRef.current.trim().length === 0)) return false;   // typewriter-scope: THIS page's own value
    const el = editorRef.current;
    if (!el) return false;
    const sel = getSelectionOffsets(el);
    if (!sel) return false;
    const cur = textRef.current;
    const start = Math.min(sel.start, cur.length);
    const end = Math.min(sel.end, cur.length);
    let result: { text: string; start: number; end: number };
    if (e.key === 'Tab') {
      result = outlineShift(cur, start, end, e.shiftKey ? -1 : 1);
    } else {
      const prefix = outlineNextRowPrefix(cur, start);
      const caret = start + 1 + prefix.length;
      result = { text: cur.slice(0, start) + '\n' + prefix + cur.slice(end), start: caret, end: caret };
    }
    e.preventDefault();
    if (result.text !== cur) {
      getRegisteredUndoStack(el)?.record({ text: result.text, caret: result.start }, 'atomic');
      setText(result.text);
      // TYPING-LATENCY: on the rows only the changed lines are rewritten (store/lineRows.ts), and the Outline's numbers are re-derived in the same write (applyOutlineLens)
      if (!writeRows(el, result.text, result.start, null)) decorateEditorFor(el, result.text, result.start, setCaretOffset, t => decorateMarkdownForCard(t, null));
      if (result.end > result.start) setSelectionOffsets(el, result.start, result.end);
    }
    return true;
  };
  // a cite from the Sources tab goes where her caret is, by a format press's own road: one step to Undo, and only where a format press is allowed (store/citeInsert.ts)
  const citeAt = (cardId: string) => {
    const el = editorRef.current;
    if (!el || mode !== 'drafting' || typewriterForPage(id, textRef.current.trim().length === 0)) return;
    backToPage(el);
    const sel = getSelectionOffsets(el) ?? { start: textRef.current.length, end: textRef.current.length };
    const r = insertCiteAt(textRef.current, Math.max(sel.start, sel.end), cardId, !citesAreNotes(id));
    if (!r) return;
    getRegisteredUndoStack(el)?.record({ text: r.text, caret: r.caret }, 'atomic');
    setText(r.text);
    if (!writeRows(el, r.text, r.caret, r.caret)) decorateEditorFor(el, r.text, r.caret, setCaretOffset, t => decorateMarkdownForCard(t, r.caret));
    setCiteBox({ n: citesIn(r.text).findIndex((c) => c.end === r.caret), ask: true, stop: r.stop });   // Cite asks for the page
  };
  citeAtRef.current = citeAt;
  const citeEl = (n: number): Element | null => editorRef.current?.querySelectorAll('.md-cite')[n] ?? null;
  // what the box keeps: the cite's own code rewritten, one step to Undo
  const keepCite = (n: number, page: string, sentence: boolean) => {
    const el = editorRef.current;
    const r = el && setCiteAt(textRef.current, n, page, sentence);
    if (!el || !r || r.text === textRef.current) return;
    getRegisteredUndoStack(el)?.record({ text: r.text, caret: r.caret }, 'atomic');
    setText(r.text);
    if (!writeRows(el, r.text, r.caret, null)) decorateEditorFor(el, r.text, r.caret, setCaretOffset, t => decorateMarkdownForCard(t, null));
  };
  // as she types the page, the cite shows it: drawn only, written when she keeps it
  const previewCite = (n: number, page: string) => {
    const el = citeEl(n) as HTMLElement | null, ed = editorRef.current;
    if (!el || !ed || el.dataset.kind === 'note') return;
    el.dataset.preview = page.trim().replace(/^pp?\.\s*/i, '');
    printCites(ed);   // the whole run is drawn again: her number may stand in another mark's part
  };
  const closeCiteBox = (back: boolean) => {
    const el = editorRef.current, now = el ? editorPlainText(el) : textRef.current, c = citeBox && citesIn(now)[citeBox.n];   // (the words as they stand: her page number has just been written into the cite)
    setCiteBox(null);
    if (el) { el.querySelectorAll<HTMLElement>('.md-cite[data-preview]').forEach((x) => delete x.dataset.preview); printCites(el); }   // a previewed page she did not keep goes back
    // (a cite put before the full stop she had just typed: she goes on after it, where she was)
    if (back && el && c) { el.focus(); setCaretOffset(el, c.end + (citeBox?.stop && now[c.end] === '.' ? 1 : 0)); }
  };
  const applyRailFormat = (action: FormatAction) => {
    if (mode !== 'drafting') return;   // 112-A's guard, unchanged in scope
    if (typewriterForPage(id, textRef.current.trim().length === 0)) return;   // PHASE 1 (S4) / typewriter-scope: Format is greyed while THIS page's own Typewriter is on, and its shortcuts (Ctrl/Cmd+B/I/U) are blocked with it
    applyFormatAt(action);
  };
  // THE PAGE'S OWN MENU (Nick, Dec 1): over selected words in Draft, a right-click (or the menu key, or Shift+F10) offers Bold, Italic and Underline, the bar's own three through the bar's own door.
  // Nothing else opens it: a caret, a single word or a click off the selection keeps the browser's own menu (its spelling suggestions); Free Write and a held Typewriter have no format at all (pages/pageMenu.ts).
  pageMenuRef.current = (x, y) => {
    const el = editorRef.current;
    // Draft as before; in Revise the menu opens only for Track Changes' two lines (TRUST, Dec 24)
    if ((mode !== 'drafting' && mode !== 'revise') || !el || (mode === 'drafting' && typewriterForPage(id, textRef.current.trim().length === 0))) return false;
    const r = wordsSelectedIn(el);
    // nothing chosen, on bare paper: Paste, and under it Copy All (Fable, Dec 25, 6:59 am); Paste goes where she pressed, past the wall as Ctrl+V does
    if (!r && x !== null && y !== null && (window.getSelection()?.isCollapsed ?? true) && !pointOnLetter(x, y)) {
      const at = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(x, y) ?? null;
      const stand = () => { el.focus({ preventScroll: true }); const s = window.getSelection(), end = document.createRange(); end.selectNodeContents(el); end.collapse(false); s?.removeAllRanges(); s?.addRange(at && el.contains(at.startContainer) ? at : end); };
      openContextMenu(x, y, [
        ...(mode === 'drafting' ? [{ label: dt('menuPaste'), group_: 'make' as const, icon: 'paste' as const, onSelect: () => { void readClipboardText().then((words) => { if (!words) return; if (!shadowAllows(words)) { notePasteBlocked(); return; } stand(); document.execCommand('insertText', false, words); }); } }] : []),
        { label: dt('actionCopy'), group_: 'make' as const, icon: 'copy' as const, onSelect: () => { void doCopy('words'); } },
        { label: dt('notesNew'), group_: 'make' as const, icon: 'add' as const, onSelect: () => noteHere(id) },
      ]);
      return true;
    }
    // Delete Comment stands beside the row that opens it (Fable, Dec 30): the words go, the highlight stays
    const commented = (noted: string): ContextMenuItem[] => [
      { label: dt('marksComment'), group_: 'change', icon: 'comment', onSelect: () => askMarks(id, { op: 'box', mark: noted }) },
      { label: dt('marksCommentDelete'), group_: 'change', icon: 'trash', onSelect: () => askMarks(id, { op: 'uncomment', mark: noted }) },
    ];
    // on words with a Comment and nothing chosen, those two (elsewhere the browser keeps its own menu, with its spellings)
    if (!r && x !== null && y !== null && (window.getSelection()?.isCollapsed ?? true)) {
      const point = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(x, y) ?? null;
      if (point && el.contains(point.startContainer)) { const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(point); }
      const here = getSelectionOffsets(el), noted = here && markCommentAt(id, here.start, here.end);
      if (!noted) return false;
      openContextMenu(x, y, [...commented(noted), { label: dt('notesNew'), group_: 'make', icon: 'add', onSelect: () => noteHere(id) }]);
      return true;
    }
    if (!r || (x !== null && y !== null && !pointOnRange(r, x, y))) return false;
    const at = r.getBoundingClientRect();
    const offsets = getSelectionOffsets(el), noted = offsets && markCommentAt(id, offsets.start, offsets.end);
    const changes = trackMenu(id, offsets, dt);
    if (mode === 'revise') {
      const chosen = r.toString(), held = r.cloneRange();
      openContextMenu(x ?? at.left, y ?? at.bottom, [{ label: dt('menuCopy'), group_: 'make', icon: 'copy', onSelect: () => { el.focus({ preventScroll: true }); const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(held); document.execCommand('copy'); } }, { label: dt('notesNew'), group_: 'make', icon: 'add', onSelect: () => noteHere(id, chosen) }, ...(noted ? commented(noted) : []), ...changes]);
      return true;
    }
    // ONE RIGHT-CLICK (TRUST; piece G): the small bar of chosen words gains Cut, Copy and Paste; a name gains Open and Every Line That Names Them; a Section can begin here
    const keep = r.cloneRange();
    const again = () => { el.focus({ preventScroll: true }); const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(keep); };
    // Paste passes the wall as Ctrl+V does: her own words go in, words from outside are held (store/voiceWall.ts)
    const paste = () => { again(); void readClipboardText().then((words) => { if (!words) return; if (!shadowAllows(words)) { notePasteBlocked(); return; } again(); document.execCommand('insertText', false, words); }); };
    const who = personNamed(keep.toString());
    const here = getJournalEntry(id);
    const naming: ContextMenuItem[] = who && here ? [
      { label: dt('menuOpenName').replace('{name}', () => who.name), group_: 'open', icon: 'person', onSelect: () => { wantCard(who.boardId, who.boxId); navigate(`/page/${who.boardId}`); } },
      { label: dt('menuEveryLine'), group_: 'open', icon: 'find', hint: String(runSearch(here, who.name, 'project').total || ''), onSelect: () => { openSearch('bar'); setSearchReach('project'); setSearchQ(who.name); } },
    ] : [];
    const section: ContextMenuItem[] = mode === 'drafting' && here && here.pageType !== 'script' ? [{ label: dt('menuSectionFromHere'), group_: 'make', icon: 'section', onSelect: () => { again(); sectionRef.current(); } }] : [];
    openContextMenu(x ?? at.left, y ?? at.bottom, [
      { bar: true, group: dt('stylingHeading'), picks: [
        { id: 'cut', label: dt('menuCut'), mark: <MenuIcon name="cut" />, onSelect: () => { again(); document.execCommand('cut'); } },
        { id: 'copy', label: dt('menuCopy'), mark: <MenuIcon name="copy" />, onSelect: () => { again(); document.execCommand('copy'); } },
        { id: 'paste', label: dt('menuPaste'), mark: <MenuIcon name="paste" />, onSelect: paste },
        { id: 'bold', label: dt('stylingBold'), mark: 'B', onSelect: () => applyRailFormat('bold') },
        { id: 'italic', label: dt('stylingItalic'), mark: 'I', onSelect: () => applyRailFormat('italic') },
        { id: 'underline', label: dt('stylingUnderline'), mark: 'U', onSelect: () => applyRailFormat('underline') },
        // Copy All left this line (Fable, Dec 25, 2:51 am: two copy icons in one row): the Front menu's icon copies the whole page
      ] },
      null,
      // the marks of her words (store/markEvents.ts), as the small bar over them has them
      { label: dt('notesNew'), icon: 'add', onSelect: () => noteHere(id, keep.toString()) },
      { label: dt('marksComment'), icon: 'comment', onSelect: () => { again(); askMarks(id, { op: 'comment' }); } },
      ...(noted ? [{ label: dt('marksCommentDelete'), icon: 'trash' as const, onSelect: () => { again(); askMarks(id, { op: 'uncomment', mark: noted }); } }] : []),
      { group: dt('menuHighlight'), word: dt('menuHighlight'), icon: 'highlight', picks: ([[1, 'marksBlue'], [2, 'marksRose'], [3, 'marksStone']] as const).map(([c, term]) => ({ id: `mark-${c}`, label: dt(term), colour: `mark-${c}`, onSelect: () => { again(); askMarks(id, { op: 'paint', c }); } })) },
      ...(naming.length ? [null, ...naming] : []),
      ...(section.length ? [null, ...section] : []),
      ...(changes.length ? [null, ...changes] : []),
    ]);
    return true;
  };



  // AB2 S4 — the Structure picker. Prose -> Screenplay: free on an empty
  // page, one plain confirmation otherwise (mechanical mapping only, no AI —
  // store/structureConvert.ts). Screenplay -> Prose has no code path here
  // (this surface only ever renders prose); ScriptEditor.tsx owns that
  // direction's one-way warning.
  const convertToScreenplay = () => {
    const latest = getJournalEntry(id);
    if (!latest) return;
    const doc = proseTextToScriptDoc(latest.text);
    saveJournalEntry({ ...latest, pageType: 'script', script: doc, text: serializeScriptDoc(doc) });
  };
  const requestScreenplay = () => {
    // Screenplay BIRTHS, at zero words: it transforms the surface rather than decorating it, a durable commitment about what the document is (closer to pairing a board than to toggling a setting), so there is no unborn script surface to hold [PageEditor §21]
    if (unbornRef.current) {
      const doc = proseTextToScriptDoc('');
      unbornRef.current.birthWith({ pageType: 'script', script: doc, text: serializeScriptDoc(doc) });
      return;
    }
    flush(); flushNow();
    const latest = getJournalEntry(id);
    if (!latest) return;
    if (isProseEmpty(latest.text)) { convertToScreenplay(); return; }
    setStructureConfirm(true);
  };
  const onSwitchStructure = (next: 'prose' | 'screenplay') => {
    if (next === 'prose') return; // already prose — nothing to do on this surface
    requestScreenplay();
  };

  // A door that declared Screenplay opens the screenplay room, through `requestScreenplay` (one birth path). Guarded three ways, since a double birth would be worse than the defect: only while UNBORN (`unbornRef.current`), only when the address asked, and only once per mount (the ref latch survives StrictMode's double-invoke). [PageEditor §22]


  // Journal furniture (ink, capture items) is gated on the page's ORIGIN, not the mode alone: a null-origin row (older pages) reads as journal-equivalent, and only an explicit 'project' | 'loose' origin suppresses it. The forward lock is not furniture: it belongs to Free Write the posture, so it mounts on every page's Free Write rail (ForwardOnlyEditor's `forwardLock` was never origin-gated). [PageEditor §23]
  const journalFurniture = entry.origin == null || entry.origin === 'journal';

  // the one funnel for this page's page_settings, mirroring CascadePanels' PageSetupZone.patch exactly, including its `?? PAGE_SETTINGS_FALLBACK` base: one merge policy per jsonb column, and the values written are the ones the app already renders [PageEditor §24]
  const patchPageSettings = (next: Partial<PageSettings>) => {
    const base = entry.pageSettings ?? PAGE_SETTINGS_FALLBACK;
    saveJournalEntry({ ...entry, pageSettings: { ...base, ...next }, updatedAt: new Date().toISOString() });
  };

  // "Default": drop the page's own face; a page that never chose one is left as it is (no write) [PageEditor §25]
  const clearPageFace = () => {
    const cur = entry.pageSettings;
    if (!cur || cur.face === undefined) return;
    const { face: _dropped, ...rest } = cur;
    saveJournalEntry({ ...entry, pageSettings: rest, updatedAt: new Date().toISOString() });
  };

  // the Type control's props, one funnel into page_settings: `size` reads through the page default and is written as points; a face is written whole. `scoped` gives the section its two scopes and the roster as a list (Draft only: Free Write and Revise carry no styling tools, so a pick there is the whole page's). [PageEditor §26]
  const typeMember = (form: 'small' | 'full', scoped = false) => ({
    form,
    face: pageFace,
    size: entry.pageSettings?.size ?? PAGE_SIZE_DEFAULT,   // a page with no size of its own reads 12 real points (a page born now carries its 11); cards keep 11 [PageEditor §27]
    // `undefined` is "Default": the stored face is cleared (no stored face = the theme's default), after the same whole-page span clear a face pick does [PageEditor §28]
    onPickFace: (face: StoredFace | undefined) => { clearFontSpansOnPage(); if (face) patchPageSettings({ face }); else clearPageFace(); },
    onSize: (size: number) => { clearSizeSpansOnPage(); patchPageSettings({ size }); },   // the whole page's size: its spans' sizes go [PageEditor §29]
    scope: scoped ? { has: fontSel.has, face: fontSel.face, wholeLabel: dt('typeScopeWholeDocument'), onPickSelection: applyFontAt, size: fontSel.size, onSizeSelection: applySizeAt, holdSelection: holdSizeSelection, releaseSelection: () => { heldSelRef.current = null; } } : undefined,
  });

  // VISUAL 1a.3: the INK tab's controls for this page, and (BUILD, EDIT) the door to this Doc's Board - the Board the PLAN door opens, on its canvas with INK out; the Board's own Back brings her
  // here with her caret and scroll, and that Board beside the page (the Board trip, reorg/split/fullTrip.ts). The split beside a page only reads, so the drawing happens on the Board itself.
  const openDrawOnBoard = withBirth((pageId) => {
    flush(); flushNow();
    const board = getOrCreatePlanBoard(pageId);
    if (!board) return;
    startBoardTrip(pageId, board.id);
    requestBoardInk(board.id);
    navigate(`/page/${board.id}`);
  });
  const inkZone: InkOpts = {
    pen: inkPen,
    onPick: next => setInkPen(p => ({ ...p, ...next })),
    eraserArmed,
    onToggleEraser: () => setEraserArmed(a => !a),
    onDrawOnBoard: mode === 'journal' ? undefined : openDrawOnBoard,
    sheet: () => inkSheetRef.current,
    swatchEntry: { entryId: id },
  };
  const pageInkTab = pageInk
    ? { instrument: { value: instrumentNow, onChange: setInstrument, onPenDown: penDownToPage }, inkOptions: instrumentNow === 'ink' ? inkZone : undefined }
    : {};
  const sliverContent: SliverContent = !framed
    ? { kind: 'empty' }
    : mode === 'journal'
      ? {
          kind: 'freewrite',
          // PHASE 1 - the drawer's TEXT | INK tab row is the ONE control for this instrument (the band's switch is retired).
          // Display wiring only: nothing here touches the typing path.
          instrument: { value: instrumentNow, onChange: setInstrument },
          forwardLock: { on: forwardLock, onToggle: setForwardLock },
          // ITEM 207 - the smallest form (a face button and -/+, no number). Absent in INK: a pen page has no typeface.
          type: instrumentNow === 'ink' ? undefined : typeMember('small'),
          // ITEM 121 I4 — THE INK OPTIONS, PASSED ONLY IN INK. This `undefined`
          // in TEXT is the whole of "absent, never greyed": the Sliver renders
          // the zone only when the member is present, so in TEXT there is
          // nothing in the DOM to grey out. A typewriter has no nibs.
          inkOptions: instrumentNow === 'ink' ? inkZone : undefined,
          // ITEM 121 I6 (R15) — `ink` (the old text-colour swatches) and
          // `format` (STYLING's B/I/U) BOTH LEAVE this arm. See Sliver.tsx's
          // own comments at the two mounts for the full reasoning; the short
          // form is that Free Write does not decorate, and colouring the
          // typewriter's text was the same class of thing as bolding it.
          // `applyFreeWriteFormat` and `freeWriteMarks` go with them.
          captureItems: journalFurniture ? CAPTURE_ITEMS : [],
        }
      : mode === 'drafting'
        ? {
            ...pageInkTab,
            kind: 'draft',
            // typewriter-scope: THIS page's own id/emptiness, so Sliver's own
            // formatLocked read (SliverToolsBody) can ask typewriterForPage
            // directly instead of the shared `typewriter` mirror.
            pageId: id,
            pageEmpty: textRef.current.trim().length === 0,
            structure: 'prose',
            onSwitchStructure,
            type: typeMember('full', true),
            format: {
              onFormat: applyRailFormat,
              boldOn: draftMarks.bold, italicOn: draftMarks.italic,
              underlineOn: draftMarks.underline, strikeOn: draftMarks.strike, supOn: draftMarks.sup, subOn: draftMarks.sub,
              headingLevel,
              quoteOn,
              listInfo,
            },
            // read through the default, never written at birth: a page that never chose has no `kind` key, reads 'normal', and stays byte-identical on disk [PageEditor §30]
            // a stored 'screenplay' label on an ordinary Page never changed it (Fable, Dec 22): it reads as the default, and the saved value stays
            pageKind: entry.pageSettings?.kind === 'research' ? 'research' : PAGE_KIND_DEFAULT,
            onPickKind: kind => patchPageSettings({ kind }),
            styleGuide: entry.pageSettings?.styleGuide ?? STYLE_GUIDE_DEFAULT,
            onPickStyleGuide: styleGuide => patchPageSettings({ styleGuide }),
            templates: pageTemplates,
            // PHASE 1 - the Actions section: Tags, Copy, Delete, Header/Footer, wired from this page's own handlers (store/pageActions.ts).
            actions: unborn ? undefined : buildPageActions({ entry, copy: () => { void doCopy('words'); }, addTag, removeTag, patchPageSettings, navigate }),
          }
        // Revise's own drawer, and this branch is load-bearing: without it Revise fell to Draft's branch and got Draft's Structure control and format rail, live-looking but inert (`applyRailFormat` returns outside Draft). Its tenant is the Type control, full form; the drawer's standing furniture (goal block, instruments row) stays on every surface. [PageEditor §31]
        : { ...pageInkTab, kind: 'revise', type: typeMember('full') };

  const structureConfirmDialog = structureConfirm && (
    <div className="sprint-modal-backdrop structure-confirm-modal" onClick={() => setStructureConfirm(false)}>
      <div className="sprint-modal card" role="dialog" aria-label="Convert to Screenplay" onClick={e => e.stopPropagation()}>
        <div className="card-title">Convert to Screenplay?</div>
        <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: '8px 0 16px' }}>
          Each paragraph becomes an action line in a fresh script. Mechanical only — no AI — your words move verbatim.
        </p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn-quiet" onClick={() => setStructureConfirm(false)}>Cancel</button>
          <button
            type="button"
            className="btn-brass structure-confirm-screenplay"
            onClick={() => { setStructureConfirm(false); convertToScreenplay(); }}
          >
            Convert
          </button>
        </div>
      </div>
    </div>
  );

  // E1 S2 — both Copy buttons now AWAIT copyText's own success/failure
  // (store/clipboard.ts's S1 fix) and say so, through the house's existing
  // ActionToast quiet-line pattern. S1's own live diagnosis (harness
  // reproduction, see the build report): a genuinely trusted click already
  // lands the right text on the OS clipboard today — the defect was total
  // silence, never brokenness — but a genuine failure (forced live too) was
  // previously an unhandled promise rejection with zero fallback and zero
  // surfaced message, which this fix also closes.
  const doCopy = async (which: 'words' | 'formatted') => {
    const payload = which === 'words' ? stripMarkdownConventions(listsForPlain(textRef.current)) : textRef.current;
    const ok = await copyText(payload);
    publishToast.show(ok ? dt(which === 'words' ? 'publishCopyWordsConfirm' : 'publishCopyFormattedConfirm') : dt('publishCopyFailed'));
  };

  // E1 S3 — "This Page" reads straight off the LIVE textRef (never a stale
  // persisted copy), so a download the instant after typing can't lose the
  // keystroke the debounced autosave hasn't flushed yet — the same
  // discipline Copy already relies on.
  const downloadThisPage = (format: 'md' | 'txt') => {
    const files = exportPageFiles({ ...entry, text: textRef.current });
    const ok = triggerDownload(`${files.base}.${format}`, format === 'md' ? files.md : files.txt, format === 'md' ? 'text/markdown' : 'text/plain');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };

  // "This Binder"/"Everything" read PERSISTED storage across many pages, not
  // just this one — flush this page's own live text through first so a
  // download fired right after typing can't miss it.
  const downloadBinder = () => {
    flush(); flushNow();
    if (!project) return;
    const { filename, content } = exportBinderDocument(project);
    const ok = triggerDownload(filename, content, 'text/markdown');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };

  const downloadEverything = () => {
    flush(); flushNow();
    const { filename, content } = exportEverythingDocument();
    const ok = triggerDownload(filename, content, 'text/markdown');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };

  // HEADINGS - the floating +/- beside a SELECTED heading (see the selectionchange effect for where it sits and why). Draft only, the
  // one mode with styling tools; mousedown is prevented so the selection the writer made survives the press.
  const headingPopEl = mode === 'drafting' && headingPop && headingLevel !== null ? (
    <div className="wz-heading-pop" role="group" aria-label={dt('draftHeading')} style={{ left: headingPop.x, top: headingPop.y }} onMouseDown={e => e.preventDefault()}>
      <button type="button" className="wz-heading-pop-btn" title={dt('draftHeadingDown')} aria-label={dt('draftHeadingDown')} onClick={() => applyRailFormat('heading-down')}>&minus;</button>
      <button type="button" className="wz-heading-pop-btn" title={dt('draftHeadingUp')} aria-label={dt('draftHeadingUp')} onClick={() => applyRailFormat('heading-up')}>+</button>
    </div>
  ) : null;
  const publishDialog = showPublish && (
    <div className="sprint-modal-backdrop" onClick={() => setShowPublish(false)}>
      <div className="sprint-modal card" role="dialog" aria-label={lex('publish')} onClick={e => e.stopPropagation()}>
        <div className="card-title">{lex('publish')}</div>
        {/* E1 S4 — the download actions are real, present, and unmissable
            ABOVE the (still true) coming-soon line — the surface no longer
            reads as a dead end. */}
        <div style={{ fontWeight: 600, fontSize: 13, letterSpacing: '.02em', margin: '12px 0 6px' }}>{dt('publishDownloadTitle')}</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <button type="button" className="btn-quiet publish-download-page-md" onClick={() => downloadThisPage('md')}>{dt('publishDownloadPageMd')}</button>
          <button type="button" className="btn-quiet publish-download-page-txt" onClick={() => downloadThisPage('txt')}>{dt('publishDownloadPageTxt')}</button>
          {project && <button type="button" className="btn-quiet publish-download-binder" onClick={downloadBinder}>{dt('publishDownloadBinder')}</button>}
          <button type="button" className="btn-quiet publish-download-everything" onClick={downloadEverything}>{dt('publishDownloadEverything')}</button>
        </div>
        {/* AB2 S5 — copy-out comes home to Publish (findings 2/3 of record die
            here). "Copy My Words" strips the markdown conventions back to
            honest plain text; "Copy Formatted" copies entry.text as stored —
            the conventions travel, markdown is the portable format. */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button type="button" className="btn-quiet publish-copy-words" onClick={() => doCopy('words')}>Copy My Words</button>
          <button type="button" className="btn-quiet publish-copy-formatted" onClick={() => doCopy('formatted')}>Copy Formatted</button>
        </div>
        <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: '0 0 16px' }}>
          {dt('publishComingSoon')}
        </p>
        <button type="button" className="btn-quiet" onClick={() => setShowPublish(false)}>Close</button>
        {publishToast.node}
      </div>
    </div>
  );

  // AB3 S2 — the Page face's sending verbs, mounted once here (framed only —
  // the legacy/unframed branch below the gate stays byte-identical, no Page
  // face there).
  const pageFaceSheets = (
    <>
      {portOpen && <PortToBoardSheet sourceIds={[entry.id]} onClose={() => setPortOpen(false)} />}
      {pinOpen && <PinToBoardSheet entryId={entry.id} onClose={() => setPinOpen(false)} />}
    </>
  );

  // the framed (>=1100px) composition: the mode strip sits in this header row and the top-bar title retires (the Page face carries the title and where it lives, via describePageHome). "Done alone" means no title and no Catch, never no doorways: the Pages/Plan toggle stays beside Done, as on ScriptEditor's framed header. [PageEditor §32]
  if (framed) {
    return (
      <div ref={pageRef} className="desk-frame-host" data-chrome-receded={receded ? 'true' : 'false'}>
        <FirstRunVeil active={gateActive}>
          <div className="chrome-fade chrome-top sprint-nav" data-reorg-top-row={reorgTop ? 'true' : undefined}>
            {reorgTop ? (
              <TopRail kind="page" entry={entry} canRename={!unborn} beforeWrite={() => { flush(); flushNow(); }}
                // the PLAN door leaves the bar; a hidden strut keeps its height in its own place, so the row (and the page under it) never moves
                stages={<ModeStrip mode={mode} onSwitch={(m) => { setPublishing(false); setWorkshop('off'); switchMode(m); }} publishActive={publishing}
                  onPublish={() => { if (publishing) setPublishing(false); else if (!unborn) { flush(); flushNow(); setWorkshop('off'); setPublishing(true); } }}
                  workshopActive={workshop !== 'off'} onWorkshop={() => {
                    // Free Write only goes forward, so Workshop reads from Draft; a split does not stand over the Typewriter, so there she is in Workshop and told why the side stayed shut
                    const blocked = mode !== 'journal' && splitBlocked(mode) === 'typewriter';
                    setPublishing(false); closeSplit(); if (mode === 'journal') switchMode('drafting');
                    setWorkshop(blocked ? 'in' : 'side');
                    return blocked ? dt('reorgSplitNoTypewriter') : null;
                  }}
                  end={boardsSwitch
                    ? <button type="button" className="btn-quiet page-plan-door" data-page-plan-door onClick={openPlanBoard}>{dt('pagePlanDoor')} <span aria-hidden="true">→</span></button>
                    : <button type="button" tabIndex={-1} aria-hidden="true" className="btn-quiet page-plan-door" data-top-strut>{dt('pagePlanDoor')} <span>→</span></button>} />} />
            ) : <>
            {/* the address: crumb (marginRight:auto) · strip · actions, the shape the Board uses [PageEditor §33] */}
            <LocationCrumb entry={entry} project={project} drawer={drawer} title={pageTitle} />
            {/* ITEM 121 I3 — the TEXT | INK switch, in the band, immediately
                before the mode strip. R15/mockup B seat it "beside the location
                line"; the framed band has none (CD1 S1 retired the crumb, and
                the Page face carries the where-it-lives chain now), so what
                ports is its position RELATIVE to the strip — the one landmark
                the mockup and the live band share. FREE WRITE ONLY: Draft and
                Revise are not sketch pads, and a switch offering an instrument
                the surface does not have would be the locked door wearing
                paint. Absent, never disabled. */}
            {/* PHASE 1: the TEXT | INK choice is the first tab of the left drawer; the band no longer carries a second switch for it. */}
            <ModeStrip
              mode={mode}
              onSwitch={switchMode}
              onPublish={() => setShowPublish(true)}
              end={(
                <button type="button" className="btn-quiet page-plan-door" data-page-plan-door onClick={openPlanBoard}>
                  {dt('pagePlanDoor')} <span aria-hidden="true">→</span>
                </button>
              )}
            />
            </>}
            {(project || fromBoard) && <div className="sprint-actions">
              {project && reorgTop && (
                // the old Pages button leaves the bar; its hidden strut keeps the row's height
                <div className="sprint-toggle" data-top-strut aria-hidden="true"><button type="button" tabIndex={-1} className="sprint-toggle-btn active">{lexMany('page')}</button></div>
              )}
              {project && !reorgTop && (
                <div className="sprint-toggle" role="tablist" aria-label={`${lex('binder')} view`}>
                  {/* CD4 S2 — the elder "Plan" flight tab (→ the legacy StructureBoard) is
                      retired; the arrow-dressed PLAN → door below is the bar's only Plan
                      word now. The legacy board stays reachable via its secondary access
                      (ProjectHome "View board" / BeatWizard / QuickSprint) — dormant-not-
                      dead, the StructureWizard precedent; beat_id/story_plan_id grandfathered. */}
                  <button type="button" role="tab" aria-selected="true" className="sprint-toggle-btn active" onClick={() => { flush(); flushNow(); navigate(`/project/${project.id}`); }}>{lexMany('page')}</button>
                </div>
              )}
              {fromBoard && reorgTop && (
                // A2: under the new rail the words are a square arrow box with a card (reorg/BackBox.tsx); what a press does is unchanged
                <BackBox words={openedByTemplate ? `‹ ${dt('templateOpenedNewBack')}` : fromBoardTitle ? `‹ Back to ${fromBoardTitle}` : '‹ Back to the board'}
                  name={fromBoardTitle || dt('backBoxBoard')} here={id} hereName={pageTitle} to={fromBoard} leave={() => { flush(); flushNow(); }} onBack={() => { flush(); flushNow(); navigate(backPath(fromBoard)); }}
                  buttonRef={fromStepLabel ? glowStepChip : undefined} step={!!fromStepLabel} stepTitle={fromStepLabel ?? undefined} ariaLabel={openedByTemplate && fromBoardTitle ? `Back to ${fromBoardTitle}` : undefined} />
              )}
              {fromBoard && !reorgTop && (
                /* W5 - a page born from a step (data-return-chip="step"): ONE glow on the chip as the page opens (store/deckRewards.ts celebrateReturnChip: once per element, still under reduced motion / Ambiance 0). */
                <button type="button" ref={fromStepLabel ? glowStepChip : undefined} className="btn-quiet wz-back-to-board" data-return-chip={fromStepLabel ? 'step' : undefined} title={fromStepLabel ?? undefined}
                  aria-label={openedByTemplate && fromBoardTitle ? `Back to ${fromBoardTitle}` : undefined} onClick={() => { flush(); flushNow(); navigate(backPath(fromBoard)); }}>
                  {openedByTemplate ? `‹ ${dt('templateOpenedNewBack')}` : fromBoardTitle ? `‹ Back to ${fromBoardTitle}` : '‹ Back to the board'}
                </button>
              )}
            </div>}
          </div>
        </FirstRunVeil>

        <div style={{ height: 16 }} />

        <DeskFrame
          pageKind="prose"
          strip={<FirstRunVeil active={gateActive}>{cascade.strip}</FirstRunVeil>}
          cascadeLayers={<FirstRunVeil active={gateActive}>{cascade.layers}</FirstRunVeil>}
          // SPRINT HAS NO MENUS (Nick, Nov 20, 1:13 pm and 1:20 pm, via Fable 3:15 pm; Fable 5:05 pm: behind the reorg's switch, Machina, for Monday;
          // each other theme takes it with its own reorg build): in Free Write the Front menu is not drawn at all - no drawer, no tab, so no Text, Ink or
          // Parts tools and no pen (the instrument stays 'text': only the drawer's INK tab ever changed it). The drawer is an overlay in its own anchor
          // (DeskFrame), so leaving it out moves nothing on the page. Draft and Revise keep it; with the switch off, or in any other theme, Free Write
          // keeps today's drawer.
          sliver={mode === 'journal' && reorgTop ? undefined : <FirstRunVeil active={gateActive}><Sliver content={sliverContent} goalText={text} hasMilestones={!!milestones && milestones.beats.length > 0} front={reorgTop ? { entry, host: partsHost, publishing } : undefined} /></FirstRunVeil>}
          // The Tutor is absent while the first-run gate holds (first run stays pure), not veiled-but-mounted: the veil's filter:blur would make a new containing block and break the Tutor's two absolute anchors (they need .desk-frame-stage). Otherwise the right hand mounts from first paint, unborn pages included, as BoardEditor, ScriptEditor and JournalEntry do; `entry` already carries the minted per-surface id (UnbornProvider registers it before children render), and Tutor.send() refuses on an unborn surface. [PageEditor §34]
          tutor={gateActive ? undefined : <Tutor entry={entry} project={project} pageText={text} pageKind="prose" mode={mode} selectionText={draftSelection} workshop={workshop !== 'off' && !publishing} />}
          // HB1 S3 — the SAME progress-fraction seam GoalGlow already
          // defines (FirstRunGate.tsx's FirstRunGlow mirrors its rendering
          // contract exactly), fed the gate's own word fraction instead of
          // GoalGlow's line-equivalents one while the gate holds; the real
          // GoalGlow resumes the instant it doesn't (it renders nothing
          // anyway, absent a writer-set goal — first run never sets one).
          goalGlow={(gateActive || gateReached)
            ? <FirstRunGlow fraction={gateWords / FIRST_RUN_WORD_TARGET} />
            : <GoalGlow text={text} />}
          // M2 S2 — the Rhizome's own growth layer. Absent outright while the
          // first-run gate holds (the SAME "the threshold stays pure" law
          // TU1's own non-goal put on the Tutor above — an ambient, entirely
          // optional flourish has no place competing with the one-time
          // ceremony). RhizomeField.tsx itself no-ops (renders nothing) when
          // the writer hasn't actually chosen Rhizome, so mounting it
          // unconditionally past the gate costs nothing on the shipped
          // Bar-default path.
          // M4 S3/S4 — this lane now carries the whole progress INSTRUMENT,
          // not just the growth layer: DeskInstrument.tsx renders the
          // rhizome OR the bar (two styles, one location, SV15) plus the
          // goal flare (SV16). The gate rule above is unchanged and now
          // covers both styles — the threshold stays pure either way.
          rhizome={gateActive || unborn ? undefined : <DeskInstrument unitCount={wordCount(text)} text={text} seedKey={entry.id} paperRef={surfaceRef} glitch />}
          footTool={mode === 'journal' && !gateActive && !unborn && !titleSheet && !layoutPick && !built && instrumentNow !== 'ink'
            ? <DictateButton key={id} asWord={barTheme === 'nomad'} onPhrase={say} words={{ name: dt('dictate'), listening: dt('dictateListening'), hearing: dt('dictateHearing'), pack: dt('dictatePack'), get: dt('dictateGet'), close: dt('dictateClose'), getting: dt('dictateGetting'), failed: dt('dictateFailed') }} /> : undefined}
          dissolved={receded}
        >
          <ModeStage publishing={publishing} pageEnds={layingOut}
            mode={mode}
            words={wordCount(text)}
            pageId={id}
            surfaceRef={surfaceRef}
            focused={focused}
            onDissolveChange={setReceded}
            chromeRootRef={pageRef}
            milestones={milestones}
            penColor={penColor}
            /* ITEM 121 I3 — the paper wears the instrument, so the change is
               visible ON THE PAGE (the caret sleeps) and not only in the
               switch. Undefined outside Free Write, which keeps the attribute
               off Draft's and Revise's paper entirely. */
            instrument={mode === 'journal' ? instrumentNow : instrumentNow === 'ink' ? 'ink' : undefined}
            /* ITEM 126 B2 — the ink's permission, beside (never merged into) the
               instrument: a Draft page is not "in TEXT", it is a word processor
               with ink on it. */
            inkPermission={inkPermission}
            /* THE REORG - the Part arrows cap the page's own scrollbar from the paper's overlay slot (switch off: exactly today's readouts) */
                        readouts={unborn ? undefined : reorgTop
              ? <><FluxReadouts entry={realEntry ?? null} surface={mode === 'journal' ? 'wireIn' : 'prose'} />{publishing && reorgUplink ? <PublishView entryId={entry.id} onClose={() => setPublishing(false)} onExport={() => setExporting(true)} /> : null /* #128: no Part arrows on the bar (see PartMoves.tsx) */}{!titleSheet && !layoutPick && mode !== 'journal' ? <StoryButton entryId={entry.id} /> : null /* Session to Story, in the top margin (?plans=1, Session Notes only) */}</>
              : <FluxReadouts entry={realEntry ?? null} surface={mode === 'journal' ? 'wireIn' : 'prose'} />}
            framed
            firstRunGateActive={gateActive}
          >
            {editorBody}
          </ModeStage>
        </DeskFrame>
        <FluxPageRoom />

        {gateActive && <FirstRunGateBanner words={gateWords} target={FIRST_RUN_WORD_TARGET} />}
        {chooser}

        {publishDialog}
        {/* a portal to the body: it stands over everything and takes no room here */}
        {exporting && <ExportWindowDoor entryId={entry.id} onClose={() => setExporting(false)} />}
        {headingPopEl}
        {structureConfirmDialog}
        {pageFaceSheets}
        {reorgTop && workshop === 'side' && !publishing && <WorkshopSide onClose={() => setWorkshop('in')} entryId={entry.id} title={entryName(entry, dt('reorgUntitled'))} text={text} />}
      </div>
    );
  }

  return (
    <div ref={pageRef} className="page" data-chrome-receded={receded ? 'true' : 'false'} style={{ maxWidth: 1100, paddingTop: '2.5rem' }}>
      <div className="chrome-fade chrome-top sprint-nav">
        <div className="sprint-crumb" aria-label="Location">
          {drawer && <><span className="crumb-item">{drawer.name}</span><span className="crumb-sep">/</span></>}
          {project && <><span className="crumb-item">{docCalled(project)}</span><span className="crumb-sep">/</span></>}
          <span className="crumb-here">{pageTitle}</span>
          {entry.importedAt && <span className="page-imported-tag" title={`Imported into this ${lex('binder').toLowerCase()}`}>Imported</span>}
        </div>

        {/* ITEM 112-A — the unframed Page's strip agrees with the framed one
            (brief §2, "both sides must agree"). Opt-in rather than default,
            so QuickSprint — which shares this component, keeps its own separate
            mode key, and is named nowhere in this charter — is untouched. */}
        <ModeSwitcher
          mode={mode}
          onSwitch={switchMode}
          reviseEnabled
          actions={[
            // the Workshop tab is hidden until built [PageEditor §35]
            { label: lex('publish'), sub: 'export', onClick: () => setShowPublish(true) },
          ]}
        />

        <div className="sprint-actions">
          {/* W2 - below the frame gate the chip exists ONLY for a page born from a step ("Write this" on a phone: the Walk is a Deck's only view there, so the way back must be one tap too); every other legacy route stays byte-identical. */}
          {fromBoard && fromStepLabel && (
            <button type="button" ref={glowStepChip} className="btn-quiet wz-back-to-board" data-return-chip="step" title={fromStepLabel} onClick={() => { flush(); flushNow(); navigate(backPath(fromBoard)); }}>
              {fromBoardTitle ? `‹ Back to ${fromBoardTitle}` : '‹ Back to the board'}
            </button>
          )}
          {project && (
            <div className="sprint-toggle" role="tablist" aria-label={`${lex('binder')} view`}>
              {/* CD4 S2 — elder "Plan" flight tab (→ legacy StructureBoard) retired; the
                  PLAN → door below is the bar's only Plan word now (legacy path mirror). */}
              <button type="button" role="tab" aria-selected="true" className="sprint-toggle-btn active" onClick={() => { flush(); flushNow(); navigate(`/project/${project.id}`); }}>{lexMany('page')}</button>
            </div>
          )}
          {/* the noun is cut: name the act, not the object ("pages text" is not English) [PageEditor §36] */}
          <button type="button" className="btn-quiet page-copy" onClick={() => copyText(textRef.current)} title="Copy the clean text">Copy text</button>
          {/* BM1 S3 — the PLAN → door, the mirror of the board's PAGE → door, at
              the end of the page's bar (same arrow grammar). First click on an
              unpaired page BIRTHS the plan board (S2's lazy rule — never before,
              never automatically) and flips to it; later clicks resolve to the
              same board. No knock, no badge, no dot (A14). Bar chrome only — the
              paper's rect and text measure are never touched (S8). */}
          <button type="button" className="btn-quiet page-plan-door" data-page-plan-door onClick={openPlanBoard}>{dt('pagePlanDoor')} <span aria-hidden="true">→</span></button>
        </div>
      </div>

      {/* the line stands in the gap above the paper, so the paper sits where it always did */}
      {narrowWorded.current && strokes.length > 0
        ? <p className="wz-ink-away chrome-fade">{dt('pageInkAway')}</p>
        : <div style={{ height: 16 }} />}

      <ModeStage publishing={publishing} pageEnds={layingOut}
        mode={mode}
        words={wordCount(text)}
        pageId={id}
        surfaceRef={surfaceRef}
        focused={focused}
        onDissolveChange={setReceded}
        chromeRootRef={pageRef}
        milestones={milestones}
      >
        {editorBody}
      </ModeStage>

      {chooser}
      {publishDialog}
        {/* a portal to the body: it stands over everything and takes no room here */}
        {exporting && <ExportWindowDoor entryId={entry.id} onClose={() => setExporting(false)} />}
      {headingPopEl}
    </div>
  );
}

// The Board and Notes wait until she opens one (components/later.tsx); the Page never waits.
const BoardEditor = later(1, () => import('../components/BoardEditor').then((m) => m.BoardEditor));
const NotesHome = later(5, () => import('../components/notes/NotesHome').then((m) => m.NotesHome));

// Key by id so per-page refs/state re-seed cleanly on page→page navigation.
// J4 — /page/:id stays the one typed-page route; a pageType:'board' entry
// delegates to the BoardEditor here, before either component's hooks run.
// S1 — pageType:'script' delegates to ScriptEditor the same way. Below
// AB1's 1100px gate this is still Draft law only: neither delegate mounts
// ModeSwitcher/ModeStage there (a Board is Trellis-side by design; a script
// page ships Draft-only). At >=1100px each delegate owns its own DeskFrame
// instead (AB1 S1/S2) — Board still never gets a mode strip; Script does
// (Draft live, Free Write/Revise/Workshop deferred — script Free-write
// itself is still AB2).
const SECTION_ASK_ID = 'wz-section-ask';
const BOOK_LINE: Record<BookPage, 'bookLineCopyright' | 'bookLineDedication' | 'bookLineEpigraph' | 'bookLineAbout'> = { copyright: 'bookLineCopyright', dedication: 'bookLineDedication', epigraph: 'bookLineEpigraph', about: 'bookLineAbout' };

// A LINK TO A PAGE ON A NEW COMPUTER (Fable, Dec 27): a Page that is not here may only not have come yet. Until this load knows who she is, and then until her account's first
// fetch has landed (FIRST_PULL_CAP_MS at most), nothing is said about it: she was sent on to another Page of hers before the one she asked for had arrived.
function useMayStillCome(id: string | undefined): boolean {
  const [over, setOver] = useState<string | null>(null);
  const user = getCurrentUser();
  const may = !!id && over !== id && !getJournalEntry(id) && !isUnborn(id) && (!authKnown() || (!!user && !firstPullDone()));
  useEffect(() => {
    if (!may || !user) return undefined;
    let live = true;
    void whenFirstPulled(FIRST_PULL_CAP_MS).then(() => { if (live) setOver(id!); });
    return () => { live = false; };
  }, [may, user?.id, id]);
  return may;
}

export function PageEditor() {
  const { id } = useParams<{ id: string }>();
  const coming = useMayStillCome(id);
  // A2: where she has been this session, for the back box's "Last places" (store/lastPlaces.ts; in memory only)
  useEffect(() => { if (id) notePlace(id); }, [id]);
  if (!id) return <Navigate to="/" replace />;
  const entry = getJournalEntry(id);
  if (!entry && coming) return null;
  if (entry?.pageType === 'board') return getSystemKind(entry) === 'notes' ? <NotesHome key={id} id={id} /> : <Fragment key={id}><BoardEditor id={id} /><BoardExportDoor entryId={id} /></Fragment>;
  if (entry?.pageType === 'script') return <ScriptEditor key={id} id={id} />;
  // ITEM 104 HOTFIX — THE VANISHED-PAGE DECISION BELONGS HERE, NOT INSIDE THE
  // VIEW. PageEditorView still carries `useCascade` BELOW its own `if (!entry)`
  // guard (a pre-existing position, older than the doorway ship), so if that
  // view is left mounted while `entry` flips to null it re-renders with fewer
  // hooks and React throws #300, blanking the whole tree. Deciding one level up
  // — in a dispatcher whose own hooks all sit above every return — makes the
  // vanished page UNMOUNT the view instead of re-rendering it, which removes
  // the fault CLASS rather than the one instance this ticket found.
  //
  // Reachable in production: another device deletes a page this one has open,
  // and the tombstone arrives on a sync pull. Reproduced, and red pre-fix.
  if (!entry) return <GoneHere id={id} />;
  return <PageEditorView key={id} id={id} />;
}

// /page/new, the unborn surface: a door that opens a blank surface creates no row; it lands here carrying what it meant as query params (the address is reload-safe by construction). The dispatch is the same as /page/:id's, reading the same getJournalEntry, which resolves the unborn slot. There is no unborn script surface: choosing Screenplay births, so a script page has a row by the time ScriptEditor mounts. [PageEditor §37]
export function UnbornPage() {
  return (
    <UnbornProvider>
      {(id, descriptor) => {
        // The row outranks the door once it exists: `birthWith` corrects the address with history.replaceState on purpose (a navigate() would unmount mid-keystroke), which never notifies HashRouter, so the descriptor alone would keep a born screenplay row on PageEditorView. The door's intent decides only while there is no row. A prose row has no pageType, so it keeps the same PageEditorView and key: no remount, no dropped keystroke. [PageEditor §38]
        const row = getJournalEntry(id);
        const kind = row?.pageType ?? (descriptor.kind === 'board' ? 'board' : undefined);
        if (kind === 'script') return <ScriptEditor key={id} id={id} />;
        if (kind === 'board') return <Fragment key={id}><BoardEditor id={id} /><BoardExportDoor entryId={id} /></Fragment>;
        // ITEM 104 HOTFIX — the same vanished-page decision as the born route
        // above. On this route `row` is normally the unborn slot, so null here
        // is genuinely exceptional; unmounting is still the right answer, and
        // it keeps both dispatchers honest about the same rule.
        if (!row) return <GoneHere id={id} />;
        return <PageEditorView key={id} id={id} />;
      }}
    </UnbornProvider>
  );
}
