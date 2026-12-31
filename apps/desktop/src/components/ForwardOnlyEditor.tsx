import { forwardRef, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Run } from '../types';
import { append, derivedText, eraseTail, isBoundary, seedContent, strikeStep } from '../store/forwardOnly';
import { lineAboveNotes, readNotes, splitAboveNotes } from '../reorg/footnotes';
import { markSelection } from '../store/wireInFormat';
import { WIRE_FORMAT_EVENT, getWriteQuiet } from '../flux3/jackIn';
import { notePasteBlocked, shadowAllows, extractIncomingText } from '../store/voiceWall';
import { applyFormat, formatShortcutAction, type FormatAction } from '../store/draftFormat';
import { dashTakenBack, enterInList, shiftList, startList } from '../store/listKeys';
import { decorateEditorFor, decorateLineForCard, decorateMarkdownForCard, EOF_GUARD, lineStyleKey, readEditorPlainText, revealAtCaret } from '../store/draftDecoration';
import { numberNotes, tipMark, type NoteBase } from '../store/noteMarks';
import { holdsFigure, numberFigures, type FigureBase } from '../store/figureNumbers';
import { printCites } from '../store/citeMarks';
import { reorgFor } from '../reorg/flag';
import { getTheme } from '../store/theme';
import { caretStood, getCaretOffset as getPlainOffset, getSelectionOffsets, setCaretOffset as setPlainOffset, setSelectionOffsets } from '../store/caretOffset';
import { applyEmDash, bareDash, findEmDashTrigger } from '../store/emDash';
import { curls, curlTyped, dashBefore } from '../store/curly';
import { classifyEditKind, createTextUndoStack, keepUndoStack, registerUndoStack, takeCarriedUndoStack, takeKeptUndoStack, unregisterUndoStack, type EditKind } from '../store/textUndo';
import { placeCaret } from '../store/hiddenMarksDom';
import { showPageTop, openCaret, revealCaret } from '../store/caretInView';
import { compositionDraft, planHost, runElementHtml, styleRun, writeWord, type CompositionDraft, type RunHtml, type StyledRun } from './freeWriteHost';
import { chunkedHtml, sealChunks } from './freeWriteChunks';
import { rowsPageKey, rowsVerticalKey, clearVerticalGoal } from '../store/rowsVertical';
import { CARET_PLACED } from '../store/caretPlaced';
import { useTabPlace } from '../store/tabPlace';
import { escapeTyped } from '../store/hiddenMarks';
import { copyPayload, pasteEdit, putOnClipboard, readEnvelope, WRIZO_MIME } from '../store/clipboardFormat';
import { readEscapes } from '../store/markRuns';
import { attachHiddenMarkEditing } from '../store/hiddenMarksEditing';
import type { StoryKind } from '../store/storyDocs';
import { detachRows, editorPlainText, mountRows, noteNativeEdit, readNativeEdit, refreshLens, revealRowsAtCaret, rowsFor, rowsSelectionEnds, selectFigureOfRow, setRowPaint, snapFigures, writeRows } from '../store/lineRows';
import { attachMarkControl } from './markControl';
import { markLoad, markPieces } from '../store/markState';
import { setFigureFileResolver } from '../store/figureFiles';
import { figureKeyRemoval, quietFigures } from '../store/figureDraw';
import { takeFigureDoor } from '../store/figureEdit';
import { setCell } from '../store/figureCell';
import { FigureCells } from './FigureCells';
import { pictureFilesOf } from '../store/figureAdd';
import { placePictures } from '../store/figurePlace';
import { fileUrl } from '../store/files';
import './chartElement';   // <wz-chart>, a chart drawn on the page
import { penField } from '../store/penHold';
import { breaksUnderDrawing, figureUnderDrawing } from '../store/inkRoom';
import type { Stroke } from '../types';

setFigureFileResolver(fileUrl);   // a picture's row draws from the file store (store/figureFiles.ts)

// CW2 — the reusable forward-only writing surface. Keyboard-only input on the
// DM1 Run model: typing appends, backspace walks a short runway and then locks;
// nothing is ever erased (struck runs stay visible, drop from derived prose).
// Renders runs as DOM (not a textarea), so caret/focus are manual. Standalone
// and unbound to QuickSprint — the onboarding gate and the journal page adopt
// this same component.
//
// The pen is NOT handled here: per the locked product decision the stylus is a
// pure overlay drawn on top of the text, never touching Runs. Run.struck is
// keyboard-only.

const KEEP_WRITING = 'keep writing — you can shape it later';

// Mode-parameterized writing surface (mode-aware editor brief). ONE surface, two
// behaviours selected by `mode`:
//   journal  — forward-only runway (strike, never delete) + IME; the saved text
//              is the clean derived prose. (Today's behaviour, as-is.)
//   drafting — free editing (the runway is OFF): a plain contenteditable seeded
//              with the clean text; onChange reports its live textContent. Switch
//              modes by remounting with the current clean text (parent keys by
//              mode), so prose carries across and the caret lands at the end.
//   revise   — ITEM 112-A (charter RS3). The SAME free-editing branch as
//              drafting, and deliberately NOT a third one: Revise is where the
//              writer works BACKWARDS through finished text, which is the
//              identical instrument Draft already needs, so it shares the code
//              rather than copying it.
//
//              THE CHARTER'S "the forward-only instrument does not mount in
//              Revise — not disabled, not configured off: absent" IS SATISFIED
//              BY THAT SHARING, STRUCTURALLY. On this branch the runway's
//              native listeners are never attached, the caret effect returns at
//              its first line, insertMarkerRef is nulled, and no run span is
//              ever rendered. Nothing is switched off here, because nothing was
//              ever switched on. `forwardLock` is journal-only and is not read
//              on this path at all.
//
//              What separates Revise from Draft lives in the HOSTS —
//              PageEditor's sliverContent (Revise's Desk drawer is empty until
//              112-C), its rail-format guard, and the Tutor's roster branch —
//              never in this file. That is the point: the surfaces differ in
//              what they PERMIT, not in how text is edited.
export type EditorMode = 'journal' | 'drafting' | 'revise';

interface Props {
  initialText: string;
  onChange: (derived: string) => void;
  mode?: EditorMode;
  onForward?: () => void;      // fired on a forward keystroke (e.g. ambient warmth, first-keystroke stamp)
  onFocus?: () => void;
  onBlur?: () => void;
  autoFocus?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;   // the id of a hint the host renders (A1: "Press Escape to leave the page")
  penColor?: string;           // Journal pen ink (sets text + caret colour); from the pen bar
  // AB2 S2 — the forward lock, exposed in Free Write's tool rail
  // (store/forwardLock.ts). Only meaningful in journal mode (the free-edit
  // modes — Draft and Revise — are always free-edit already, and never read
  // this at all). Default true matches today's shipped Free
  // Write behavior exactly: every backspace strikes via the existing runway.
  // false swaps to a REAL one-character erase (eraseTail) — still never a
  // select-then-replace, still never touches already-struck history.
  forwardLock?: boolean;
  style?: React.CSSProperties;
  // FX7 S2 — Free Write's own rail-driven marker insertion (Bold/Italic,
  // PageEditor.tsx's applyFreeWriteFormat). A plain ref escape hatch,
  // populated with THIS component's own `handleInput` below — the EXACT
  // function a real keystroke calls — so a rail click is genuinely
  // indistinguishable from typing those characters into the runway.
  // Deliberately NOT `document.execCommand('insertText', ...)`: found LIVE
  // (not assumed — this project's own "verify, don't assume" discipline)
  // that execCommand does NOT reliably fire a `beforeinput` event this
  // editor's own listener can intercept in this harness's own Chromium
  // build — it mutates the DOM directly instead, silently bypassing the
  // Run model entirely (contentRef/wordRef never learn about the inserted
  // text) — so the marker visibly appears for a moment, then the very NEXT
  // real keystroke's own re-render (built from the still-stale model)
  // silently wipes it. This ref sidesteps event dispatch altogether. Set
  // only outside the FREE-EDIT modes (Draft's own rail already has its own,
  // separate `applyRailFormat` mechanism, PageEditor.tsx; Revise ships no
  // rail-driven insertion at all this ticket — its Desk drawer is empty
  // until 112-C).
  insertMarkerRef?: React.MutableRefObject<((text: string) => void) | null>;
  // DICTATE (TUTOR-B): her spoken phrases go in as typed words do, through `handleTyped`, so a mark's own character in them is written as a character. Forward-only mode only, as the ref above.
  speakRef?: React.MutableRefObject<((text: string) => void) | null>;
  // WRITING-SURFACE S0 STEP 2 - Ctrl/Cmd+B/I/U in the free-edit branch call this, and the host routes it to the SAME formatter its
  // toolbar buttons use. Absent (Free Write, Revise, or any host with no styling tools) the keys are left alone.
  onFormatKey?: (action: FormatAction) => void;
  /** an empty Section that its preset calls Headline: her first words in it are set as one (reorg/sectionAskHere.ts) */
  headline?: boolean;
  /** Her Ctrl + Z or Ctrl + Y where the last thing done was a Replace or a Rename, not her typing (store/ownAct.ts): true when the page has seen to it. */
  onOwnStep?: (way: 'undo' | 'redo') => boolean;
  /** her drawing's strokes, where the Page has one: at the end of her words, Enter clears a drawing below them (store/inkRoom.ts) */
  inkStrokes?: () => readonly Stroke[] | undefined;
  // PAGE TEMPLATES - the Outline or Bibliography lens this page is drawn through (Draft and Revise only; the page's text is untouched). Written to the host element as
  // data-template: the Bibliography is pure CSS on it, the Outline's numbers are drawn by store/lineRows.ts applyOutlineLens on the ROWS. `onLensKey` is the host's door
  // for the lens's own keys (the Outline's Tab / Shift+Tab / Enter): it returns true when it handled the key and called preventDefault.
  lens?: 'outline' | 'bibliography' | StoryKind | null;
  // an in-world document's questions for its empty places, by place (store/storyDocs.ts); written to the host as data-q-*
  asks?: Readonly<Record<string, string>>;
  /** THE VERSE PAGE (store/verse.ts; Draft and Revise only): every fifth line wears its number in the margin. */
  verse?: boolean;
  /** A Page whose type is Poem: a phone's keyboard is asked not to capitalize (no capital is ever made for her). */
  poem?: boolean;
  onLensKey?: (e: KeyboardEvent) => boolean;
  // how many notes stand in the Sections before this page's, so its drawn numbers run on (store/noteMarks.ts); absent = none
  noteBase?: NoteBase;
  /** how many figures and tables the Sections above this one hold: this page's figure numbers run on from them (store/figureNumbers.ts) */
  figBase?: FigureBase;
  // THE INTAKE'S GATE (piece E; pages/Intake.tsx): forward-only mode only. `take` says how much of what is arriving may land; once `shut` is true nothing lands, nothing strikes and nothing composes;
  // `noPaste` makes paste and drop do nothing, her own copied words too. A host without it is unchanged.
  gate?: ForwardGate;
  /** HER MARKS (Marks tip 1): the Page's id when its highlights are drawn here (Draft and Revise); absent in Free Write, which shows none */
  marksId?: string;
}
export interface ForwardGate {
  take: (before: string, data: string) => string;
  shut: () => boolean;
  noPaste: boolean;
}

