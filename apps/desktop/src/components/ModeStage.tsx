import { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { setFlourishOff, useFlourish } from '../store/flourish';
import type { ReactNode, RefObject } from 'react';
import type { EditorMode } from './ForwardOnlyEditor';
import { DrawerNote } from './DrawerNote';
import { useChromeDissolve, LIVE_FADE_REFS } from './useChromeDissolve';
import { useWritingSettings, setWritingSettings } from '../store/writingSettings';
import type { ProgressMetric, FadeDepth, ProgressStyle } from '../store/writingSettings';
// FLUX WIRE IN (Fable, Nov 12 6:50 pm) - a mount point only: in Flux a page's free-writing mode is Wire In, the Corridor (src/flux3/FluxJackedIn.tsx); no flag, and in no other theme anything mounts
import { fluxJackMode } from '../flux3/jackIn';
import { FluxJackedIn } from '../flux3/FluxJackedIn';
import { WriteQuiet } from './WriteQuiet';
import { useReorgTop } from '../reorg/useReorg';
import { useDeskLexicon } from '../store/deskLexicon';
import { useAssistResponse } from '../store/aiAssist';
import { ChromeHandle } from './WritingShell';
import { useTypewriterFade, CONTAINER_HOLD_BAND } from './useTypewriterFade';
import { AmbientGlow, MilestoneBar, ProgressBar, useGoalProgress, WORD_GOAL, TIME_GOAL_MS } from './WritingIncentives';
import type { Milestones } from '../store/milestones';
import { useTheme, setTheme, getTheme, type ThemeId } from '../store/theme';
import { getTurnSound } from '../store/pageTurnSound';
import { playPageTurn } from '../store/pageTurnPlay';
import { useLexicon } from '../store/themeLexicon';
import { useThemePrefs, setThemePrefs, usePageTone, type PageTone } from '../store/themePrefs';
import { useAmbianceDial, setAmbianceDial } from '../store/ambianceDial';
import { FirstRunVeil } from './FirstRunGate';
import { usePageDress, dressVars } from '../store/pageDress';
import { setCaretOffset } from '../store/caretOffset';
import { isArbor2 } from '../arbor2/flag';   // ARBOR v2 mockup r7: the dark page's pen inks (below), only under ?arbor2=1
import { editorPlainText, rowsFor, rowsOffsetOf } from '../store/lineRows';
import { useZoomEntry } from './useZoomEntry';
import { ZOOM_ANCHOR, ZOOM_START } from '../store/pageScale';
import { usePageBreaks } from './usePageBreaks';
import { PageCount } from './PageCount';
import { useRunningSheet } from './useRunningSheet';
import { getPageBreaks, subscribePageBreaks } from '../store/pageBreaks';
import { Seg } from './settings/Seg';
import { progressOptions, PageToneRow } from './settings/rows';
export { Seg } from './settings/Seg';   // Sliver and ThemePicker import it from here

const ASSIST_INTRO_KEY = 'wrizo-assist-introduced';      // first pop-out fired (once)
const ASSIST_COLLAPSED_KEY = 'wrizo-assist-collapsed';   // persisted panel state

// Mode-aware editor (Phase 2-3) — the writing studio chrome around the editor,
// built to the prototype (apps/desktop/scratch/wrizo-modes-hybrid.html):
//
//   • left rail   — capture (Journal) / tools (Drafting) FRAMES (stub panels)
//   • right rail  — AI: SEALED in Journal, OPEN elsewhere; drawer-open animation
//                   when leaving Journal ("a tool brought onto the desk")
//   • format/pen bar — working B/I/U/list/indent in Drafting; 3 inks in Journal
//   • glow + progress — ambient ember tied to progress (eased); the bar stays
//                   visible while writing, the glow blooms as the chrome dissolves
//   • settings gear — Progress / Fade depth / Top bar / Typewriter (persisted)
//   • typewriter fade — history scrolls up and fades through a top gradient as the
//                   writer moves down the draft; the active line holds at ~62%.
//
// The editor is passed in as a render-prop child so it stays owned by the host
// (QuickSprint): ModeStage hands it `noteWrite` (drives the dissolve) and the
// current pen ink. The dissolve engine also drives WritingSession, so the global
// header recedes in step; `onDissolveChange` lets the host fade its own top bar.

// AB2 S2 — exported so PageEditor.tsx (the framed host) can seed the
// sliver's (CD1: components/Sliver.tsx, formerly ToolRail) ink swatch list
// with the SAME three inks, when it lifts pen-color into a controlled prop
// below (the pen bar itself retires from the frame; its palette does not
// change).
export const PEN_INKS = ['#1a0f06', '#b8231f', '#1f4fb8']; // black-brown, red, blue

// PEN_INKS suits a light page; on Flux's dark page each swatch keeps its hue and lightens to clear 7:1 (the default reuses --ink-on-paper) [ModeStage §1]
const PEN_INKS_FLUX_DARK: Record<string, string> = {
  '#1a0f06': '#E8F6FA',
  '#b8231f': '#FF9088',
  '#1f4fb8': '#8AB4FF',
};

// on Flux light the default swatch is Flux's own --ink-on-paper [ModeStage §2]
const PEN_INKS_FLUX_LIGHT: Record<string, string> = {
  '#1a0f06': '#042632',
};

// on Machina the default swatch is var(--ink-on-paper), so it follows a cast switch with no JS; red and blue lighten on the dark page; display only - the stored swatch stays the hex [ModeStage §3]
const PEN_DEFAULT_INK = '#1a0f06';
const PEN_INKS_MACHINA_DARK: Record<string, string> = {
  '#b8231f': '#FF9088',
  '#1f4fb8': '#8AB4FF',
};

function effectivePenInk(ink: string, theme: ThemeId, pageTone: PageTone): string {
  if (theme === 'machina') {
    if (ink === PEN_DEFAULT_INK) return 'var(--ink-on-paper)';
    return pageTone === 'dark' ? (PEN_INKS_MACHINA_DARK[ink] ?? ink) : ink;
  }
  // ARBOR v2 MOCKUP r7 (spec §2d, Fable Oct 31; flag-only): Arbor's dark page (the existing Page: Dark) is #1A1510, where the default walnut
  // swatch would vanish - the same gap Flux's and Machina's dark pages closed: the default swatch becomes the page's own ink (var(--ink-on-paper),
  // #EFE4CB, 14.35:1) and red and blue take Machina's lightened pair (8.2 / 8.6:1 on #1A1510). Display-only: the stored swatch is still the hex.
  // Off the flag, and on Arbor's light page, nothing changes.
  if (theme === 'plateau' && pageTone === 'dark' && isArbor2()) {
    if (ink === PEN_DEFAULT_INK) return 'var(--ink-on-paper)';
    return PEN_INKS_MACHINA_DARK[ink] ?? ink;
  }
  // NOMAD (Dec 2; found by its first frames: the walnut pen is black on the night ground): her words are the page's own ink, var(--ink-on-paper), in both rooms (Nomad's page tone is its room's,
  // nomad/room.ts); red and blue lighten on the night ground as on Machina's dark page. Display-only: the stored swatch is still the hex.
  if (theme === 'nomad' || theme === 'volant') {   // (Fugue by night has the same dark page)
    if (ink === PEN_DEFAULT_INK) return 'var(--ink-on-paper)';
    return pageTone === 'dark' ? (PEN_INKS_MACHINA_DARK[ink] ?? ink) : ink;
  }
  if (theme !== 'flux') return ink;
  if (pageTone === 'dark') return PEN_INKS_FLUX_DARK[ink] ?? ink;
  return PEN_INKS_FLUX_LIGHT[ink] ?? ink;
}

// ARBOR v2 MOCKUP r22 (Fable, Nov 8, ruling 1; flag-only): under Typewriter's zoom Arbor's page is bare and the words sit on the ROOM, so the
// pen's ink follows the room, not the Page setting: each swatch becomes a variable the zoomed page sets per room (styles/arbor-v2.css) - the
// default the room's page ink, red and blue the pair for that ground. CSS, so it follows the room as the room changes. Display-only: the
// stored swatch is still the hex. A swatch not in the set (null) keeps effectivePenInk. Off the zoom, and off the flag, nothing changes.
// (Nick's correction, Nov 8: page-less Typewriter is night only - by day the zoomed page keeps its paper and these variables carry the values the
// pen had before r22, set per Page setting in styles/arbor-v2.css)
const ARBOR2_TW_INK: Record<string, string> = { '#1a0f06': 'var(--arbor2-tw-ink, var(--ink-on-paper))', '#b8231f': 'var(--arbor2-tw-red, #b8231f)', '#1f4fb8': 'var(--arbor2-tw-blue, #1f4fb8)' };
const arbor2TypewriterInk = (ink: string): string | null => ARBOR2_TW_INK[ink.toLowerCase()] ?? null;

interface RailDef { heading: string; items: string[]; ai: 'sealed' | 'open'; tools: 'pen' | 'format'; }
const RAILS: Record<EditorMode, RailDef> = {
  journal:  { heading: 'capture', items: ['Spark deck', 'Fragments', 'Send → Drawer'], ai: 'sealed', tools: 'pen' },
  // "Pages" is intentionally NOT here (B5): the one pages door is ProjectHome,
  // reached via the Pages⟷Plan toggle — the SECTIONS stub was a duplicate.
  drafting: { heading: 'sections', items: ['Structure', 'Notes & Worldbuilding', 'Find'], ai: 'open', tools: 'format' },
  // RAILS is total over EditorMode and indexed unguarded; Revise's empty `items` is deliberate, and `tools: 'format'` keeps the pen ink away from Revise [ModeStage §4]
  revise: { heading: 'revise', items: [], ai: 'open', tools: 'format' },
};

interface Props {
  mode: EditorMode;
  words: number;
  surfaceRef?: React.RefObject<HTMLDivElement>; // J5 ambient warmth target (the page)
  focused?: boolean;                            // editor focus → page glow
  pageTitle?: string;
  onDissolveChange?: (dissolved: boolean) => void;
  // TH2 — the celebrate-summon rule (canon §10): fires once per lap
  // completion so the host can override its OWN bottom bar's fade for
  // ~2.5s. Cross-theme (lands behind the Fade pref, so Plateau gains it
  // too) but only Flux's sprint bar actually surges visually — see
  // WritingIncentives.tsx Slice 2.
  onCelebrate?: () => void;
  soundOn?: boolean;              // ambient sound bed state (host owns it); absent → no mic shown
  onToggleSound?: () => void;     // toggling shows the mic in the gear cluster
  // The host's own top bar (PageEditor's/QuickSprint's breadcrumb + mode tabs
  // row) is a SIBLING of .mode-stage in the DOM, not a descendant — pass its
  // ref so --fade-dur reaches it too and its .chrome-fade transition runs on
  // the same context-aware curve as the rest of this surface's chrome.
  chromeRootRef?: React.RefObject<HTMLElement>;
  // M1 — the host's own precomputed milestone projection (store/milestones.ts
  // is pure and needs the page/project context ModeStage doesn't have).
  // null/undefined = no plan to project (Journal never has one; a plan-less
  // project silently degrades the gear's Progress:Project option away — no
  // greyed states).
  milestones?: Milestones | null;
  // AB1 S2 — true when a DeskFrame (>=1100px) hosts this ModeStage. The
  // rails, the incentive row (progress bar/laps/celebration/milestones), and
  // the ambient glow move to DeskFrame's own tracks or are parked entirely
  // (never mounted) — DeskFrame owns those zones now. The pen/format bar,
  // the page/scroll container, and the settings gear are unaffected: they
  // stay exactly as they render today. Default false keeps every existing
  // caller (QuickSprint, and this component below the 1100px gate) byte-
  // identical to pre-AB1 behavior.
  framed?: boolean;
  /** Publish is open: where a page ends is marked, as in Revise (Fable, Dec 30). */
  publishing?: boolean;
  /** where a page ends is marked (Revise and Publish, not the Workshop: Fable, Dec 30) */
  pageEnds?: boolean;
  // AB2 S2 — when framed, ink color is owned by the host (the sliver is
  // DeskFrame's sibling, not ModeStage's child, so it can't reach ModeStage's
  // own internal `pen` state) and passed down as a controlled value. Absent
  // (every existing caller — QuickSprint, and this component below the
  // 1100px gate) falls through to the internal uncontrolled `pen` state,
  // byte-identical to pre-AB2 behavior.
  penColor?: string;
  // ITEM 121 I3 — the page's current instrument, when the host has one.
  // Undefined on every other host, which is what keeps `data-instrument`
  // off their paper entirely rather than present-and-empty.
  instrument?: 'text' | 'ink';
  // ITEM 126 B2 — what the page lets the writer do to its ink here. Kept SEPARATE
  // from `instrument` on purpose: `instrument` says which instrument the page IS
  // (Free Write only, R15), and a Draft page is not "in TEXT" — it is a word
  // processor with ink on it. Overloading one attribute to mean both would make
  // the two unable to disagree, and disagreeing is exactly what the harness needs
  // to be able to catch.
  inkPermission?: 'edit' | 'inert' | 'movable';
  // HB1 S3 — true only on the one page a first-run Write click produced,
  // while the veil holds. The reveal handle and the settings gear (which
  // exposes a Theme switch and the Typewriter toggle — exactly the two
  // things the gate forces and the ceremony is meant to earn) are the only
  // pieces of chrome ModeStage renders itself, outside DeskFrame's own
  // toolRail/sliver tracks the host already veils; this closes that gap.
  // Absent/false (every existing caller) is byte-identical to pre-HB1
  // behavior.
  firstRunGateActive?: boolean;
  // this page's own id, so Draft's typewriterOn asks typewriterForPage; absent (QuickSprint) falls back to the shared field [ModeStage §5]
  pageId?: string;
  // FLUX V2 - the theme's frame readouts (components/FluxReadouts.tsx), drawn inside the lit page in its own padding. Absent for every host that passes none, so nothing changes there.
  readouts?: React.ReactNode;
  children: (api: { noteWrite: () => void; penColor?: string }) => React.ReactNode;
}

export function ModeStage({ mode, words, pageId, surfaceRef, focused, pageTitle, onDissolveChange, onCelebrate, soundOn, onToggleSound, chromeRootRef, milestones, framed, penColor: penColorProp, publishing, pageEnds, instrument, inkPermission, firstRunGateActive, readouts, children }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const settings = useWritingSettings();
  // ITEM 83 M3 — the dress the visible sheet should wear (store/pageDress.ts).
  const pageDress = usePageDress();
  const { t: lex } = useLexicon();
  // ITEM 130 — the DESK lexicon, for the pen bar's own label. This component
  // already holds the THEME lexicon above; the two are different registers and
  // the bar's label is desk chrome, so it takes the desk one.
  const { t: deskT } = useDeskLexicon();
  // Typewriter engages in Free Write and Draft only; Draft reads this page's own value, Free Write and pageId-less callers the shared field [ModeStage §6]
  // FLUX WIRE IN (draft 21 §6; Fable, Nov 12 6:50 pm: no flag): in Flux Wire In is the free-writing MODE: Free Write IS Wire In, with no off inside it, and Draft (TEXT) is never the Typewriter. The PAPER Typewriter is retired in Flux, everywhere:
  // no surface of Flux runs it and none offers its toggle (flux-wirein.css); every stored value is kept as data and read again in any other theme
  const stageTheme = useTheme();
  const fluxJack = fluxJackMode(stageTheme) && pageId != null;
  // FREE WRITE IS THE TYPEWRITER (Nick, Nov 19, 2:10 pm; Fable's ruling): Free Write ALWAYS runs it, in every theme, and Draft NEVER does; the switch is gone from both stages and every stored value (wrizo-typewriter-page-*, settings.typewriter) is kept as data and read by nothing.
  // SUPERSEDED (the switch's two reads: Draft asked typewriterForPage(pageId, words === 0), Free Write and pageId-less callers asked settings.typewriter, Flux none); the old lines, verbatim:
  //   const typewriterOn = mode === 'drafting' && pageId != null
  //     ? typewriterForPage(pageId, words === 0)
  //     : stageTheme !== 'flux' && (mode === 'journal' || mode === 'drafting') && settings.typewriter;
  // Flux keeps its own rule (Wire In needs a page: a pageId-less Flux surface runs nothing); every other theme runs it for the whole of Free Write.
  const typewriterRun = stageTheme === 'flux' ? fluxJack && mode === 'journal' : mode === 'journal';
  // typewriterOn is the paper Typewriter as the format bar and the gear read it: Free Write outside Flux (Flux's Wire In never locked the format bar)
  const typewriterOn = typewriterRun && !fluxJack;
  // #149 (Nick, Nov 28): Free Write, Sprint and Wire In show her page and nothing else. Wire In always did; Free Write and Sprint take it where the redesigned desk is on (every theme, by default)
  const reorgTop = useReorgTop();
  const quietWrite = pageId != null && typewriterRun && (stageTheme === 'flux' || reorgTop);
  // ... and Flux's Jacked In is the free-writing MODE: it runs the Typewriter whatever the setting says, and BUILD (Draft) never does (typewriterRun is typewriterOn in every other theme)
  // the zoom: on the framed prose page Typewriter scales the same page ~1.6x by a transform, so no line reflows and the editor never unmounts (page primacy's one exception); entering tucks both drawers [ModeStage §7]
  const zoomed = !!framed && typewriterRun;
  const pagecolRef = useRef<HTMLDivElement>(null);
  // the running sheet: every framed prose page drawn as a box, so never the zoom and never Nomad (Nick, Dec 16)
  useRunningSheet(!!framed && !typewriterRun && stageTheme !== 'nomad', pagecolRef, scrollRef);
  // entering the zoom: the drawers tuck, a focus stranded in one goes to the page, and the caret and the page's edge are said to have moved [useZoomEntry; ModeStage §7, §8]
  useZoomEntry(zoomed, scrollRef, '.forward-only-editor');
  // memoized so useChromeDissolve's rootRef keeps its identity (a fresh array each render tore down the edge-dwell listener); on the framed desk the root element joins, so --fade-dur reaches chrome outside the host [ModeStage §9]
  // bug #80 (Fable, Nov 12, option (a)): on the Arbor redesign --fade-dur is NOT written on <html>. That write re-styled the room's live shade drawing
  // (a <body> child, ~800 elements) inside the keystroke that starts writing (Actions: 1,095 elements -> ~250 without it). It goes instead to the app's
  // own root and the mockup bar's host, which hold every other element that reads it, so every Arbor fade keeps its timing. Read at each write (the bar's
  // host may mount after the stage). The live themes do the same (bug #90, Nov 22): the stage, the chrome root, #root and the Machina nameplate's host, never <html> (LIVE_FADE_REFS in useChromeDissolve.ts). scripts/harness/arbor-keyflip.mjs
  const arborTopRefs = useMemo(() => ['root', 'arbor2-mockup-bar'].map((id) => ({ get current() { return document.getElementById(id); } }) as RefObject<HTMLElement>), []);
  const dissolveRootRef = useMemo(
    () => {
      const top = isArbor2() ? arborTopRefs : LIVE_FADE_REFS;
      return chromeRootRef ? [stageRef, chromeRootRef, ...top] : [stageRef, ...top];   // the root everywhere: the narrow layout follows the full recede [ModeStage §10]
    },
    [chromeRootRef, framed, arborTopRefs, stageTheme],   // stageTheme: the redesign is on by default in Arbor only, so a theme switch moves the targets
  );
  const { dissolved, noteWrite: engineNote, resurface } = useChromeDissolve({
    surface: 'sprint',
    rootRef: dissolveRootRef,
  });

  // while typing, the framed desk marks the root element so chrome outside its own tree (the wordmark, the ember dot, the progress lane, the glitch meter) recedes too [ModeStage §11]
  useEffect(() => {
    if (typeof document === 'undefined') return;   // the narrow layout too follows the full recede [ModeStage §12]
    const root = document.documentElement;
    if (dissolved) root.setAttribute('data-wz-writing', 'true'); else root.removeAttribute('data-wz-writing');
    return () => { root.removeAttribute('data-wz-writing'); };
  }, [dissolved]);

  const firstWriteRef = useRef<number | null>(null);
  // TH2 — a short-lived "actively typing" signal for the glow's sputter
  // pause (canon §8/§6: RESPONSE persists, but its sputter pauses while keys
  // flow). Distinct from useChromeDissolve's 3-minute dissolve window —
  // this clears on a brief pause (~1.5s idle), not a long one.
  const [activelyTyping, setActivelyTyping] = useState(false);
  const typingIdleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteWrite = useCallback(() => {
    if (firstWriteRef.current === null) firstWriteRef.current = Date.now();
    setActivelyTyping(true);
    if (typingIdleRef.current) clearTimeout(typingIdleRef.current);
    typingIdleRef.current = setTimeout(() => { typingIdleRef.current = null; setActivelyTyping(false); }, 1500);
    engineNote();
  }, [engineNote]);
  useEffect(() => () => { if (typingIdleRef.current) clearTimeout(typingIdleRef.current); }, []);

  const [pen, setPen] = useState(PEN_INKS[0]);
  // FLUX-PAGE-INK — resolves the page-text colour actually handed to the
  // editor (below, at the render-prop hand-off): the same correction reaches
  // both the unframed bar's own `pen` state and the framed host's controlled
  // `penColorProp` (PageEditor.tsx), since both funnel through that one line.
  const penTheme = useTheme();
  const { page: penPageTone } = usePageTone();   // the page in force (Arbor's day room: always light - Nick, Nov 18)
  const [gearOpen, setGearOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [, tick] = useReducer((n: number) => n + 1, 0);

  // B5 — in-document pagination. A page is the SHEET HEIGHT (not a line count, so
  // it survives the type scale): when the editor's content overflows the sheet,
  // the page turns: a soft sound, no animation (#63: nothing on the page moves when it turns). `pageNum` is
  // the current sheet (0-based), shown as "p.N" beside the progress bar. The bar
  // itself no longer tracks page fill — it's the word/time goal lap (see
  // WritingIncentives.tsx); a page turn and a goal-lap completion are
  // independent rewards now.
  const pageIdRef = useRef(pageId);
  pageIdRef.current = pageId;

  // B3 — the AI assist frame. Collapsible (persisted); a future AI response shown
  // through the shared channel pops it out. Connect is a stub (no provider wired).
  const [assistCollapsed, setAssistCollapsed] = useState(() => localStorage.getItem(ASSIST_COLLAPSED_KEY) !== '0');
  const [connectOpen, setConnectOpen] = useState(false);
  const assistResponse = useAssistResponse();
  const collapseAssist = (v: boolean) => { setAssistCollapsed(v); localStorage.setItem(ASSIST_COLLAPSED_KEY, v ? '1' : '0'); };

  // Tell the host (top-bar fade) whenever the dissolve flips.
  useEffect(() => { onDissolveChange?.(dissolved); }, [dissolved, onDissolveChange]);

  // C6 — first-ever switch to a non-Free-Write mode pops the frame out (once,
  // remembered) so it introduces itself + the connect invitation; never re-nags.
  useEffect(() => {
    if (mode === 'journal') return;
    if (localStorage.getItem(ASSIST_INTRO_KEY)) return;
    localStorage.setItem(ASSIST_INTRO_KEY, '1');
    collapseAssist(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // A response coming through the channel pops the frame out (in an open mode).
  useEffect(() => {
    if (assistResponse && mode !== 'journal') collapseAssist(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistResponse, mode]);

  // Drawer-open: leaving Journal slides the AI panel onto the desk; only that
  // direction (Journal → other), per the prototype.
  const prevModeRef = useRef(mode);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (prevModeRef.current === 'journal' && mode !== 'journal') {
      setDrawerOpen(true);
      timer = setTimeout(() => setDrawerOpen(false), 700);
    }
    prevModeRef.current = mode;
    return () => { if (timer) clearTimeout(timer); };
  }, [mode]);

  // Tick once a second while a time readout is live (the Time progress metric, or
  // the opt-in session timer) so the bar / clock advance.
  useEffect(() => {
    if (settings.progress !== 'time' && !settings.timer) return;
    const i = setInterval(() => tick(), 1000);
    return () => clearInterval(i);
  }, [settings.progress, settings.timer]);

  // Typewriter fade (B2, shared engine — see useTypewriterFade.ts): hold the
  // active line low in the scroll viewport so earlier lines ride up through
  // the top gradient and fade, with a subtle jolt on line advance. C2/C3 live
  // in the shared hook now; JournalEntry uses the same engine (window-scroll
  // variant) for parity across the app's two writing surfaces.
  // FX3 S3 — CONTAINER_HOLD_BAND (not the shared default): this is a
  // container-mode call, one of the two "paper" surfaces the brief's S3
  // retunes; Journal's own window-scroll call is untouched (see
  // useTypewriterFade.ts's own comment).
  useTypewriterFade({ enabled: typewriterRun, containerRef: scrollRef, editorSelector: '.forward-only-editor', holdBand: CONTAINER_HOLD_BAND,
    // zoomed, the writing line is held at ZOOM_ANCHOR of the page column, the anchor the band mask is drawn against [ModeStage §13]
    zoom: zoomed ? { holdRef: pagecolRef, anchor: ZOOM_ANCHOR, start: ZOOM_START } : undefined });

  // PAGE BREAKS (Fable, Nov 19; the Wrizors' spec draft 3): a page is a US Letter page at the Doc's Page setup, from the laid-out lines of the clean
  // text in a hidden letter page, never the window and never stored (components/usePageBreaks.ts, store/pageBreaks.ts). It replaces the sheet-height
  // count (`Math.floor(content / sheet)`, retired). The marks, the count and this sound all read its one list.
  // #63: the sound rings only for a turn the writing made (a key within the last 1.5 s; a long page opening, a way back or a resize is not a turn), and once per
  // page per sitting: going back over the line and writing past it again is quiet, a page further on rings.
  const onTurnRef = useRef((page: number, fromKey: boolean) => {
    const id = pageIdRef.current ?? '';
    const done = turnSounded.get(id) ?? 0;
    if (page <= done) return;
    turnSounded.set(id, page);
    if (!fromKey) return;
    const theme = getTheme();
    if (getTurnSound(theme) === 'on') playPageTurn(theme);
  });
  usePageBreaks(scrollRef, pageId, (page, fromKey) => onTurnRef.current(page, fromKey));
  const pageNum = useSyncExternalStore(subscribePageBreaks, () => { const st = getPageBreaks(); return st.id === (pageId ?? null) ? st.page - 1 : 0; });

  // Glow warmth: cumulative for the session (never resets), eased so early
  // words give visible warmth. The progress BAR below is a repeating lap
  // instead — it fills, celebrates, and resets every WORD_GOAL/TIME_GOAL_MS.
  const elapsedForGoal = firstWriteRef.current ? Date.now() - firstWriteRef.current : 0;
  const goalValue = settings.progress === 'time' ? elapsedForGoal : words;
  const goalTarget = settings.progress === 'time' ? TIME_GOAL_MS : WORD_GOAL;
  const m = Math.pow(Math.min(1, goalValue / goalTarget), 0.55);
  const { frac: lapFrac, celebrating } = useGoalProgress(goalValue, goalTarget);
  // TH2 — fire the celebrate-summon rule once per lap, on the transition
  // into celebrating (not on every render while it stays true).
  const prevCelebratingRef = useRef(false);
  useEffect(() => {
    if (celebrating && !prevCelebratingRef.current) onCelebrate?.();
    prevCelebratingRef.current = celebrating;
  }, [celebrating, onCelebrate]);
  let label: string;
  let metricLabel: string;
  if (settings.progress === 'time') {
    const s = Math.floor(elapsedForGoal / 1000);
    label = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    metricLabel = 'session';
  } else {
    label = `${words} word${words === 1 ? '' : 's'}`;
    metricLabel = 'words';
  }

  // M1 — Progress:Project shows the milestone circle-bar in place of the
  // word/time lap bar. Silent degrade (no greyed states): 'project' with no
  // milestones to project (a plan-less project, or milestones not passed at
  // all) renders as if 'words' were selected — the stored setting itself is
  // untouched.
  const showMilestones = settings.progress === 'project' && !!milestones && milestones.beats.length > 0;
  const effectiveProgress = settings.progress === 'project' && !showMilestones ? 'words' : settings.progress;

  // Opt-in session timer (incentive layer): elapsed since the first keystroke.
  const elapsedMs = firstWriteRef.current ? Date.now() - firstWriteRef.current : 0;
  const es = Math.floor(elapsedMs / 1000);
  const elapsedClock = `${Math.floor(es / 60)}:${String(es % 60).padStart(2, '0')}`;

  // preventScroll (#112): these are presses that only want the caret in the editor; focusing a tall editable otherwise scrolls the page to the editor's top (a pen stroke's click on a long page set the scroll to 0)
  const focusEditor = () => (scrollRef.current?.querySelector('.forward-only-editor') as HTMLElement | null)?.focus({ preventScroll: true });
  // a press on the paper off the text: below the last line, the caret goes to the end; beside a line, to the nearest spot on that line (caret-from-point, read at press time, applied next frame); on the text, the browser's own [ModeStage §14]
  // FIX B1 (Nick, Dec 21): a press that BEGAN in her words and was let go anywhere else (a drag: the right margin, the left, below the last line) still ends in a click here, on the paper; that click must not take the caret and with it the words she just selected. Read at the press, applied at the click
  const pressBeganInWordsRef = useRef(false), pressAtRef = useRef<[number, number]>([0, 0]);
  const onPaperDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pressAtRef.current = [e.clientX, e.clientY]; const t = e.target as Element | null; pressBeganInWordsRef.current = !!t && typeof t.closest === 'function' && !!t.closest('.forward-only-editor');
    // Her caret already stands where this press would put it (at the start of the line she begins beside): the browser takes the press for one on what is chosen, and the drag after it chooses nothing, the first time she tries. Taken off here, the press puts it there anew; where the browser puts none, it goes back
    const sel = document.getSelection(), node = sel?.anchorNode, at = sel?.anchorOffset ?? 0;
    if (e.button !== 0 || e.pointerType !== 'mouse' || pressBeganInWordsRef.current || !sel?.isCollapsed || !node || !scrollRef.current?.querySelector('.forward-only-editor')?.contains(node) || t?.closest?.('button, a, input, textarea, select, [role="button"], [role="option"]')) return;
    sel.removeAllRanges(); window.setTimeout(() => { if (!document.getSelection()?.rangeCount && node.isConnected) document.getSelection()?.collapse(node, at); }, 0);
  };
  const onPaperPress = (e: React.MouseEvent<HTMLDivElement>) => {
    // VISUAL 1a: in BUILD and EDIT with the drawing pen down, a press on the paper is the pen's. A stroke ends in a click here, which must not move her caret or give the words the focus: her next key brings her back where she left it (PageEditor)
    if (instrument === 'ink' && mode !== 'journal') return;
    const scroll = scrollRef.current;
    const ed = scroll?.querySelector('.forward-only-editor') as HTMLElement | null;
    if (!scroll || !ed) return;
    const target = e.target as HTMLElement | null;
    // #147: words she has just selected (a drag, a double press) stay selected - Wire In marks them (the selection bar, Ctrl+B/I/U); a plain press has no selection by now and still sends her to the end
    const held = quietWrite ? document.getSelection() : null;   // #149: Free Write and Sprint too
    if (held && !held.isCollapsed && held.anchorNode && ed.contains(held.anchorNode)) return;
    // FIX B1: in every mode, a selection her drag from the words made stays where she let go; only a press that began off the words, or a drag back over it, changes it
    // AND ONE THAT BEGAN BESIDE THEM (Nick, Dec 30, 10:56 pm: "Highlighting from left to right across a block of text doesn't hold the highlight"): a hand begins in the margin, and one pixel off the column was enough to lose all she had chosen as she let go. A press that moved is a drag and keeps it; one that did not is still the caret's
    const dragged = Math.hypot(e.clientX - pressAtRef.current[0], e.clientY - pressAtRef.current[1]) > 4;
    if (pressBeganInWordsRef.current || dragged) { const sel = document.getSelection(); if (sel && !sel.isCollapsed && sel.anchorNode && ed.contains(sel.anchorNode)) return; }
    // Typewriter is forward-only: a press anywhere on the page, text included, puts the caret at the END of her text, never mid-page
    if (fluxJack && typewriterRun && target && ed.contains(target)) { ed.focus({ preventScroll: true }); const at = editorPlainText(ed).length; requestAnimationFrame(() => { if (ed.isConnected) setCaretOffset(ed, at, { preventScroll: true }); }); return; }
    if (target && ed.contains(target)) return;
    const inScroll = !!target && scroll.contains(target);
    if (target?.closest?.('button, a, input, textarea, select, [role="button"], [role="option"]')) { if (inScroll) focusEditor(); return; }
    if (!inScroll && target !== e.currentTarget && !(fluxJack && typewriterRun)) return;
    const rows = [...ed.querySelectorAll<HTMLElement>('.wz-row')].filter(r => r.getBoundingClientRect().height > 0);
    const lastBottom = rows.length ? rows[rows.length - 1].getBoundingClientRect().bottom : -Infinity;
    let offset: number | null;
    if (!rows.length || e.clientY > lastBottom || (fluxJack && typewriterRun)) offset = editorPlainText(ed).length;
    else {
      const er = ed.getBoundingClientRect();
      const firstTop = rows[0].getBoundingClientRect().top;
      const x = Math.min(Math.max(e.clientX, er.left + 1), er.right - 1);
      const y = Math.min(Math.max(e.clientY, firstTop + 1), lastBottom - 1);
      const fromPoint = (document as unknown as { caretRangeFromPoint?: (x: number, y: number) => Range | null }).caretRangeFromPoint;
      let range: Range | null = null;
      try { range = fromPoint ? fromPoint.call(document, x, y) : null; } catch { range = null; }
      const R = rowsFor(ed);
      offset = range && R && ed.contains(range.startContainer) ? rowsOffsetOf(R, range.startContainer, range.startOffset) : null;
    }
    ed.focus({ preventScroll: true });
    if (offset != null) { const at = offset; requestAnimationFrame(() => { if (ed.isConnected) setCaretOffset(ed, at, { preventScroll: true }); }); }
  };
  const exec = (cmd: string) => { focusEditor(); try { document.execCommand(cmd, false); } catch { /* execCommand unsupported */ } };
  const choosePen = (ink: string) => { setPen(ink); focusEditor(); };

  const rail = RAILS[mode];

  return (
    <div
      ref={stageRef}
      className="mode-stage"
      data-mode={mode}
      data-page-ends={pageEnds ?? (mode === 'revise' || publishing) ? '' : undefined}
      data-writing={dissolved ? 'true' : 'false'}
      data-fade={settings.fadeDepth}
    >
      {/* Always-discoverable reveal handle (top-left ember dot). HB1 S3 —
          veiled during the first-run gate: it's the one other piece of
          chrome ModeStage renders outside DeskFrame's own toolRail/sliver
          tracks (which the host already veils), and its gear (below)
          exposes exactly the Theme switch and Typewriter toggle the gate
          forces and the ceremony is meant to earn. */}
      <FirstRunVeil active={!!firstRunGateActive}>
        <ChromeHandle onReveal={() => resurface(true)} />
      </FirstRunVeil>

      {/* Ambient ember — blooms as the rails dissolve; eased with progress.
          AB1 S2 — "do not mount the ambient glow" when framed (DeskFrame). */}
      {!framed && <AmbientGlow m={m} typing={activelyTyping} celebrating={celebrating} />}

      {/* Top-right chrome cluster: the sound toggle (if the host owns sound) +
          the settings gear — one-color tan glyphs, matched in size. HB1 S3 —
          veiled during the first-run gate (see above).
          FX3 S5 — "the paper sheds the gear... entirely": framed (DeskFrame)
          no longer mounts this at all — the SAME SettingsPanel/ThemePanel
          components (exported below) now render from the sliver's own foot
          instead (components/Sliver.tsx's SliverInstrumentRow), reached
          through a gear button there rather than here. Below the 1100px
          gate (every existing non-framed caller — QuickSprint) this is
          byte-identical to pre-FX3: the sound toggle was never wired for
          any framed caller either (PageEditor.tsx's framed ModeStage call
          passes neither prop), so nothing framed ever actually used this
          block for sound before now. */}
      {!framed && (
      <FirstRunVeil active={!!firstRunGateActive}>
        <div className="mode-gear-wrap mode-dissolve">
          {onToggleSound && (
            <button
              type="button"
              className={`mode-iconbtn mode-sound${soundOn ? '' : ' off'}`}
              aria-label={soundOn ? 'Sound on' : 'Sound off'}
              aria-pressed={!!soundOn}
              title={soundOn ? 'Sound on' : 'Sound off'}
              onClick={onToggleSound}
            >
              <MicIcon off={!soundOn} />
            </button>
          )}
          <button type="button" className="mode-iconbtn mode-gear" aria-label="Writing settings" aria-expanded={gearOpen} onClick={() => setGearOpen(o => !o)}>
            <GearIcon />
          </button>
          {gearOpen && <SettingsPanel settings={{ progress: settings.progress, fadeDepth: settings.fadeDepth, timer: settings.timer, typewriter: typewriterOn, progressStyle: settings.progressStyle }} hasMilestones={!!milestones && milestones.beats.length > 0} typewriterAvailable={!fluxJack} />}
          {gearOpen && <ThemePanel />}
        </div>
      </FirstRunVeil>
      )}

      <div className="mode-row" data-framed={framed ? 'true' : 'false'}>
        {/* LEFT rail — capture (Journal) / tools (Drafting). Frames only.
            AB1 S2 — when framed, DeskFrame's own tool-rail/corkboard tracks
            take over this job (the Journal capture stub relocates to the
            corkboard's Journal tab); ModeStage's own rail does not mount. */}
        {!framed && (
          <aside className="mode-rail left mode-dissolve" aria-label={`${rail.heading} rail`}>
            <div className="mode-rail-h">{rail.heading}</div>
            {rail.items.map(it => <div key={it} className="mode-rail-item">{it}</div>)}
          </aside>
        )}

        <div className="mode-pagecol" ref={pagecolRef} data-zoom={zoomed ? 'true' : undefined}
          /* Typewriter is forward-only and Jacked In has no paper edge to aim at: a press anywhere in the page's column puts the caret at the end too */
          onClick={fluxJack && typewriterRun ? onPaperPress : undefined}>
          {/* Format / pen bar (top of page) — chrome, dissolves on write.
              AB2 S2/S3 — retires when framed: its ink swatches and Draft's
              format tools both have a home now in the sliver (CD1:
              components/Sliver.tsx, an overlay anchored inside DeskFrame's
              own stage, a sibling of this whole ModeStage). Below the gate
              this is unchanged. */}
          {!framed && (
          /* PHASE 1 (S5 follow-up) - the narrow-screen format bar follows the drawer's FORMAT rule: while the typewriter is actually RUNNING here (typewriterOn: Draft/Free Write and the
              setting) every format button is disabled and greyed, with the same lexicon tooltip. Revise runs no typewriter, so its bar stays usable. */
          <div className="mode-bar mode-dissolve" data-pen={rail.tools === 'pen' ? '' : undefined} role="toolbar" aria-label={rail.tools === 'pen' ? 'Pen' : 'Format'}
            title={rail.tools === 'format' && typewriterOn ? deskT('formatLockedByTypewriter') : undefined}>
            {rail.tools === 'pen' ? (
              <>
                {/* 'Pen' from the lexicon, matching the bar's own aria-label [ModeStage §15] */}
                <span className="mode-tlabel">{deskT('modeBarPen')}</span>
                {/* PEN_INKS ids stay fixed (the stored value compares against them); only the swatch's painted colour goes through effectivePenInk, so the chip shows what tapping it writes [ModeStage §16] */}
                {PEN_INKS.map(ink => (
                  <button
                    key={ink}
                    type="button"
                    className={`mode-swatch${pen === ink ? ' active' : ''}`}
                    style={{ background: effectivePenInk(ink, penTheme, penPageTone) }}
                    aria-label={`Ink ${ink}`}
                    aria-pressed={pen === ink}
                    onClick={() => choosePen(ink)}
                  />
                ))}
                {/* no nib control: a button for a capability this surface does not have is absent, never greyed [ModeStage §17] */}
              </>
            ) : (
              <>
                <span className="mode-tlabel">format</span>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Bold" onClick={() => exec('bold')}><b>B</b></button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Italic" onClick={() => exec('italic')}><i>I</i></button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Underline" onClick={() => exec('underline')}><u>U</u></button>
                <span className="mode-tdiv" />
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Heading — coming soon">H</button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Quote — coming soon">&ldquo;</button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Bulleted list" onClick={() => exec('insertUnorderedList')}>&bull;</button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Outdent" onClick={() => exec('outdent')}>&#8676;</button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn" title="Indent" onClick={() => exec('indent')}>&#8677;</button>
                <button type="button" disabled={typewriterOn} className="mode-tbtn mode-tmore" title="More — coming soon">⋯ more</button>
              </>
            )}
          </div>
          )}

          {/* The lit page. Fixed height; the editor scrolls inside (typewriter). */}
          <div
            ref={surfaceRef}
            className={`mode-page${focused ? ' focused' : ''}`}
            data-page={pageNum}
            /* ITEM 121 I3 — which instrument the page currently IS. Additive
               and optional: absent on every host that does not pass it, so the
               attribute simply does not exist on Draft, Revise, the sprint or
               the script page and nothing about them changes. Free Write's own
               switch is the only writer; index.css reads it to put the caret to
               sleep, and the harness reads it to prove the switch and the paper
               never disagree. */
            data-instrument={instrument}
            /* ITEM 126 B2 — the paper wears its ink PERMISSION too, so a check can
               read it independently of the mode and catch the two disagreeing. */
            data-ink={inkPermission}
            /* ITEM 83 M3 (R6) — the paper is the preview: PAGE SETUP's margins
               and leading land here as CSS custom properties, live, as the
               writer chooses them. Empty object when the page carries no dress,
               so index.css's own values govern and the sheet renders exactly as
               it did before M3. */
            style={dressVars(pageDress)}
            onPointerDownCapture={onPaperDown}
            onClick={onPaperPress}
          >
            <div
              aria-hidden="true"
              className="sprint-warmth-overlay"
              style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', borderRadius: 'var(--radius-md)', background: 'var(--ember)', opacity: 'calc(var(--sprint-warmth, 0) * var(--ambient-intensity))' }}
            />
            {readouts}
            {pageTitle && <div className="mode-page-title">{pageTitle}</div>}
            <div
              ref={scrollRef}
              className="mode-scroll"
              data-typewriter={typewriterRun ? 'true' : 'false'}
            >
              {children({ noteWrite, penColor: rail.tools === 'pen' ? (zoomed && penTheme === 'plateau' && isArbor2() ? arbor2TypewriterInk(penColorProp ?? pen) : null) ?? effectivePenInk(penColorProp ?? pen, penTheme, penPageTone) : undefined })}
            </div>
            {!framed && <div className="mode-wordcount mode-dissolve">{words} words</div>}
          </div>

          {/* Incentive layer — progress bar (a repeating lap toward the word/
              time goal; celebrates + resets on completion) OR the M1
              milestone circle-bar (Progress: Project) + optional session
              timer + the typewriter toggle. Stays visible while writing
              (never carries the dissolve class). M1's silent-degrade rule:
              'project' with no milestones available renders as 'words'
              instead — the STORED setting is untouched, so it resumes on a
              plan-linked page without the writer doing anything.
              AB1 S2 — none of this mounts when framed (DeskFrame): the
              meter track stays empty/reserved for its later return. */}
          {!framed && (
            <div className="mode-incentive-row">
              {showMilestones ? (
                <MilestoneBar
                  milestones={milestones!}
                  rightSlot={<>
                    <PageCount entryId={pageId ?? null} className="mode-pagenum" />
                    {settings.timer && <span className="mode-timer" aria-label="Session time">⏱ {elapsedClock}</span>}
                  </>}
                />
              ) : (
                (effectiveProgress !== 'off' || settings.timer) && (
                  <ProgressBar
                    frac={lapFrac}
                    celebrating={celebrating}
                    label={label}
                    metricLabel={metricLabel}
                    hidden={effectiveProgress === 'off'}
                    samePageLine
                    rightSlot={<>
                      <PageCount entryId={pageId ?? null} className="mode-pagenum" />
                      {settings.timer && <span className="mode-timer" aria-label="Session time">⏱ {elapsedClock}</span>}
                    </>}
                  />
                )
              )}
            </div>
          )}
        </div>

        {/* RIGHT rail — AI frame. Sealed in Journal; open elsewhere. AB1 S2 —
            not mounted when framed (a reserved tool-rail/corkboard track
            takes its structural place; the assist channel's own DeskFrame
            home is a later ticket). */}
        {!framed && (rail.ai === 'sealed' ? (
          <aside className="mode-rail right sealed mode-dissolve" aria-label={`AI sealed in ${lex('journal')}`}>
            <div className="mode-lock" aria-hidden="true">▦</div>
            <div className="mode-seal-note">{lex('journal').toLowerCase()} is yours alone</div>
          </aside>
        ) : assistCollapsed ? (
          // Collapsed: a thin border carrying the persistent assist channel icon.
          <aside className={`mode-rail right assist collapsed mode-dissolve${drawerOpen ? ' drawer-open' : ''}`} aria-label="AI assist">
            <button type="button" className="assist-tab" aria-label="Open AI assist" title="AI assist" onClick={() => collapseAssist(false)}>
              <AssistIcon />
            </button>
          </aside>
        ) : (
          <aside className={`mode-rail right assist mode-dissolve${drawerOpen ? ' drawer-open' : ''}`} aria-label="AI assist">
            <button type="button" className="assist-collapse" aria-label="Collapse assist" title="Collapse" onClick={() => collapseAssist(true)}>›</button>
            <div className="mode-rail-h">assist</div>
            <div className="mode-ai-surface assist-body">
              {assistResponse ? (
                <div className="assist-response">{assistResponse}</div>
              ) : (
                <div className="assist-invite">
                  <p className="assist-invite-line">Connect your AI to help clear blocks in your own writing. It will never write for you.</p>
                  <button type="button" className="btn-quiet assist-connect" onClick={() => setConnectOpen(true)}>Connect AI</button>
                </div>
              )}
            </div>
          </aside>
        ))}
      </div>

      {pageId != null && <FluxJackedIn on={typewriterRun} scrollRef={scrollRef} unitCount={words} />}
      {pageId != null && <WriteQuiet on={quietWrite} />}

      {/* Connect AI — stub entry point (no provider wired in B3). */}
      {!framed && connectOpen && (
        <div className="sprint-modal-backdrop" onClick={() => setConnectOpen(false)}>
          <div className="sprint-modal card" role="dialog" aria-label="Connect AI" onClick={e => e.stopPropagation()}>
            <div className="card-title">Connect your AI</div>
            <p style={{ color: 'var(--text-mid)', fontSize: 14, margin: '8px 0 14px' }}>
              Bring your own AI service (Claude · ChatGPT · Gemini · …) to the desk to help clear blocks. It clears the way — it never writes for you. Connecting is coming soon.
            </p>
            <button type="button" className="btn-quiet" onClick={() => setConnectOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

// The persistent assist-channel mark (one-color tan, like the chrome icons).
function AssistIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" />
      <path d="M18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8z" />
    </svg>
  );
}

// options exist only where they act: Progress:Project needs a StoryPlan; the Bar|Rhizome style needs the framed stage; typewriterAvailable is false on a screenplay page; stored values are untouched either way [ModeStage §18]
export function SettingsPanel({ settings, hasMilestones, framed, typewriterAvailable = true }: { settings: { progress: ProgressMetric; fadeDepth: FadeDepth; timer: boolean; typewriter: boolean; progressStyle: ProgressStyle }; hasMilestones?: boolean; framed?: boolean; typewriterAvailable?: boolean }) {
  const { t: deskLex } = useDeskLexicon();
  const settingsTheme = useTheme();
  const machina = settingsTheme === 'machina';
  const progressOpts = progressOptions(hasMilestones, deskLex('progressDrawer'));
  // MACHINA has ONE progress instrument (Run), so the style choice is not offered under it.
  const showProgressStyle = !!framed && settings.progress === 'words' && !machina;
  const flourish = useFlourish(settingsTheme);   // Bar or the theme's flourish: her on/off for it (store/flourish.ts)
  return (
    <div className="mode-settings" role="menu">
      <h4>settings</h4>
      <Seg label="Progress" value={settings.progress} opts={progressOpts} onPick={v => setWritingSettings({ progress: v as ProgressMetric })} />
      {/* M2 S1 — the Rhizome's own setting. Every string here routes through
          deskLexicon (the brief's own instruction for this ticket), unlike
          the neighboring Seg calls' inline option strings above/below. */}
      {showProgressStyle && (
        <Seg
          label={deskLex('progressStyleLabel')}
          value={flourish ? 'rhizome' : 'bar'}
          opts={[['bar', deskLex('progressStyleBar')], ['rhizome', deskLex('progressStyleRhizome')]]}
          onPick={v => setFlourishOff(settingsTheme, v === 'bar')}
        />
      )}
      <Seg label={deskLex('timerLabel')} value={settings.timer ? 'on' : 'off'} opts={[['on', 'On'], ['off', 'Off']]} onPick={v => setWritingSettings({ timer: v === 'on' })} />
      {/* FX2 S2 — routes through setTypewriterExplicit, not the bare
          setter: the gear is the OTHER hand-click surface (beside the
          sliver's own TypewriterToggle), and both must arm the same
          session-explicit flag so neither can be silently overridden by a
          later Draft-open seed. */}
    </div>
  );
}

// TH2 — the theme/prefs menu, a second panel beside SettingsPanel (kept
// separate: theme selection is cross-theme/account-level, not this surface's
// own writing-chrome behavior). Switching Theme is instant and lossless —
// only a data-theme attribute write, no reload, no unmount of the editor
// (PAGE IS PRIMARY holds trivially: nothing here touches the page's rect).
export function ThemePanel() {
  const theme = useTheme();
  const prefs = useThemePrefs();
  const dial = useAmbianceDial();
  // picker order follows the theme arc's narrative progression, not launch order [ModeStage §21]
  const themeOpts: [string, string][] = [['plateau', 'Arbor'], ['flux', 'Flux']];
  return (
    <div className="mode-settings mode-theme-settings" role="menu">
      <h4>theme</h4>
      <Seg label="Theme" value={theme} opts={themeOpts} onPick={v => setTheme(v as ThemeId)} />
      <Seg label="Voice" value={prefs.voice} opts={[['serif', 'Serif'], ['sans', 'Sans']]} onPick={v => setThemePrefs({ voice: v as 'serif' | 'sans' })} />
      <PageToneRow page={prefs.page} />
      <Seg label="Fade" value={prefs.fade} opts={[['on', 'On'], ['off', 'Off']]} onPick={v => setThemePrefs({ fade: v as 'on' | 'off' })} />
      {/* FLUX WIRE IN (draft 23, 6a.9): the Corridor's idle line has its own switch, on by default; shown only where the line exists (Flux) */}
      {theme === 'flux' && <Seg label="Idle line" value={prefs.idle} opts={[['on', 'On'], ['off', 'Off']]} onPick={v => setThemePrefs({ idle: v as 'on' | 'off' })} />}
      {/* R2 (TH2 review) — a canon-level pref with no UI is a TH1 allowance,
          not a TH2 one, now that Flux actually schedules dial-scaled events. */}
      <Seg label="Ambiance" value={String(dial)} opts={[['0', '0'], ['25', '25'], ['50', '50'], ['75', '75'], ['100', '100']]} onPick={v => setAmbianceDial(Number(v))} />
    </div>
  );
}

// the highest page already sounded for each page of writing in this sitting (until the app is reloaded): a page turn rings once, going back and writing past the line again is quiet [#63]
const turnSounded = new Map<string, number>();

// One-color tan chrome icons (currentColor; sized for large screens).
function MicIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2.5" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <line x1="12" y1="18" x2="12" y2="21.5" />
      {off && <line x1="4" y1="3.5" x2="20" y2="20.5" />}
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V15z" />
    </svg>
  );
}

// `soon` lists options shown as stand-ins for unbuilt capability: dimmed, inert, titled `soonTitle`.
// PHASE 1 (S4): `disabled` greys the whole row and makes it unusable (real disabled buttons: unfocusable, unclickable, announced as unavailable). The row's
// value is untouched - a greyed row still SHOWS what it will do when its mode is back on.
