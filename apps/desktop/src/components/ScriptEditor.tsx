import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getJournalEntry, saveScriptDoc, saveJournalEntry, patchJournalEntry, flushNow, getBinderPages, getDrawer, getProject, getBoardsConnecting, subscribe, isAutoSet, getOrCreatePlanBoard } from '../store/persistence';
import { describePageHome } from '../store/pageHome';
import { flattenScenes, groupIntoScenes, createEmptyScriptDoc, newElement } from '../store/scriptDoc';
import { serializeScriptDoc, plainScriptWords } from '../store/scriptText';
import { indentChFor, roman, sceneHead, scriptFormOf } from '../store/scriptMetrics';
import { lineLedger } from '../store/scriptLedger';
import { paginate, type Page } from '../store/scriptPaginate';
import { setSceneHere } from '../store/scriptHere';
import { actLedger, actLines, actSaid, restOfScript, runningPages, scriptElements, scriptSections, toLast, type RunPage } from '../store/scriptWhole';
import { namedCards } from '../store/cardNames';
import { unCurl } from '../store/curly';
import { routeForEntry } from '../store/routeForEntry';
import { startBoardTrip } from '../reorg/split/fullTrip';
import { movingToSection } from '../reorg/menuCarry';
import type { NamesHost } from '../reorg/ScriptNamesTab';
import { setScriptHost } from '../reorg/scriptHost';
import { underlineOnSheet } from '../reorg/ScriptRename';
import { TYPE_CYCLE, cycleBackward, enterAfter, tabAfterWritten, tabOnBlank } from '../store/scriptKeys';
import { computeAutocomplete, applyAutocomplete } from '../store/scriptAutocomplete';
import { whoCouldSpeak } from '../store/scriptWhoStore';
import { MORE_MARK, contdCue, shouldPromoteToScene } from '../store/scriptSmartText';
import { elementStyle } from './script/styles';
import { copyText } from '../store/clipboard';
import { useDeskLexicon } from '../store/deskLexicon';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import { useTheme } from '../store/theme';
import { escapeFromEditor, ESC_HINT_ID } from '../store/escapeExit';
import { useActionToast } from './ActionToast';
import { exportPageFiles, exportBinderDocument, exportEverythingDocument } from '../store/pageExport';
import { triggerDownload } from '../store/download';
import { ExportWindowDoor, useExportDoor } from '../reorg/exportDoor';
import { DownIcon } from '../reorg/exportArt';
import { scriptFile } from '../store/scriptExport';
import { useSessionLog } from './useSessionLog';
import { useWayBack } from './useWayBack';
import { useChromeDissolve, LIVE_FADE_REFS } from './useChromeDissolve';
import { useLexicon } from '../store/themeLexicon';
import { DeskFrame, useDeskFrameViewport } from './DeskFrame';
import { FluxPageRoom } from '../flux3/FluxPageRoom';
import { FluxScriptFoot } from '../flux3/FluxScriptFoot';
import { ScriptFoot } from './ScriptFoot';
import { usePassage } from './script/usePassage';
import { ScriptMarks } from './script/ScriptMarks';
import { markStep } from '../store/markState';
import { FLUX3 } from '../flux3/flag';
import { ModeStrip } from './ModeStrip';
import type { EditorMode } from './ForwardOnlyEditor';
import { useTypewriterFade, CONTAINER_HOLD_BAND } from './useTypewriterFade';
import { useZoomEntry } from './useZoomEntry';
import { useSheetZoom } from './script/useSheetZoom';
import { ZOOM_ANCHOR, ZOOM_START } from '../store/pageScale';
import { useForwardLock } from '../store/forwardLock';
import { FluxJackedIn } from '../flux3/FluxJackedIn';
import { WriteQuiet } from './WriteQuiet';
import { LEAVE_JACK_EVENT } from '../flux3/jackIn';
import { WorkshopSide } from '../reorg/split/WorkshopSide';
import { BackBox } from '../reorg/BackBox';
import { backPath } from '../reorg/world/worldTrip';
import { closeSplit } from '../reorg/split/splitStore';
import { Sliver, type SliverContent } from './Sliver';
import { Tutor } from './Tutor';
import { useSurfaceSelection } from './useSurfaceSelection';
import { GoalGlow } from './GoalGlow';
import { useCascade } from './Cascade';
import type { PageFaceSubject } from './PageFace';
import { PortToBoardSheet } from './PortToBoardSheet';
import { PinToBoardSheet } from './PinToBoardSheet';
import { isScriptEmpty } from '../store/structureConvert';
import { unbornHref } from '../store/unbornPage';
import { PAGE_SETTINGS_FALLBACK } from '../types';
import { TEMPLATE_ORDER, type TemplateKey } from './TemplateSketch';
import { enterPageTypewriter, holdTypewriterPage } from '../store/writingSettings';   // PHASE 1 (S5) / typewriter-scope: per-page typewriter memory
import type { Scene, ScriptEl, ScriptElType, Project, JournalEntry } from '../types';
import { LocationCrumb } from './LocationCrumb';
import { TopRail, useReorgTop } from '../reorg/TopRail';
import { useReorgPiece } from '../reorg/themeGate';
import { REORG_JOIN_STATE, type PartsHost } from '../reorg/PartsList';
import { joinPart, splitScript } from '../reorg/parts';
import { stepOwnAct } from '../store/ownAct';
import { registerOpenScript, flushOpenScript, takeJump, goOpenScript, openScriptPlace, wantJump, type ScriptPlace } from '../reorg/search/openScript';
import { mapCaretThrough } from '../store/textMerge';
import { wordCount } from '../store/wordCount';
import { aScreenAway, caretColumn, getCaretOffset, getSelectionEndOffset, letterInColumn, onEdgeRow, restNearTop, setCaretOffset } from './script/caret';
import { useStrayLetters } from '../store/strayLetters';
import { keepLine, lineOn } from '../store/herPlaces';
import { ActiveScriptElement, AutocompletePopover, type CaretHint, ScriptFurniture, StaticScriptElement, commitElement, openLineText, partStart, textOfPart } from './script/elements';
import { createHistory, linesKey, noteChange, noteKeyCaret, recordMarkAct, stepBack, stepForward, type ScriptHistory, keepHistory, takeHistory } from './script/history';
import { storedRowToken } from '../store/persistence/entries';
import { useExternalPageText } from '../pages/pageEditor/useExternalPageText';
import { mergeScriptLines, scriptLineKeys } from '../store/scriptMerge';
import { announceKeptBoth, noteMerge } from '../store/mergeNotice';
import { docCalled } from '../store/docName';

// S1 — the Screenplay Room: a house-native block editor, one styled block per
// element, ONLY the active element a live contenteditable (the BoardTextBox
// single-live-editable pattern — seed once per edit session, keyed remount).
// The document is edited as a FLAT element array (far simpler than nested
// scene/body arrays mid-edit); a scene boundary is just "the next element
// with t==='scene'" — groupIntoScenes derives the persisted Scene[] shape at
// save time (store/scriptDoc.ts). Anti-Canva in its purest form: no styling
// toolbar, ever — format is semantic, driven entirely by the element type.

const AUTOSAVE_MS = 2000;