export const ForwardOnlyEditor = forwardRef<HTMLDivElement, Props>(function ForwardOnlyEditor(
  { noteBase, figBase, initialText, onChange, mode = 'journal', onForward, onFocus, onBlur, autoFocus, placeholder, ariaLabel, ariaDescribedBy, penColor, forwardLock = true, style, insertMarkerRef, speakRef, onFormatKey, headline, onOwnStep, inkStrokes, lens, asks, verse, poem, onLensKey, gate, marksId },
  ref,
) {
  // ITEM 112-A — the branch this flag selects is FREE-EDIT vs FORWARD-ONLY, and
  // now that two modes take the free-edit side it is named for the instrument
  // rather than for one of its callers. A RENAME, not a re-scope: every use
  // below is the same use it was, and Draft's behaviour is byte-identical.
  const freeEdit = mode === 'drafting' || mode === 'revise';
  // content (committed runs) + word (uncommitted active word) are the model.
  // Refs are the truth read by the input handlers (no stale closures); state
  // mirrors them for rendering. force() re-renders on a model change.
  // WRITING AT THE TIP (Free Write) GOES ABOVE HER NOTE TEXTS (Fable, Dec 25, 8:03): they are held apart while she writes and are said after her words, as they were
  const [held] = useState(() => { const h = freeEdit ? { words: initialText, tail: '' } : splitAboveNotes(initialText); return { ...h, noted: readNotes(h.tail).notes.map((x) => x.label) }; });
  const contentRef = useRef<Run[]>(seedContent(held.words));
  const wordRef = useRef('');
  const nudgeRef = useRef<string | null>(null);
  const bsRef = useRef(0);        // consecutive backspaces since the last forward key
  const noopRef = useRef(0);      // consecutive ineffective ("locked") backspaces
  const composingRef = useRef(false); // IME composition in progress (mobile soft keyboards)
  const skipCompEndRef = useRef(false); // ignore the stale compositionend a delete-abort triggers
  const draftRef = useRef<CompositionDraft | null>(null); // what the browser drew of a composition (freeWriteHost.ts)
  const writerMovedRef = useRef(false); // #33: the writer moved the caret (a press, a navigation key); cleared by the next insert, in handleInput
  const [, force] = useReducer((n: number) => n + 1, 0);

  const hostRef = useRef<HTMLDivElement | null>(null);
  useTabPlace(hostRef);   // Tab brings her back to her sentence, not to the start (Fable, Dec 26)
  // THE NOTES' NUMBERS (store/noteMarks.ts): filled in after every draw (a row redrawn or the whole page), before the screen paints; a page with no marks costs one look
  const noteBaseRef = useRef<NoteBase>({ fn: 0, en: 0 });
  noteBaseRef.current = noteBase ?? { fn: 0, en: 0 };
  useLayoutEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    printCites(node);
    numberNotes(node, noteBaseRef.current, held.noted);
    // only a change that brought or took a mark is counted again: a typed line without one costs a look at what changed, not at the page
    const holds = (n: Node) => n instanceof Element && (n.classList.contains('md-fn') || n.classList.contains('md-cite') || n.querySelector('.md-fn, .md-cite') !== null);
    // a page with no mark and no cite on it does no work here (a live list answers that without walking what changed)
    const marks = node.getElementsByClassName('md-fn'), cites = node.getElementsByClassName('md-cite');
    const seen = new MutationObserver((changes) => { if ((marks.length || cites.length) && changes.some((c) => Array.from(c.addedNodes).some(holds) || Array.from(c.removedNodes).some(holds))) { printCites(node); numberNotes(node, noteBaseRef.current, held.noted); } });
    seen.observe(node, { childList: true, subtree: true });
    return () => seen.disconnect();
  }, []);
  useLayoutEffect(() => { if (hostRef.current) numberNotes(hostRef.current, noteBaseRef.current, held.noted); }, [noteBase?.fn, noteBase?.en]);
  // THE FIGURES' NUMBERS (store/figureNumbers.ts, Fable's 9:42 pm order): an attribute on each caption, set after the page's words are set and after a row that holds a figure is drawn again; a page with no figure does no work here
  const figBaseRef = useRef<FigureBase>({ f: 0, t: 0 });
  figBaseRef.current = figBase ?? { f: 0, t: 0 };
  useLayoutEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    numberFigures(node, figBaseRef.current);
    const seen = new MutationObserver((changes) => { if (changes.some((c) => c.type === 'childList' && (Array.from(c.addedNodes).some(holdsFigure) || Array.from(c.removedNodes).some(holdsFigure)))) numberFigures(node, figBaseRef.current); });
    seen.observe(node, { childList: true, subtree: true });
    return () => seen.disconnect();
  }, []);
  useLayoutEffect(() => { if (hostRef.current) numberFigures(hostRef.current, figBaseRef.current); }, [figBase?.f, figBase?.t]);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onForwardRef = useRef(onForward);
  onForwardRef.current = onForward;
  const onFormatKeyRef = useRef(onFormatKey);
  onFormatKeyRef.current = onFormatKey;
  const headlineRef = useRef(headline); headlineRef.current = headline;
  const onOwnStepRef = useRef(onOwnStep);
  onOwnStepRef.current = onOwnStep;
  const inkStrokesRef = useRef(inkStrokes);
  inkStrokesRef.current = inkStrokes;
  const onLensKeyRef = useRef(onLensKey);
  onLensKeyRef.current = onLensKey;
  // AB2 S2 — the native listeners below attach once ([] deps), so a toggle
  // flipped mid-session (the rail's forward-lock switch) must reach
  // handleBackspace through a ref, not the closed-over prop value.
  const marksIdRef = useRef(marksId);
  marksIdRef.current = marksId;
  const forwardLockRef = useRef(forwardLock);
  forwardLockRef.current = forwardLock;

  const gateRef = useRef(gate);
  gateRef.current = gate;

  const emit = () => onChangeRef.current(derivedText(contentRef.current) + wordRef.current + held.tail);
  const changed = () => { force(); emit(); };

  // Any forward keystroke resets the backspace runway and clears the nudge.
  const resetRunway = () => {
    bsRef.current = 0;
    noopRef.current = 0;
    if (nudgeRef.current) { nudgeRef.current = null; }
  };

  const handleInput = (data: string) => {
    const door = gateRef.current;
    if (door) {
      if (door.shut()) return;
      data = door.take(derivedText(contentRef.current) + wordRef.current, data);
      if (!data) return;
    }
    writerMovedRef.current = false; // every way text enters (typed, composed, dictated, pasted) is the writer back at the tip: the re-anchor below applies again
    let c = contentRef.current;
    let w = wordRef.current;
    for (const ch of data) {
      if (isBoundary(ch)) { c = append(c, w + ch); w = ''; }
      else w += ch;
    }
    contentRef.current = c;
    wordRef.current = w;
    resetRunway();
    onForwardRef.current?.();
    changed();
  };

  // #147 - WIRE IN'S BOLD, ITALIC AND UNDERLINE, on a selection only (store/wireInFormat.ts): marks go into the words she selected, nothing is typed over, struck letters are left as they are, and the same words stay selected
  const pendingSel = useRef<{ s: number; e: number } | null>(null);
  const formatSelected = (action: FormatAction): boolean => {
    const host = hostRef.current;
    if (!host || composingRef.current) return false;
    const o = liveSelection(host);
    if (!o || o.s === o.e) return false;
    const content = wordRef.current ? append(contentRef.current, wordRef.current) : contentRef.current;
    const r = markSelection(content, o.s, o.e, action, applyFormat);
    if (!r) return false;
    contentRef.current = r.content;
    wordRef.current = '';
    pendingSel.current = { s: r.start, e: r.end };
    writerMovedRef.current = true;   // the selection is hers: the end-anchor leaves it (#33)
    changed();
    return true;
  };
  const formatRef = useRef(formatSelected);
  formatRef.current = formatSelected;

  // what the writer types, pastes or composes is literal: its formatting characters are escaped (escapeTyped); the rail's own insertion is a tool and calls handleInput directly [ForwardOnlyEditor §1]
  // CURLY QUOTES IN FREE WRITE (Fable, Dec 26): the character about to go in, curled; where it mends an opening mark ('90s, 'em) that mark is changed only inside the word she is still on
  const curlFree = (data: string): string => {
    if (data !== '"' && data !== "'" && !wordRef.current.includes('‘')) return data;
    const now = derivedText(contentRef.current) + wordRef.current, next = curlTyped(now + data, now.length);
    if (!next) return data;
    const from = now.length - wordRef.current.length;
    if (next.slice(0, from) === now.slice(0, from)) wordRef.current = next.slice(from, now.length);
    return next.slice(now.length);
  };
  const handleTyped = (data: string) => {
    if (!/[\\*_~#\->[\]]/.test(data)) { handleInput(data); return; }
    const now = derivedText(contentRef.current) + wordRef.current;
    handleInput(escapeTyped(data, now, now.length));
  };

  useEffect(() => {
    if (!speakRef) return;
    speakRef.current = freeEdit ? null : handleTyped;
    return () => { speakRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FX7 S2 — populate the rail's own insertion escape hatch (see this
  // file's own Props comment for the full "why not execCommand" writeup).
  // `handleInput` only ever touches refs/the stable `force` dispatch/ref-
  // held callbacks, so a closure captured once at mount stays correct
  // forever — no dependency on `mode`/`freeEdit` being current at CALL
  // time needed, only at mount (a free-edit mode never calls this ref at
  // all, PageEditor.tsx's own applyFreeWriteFormat guards on its own
  // `mode` state before ever touching it).
  useEffect(() => {
    if (!insertMarkerRef) return;
    insertMarkerRef.current = freeEdit ? null : handleInput;
    return () => { insertMarkerRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The revised forward-only runway — every backspace STRIKES (never deletes),
  // escalating with consecutive presses (typing resets via resetRunway):
  //   1 char · 2 char · 3 rest-of-word · 4 prev-word · 5 rest-of-sentence · 6+ locked.
  // The active word is flushed into the runs on the first press so all strikes
  // operate on committed content; struck runs stay visible but drop from derived.
  // AB2 S2 — forwardLock===false swaps this whole escalation for a real,
  // one-character erase (eraseTail): no runway, no lock, no nudge — a
  // backspace behaves like backspace, per the rail's explicit switch.
  const handleBackspace = () => {
    if (gateRef.current?.shut()) return;
    if (wordRef.current.length > 0) {
      contentRef.current = append(contentRef.current, wordRef.current);
      wordRef.current = '';
    }
    // a note's mark at the tip is one thing: one press takes it whole (store/noteMarks.ts)
    const mark = reorgFor(getTheme()) ? tipMark(derivedText(contentRef.current)) : 0;
    if (forwardLockRef.current === false) {
      contentRef.current = eraseTail(contentRef.current, mark || 1);
      changed();
      return;
    }
    bsRef.current += 1;
    const r = strikeStep(contentRef.current, bsRef.current, mark);
    if (r.changed) {
      contentRef.current = r.content;
      noopRef.current = 0;
      if (nudgeRef.current) nudgeRef.current = null;
    } else {
      noopRef.current += 1;
      if (noopRef.current >= 2) nudgeRef.current = KEEP_WRITING; // a couple of locked presses
    }
    changed();
  };

  // Native listeners (not React synthetic) so input is captured identically on
  // hardware and soft/tablet keyboards. We preventDefault and let React own the
  // rendered content — EXCEPT during IME composition, where the browser must own
  // the composing text (preventDefault there makes mobile-typed text vanish). At
  // compositionend what the browser drew is taken back (freeWriteHost.ts) and the
  // words are drawn from the model, once.
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    // DRAFTING — free editing. No forward-only interception (the browser owns the
    // contenteditable; cut/delete are allowed here — this is the revise mode). But
    // the Voice Wall still stands: Draft is a prose surface, so paste/drop of
    // foreign prose is blocked + whispered (copy-out stays free).
    // AB2 S0/S3 — the iA register: every input re-decorates the plain text into
    // dimmed-mark/live-effect spans (store/draftDecoration.ts), imperatively
    // (bypassing React's own re-render) so it stays perfectly in step with the
    // native DOM the browser just mutated, then restores the caret at the SAME
    // linear offset (decoration only wraps existing characters in <span>s — it
    // never changes the character count, so the pre-decoration offset is still
    // valid post-decoration). Guarded off mid-IME-composition (composing text
    // must stay browser-owned, exactly like the journal path below) and off
    // whenever the selection isn't inside the host (nothing to restore).
    if (freeEdit) {
      let composingDraft = false;
      // FX5 S7 — the em-dash autocorrect's own trigger flag: only genuinely
      // set when the JUST-PROCESSED edit was a plain typed space (checked at
      // beforeinput, before the DOM mutates), never on a delete/paste/IME
      // commit that happens to leave the caret sitting after an old,
      // already-settled "--word " sequence elsewhere in the text. Without
      // this guard, onInput's own trigger check would fire on ANY edit that
      // exposes a matching pattern at the caret — including one the writer
      // didn't just type (e.g. deleting forward text that had been un-
      // corrected earlier via Undo).
      let justTypedSpace = false;
      let justTypedOne = false;   // one character of hers just typed (not pasted, not composed): what a curly quote looks at
      // Reentrancy guard: applyEmDash's own execCommand fires a SECOND,
      // synchronous native 'input' event on `el` (confirmed — Chromium
      // dispatches input synchronously inside execCommand) — without this,
      // onInput would recurse into itself mid-substitution.
      let applyingEmDash = false;
      // FX6 S1 — the real, walkable undo/redo stack (store/textUndo.ts's
      // own header comment carries the full root-cause diagnosis — the
      // SAME per-keystroke innerHTML rewrite this file's own onInput does
      // below — the (a)-vs-(b) mechanism choice, the coalescing-granularity
      // reasoning, and how FX5 S7's own one-off `lastEmDash`/`revertEmDash`
      // shim folds into this — not repeated here). Registered on `el`
      // itself so PageEditor.tsx's applyRailFormat (a Bold/Italic rail
      // click, which lives OUTSIDE this closure, in the parent component)
      // can record an atomic step into the SAME stack a keystroke would.
      // #82: a mount that follows words arriving from another window takes the history PageEditor carried across (rebased through them) instead of starting an empty one
      const undoStack = takeCarriedUndoStack(initialText) ?? (marksId ? takeKeptUndoStack(marksId, initialText) : null) ?? createTextUndoStack({ text: initialText, caret: initialText.length });
      registerUndoStack(el, undoStack);
      const mk = marksId ? attachMarkControl(el, marksId, undoStack) : null;
      // Classified at beforeinput (before the DOM mutates — the SAME
      // discipline `justTypedSpace` above already uses), consumed by the
      // very next onInput call it precedes.
      let pendingKind: EditKind = 'atomic';
      // AB2 fix (post-build review) — see draftDecoration.ts's decorateEditorFor/
      // readEditorPlainText for the Chromium EOF-caret quirk this guards
      // against. Every write to el.innerHTML and every read of the live DOM
      // in this branch goes through those two shared helpers (also used by
      // PageEditor.tsx's rail format actions) so no path can drift back into
      // the unguarded bug.
      // TYPING-LATENCY (steps 2-5): on the page this rewrites only the rows that changed (store/lineRows.ts); a host with no rows
      // attached takes today's whole rewrite.
      const redecorate = (plain: string, caret: number | null) => {
        if (!writeRows(el, plain, caret)) decorateEditorFor(el, plain, caret, setPlainOffset);
        if (caret !== null) { placeCaret(el, caret); revealCaret(el); }   // #64: a caret the app places is brought into view
      };
      // A native edit is read from the rows it touched (lineRows.readNativeEdit); today's whole-page innerText read is the fallback.
      const readNative = (keepHint = false) => readNativeEdit(el, { keepHint }) ?? readEditorPlainText(el.innerText, getPlainOffset(el));
      // ITEM 211 — the hidden marks' editing rules: ONE controller (store/hiddenMarksEditing.ts), shared with the board card popup,
      // driving the pure rules in store/hiddenMarks.ts. PR #7 built it inline here; it moved, unchanged in behaviour, so the card could
      // have the same rules instead of a second copy.
      const plainNow = () => editorPlainText(el);
      const marks = attachHiddenMarkEditing({
        el,
        plainNow,
        busy: () => composingDraft || applyingEmDash,
        commit: (r, kind) => {
          undoStack.record({ text: r.text, caret: r.caret }, kind);
          onChangeRef.current(r.text);
          mk?.afterInput();   // a paste of her own markup brings back the highlights her last cut took
          onForwardRef.current?.();
          redecorate(r.text, r.caret);
        },
      });
      // A HEADLINE'S FIRST WORDS (a blogger's walk; Fable, Dec 26): in a preset's empty Headline Section they are set as Heading 1, so her Page, its count and every file have them as one. They close as their OWN step first, so ONE Undo
      // gives them back plain (the list's own order, below), and Paragraph does. Only words that begin an empty Section.
      const asHeadline = (plain: string, caret: number): { text: string; caret: number } | null => {
        if (!headlineRef.current || !plain.trim() || undoStack.peek().text.trim() || /^\s*#{1,3} /.test(plain)) return null;
        const at = plain.length - plain.trimStart().length, text = applyFormat(plain, at, at, 'h1').text;
        return text === plain ? null : { text, caret: caret + text.length - plain.length };
      };
      const onInput = () => {
        if (applyingEmDash) return; // the substitution's own synthetic input event — already handled below
        let kind = pendingKind;
        let { plain, caret } = readNative(composingDraft);
        let repaired = false;
        if (!composingDraft) {
          const wasRange = marks.pendingWasRange();
          const r = marks.repairInput(plain);
          if (r) { plain = r.text; caret = r.caret; repaired = true; }
          if (wasRange) kind = 'atomic';
        }
        if (repaired) redecorate(plain, caret);
        onChangeRef.current(plain);
        mk?.afterInput();
        onForwardRef.current?.();
        if (composingDraft) return; // FX6 S1 — composed text records as ONE atomic step, at compositionend below
        // FX5 S7 — the em dash (Word convention): "--word " -> "—word ",
        // via a SEPARATE execCommand substitution (store/emDash.ts) so
        // undo reverts it as its own step, distinct from the keystroke
        // that triggered it.
        const trigger = justTypedSpace ? findEmDashTrigger(plain, caret) : null;
        const spaced = justTypedSpace;
        justTypedSpace = false;
        if (trigger) {
          applyingEmDash = true;
          const { applied } = applyEmDash(el, trigger.start, trigger.end);
          applyingEmDash = false;
          if (applied) {
            // FX6 S1 — the em-dash shim, folded into the real stack: the
            // word+space just typed closes as its OWN 'boundary' step
            // first (`plain`/`caret` here are the PRE-substitution text —
            // hyphens intact, trailing space included), then the
            // substitution itself records as a SEPARATE 'atomic' step on
            // top — always its own isolated group, so ONE Ctrl/Cmd+Z
            // reverts JUST the dash (back to `plain`, hyphens + space
            // intact), never a bigger chunk of the preceding typing, and
            // never a double-undo seam (see store/textUndo.ts's own header
            // comment for the full reasoning).
            undoStack.record({ text: plain, caret }, 'boundary');
            const after = bareDash(readNative().plain, trigger.start);
            onChangeRef.current(after.text);
            // FX5 S7 — found live, not assumed: execCommand('insertText',
            // ...) collapses the selection to right after the INSERTED em
            // dash — the untouched trailing space that triggered this (and
            // anything typed after it, for a fast typist) still sits AFTER
            // that point, unaffected by the substitution, so reading the
            // DOM's own post-command caret here would silently leave the
            // caret one-or-more characters short of where the writer's own
            // typing actually was, and the very next keystroke would land
            // mid-word instead of appending. The correct target is
            // computable directly from the ORIGINAL (pre-substitution)
            // caret: the hyphen run (trigger.end - trigger.start chars)
            // collapsed to exactly one em-dash character, so the original
            // caret simply shifts left by (hyphen count - 1).
            const afterCaret = caret - (trigger.end - trigger.start) + 1 - after.cut;
            undoStack.record({ text: after.text, caret: afterCaret, own: true }, 'atomic');
            redecorate(after.text, afterCaret);
            return;
          }
        }
        // N-1 (numbered lists): "1." or "1)" and the space just typed, at the start of a line, becomes the list's marker. The typed characters close as their OWN step first and the marker records on top, so ONE Undo gives her "1. " back
        // (the em dash's own order, above). Only here, in the Draft editor: Free Write is forward-only and never rewrites what she wrote, and a script is another editor.
        const started = spaced ? startList(plain, caret) : null;
        if (started) {
          undoStack.record({ text: plain, caret }, 'boundary');
          onChangeRef.current(started.text);
          onForwardRef.current?.();
          undoStack.record({ text: started.text, caret: started.start, own: true }, 'atomic');
          redecorate(started.text, started.start);
          return;
        }
        // CURLY QUOTES (Fable, Dec 26): as the em dash is done, her straight mark closes as its own step and the curly one records on top, so one Ctrl+Z gives the straight one back, and it stays
        const curled = justTypedOne && curls() && caret ? curlTyped(plain, caret - 1) : null;
        justTypedOne = false;
        const head = asHeadline(curled ?? plain, caret);
        if (curled) {
          undoStack.record({ text: plain, caret }, 'boundary');
          onChangeRef.current(curled);
          undoStack.record({ text: curled, caret, own: true }, 'atomic');
          const dashed = !head ? dashBefore(curled, caret! - 1) : null;   // "But I--" closed: the dash too, a step of its own
          if (dashed) { onChangeRef.current(dashed.text); undoStack.record({ text: dashed.text, caret: caret! - dashed.cut, own: true }, 'atomic'); redecorate(dashed.text, caret! - dashed.cut); return; }
          if (head) { onChangeRef.current(head.text); undoStack.record({ ...head, own: true }, 'atomic'); redecorate(head.text, head.caret); return; }
          redecorate(curled, caret);
          return;
        }
        if (head) { undoStack.record({ text: plain, caret }, 'boundary'); onChangeRef.current(head.text); undoStack.record({ ...head, own: true }, 'atomic'); redecorate(head.text, head.caret); return; }
        undoStack.record({ text: plain, caret }, kind);
        redecorate(plain, caret);
      };
      // FX6 S1 — the real undo/redo keybindings: Ctrl/Cmd+Z (undo),
      // Ctrl/Cmd+Shift+Z or Ctrl+Y (redo, both conventions honored — the
      // brief's own "Shift+Z or Ctrl+Y for redo"). Always preventDefault on
      // a recognized combo (even when the stack has nothing to do): native
      // undo is confirmed non-functional on this editor anyway (this
      // file's own header comment / store/textUndo.ts), so there is no
      // native behavior worth falling through to, and always owning the
      // keystroke keeps the mechanism's behavior fully predictable. Mid-
      // composition is left alone (isComposing) — an IME candidate window
      // may use these same keys for its own navigation.
      const onUndoRedoKeyDraft = (e: KeyboardEvent) => {
        if (e.isComposing) return;
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        const key = e.key.toLowerCase();
        const wantsUndo = key === 'z' && !e.shiftKey;
        const wantsRedo = (key === 'z' && e.shiftKey) || key === 'y';
        if (!wantsUndo && !wantsRedo) return;
        e.preventDefault();
        if (onOwnStepRef.current?.(wantsUndo ? 'undo' : 'redo')) return;
        const snap = wantsUndo ? undoStack.undo() : undoStack.redo();
        if (!snap) return;
        if (wantsUndo) dashTakenBack(snap.text, snap.caret);
        marks.reset();
        onChangeRef.current(snap.text);
        mk?.afterStep(snap);
        redecorate(snap.text, snap.caret);
        window.dispatchEvent(new CustomEvent('wz-track-refresh'));   // no input event comes of an Undo: Track Changes' signs and list, which read her words at a pause, are told (reorg/TrackChanges.tsx)
      };
      // WRITING-SURFACE S0 STEP 2 - Ctrl/Cmd+B/I/U: only where the host supplied a formatter, and always owning the keystroke
      // then (so the browser's own contenteditable bold never runs and gets discarded by the next redecorate).
      const onFormatKeyDraft = (e: KeyboardEvent) => {
        const fmt = onFormatKeyRef.current;
        if (!fmt) return;
        const action = formatShortcutAction(e);
        if (!action) return;
        e.preventDefault();
        fmt(action);
      };
      // VW Slice 4 — own ink passes silently: simply don't preventDefault, and
      // the browser's native paste/drop proceeds (Draft owns its contenteditable).
      const onBeforeInputDraft = (e: InputEvent) => {
        const it = e.inputType || '';
        // FX5 S7 — the ONLY signal `onInput` trusts for "did the writer just
        // type a space": captured here, at beforeinput, before the DOM
        // mutates, so a delete/paste/IME-commit can never masquerade as one.
        justTypedSpace = it === 'insertText' && e.data === ' ';
        justTypedOne = it === 'insertText' && e.data?.length === 1;
        // TYPING-LATENCY: the lines this native edit can touch, captured before the DOM mutates (the input handler reads only those rows)
        noteNativeEdit(el);
        // FX6 S1 — classify the upcoming edit for the undo stack, the SAME
        // "capture before the DOM mutates" discipline as `justTypedSpace`
        // (store/textUndo.ts's own classifyEditKind — shared with
        // BoardEditor.tsx's BoardCardPopup so the two surfaces can't drift).
        pendingKind = classifyEditKind(it, e.data ?? null);
        mk?.noteInput(it);
        // ITEM 211 — copy and paste stay exactly as they were (rule 5), and IME composition stays native: neither is rebuilt.
        marks.beforeInput(e);
        if (it === 'insertFromPaste' || it === 'insertFromDrop') {
          if (shadowAllows(extractIncomingText(e))) return;
          e.preventDefault(); notePasteBlocked();
          return;
        }
      };
      // AB2 fix (post-build review) — Enter is intercepted at KEYDOWN with a
      // manual Range/Text-node insertion, replacing the original beforeinput
      // + execCommand('insertText', '\n') approach, which the harness's own
      // typeKeys driving proved BROKEN: Chrome's execCommand('insertText',
      // ...) does NOT insert a literal '\n' text character — it treats an
      // embedded newline as a paragraph command and splits in a
      // `<div><br></div>`, exactly the block-splitting the original comment
      // here said it was avoiding. The fix inserts a genuine single-
      // character Text node via the Range API (never a `<div>`), keeps the
      // caret INSIDE that text node before reading it back, then replicates
      // onInput's own redecorate pass manually (a Range mutation fires no
      // native 'input' event, the same reason onCompEndDraft below does its
      // own inline pass) — going through the same readEditorPlainText/
      // decorateEditorFor guard path as onInput, since this is exactly the
      // trailing-newline-at-EOF case that guard exists for. Composing (IME)
      // is left alone so an Enter that commits a composition candidate
      // isn't hijacked. keydown-level
      // preventDefault (not beforeinput) mirrors ScriptEditor.tsx's own
      // proven Enter-handling pattern elsewhere in this codebase.
      // N-1: Enter makes the next item (or ends the list on an empty one), Tab and Shift+Tab move the numbered lines a level. A key that is not on a numbered line is not this one's and goes on to do what it did.
      const onListKeyDraft = (e: KeyboardEvent): boolean => {
        if (e.isComposing || composingDraft || applyingEmDash || e.ctrlKey || e.metaKey || e.altKey) return false;
        const enter = e.key === 'Enter' && !e.shiftKey;
        if (!enter && e.key !== 'Tab') return false;
        const o = getSelectionOffsets(el);
        if (!o) return false;
        const text = plainNow();
        const s0 = Math.min(o.start, text.length), e0 = Math.min(o.end, text.length);
        const r = enter ? enterInList(text, s0, e0) : shiftList(text, s0, e0, e.shiftKey);
        if (!r) return false;
        e.preventDefault();
        marks.reset();
        undoStack.record({ text: r.text, caret: r.start }, enter ? 'boundary' : 'atomic');
        onChangeRef.current(r.text);
        onForwardRef.current?.();
        redecorate(r.text, r.start);
        if (r.end !== r.start) setSelectionOffsets(el, r.start, r.end);
        return true;
      };
      // HER WORDS NEVER GO UNDER THE NOTE TEXTS (Fable, Dec 25, 8:03; reorg/footnotes.ts): Enter on a note's line, or a letter on an empty line under the notes, opens her line above them
      const drawnNotes = el.getElementsByClassName('md-note');   // a live list: a page with no note line costs a key nothing
      const aboveNotes = (under: boolean): boolean => {
        if (!drawnNotes.length || composingDraft || applyingEmDash) return false;
        const o = getSelectionOffsets(el);
        if (!o) return false;
        const text = plainNow(), r = lineAboveNotes(text, Math.min(o.start, o.end, text.length), under);
        if (!r) return false;
        marks.reset();
        undoStack.record({ text: r.text, caret: r.caret }, 'boundary');
        onChangeRef.current(r.text);
        redecorate(r.text, r.caret);
        return true;
      };
      // HER OWN ENTER MAKES THE ROOM UNDER HER DRAWING (Fable, Dec 26, 3:30; store/inkRoom.ts). One Backspace straight after, or Ctrl+Z, takes the whole step back to the line right under her words, and
      // Enter is an ordinary Enter from then until she draws again.
      let took: { after: string; back: string; caret: number } | null = null, declined = '';
      const drawnSig = (): string => { const s = inkStrokesRef.current?.() ?? [], p = s.length ? s[s.length - 1].points[0] : null; return p ? `${s.length}:${p.x}:${p.y}` : ''; };
      const drawingKey = (e: KeyboardEvent): boolean => {
        if (e.isComposing || composingDraft || applyingEmDash) return false;
        const bare = !e.ctrlKey && !e.metaKey && !e.altKey;
        if (took) {
          const undoKey = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z';
          const there = getSelectionOffsets(el);
          if ((undoKey || (bare && e.key === 'Backspace' && there?.start === took.caret && there.end === took.caret)) && plainNow() === took.after) {
            const back = took.back;
            took = null; declined = drawnSig();
            if (undoKey) return false;   // the stack steps back to it by itself
            e.preventDefault();
            marks.reset();
            undoStack.record({ text: back, caret: back.length }, 'atomic');
            onChangeRef.current(back);
            redecorate(back, back.length);
            return true;
          }
          if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Meta') took = null;
        }
        if (!bare || e.shiftKey || e.key !== 'Enter' || !inkStrokesRef.current) return false;
        const o = getSelectionOffsets(el), strokes = inkStrokesRef.current();
        if (!o || o.start !== o.end || !strokes?.length || drawnSig() === declined) return false;
        const text = plainNow(), at = Math.min(o.start, text.length), n = breaksUnderDrawing(el, strokes, text, at);
        if (!n) return false;
        const step = (breaks: number) => ({ text: text.slice(0, at) + '\n'.repeat(breaks) + text.slice(at), caret: at + breaks });
        const one = step(1), all = step(n);
        e.preventDefault();
        marks.reset();
        undoStack.record(one, 'boundary');   // Ctrl+Z comes back to here: the line right under her words
        undoStack.record(all, 'boundary');
        onChangeRef.current(all.text);
        onForwardRef.current?.();
        redecorate(all.text, all.caret);
        took = { after: all.text, back: one.text, caret: all.caret };
        return true;
      };
      const onKeyDownDraft = (e: KeyboardEvent) => {
        // the lens's own keys (Tab, Shift+Tab, Enter) come first and once; a handled key is the lens's and nothing after it sees it (otherwise one Enter is done twice) [ForwardOnlyEditor §2]
        if (onLensKeyRef.current?.(e)) { e.stopImmediatePropagation(); return; }
        if (!e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey) {
          if (e.key === 'Enter' && aboveNotes(false)) { e.preventDefault(); e.stopImmediatePropagation(); onForwardRef.current?.(); return; }
          if (e.key.length === 1) aboveNotes(true);   // the letter itself is left to the browser, at the caret set here
        }
        if (onListKeyDraft(e)) { e.stopImmediatePropagation(); return; }
        if (drawingKey(e)) { e.stopImmediatePropagation(); return; }
        // ITEM 211 — a raw newline inside a styled run would leave each line one unpaired, visible mark, so the text is computed
        // (store/hiddenMarks.ts enterAt): the run closes before the newline and opens again after it. Recorded as a 'boundary' step
        // (FX6 S1: Enter completes a line the way a typed space completes a word).
        marks.enter(e);
      };
      // ITEM 211 rules 2 and 3 — the arrows move by visible characters, and Backspace and Delete never take a lone hidden mark.
      const onMarkKeyDraft = (e: KeyboardEvent) => { marks.markKey(e); };
      // #65 - Up from a row's first line into a wrapped row above lands on that row's LAST line (the browser enters an inline-block row at its first); #62 - a run of Up and Down keeps its column, and Down leaves an empty row
      const onUpKeyDraft = (e: KeyboardEvent) => {
        if (e.key === 'Home' && (e.ctrlKey || e.metaKey) && !e.shiftKey) requestAnimationFrame(() => showPageTop(el));   // the browser stops at her first line: the Page's own top was cut
        if (rowsPageKey(el, e)) return;
        rowsVerticalKey(el, e);
      };
      const onVerticalRunEnd = () => { clearVerticalGoal(el); };
      // TYPED-LITERAL: a composition's committed text is typed text too - captured at its start, escaped at its end
      const onCompStartDraft = () => { noteNativeEdit(el); marks.reset(); marks.noteComposition(); composingDraft = true; };
      const onCompEndDraft = (e?: Event) => {
        composingDraft = false;
        let { plain, caret } = readNative();
        const lit = marks.repairInput(plain);
        if (lit) { plain = lit.text; caret = lit.caret; }
        // FX6 S1 — an IME-composed insertion is one atomic undo step (no
        // per-candidate-update recording happens above — onInput returns
        // early while composingDraft is true, so the stack's own `current`
        // stays exactly where it was before composition began).
        const said = (e as CompositionEvent | undefined)?.data ?? '';
        const curled = curls() && caret && /["']$/.test(said) ? curlTyped(plain, caret - 1) : null;
        const head = asHeadline(curled ?? plain, caret);
        undoStack.record({ text: plain, caret }, 'atomic');
        onChangeRef.current(plain);
        if (curled) { onChangeRef.current(curled); undoStack.record({ text: curled, caret: caret!, own: true }, 'atomic'); if (!head) { redecorate(curled, caret); return; } }
        if (head) { onChangeRef.current(head.text); undoStack.record({ ...head, own: true }, 'atomic'); redecorate(head.text, head.caret); return; }
        redecorate(plain, caret);
      };
      const blockPaste = (e: Event) => {
        // IN-APP-COPY-FORMAT: own ink passes the wall; Wrizo's own markup is then pasted when its envelope can be trusted
        if (shadowAllows(extractIncomingText(e))) { if (e.type === 'paste') { if (extractIncomingText(e).includes('\n')) aboveNotes(false); mk?.noteInput('insertFromPaste'); marks.paste(e as ClipboardEvent); } return; }   // lines pasted into a note go above the notes
        e.preventDefault(); notePasteBlocked();
      };
      // REVEAL-ON-CLICK — the page surface had NO caret-move reveal at all:
      // `redecorate` ran from onInput and from the mount effect below, and
      // from nowhere else. Clicking into a bold run therefore did nothing,
      // which is the founder-visible half of this ticket. The guards live in
      // revealAtCaret (draftDecoration.ts) so both surfaces share one rule;
      // what belongs HERE is only what this closure knows — that composing
      // text and an in-flight em-dash substitution are not the writer's yet,
      // the same two conditions onInput checks before it trusts the DOM.
      // ITEM 211 rule 1 — the same signal snaps a collapsed caret off the hidden marks (and a click keeps the side of a run's closing
      // marks it landed on): the controller owns it, and its own pointer listeners.
      let lastCaret: number | null = null;   // where her caret last stood on the page (the Figures tab's acts are made there)
      const onSelectionReveal = () => {
        if (composingDraft || applyingEmDash) return;
        marks.selectionChange();
        if (rowsFor(el)) { snapFigures(el); const e = rowsSelectionEnds(el); if (e) { lastCaret = e.focus; caretStood(el, e.anchor, e.focus); } }   // a figure is one closed block: the caret and the ends of a selection stay off its lines (store/figureDraw.ts)
        // the rows re-decorate only the row the caret left and the row it entered; today's whole-page reveal never runs over rows
        if (rowsFor(el)) revealRowsAtCaret(el);
        else revealAtCaret(el, getPlainOffset, setPlainOffset);
      };
      // A FIGURE LEAVES AS ONE (Fable's brief, tip 1): Backspace right below it, Delete right above it, or either with it selected takes all its lines and one line break, as one step of Undo. A press on it takes it whole.
      const onFigureKeyDraft = (e: KeyboardEvent) => {
        if ((e.key !== 'Backspace' && e.key !== 'Delete') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || composingDraft || applyingEmDash) return;
        const ends = rowsSelectionEnds(el);
        if (!ends) return;
        const r = figureKeyRemoval(plainNow(), ends.anchor, ends.focus, e.key);
        if (!r) return;
        e.preventDefault(); e.stopImmediatePropagation();   // the hidden marks' own Backspace (marks.markKey) would take one more character from the words as they now stand
        undoStack.record({ text: r.text, caret: r.caret }, 'atomic');
        onChangeRef.current(r.text);
        mk?.afterInput();
        onForwardRef.current?.();
        redecorate(r.text, r.caret);
      };
      // The Figures tab's door (store/figureEdit.ts): its acts change the words as one step, wherever her caret was last (the tab's own fields hold the focus while she types in them)
      const giveBackDoor = takeFigureDoor((make, kind) => {
        if (composingDraft || applyingEmDash) return false;
        const ends = rowsSelectionEnds(el);
        if (ends) lastCaret = ends.focus;
        const now = plainNow();
        const made = make(now, Math.min(lastCaret ?? now.length, now.length));
        if (!made || made.text === now) return false;
        const r = figureUnderDrawing(el, inkStrokesRef.current?.() ?? [], now, made);   // a figure made at the end of her words goes under her drawing
        undoStack.record({ text: r.text, caret: r.caret }, kind);
        onChangeRef.current(r.text);
        mk?.afterInput();
        // no `onForward`: that is a key of hers (it sets the page to writing, and the menu dissolves with it); a tool's act is not
        redecorate(r.text, document.activeElement === el ? r.caret : null);
        lastCaret = r.caret;
        return true;
      });
      // A PICTURE FILE dropped or pasted on the page is a figure (tip 2): her own act, and it takes the Photo Card's path and limits (store/figureAdd.ts). Words on the clipboard come first; anything but a picture file is the wall's, as before.
      const onPictureFile = (e: Event) => {
        const data = e.type === 'paste' ? (e as ClipboardEvent).clipboardData : (e as DragEvent).dataTransfer;
        if (e.defaultPrevented || !data || data.types.includes('text/plain') || (e.type === 'drop' && !data.types.includes('Files'))) return;
        const files = pictureFilesOf(data);
        if (files.length === 0) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.type === 'drop') {   // the picture goes where it was dropped
          const d = e as DragEvent, at = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint?.(d.clientX, d.clientY);
          if (at && el.contains(at.startContainer)) { getSelection()?.setBaseAndExtent(at.startContainer, at.startOffset, at.startContainer, at.startOffset); const ends = rowsSelectionEnds(el); if (ends) lastCaret = ends.focus; }
        }
        void placePictures(files);
      };
      const onFigurePress = (e: MouseEvent) => {
        const row = e.target instanceof Element ? e.target.closest<HTMLElement>('.wz-row') : null;   // a figure's row, whichever of its parts took the press
        if (row && !row.querySelector('.md-fig')) return;
        if (row && selectFigureOfRow(el, row)) {
          e.preventDefault(); el.focus({ preventScroll: true });
          const td = e.target instanceof Element ? e.target.closest<HTMLElement>('.md-fig-td') : null;   // a press on a cell of a table: that cell is typed in where it stands (components/FigureCells.tsx)
          const head = td?.closest<HTMLElement>('.md-fig-head.md-fig-table'), tr = td?.closest<HTMLElement>('.md-fig-tr');
          if (td && head && tr) {
            const r = [...head.querySelectorAll('.md-fig-tr')].indexOf(tr) - 1, c = [...tr.querySelectorAll(':scope > .md-fig-td')].indexOf(td);
            if (r >= -1 && c >= 0) setCell({ nth: [...el.querySelectorAll('.md-fig-head.md-fig-table')].indexOf(head), r, c, editing: true });
          } else setCell(null);
          const chart = row.querySelector<HTMLElement>('.md-fig-head.md-fig-chart');   // and a press on a chart (Figures tip 4)
          if (chart) window.dispatchEvent(new CustomEvent('wz-chart-pressed', { detail: { nth: [...el.querySelectorAll('.md-fig-head.md-fig-chart')].indexOf(chart) } }));
          const pic = row.querySelector<HTMLElement>('.md-fig-picture[data-file]');   // a press on a picture opens its tools in the Figures tab, when it is on the screen
          if (pic) { const id = pic.dataset.file as string, same = [...el.querySelectorAll<HTMLElement>('.md-fig-picture[data-file]')].filter((x) => x.dataset.file === id); window.dispatchEvent(new CustomEvent('wz-figure-pressed', { detail: { id, nth: same.indexOf(pic) } })); }
        }
      };
      document.addEventListener('selectionchange', onSelectionReveal);
      el.addEventListener('keydown', onFigureKeyDraft);
      el.addEventListener('mousedown', onFigurePress);
      el.addEventListener('input', onInput);
      el.addEventListener('beforeinput', onBeforeInputDraft as EventListener);
      el.addEventListener('keydown', onKeyDownDraft);
      el.addEventListener('keydown', onUndoRedoKeyDraft);
      el.addEventListener('keydown', onFormatKeyDraft);
      el.addEventListener('keydown', onMarkKeyDraft);
      el.addEventListener('keydown', onUpKeyDraft);
      el.addEventListener('pointerdown', onVerticalRunEnd);
      el.addEventListener('blur', onVerticalRunEnd);
      el.addEventListener('compositionstart', onCompStartDraft);
      el.addEventListener('compositionend', onCompEndDraft);
      el.addEventListener('paste', onPictureFile);
      el.addEventListener('drop', onPictureFile);
      el.addEventListener('paste', blockPaste);
      el.addEventListener('drop', blockPaste);
      return () => {
        el.removeEventListener('paste', onPictureFile);
        el.removeEventListener('drop', onPictureFile);
        document.removeEventListener('selectionchange', onSelectionReveal);
        el.removeEventListener('keydown', onFigureKeyDraft);
        el.removeEventListener('mousedown', onFigurePress);
        marks.detach();
        el.removeEventListener('input', onInput);
        el.removeEventListener('beforeinput', onBeforeInputDraft as EventListener);
        el.removeEventListener('keydown', onKeyDownDraft);
        el.removeEventListener('keydown', onUndoRedoKeyDraft);
        el.removeEventListener('keydown', onFormatKeyDraft);
        el.removeEventListener('keydown', onMarkKeyDraft);
        el.removeEventListener('keydown', onUpKeyDraft);
        el.removeEventListener('pointerdown', onVerticalRunEnd);
        el.removeEventListener('blur', onVerticalRunEnd);
        el.removeEventListener('compositionstart', onCompStartDraft);
        el.removeEventListener('compositionend', onCompEndDraft);
        el.removeEventListener('paste', blockPaste);
        el.removeEventListener('drop', blockPaste);
        giveBackDoor();
        mk?.detach();
        if (marksIdRef.current) keepUndoStack(marksIdRef.current, undoStack);   // her undo goes with her: through Revise, and to another Page and back (store/textUndo.ts)
        unregisterUndoStack(el);
      };
    }

    const draft = compositionDraft(el);
    draftRef.current = draft;
    const onBeforeInput = (e: InputEvent) => {
      const it = e.inputType || '';
      // Backspace/delete ALWAYS strikes — even mid-composition. Mobile keyboards
      // "recompose" a word when you backspace into it; if we hand those deletes to
      // the browser (the composition path) the first letters get ERASED instead of
      // struck. So intercept deletes first: abort the (re)composition (its draft is
      // taken back) and strike from our model. Safari's deleteCompositionText is not one of them (SAF-1): it is a step of the composition itself, on
      // the way to insertFromComposition, so it goes to the IME below like the rest.
      if (it.startsWith('delete') && !it.includes('Composition')) {
        e.preventDefault();
        if (it.toLowerCase().includes('forward')) return; // no forward erasure
        if (composingRef.current || e.isComposing) skipCompEndRef.current = true;
        composingRef.current = false;
        draft.undo(true);
        handleBackspace();
        return;
      }
      // Inserts: hand off to the IME while composing (so typing/autocorrect work).
      if (composingRef.current || e.isComposing || it === 'insertCompositionText') { draft.before(); return; }
      e.preventDefault();
      if (it === 'insertFromPaste' || it === 'insertFromDrop') {
        if (gateRef.current?.noPaste) return;
        // VW Slice 4 — own ink: route through the SAME append path typed input
        // uses (forward-only's law holds — text still enters at the runway tip).
        const text = extractIncomingText(e);
        if (shadowAllows(text)) { handleTyped(text); return; }
        notePasteBlocked();
        return;
      }
      if (it.startsWith('insert')) {
        const data = e.data ?? ((it === 'insertParagraph' || it === 'insertLineBreak') ? '\n' : '');
        if (data) handleTyped(it === 'insertText' && data.length === 1 && curls() ? curlFree(data) : data);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return; // don't intercept keys mid-composition
      // #147, #149: in Wire In, Free Write and Sprint Ctrl/Cmd+B/I/U mark the selected words (and the browser's own bold never runs here, selection or none)
      if ((e.ctrlKey || e.metaKey) && getWriteQuiet()) { const mark = formatShortcutAction(e); if (mark) { e.preventDefault(); formatRef.current(mark); return; } }
      // Hardware keyboard backspace fires keydown; preventDefault here stops the
      // native edit, so beforeinput won't also fire (no double). Soft keyboards
      // that skip keydown are caught by the beforeinput delete branch above.
      if (e.key === 'Backspace') { e.preventDefault(); handleBackspace(); }
    };
    const onInput = () => draft.after();
    const onCompStart = () => { composingRef.current = true; skipCompEndRef.current = false; draft.forget(); }; // a NEW composition is not the one a delete stopped (that one may never send its end)
    const onCompEnd = (e: CompositionEvent) => {
      composingRef.current = false;
      draft.undo(!e.data); // the browser's copy of the words goes; the model draws them
      if (skipCompEndRef.current) { skipCompEndRef.current = false; return; } // a delete aborted this composition
      const data = e.data || '';
      if (data) handleTyped(data); // commit the finalized text
    };
    const block = (e: Event) => e.preventDefault(); // cut: block (removes committed text). Copy-out is NOT blocked.
    // copy-out writes the derived text's characters and markup; struck letters are history, not prose, so they are left out [ForwardOnlyEditor §3]
    const onCopyFree = (e: ClipboardEvent) => {
      if (!e.clipboardData) return;
      const o = liveSelection(el);
      if (!o || o.s === o.e) return;
      e.preventDefault();
      putOnClipboard(e.clipboardData, copyPayload(derivedText(contentRef.current) + wordRef.current, o.s, o.e));
    };
    // Paste + drop are the foreign-voice wall — block AND whisper (belt-and-
    // suspenders alongside the beforeinput branch, for any browser that fires the
    // event without a beforeinput). The once-per-session gate dedups. Own ink
    // (VW Slice 4) still must preventDefault here — this surface's rendering is
    // fully model-owned (Run state -> innerHTML), so even an allowed paste is
    // routed through handleInput rather than a native DOM mutation.
    const blockPaste = (e: Event) => {
      e.preventDefault();
      if (gateRef.current?.noPaste) return;
      const text = extractIncomingText(e);
      if (shadowAllows(text)) {
        // IN-APP-COPY-FORMAT: Wrizo's own markup, when its envelope can be trusted, enters at the runway's tip like any typed text
        const fragment = e.type === 'paste' ? readEnvelope((e as ClipboardEvent).clipboardData?.getData(WRIZO_MIME), text) : null;
        if (fragment !== null) {
          const now = derivedText(contentRef.current) + wordRef.current;
          const r = pasteEdit(now, now.length, now.length, fragment, text);
          if (r.formatted && r.text.startsWith(now)) { handleInput(r.text.slice(now.length)); return; }
        }
        handleTyped(text);
        return;
      }
      notePasteBlocked();
    };

    el.addEventListener('beforeinput', onBeforeInput as EventListener);
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('input', onInput);
    el.addEventListener('compositionstart', onCompStart);
    el.addEventListener('compositionend', onCompEnd as EventListener);
    el.addEventListener('paste', blockPaste);
    el.addEventListener('drop', blockPaste);
    el.addEventListener('cut', block);
    el.addEventListener('copy', onCopyFree);
    // #147: the selection bar's press (flux3/FluxSelectionBar.tsx)
    const onBarFormat = (e: Event) => { const action = (e as CustomEvent<{ action?: FormatAction }>).detail?.action; if (action && getWriteQuiet()) formatRef.current(action); };
    window.addEventListener(WIRE_FORMAT_EVENT, onBarFormat);
    return () => {
      window.removeEventListener(WIRE_FORMAT_EVENT, onBarFormat);
      el.removeEventListener('copy', onCopyFree);
      el.removeEventListener('beforeinput', onBeforeInput as EventListener);
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('input', onInput);
      el.removeEventListener('compositionstart', onCompStart);
      el.removeEventListener('compositionend', onCompEnd as EventListener);
      el.removeEventListener('paste', blockPaste);
      el.removeEventListener('drop', blockPaste);
      el.removeEventListener('cut', block);
    };
    // handlers read refs only, so a once-attached listener stays correct
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pen discipline: the stylus is inert on this non-Journal surface - a capture-phase pen-only preventDefault plus touch-action:none and the handwriting opt-out; finger, mouse and keyboard are never intercepted [ForwardOnlyEditor §4]
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const unfield = penField(el);   // touch-action, by who touches (store/penHold.ts)
    el.setAttribute('handwriting', 'false');
    const neutralizePen = (e: PointerEvent) => {
      if (e.pointerType !== 'pen') return; // finger / mouse fall through, byte-identical
      e.preventDefault();
      e.stopPropagation();
    };
    const opts = { passive: false, capture: true } as const;
    el.addEventListener('pointerdown', neutralizePen, opts);
    el.addEventListener('pointermove', neutralizePen, opts);
    el.addEventListener('pointerup', neutralizePen, opts);
    return () => {
      unfield();
      el.removeEventListener('pointerdown', neutralizePen, opts);
      el.removeEventListener('pointermove', neutralizePen, opts);
      el.removeEventListener('pointerup', neutralizePen, opts);
    };
  }, []);

  // Autofocus on mount (A8) — and emit the seed once so the host's draftText is
  // in sync from the first paint.
  useEffect(() => {
    if (autoFocus) hostRef.current?.focus();
    // Drafting mounts (incl. a mode switch) land the caret at the end of the
    // carried-over prose, once. Journal's per-render effect handles its caret.
    // AB2 fix (post-build review) — routed through decorateEditorFor rather
    // than a bare selectNodeContents/collapse(false): if the carried-over
    // prose itself ends with '\n' (e.g. a page whose stored text ends in a
    // blank line), collapsing straight to the container's end lands the
    // caret in exactly the trailing-newline-at-EOF state the Chromium quirk
    // (see draftDecoration.ts) corrupts on the very next keystroke.
    // TYPING-LATENCY (step 2): the page's free-edit surface is built as ROWS, one per line (store/lineRows.ts). The caret lands as
    // decorateEditorFor landed it: after the EOF guard when the text ends in a newline (no focus move, as before), else through
    // setCaretOffset (which focuses).
    if (freeEdit) {
      const el = hostRef.current;
      if (el) {
        if (marksId) { markLoad(marksId, initialText); setRowPaint(el, (start, len) => markPieces(marksId, start, len)); }
        const parts = splitAboveNotes(initialText), here = parts.tail ? parts.words.length : initialText.length;   // she opens at the end of her words, above her note texts, never inside the last one
        mountRows(el, initialText, here);
        if (initialText.slice(0, here).endsWith('\n')) placeCaret(el, here);
        else { setPlainOffset(el, here, { preventScroll: true }); openCaret(el); }   // the page opens on a whole line: the browser's own caret scroll cut the first line of a page that only just overflows (store/caretInView.ts)
      }
    }
    emit();
    const mounted = hostRef.current;
    return () => { if (mounted) { setRowPaint(mounted, null); detachRows(mounted); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PAGE TEMPLATES - a page's template can change under a mounted editor (the picker): draw or clear the Outline's numbers now.
  useEffect(() => { const h = hostRef.current; if (h) refreshLens(h); }, [lens]);
  useEffect(() => { const h = hostRef.current; if (h) refreshLens(h); }, [verse]);   // the verse page's numbers, switched under a mounted editor

  // the re-anchor below leaves a caret the writer just moved (a press, a navigation or select-all key) where they put it, until the next insert clears the note [ForwardOnlyEditor §5]
  useEffect(() => {
    const el = hostRef.current;
    if (!el || freeEdit) return;
    const NAV = new Set(['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    const onPress = () => { writerMovedRef.current = true; };
    const onKey = (e: KeyboardEvent) => {
      if (NAV.has(e.key) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a')) writerMovedRef.current = true;
    };
    el.addEventListener('pointerdown', onPress);
    el.addEventListener('keydown', onKey);
    // #117: a caret the APP places (the way-back restore) is as much a placed caret as one she moved: the host's own end-anchor must leave it where it is until the next insert, or any render after the restore's last re-assert puts it back at the end
    el.addEventListener(CARET_PLACED, onPress);
    return () => {
      el.removeEventListener('pointerdown', onPress);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener(CARET_PLACED, onPress);
    };
  }, [freeEdit]);

  // Keep the browser's (invisible) caret at the end after every re-render.
  // React replaces the rendered text nodes on each change, which would otherwise
  // invalidate the selection and stop the next keystroke from firing input.
  // Forward-only ⇒ the insertion point is always the end. No deps: runs after
  // every render (cheap; only acts while the host is focused).
  useEffect(() => {
    const el = hostRef.current;
    if (!el || document.activeElement !== el) return;
    if (freeEdit) return;             // free-edit (Draft, Revise): the browser owns the caret
    if (composingRef.current) return; // never move the caret mid-composition
    // Empty surface: trust the browser's own focus caret (forcing a selection
    // into the empty/placeholder-only host parks it in a non-editable spot and
    // suppresses input). Only re-anchor once there's real content to land on.
    if (contentRef.current.length === 0 && wordRef.current.length === 0) return;
    const sel = window.getSelection();
    if (!sel) return;
    // #33: the writer moved the caret and it is still a valid one inside the host - leave it
    if (writerMovedRef.current && sel.rangeCount > 0 && sel.anchorNode && sel.anchorNode.isConnected && el.contains(sel.anchorNode)) return;
    // Collapse to the end of the host (the live insertion point). The only
    // non-flow children (placeholder, nudge) are absolutely positioned and
    // rendered BEFORE the runs, so the last in-flow node is always the editable
    // word — keeping this a valid caret/insertion point. The caret stands INSIDE the word span, after its text node (writeWord), so a letter moves nothing:
    // when it is already there it is not placed again, and those who listen for it are told, as placing it told them (the drawn caret, the way back, the page breaks).
    const word = el.lastElementChild && el.lastElementChild.classList.contains('fo-word') ? el.lastElementChild : null;
    const tip = word ?? el;
    if (sel.isCollapsed && sel.anchorNode === tip && sel.anchorOffset === tip.childNodes.length) { setTimeout(() => document.dispatchEvent(new Event('selectionchange')), 0); return; }
    const range = document.createRange();
    range.selectNodeContents(tip);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
  });

  const setRefs = (node: HTMLDivElement | null) => {
    hostRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
  };

  const content = contentRef.current;
  const word = wordRef.current;
  const nudge = nudgeRef.current;
  // the hint never covers text: on the framed prose page it is portalled onto the page's foot (or just below the writing line when zoomed); measured before paint [ForwardOnlyEditor §6]
  const [nudgePlace, setNudgePlace] = useState<{ host: HTMLElement; top: number; left: number; right: number } | null>(null);
  useLayoutEffect(() => {
    const page = nudge ? (hostRef.current?.closest('.desk-frame-stage--prose .mode-page') as HTMLElement | null) : null;
    if (!nudge || !page || !hostRef.current) { setNudgePlace(null); return; }
    const host = hostRef.current;
    const place = () => {
      const pr = page.getBoundingClientRect();
      const scale = page.offsetWidth > 0 ? pr.width / page.offsetWidth : 1;
      const cs = getComputedStyle(page);
      const padB = parseFloat(cs.paddingBottom) || 0;
      const left = parseFloat(cs.paddingLeft) || 0; const right = parseFloat(cs.paddingRight) || 0;
      const zoomed = page.closest('.mode-pagecol')?.getAttribute('data-zoom') === 'true';
      let top: number;
      if (zoomed) {
        const rg = document.createRange(); rg.selectNodeContents(host);
        const bottom = [...rg.getClientRects()].filter((q) => q.height >= 4).reduce((m, q) => Math.max(m, q.bottom), pr.top);
        // + the page's own scroll: the page frame clips and can be scrolled by the browser bringing the writing line into view (33 px in polish10-hint's Flux and Machina reads); the hint is its child and rides that scroll, so without it the hint stood a scroll's width above the line
        top = (bottom - pr.top) / scale + page.scrollTop + 6;
      } else {
        top = page.offsetHeight - padB / 2 - 10;   // the foot: centred in the page's bottom margin (the hint is one ~20px line)
      }
      // unchanged = no render: the hint is re-read while it shows, and most reads find the line where it was
      setNudgePlace((was) => (was && was.host === page && Math.abs(was.top - top) < 0.5 && was.left === left && was.right === right ? was : { host: page, top, left, right }));
    };
    place();
    // THE LINE MOVES AFTER THE HINT IS PLACED (polish10-hint, Flux H1; Fable, Nov 20: "the Flux hint re-places below the line once it settles"): the Typewriter measures its
    // start offset again a moment after a page opens, and in Flux that moves the text by tens of pixels under a hint placed once. The hint follows the line for as long as it shows.
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    ro?.observe(page); ro?.observe(host);
    const poll = window.setInterval(place, 120);
    return () => { ro?.disconnect(); window.clearInterval(poll); };
  }, [nudge]);
  const isEmpty = content.length === 0 && word.length === 0;

  // Render the editable content via innerHTML (not React child spans). A composition's
  // draft is taken back at compositionend (freeWriteHost.ts); React skips
  // the update entirely when the html string is unchanged (so an unrelated parent
  // re-render mid-composition can't clobber the composing text). When empty the
  // host has no children, so the browser can place a caret. Placeholder + nudge
  // are overlays in the wrapper, never inside the editable.
  // Drafting seeds the host with the carried-over clean text as plain content and
  // then lets the browser own it (the html below is stable across re-renders, so
  // React never re-sets innerHTML and never clobbers the free edits — the native
  // 'input' listener below re-decorates imperatively on every keystroke instead,
  // AB2 S0/S3's iA register). Journal renders its runs (struck spans stay
  // visible, drop from derived).
  // TYPING-LATENCY: the free-edit first paint, built ONCE per initialText. It sat in the render body, so every keystroke's re-render
  // rebuilt the whole page's decorated string (the profile's 'redecorate: string build', 4.5 / 10 ms at 20k / 50k) for React to compare
  // and discard - the page itself is written by the rows (store/lineRows.ts), never by this string after mount.
  const freeHtml = useMemo(() => (freeEdit ? decorateMarkdownForCard(initialText, null) : ''), [freeEdit, initialText]);
  // THE RUNS' HTML AS PARTS (bug #110 / #101): each committed run's inner html and whether it is struck; the committed string is these, wrapped and joined. Kept as parts so a word added at the end of the last run can be
  // appended to the host (freeWriteHost.ts) instead of the whole page being written again.
  // each unstruck run's finished lines keep their html (freeWriteHost.ts styleRun): a committed word restyles the line she is on, not the page
  const styled = useRef<StyledRun[]>([]);
  const runsHtml = useMemo<RunHtml[]>(() => {
    if (freeEdit || content.length === 0) return [];
    const key = lineStyleKey();
    return content.map((run, i) => {
      if (run.struck) return { struck: true, inner: typedHtml(run.text) };
      const s = styleRun(styled.current[i], run.text, key, (line) => decorateLineForCard(line, null));
      styled.current[i] = s;
      return { struck: false, inner: quietFigures(run.text, s.html) };   // a figure in Free Write is one quiet line (store/figureDraw.ts)
    });
  }, [freeEdit, content]);
  const committedHtml = useMemo(() => runsHtml.map(runElementHtml).join(''), [runsHtml]);
  const html = freeEdit
    // ITEM 122 — first paint collapses its markers too, with a NULL caret:
    // nothing is adjacent to nothing before the writer has placed one, and a
    // first paint that showed syntax and then hid it on the first keystroke
    // would read as a flicker rather than a register.
    ? freeHtml
    : isEmpty
      ? ''
      // WRITING-SURFACE S0 STEP 1 - Free Write RENDERS what the writer has stored (bold, headings, bullets, quotes, alignment),
      // through the same decorator Draft and Revise use. Rendering only: forward-only editing, the runway and the tools are
      // untouched. A STRUCK run is history, not prose, so it stays a plain struck span and a mark pair cannot reach across it;
      // an unstruck run is decorated with a null caret (the runway owns the caret, so nothing is ever revealed here). The
      // `.fo-run` wrapper is kept, so a reader of its textContent still gets every character.
      // FREE WRITE PER-KEY (Fable Nov 19: #85's remainder): the committed runs' html is built when the runs CHANGE (a committed word, a strike), not on every letter, and the host's html holds an EMPTY word span: a letter writes only that span (the layout effect below), so the page's own nodes are never replaced by a letter. At 50 000 words a letter cost ~49 ms (the whole editable replaced, then the caret put back over it) against ~16 ms at 500.
      : `${committedHtml}<span class="fo-word"></span>`;
  // #70: a page whose last character is a newline (Enter just pressed) draws no line for it, so the caret stayed at the end of the line above until the next letter; the guard (Draft's own) gives that line a character to hold the caret
  // Free Write's html as it was at the mount: React sets the host from it once (a change to it would make React write the whole host); every later change is the effect above
  // (reset while the page is free-edit, so a switch back to Free Write hands React the html of THAT render, not one from the mount)
  const firstHtml = useRef<string | null>(null);
  // A LONG PAGE'S HOST, whole (components/freeWriteChunks.ts): her finished lines in chunks. Asked only when the host is written whole, never at a letter
  const longPage = (): string => `${chunkedHtml(runsHtml)}<span class="fo-word"></span>`;
  if (freeEdit) firstHtml.current = null;
  else if (firstHtml.current === null) firstHtml.current = isEmpty ? html : longPage();
  // whether the host holds the active word's span: a page that mounts EMPTY has html '' (no span), and React is never handed another, so the first letter has nowhere to land until the host is written (the rework of #110: the first word read back empty)
  const spanOnHost = useRef(false);
  const wordHtml = word === '' && content[content.length - 1]?.text.endsWith('\n') ? `<span class="md-eof-guard" aria-hidden="true">${EOF_GUARD}</span>` : typedHtml(word);
  const wordWritten = useRef<{ el: Element | null; html: string }>({ el: null, html: '' });
  // FREE WRITE'S HOST IS WRITTEN HERE, not by React after the first paint (bug #110 / #101): React is handed the mount's html once and never sets the host again; this effect puts a change on the page. A word added at the end of the
  // last run, or a run added after unchanged ones, is APPENDED (planHost): the page's nodes and their layout stay, so a Space or an Enter no longer rewrites 254 KB at 50,000 words and re-anchors the caret over it. Anything
  // else (a strike, an edit in the middle, an empty page) writes the whole host as it always did.
  const writtenRuns = useRef<RunHtml[] | null>(null);
  useLayoutEffect(() => {
    if (freeEdit) { writtenRuns.current = null; return; }
    const host = hostRef.current;
    if (!host) return;
    if (writtenRuns.current === null) { writtenRuns.current = runsHtml; spanOnHost.current = html !== ''; return; }   // the first paint was React's, from the same html
    // the page was born empty and has its first letter (or run): the host is written once, whole, so the word span exists for the letter to land in
    if (!spanOnHost.current && !isEmpty) { host.innerHTML = longPage(); writtenRuns.current = runsHtml; spanOnHost.current = true; return; }
    if (writtenRuns.current === runsHtml) return;   // a LETTER: the committed runs are the very array already on the page (the word span is the other effect's); nothing here costs it a read (Chat 1's box turn: letters +2.6 ms at 20k, +4.8 ms at 50k with the first form)
    const plan = isEmpty ? { kind: 'full' as const } : planHost(writtenRuns.current, runsHtml);
    const wordEl = host.lastElementChild && host.lastElementChild.classList.contains('fo-word') ? host.lastElementChild : null;
    const lastRunEl = wordEl && wordEl.previousElementSibling && wordEl.previousElementSibling.classList.contains('fo-run') ? wordEl.previousElementSibling : null;
    if (plan.kind === 'same') { writtenRuns.current = runsHtml; return; }
    if (plan.kind === 'tail' && wordEl && lastRunEl) { lastRunEl.insertAdjacentHTML('beforeend', plan.suffix); writtenRuns.current = runsHtml; return; }
    if (plan.kind === 'newrun' && wordEl) { wordEl.insertAdjacentHTML('beforebegin', runElementHtml(plan.run)); writtenRuns.current = runsHtml; return; }
    host.innerHTML = isEmpty ? html : longPage();
    writtenRuns.current = runsHtml;
    spanOnHost.current = html !== '';
  });
  // a gate that has just shut: the host is written once from the model, so a half-composed draft the browser was drawing cannot stay on the Page
  const shut = gate?.shut() ?? false;
  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!shut || !host || freeEdit) return;
    draftRef.current?.forget(); // the host is written whole: nothing noted of the old one is undone on it
    host.innerHTML = `${chunkedHtml(runsHtml)}<span class="fo-word">${wordHtml}</span>`;
    wordWritten.current = { el: host.lastElementChild, html: wordHtml };
  }, [shut]);   // eslint-disable-line react-hooks/exhaustive-deps
  // #147: after a mark the page is written again; the same words are selected once it is
  useLayoutEffect(() => {
    const want = pendingSel.current;
    const host = hostRef.current;
    if (!want || !host || freeEdit) return;
    pendingSel.current = null;
    selectDerived(host, want.s, want.e);
  });
  // the active word's span is written here, only when its html (or the span itself, after the host's html was set again) changed: the same "React skips an unchanged string" rule the whole-host string had, for an unrelated parent re-render mid-composition
  useLayoutEffect(() => {
    if (freeEdit) return;
    const host = hostRef.current;
    const el = host && host.lastElementChild && host.lastElementChild.classList.contains('fo-word') ? host.lastElementChild : null;
    if (!el) { wordWritten.current = { el: null, html: '' }; return; }
    if (wordWritten.current.el === el && wordWritten.current.html === wordHtml) return;
    writeWord(el, wordHtml);
    wordWritten.current = { el, html: wordHtml };
  });

  // AT HER PAUSE, NEVER IN A KEY: lines she has added since make another chunk (only what followed the last one is written again; her words are not one letter different)
  useEffect(() => {
    if (freeEdit) return undefined;
    const timer = window.setTimeout(() => {
      const host = hostRef.current, last = host?.lastElementChild;
      if (!host || composingRef.current || !last || !last.classList.contains('fo-word')) return;
      const sel = window.getSelection(), at = sel?.anchorNode ?? null;
      // a caret she put in the last lines herself is left where it is until she writes on
      if (at && at !== host && host.contains(at) && !last.contains(at) && !(at instanceof Element ? at : at.parentElement)?.closest('.fo-chunk')) return;
      sealChunks(host, last, runsHtml);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [freeEdit, runsHtml, wordHtml]);

  return (
    <div className="forward-only-editor-wrap" style={{ position: 'relative', display: 'flex', flexDirection: 'column', ...style }}>
      <div
        ref={setRefs}
        className="forward-only-editor"
        data-template={lens ?? undefined}
        {...Object.fromEntries(Object.entries(asks ?? {}).map(([place, q]) => [`data-q-${place}`, q]))}
        data-verse-numbers={verse ? 'on' : undefined}
        data-verse-turn={poem ? '' : undefined}
        autoCapitalize={poem ? 'off' : undefined}
        contentEditable={!shut}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel ?? 'Writing surface'}
        // the browser's spelling squiggle in Revise only: in Free Write and Draft it would nag generative writing [ForwardOnlyEditor §7]
        aria-describedby={ariaDescribedBy}
        spellCheck={mode === 'revise'}
        onFocus={onFocus}
        onBlur={onBlur}
        style={{ flex: 1, minHeight: 0, outline: 'none', whiteSpace: 'pre-wrap', cursor: 'text', ...(penColor ? { color: penColor, caretColor: penColor } : null) }}
        dangerouslySetInnerHTML={{ __html: freeEdit ? html : (firstHtml.current ?? '') }}
      />
      <FigureCells editorRef={hostRef} />
      {isEmpty && placeholder && (
        <div className="fo-placeholder" aria-hidden="true">{placeholder}</div>
      )}
      {nudge && (nudgePlace
        ? createPortal(<div className="fo-nudge fo-nudge--page" aria-live="polite" style={{ top: nudgePlace.top, left: nudgePlace.left, right: nudgePlace.right }}>{nudge}</div>, nudgePlace.host)
        : <div className="fo-nudge" aria-live="polite">{nudge}</div>
      )}
    </div>
  );
});

function escHtml(s: string): string {
  return s.replace(/[&<>]/g, c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
}

// TYPED-LITERAL: a struck run and the word still being typed show the writer's characters as typed - an escape's backslash is hidden
// there as it is in a live run (the word in progress drew it raw, so `*on` read `\*on` until the space)
// IN-APP-COPY-FORMAT: Free Write's selection as offsets into its DERIVED text (runs, then the word in progress): every text node counts
// except a struck run's (and the EOF guard character). The page renders each unstruck run's characters exactly once, in order, so the
// count is the derived offset.
function liveSelection(el: HTMLElement): { s: number; e: number } | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const R = sel.getRangeAt(0);
  if (!el.contains(R.startContainer) || !el.contains(R.endContainer)) return null;
  // characters of `t` before the boundary point (node, offset): all of them when the point is past the node, none when it is before
  const upTo = (t: Text, node: Node, offset: number): number => {
    if (node === t) return offset;
    const p = document.createRange();
    p.setStart(node, offset);
    return p.comparePoint(t, 0) >= 0 ? 0 : t.data.length;
  };
  const live = (t: Text, n: number) => n - (t.data.slice(0, n).split(EOF_GUARD).length - 1);
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let s = 0;
  let e = 0;
  let n: Node | null;
  while ((n = w.nextNode())) {
    const t = n as Text;
    if (t.parentElement && t.parentElement.closest('.fo-struck')) continue;
    s += live(t, upTo(t, R.startContainer, R.startOffset));
    e += live(t, upTo(t, R.endContainer, R.endOffset));
  }
  return { s, e };
}

// select [s, e) counted as liveSelection counts: struck letters and the end-of-file guard are not counted
function selectDerived(el: HTMLElement, s: number, e: number): void {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const at: { node: Text; offset: number }[] = [];
  let seen = 0;
  let want = s;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n as Text;
    if (t.parentElement && t.parentElement.closest('.fo-struck')) continue;
    for (let i = 0; i <= t.data.length; i += 1) {
      if (at.length < 2 && seen === want && (at.length === 1 || i < t.data.length)) { at.push({ node: t, offset: i }); want = e; }
      if (i < t.data.length && t.data[i] !== EOF_GUARD) seen += 1;
    }
  }
  const sel = window.getSelection();
  if (!sel || at.length < 2) return;
  const r = document.createRange();
  r.setStart(at[0].node, at[0].offset);
  r.setEnd(at[1].node, at[1].offset);
  sel.removeAllRanges();
  sel.addRange(r);
}

function typedHtml(text: string): string {
  const esc = readEscapes(text);
  if (!esc.length) return escHtml(text);
  let out = '';
  let from = 0;
  for (const x of esc) { out += escHtml(text.slice(from, x)) + '<span class="md-mark md-mark-hidden md-escape">\\</span>'; from = x + 1; }
  return out + escHtml(text.slice(from));
}