export function ScriptEditor({ id }: { id: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEntry = getJournalEntry(id);
  const initialDoc = initialEntry?.script ?? createEmptyScriptDoc();
  // AB1 S1/S2 — DeskFrame owns the viewport at >=1100px only; below that
  // this renders its exact pre-AB1 markup (findings 4 and 5 both live only
  // in the framed branch, since a <1100px script surface is untouched).
  const framed = useDeskFrameViewport();
  // THE REORG'S TOP RAIL: on only under ?reorg=1 in Machina (reorg/TopRail.tsx); off, this header is byte-for-byte what it was
  const reorgTop = useReorgTop();
  const reorgUplink = useReorgPiece('uplink');   // Publish and the Export window come with the theme's reorg (reorg/themeGate.ts)
  const pubBtn = reorgTop ? 'reorg-pub-btn' : 'btn-quiet';   // a script's Publish wears the same buttons as a Page's (Fable, Dec 23)
  const [showPublish, setShowPublish] = useState(false);
  // WORKSHOP (Nick, Nov 30; reorg/split/WorkshopSide.tsx), as on a prose page: 'side' = in it with the right side up, 'in' = the side closed. Session state only.
  const [workshop, setWorkshop] = useState<'off' | 'side' | 'in'>('off');
  useEffect(() => { setWorkshop('off'); }, [id]);
  // E1 S2 — the same quiet confirmation line PageEditor.tsx's own Publish
  // dialog uses (ActionToast, reused — not a second pattern).
  const publishToast = useActionToast();
  const { t: dt } = useDeskLexicon();
  // THE BOARDS SWITCH, as on a prose page (pages/PageEditor.tsx): the writing modes end in it wherever the one set of words is on, and in Flux either way
  const barTheme = useTheme();
  const boardsSwitch = barTheme === 'flux' || oneWordsFor(barTheme);
  // AB2 S4 — the Structure picker's one-way warning (screenplay -> prose;
  // element types don't survive the trip). Switching an empty script is free.
  const [structureConfirm, setStructureConfirm] = useState(false);
  // the screenplay surface does not run the typewriter (useTypewriterFade is not called here); the scroll cap is the containment fix and stays [ScriptEditor §5]
  const scrollCapRef = useRef<HTMLDivElement>(null);
  const fluxPaperRef = useRef<HTMLDivElement>(null);   // Flux's frame and foot are measured against her sheets (flux3/FluxScriptFoot.tsx)
  // FREE WRITE ON A SCREENPLAY (item 17a; Fable, Dec 1, 12:32 pm): the Free Write tab zooms the page and the open line writes forward - Backspace strikes, struck words stay on screen and out of the script.
  // Session state only: nothing of it is saved, and a page opens in Draft.
  const [mode, setMode] = useState<EditorMode>('drafting');
  useEffect(() => { setMode('drafting'); }, [id]);
  const forwardLock = useForwardLock();
  // Flux's Free Write is Wire In (item 17b): the same zoom and forward-writing line, with the Corridor (flux3/FluxJackedIn.tsx) mounted below
  const zoomed = framed && mode === 'journal';
  useZoomEntry(zoomed, scrollCapRef, '.script-el-active');
  // Wire In's way out (an Esc tap, F9, the circled X: flux3/jackIn.ts leaveJackedIn) asks the page to go back to Draft on the same script, as a prose page does
  const leaveRef = useRef<() => void>(() => {});
  // a letter typed with the keyboard on a button goes to her open line, her caret where she left it (store/strayLetters.ts)
  const homeRef = useRef<() => void>(() => {});
  useStrayLetters(() => homeRef.current());
  useEffect(() => {
    if (!zoomed) return undefined;
    const onLeave = () => leaveRef.current();
    window.addEventListener(LEAVE_JACK_EVENT, onLeave);
    return () => window.removeEventListener(LEAVE_JACK_EVENT, onLeave);
  }, [zoomed]);
  useSheetZoom(scrollCapRef, zoomed);
  // leaving gives the page back as it stood: the scroll she had when she entered (the Typewriter moved it while she wrote), and, if her open line is not on screen there, the line [page primacy's one exception: the rect, scroll and caret return]
  useLayoutEffect(() => {
    const cap = scrollCapRef.current;
    if (!cap || !zoomed) return;
    const was = cap.scrollTop;
    return () => {
      requestAnimationFrame(() => {
        const c = scrollCapRef.current;
        if (!c) return;
        c.scrollTo({ top: was, behavior: 'auto' });
        (c.querySelector('.script-el-active') as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
      });
    };
  }, [zoomed]);
  // the Typewriter holds the writing line at the middle of the column, the zoom's anchor (the same engine and the same band as the prose page)
  useTypewriterFade({ enabled: zoomed, containerRef: scrollCapRef, editorSelector: '.script-el-active', holdBand: CONTAINER_HOLD_BAND,
    zoom: zoomed ? { holdRef: scrollCapRef, anchor: ZOOM_ANCHOR, start: ZOOM_START, scrollerOutside: true } : undefined });
  // ITEM 84, TD4 — the selected stretch, read by this surface's owner exactly as
  // PageEditor reads its own, and handed to the Tutor as a plain read-only string.
  // A screenplay page IS a Draft page (this file mounts the Tutor with
  // mode="drafting" unconditionally), so the Draft roster renders here too and TD4
  // must have a real stretch to point at — a chip gated on a value this surface
  // never supplied would be permanently disabled, which is the one thing the
  // brief's transient gate is not. `true` rather than a mode test for the same
  // reason: there is no other mode to be in here.
  const scriptSelection = useSurfaceSelection('.script-sequence', true);
  // Screenplay pages follow prose Draft's per-page typewriter rule (read once at mount, written on every toggle); the stored value drives the toggle and the drawer, not a fade [ScriptEditor §6]
  useEffect(() => {
    enterPageTypewriter(id, !initialEntry?.script || isScriptEmpty(initialEntry.script));
    return holdTypewriterPage(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // no typewriter seed here (it writes the shared setting, and would flip prose's); the vanishing law reaches the script surface's own chrome, triggered only when framed [ScriptEditor §7]
  const scriptDissolve = useChromeDissolve({ surface: 'script', rootRef: LIVE_FADE_REFS, editorSelector: '.script-sheet' });   // bug #90: never <html> (the first key's whole-document restyle)

  // W2 — route + mount identity only (S1: element-level state — active index,
  // caret hint — is this surface's own thing; no scroll/caret capture here).
  useWayBack({ entryId: id });

  const [elements, setElements] = useState<ScriptEl[]>(() => flattenScenes(initialDoc.scenes));
  const [activeIndex, setActiveIndex] = useState(0);
  const [caretHint, setCaretHint] = useState<CaretHint>('end');
  const [seedNonce, setSeedNonce] = useState(0);
  const [acPick, setAcPick] = useState<{ sig: string | null; i: number } | null>(null);   // the row her arrows are on, of this very list
  const [acDismissed, setAcDismissed] = useState<string | null>(null);
  // CD1 S7 — the Page face's sending-verb sheets (mirrors PageEditor.tsx's
  // own wiring verbatim; the Screenplay Room never had a Page face before
  // this ticket — Move/Copy/Port-to-Board are genuinely new capability
  // here, same as they were for PageEditor in AB3). B2 S4 — Move/Copy
  // (`addOpen`, AddToSheet) RETIRES: superseded by the Places panel.
  const [portOpen, setPortOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false); // AB4 S2 — "Pin to a Board…" sheet

  // a stage play or a screenplay: one fact on the Page (store/scriptMetrics.ts), read as it stands: a stage preset gives it to the page she has open
  const form = useSyncExternalStore(subscribe, () => scriptFormOf((storedRowToken(id).row ?? initialEntry) as JournalEntry | undefined));
  const cameTo = useRef<ScriptEl | null>(null);   // the open line as it stood when she came to it (store/scriptSmartText.ts: a (CONT'D) she takes out stays out)
  const commit = (list: ScriptEl[], i: number) => commitElement(list, i, form, list[i]?.id === cameTo.current?.id ? cameTo.current : null);
  const elementsRef = useRef(elements);
  elementsRef.current = elements;
  const scenesRef = useRef<Scene[]>(initialDoc.scenes);
  const lastSavedRef = useRef(elements);
  const activeElRef = useRef<HTMLDivElement | null>(null);
  // the Elements list's press: one unchanging function for the list, which reads this render's acts
  const pickElementRef = useRef<(type: ScriptElType) => void>(() => {});
  const pickElement = useCallback((type: ScriptElType) => pickElementRef.current(type), []);
  // THE NAMES TAB's host (reorg/ScriptNamesTab.tsx): one unchanging object; each act reads this render's page
  const namesRef = useRef<NamesHost>(null as unknown as NamesHost);
  const namesHost = useMemo<NamesHost>(() => ({
    sections: () => namesRef.current.sections(), here: () => namesRef.current.here(), go: (place) => namesRef.current.go(place), cards: () => namesRef.current.cards(), openCard: (board, card) => namesRef.current.openCard(board, card),
    script: () => namesRef.current.script(), underline: (places) => namesRef.current.underline(places),
  }), []);
  useEffect(() => { setScriptHost(id, namesHost); return () => setScriptHost(id, null); }, [id, namesHost]);   // Feedback's Check This Script asks the same host (reorg/scriptHost.ts)
  // her tags are read from the stored Page at each draw, and adding one draws nothing by itself: this does
  const [, setTagsShown] = useState(0);
  // SC2 S5 — where the writer's caret ACTUALLY is, as against `caretHint`, which
  // is where the last ACTIVATION put it. Keyed by element id + seedNonce so it
  // can only ever be spent on a remount of the very same edit session; a genuine
  // activation carries a different key and falls through to the hint.
  const liveCaret = useRef<{ key: string; offset: number } | null>(null);
  // SCRIPT #1 — Find and Replace hands this page new lines (reorg/search/openScript.ts). `quietMount` holds for that one commit when the keyboard is elsewhere.
  const adoptRef = useRef<() => void>(() => {});
  const quietMount = useRef(false);
  useEffect(() => { quietMount.current = false; }, [elements]);
  // SCRIPT batch 3, item 14: the scene list puts the caret at a line of this page (a scene's slugline); a Section opened for a scene goes there once it is up
  const goRef = useRef<(lineId: string) => void>(() => {});
  // batch 3 item 18: where she is, for the trip to a Board's full screen and back
  const placeRef = useRef<() => ScriptPlace | null>(() => null);
  const restRef = useRef<(place: ScriptPlace) => void>(() => {});
  const moveRef = useRef<(at: number, hint: CaretHint) => void>(() => {});
  const zoomedRef = useRef(false);
  const tabbed = useRef<string | null>(null);   // the blank line Tab has turned already (store/scriptKeys.ts tabOnBlank)
  const sentRef = useRef(false);   // the app put her somewhere in it itself (a find, a scene, Back): that is where she wants to be
  useEffect(() => {
    const line = takeJump(id), was = lineOn(id);
    sentRef.current = false;
    if (line) { requestAnimationFrame(() => goRef.current(line)); return undefined; }
    if (!was) return undefined;
    // she has been on this script while the app is open: she is where she was (store/herPlaces.ts); her scroll is set again once the line's own mount has settled, unless she has acted
    const back = () => { if (!sentRef.current && scrollCapRef.current) scrollCapRef.current.scrollTop = was.scroll; }, act = () => { sentRef.current = true; };
    const raf = requestAnimationFrame(() => {
      const at = sentRef.current ? -1 : elementsRef.current.findIndex((el) => el.id === was.line);
      if (at < 0) return;
      quietMount.current = false; moveRef.current(at, was.offset);
      requestAnimationFrame(back);
    });
    const again = window.setTimeout(back, 200), acts = ['keydown', 'wheel', 'pointerdown', 'touchstart'];
    acts.forEach((n) => window.addEventListener(n, act, { capture: true, passive: true }));
    return () => { cancelAnimationFrame(raf); window.clearTimeout(again); acts.forEach((n) => window.removeEventListener(n, act, true)); };
  }, [id]);
  // she leaves it: read while the page still stands (a layout effect's cleanup runs before it is taken down)
  useLayoutEffect(() => () => { const at = placeRef.current(); keepLine(id, at && !zoomedRef.current ? at : null); if (historyRef.current) keepHistory(id, historyRef.current); }, [id]);
  // SCRIPT #4 — undo and redo across the whole script (script/history.ts). In memory only, for as long as this page is open.
  const historyRef = useRef<ScriptHistory>(null as unknown as ScriptHistory);
  if (!historyRef.current) historyRef.current = takeHistory(id, elements) ?? createHistory(elements, elements[0]?.id ?? null, elements[0]?.text.length ?? 0);
  const typedRef = useRef(false);
  const stepHistoryRef = useRef<(back: boolean) => void>(() => {});
  const steppedRef = useRef(false);
  useEffect(() => {
    const typed = typedRef.current;
    typedRef.current = false;
    const caret = typed ? (liveCaret.current?.offset ?? 0) : caretHint === 'start' ? 0 : caretHint === 'end' ? (elements[activeIndex]?.text.length ?? 0) : caretHint;
    noteChange(historyRef.current, elements, activeIndex, caret, typed, performance.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elements, activeIndex]);
  // SCRIPT #4 (Fable, Nov 23): lines another window or device saved reset the history, as a Replace does, so Undo never takes them back. This page's own saves are not "outside":
  // the stored lines then match what it shows or what it last saved. Fable, Nov 23, 5:10 pm: nothing about the script is read or built unless this page's stored row changed.
  useEffect(() => {
    let seenRow = storedRowToken(id);
    let seenLines = linesKey(flattenScenes(initialDoc.scenes));
    return subscribe(() => {
      const row = storedRowToken(id);
      if (row.row === seenRow.row && row.at === seenRow.at) return;
      seenRow = row;
      const stored = getJournalEntry(id)?.script;
      if (!stored) return;
      const theirs = linesKey(flattenScenes(stored.scenes));
      if (theirs === seenLines) return;
      seenLines = theirs;
      const asStored = (els: ScriptEl[]) => linesKey(flattenScenes(groupIntoScenes(els, scenesRef.current)));
      if (theirs === asStored(elementsRef.current) || theirs === asStored(lastSavedRef.current)) return;
      const { activeId, caret } = historyRef.current.present;
      historyRef.current = createHistory(elementsRef.current, activeId, caret);
      outsidePendingRef.current = true;   // SCRIPT #115: reconcileRef takes them in, at the next pause in typing or before the next save, whichever is first
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  // SCRIPT #115 (Fable, Nov 23, 5:10 pm): the same wait prose's #76 has, so the page is never rebuilt under her fingers. It runs after the subscriber above, which marks what has arrived.
  const outsidePendingRef = useRef(false);
  const reconcilingRef = useRef(false);
  const reconcileRef = useRef<() => boolean>(() => false);
  // SCRIPT batch 3, item 15: what the Sections tab borrows from the open page, as PageEditor lends it for prose: her typing saved first, and Split here at her caret
  const flushRef = useRef<() => void>(() => {});
  const splitRef = useRef<NonNullable<PartsHost['splitHere']>>(() => ({ ok: false, why: 'text' }));
  const newSceneRef = useRef<() => void>(() => {});
  const [partsHost] = useState<PartsHost>(() => ({ flush: () => flushRef.current(), splitHere: () => splitRef.current(), newScene: () => newSceneRef.current() }));
  // THE EXPORT WINDOW (reorg/ExportScript.tsx): Publish's one Export, Export on This Page and Ctrl + Shift + E open it; her unsaved lines are saved first
  const exportHere = reorgUplink && reorgTop;
  const [exporting, setExporting] = useState(false);
  useEffect(() => { setExporting(false); }, [id]);
  // PUBLISH ON A SCREENPLAY (Fable, Dec 25, the way out): where this theme has the window, Publish opens it and it says first that nothing is posted; the small box is a host's with no window
  const [fromPublish, setFromPublish] = useState(false);
  const publish = () => { if (exportHere) { flushRef.current(); setFromPublish(true); setExporting(true); } else setShowPublish(true); };
  const shutWindow = () => { setExporting(false); setFromPublish(false); };
  useExportDoor(id, exportHere, () => { flushRef.current(); setExporting(true); }, () => flushRef.current());
  // a join of the Section she was on arrives here, on the one above, as route state (reorg/PartsList.tsx). It runs once this page is up, when the page it deletes is gone; the state is spent first, so a reload never joins again
  const joinFrom = reorgTop ? (location.state as Record<string, unknown> | null)?.[REORG_JOIN_STATE] : undefined;
  useEffect(() => {
    if (typeof joinFrom !== 'string') return;
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    joinPart(joinFrom);
    flushNow();
    adoptRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinFrom]);
  const lastTypedAtRef = useRef(0);
  const notUnbornRef = useRef(false);
  useExternalPageText({ id, unbornRef: notUnbornRef, lastTypedAtRef, reconcileRef });

  // SC2 S2b — the projection. Derived from `elements` and nothing else, so it is
  // recomputed exactly when the document changes and not when the caret hint,
  // the autocomplete index or a dialog's open flag does. (This is NOT S5's
  // memoization — that one is React.memo on the element components, and the
  // seam for it is the frozen style objects and the delegated activation
  // handler, both already in place above.)
  // SCRIPT batch 3, item 13: this Page's other screenplay Sections, which its page numbers and suggestions count in. Read when the store changes, never on a key;
  // the state moves only when another Section did, so her own saves redraw nothing.
  const [rest, setRest] = useState(() => restOfScript(id));
  useEffect(() => {
    const take = () => { const now = restOfScript(id); setRest((was) => (was.key === now.key ? was : now)); };
    take();
    return subscribe(take);
  }, [id]);

  // A FILM RUNS ON (Fable, Dec 27; store/scriptWhole.ts): her sheets are the running script's that hold a line of hers, and the count is the whole script's
  const run = useMemo(() => (rest.running ? runningPages(rest.running, lineLedger(elements, form), elements) : null), [rest, elements, form]);
  // TELEVISION SAYS ITS ACTS: the Section's name at her first sheet's head and END OF it at her last one's foot, counted as lines, never hers to type in
  const act = useMemo(() => (rest.actName === undefined ? null : actLines(rest.actName, elements)), [rest, elements]);
  const said = useMemo(() => (act ? actSaid(id, act) : null), [id, act]);
  const pages: RunPage[] = useMemo(() => {
    if (run) return run.pages;
    const projected = paginate(act ? actLedger(id, lineLedger(elements, form), act) : lineLedger(elements, form));
    // A screenplay is never nought pages: an empty document is one blank sheet.
    return projected.length ? projected : [{ index: 0, placed: [], linesUsed: 0 }];
  }, [run, act, id, elements, form]);
  const before = run ? run.before : rest.before;
  // her own sheets as the file counts them: a blank line waiting under her last words takes no room above an act's foot
  const counted = useMemo(() => (act ? paginate(actLedger(id, lineLedger(toLast(elements), form), act)).length : pages.length), [act, id, elements, form, pages]);
  const leadById = useMemo(() => new Map((rest.running?.leadEls ?? []).map((e) => [e.id, e])), [rest]);

  // THE TOP BAR'S SCENE (Fable, Dec 23): the scene her caret is in, counted through the whole script; a blank heading is not yet a scene. The lines above the first are its opening.
  const headings = (list: readonly ScriptEl[]) => list.reduce((n, el) => n + (el.t === 'scene' && el.text.trim() ? 1 : 0), 0);
  const scenesBefore = headings(rest.earlier), scenesHere = headings(elements);
  const scenesInAll = scenesBefore + scenesHere + headings(rest.later);
  // (a play's scenes are numbered within their act, as the page numbers them: "Act Two · Scene 1 of 4" over SCENE 1. NOMAD, Dec 26)
  const inAct = (list: readonly ScriptEl[]) => list.reduce((n, el) => n + (el.t === 'scene' ? 1 : 0), 0), last = elements[elements.length - 1], waits = last?.t === 'scene' && !last.text.trim() ? 1 : 0;   // the heading that waits after a blackout is no scene yet
  const actN = Math.max(1, inAct(elements.slice(0, activeIndex + 1)));
  const sceneAt = form ? (scenesHere ? { n: actN, of: Math.max(actN, inAct(elements) - waits) } : undefined)
    : scenesInAll ? { n: Math.max(1, scenesBefore + headings(elements.slice(0, activeIndex + 1))), of: scenesInAll } : undefined;

  // THE SCENES TAB (menus-r2 02): it marks the scene her caret is in, and its New Scene opens one at this Section's end
  let sceneHere: string | null = null;
  for (let i = Math.min(activeIndex, elements.length - 1); i >= 0; i -= 1) if (elements[i].t === 'scene') { sceneHere = elements[i].id; break; }
  useEffect(() => { setSceneHere(id, sceneHere); }, [id, sceneHere]);
  newSceneRef.current = () => {
    const list = elementsRef.current;
    const blank = list.length > 0 && !list[list.length - 1].text.trim();   // a waiting blank line becomes the heading
    const added = newElement('scene');
    setElements((prev) => (blank ? prev.map((e, i) => (i === prev.length - 1 ? { ...e, t: 'scene' as const } : e)) : [...prev, added]));
    moveActive(blank ? list.length - 1 : list.length, 'start');
  };

  // Document index by element id. The projection preserves document order, so a
  // running counter would also work — but it would be a counter whose
  // correctness depended on the traversal order of two nested maps, and this
  // cannot be got wrong by a later edit.
  const docIndexById = useMemo(() => {
    const m = new Map<string, number>();
    elements.forEach((el, i) => { if (!m.has(el.id)) m.set(el.id, i); });
    return m;
  }, [elements]);
  // SCRIPT batch 2, item 2: the cue a broken speech's (CONT'D) repeats — the ledger names the speech by its cue's id
  // a play's scenes are numbered within their act (this Section), from their place
  const sceneNo = useMemo(() => {
    const m = new Map<string, number>();
    let n = 0;
    for (const el of elements) if (el.t === 'scene') m.set(el.id, ++n);
    return m;
  }, [elements]);
  // act, scene, page (I-2-14): the scene the page opens in, and the page running on through the play
  const playPage = (page: Page): string => {
    const first = page.placed.length ? docIndexById.get(page.placed[0].entry.id) ?? 0 : 0;
    const scene = Math.max(1, elements.slice(0, first + 1).reduce((n, el) => n + (el.t === 'scene' ? 1 : 0), 0));
    return `${roman(rest.act)}-${scene}-${rest.before + page.index + 1}`;
  };
  const cueTextOf = (p: Page['placed'][number]): string => {
    const ci = p.entry.speech === null ? undefined : docIndexById.get(p.entry.speech);
    return ci === undefined ? '' : elements[ci].text;
  };

  const project: Project | null = initialEntry?.projectId ? getProject(initialEntry.projectId) : null;
  const drawer = project?.drawerId ? getDrawer(project.drawerId) : null;
  const { t: lex, tMany: lexMany } = useLexicon();

  const activeEl = elements[activeIndex];
  // the whole script's names, in its order, for the two lines that offer them
  // who else could speak: her Characters page and her World's people, read once for each name she begins (store/scriptWhoStore.ts)
  const who = useMemo(() => { let names: string[] | null = null; return () => (names ??= whoCouldSpeak(id)); }, [id, activeEl?.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const named = activeEl && (activeEl.t === 'scene' || activeEl.t === 'character') && (rest.earlier.length || rest.later.length) ? [...rest.earlier, ...elements, ...rest.later] : elements;
  // a play's heads and Blackout are its own words: no INT., no CUT TO:
  // on a name line the names are the OTHER lines': what she has typed is a whole name of hers only where another line has it
  const ac = activeEl && !(form && (activeEl.t === 'scene' || activeEl.t === 'transition')) ? computeAutocomplete(activeEl.t, activeEl.text, activeEl.t === 'character' ? named.filter((e) => e !== activeEl) : named, who) : null;
  const acSig = ac ? `${activeIndex}:${ac.kind}:${ac.query}` : null;
  const acVisible = !!ac && acSig !== acDismissed && !zoomed;   // Free Write offers no suggestions

  const acIndex = acPick && acPick.sig === acSig ? acPick.i : ac?.offered ? -1 : 0;   // (-1: offered, none chosen)

  // Autosave — debounced, through saveScriptDoc (doc + shadow in one write).
  useEffect(() => {
    if (elements === lastSavedRef.current) return;
    const h = setTimeout(() => {
      reconcileRef.current();   // SCRIPT #115: never a save over lines this page has not seen
      const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
      scenesRef.current = scenes;
      saveScriptDoc(id, { v: 1, scenes });
      lastSavedRef.current = elementsRef.current;
    }, AUTOSAVE_MS);
    return () => clearTimeout(h);
  }, [elements, id]);

  useEffect(() => {
    const doFlush = () => {
      reconcileRef.current();   // SCRIPT #115
      if (elementsRef.current !== lastSavedRef.current) {
        const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
        scenesRef.current = scenes;
        saveScriptDoc(id, { v: 1, scenes });
        lastSavedRef.current = elementsRef.current;
      }
    };
    const onHide = () => { if (document.visibilityState === 'hidden') { doFlush(); flushNow(); } };
    document.addEventListener('visibilitychange', onHide);
    const closeOpenScript = registerOpenScript(id, { flush: doFlush, adopt: () => adoptRef.current(), go: (line) => { sentRef.current = true; goRef.current(line); }, place: () => placeRef.current(), rest: (place) => { sentRef.current = true; restRef.current(place); } });
    return () => {
      closeOpenScript();
      document.removeEventListener('visibilitychange', onHide);
      doFlush();
      flushNow();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // F5 — TTFK for the Screenplay Room, same seam as every other surface.
  const noteSessionKeystroke = useSessionLog('script', {
    projectId: () => initialEntry?.projectId ?? null,
    words: () => elementsRef.current.reduce((n, e) => n + wordCount(e.text), 0),
  });
  const noteFirstKeystroke = noteSessionKeystroke;   // every key of hers: her time at the keys is counted from one to the next (store/sessionLog.ts)


  // CD1 S7 — star/tag mutations, mirroring PageEditor.tsx's own
  // patch-based closures (shared via store/persistence.ts's
  // patchJournalEntry so neither host can drift on the "merge live text"
  // discipline). The script's own "live text" is its serialized doc, not
  // ForwardOnlyEditor's textRef — recomputed from the live element/scene
  // state at click-time so a Star tap right after typing can't clobber an
  // unflushed edit (AUTOSAVE_MS is 2000ms).
  const liveScriptText = () => serializeScriptDoc({ v: 1, scenes: groupIntoScenes(elementsRef.current, scenesRef.current) });
  const toggleStar = () => { patchJournalEntry(id, liveScriptText(), { starred: !initialEntry.starred }); flushNow(); };
  const addTag = (tag: string) => {
    const tags = initialEntry.tags ?? [];
    if (!tags.includes(tag)) patchJournalEntry(id, liveScriptText(), { tags: [...tags, tag] });
    flushNow();
  };
  const removeTag = (tag: string) => {
    patchJournalEntry(id, liveScriptText(), { tags: (initialEntry.tags ?? []).filter(t => t !== tag) });
    flushNow();
  };

  // AB4 S2 — every board currently pinning this page, for the truthful
  // "Also pinned to <board>." membership line(s).
  const pinnedBoardTitles = getBoardsConnecting(initialEntry.id).map(b => b.title);
  const { homeLabel, memberships } = describePageHome(initialEntry, project, pinnedBoardTitles);
  const pageFaceSubject: PageFaceSubject = {
    kind: 'page',
    entry: initialEntry,
    homeLabel,
    memberships,
    footer: undefined,
    onToggleStar: toggleStar,
    onAddTag: addTag,
    onRemoveTag: removeTag,
    onOpenPortToBoard: () => setPortOpen(true),
    onOpenPin: () => setPinOpen(true),
  };

  // CD2 S1/S5/S7 — the cascade, replacing the Drawer whole; mirrors the
  // prose wiring exactly (S7's own standing "mirror the wiring" convention).
  const cascade = useCascade({ subject: pageFaceSubject, project, navigate });

  // ITEM 104 (THIRD) — SAME INVARIANT AS PageEditorView: every hook above, the
  // decision below. This guard used to sit ~40 lines up, ABOVE `useCascade`, so
  // a render where the page had gone missing produced one fewer hook than the
  // render before it and React threw "Rendered fewer hooks than expected".
  //
  // Found by a repo-wide census rather than by this crash: PageEditorView was
  // the surface that was reported, but ScriptEditor carried the identical fault
  // — and it is the room the doorway now sends writers INTO, so fixing only the
  // reported one would have moved the crash rather than removed it. (The census
  // found one other, `JournalEntryView`, on a surface that has been unrouted
  // since FX14; it is left alone and recorded rather than touched.)
  const column = useRef<number | null>(null);   // her column, kept through a run of Up and Down
  const placeIn = useRef<{ id: string; text: string; at: number } | null>(null);   // her place going into Free Write (switchMode); a hook, so above this return
  // (above the return, as every hook here must be: a render that found no entry would run fewer of them and React would throw)
  // A PASSAGE OF THE SCRIPT, and the arrows from line to line (Fable, Dec 25; components/script/usePassage.ts)
  const linesNow = (): ScriptEl[] => {
    const node = activeElRef.current, list = elementsRef.current, text = node ? openLineText(node) : null;
    return text === null || !list[activeIndex] || list[activeIndex].text === text ? list : list.map((el, i) => (i === activeIndex ? { ...el, text } : el));
  };
  const choosing = usePassage({
    on: !zoomed && !showPublish && !exporting && workshop === 'off', root: fluxPaperRef, lines: linesNow,
    open: () => {
      const node = activeElRef.current, s = window.getSelection();
      if (!node || !s?.anchorNode || !s.focusNode || !node.contains(s.anchorNode) || !node.contains(s.focusNode)) return null;
      const within = (n: Node, at: number) => { const r = document.createRange(); r.setStart(node, 0); r.setEnd(n, at); return r.toString().length; };
      return { i: activeIndex, anchor: within(s.anchorNode, s.anchorOffset), focus: within(s.focusNode, s.focusOffset) };
    },
    act: (left, from) => {
      noteKeyCaret(historyRef.current, from.id, from.offset);   // Undo brings her back to where she was choosing
      noteFirstKeystroke();
      lastTypedAtRef.current = Date.now();
      liveCaret.current = null; quietMount.current = false;
      elementsRef.current = left.lines;
      setElements(left.lines);
      moveActive(left.at, left.offset);
    },
    put: (i, offset) => { const list = linesNow(); liveCaret.current = null; quietMount.current = false; setElements(activeElRef.current ? commit(list, activeIndex) : list); moveActive(i, offset); },
    leave: () => { const el = elementsRef.current[activeIndex]; if (el && activeElRef.current) noteKeyCaret(historyRef.current, el.id, getCaretOffset(activeElRef.current)); const list = commit(linesNow(), activeIndex); if (list !== elementsRef.current) { elementsRef.current = list; setElements(list); } },
    rest: (at) => {
      const list = elementsRef.current, i = list.findIndex((el) => el.id === at.id);
      quietMount.current = true;
      if (i < 0) return;
      setActiveIndex(i); setCaretHint(at.offset);
      liveCaret.current = { key: `${at.id}:${seedNonce}`, offset: at.offset };   // where her next letter goes, if it comes from nowhere else
    },
    after: (type) => enterAfter(type, form), numbered: (n) => TYPE_CYCLE[n - 1], undo: (back) => stepHistoryRef.current(back),
  });
  useEffect(() => { quietMount.current = false; }, [choosing.passage]);   // (a line drawn again because the keyboard went to a field took neither it nor the scroll)
  const openId = elements[activeIndex]?.id;
  useLayoutEffect(() => { cameTo.current = elements[activeIndex] ?? null; }, [openId]);   // eslint-disable-line react-hooks/exhaustive-deps
  // Bring This Back from a saved copy (reorg/copies/copyActs.ts). The hook stands here, above the gate; what it does is written below, with the page's own acts
  const copyScriptRef = useRef<(scenes: Parameters<typeof flattenScenes>[0]) => void>(() => {});
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; script: { scenes: Parameters<typeof flattenScenes>[0] } }>).detail;
      if (d?.id !== id) return;
      e.preventDefault();
      copyScriptRef.current(d.script.scenes);
    };
    window.addEventListener('wz-copy-script', on);
    return () => window.removeEventListener('wz-copy-script', on);
  }, [id]);
  if (!initialEntry) return null;

  // SCRIPT #1 — take the stored lines after a replace or its Undo (the page has already saved its typing). The live line is rewritten in place, the way an
  // autocomplete is, so the keyboard stays where the writer has it; a caret in the line stays beside the same character.
  adoptRef.current = () => {
    const stored = getJournalEntry(id)?.script;
    if (!stored) return;
    const next = flattenScenes(stored.scenes);
    // SCRIPT #115: lines from outside can land above this one, so the writer's line is found by its id
    const activeId = elementsRef.current[activeIndex]?.id;
    const sameLine = next.findIndex(el => el.id === activeId);
    const at = sameLine >= 0 ? sameLine : Math.min(activeIndex, Math.max(0, next.length - 1));
    const node = activeElRef.current;
    const shown = elementsRef.current[activeIndex]?.text ?? '';   // the model, current because the page saved its typing first (typing-latency-readers-guard)
    const inLine = !!node && document.activeElement === node;
    const caret = inLine ? getCaretOffset(node) : null;
    scenesRef.current = stored.scenes;
    lastSavedRef.current = next;
    elementsRef.current = next;
    quietMount.current = !inLine;
    setElements(next);
    setActiveIndex(at);
    historyRef.current = createHistory(next, next[at]?.id ?? null, caret ?? 0);   // SCRIPT #4: a Replace keeps its own Undo in the search panel, so the page's undo never reaches behind it
    const text = next[at]?.text ?? '';
    if (!node || text === shown) return;
    if (zoomed) { setSeedNonce(n => n + 1); return; }   // Free Write's open line is drawn from its runs: it is opened again on the stored words
    node.textContent = text;
    if (caret !== null) {
      const to = mapCaretThrough(shown, text, caret);
      setCaretOffset(node, to);
      liveCaret.current = { key: `${next[at].id}:${seedNonce}`, offset: to };
    } else if (liveCaret.current) {
      liveCaret.current = { ...liveCaret.current, offset: mapCaretThrough(shown, text, liveCaret.current.offset) };
    }
  };

  // SCRIPT #115 (Fable, Nov 23, 5:10 pm) — lines from another window or device. Nothing unsaved here: take them through Replace's path. Unsaved typing: merge, save the merge and take it, never dropping either side's words.
  reconcileRef.current = () => {
    if (!outsidePendingRef.current || reconcilingRef.current) return false;
    reconcilingRef.current = true;
    try {
      const stored = getJournalEntry(id)?.script;
      if (!stored) return false;
      const theirs = flattenScenes(stored.scenes);
      const asStored = (els: ScriptEl[]) => linesKey(flattenScenes(groupIntoScenes(els, scenesRef.current)));
      const theirsKey = linesKey(theirs), mineKey = asStored(elementsRef.current), savedKey = asStored(lastSavedRef.current);
      if (theirsKey === mineKey || theirsKey === savedKey) return false;
      if (mineKey === savedKey) { adoptRef.current(); return true; }
      const merged = mergeScriptLines(scriptLineKeys(lastSavedRef.current), elementsRef.current, theirs);
      noteMerge({ at: 'script-page-merge', lines: merged.elements.length, kept: merged.kept });
      saveScriptDoc(id, { v: 1, scenes: groupIntoScenes(merged.elements, stored.scenes) });
      adoptRef.current();
      if (merged.kept) announceKeptBoth(id);
      return true;
    } finally {
      reconcilingRef.current = false;
      outsidePendingRef.current = false;
    }
  };

  const moveActive = (nextIndex: number, hint: CaretHint) => {
    setActiveIndex(nextIndex);
    setCaretHint(hint);
    setSeedNonce(n => n + 1);
    setAcDismissed(null);
  };

  const noteCaret = () => {
    const node = activeElRef.current;
    const el = elements[activeIndex];
    if (!node || !el) return;
    if (!node.contains(window.getSelection()?.anchorNode ?? null)) return;   // a key let up before the new line holds the caret says nothing about it
    liveCaret.current = { key: `${el.id}:${seedNonce}`, offset: getCaretOffset(node) };
  };

  // SAVE A COPY (Bring This Back): a copy's lines come in as one step of this page's own Undo, and save as her typing does
  copyScriptRef.current = (scenes) => {
    const next = flattenScenes(scenes);
    scenesRef.current = scenes;
    liveCaret.current = null;
    elementsRef.current = next;
    setElements(next);
    moveActive(Math.max(0, Math.min(activeIndex, next.length - 1)), 0);
  };

  // SCRIPT #4 — one step back or forward: the lines, the line the caret was in, and where in it
  stepHistoryRef.current = (back) => {
    const h = historyRef.current;
    const node = activeElRef.current;
    const current = elementsRef.current[activeIndex];
    if (node && current) noteKeyCaret(h, current.id, getCaretOffset(node));
    const snap = back ? stepBack(h) : stepForward(h);
    if (!snap) return;
    // HER MARKS (script/ScriptMarks.tsx): a mark's own act is put back as it says; words put back bring their highlights
    if (snap.mark) markStep(id, snap.mark); else steppedRef.current = true;
    const at = Math.max(0, snap.elements.findIndex(el => el.id === snap.activeId));
    liveCaret.current = null;
    elementsRef.current = snap.elements;
    setElements(snap.elements);
    moveActive(at, Math.min(snap.caret, snap.elements[at]?.text.length ?? 0));
  };

  const retype = (nextType: ScriptElType) => {
    setElements(prev => prev.map((e, i) => (i === activeIndex ? { ...e, t: nextType } : e)));
  };
  // A PRESS IS THE KEY (TUTOR-B; the Elements list, reorg/ScriptElements.tsx): what Ctrl and a number do, the caret noted first so one Undo takes it back. Free Write's caret is at the end of the line.
  pickElementRef.current = (nextType) => {
    if (choosing.retype(nextType)) return;   // a passage: every line of it
    const node = activeElRef.current;
    if (activeEl) noteKeyCaret(historyRef.current, activeEl.id, zoomed ? openLineText(node).length : node ? getCaretOffset(node) : 0);
    retype(nextType);
  };


  const handleInput = (text: string) => {
    noteFirstKeystroke();
    noteCaret();
    typedRef.current = true;
    lastTypedAtRef.current = Date.now();
    if (framed) scriptDissolve.noteWrite(); // AB1 S3 — see the hook's mount comment above
    setElements(prev => {
      const el = prev[activeIndex];
      if (!el) return prev;
      // SCRIPT #7: only the key that FINISHES the mark promotes, so a line she changed back to Action stays Action
      const promote = el.t === 'action' && shouldPromoteToScene(text) && !shouldPromoteToScene(el.text);
      return prev.map((e, i) => (i === activeIndex ? { ...e, text, t: promote ? 'scene' : e.t } : e));
    });
    setAcDismissed(null);
  };

  const acceptAutocomplete = () => {
    if (!ac) return;
    const chosen = ac.options[acIndex] ?? ac.options[0];
    const newText = applyAutocomplete(activeEl.text, ac, chosen);
    setElements(prev => prev.map((e, i) => (i === activeIndex ? { ...e, text: newText } : e)));
    // Re-seed the live node directly too so the caret lands correctly without
    // waiting a render (the mount effect only seeds once per edit session).
    const node = activeElRef.current;
    if (node) { node.textContent = newText; setCaretOffset(node, newText.length); }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!/^(Arrow(Up|Down)|Page(Up|Down))$/.test(e.key)) column.current = null;   // any other key ends the run
    // SCRIPT #4 — Ctrl+Z, and Ctrl+Y or Ctrl+Shift+Z. AltGr reads as Ctrl+Alt on Windows and is a letter, not a command.
    const letter = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.nativeEvent.isComposing && (letter === 'z' || letter === 'y')) {
      e.preventDefault();
      // right after a Replace or a Rename the act goes back whole (store/ownAct.ts); this page's own history was begun again by it, and reaches no further
      if (stepOwnAct(id, () => { flushOpenScript(id); return getJournalEntry(id)?.text ?? ''; }, letter === 'z' && !e.shiftKey ? 'undo' : 'redo')) return;
      stepHistoryRef.current(letter === 'z' && !e.shiftKey);
      return;
    }
    if (acVisible && ac) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setAcPick({ sig: acSig, i: (acIndex + 1) % ac.options.length }); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); setAcPick({ sig: acSig, i: acIndex <= 0 ? ac.options.length - 1 : acIndex - 1 }); return; }
      if (e.key === 'Tab' && acIndex >= 0) { e.preventDefault(); acceptAutocomplete(); return; }   // Tab takes it and stays
      // Enter takes it and goes on, as on a finished line (below). After INT. or a place more of the heading is still to come, so she stays on it.
      if (e.key === 'Enter' && acIndex >= 0) { e.preventDefault(); acceptAutocomplete(); if (ac.kind === 'slugline' || ac.kind === 'location') return; }
      if (e.key === 'Escape') { e.preventDefault(); setAcDismissed(acSig); return; }
    }
    if (choosing.key(e)) return;
    // A1 (accessibility audit): this surface takes Tab too (it cycles the element type), so it gets the page's exit - Esc moves
    // focus to the current mode tab, after the autocomplete above or any other open popup has closed first (store/escapeExit.ts).
    if (zoomed && e.key === 'Escape') return;   // in Free Write Esc is the way back to Draft, and she writes on there (as in pages/PageEditor.tsx)
    if (escapeFromEditor(e.nativeEvent, e.currentTarget)) return;
    // Free Write never goes back: Backspace and Delete do not join or remove a line, and ArrowUp does not leave it for the one above
    if (zoomed && (e.key === 'Backspace' || e.key === 'Delete' || e.key === 'ArrowUp')) { e.preventDefault(); return; }

    const node = activeElRef.current;
    // The live DOM is ground truth for "what's actually typed right now" —
    // React state (`activeEl.text`) is only guaranteed current as of the
    // last processed input event, and Enter's keydown can in principle be
    // dispatched before that update flushes (e.g. a fast synthetic-event
    // harness). Reading textContent directly sidesteps any staleness.
    const text = node ? openLineText(node) : activeEl?.text ?? '';
    // Free Write writes at the end of the line: the caret is always there, whatever the browser's own caret says of the struck letters
    const offset = zoomed ? text.length : node ? getCaretOffset(node) : 0;
    // SCRIPT #3: `offset` is where a selection STARTS; a key that acts at the caret must know whether there is a selection at all
    const selEnd = zoomed ? offset : node ? getSelectionEndOffset(node) : offset;
    const collapsed = selEnd === offset;
    if (activeEl) noteKeyCaret(historyRef.current, activeEl.id, offset);

    if (e.key === 'Enter') {
      e.preventDefault();
      if (text.trim().length === 0) {
        tabbed.current = null;
        retype(enterAfter(activeEl.t, form));
        return;
      }
      const atEnd = collapsed && offset >= text.length;
      const head = atEnd ? text : text.slice(0, offset);
      const tail = atEnd ? '' : text.slice(selEnd).trim();   // a selection is replaced by the break
      const nextType = enterAfter(activeEl.t, form);
      const newEl = newElement(tail && activeEl.t === 'dialogue' ? 'dialogue' : nextType, tail);   // SCRIPT #7: the second half of a speech is still the speech
      setElements(prev => {
        const withHead = prev.map((el, i) => (i === activeIndex ? { ...el, text: head } : el));
        const committed = commit(withHead, activeIndex);
        const next = [...committed];
        next.splice(activeIndex + 1, 0, newEl);
        return next;
      });
      moveActive(activeIndex + 1, 'start');
      return;
    }

    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      if (text.trim().length === 0) {
        retype(tabOnBlank(activeEl.t, form, tabbed.current === activeEl.id, elements[activeIndex - 1]?.t));
        tabbed.current = activeEl.id;
        return;
      }
      // SCRIPT #2: a written line stays as it is, wherever the caret is in it; the next element opens below it
      const added = newElement(tabAfterWritten(activeEl.t));
      setElements(prev => {
        const next = [...commit(prev.map((el, i) => (i === activeIndex ? { ...el, text } : el)), activeIndex)];
        next.splice(activeIndex + 1, 0, added);
        return next;
      });
      moveActive(activeIndex + 1, 'start');
      return;
    }
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      retype(cycleBackward(activeEl.t));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && /^[1-8]$/.test(e.key)) {
      e.preventDefault();
      retype(TYPE_CYCLE[Number(e.key) - 1]);
      return;
    }
    if (e.key === 'Backspace' && collapsed && offset === 0 && activeIndex > 0) {
      e.preventDefault();
      const prevIndex = activeIndex - 1;
      // SCRIPT #3 (Fable, Nov 23): into a blank line above, the blank goes and the written line keeps its own type, as Delete does
      if ((elements[prevIndex]?.text.trim().length ?? 0) === 0 && text.trim().length > 0) {
        setElements(prev => {
          const next = prev.map((el, i) => (i === activeIndex ? { ...el, text } : el));
          next.splice(prevIndex, 1);
          return next;
        });
        moveActive(prevIndex, 'start');
        return;
      }
      const boundary = elements[prevIndex]?.text.length ?? 0;
      setElements(prev => {
        // `text` is read from the live DOM, the ground truth of what is typed right now [ScriptEditor §9]
        const merged = prev[prevIndex].text + text;
        const next = prev.map((el, i) => (i === prevIndex ? { ...el, text: merged } : el));
        next.splice(activeIndex, 1);
        return next;
      });
      moveActive(prevIndex, boundary);
      return;
    }
    // SCRIPT #3: Delete at the end of a line joins the next one up, in this line's type; on a blank line it removes the line and the one below keeps its own type
    if (e.key === 'Delete' && !e.shiftKey && collapsed && offset >= text.length && activeIndex < elements.length - 1) {
      e.preventDefault();
      const blank = text.trim().length === 0;
      setElements(prev => {
        if (blank) return prev.filter((_, i) => i !== activeIndex);
        const next = prev.map((el, i) => (i === activeIndex ? { ...el, text: text + prev[activeIndex + 1].text } : el));
        next.splice(activeIndex + 1, 1);
        return next;
      });
      moveActive(activeIndex, blank ? 'start' : text.length);
      return;
    }
    // One press takes her over a line's edge, in her column, as on a Page; Left and Right cross it too; Ctrl + Home and Ctrl + End (Command and the arrows on a Mac) are the script's two ends. The walk with no mouse, Dec 25
    const up = e.key === 'ArrowUp', down = e.key === 'ArrowDown', plain = !e.ctrlKey && !e.metaKey && !e.altKey, last = elements.length - 1;
    if (node && !zoomed && collapsed && !e.shiftKey && !e.nativeEvent.isComposing) {
      if (plain && (e.key === 'PageDown' || e.key === 'PageUp')) {
        const there = aScreenAway(node, column.current ??= caretColumn(node), e.key === 'PageUp');
        if (!there) return;
        e.preventDefault();
        setElements(prev => commit(prev.map((el, i) => (i === activeIndex ? { ...el, text } : el)), activeIndex));
        moveActive(there.index, there.at);
        return;
      }
      const ends = (e.ctrlKey && (e.key === 'Home' || e.key === 'End')) || (e.metaKey && (up || down)), first = up || e.key === 'Home';
      if (plain && (up || down)) column.current ??= caretColumn(node);
      const to = ends ? (first ? 0 : last) : plain && (up || down) && onEdgeRow(node, up) ? activeIndex + (up ? -1 : 1)
        : !e.metaKey && !e.altKey && e.key === 'ArrowLeft' && offset === 0 ? activeIndex - 1 : !e.metaKey && !e.altKey && e.key === 'ArrowRight' && offset >= text.length ? activeIndex + 1 : activeIndex;
      if (to !== activeIndex && to >= 0 && to <= last) {
        e.preventDefault();
        const hint: CaretHint = ends ? (first ? 'start' : 'end') : e.key === 'ArrowLeft' ? 'end' : e.key === 'ArrowRight' ? 'start' : letterInColumn(to, column.current!, up) ?? (up ? 'end' : 'start');
        setElements(prev => commit(prev.map((el, i) => (i === activeIndex ? { ...el, text } : el)), activeIndex));
        moveActive(to, hint);
        if (ends && first) requestAnimationFrame(() => { if (scrollCapRef.current) scrollCapRef.current.scrollTop = 0; });   // from the very top: the sheet's head and margin too
        return;
      }
    }
    if (e.key === 'ArrowUp' && collapsed && offset === 0 && activeIndex > 0) {
      e.preventDefault();
      setElements(prev => commit(prev.map((el, i) => (i === activeIndex ? { ...el, text } : el)), activeIndex));
      moveActive(activeIndex - 1, 'end');
      return;
    }
    if (e.key === 'ArrowDown' && offset >= text.length && activeIndex < elements.length - 1) {
      e.preventDefault();
      setElements(prev => commit(prev.map((el, i) => (i === activeIndex ? { ...el, text } : el)), activeIndex));
      moveActive(activeIndex + 1, 'start');
      return;
    }
  };

  // Free Write or Draft (Revise has no door here). Both ends keep the page: the open line is drawn again for the other mode from the words the script holds, so what was struck is gone.
  // Her place comes back (Fable, Dec 4, 6:28 am): noted going into Free Write, and given again on the way out if that line is open with the same words; if she wrote, the caret stands after them.
  const switchMode = (next: EditorMode) => {
    setWorkshop('off');
    if (next !== 'journal' && next !== 'drafting' && next !== 'revise') return;
    if (next === mode) return;
    const el = elements[activeIndex], node = activeElRef.current;
    if (next === 'journal') {
      const noted = el && liveCaret.current?.key === `${el.id}:${seedNonce}` ? liveCaret.current.offset : null;
      const at = noted ?? (node && node.contains(window.getSelection()?.anchorNode ?? null) ? getCaretOffset(node) : null);
      placeIn.current = el && node && at !== null ? { id: el.id, text: openLineText(node), at } : null;
    } else if (mode === 'journal' && el && node) {   // (between Draft and Revise the line stands as it is)
      const was = placeIn.current, text = openLineText(node);
      setCaretHint(was && was.id === el.id && was.text === text ? was.at : 'end');   // (the end as it is when the line is drawn: a letter typed in between stands before it)
      setSeedNonce((n) => n + 1);   // a new edit session: the offset noted in Free Write is not spent on it
    }
    liveCaret.current = null;
    quietMount.current = false;
    setMode(next);
  };
  leaveRef.current = () => switchMode('drafting');
  homeRef.current = () => {
    const node = activeElRef.current, noted = liveCaret.current?.key === `${elements[activeIndex]?.id}:${seedNonce}` ? liveCaret.current.offset : null;
    if (node && !showPublish) { node.focus({ preventScroll: true }); setCaretOffset(node, noted ?? openLineText(node).length); }
  };

  const activateAt = (index: number, clientX: number, clientY: number, part?: Element, again = false) => {
    if (index === activeIndex && !again) return;
    const domText = activeElRef.current ? openLineText(activeElRef.current) : undefined;
    setElements(prev => commit(
      domText != null ? prev.map((el, i) => (i === activeIndex ? { ...el, text: domText } : el)) : prev,
      activeIndex,
    ));
    let hint: CaretHint = 'end';
    const caretApi = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint;
    if (caretApi) {
      try {
        const range = caretApi.call(document, clientX, clientY);
        // a continuation part holds only the end of its element's text, so its offset counts from where that part begins (SCRIPT batch 2, item 1)
        // (`.call` hands back `any` in this project's non-strict settings, so the offset is typed here: any + number reads as string | number)
        if (range) {
          const offset: number = range.startOffset;
          const shift: number = part && part.contains(range.startContainer) ? Number(part.getAttribute('data-char-offset')) || 0 : 0;
          hint = offset + shift;
        }
      } catch { /* best-effort */ }
    }
    moveActive(index, hint);
  };

  goRef.current = (lineId) => {
    const at = elementsRef.current.findIndex((el) => el.id === lineId);
    if (at < 0) return;
    const domText = activeElRef.current ? openLineText(activeElRef.current) : undefined;
    quietMount.current = false;
    if (at !== activeIndex) {
      setElements((prev) => commit(
        domText != null ? prev.map((el, i) => (i === activeIndex ? { ...el, text: domText } : el)) : prev,
        activeIndex,
      ));
    }
    moveActive(at, 'start');
    requestAnimationFrame(() => { const now = activeElRef.current; if (now) restNearTop(now); });
  };

  moveRef.current = moveActive;
  zoomedRef.current = zoomed;
  placeRef.current = () => {
    const el = elements[activeIndex], sc = scrollCapRef.current, chosen = choosing.place();
    if (!el || !sc) return null;
    if (chosen) return { line: chosen.id, offset: chosen.offset, scroll: sc.scrollTop };
    const noted = liveCaret.current?.key === `${el.id}:${seedNonce}` ? liveCaret.current.offset : null;
    const node = activeElRef.current, live = node && node.contains(window.getSelection()?.anchorNode ?? null) ? getCaretOffset(node) : null;   // (a press alone is not noted: only a key is)
    return { line: el.id, offset: live ?? noted ?? el.text.length, scroll: sc.scrollTop };
  };
  restRef.current = (place) => {
    if (choosing.wake({ id: place.line, offset: place.offset })) return;   // she had several lines chosen when she opened Search: they are chosen again
    const at = elementsRef.current.findIndex((el) => el.id === place.line);
    const scroll = () => { if (scrollCapRef.current) scrollCapRef.current.scrollTop = place.scroll; };
    if (at >= 0) { quietMount.current = false; moveActive(at, place.offset); }
    if (place.scroll < 0) return;   // the page is left where it stands (reorg/search/searchBack.ts)
    requestAnimationFrame(scroll);
    window.setTimeout(scroll, 200);                  // the line's own mount can nudge the page: her scroll is set again after it
  };

  // one delegated handler reads the DOCUMENT index off the DOM, so it cannot drift from the flat element array; a press below the last element activates it with the caret at its end [ScriptEditor §10]
  const activateLastAtEnd = () => {
    const last = elements.length - 1;
    if (last < 0) return;
    const domText = activeElRef.current ? openLineText(activeElRef.current) : undefined;
    setElements(prev => commit(
      domText != null ? prev.map((el, i) => (i === activeIndex ? { ...el, text: domText } : el)) : prev,
      activeIndex,
    ));
    moveActive(last, 'end');
  };
  const onSequenceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    column.current = null;
    if (zoomed) return;   // Free Write goes forward: a press elsewhere on the page does not take the writing back
    if (choosing.spent()) return;   // the end of a drag over several lines, or a Shift and press: the passage stands
    const stood = choosing.live.current;   // a press lets a passage go
    if (stood) choosing.drop();
    const target = (e.target as HTMLElement | null)?.closest?.('.script-el[data-doc-index]');
    if (!target) {
      // presses anywhere else are unchanged: only a press on bare paper LOWER than the last element's bottom edge is handled here - never one on
      // the autocomplete list (it renders just below the active element, which may be the last) or any other control
      if ((e.target as HTMLElement | null)?.closest?.('.script-autocomplete, button, input, textarea, select, a, [role="option"], [role="listbox"]')) return;
      const els = e.currentTarget.querySelectorAll('.script-el[data-doc-index]');
      const lastEl = els.length ? (els[els.length - 1] as HTMLElement) : null;
      if (lastEl && e.clientY > lastEl.getBoundingClientRect().bottom) activateLastAtEnd();
      else if (stood) moveActive(Math.max(0, elements.findIndex((el) => el.id === stood.focus.id)), stood.focus.offset);
      return;
    }
    const index = Number(target.getAttribute('data-doc-index'));
    if (!Number.isInteger(index) || index < 0 || index >= elements.length) return;
    activateAt(index, e.clientX, e.clientY, target, !!stood);
  };

  // copyScriptText is used by BOTH the legacy (<1100px) toolbar's own
  // pre-existing "Copy script text" button (which has no Publish dialog and
  // no toast mounted at all — untouched, per the "legacy unchanged"
  // invariant) AND the framed Publish dialog's "Copy Formatted" button.
  // Left exactly as it always was (fire-and-forget) so the legacy caller's
  // behavior is byte-identical; the framed dialog gets its own confirming
  // wrapper below instead of teaching this shared function about a toast
  // node that doesn't exist on the legacy branch.
  const copyScriptText = () => {
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    copyText(serializeScriptDoc({ v: 1, scenes }));
  };

  // E1 S2 — the framed Publish dialog's own "Copy Formatted", which DOES
  // have a mounted toast: awaits copyText's own success/failure and says
  // so (the same fix/rationale as PageEditor.tsx's own doCopy).
  const publishCopyFormatted = async () => {
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    const ok = await copyText(serializeScriptDoc({ v: 1, scenes }));
    publishToast.show(ok ? dt('publishCopyFormattedConfirm') : dt('publishCopyFailed'));
  };

  // AB2 S5 — "Copy My Words": the writer's own lines, screenplay convention
  // (uppercase sluglines, dialogue-block tightening) stripped back out. Only
  // ever rendered in the framed Publish dialog (no legacy equivalent
  // button exists), so it can safely await + confirm directly.
  const copyMyWords = async () => {
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    const ok = await copyText(plainScriptWords({ v: 1, scenes }));
    publishToast.show(ok ? dt('publishCopyWordsConfirm') : dt('publishCopyFailed'));
  };

  // E1 S3 — the LIVE reconstructed doc (elementsRef/scenesRef), never a
  // stale persisted `entry.script` — matches what Copy already does above,
  // so a download the instant after typing can't lose the keystroke the
  // 2s autosave debounce hasn't flushed yet.
  const flushScriptNow = () => {
    reconcileRef.current();   // SCRIPT #115
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    scenesRef.current = scenes;
    saveScriptDoc(id, { v: 1, scenes });
    lastSavedRef.current = elementsRef.current;
    flushNow();
    return scenes;
  };
  // the list asks before each of its own acts: only unsaved lines are written, so a list act never re-saves an untouched script
  flushRef.current = () => {
    reconcileRef.current();
    if (elementsRef.current !== lastSavedRef.current) flushScriptNow(); else flushNow();
  };
  splitRef.current = () => {
    const node = activeElRef.current, line = elementsRef.current[activeIndex];
    if (!node || !line || document.activeElement !== node) return { ok: false, why: 'caret' };
    if (!storedRowToken(id).row) return { ok: false, why: 'text' };   // not saved yet: nothing to cut
    flushRef.current();
    const r = splitScript(id, line.id);
    // tsconfig is strict:false, so `!r.ok` does not narrow the union: the refusal is read by its presence
    if (!r.ok) return { ok: false, why: (r as { reason?: string }).reason === 'first' ? 'caret' : 'text' };
    const done = r as Extract<typeof r, { ok: true }>;
    flushNow();
    adoptRef.current();
    return { ok: true, token: done.token, moved: done.moved };
  };
  const downloadThisPage = (format: 'md' | 'txt') => {
    reconcileRef.current();   // SCRIPT #115
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    const liveEntry = { ...initialEntry, script: { v: 1 as const, scenes } };
    const files = exportPageFiles(liveEntry);
    const ok = triggerDownload(`${files.base}.${format}`, format === 'md' ? files.md : files.txt, format === 'md' ? 'text/markdown' : 'text/plain');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };
  // SCRIPT #16: the PDF, made here in the browser; its code and fonts load only when asked for
  const downloadPdf = async (scope: 'page' | 'script') => {
    try {
      flushScriptNow();
      const { scriptPdf } = await import('../store/scriptPdf');
      const pdf = await scriptPdf(id, scope);
      if ('missing' in pdf) { publishToast.show(dt('publishPdfMissing').replace('{letters}', () => pdf.missing.slice(0, 12).join(' '))); return; }
      const ok = triggerDownload(pdf.filename, pdf.bytes, 'application/pdf');
      publishToast.show(ok ? dt(pdf.titleUnread ? 'publishPdfNoTitle' : 'publishDownloadConfirm') : dt('publishDownloadFailed'));
    } catch {
      publishToast.show(dt('publishDownloadFailed'));
    }
  };
  // batch 3 item 12: the whole script as Fountain or .fdx
  const downloadScript = (format: 'fountain' | 'fdx') => {
    try {
      flushRef.current();   // only lines she has not saved are written: a download re-stamps nothing she left alone
      const file = scriptFile(id, format);
      const ok = triggerDownload(file.filename, file.content, file.mime);
      publishToast.show(ok ? dt(file.titleUnread ? 'publishPdfNoTitle' : 'publishDownloadConfirm') : dt('publishDownloadFailed'));
    } catch {
      publishToast.show(dt('publishDownloadFailed'));
    }
  };
  // the page's Plan Board, made the first time she asks for it, with her last words saved first; the Board's own door brings her back
  const openPlanBoard = () => {
    flushScriptNow(); flushNow();
    const board = getOrCreatePlanBoard(id);
    if (board) navigate(`/page/${board.id}`);
  };
  const downloadBinder = () => {
    flushScriptNow();
    if (!project) return;
    const { filename, content } = exportBinderDocument(project);
    const ok = triggerDownload(filename, content, 'text/markdown');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };
  const downloadEverything = () => {
    flushScriptNow();
    const { filename, content } = exportEverythingDocument();
    const ok = triggerDownload(filename, content, 'text/markdown');
    publishToast.show(ok ? dt('publishDownloadConfirm') : dt('publishDownloadFailed'));
  };

  // AB2 S4 — Structure picker, screenplay -> prose. entry.text (the derived
  // shadow, kept current by every autosave above) IS the prose rendering;
  // adopt it verbatim. Element types do not survive — the one-way warning
  // this gates. Mechanical only: no AI, nothing here rewrites a word.
  const convertToProse = () => {
    reconcileRef.current();   // SCRIPT #115
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    const doc = { v: 1 as const, scenes };
    saveScriptDoc(id, doc); // flush the live doc + its shadow first
    const latest = getJournalEntry(id);
    if (!latest) return;
    saveJournalEntry({ ...latest, pageType: 'manuscript', script: undefined });
  };
  const requestProse = () => {
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    if (isScriptEmpty({ v: 1, scenes })) { convertToProse(); return; }
    setStructureConfirm(true);
  };
  const applyTemplate = (key: TemplateKey) => {
    if (key === 'screenplay') return;
    const template = key === 'blank' ? undefined : key;
    reconcileRef.current();   // SCRIPT #115
    const scenes = groupIntoScenes(elementsRef.current, scenesRef.current);
    if (isScriptEmpty({ v: 1, scenes })) {
      saveScriptDoc(id, { v: 1 as const, scenes });
      const latest = getJournalEntry(id);
      if (!latest) return;
      saveJournalEntry({
        ...latest, pageType: 'manuscript', script: undefined,
        pageSettings: { ...(latest.pageSettings ?? PAGE_SETTINGS_FALLBACK), template },
        updatedAt: new Date().toISOString(),
      });
      return;
    }
    flushScriptNow(); flushNow();
    const href = unbornHref({ origin: initialEntry?.origin === 'journal' ? 'journal' : 'loose', binderId: initialEntry?.projectId ?? null, template: template ?? null });
    navigate(href, { state: { fromBoardId: id, fromBoardTitle: (liveScriptText().trim().split('\n')[0] || 'Untitled').slice(0, 40), openedByTemplate: true } });
  };
  const onSwitchStructure = (next: 'prose' | 'screenplay') => {
    if (next === 'screenplay') return; // already screenplay — nothing to do here
    requestProse();
  };
  // her script's Names: the whole of it (a set the app made is not one script), and the Cards on its Project's Boards
  const oneScript = !!project && !isAutoSet(project);
  namesRef.current = {
    sections: () => {
      const mine = { id, elements: elementsRef.current };
      if (!oneScript) return [mine];
      const all = scriptSections(project!.id);
      const list = all.map((e) => (e.id === id ? mine : { id: e.id, elements: scriptElements(e) }));
      return all.some((e) => e.id === id) ? list : list.concat(mine);
    },
    here: () => { const el = elementsRef.current[activeIndex]; return el ? { section: id, element: el.id } : null; },
    // the next place, her caret there: this Section at once, another one once it is up (the scene list's own road)
    go: (place) => {
      if (place.section === id) { goOpenScript(id, place.element); return; }
      wantJump(place.section, place.element);
      movingToSection(place.section);   // the menu stays open on Names over there, as the scene list's own jump keeps it (reorg/menuCarry.ts)
      flushNow();
      navigate(`/page/${place.section}`);
    },
    // (a script keeps straight marks: a Card's curled name goes in straight)
    cards: () => (oneScript ? namedCards(getBinderPages(project!.id).filter((e) => e.pageType === 'board')).map((c) => ({ ...c, name: unCurl(c.name), also: c.also.map(unCurl) })) : []),
    script: () => (oneScript ? project!.id : id),
    // Rename Everywhere's places on this Section, underlined on its sheet (reorg/ScriptRename.tsx): the words are not touched
    underline: (places) => underlineOnSheet(places.filter((p) => p.section === id).flatMap((p) => { const index = docIndexById.get(p.id); return index === undefined ? [] : [{ index, start: p.edit.start, end: p.edit.start + p.edit.removed }]; })),
    // her Card, on its Board: the Board's own Back brings her here again (the trip keeps her line and scroll; nothing opens beside her)
    openCard: (board, card) => {
      const entry = getJournalEntry(board);
      if (!entry) return;
      flushNow();
      startBoardTrip(id, board, openScriptPlace(id), false);
      navigate(routeForEntry(entry), { state: { openCardId: card } });
    },
  };
  const sliverContent: SliverContent = {
    kind: 'draft',
    // this page's own id, so the Sliver's formatLocked and toggle read typewriterForPage, never the shared mirror [ScriptEditor §11]
    pageId: id,
    pageEmpty: !initialEntry?.script || isScriptEmpty(initialEntry.script),
    structure: 'screenplay',
    onSwitchStructure,
    script: {
      current: activeEl?.t ?? null,
      onPick: pickElement,
      form,
      names: namesHost,
      tags: { list: initialEntry.tags ?? [], onAdd: (tag) => { addTag(tag); setTagsShown((n) => n + 1); }, onRemove: (tag) => { removeTag(tag); setTagsShown((n) => n + 1); } },
    },
    // Screenplay is the current choice here (pressing it changes nothing); another template converts an EMPTY screenplay in place, and opens a new page from one with words [ScriptEditor §12]
    templates: TEMPLATE_ORDER.map((key) => ({
      key,
      label: dt(({ blank: 'templateBlank', screenplay: 'templateScreenplay', outline: 'templateOutline', title: 'templateTitlePage', bibliography: 'templateBibliography' } as const)[key]),
      selected: key === 'screenplay',
      onApply: () => applyTemplate(key),
    })),
  };
  // CD1 S6 — the goal system's live text for this surface: the script's
  // elements read as lines (matches the deterministic hard-newline
  // splitting store/lineEquivalents.ts already does for prose — one
  // element per line is the script's own natural "line" unit).
  const goalText = elements.map(e => e.text).join('\n');

  const title = elements.find(e => e.t === 'scene')?.text.trim() || 'Untitled';
  const backTo = project ? `/project/${project.id}` : '/journal';
  // AB4 S4 — "way back guaranteed" for a page-pin card's double-click
  // travel (BoardEditor.tsx), the same `location.state` precedent PageEditor/
  // JournalEntry use (mirrored from F2's own warm-start signal). Framed-only.
  const fromBoard = (location.state as { fromBoardId?: string } | null)?.fromBoardId ?? null;
  // PW1 S4(ii) — THE CHIP NAMES THE SURFACE ACTUALLY LEFT. `fromBoardTitle`
  // has been carried on this very state object since BoardEditor's own travel
  // (`state: { fromBoardId: id, fromBoardTitle: title }`) and was never read:
  // the chip said "Back to the board" to everyone. A writer who reached this
  // surface through the RAIL never stood on a board, and sending them somewhere
  // they have never been is the destination-blind verb the Card pass named as
  // the enemy (CA1). The title is a plain read; the fallback keeps every
  // pre-existing caller's wording byte-identical.
  const fromBoardTitle = (location.state as { fromBoardTitle?: string } | null)?.fromBoardTitle ?? null;
  // PAGE TEMPLATES - a template pick that opened this page sets this: the chip reads "Opened as a new page · Back" (the words never moved).
  const openedByTemplate = (location.state as { openedByTemplate?: boolean } | null)?.openedByTemplate === true;

  // Draft law only (S1, still true below the AB1 gate) — the Screenplay
  // Room's forward-only mode (script Free-write) is AB2, not this ticket;
  // framed (S2) shows all five ModeStrip strings with Free Write/Revise/
  // Workshop deferred and Draft the only live posture.
  // FX1 S2 — the script sheet's own width is no longer a bare inline
  // maxWidth: it lives inside `.mode-pagecol` (mounted below, in the framed
  // branch only), the SAME paper geometry class/width band prose uses (Law
  // 1). Legacy (<1100px) is untouched — it never wrapped in mode-pagecol and
  // keeps this inline width exactly as before.
  // SC1 S1 — and now legacy's inline width goes too. `maxWidth:'60ch'` capped
  // the sheet at the TEXT MEASURE (6.0in) where the page itself is 8.5in, so
  // the legacy paper was a page's measure with a page's margins crammed
  // inside it — the same "no page, only furniture" defect the framed branch
  // had, wearing an inline style instead of a missing one. The page's
  // geometry is single-sourced in `.script-sheet` now (index.css) and applies
  // to BOTH branches; an inline maxWidth here would be the one thing able to
  // override it. Legacy's markup shape is otherwise unchanged (no DeskFrame,
  // no `.mode-pagecol`, still `.script-page` — fx7.mjs S1's own assertion).
  //
  // SC2 S2b — THE SHEET SEQUENCE. The surface stops being one sheet that grows
  // and becomes a sequence of true 11in pages: `paginate(lineLedger(elements))`
  // projects the document into pages, and each page renders one `.script-sheet`.
  //
  // THE ELEMENTS ARRAY IS STILL THE EDIT MODEL; PAGES ARE ONLY A PROJECTION.
  // Nothing about pagination is stored, put in state, or persisted — it is
  // recomputed from `elements` and thrown away, which is what makes it unable to
  // drift (store a page array and the first edit above it makes every later page
  // a lie). It is also what makes the count viewport-invariant by construction:
  // no width, font or DOM measurement is an input to the arithmetic, so the same
  // document cannot paginate differently at 1100px and 2200px. A page count that
  // moves with the window is a clock that lies.
  //
  // Page NUMBERS are not here: they are S4's slice (R1), and nothing in SC2
  // shows an aggregate count anywhere.
  const scriptSheet = (
    <div className="script-sequence" ref={fluxPaperRef} onClick={onSequenceClick}>
      {/* A1: the Esc hint, said to a screen reader and never drawn. Rendered ONCE here, outside every `.script-sheet` and absolutely
          positioned, so it is never a sheet's first child (`.script-sheet > *:first-child` takes the page's top margin away) and never
          takes the sequence's flex gap. aria-describedby on the active element finds it by id. */}
      <span id={ESC_HINT_ID} className="wz-sr-only">{dt('pageEscHint')}</span>
      {!zoomed && <ScriptMarks entryId={id} lines={elements} root={fluxPaperRef} stepped={steppedRef} onAct={(act) => recordMarkAct(historyRef.current, act)} />}
      {pages.map((page) => (
        <div className="script-sheet" data-page-index={page.index} style={{ position: 'relative' }} key={page.index}
          data-holds-whole={page.placed.some((p) => p.continues && !p.continuedFrom && docIndexById.get(p.entry.id) === activeIndex) ? 'true' : undefined}>
          {/* the page number lives on the page artifact only (top margin, from the script's page two, "2.", counted across its Sections), never a total anywhere; it is chrome outside the 54-line block, so it costs no counted line [ScriptEditor §13] */}
          {(form || before + page.index > 0) && <div className="script-page-number">{form ? playPage(page) : `${before + page.index + 1}.`}</div>}
          {page.above?.map((p) => {
            // the Sections before hers on this sheet of a film: quiet, not hers to type in here
            const el = leadById.get(p.entry.id);
            return el && (
              <Fragment key={`above:${el.id}:${p.lineOffset}`}>
                {p.contd && <ScriptFurniture kind="contd" text={contdCue(leadById.get(p.entry.speech ?? '')?.text ?? '')} />}
                <div className="wz-script-above" data-type={el.t} aria-hidden="true" style={elementStyle(el.t)}>{textOfPart(el, p)}</div>
                {p.more && <ScriptFurniture kind="more" text={MORE_MARK} />}
              </Fragment>
            );
          })}
          {page.placed.map((p) => {
            const words = said?.get(p.entry.id);
            if (words !== undefined) return <ScriptFurniture key={p.entry.id} kind={p.entry.t === 'scene' ? 'act' : 'act-foot'} text={words} />;
            const i = docIndexById.get(p.entry.id);
            const el = i === undefined ? undefined : elements[i];
            if (!el || i === undefined) return null;
            if (i === activeIndex && !choosing.passage) {
              // THE ONE LIVE BLOCK, AND ITS ONE STATED EXCEPTION. A
              // contenteditable cannot be cut in half, so an active element the
              // projection splits renders WHOLE on the page where it begins and
              // its continuation parts are skipped. The bound is exact and
              // small: it applies only while the caret is inside an action
              // block or a speech longer than a full page (54 lines), and only
              // to that one element. SCRIPT batch 2, item 1: its sheet carries
              // data-holds-whole and grows to hold it (09-board-card.css), so the end
              // the writer is typing is never under the next sheet; the page
              // count does not move. Everything else on every page,
              // and that element itself the moment the caret leaves it, renders
              // the projection exactly. Stated rather than hidden — the
              // alternative was to let pagination depend on where the caret is,
              // which would move the page count as the writer clicked around.
              if (p.continuedFrom) return null;
              return (
                <Fragment key={`${el.id}:${seedNonce}${zoomed ? ':f' : ''}:wrap`}>
                  {form && el.t === 'scene' && <ScriptFurniture kind="scene" form={form} text={sceneHead(sceneNo.get(el.id) ?? 1)} />}
                  {p.contd && <ScriptFurniture kind="contd" form={form} text={contdCue(cueTextOf(p))} />}
                  <ActiveScriptElement
                    form={form}
                    key={`${el.id}:${seedNonce}${zoomed ? ':f' : ''}`}
                    el={el}
                    docIndex={i}
                    sessionKey={`${el.id}:${seedNonce}`}
                    liveCaret={liveCaret}
                    noteCaret={noteCaret}
                    quietMount={quietMount}
                    caretHint={caretHint}
                    onInput={handleInput}
                    onKeyDown={handleKeyDown}
                    elRef={activeElRef}
                    stepHistory={stepHistoryRef}
                    forward={zoomed}
                    forwardLock={forwardLock}
                  />
                  {/* rendered as the active element's flow-sibling, so its absolute position resolves beneath this block wherever it sits [ScriptEditor §14] */}
                  {acVisible && ac && <AutocompletePopover state={ac} index={acIndex} indentCh={indentChFor(el.t, form)} />}
                  {/* SCRIPT batch 2, item 2: a live speech that the projection splits renders whole, so its own break draws no (MORE) */}
                  {p.more && !p.continues && <ScriptFurniture kind="more" form={form} text={MORE_MARK} />}
                </Fragment>
              );
            }
            const partKey = p.continuedFrom ? `${el.id}:@${p.lineOffset}` : el.id;
            const part = (
              <StaticScriptElement
                key={partKey}
                el={el}
                text={textOfPart(el, p, form)}
                form={form}
                docIndex={i}
                continues={p.continues}
                continuedFrom={p.continuedFrom}
                charOffset={partStart(el, p, form)}
              />
            );
            if (!p.more && !p.contd && !(form && el.t === 'scene' && !p.continuedFrom)) return part;   // a play's "SCENE n" stands over every head, her line or not
            // SCRIPT batch 2, item 2: a speech broken across pages wears its furniture, (MORE) under the line before the break and the cue
            // with (CONT'D) over the line after it. Drawn here from the projection, never stored.
            return (
              <Fragment key={`${partKey}:furniture`}>
                {form && el.t === 'scene' && !p.continuedFrom && <ScriptFurniture kind="scene" form={form} text={sceneHead(sceneNo.get(el.id) ?? 1)} />}
                {p.contd && <ScriptFurniture kind="contd" form={form} text={contdCue(cueTextOf(p))} />}
                {part}
                {p.more && <ScriptFurniture kind="more" form={form} text={MORE_MARK} />}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );

  // CD1 S1/S7 — framed (>=1100px): the mode strip moves to this header row
  // (left-set; top-bar title/crumb retires — the Page face carries it now,
  // S7's new Drawer); ScriptEditor gains the drawer (Page + Places) and the
  // sliver (structure — script's hand tools), mirroring the prose wiring
  // exactly. AB1 S1/S2/S4's containment fix (finding 4) is unchanged —
  // .desk-frame-scroll-cap still gives the sheet a bounded height +
  // internal scroll. "Copy script text" leaves top chrome (S4, unchanged).
  if (framed) {
    return (
      <div className="desk-frame-host" data-chrome-receded={scriptDissolve.dissolved ? 'true' : 'false'}>
        {/* the nav row recedes with the rest of the framed chrome [ScriptEditor §15] */}
        <div className="chrome-fade chrome-top sprint-nav" data-reorg-top-row={reorgTop ? 'true' : undefined}>
          {reorgTop ? (
            <TopRail kind="script" entry={initialEntry} scene={sceneAt} beforeWrite={() => { flushScriptNow(); flushNow(); }}
              stages={<ModeStrip mode={mode} onSwitch={switchMode} onPublish={() => { setWorkshop('off'); switchMode('drafting'); publish(); }} freeWriteEnabled
                workshopActive={workshop !== 'off'} onWorkshop={() => { closeSplit(); setWorkshop('side'); }}
                end={boardsSwitch ? <button type="button" className="btn-quiet page-plan-door" data-page-plan-door onClick={openPlanBoard}>{dt('pagePlanDoor')} <span aria-hidden="true">→</span></button> : undefined} />} />
          ) : <>
          {/* the address line: the same LocationCrumb the Page uses, in the board's row shape, so the framed surfaces cannot drift [ScriptEditor §16] */}
          <LocationCrumb entry={initialEntry} project={project} drawer={drawer} title={title} />
          {/* Revise is live here (Fable, Dec 25, 11:45: her Marks on a screenplay): her lines as in Draft, with the bar over what she has chosen (script/ScriptMarks.tsx). ITEM 112-A's reason for holding it back is gone. */}
          <ModeStrip mode={mode} onSwitch={switchMode} onPublish={() => { switchMode('drafting'); publish(); }} freeWriteEnabled />
          </>}
          <div className="sprint-actions">
            {/* the Pages/Plan toggle sits beside Done: a script page is a Pages view [ScriptEditor §17] */}
            {project && reorgTop && (
              // the old Pages button leaves the bar; its hidden strut keeps the row's height
              <div className="sprint-toggle" data-top-strut aria-hidden="true"><button type="button" tabIndex={-1} className="sprint-toggle-btn active">{lexMany('page')}</button></div>
            )}
            {project && !reorgTop && (
              <div className="sprint-toggle" role="tablist" aria-label={`${lex('binder')} view`}>
                {/* CD4 S2 — the elder "Plan" flight tab (→ the legacy StructureBoard) is
                    retired on the script page bar too, same as PageEditor's — the legacy
                    beats control is dormant everywhere (secondary access stays; data
                    grandfathered). The script bar carries no PLAN → door, so it now holds
                    just "Pages". */}
                <button type="button" role="tab" aria-selected="true" className="sprint-toggle-btn active" onClick={() => { flushNow(); navigate(`/project/${project.id}`); }}>{lexMany('page')}</button>
              </div>
            )}
            {fromBoard && reorgTop && (
              // A2: the square arrow box and its card (reorg/BackBox.tsx); a press does what the words did
              <BackBox words={openedByTemplate ? `‹ ${dt('templateOpenedNewBack')}` : fromBoardTitle ? `‹ Back to ${fromBoardTitle}` : '‹ Back to the board'}
                name={fromBoardTitle || dt('backBoxBoard')} here={id} hereName={title} to={fromBoard} leave={() => { flushNow(); }} onBack={() => { flushNow(); navigate(backPath(fromBoard)); }}
                ariaLabel={openedByTemplate && fromBoardTitle ? `Back to ${fromBoardTitle}` : undefined} />
            )}
            {fromBoard && !reorgTop && (
              <button type="button" className="btn-quiet wz-back-to-board" aria-label={openedByTemplate && fromBoardTitle ? `Back to ${fromBoardTitle}` : undefined} onClick={() => { flushNow(); navigate(backPath(fromBoard)); }}>
                {openedByTemplate ? `‹ ${dt('templateOpenedNewBack')}` : fromBoardTitle ? `‹ Back to ${fromBoardTitle}` : '‹ Back to the board'}
              </button>
            )}
          </div>
        </div>

        <div style={{ height: 16 }} />

        <DeskFrame
          pageKind="screenplay"
          strip={cascade.strip}
          cascadeLayers={cascade.layers}
          sliver={<Sliver content={sliverContent} goalText={goalText} front={reorgTop ? { entry: initialEntry, host: partsHost } : undefined} />}
          tutor={<Tutor entry={initialEntry} project={project} pageText={goalText} pageKind="screenplay" mode={zoomed ? 'journal' : mode === 'revise' ? 'revise' : 'drafting'} selectionText={scriptSelection} workshop={workshop !== 'off'} />}
          goalGlow={<GoalGlow text={goalText} />}
          dissolved={scriptDissolve.dissolved}
          rhizome={((at: { page: number; total: number }) => (FLUX3 && barTheme === 'flux' ? <FluxScriptFoot entryId={id} paperRef={fluxPaperRef} {...at} /> : <ScriptFoot {...at} />))({ total: run ? run.total : rest.before + counted + rest.after,
            page: before + Math.max(0, pages.findIndex((s) => s.placed.some((p) => docIndexById.get(p.entry.id) === activeIndex))) + 1 })}
        >
          <div ref={scrollCapRef} className="desk-frame-scroll-cap" data-typewriter={zoomed ? 'true' : 'false'}>
            <div className="mode-pagecol" data-zoom={zoomed ? 'true' : undefined}>{scriptSheet}</div>
          </div>
        </DeskFrame>
        <FluxPageRoom />

        {/* Free Write is her page and nothing else (WriteQuiet, #149); in Flux it is Wire In, the Corridor (item 17b) */}
        <FluxJackedIn on={zoomed} scrollRef={scrollCapRef} unitCount={wordCount(goalText)} />
        <WriteQuiet on={zoomed} />
        {portOpen && <PortToBoardSheet sourceIds={[id]} onClose={() => setPortOpen(false)} />}
        {pinOpen && <PinToBoardSheet entryId={id} onClose={() => setPinOpen(false)} />}
        {reorgTop && workshop === 'side' && <WorkshopSide onClose={() => setWorkshop('in')} entryId={id} />}

        {showPublish && (
          <div className="sprint-modal-backdrop" onClick={() => setShowPublish(false)}>
            <div className="sprint-modal card" data-script-publish={reorgTop ? '' : undefined} role="dialog" aria-label="Publish" onClick={e => e.stopPropagation()}>
              <div className="card-title">Publish</div>
              {/* E1 S4 — download, real and unmissable, ABOVE the (still
                  true) coming-soon line. */}
              <div style={{ fontWeight: 600, fontSize: 13, letterSpacing: '.02em', margin: '12px 0 6px' }}>{dt('publishDownloadTitle')}</div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <button type="button" className={`${pubBtn} publish-download-page-md`} onClick={() => downloadThisPage('md')}>{dt('publishDownloadPageMd')}</button>
                <button type="button" className={`${pubBtn} publish-download-page-txt`} onClick={() => downloadThisPage('txt')}>{dt('publishDownloadPageTxt')}</button>
                {project && <button type="button" className={`${pubBtn} publish-download-binder`} onClick={downloadBinder}>{dt('publishDownloadBinder')}</button>}
                <button type="button" className={`${pubBtn} publish-download-everything`} onClick={downloadEverything}>{dt('publishDownloadEverything')}</button>
                {/* Machina: the four ways of a screenplay are the Export window's cards; the other themes keep their row (EXPORT, Dec 23) */}
                {exportHere
                  ? <button type="button" className={`${pubBtn} publish-export-window`} data-script-export="" title={dt('exportOpenTip')} onClick={() => { flushRef.current(); setExporting(true); }}><DownIcon />{dt('exportTitle')}</button>
                  : <>
                    <button type="button" className={`${pubBtn} publish-pdf-page`} onClick={() => downloadPdf('page')}>{dt('publishPdfPage')}</button>
                    {project && !isAutoSet(project) && <button type="button" className={`${pubBtn} publish-pdf-script`} onClick={() => downloadPdf('script')}>{dt('publishPdfScript')}</button>}
                    <button type="button" className={`${pubBtn} publish-fountain`} onClick={() => downloadScript('fountain')}>{dt('publishFountain')}</button>
                    <button type="button" className={`${pubBtn} publish-fdx`} onClick={() => downloadScript('fdx')}>{dt('publishFdx')}</button>
                  </>}
              </div>
              {/* AB2 S5 — copy-out comes home to Publish; "the existing
                  copy-script-text rendering" is Copy Formatted verbatim. */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <button type="button" className={`${pubBtn} publish-copy-words`} onClick={copyMyWords}>Copy My Words</button>
                <button type="button" className={`${pubBtn} publish-copy-formatted`} onClick={publishCopyFormatted}>Copy Formatted</button>
              </div>
              <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: '0 0 16px' }}>
                {dt('publishComingSoon')}
              </p>
              <button type="button" className={pubBtn} onClick={() => setShowPublish(false)}>Close</button>
              {publishToast.node}
            </div>
          </div>
        )}

        {exporting && <ExportWindowDoor entryId={id} onClose={shutWindow} fromPublish={fromPublish} />}

        {structureConfirm && (
          <div className="sprint-modal-backdrop structure-confirm-modal" onClick={() => setStructureConfirm(false)}>
            <div className="sprint-modal card" role="dialog" aria-label="Convert to Prose" onClick={e => e.stopPropagation()}>
              <div className="card-title">Convert to Prose?</div>
              <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: '8px 0 16px' }}>
                This is one-way: element types (scene/character/dialogue/…) will not survive the trip — only the
                plain text carries over, verbatim.
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn-quiet" onClick={() => setStructureConfirm(false)}>Cancel</button>
                <button
                  type="button"
                  className="btn-brass structure-confirm-prose"
                  onClick={() => { setStructureConfirm(false); convertToProse(); }}
                >
                  Convert
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page script-page" style={{ maxWidth: 1100, paddingTop: '2.5rem' }}>
      <div className="sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="sprint-crumb" aria-label="Location">
          {drawer && <><span className="crumb-item">{drawer.name}</span><span className="crumb-sep">/</span></>}
          {project && <><span className="crumb-item">{docCalled(project)}</span><span className="crumb-sep">/</span></>}
          <span className="crumb-here">{title}</span>
        </div>
        <div className="sprint-actions" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="btn-quiet script-copy" onClick={copyScriptText} title="Copy the script’s plain text">Copy script text</button>
        </div>
      </div>

      <div style={{ height: 16 }} />

      {/* Draft law only (S1) — no ModeSwitcher/ModeStage on this surface; the
          Screenplay Room's forward-only mode (script Free-write) is S4. */}
      {scriptSheet}
      {exporting && <ExportWindowDoor entryId={id} onClose={shutWindow} fromPublish={fromPublish} />}
    </div>
  );
}
