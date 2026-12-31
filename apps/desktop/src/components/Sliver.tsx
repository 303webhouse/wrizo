import { backToScript } from '../reorg/search/openScript';
import { oldNomad } from '../nomad/newLand';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useWritingSession } from './WritingSession';
import { useWriteQuiet } from '../flux3/jackIn';
import { setFlourishOff, setThemeTracker, themeTrackerOn, useFlourish } from '../store/flourish';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme, type ThemeId } from '../store/theme';
import { TypeControl, type TypeControlProps } from './TypeControl';
import { requestOpen, noteClosed, registerDrawer, registerOpener, registerTabOpener } from '../store/menusDrawers';
import { boardStrip, edgeHere, menusAway, lastMenu, noteLastMenu, restTab, useEdgeSquare } from '../store/pageEdge';
import { useRailNames } from '../reorg/railNames';
import { EdgeHandleMark, PageEdge } from '../reorg/edge/PageEdge';
import { useWritingSettings, setWritingSettings } from '../store/writingSettings';
import type { ProgressMetric, FadeDepth, ProgressStyle } from '../store/writingSettings';
import { useWritingGoal, useSavedWritingGoal, setWritingGoal, goalCount, goalFraction, DEFAULT_GOAL_LINES, goalFrom, leastGoal, type WritingGoal, type GoalUnit } from '../store/writingGoal';
// FX3 S5 — the writing-settings gear leaves the paper entirely and moves to
// the sliver's own foot (below); rather than duplicate SettingsPanel/
// ThemePanel/Seg/GearIcon's JSX here, they're exported from ModeStage.tsx
// (their original home — gear/theme selection stays exactly the same
// mechanism, just reached from a new place) and reused verbatim, with a
// scoped CSS override (index.css's `.wz-sliver-instruments .mode-settings`)
// repositioning their popover to sit inline in the sliver's own scrolling
// panel instead of ModeStage's absolute stage-corner placement.
import { Seg } from './ModeStage';
import { progressOptions } from './settings/rows';
import { HelpButton } from './HelpButton';
import { BEGINNING_GLYPH } from './BeginningsRow';
import { TemplateSketch, type TemplateKey } from './TemplateSketch';
import { useForwardLock, setForwardLock } from '../store/forwardLock';
import type { FormatAction, StructureKind } from '../store/draftFormat';
import type { ListInfo } from '../store/listKeys';
import type { PageKindSetting, StyleGuide, ScriptElType } from '../types';
import type { InkOpts } from './ink/InkTab';
import { TIP_ICONS } from './ink/inkIcons';
import { InkTabSlot } from './ink/InkTabSlot';
import { drawerArrow, setDrawerInert } from '../store/drawerShell';
import { leftTabsFor, sectionAllowed, type DrawerKind, type LeftTab } from '../store/drawerSet';
import { SideDrawer, type DrawerTabsConfig } from './SideDrawer';
import { isArbor2 } from '../arbor2/flag';
import { arborToolTabs, arborSectionAllowed, type ArborToolTab } from '../arbor2/drawerTabs';
import { ScriptFoot } from '../reorg/ScriptFoot';
import { DrawerActions, ActionIcons, TagsArea } from './DrawerActions';
import { TypewriterModeIcon, ProgressModeIcon } from './DrawerIcons';
import type { PageActions } from '../store/pageActions';
import { wordCount } from '../store/wordCount';
import type { JournalEntry } from '../types';
import { useReorgPiece } from '../reorg/themeGate';
import { frontTabsFor, frontSectionAllowed, frontKindHead, type FrontTab } from '../reorg/frontTabs';
import { ScriptElements } from '../reorg/ScriptElements';
import { menuTypeOf } from '../reorg/docSettings';
import { tabWordFor } from '../reorg/pageTypes';
import { ScriptNamesTab, type NamesHost } from '../reorg/ScriptNamesTab';
import { StoryNamesTab } from '../reorg/StoryNamesTab';
import { later } from './later';
import { useMiddleTab } from '../reorg/middleTab';
import { oneWordsFor } from '../store/lexicon/overrides/oneWords';
import { isJournalPage } from '../reorg/railData';
import { openSearch, setSearchReach } from '../reorg/search/searchStore';
import { PartsList, type PartsHost, type PartsStage } from '../reorg/PartsList';
import { PublishParts } from '../reorg/PublishParts';
import { SymbolPicker, TextFold } from '../reorg/TextFolds';
import { PageSetupFolds } from '../reorg/PageSetupFolds';
import { StyleSection } from '../reorg/StyleSection';
import { TrackSwitch } from '../reorg/TrackChanges';
import { SavedCopies } from '../reorg/copies/SavedCopies';
import { TextMenu } from '../reorg/TextMenu';
import { EyeFoot, TypedTools, useTypedMenus, type TypedMenus } from '../reorg/TypedTextTab';
// PARKED (POLISH, Dec 18): import { PageSetupZone } from './cascade/PagePanel';   (the foot icon's pop-up, see V2PageSetup below)
import { liveQuery } from '../store/liveDom';
import { flushNow, getJournalEntry } from '../store/persistence';
import { frontCarry, frontScroll, noteFrontMenu, noteFrontScroll } from '../reorg/menuCarry';
import { SHOW_SECTIONS } from '../reorg/worldDoor';
import { FrontBar } from '../reorg/FrontBar';
import { InkTip } from './ink/InkTip';
import { FindIcon } from './DrawerIcons';
import { FormatMark } from './FormatMark';

// (only a press shows it: it waits in a file of its own, fetched by itself once the app is quiet; late-parts-dec26.mjs)
const FiguresTab = later(11, () => import('../reorg/FiguresTab').then((m) => m.FiguresTab));

// the rosters and their lexicon keys in one place each, in order: Normal (preselected), Screenplay, Research; MLA (default), APA, Chicago, AP [Sliver §1]
// SCRIPT (Fable, Dec 22: "the false Screenplay"): the Screenplay chip is gone. On an ordinary Page it saved a label and changed nothing; a screenplay is made as New Page, then Script. Was: ['normal', 'screenplay', 'research']
const PAGE_KINDS: readonly PageKindSetting[] = ['normal', 'research'];
const STYLE_GUIDES: readonly StyleGuide[] = ['mla', 'apa', 'chicago', 'ap'];
const KIND_LABEL = { normal: 'kindNormal', screenplay: 'kindScreenplay', research: 'kindResearch' } as const;
const STYLE_GUIDE_LABEL = { mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' } as const;

// CD1 S2/S7 — the sliver. A slim grip riding the paper's left edge on every
// framed writing surface (prose AND script — S7 mirrors the wiring exactly).
// Supersedes AB2's ToolRail (retired whole, S7): its per-mode hand-tool
// content moves here VERBATIM (same JSX, same behavior, renamed classes
// only — `.desk-toolrail-*` -> `.wz-sliver-*`), and grows a NEW foot (S6):
// the goal block (timer numeral, the progress hairline, one inline edit).
//
// Geometry (S2's hard invariant): the sliver is mounted by DeskFrame.tsx as
// an ABSOLUTELY POSITIONED overlay anchored to the paper's own canonical
// width, inside `.desk-frame-stage` — never a grid/flex track of its own,
// so it structurally CANNOT move the paper's rect regardless of open/
// closed/dissolved state (see index.css's `.desk-frame-sliver-anchor`).
//
// Dissolve (S2: "the one vanishing engine — no second implementation"): the
// PANEL carries the same `chrome-fade desk-dissolve` classes every other
// DeskFrame track already carries, so it rides the SAME ambient
// `.desk-frame[data-writing='true'] .desk-dissolve` rule every other zone
// obeys — no useChromeDissolve call lives in this file. The GRIP never
// carries those classes, so it persists through a dissolve untouched,
// exactly like ChromeHandle's own "always-discoverable" dot elsewhere.
//
// Open/closed is this component's own local, uncontrolled state (nothing
// else needs to read or drive it) — toggled by clicking the grip or the
// keyboard shortcut documented beside deskLexicon.ts (Ctrl/Cmd+/ — an
// unclaimed modifier chord: 'n' is DeskRail's bare-key Catch shortcut,
// arrow keys are the Journal's notebook paging, Ctrl/Cmd+1-8 are the
// Screenplay Room's element retype chord; Ctrl//Cmd+/ collides with none of
// them and is a common "toggle panel" mnemonic elsewhere).
export const SLIVER_SHORTCUT_LABEL = 'Ctrl/Cmd+/';

export const CAPTURE_ITEMS = ['Spark deck', 'Fragments', 'Send → Drawer'] as const;

// ITEM 207 - the Type control's props as a sliver member. OPTIONAL on every arm that can carry it, and the absence is the
// whole of "absent, never greyed": a host that passes none renders nothing (a screenplay page passes none - its face is
// the format's). `form` is the arm's own call: Free Write is the smallest form (no number); Draft and Revise are the full.
export type SliverType = TypeControlProps;

/** VISUAL 1a.3 - a surface that can be drawn on: its text/ink choice, and the INK tab's controls while it is in ink. A host without an ink layer passes neither. */
export interface SliverInk {
  instrument?: { value: LeftTab; onChange: (next: LeftTab) => void; /** she closed the drawer herself with the pen down: give her caret back */ onPenDown?: () => void };
  inkOptions?: InkOpts;
}

export type SliverContent =
  | { kind: 'empty' }
  // ITEM 207 - Revise's drawer has been an empty drawer since 112-A ("112-C fills it with 83's Type section"); this arm is
  // that tenant and nothing else. It replaces `{ kind: 'empty' }` for Revise so the drawer can carry the Type control.
  | ({ kind: 'revise'; type?: SliverType } & SliverInk)
  | {
      kind: 'freewrite';
      // PHASE 1 - the TEXT | INK choice, shown as the drawer's tab row. Present only where the host has an instrument (PageEditor's Free
      // Write); a Journal capture page passes none and its drawer has no tab row. The VALUE is the host's: the paper, the caret and
      // the drawer all read the same one.
      instrument?: { value: LeftTab; onChange: (next: LeftTab) => void };
      forwardLock?: {
        on: boolean;
        onToggle: (next: boolean) => void;
      };
      type?: SliverType;
      // ITEM 121 I4 — THE INK OPTIONS. Present ONLY when the page is in INK:
      // PageEditor passes this member in INK and omits it in TEXT, so in TEXT
      // the zone is ABSENT FROM THE DOM ENTIRELY — not hidden, not greyed. The
      // analog law is the reason and G3 is the precedent: a typewriter has no
      // nibs, and a greyed control for a capability the surface does not have
      // right now is a locked door wearing paint. (VISUAL 1a: the zone is the INK tab, ink/InkTab.tsx.)
      inkOptions?: InkOpts;
      captureItems: readonly string[];
    }
  | (SliverInk & {
      kind: 'draft';
      // this page's own id and emptiness, so formatLocked and the foot's toggle ask typewriterForPage, never the shared mirror [Sliver §2]
      pageId: string;
      pageEmpty: boolean;
      // PHASE 1 - the Actions section (Tags, Copy, Delete, Header/Footer). Present only on a born prose page; a screenplay host and an
      // unborn page pass none, and then the section is absent from the DOM, never greyed.
      actions?: PageActions;
      // A SCRIPT (TUTOR-B; Fable, Dec 22, 7:26 pm): only ScriptEditor passes this. The first Front tab is then Elements, the eight kinds of line, and the tabs say a script's words (reorg/pageTypes.ts).
      // `onPick` is one unchanging function (the list is memoised on it): a press is the key.
      script?: { current: ScriptElType | null; onPick: (type: ScriptElType) => void; form?: 'stage'; tags: PageActions['tags']; names: NamesHost };
      structure: StructureKind;
      onSwitchStructure: (next: StructureKind) => void;
      // ITEM 122 — the Draft rail gains an active state it never had. Optional,
      // so a caller that does not track a caret simply renders unlit buttons
      // exactly as before.
      format?: {
        onFormat: (action: FormatAction) => void;
        boldOn?: boolean; italicOn?: boolean; underlineOn?: boolean; strikeOn?: boolean; supOn?: boolean; subOn?: boolean;
        // the caret line's heading level (1-6), or null: H lights on a heading line [Sliver §3]
        headingLevel?: number | null;
        // the caret line is a quote (the Text menu's Quote Aa)
        quoteOn?: boolean;
        // the caret line's list (store/listKeys.ts listInfoAt): the lists' box lights what she has and shows Start At and Carry On From Above
        listInfo?: ListInfo | null;
      };
      // the page's declared kind and, under Research, its style guide; optional: the screenplay surface passes none, since a script page has already declared what it is [Sliver §4]
      type?: SliverType;
      pageKind?: PageKindSetting;
      onPickKind?: (next: PageKindSetting) => void;
      styleGuide?: StyleGuide;
      onPickStyleGuide?: (next: StyleGuide) => void;
      // the Templates picker's rows: the host decides what a press does (empty page: in place; a page with words: a new page); `selected` draws the current template chosen [Sliver §5]
      templates?: { key: TemplateKey; label: string; selected?: boolean; onApply: () => void }[];
    })
  // AB4 S5 — the Board's own hand tool(s). FX4 S6 — the Connect toggle
  // RETIRES (replaced by BoardEditor.tsx's own handle-drag thread gesture:
  // double-click the selected card's resize handle, drag, release inside a
  // target card); the sliver carries Add card alone now. Everything else
  // in the sliver (the goal foot, the instruments row) is shared furniture
  // every framed surface already carries — this union member only ever
  // governs SliverToolsBody's own per-mode section, same as
  // 'freewrite'/'draft' above.
  | (SliverInk & {
      kind: 'board';
      // B1 S3 — both optional now: on a system Board, BoardEditor.tsx
      // passes neither at all — "the sliver's Add action must be absent on
      // system boards," an absence in the DOM, not merely an inert click
      // (Delete on a derived card gets that inert-click treatment instead;
      // Add gets this one). Undefined, never a no-op function, is the
      // signal SliverToolsBody below reads to skip rendering each button.
      onAddCard?: () => void;
      // New page card: a real page, created and pinned to this board in one act (BoardEditor's onAddPageCard) [Sliver §6]
      onAddPageCard?: () => void;
      // B2 S5 — "Existing page…": beside FX6's New page card, a quiet
      // picker that PINS a chosen EXISTING page onto this board (membership,
      // never filing — see ExistingPagePicker.tsx's own header comment).
      // Same absent-not-disabled law as the two Add controls above: on a
      // system Board, BoardEditor.tsx passes none of the three at all.
      onAddExistingPage?: () => void;
      // B3 S3 — door 2: "From a deck…", beside the Board's own existing Add
      // options. Same absent-not-disabled law: BoardEditor.tsx passes this
      // only on an ordinary (non-system) Board.
      onAddFromDeck?: () => void;
    });

export interface SliverProps {
  content: SliverContent;
  // The page's current raw text, for the goal block's line-equivalents
  // progress (store/lineEquivalents.ts) — viewport-independent, computed
  // fresh on every render (cheap: a handful of string splits).
  goalText: string;
  // FX3 S5 — threaded through from the host (PageEditor.tsx has its own
  // `milestones` already; ScriptEditor.tsx has no milestones concept at all
  // and simply never passes this) so the relocated gear's Progress:Project
  // option can apply the SAME "no greyed states" silent-degrade rule
  // ModeStage.tsx's own gear always has (M1, canon Q3) — absent/false reads
  // as "no plan to project," exactly like a plan-less project already did.
  hasMilestones?: boolean;
  // THE REORG'S FRONT MENU (reorg/frontTabs.ts): the open page, passed by a writing host only while ?reorg=1 is on in Machina; absent, the
  // drawer is byte-for-byte today's
  front?: { entry: JournalEntry; host?: PartsHost; /** the publishing view is open (FINALIZE): TEXT and INK are greyed and PARTS only orders and ticks */ publishing?: boolean };
  /** VISUAL 1a.3 - open on mount (a Board reached by "Draw on a Board") */
  startOpen?: boolean;
  /** VISUAL 1a.3 - a Board's own height: while the INK tab is out, the drawer is never taller than the sheet it opens from */
  sheetHeight?: number;
}

export function Sliver({ content, goalText, hasMilestones, front, startOpen, sheetHeight }: SliverProps) {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const target = useWritingGoal();
  // B4: her own move to another Section rebuilds the page view, so this menu is born as the last one stood (reorg/menuCarry.ts)
  const [carried] = useState(() => (front?.entry ? frontCarry(front.entry.id) : null));
  const [open, setOpen] = useState(!!startOpen || !!carried);
  const { isWriting } = useWritingSession();
  // born open from the last Section, it stands still (no slide, no handle gliding into place) until she shuts it
  const [still, setStill] = useState(!!carried);
  useEffect(() => { if (!open) setStill(false); }, [open]);
  const rootRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = rootRef.current?.querySelector<HTMLElement>('.wz-sliver-panel');
    if (carried && panel) panel.scrollTop = frontScroll();
    return () => { noteFrontScroll(panel?.scrollTop ?? 0); };
  }, [carried]);
  // ARBOR v2 MOCKUP (?arbor2=1, Arbor only): the Tools drawer's cloth tabs (src/arbor2/drawerTabs.ts). In-session state; off the flag
  // or on another theme this is unused and the drawer is byte-for-byte today's.
  const sliverTheme = useTheme();
  const arbor2 = isArbor2() && sliverTheme === 'plateau';
  const [arborPick, setArborPick] = useState<ArborToolTab>('format');
  // THE REORG'S FRONT MENU (plan step 3.1, ?reorg=1 in Machina): TEXT · INK · PARTS. In-session state; off the switch it is unused
  const reorgFront = useReorgPiece('front') && !!front;
  const [frontPick, setFrontPick] = useState<FrontTab>((carried?.tab as FrontTab | undefined) ?? 'text');
  // Before You Export sends her to a Section she is already on (reorg/worldDoor.ts): its tools are this menu's Sections tab
  useEffect(() => {
    const show = () => { setFrontPick('parts'); setOpen(true); };
    window.addEventListener(SHOW_SECTIONS, show);
    return () => window.removeEventListener(SHOW_SECTIONS, show);
  }, []);

  // the open/close announcement is a layout effect keyed on `open`: a setState updater stays pure, every path that changes `open` announces, and the one-drawer hand-over lands before paint [Sliver §7]
  useLayoutEffect(() => {
    if (open) requestOpen('tools');
    else noteClosed('tools');
  }, [open]);

  // VISUAL 1a.3: her own closing of the drawer (grip, Ctrl+/, Esc) is marked, so another panel taking its place can be told apart from it
  // where the focus stood when she closed it, read BEFORE anything moves it: 'words' (her caret is live, left alone), 'drawer' (on the grip or a control of this menu, which is going away), 'away' (elsewhere)
  const byHandRef = useRef<'words' | 'drawer' | 'away' | null>(null);
  const markByHand = () => { const a = document.activeElement; byHandRef.current = a?.classList.contains('forward-only-editor') ? 'words' : a && rootRef.current?.contains(a) ? 'drawer' : 'away'; };
  // THE EDGE: opened for the first time on this Page, it opens on the menu last used on this side (store/pageEdge.ts); Ink is a pen in the hand, never picked up by itself
  const openedHere = useRef(open);
  const toLast = useRef<() => void>(() => undefined);
  const nothing = useRef(false);   // a Board with no pen (the Trash, a view with no canvas) has no left menu to open
  const toggleOpen = () => { if (nothing.current && !open) return; markByHand(); if (!open && !openedHere.current) toLast.current(); setOpen(o => !o); };
  const wasOpenRef = useRef(open);
  useEffect(() => {
    const was = wasOpenRef.current;
    wasOpenRef.current = open;
    const byHand = byHandRef.current;
    byHandRef.current = null;
    if (!was || open) return;
    // the drawer closed, by her own hand or by another panel taking its place: in BUILD, EDIT and on a Board the pen goes down with it (Fable, Nov 25: "keys must never go nowhere"), or the page
    // would stay in ink with its menu gone. Her own close also gives her caret back; another panel keeps the focus it took. Free Write is as it was.
    if (content.kind !== 'draft' && content.kind !== 'revise' && content.kind !== 'board') return;
    if (content.instrument?.value === 'ink') {
      content.instrument.onChange('text');
      if (byHand && byHand !== 'words') content.instrument.onPenDown?.();
    } else if (byHand === 'drawer') content.instrument?.onPenDown?.();   // pen up too (Fable, Nov 25): the grip must not keep the focus, or her next keys go nowhere
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Register this drawer's own close path, so an exclusion handoff shuts it
  // exactly the way the writer's own click would.
  useEffect(() => registerDrawer('tools', () => setOpen(false)), []);
  useEffect(() => registerOpener('tools', () => setOpen(true)), []);   // Nomad's doors, Ctrl+[ and a right-click on the ground open this menu (store/menusDrawers.ts)
  // #147: Wire In has no menus - however this one was asked open, it is shut before it is painted
  const wired = useWriteQuiet();   // #149: Free Write and Sprint too
  useLayoutEffect(() => { if (wired && open) setOpen(false); }, [wired, open]);

  // Esc closes the open drawer unless a control inside handled it; focus returns to the PAGE's editor (her caret where it was) when it was in the drawer, and stays on the page otherwise; a page with no editor (a Board) gets the tab [Sliver §8, bug-list #49: the focus used to stay on the tab and the next key went nowhere]
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const root = rootRef.current;
      // (nowhere counts as here: what she had pressed is gone, a renamed name's box or a row, and Esc must still give her words back. NOMAD, Dec 26)
      const inDrawer = !!root && !!document.activeElement && (document.activeElement === document.body || root.contains(document.activeElement));
      markByHand();
      setOpen(false);
      if (inDrawer && !backToScript()) (document.querySelector<HTMLElement>('.forward-only-editor') ?? boardStrip()?.querySelector<HTMLElement>('[data-board-edge="draw"], [data-map-tool="pen"]') ?? root?.querySelector<HTMLElement>('.wz-sliver-grip'))?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      // Ctrl + [ in every look (Fable, Dec 25: piece A), as Ctrl + / ; in Nomad nomad/keys.ts answers it, from the point it opens at
      if (e.key !== '/' && !(e.key === '[' && !e.altKey && !e.shiftKey && edgeHere(sliverTheme))) return;
      e.preventDefault();
      if (wired || menusAway()) return;   // #147: nothing in Wire In
      // on a Board the front tools are its strip: the key puts her on its first square (Fable, Dec 25, 4:00 am), and shuts the Ink menu if it stands open
      const first = !open && content.kind === 'board' && edgeHere(sliverTheme) ? boardStrip()?.querySelector<HTMLElement>('button') : null;
      if (first) { first.focus(); return; }
      toggleOpen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Review fix (post-CD1) — mirrors ModeStage's own pre-existing "opt-in
  // session timer" semantic (`firstWriteRef`: elapsed since the FIRST
  // KEYSTROKE, not since the surface mounted). The sliver had no keystroke
  // signal threaded to it, so the original cut anchored the clock to the
  // sliver's own mount instead — meaning it started counting the moment the
  // page loaded, even before the writer typed a single character (idle
  // reading time silently counted as "writing time"). goalText already
  // updates live on every keystroke (every host's own input handler feeds
  // it), so the first time it changes from its as-mounted value IS the
  // first-keystroke signal, with no new prop threading needed from the
  // three hosts. Captured once per Sliver mount (a fresh page = a fresh
  // clock), same as the pre-existing pattern.
  const initialGoalTextRef = useRef(goalText);
  const [firstWriteAt, setFirstWriteAt] = useState<number | null>(null);
  useEffect(() => {
    if (firstWriteAt === null && goalText !== initialGoalTextRef.current) {
      setFirstWriteAt(Date.now());
    }
  }, [goalText, firstWriteAt]);

  const done = target != null ? goalCount(goalText, target) : 0;
  const fraction = goalFraction(goalText, target);

  // the foot's gate reports up to the panel that carries the fade classes; the setter is stable, safe as an effect dependency [Sliver §9]
  const [popoutHold, setPopoutHold] = useState(false);

  // PHASE 1 - the left drawer's tab row (TEXT | INK). Only Free Write with an instrument has one; every other surface passes undefined and
  // shows no row. The labels are the theme's own words (the same lexicon terms the band's switch uses).
  const leftTabs = leftTabsFor(content.kind as DrawerKind, content.kind === 'freewrite' && !!content.instrument);
  // VISUAL 1a.3: the instrument of whatever surface this is. A Board's first tab is its own tools, under the theme's word for a Board
  const ink = content.kind === 'empty' ? undefined : content.instrument;
  const boardInk = content.kind === 'board' ? content.instrument : undefined;
  const sideTabs = leftTabs.length > 1 && content.kind === 'freewrite' && content.instrument
    ? {
        items: [{ id: 'text' as const, label: t('inkModeText') }, { id: 'ink' as const, label: t('inkModeInk') }],
        value: content.instrument.value,
        onChange: content.instrument.onChange,
        label: t('inkInstrument'),
      }
    : boardInk
    ? {
        items: [{ id: 'text' as const, label: t('railBoard') }, { id: 'ink' as const, label: t('inkModeInk') }],
        value: boardInk.value,
        onChange: boardInk.onChange,
        label: t('inkInstrument'),
      }
    : undefined;
  // ARBOR v2 MOCKUP - Format · Presets · Ink (r5, spec §9c: the r4 Font tab folds into Format, the main tab). The ink tab IS the instrument (picking it, or leaving it, calls the host's own
  // instrument switch exactly as TEXT | INK does), so the page's mode and the tab can never disagree.
  const arborKind = content.kind as DrawerKind;
  const arborInstrument = content.kind === 'freewrite' || content.kind === 'board' ? content.instrument : undefined;
  const arborList = arbor2 ? arborToolTabs(arborKind, !!arborInstrument) : [];
  const arborTab: ArborToolTab | undefined = !arbor2 ? undefined
    : arborInstrument?.value === 'ink' ? 'ink'
    : arborList.includes(arborPick) && arborPick !== 'ink' ? arborPick : (arborList.find((x) => x !== 'ink') ?? 'format');
  const ARBOR_WORD: Record<ArborToolTab, DeskTermId> = { format: 'railFormat', presets: 'sectionsPresets', ink: 'inkModeInk' };
  const arborTabs: DrawerTabsConfig<ArborToolTab> | undefined = arbor2 && arborList.length > 1 && arborTab
    ? {
        items: arborList.map((id) => ({ id, label: t(id === 'format' && content.kind === 'board' ? 'railBoard' : ARBOR_WORD[id]) })),
        value: arborTab,
        onChange: (v: ArborToolTab) => {
          setArborPick(v);
          if (arborInstrument) arborInstrument.onChange(v === 'ink' ? 'ink' : 'text');
        },
        label: t('inkInstrument'),
      }
    : undefined;

  // THE REORG'S FRONT MENU - TEXT · INK · PARTS (the prototype's frontMenu). As Arbor's tabs, the INK tab IS the instrument: picking it, or
  // leaving it, calls the host's own instrument switch, so the page's mode and the tab never disagree.
  const frontInstrument = ink;   // VISUAL 1a.3: BUILD and EDIT pass one too (the INK tab of the stage table)
  // THE JOURNAL'S SECTIONS TAB IS OFF (Nick, Nov 30; section 8). While Publish is up, that tab holds what goes out, so it stays then.
  const noSections = !!front?.entry && !front.publishing && isJournalPage(front.entry);
  // NAMES IN INK'S PLACE: a script's always; a story's where it has the Front menu, Draft and Revise (reorg/middleTab.ts). With the pen down it is Ink.
  const storyMiddle = useMiddleTab(reorgFront ? front?.entry?.id : undefined, open);
  const namesHere = (content.kind === 'draft' && !!content.script) || (storyMiddle === 'names' && frontInstrument?.value !== 'ink');
  const figuresHere = !namesHere && storyMiddle === 'figures' && frontInstrument?.value !== 'ink' && content.kind !== 'freewrite';   // FIGURES in Ink's place: a Paper's, a Work's, an Article's (reorg/FiguresTab.tsx)
  const frontList = reorgFront ? frontTabsFor(content.kind as DrawerKind, !!frontInstrument, namesHere, figuresHere).filter((id) => id !== 'parts' || !noSections) : [];
  const frontTab: FrontTab | undefined = !frontList.length ? undefined
    : front?.publishing ? 'parts'
    : frontInstrument?.value === 'ink' ? 'ink'
    : frontList.includes(frontPick) && frontPick !== 'ink' ? frontPick : 'text';
  useLayoutEffect(() => { noteFrontMenu(open, frontTab ?? ''); }, [open, frontTab]);
  // THE TEXT TAB BY TYPE OF PAGE (Fable, Dec 22, 9:19 pm; reorg/TypedTextTab.tsx): a typed Page in Draft takes its type's layout, and its eye stands in the foot bar (10:13 pm)
  const typed = useTypedMenus(reorgFront && frontTab === 'text' && content.kind === 'draft' && content.structure !== 'screenplay' ? front?.entry?.id : undefined, open);
  // THE TEXT MENU (EXPORT, Fable Dec 25; reorg/TextMenu.tsx): a Page of words in Draft or Revise, in Machina, Arbor and Flux; Nomad keeps the tab below. It draws its own foot, so the drawer's stands empty
  const textMenu = reorgFront && frontTab === 'text' && !oldNomad(sliverTheme) && (content.kind === 'draft' || content.kind === 'revise') && !(content.kind === 'draft' && (content.structure === 'screenplay' || !!content.script))
    && !!front?.entry && front.entry.pageType !== 'script' && front.entry.pageType !== 'board';
  // THE ONE SET OF WORDS (Nick, Nov 30): the tabs read Text · Ink · Sections in every theme; with the switch off, a kind-head theme's first tab takes its Format word again
  const FRONT_WORD: Record<FrontTab, DeskTermId> = { text: frontKindHead(sliverTheme) && !oneWordsFor(sliverTheme) ? 'railFormat' : 'inkModeText', ink: 'inkModeInk', parts: 'reorgFrontParts', names: 'scriptNames', figures: 'reorgMiddleFigures' };
  // the Page's own type may give a tab its word (reorg/pageTypes.ts tabWordFor: only where its inside is built); a Page with no type keeps the theme's word
  const frontType = front?.entry ? menuTypeOf(front.entry.id) : null;
  // the middle one says what it holds, Names or Ink, whatever the type's own word there is
  const frontWord = (id: FrontTab): string => (id === 'text' || id === 'parts' ? tabWordFor(frontType, id) : null) ?? t(FRONT_WORD[id]);
  const frontTabs: DrawerTabsConfig<FrontTab> | undefined = frontTab
    ? {
        items: frontList.map((id) => (front?.publishing && id !== 'parts' ? { id, label: frontWord(id), disabled: true, title: t('reorgPubFrozen') } : { id, label: frontWord(id) })),
        value: frontTab,
        onChange: (v: FrontTab) => {
          if (front?.publishing && v !== 'parts') return;
          setFrontPick(v);
          if (frontInstrument && (v === 'ink') !== (frontInstrument.value === 'ink')) frontInstrument.onChange(v === 'ink' ? 'ink' : 'text');
        },
        label: t('reorgFrontLabel'),
      }
    : undefined;
  // THE EDGE (reorg/edge/PageEdge.tsx; Fable, Dec 25): this menu's tabs stand as icons on the Page's left edge, in Machina, Arbor and Flux; a Board has its own strip. A Page with no row of tabs (not born yet) has the one it opens on
  const edge = edgeHere(sliverTheme) && content.kind !== 'board';
  const square = useEdgeSquare();
  const named = useRailNames();
  // A BOARD'S LEFT MENU IS ITS INK, IN THE SAME FRAME (Fable, Dec 25, 4:00 am: "everything the Board tab held is on the strip: that tab goes"). It opens beside the strip, whose Draw (a Map's Pen) is its tab; the old handle is only its ×.
  const boardFrame = edgeHere(sliverTheme) && content.kind === 'board';
  const boardRow: DrawerTabsConfig<string> | undefined = boardFrame && boardInk ? { items: [{ id: 'ink', label: t('inkModeInk') }], value: 'ink', onChange: () => boardInk.onChange('ink'), label: t('inkInstrument') } : undefined;
  const edgeRow: DrawerTabsConfig<string> | undefined = boardFrame ? boardRow : !edge ? undefined
    : (frontTabs ?? sideTabs ?? { items: [{ id: 'text', label: t('inkModeText') }], value: 'text', onChange: () => undefined, label: t('reorgFrontLabel') }) as DrawerTabsConfig<string>;
  const edgePress = (id: string) => {
    if (!edgeRow) return;
    if (open && edgeRow.value === id) { toggleOpen(); return; }
    if (edgeRow.value !== id) edgeRow.onChange(id);
    setOpen(true);
  };
  nothing.current = boardFrame && !boardRow;
  // the menu and the pen go together there: it opens with the pen in her hand, and goes when the pen is put down (a press on Draw, or Esc)
  const inked = boardInk?.value === 'ink', wasInked = useRef(inked);
  useEffect(() => { const was = wasInked.current; wasInked.current = inked; if (boardFrame && was && !inked) setOpen(false); }, [boardFrame, inked]);
  // the strip stands between the Board's edge and its menu: its own width, as it is drawn (names on or off, a Board's or a Map's)
  const [stripW, setStripW] = useState(0);
  useLayoutEffect(() => {
    if (!boardFrame || !open) return undefined;
    const read = () => setStripW(boardStrip()?.offsetWidth ?? 0);
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [boardFrame, open, named]);
  toLast.current = () => { if (boardFrame) { boardRow?.onChange('ink'); return; } const id = lastMenu('left'); if (edgeRow && id !== edgeRow.value && edgeRow.items.some((i) => i.id === id && !i.disabled)) edgeRow.onChange(id); };
  const edgeValue = edgeRow?.value, atRest = edge && edgeRow ? restTab('left', edgeRow.items) : undefined;   // the tab last used here stands at rest (store/pageEdge.ts)
  useEffect(() => { if (!open || !edgeValue || boardFrame) return; openedHere.current = true; noteLastMenu('left', edgeValue); }, [open, edgeValue, boardFrame]);
  // openMenuAt (store/menusDrawers.ts): the row as it stands on this surface, at the tab asked for; a tab that is not here, or is greyed, opens nothing
  const rowNow = useRef<DrawerTabsConfig<string> | undefined>();
  rowNow.current = (edgeRow ?? frontTabs ?? arborTabs ?? sideTabs) as DrawerTabsConfig<string> | undefined;
  const quietNow = useRef(wired);
  quietNow.current = wired;
  useEffect(() => registerTabOpener('tools', (id) => {
    const row = rowNow.current, item = row?.items.find((i) => i.id === id);
    if (quietNow.current || !row || !item || item.disabled || item.locked) return false;
    if (row.value !== id || id === 'ink') row.onChange(id);
    setOpen(true);
    return true;
  }), []);

  return (
    // data-menus-dock / data-menus-handle are behaviour-free contract markers the menus probe binds to, so it keeps testing the invariant if class names change [Sliver §10]
    <div className="wz-sliver" ref={rootRef} data-open={open ? 'true' : 'false'} data-carried={still ? '' : undefined} data-thin-bar={reorgFront ? '' : undefined} data-menus-dock=""
      data-edge={edge ? '' : boardFrame ? 'board' : undefined} data-edge-tab={edgeRow?.value} style={edge ? ({ '--wz-edge-w': `${square.w}px`, '--wz-edge-h': `${square.h}px` } as CSSProperties) : boardFrame ? ({ '--wz-edge-w': `${stripW}px` } as CSSProperties) : undefined}>
      {edge && edgeRow && <PageEdge side="left" items={edgeRow.items} value={edgeRow.value} label={edgeRow.label} idPrefix="wz-sliver" open={open} named={named} onChange={edgeRow.onChange} onPress={edgePress} />}
      <button
        type="button"
        data-menus-handle=""
        className="wz-sliver-grip"
        data-front={reorgFront ? 'true' : undefined}
        aria-expanded={open}
        aria-label={open ? t('sliverClose') : t('sliverOpen')}
        title={`${open ? t('sliverClose') : t('sliverOpen')} (${SLIVER_SHORTCUT_LABEL})`}
        onClick={toggleOpen}
        tabIndex={(edge || boardFrame) && !open ? -1 : undefined}
      >
        <span className="wz-sliver-grip-glyph" aria-hidden="true">{edge || boardFrame ? <EdgeHandleMark side="left" open={open} mark={atRest} word={named ? edgeRow?.items.find((i) => i.id === atRest)?.label ?? t('edgeTools') : undefined} /> : drawerArrow('left', open)}</span>
        {/* with the drawer shut, the arrow tab carries a tiny pen while the page is in INK: a state in the tab's olive, never brass; absent in TEXT [Sliver §11] */}
        {content.kind === 'freewrite' && content.instrument?.value === 'ink' && (
          <span className="wz-sliver-grip-mark" data-instrument="ink" aria-hidden="true">{TIP_ICONS.pen}</span>
        )}
        {content.kind !== 'freewrite' && ink?.value === 'ink' && (
          <span className="wz-sliver-grip-mark" data-instrument="ink" aria-hidden="true">{TIP_ICONS.pen}</span>
        )}
      </button>

      {/* data-popout-hold rides the PANEL, not the tray: a faded ancestor caps every child's opacity, and the tray may not leave the drawer; with no pop-out open it reads 'false' and nothing changes [Sliver §12] */}
      <div className="wz-sliver-panel chrome-fade desk-dissolve" ref={(el) => setDrawerInert(el, !open)} aria-hidden={!open} data-open={open ? 'true' : 'false'} data-popout-hold={popoutHold ? 'true' : 'false'}
        style={sheetHeight && boardInk?.value === 'ink' ? { maxHeight: sheetHeight } : undefined}>
        {/* PHASE 1 - the sliding layer: the panel above is the clip and the scroller; <SideDrawer> is what slides in from behind the tab,
            with the TEXT | INK tab row when this surface has an instrument. The goal foot and the instruments row ride every tab. */}
        <SideDrawer quiet={{ shut: !open, typing: isWriting, page: front?.entry?.id }} side="left" idPrefix="wz-sliver" tabs={(edgeRow ?? frontTabs ?? arborTabs ?? sideTabs) as DrawerTabsConfig<string> | undefined} edge={edge ? { bare: edgeRow?.value === 'names' } : boardFrame ? {} : undefined} foot={content.kind === 'board' || textMenu ? undefined : (<>
        {/* A BOARD HAS NO PROGRESS TRACKING (Nick, Dec 4): no goal foot, no switch, no menu, on either tab; the foot is empty there, and nothing saved changes */}
        {/* THE REORG: the session (the goal, what it counts, the timer, progress) is DOCS' last group (reorg/panels/DocsPanel.tsx; Fable, Nov 20),
            so the Front menu's foot no longer carries it: no goal foot, no Progress switch, no Progress block; the Typewriter's block stays */}
        {!reorgFront && <SliverGoalFoot target={target} done={done} fraction={fraction} timerOn={settings.timer} firstWriteAt={firstWriteAt} />}
        {/* FX3 S5 — the foot's new instruments row, beneath the goal block.
            Nested inside THIS panel (which already carries chrome-fade
            desk-dissolve) so its own open gear/instruments popovers dissolve
            on a keystroke through the exact same ambient mechanism, with no
            separate close-on-keystroke logic of its own (S6's "one
            vanishing engine" requirement — see the panel's own header
            comment on the dissolve law). */}
        {/* the foot is universal on page-writing surfaces (prose and screenplay): its menu mounts and its settings persist here; never on card or board tools [Sliver §14] */}
        <SliverInstrumentRow
          // FIND (stage menus T3, Nick's word; Fable, Nov 21: "opens YOUR Find & Replace in this Doc (no second finder)"): in BUILD and EDIT only, on the Text tab; the one search, on this Page
          // and on a script's Names, whose foot stood empty (the Wrizors' picture menus-1-02; Fable, Dec 22, 10:13 pm)
          // gone where the Edge stands (Fable, Dec 25, 1:58 am: "the Front menu's magnifier goes"): Search is in the top row and on Ctrl + F
          lead={!edge && reorgFront && (frontTab === 'text' || frontTab === 'names' || frontTab === 'figures') && front?.entry && (content.kind === 'draft' || content.kind === 'revise')
            ? <button type="button" className="wz-sliver-item wz-sliver-item-btn wz-front-find" data-front-find="" data-tip={t('reorgFrontFind')} aria-label={t('reorgFrontFind')} onClick={() => { openSearch('bar'); setSearchReach('doc'); }}><FindIcon /></button> : null}
          tail={typed && front?.entry ? <EyeFoot entryId={front.entry.id} typed={typed} /> : null}
          // PARKED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is one place, a fold on the Text tab, in all four themes). The foot's icon, as it stood, verbatim:
          // setup={reorgFront && frontTab === 'text' && front?.entry && (content.kind === 'draft' || content.kind === 'revise') ? <>
          //   {!frontKindHead(sliverTheme) && <V2PageSetup entryId={front.entry.id} fallback={front.entry} label={t('reorgDocPageSetup')} />}
          // </> : null}
          setup={null}
          hasMilestones={hasMilestones}
          pageId={content.kind === 'draft' ? content.pageId : undefined}
          pageEmpty={content.kind === 'draft' ? content.pageEmpty : undefined}
          target={target}
          typewriterAvailable={content.kind === 'freewrite'}
          session={!reorgFront}
          goalText={goalText}
          onPopoutHold={setPopoutHold}
        />
        </>)}>
        <SliverToolsBody content={content} menuOpen={open} arborTab={arborTab} frontTab={frontTab} frontEntry={reorgFront ? front?.entry : undefined} frontHost={reorgFront ? front?.host : undefined} frontPublishing={reorgFront && !!front?.publishing} typed={typed} textMenu={textMenu} />
        </SideDrawer>
      </div>
      {reorgFront && <FrontBar />}
    </div>
  );
}

/** Line icons for the Draft strip. Alignment is a stack of lines. Indent is
 *  those lines with an arrow, so it does not read as Back or as a tab key. */
/** THE FRONT MENU'S TEXT TAB (POLISH, Dec 13; Fable's orders of 3:01 am step 6 and 10:32 am): ONE LIT BOX round the style picker and B, I, U (the Wrizors' Nov 30 rule: a 1 px accent border on a slightly lighter ground);
 *  alignment and the lists on one line; strike, super, sub, the quote, spacing, the notes and the symbols under More. Every press is the drawer's own act (the same onFormat). */
type V2Format = NonNullable<Extract<SliverContent, { kind: 'draft' }>['format']>;
/** The parts of a Front menu tab that wear one of Nick's glyphs (Nomad's parts row). */
type NomadPart = 'font' | 'format' | 'kind' | 'presets';

/** The Paragraph box: Paragraph and the three headings. */
function ParaBox({ format, t }: { format: V2Format; t: (term: DeskTermId) => string }) {
  const [pick, setPick] = useState(false);
  const level = format.headingLevel ?? 0;
  const styles = [['para', 'reorgParaP', 0], ['h1', 'reorgParaH1', 1], ['h2', 'reorgParaH2', 2], ['h3', 'reorgParaH3', 3]] as const;
  const current = styles.find((x) => x[2] === level) ?? styles[0];
  return (
      <div className="reorg-v2-style">
        <button type="button" className="reorg-v2-style-btn" data-v2-style="" aria-haspopup="menu" aria-expanded={pick} onClick={() => setPick((o) => !o)}>
          <span>{level > 3 ? `H${level}` : t(current[1])}</span><span aria-hidden="true">▾</span>
        </button>
        {pick && (
          <div className="reorg-v2-style-menu" role="menu">
            {styles.map(([act, word, lv]) => (
              <button key={act} type="button" role="menuitem" className="reorg-v2-style-item" data-para-pick={act} data-on={lv === level ? 'true' : 'false'} onClick={() => { format.onFormat(act); setPick(false); }}>{t(word)}</button>
            ))}
          </div>
        )}
      </div>
  );
}

function TextV2Format({ format, t, wide }: { format: V2Format; t: (term: DeskTermId) => string; wide: boolean }) {
  const level = format.headingLevel ?? 0;
  const f = (a: FormatAction) => () => format.onFormat(a);
  // strike, super, sub, the quote and spacing: under More in one column, standing open where the menu is wide enough for two
  const more = (
      <div className="wz-sliver-format" data-v2-more-row="" onMouseDown={(e) => e.preventDefault()}>
        <button type="button" className="mode-tbtn" data-on={format.strikeOn ? 'true' : 'false'} aria-pressed={!!format.strikeOn} title={t('stylingStrike')} onClick={f('strike')}><s>S</s></button>
        <button type="button" className="mode-tbtn" data-style-pick="sup" data-on={format.supOn ? 'true' : 'false'} aria-pressed={!!format.supOn} title={t('reorgStyleSup')} aria-label={t('reorgStyleSup')} onClick={f('sup')}>x<sup>2</sup></button>
        <button type="button" className="mode-tbtn" data-style-pick="sub" data-on={format.subOn ? 'true' : 'false'} aria-pressed={!!format.subOn} title={t('reorgStyleSub')} aria-label={t('reorgStyleSub')} onClick={f('sub')}>x<sub>2</sub></button>
        <button type="button" className="mode-tbtn" data-format-glyph="quote" title={t('draftQuote')} aria-label={t('draftQuote')} onClick={f('quote')}><FormatMark kind="quote" /></button>
        <button type="button" className="mode-tbtn" title={t('draftSpacing')} onClick={f('spacing')}>&para;</button>
      </div>
  );
  return (<>
    <div className="reorg-v2-lit" data-v2-lit="" role="group" onMouseDown={(e) => e.preventDefault()}>
      <ParaBox format={format} t={t} />
      <button type="button" className="mode-tbtn" data-on={format.boldOn ? 'true' : 'false'} aria-pressed={!!format.boldOn} title={t('stylingBold')} onClick={f('bold')}><b>B</b></button>
      <button type="button" className="mode-tbtn" data-on={format.italicOn ? 'true' : 'false'} aria-pressed={!!format.italicOn} title={t('stylingItalic')} onClick={f('italic')}><i>I</i></button>
      <button type="button" className="mode-tbtn" data-on={format.underlineOn ? 'true' : 'false'} aria-pressed={!!format.underlineOn} title={t('stylingUnderline')} onClick={f('underline')}><u>U</u></button>
      {/* on a heading line, today's two steps through all six levels (the picker lists three) */}
      {level ? (<>
        <button type="button" className="mode-tbtn" data-heading-step="up" title={t('draftHeadingUp')} aria-label={t('draftHeadingUp')} onClick={f('heading-up')}>+</button>
        <button type="button" className="mode-tbtn" data-heading-step="down" title={t('draftHeadingDown')} aria-label={t('draftHeadingDown')} onClick={f('heading-down')}>&minus;</button>
      </>) : null}
    </div>
    <div className="wz-sliver-format reorg-v2-line" onMouseDown={(e) => e.preventDefault()}>
      <ListsBox onFormat={format.onFormat} t={t} info={format.listInfo} />
      <button type="button" className="mode-tbtn" data-format-glyph="outdent" title={t('draftOutdent')} aria-label={t('draftOutdent')} onClick={f('outdent')}><FormatMark kind="outdent" /></button>
      <button type="button" className="mode-tbtn" data-format-glyph="indent" title={t('draftIndent')} aria-label={t('draftIndent')} onClick={f('indent')}><FormatMark kind="indent" /></button>
      <span className="reorg-v2-gap" aria-hidden="true" />
      <button type="button" className="mode-tbtn" data-format-glyph="align-left" title={t('draftAlignLeft')} aria-label={t('draftAlignLeft')} onClick={f('align-left')}><FormatMark kind="left" /></button>
      <button type="button" className="mode-tbtn" data-format-glyph="align-center" title={t('draftAlignCenter')} aria-label={t('draftAlignCenter')} onClick={f('align-center')}><FormatMark kind="center" /></button>
      <button type="button" className="mode-tbtn" data-format-glyph="align-right" title={t('draftAlignRight')} aria-label={t('draftAlignRight')} onClick={f('align-right')}><FormatMark kind="right" /></button>
    </div>
    {wide && more}
    <TextFold k="more" on label={t('reorgTextMore')}>
      {!wide && more}
      <div className="wz-sliver-format reorg-text-notes" onMouseDown={(e) => e.preventDefault()}>
        <button type="button" className="mode-tbtn" data-note-pick="footnote" title={t('reorgNoteFootnote')} aria-label={t('reorgNoteFootnote')} onClick={f('footnote')}>{t('reorgNoteFootnote')}</button>
        <button type="button" className="mode-tbtn" data-note-pick="endnote" title={t('reorgNoteEndnote')} aria-label={t('reorgNoteEndnote')} onClick={f('endnote')}>{t('reorgNoteEndnote')}</button>
      </div>
      <TextFold k="symbols" on label={t('reorgTextSymbols')}><SymbolPicker /></TextFold>
    </TextFold>
  </>);
}

// PARKED (POLISH, Dec 18): the foot icon for Page Setup is replaced by the Text tab's Page Setup fold (reorg/PageSetupFolds.tsx). As it stood, verbatim:
// /** The Text tab's foot icon for Page Setup, beside Find: Page Setup's own zone, opened from the foot. */
// function V2PageSetup({ entryId, fallback, label }: { entryId: string; fallback: JournalEntry; label: string }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <>
//       <button type="button" className="wz-sliver-item wz-sliver-item-btn wz-front-find wz-v2-setup" data-v2-setup="" aria-expanded={open} aria-label={label} data-tip={label} onClick={() => setOpen((o) => !o)}>
//         <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="5" y="3" width="14" height="18" rx="1" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>
//       </button>
//       {open && <div className="wz-v2-setup-pop" data-v2-setup-pop=""><PageSetupZone entry={getJournalEntry(entryId) ?? fallback} switches /></div>}
//     </>
//   );
// }

/** A list, not a lone dot. The mark at the left of the lines is the style. */
function BulletMark({ kind }: { kind: 'disc' | 'circle' | 'square' }) {
  const ys = [3, 8, 13];
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="wz-format-mark">
      {ys.map((y) => kind === 'square'
        ? <rect key={y} x="1.2" y={y - 1.15} width="2.3" height="2.3" fill="currentColor" />
        : <circle key={y} cx="2.35" cy={y} r="1.15" fill={kind === 'disc' ? 'currentColor' : 'none'} stroke={kind === 'circle' ? 'currentColor' : 'none'} strokeWidth="1.3" />)}
      <path d="M6 3h8M6 8h8M6 13h6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** The numbers' own sign, three counted lines, as the picture draws it (menus-r2-10): it was the word "1." beside a row of signs. */
function NumbersMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="wz-format-mark" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 3h7M7 8h7M7 13h5.5" strokeWidth="1.5" />
      <path d="M1.7 2.1L2.8 1.4V4.7M1.6 6.9Q2.7 5.9 3.6 6.7Q4.1 7.4 1.6 9.6H3.9M1.6 11.8Q3 10.9 3.6 11.8Q3.8 12.7 2.6 12.9Q4 13 3.7 14.2Q3 15.2 1.5 14.5" strokeWidth="1" />
    </svg>
  );
}

// THE LISTS' BOX (Fable, Dec 22, 10:34 pm; picture menus-r2-10): two buttons, bullets and numbers, each with its ▾, and ONE box under the row: Bullets (six), Numbers and Letters (six), Levels (three), Start At, Carry On From Above.
// Every press is the editor's own onFormat: the kinds are the draft's format actions, Start At and Carry On are list-start-up / list-start-down / list-carry. The box reads the caret line's list (listInfo) to light what she has.
const BULLET_PICKS: readonly { action: FormatAction; kind: string; glyph: string; term: DeskTermId }[] = [
  { action: 'bullet', kind: 'bullet', glyph: '\u2022', term: 'draftBullet' },
  { action: 'bullet-circle', kind: 'bullet-circle', glyph: '\u25E6', term: 'draftBulletCircle' },
  { action: 'bullet-square', kind: 'bullet-square', glyph: '\u25AA', term: 'draftBulletSquare' },
  { action: 'bullet-dash', kind: 'bullet-dash', glyph: '\u2013', term: 'draftBulletDash' },
  { action: 'bullet-arrow', kind: 'bullet-arrow', glyph: '\u2192', term: 'draftBulletArrow' },
  { action: 'bullet-tick', kind: 'bullet-tick', glyph: '\u2713', term: 'draftBulletTick' },
];
const NUMBER_PICKS: readonly { action: FormatAction; kind: string; rows: readonly string[] }[] = [
  { action: 'number', kind: 'decimal-dot', rows: ['1.', '2.', '3.'] },
  { action: 'number-paren', kind: 'decimal-paren', rows: ['1)', '2)', '3)'] },
  { action: 'number-lower-alpha', kind: 'lower-alpha', rows: ['a.', 'b.', 'c.'] },
  { action: 'number-upper-alpha', kind: 'upper-alpha', rows: ['A.', 'B.', 'C.'] },
  { action: 'number-lower-roman', kind: 'lower-roman', rows: ['i.', 'ii.', 'iii.'] },
  { action: 'number-upper-roman', kind: 'upper-roman', rows: ['I.', 'II.', 'III.'] },
];
// the three level sets are the three kinds that decide how the inner levels count: 1 a i (decimal), I A 1 (upper roman), 1 1.1 1.1.1 (outline)
const LEVEL_PICKS: readonly { action: FormatAction; kind: string; rows: readonly string[] }[] = [
  { action: 'number', kind: 'decimal-dot', rows: ['1.', 'a.', 'i.'] },
  { action: 'number-upper-roman', kind: 'upper-roman', rows: ['I.', 'A.', '1.'] },
  { action: 'number-outline', kind: 'outline', rows: ['1', '1.1', '1.1.1'] },
];

function ListsBox({ onFormat, t, info, inked }: { onFormat: (action: FormatAction) => void; t: (term: DeskTermId) => string; info?: ListInfo | null; /** in the Text menu every picture names itself in the menu's own pop-up (Nick, Dec 4), never the browser's */ inked?: boolean }) {
  const [open, setOpen] = useState(false);
  const [which, setWhich] = useState<'bullets' | 'numbers'>('bullets');
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  // THE BOX IS AS WIDE AS THE MENU (the picture; Fable, Dec 23): it hung from its button at 320 and ran out under the page's edge, with the sixth bullet, the plus and the switch out of sight. Measured from the menu's
  // body when it opens and when the menu changes width, so one column, two columns and Nomad's small menu each give it their whole width.
  const [span, setSpan] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const at = wrap.current, body = at?.closest<HTMLElement>('.wz-sliver-body');
    if (!open || !at || !body) return undefined;
    const read = () => { const a = at.getBoundingClientRect(), b = body.getBoundingClientRect(), cs = getComputedStyle(body); const left = b.left + body.clientLeft + parseFloat(cs.paddingLeft);
      const w = Math.round(body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), x = Math.round(left - a.left); setSpan((s) => (s && s.x === x && s.w === w ? s : { x, w })); };
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read); ro.observe(body);
    return () => ro.disconnect();
  }, [open]);
  const tip = (word: string) => (inked ? { 'data-tip': word } : { title: word });
  const num = info && info.list === 'number' ? info : null;
  const on = (kind: string): 'true' | 'false' => (info && info.kind === kind ? 'true' : 'false');
  const toggle = (w: 'bullets' | 'numbers') => { if (open && which === w) setOpen(false); else { setWhich(w); setOpen(true); } };
  const sample = (rows: readonly string[], deep?: boolean) => (
    <span className="wz-lists-sample" aria-hidden="true">
      {rows.map((r, k) => (<span key={k} className="wz-lists-row" style={deep ? { paddingLeft: `${k * 0.7}em` } : undefined}><i>{r}</i><b /></span>))}
    </span>
  );
  return (
    <div className="wz-lists" ref={wrap} data-lists-open={open ? 'true' : 'false'}>
      <button type="button" className="mode-tbtn" data-format-glyph="bullet" data-lists-kind="bullets" {...tip(t('draftBullet'))} aria-label={t('draftBullet')} onClick={() => onFormat('bullet')}><BulletMark kind="disc" /></button>
      <button type="button" className="mode-tbtn wz-bullet-toggle" data-lists-toggle="bullets" data-on={open && which === 'bullets' ? 'true' : 'false'} aria-expanded={open && which === 'bullets'} aria-label={t('draftListBullets')} {...tip(t('draftListBullets'))} onClick={() => toggle('bullets')}><span aria-hidden="true">{'\u25BE'}</span></button>
      <button type="button" className="mode-tbtn" data-format-glyph="number" data-lists-kind="numbers" {...tip(t('draftListNumbers'))} aria-label={t('draftListNumbers')} onClick={() => onFormat('number')}><NumbersMark /></button>
      <button type="button" className="mode-tbtn wz-bullet-toggle" data-lists-toggle="numbers" data-on={open && which === 'numbers' ? 'true' : 'false'} aria-expanded={open && which === 'numbers'} aria-label={t('draftListNumbers')} {...tip(t('draftListNumbers'))} onClick={() => toggle('numbers')}><span aria-hidden="true">{'\u25BE'}</span></button>
      {open && (
        <div className="wz-lists-box" role="group" data-lists-box style={span ? { left: span.x, width: span.w } : undefined}>
          <div className="wz-sliver-h wz-lists-head">{t('draftListBulletsHead')}</div>
          <div className="wz-lists-grid">
            {BULLET_PICKS.map((b) => (
              <button key={b.action} type="button" className="wz-lists-chip" data-list-pick={b.action} data-on={on(b.kind)} aria-pressed={on(b.kind) === 'true'} {...tip(t(b.term))} aria-label={t(b.term)} onClick={() => onFormat(b.action)}>
                {sample([b.glyph, b.glyph, b.glyph])}
              </button>
            ))}
          </div>
          <div className="wz-sliver-h wz-lists-head">{t('draftListNumbersHead')}</div>
          <div className="wz-lists-grid">
            {NUMBER_PICKS.map((n) => (
              <button key={n.action} type="button" className="wz-lists-chip" data-list-pick={n.action} data-on={on(n.kind)} aria-pressed={on(n.kind) === 'true'} aria-label={`${t('draftListNumbersHead')} ${n.rows.join(' ')}`} onClick={() => onFormat(n.action)}>
                {sample(n.rows)}
              </button>
            ))}
          </div>
          <div className="wz-sliver-h wz-lists-head">{t('draftListLevelsHead')}</div>
          <div className="wz-lists-grid wz-lists-grid--levels">
            {LEVEL_PICKS.map((n) => (
              <button key={n.kind} type="button" className="wz-lists-chip" data-list-level={n.kind} data-on={on(n.kind)} aria-pressed={on(n.kind) === 'true'} aria-label={`${t('draftListLevelsHead')} ${n.rows.join(' ')}`} onClick={() => onFormat(n.action)}>
                {sample(n.rows, true)}
              </button>
            ))}
          </div>
          <div className="wz-lists-line" data-lists-start>
            <span>{t('draftListStartAt')}</span>
            <span className="wz-lists-step">
              <button type="button" className="wz-lists-stepbtn" data-list-pick="list-start-down" disabled={!num} aria-label={t('draftListStartDown')} {...tip(t('draftListStartDown'))} onClick={() => onFormat('list-start-down')}>&minus;</button>
              <output className="wz-lists-start" data-list-start>{num ? num.start : 1}</output>
              <button type="button" className="wz-lists-stepbtn" data-list-pick="list-start-up" disabled={!num} aria-label={t('draftListStartUp')} {...tip(t('draftListStartUp'))} onClick={() => onFormat('list-start-up')}>+</button>
            </span>
          </div>
          <div className="wz-lists-line" data-lists-carry>
            <span>{t('draftListCarry')}</span>
            <button type="button" role="switch" className="wz-lists-switch" data-list-pick="list-carry" aria-checked={!!num && num.carry} data-on={num && num.carry ? 'true' : 'false'} disabled={!num} aria-label={t('draftListCarry')} onClick={() => onFormat('list-carry')}><span aria-hidden="true" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

// only a template row a theme renamed away from the canonical word gets a "?"; the set is named here because the lexicon's OVERRIDES is not exported [Sliver §16]
const THEME_UNIQUE_TEMPLATES: Record<ThemeId, ReadonlySet<TemplateKey>> = {
  plateau: new Set(),
  flux: new Set(['blank', 'screenplay', 'outline', 'title', 'bibliography']),
  // Machina's forms do not map 1:1 onto the five template rows, so its rows keep the canonical words and get no "?" [Sliver §17]
  machina: new Set(),
  nomad: new Set(),   // Nomad's rows keep the one set of words (Nomad, Dec 1)
  volant: new Set(),
};
const TEMPLATE_HELP_KEYS: Record<TemplateKey, DeskTermId> = {
  blank: 'helpTemplateBlank',
  screenplay: 'helpTemplateScreenplay',
  outline: 'helpOutline',
  title: 'helpTitlePage',
  bibliography: 'helpTemplateBibliography',
};

function SliverToolsBody({ content, menuOpen, arborTab, frontTab, frontEntry, frontHost, frontPublishing, typed, textMenu }: { content: SliverContent; menuOpen: boolean; arborTab?: ArborToolTab; frontTab?: FrontTab; frontEntry?: JournalEntry; frontHost?: PartsHost; frontPublishing?: boolean; typed?: TypedMenus | null; textMenu?: boolean }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  // while Typewriter is on the whole Format group is greyed; the hook is called above the early return (hook order), and its result is only the fallback to this page's own typewriterForPage [Sliver §18]
  const settings = useWritingSettings();

  // The Front menu's Text tab: Font and Format stand side by side once the menu has V2_TWO_COLUMNS px of its own inside; narrower, one column. Measured on the body, so it follows the menu, not the window: 310 is between the menu's inside at a 1366 window (291) and at 1920 (332). offsetWidth, so a scrollbar coming and going cannot flip the columns.
  // (above the early returns: hooks)
  const v2 = frontTab === 'text';
  const v2Body = useRef<HTMLDivElement>(null);
  const [v2Wide, setV2Wide] = useState(false);
  useLayoutEffect(() => {
    const el = v2Body.current;
    if (!v2 || !el || typeof ResizeObserver === 'undefined') return undefined;
    const read = () => { const cs = getComputedStyle(el); setV2Wide(el.offsetWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) >= V2_TWO_COLUMNS); };
    read();
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, [v2, content.kind, textMenu]);
  // NOMAD'S PARTS ROW (round 2, B; picture 04a; Fable, Dec 21, 7:32 am, N2 item 3): under the tabs, a second row of his glyphs, one for each part of the tab; the part pressed is the one shown
  const [nomadPart, setNomadPart] = useState<NomadPart>('font');
  if (content.kind === 'empty') return null;
  // FREE WRITE IS THE TYPEWRITER (Nick, Nov 19): the Format group is greyed everywhere the Typewriter runs, which is every surface but Draft (Draft never runs it, so its Format is never locked); the stored switch is read by nothing.
  // SUPERSEDED, verbatim: const formatLocked = content.kind === 'draft' ? typewriterForPage(content.pageId, content.pageEmpty) : settings.typewriter;
  const formatLocked = content.kind !== 'draft';
  // PHASE 1 - store/drawerSet.ts is the one statement of what each surface and tab may show. The host still decides whether a section
  // has data (a screenplay passes no type member); this decides whether it may appear here at all.
  const tab: LeftTab = content.instrument ? content.instrument.value : 'text';
  // a script's Elements tab holds the eight kinds and Tags and nothing else: no typeface, no kinds, no presets (her presets are at the head of Scenes)
  const elementsTab = v2 && content.kind === 'draft' && !!content.script;
  const scriptFoot = elementsTab && !oldNomad(theme);   // M (Fable, Dec 25, 4:19 am): her script's Tags is the menu's foot row, at the body's end; Nomad keeps the fold under the eight
  const allowed = (section: Parameters<typeof sectionAllowed>[2]): boolean => (elementsTab ? section === 'actions' : frontTab ? frontSectionAllowed(content.kind as DrawerKind, frontTab, section, frontKindHead(theme))
    : arborTab ? arborSectionAllowed(content.kind as DrawerKind, arborTab, section) : sectionAllowed(content.kind as DrawerKind, tab, section));
  // THE REORG'S FRONT MENU: the PARTS tab is the Parts list and the tools its stage offers (the stage table: Free Write is SPRINT, Draft BUILD,
  // Revise EDIT); the host lends its flush and, on a prose page, its split at the caret
  const partsStage: PartsStage | null = content.kind === 'freewrite' ? 'sprint' : content.kind === 'draft' ? 'build' : content.kind === 'revise' ? 'edit' : null;
  // the Team B restyle: the Doc's kind at the tab's head opens today's style guide and templates, through the host's own acts (Draft passes them)
  const docMenu = content.kind === 'draft' ? { styleGuide: content.styleGuide, onPickStyleGuide: content.onPickStyleGuide, templates: content.templates } : undefined;
  // the parts this tab draws that wear one of his glyphs, in the tab's own order (the same tests as the sections below); Nomad only, and only where there are two or more
  // (it asks the table through can(), and its words sit at the file's foot, so the source reads that find each section's own gate and heading by their first appearance still find the section's: drawers-p1 D2e, I5, M)
  const can = allowed;
  // a typed Page's Text tab is not split (Fable, Dec 22, 11:02 pm): its glyphs would stand over one tab that shows everything
  const partsHere: NomadPart[] = !oldNomad(theme) || typed ? [] : ([
    ['font', (content.kind === 'freewrite' || content.kind === 'draft' || content.kind === 'revise') && !!content.type && can('typeface')],
    ['format', content.kind === 'draft' && !!content.format && can('format')],
    ['kind', content.kind === 'draft' && !!content.pageKind && !!content.onPickKind && can('pageKind')],
    ['presets', content.kind === 'draft' && can('templates')],
  ] as [NomadPart, boolean][]).filter((p) => p[1]).map((p) => p[0]);
  const partShown: NomadPart | undefined = partsHere.length > 1 ? (partsHere.includes(nomadPart) ? nomadPart : partsHere[0]) : undefined;
  const partWord = NOMAD_PART_WORD;
  // FINALIZE (INK): while the publishing view is open, PARTS only orders and ticks what goes out
  if (frontTab === 'parts' && frontEntry) return <div className="wz-sliver-body" data-drawn="">{frontPublishing ? <PublishParts entry={frontEntry} /> : <PartsList entry={frontEntry} stage={partsStage} host={frontHost} docMenu={docMenu} />}</div>;
  if (frontTab === 'names' && content.kind === 'draft' && content.script) return <div className="wz-sliver-body" data-drawn=""><ScriptNamesTab host={content.script.names} open={menuOpen} /></div>;
  if (frontTab === 'names' && frontEntry) return <div className="wz-sliver-body" data-drawn=""><StoryNamesTab entryId={frontEntry.id} open={menuOpen} /></div>;
  if (frontTab === 'figures' && frontEntry) return <div className="wz-sliver-body" data-drawn=""><FiguresTab entryId={frontEntry.id} open={menuOpen} /></div>;
  // THE TEXT MENU: the same presses, the same gates (typeface, format, actions) the tab below asks
  if (textMenu && frontEntry && (content.kind === 'draft' || content.kind === 'revise')) {
    const format = content.kind === 'draft' && allowed('format') ? content.format : undefined;
    return (
      <TextMenu key={frontEntry.id} mode={content.kind} entry={frontEntry} open={menuOpen} format={format} type={content.type && allowed('typeface') ? content.type : undefined} typed={typed}
        actions={content.kind === 'draft' && allowed('actions') ? content.actions : undefined}
        lists={format ? <ListsBox onFormat={format.onFormat} t={t} info={format.listInfo} inked /> : null} mark={(kind) => <FormatMark kind={kind} />}
        flush={() => { if (frontHost) frontHost.flush(); else flushNow(); }} />
    );
  }

  return (
    // THE DRAWN LOOK ON EVERY PAGE'S TEXT TAB, typed or not (Fable, Dec 22: two looks from Page to Page is worse than either). Kept above the element: spaces and a comment on the tag's own line became a
    // text node at the body's head, in every drawer, the classic one too (reorg-front-menu's goldens)
    <div className="wz-sliver-body" ref={v2Body} data-v2={v2 ? (v2Wide && !typed ? 'wide' : 'narrow') : undefined} data-typed={typed ? '' : undefined} data-nomad-part={partShown} data-drawn={v2 ? '' : undefined} data-script-menu={scriptFoot ? '' : undefined}>
      {partShown && (
        <div className="nomad-parts" role="group" onMouseDown={(e) => e.preventDefault()}>
          {partsHere.map((p) => (
            <button key={p} type="button" className="nomad-part" data-part={p} aria-pressed={p === partShown} aria-label={t(partWord[p])} title={t(partWord[p])} onClick={() => setNomadPart(p)} />
          ))}
        </div>
      )}
      {/* the ink zone is real ink (the stratum's tips and colours), not text colour; absent in TEXT, never greyed [Sliver §19] */}
      {content.inkOptions && allowed('ink') && <InkTabSlot opts={content.inkOptions} />}

      {elementsTab && content.kind === 'draft' && content.script && (<>
        <ScriptElements current={content.script.current} onPick={content.script.onPick} form={content.script.form} />
        {!scriptFoot && frontEntry && <SavedCopies key={`copies-${frontEntry.id}`} entryId={frontEntry.id} />}
        {/* Tags fold under the eight, and no other act of a Page's (the Wrizors' picture menus-r2-01: "No More") */}
        {!scriptFoot && <div className="wz-sliver-section reorg-v2-tags"><TextFold k="tags" on label={t('actionTags')}><TagsArea actions={content.script} /></TextFold></div>}
      </>)}

      {/* Free Write offers no styling: B/I/U are absent, not disabled (the typewriter does not decorate); Draft's roster below is untouched and shares the styling keys [Sliver §20] */}

      {/* A PAPER AND AN ARTICLE lead the Text tab with the Style Guide (Fable, Dec 22; reorg/StyleSection.tsx draws nothing on any other Page) */}
      {v2 && frontEntry && (content.kind === 'draft' || content.kind === 'revise') && !(content.kind === 'draft' && content.structure === 'screenplay') && (
        <StyleSection entryId={frontEntry.id} flush={() => { if (frontHost) frontHost.flush(); else flushNow(); }} />
      )}

      {/* ITEM 207 - THE TYPE CONTROL, one component in three mountings (Free Write: small; Draft and Revise: full). It leads
          the drawer's tenants. The control itself stays caption-free (his minimal-interface law); the section above it is
          headed "Typeface" like every other drawer zone. Absent, never greyed, wherever the host passes no `type` (a
          screenplay page). */}
      {(content.kind === 'freewrite' || content.kind === 'draft' || content.kind === 'revise') && content.type && !typed && allowed('typeface') && (
        <div className="wz-sliver-section wz-sliver-type"><div className="wz-sliver-h">{t('railTypeface')}</div><TypeControl {...content.type} scopeIcons={v2} /></div>
      )}

      {/* TRACK CHANGES (TRUST, Dec 24; reorg/TrackChanges.tsx): on a Page of words, in Draft and Revise; off until she turns it on, for that Page */}
      {v2 && frontEntry && (content.kind === 'draft' || content.kind === 'revise') && !(content.kind === 'draft' && (content.structure === 'screenplay' || !!content.script)) && frontEntry.pageType !== 'script' && frontEntry.pageType !== 'board' && <TrackSwitch key={frontEntry.id} entryId={frontEntry.id} open={menuOpen} />}
      {v2 && frontEntry && (content.kind === 'draft' || content.kind === 'revise') && !(content.kind === 'draft' && (content.structure === 'screenplay' || !!content.script)) && frontEntry.pageType !== 'script' && frontEntry.pageType !== 'board' && <SavedCopies key={`copies-${frontEntry.id}`} entryId={frontEntry.id} />}

      {content.kind === 'freewrite' && content.forwardLock && allowed('forwardLock') && (
        <div className="wz-sliver-section">
          <div className="wz-sliver-h">{t('railControls')}</div>
          <SliverToggle
            label={t('settingsNoErasing')}
            on={content.forwardLock.on}
            onToggle={() => content.forwardLock!.onToggle(!content.forwardLock!.on)}
            className="wz-sliver-forwardlock"
          />
        </div>
      )}

      {/* FX3 S5 — the typewriter toggle (formerly here, with the READING
          label + "Typewriter" text) moved DOWN to the foot's new
          instruments row (SliverInstrumentRow, below SliverGoalFoot) as an
          icon-only control — not duplicated, moved: this section is gone,
          not merely relabeled. aria-label keeps the word for assistive tech
          (TypewriterToggle's own aria-label, WritingIncentives.tsx,
          unchanged) even though no visible text remains anywhere. */}

      {typed && content.kind === 'draft' && content.format && frontEntry && (
        <TypedTools entryId={frontEntry.id} typed={typed} format={content.format} mark={(kind) => <FormatMark kind={kind} />} bullet={<ListsBox onFormat={content.format.onFormat} t={t} info={content.format.listInfo} />}
          paraBox={<ParaBox format={content.format} t={t} />} font={content.type ? <TypeControl {...content.type} scopeIcons={v2} /> : null} flush={() => { if (frontHost) frontHost.flush(); else flushNow(); }} />
      )}

      {!typed && content.kind === 'draft' && content.format && allowed('format') && (() => {
        // H lights on a heading line and toggles it; + and - step between the six levels; they show only on a heading line [Sliver §21]
        const headingControls = (<>
          <button type="button" className="mode-tbtn" data-on={content.format.headingLevel ? 'true' : 'false'} aria-pressed={!!content.format.headingLevel} title={t('draftHeading')} onClick={() => content.format!.onFormat('heading')}>H</button>
          {content.format.headingLevel ? (<>
            <button type="button" className="mode-tbtn" title={t('draftHeadingUp')} aria-label={t('draftHeadingUp')} onClick={() => content.format!.onFormat('heading-up')}>+</button>
            <button type="button" className="mode-tbtn" title={t('draftHeadingDown')} aria-label={t('draftHeadingDown')} onClick={() => content.format!.onFormat('heading-down')}>&minus;</button>
          </>) : null}
        </>);
        return (
        <div className="wz-sliver-section" data-v2-format={v2 ? '' : undefined}>
          <div className="wz-sliver-h">{t('railFormat')}</div>
          {/* PHASE 1 (S4) - a native disabled fieldset: every button inside (the bullet menu's too) is unusable and announced as unavailable, with
              no per-button wiring to forget. The typing shortcuts are blocked at the same moment by PageEditor's applyRailFormat. */}
          <fieldset className="wz-sliver-fieldset" disabled={formatLocked} data-locked={formatLocked ? 'true' : 'false'} title={formatLocked ? t('formatLockedByTypewriter') : undefined}>
          {formatLocked && <legend className="wz-sr-only">{t('formatLockedByTypewriter')}</legend>}
          {/* onMouseDown preventDefault — a sliver button is OUTSIDE the
              contenteditable, so a normal click's mousedown would blur it
              and collapse whatever text was selected (moved verbatim). */}
          {/* ITEM 83 M5 (R1) — STYLING's B·I·U leads Draft too, so the two
              prose modes read as one hand with different reach. */}
          {v2 ? <TextV2Format format={content.format} t={t} wide={v2Wide} /> : (<>
          <div className="wz-sliver-format wz-sliver-format--letters" onMouseDown={e => e.preventDefault()}>
            <button type="button" className="mode-tbtn" data-on={content.format.boldOn ? 'true' : 'false'} aria-pressed={!!content.format.boldOn} title={t('stylingBold')} onClick={() => content.format!.onFormat('bold')}><b>B</b></button>
            <button type="button" className="mode-tbtn" data-on={content.format.italicOn ? 'true' : 'false'} aria-pressed={!!content.format.italicOn} title={t('stylingItalic')} onClick={() => content.format!.onFormat('italic')}><i>I</i></button>
            <button type="button" className="mode-tbtn" data-on={content.format.underlineOn ? 'true' : 'false'} aria-pressed={!!content.format.underlineOn} title={t('stylingUnderline')} onClick={() => content.format!.onFormat('underline')}><u>U</u></button>
            {/* ITEM 122 — strikethrough joins the styling row AFTER underline, so
                the row reads B I U S: the three the writer already knows, then the
                new one, rather than the new one displacing a position their hand
                has learned. The glyph wears its own mark (<s>) exactly as B/I/U
                wear theirs — the control demonstrates itself. */}
            <button type="button" className="mode-tbtn" data-on={content.format.strikeOn ? 'true' : 'false'} aria-pressed={!!content.format.strikeOn} title={t('stylingStrike')} onClick={() => content.format!.onFormat('strike')}><s>S</s></button>
            {headingControls}
          </div>
          {/* lists and quotes ride the existing `- ` and `> ` conventions; indent and alignment are line-prefix directives (store/draftFormat.ts documents why they are not metadata) [Sliver §22] */}
          <div className="wz-sliver-format" onMouseDown={e => e.preventDefault()}>
            <ListsBox onFormat={content.format!.onFormat} t={t} info={content.format!.listInfo} />
            <button type="button" className="mode-tbtn" title={t('draftQuote')} onClick={() => content.format!.onFormat('quote')}>&ldquo;</button>
            {/* outdent, the exact decrement of Indent (floored at zero, counted in leading tabs, one shared helper); outdent before indent so the pair reads left to right [Sliver §23] */}
            <button type="button" className="mode-tbtn" data-format-glyph="outdent" title={t('draftOutdent')} aria-label={t('draftOutdent')} onClick={() => content.format!.onFormat('outdent')}><FormatMark kind="outdent" /></button>
            <button type="button" className="mode-tbtn" data-format-glyph="indent" title={t('draftIndent')} aria-label={t('draftIndent')} onClick={() => content.format!.onFormat('indent')}><FormatMark kind="indent" /></button>
            <button type="button" className="mode-tbtn" title={t('draftSpacing')} onClick={() => content.format!.onFormat('spacing')}>&para;</button>
          </div>
          <div className="wz-sliver-format" role="group" aria-label={t('draftAlignment')} onMouseDown={e => e.preventDefault()}>
            <button type="button" className="mode-tbtn" data-format-glyph="align-left" title={t('draftAlignLeft')} aria-label={t('draftAlignLeft')} onClick={() => content.format!.onFormat('align-left')}><FormatMark kind="left" /></button>
            <button type="button" className="mode-tbtn" data-format-glyph="align-center" title={t('draftAlignCenter')} aria-label={t('draftAlignCenter')} onClick={() => content.format!.onFormat('align-center')}><FormatMark kind="center" /></button>
            <button type="button" className="mode-tbtn" data-format-glyph="align-right" title={t('draftAlignRight')} aria-label={t('draftAlignRight')} onClick={() => content.format!.onFormat('align-right')}><FormatMark kind="right" /></button>
          </div>
          </>)}
          </fieldset>
        </div>
        );
      })()}

      {/* PAGE SETUP and SECTION SETUP (Nick, Dec 18, 11:03 am; Fable's order of 12:10 pm): two folds on the Text tab, after the formatting folds, the same place in all four themes. They are tools beside the page and never move it [PAGE IS PRIMARY]. */}
      {/* SCRIPT (Fable, Dec 22): no Page Settings and no Section Settings on a script. ScriptEditor, scriptPdf and scriptExport read none of it: a press lit a button and moved no line. */}
      {v2 && frontEntry && (content.kind === 'draft' || content.kind === 'revise') && !(content.kind === 'draft' && content.structure === 'screenplay') && (
        <div className="wz-sliver-section reorg-v2-setup-section"><PageSetupFolds entryId={frontEntry.id} fallback={frontEntry} seamHint={content.kind === 'draft'} flush={() => { if (frontHost) frontHost.flush(); else flushNow(); }} /></div>
      )}
      {/* The line "A script's layout follows its format. Nothing to set here." is gone (Fable, Dec 22, 7:26 pm): the tab holds her eight kinds of line now */}

      {/* Structure is the tab's last zone before the foot; the `-zone` suffix is load-bearing: `wz-sliver-structure` is the retired tablist's class, whose absence a harness reads [Sliver §24] */}
      {/* ACTIONS sits between Format and Templates [Sliver §25] */}
      {content.kind === 'draft' && content.actions && allowed('actions') && (v2
        ? <div className="wz-sliver-section reorg-v2-tags"><TextFold k="tags" on label={t('actionTags')}><TagsArea actions={content.actions} /></TextFold><ActionIcons actions={content.actions} /></div>
        : <div className="wz-sliver-section wz-sliver-actions"><div className="wz-sliver-h">{t('railActions')}</div><DrawerActions actions={content.actions} /></div>
      )}

      {content.kind === 'draft' && allowed('templates') && (
        <div className="wz-sliver-section wz-sliver-templates">
          <div className="wz-sliver-h">{t('railTemplates')} <HelpButton helpKey="helpTemplates" subjectLabel={t('railTemplates')} /></div>
          <div className="wz-template-list" onMouseDown={e => e.preventDefault()}>
            {content.templates?.map(tpl => (
              <div key={tpl.key} className="wz-template-row-wrap">
                <button type="button" className="wz-template-row wz-template-live" data-template={tpl.key} aria-pressed={!!tpl.selected} title={tpl.label} aria-label={tpl.label} onClick={tpl.onApply}>
                  <TemplateSketch kind={tpl.key} />
                  <span className="wz-template-word">{tpl.label}</span>
                </button>
                {THEME_UNIQUE_TEMPLATES[theme].has(tpl.key) && (
                  <HelpButton helpKey={TEMPLATE_HELP_KEYS[tpl.key]} subjectLabel={tpl.label} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ITEM 114's page kind and style guide, the only door to them. A kind is
          a reversible per-page setting that touches none of the writer's text;
          converting the page itself is not offered here. The style guides
          disclose beneath Research only, and MLA reads as the default without
          writing anything until the writer picks. */}
      {/* on a typed Page the type has taken the Page Kind row's place (Fable, 10:13 pm) */}
      {!typed && content.kind === 'draft' && content.pageKind && content.onPickKind && allowed('pageKind') && (
        <div className="wz-sliver-section wz-sliver-page-kind">
          <div className="wz-sliver-h" id="wz-page-kind-label">{t('railPageKind')}</div>
          <div className="wz-page-setup-seg" role="radiogroup" aria-labelledby="wz-page-kind-label">
            {PAGE_KINDS.map(k => (
              <button
                key={k}
                type="button"
                role="radio"
                className="wz-page-setup-chip"
                data-page-kind={k}
                aria-checked={content.pageKind === k}
                onClick={() => content.onPickKind!(k)}
              >
                {t(KIND_LABEL[k])}
              </button>
            ))}
          </div>
          {content.pageKind === 'research' && content.onPickStyleGuide && (
            <>
              <div className="wz-sliver-sub" id="wz-page-guide-label">{t('structureStyleGuideLabel')}</div>
              <div className="wz-page-setup-seg wz-page-setup-seg--wrap" role="radiogroup" aria-labelledby="wz-page-guide-label">
                {STYLE_GUIDES.map(g => (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    className="wz-page-setup-chip"
                    data-style-guide={g}
                    aria-checked={content.styleGuide === g}
                    onClick={() => content.onPickStyleGuide!(g)}
                  >
                    {t(STYLE_GUIDE_LABEL[g])}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {content.kind === 'freewrite' && allowed('capture') && (
        <div className="wz-sliver-section">
          <div className="wz-sliver-h">{t('corkboardJournalTab')}</div>
          {content.captureItems.map(it => <div key={it} className="wz-sliver-item">{it}</div>)}
        </div>
      )}

      {/* AB4 S5 / FX4 S6 — the board's own hand tool: Add card alone now
          (the Connect toggle retired — see this file's own SliverContent
          comment).
          B1 S3 — on a system Board, BoardEditor.tsx passes neither
          onAddCard nor onAddPageCard at all: both buttons below are
          genuinely absent from the DOM there, not merely disabled. */}
      {content.kind === 'board' && allowed('boardTools') && (
        <div className="wz-sliver-section">
          <div className="wz-sliver-h">{t('railBoard')}</div>
          {content.onAddCard && (
            <button type="button" className="wz-sliver-item wz-sliver-item-btn" onClick={content.onAddCard}>
              {t('boardAddCard')}
            </button>
          )}
          {/* FX6 S2b — the board-side New Page door: a real page, created
              AND pinned to this board in one act. */}
          {content.onAddPageCard && (
            <button type="button" className="wz-sliver-item wz-sliver-item-btn" onClick={content.onAddPageCard}>
              {t('boardNewPageCard')}
            </button>
          )}
          {/* B2 S5 — "Existing page…", beside New page card. */}
          {content.onAddExistingPage && (
            <button type="button" className="wz-sliver-item wz-sliver-item-btn" onClick={content.onAddExistingPage}>
              {t('boardAddExistingPage')}
            </button>
          )}
          {/* B3 S3 — door 2: "From a deck…", opening the deck library as a
              pop-out over this board (DeckWizard.tsx). */}
          {content.onAddFromDeck && (
            <button type="button" className="wz-sliver-item wz-sliver-item-btn" data-add-preset="" onClick={content.onAddFromDeck}>
              {t('deckWizardFromDeck')}
            </button>
          )}
          {/* CONNECTOR-A: the "Show grafts" toggle is RETIRED - a card's connection footers are simply on. */}
        </div>
      )}
      {scriptFoot && content.kind === 'draft' && content.script && <ScriptFoot actions={content.script} entryId={frontEntry?.id} />}
      {/* FIND (stage menus T3) stands in the foot, beside its three dots (A10: no row of dots on its own): see the instruments row below */}
    </div>
  );
}

/** The Text tab: the menu's own inside width, in px, from which Font and Format stand side by side. Below it a column would be under 194 px, and the Format line (six 26 px buttons and their gap) and a font's name stop fitting. */
const V2_TWO_COLUMNS = 310;

function SliverToggle({ label, on, onToggle, className }: { label: string; on: boolean; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={`wz-sliver-toggle${className ? ` ${className}` : ''}`}
      data-on={on ? 'true' : 'false'}
      aria-pressed={on}
      onClick={onToggle}
    >
      <span className="wz-sliver-toggle-label">{label}</span>
      <span className="wz-sliver-toggle-switch" aria-hidden="true" />
    </button>
  );
}

// CD1 S6 — the goal block, the sliver's foot. Timer (opt-in, the existing
// persisted `settings.timer` — a quiet numeral, `--text-mid`, mirroring the
// pre-existing session clock's own styling); the progress hairline (2px,
// present only when a target exists and instruments are on). The goal
// NUMBER is edited under Progress Tracking, not here. No numbers are
// announced on the hairline — it never labels itself with a fraction or
// percent, and nothing here fires an event or shows a toast on arrival.
//
// Review fix (post-CD1) — `firstWriteAt` (Sliver's own state, lifted so it
// survives this component's re-renders) anchors the clock to the first
// actual keystroke, not this component's mount: matches ModeStage's own
// pre-existing "elapsed since first keystroke" session-timer semantic
// exactly (the numeral still shows, reading 0:00, before the writer's
// first keystroke — same as that pattern always has — it just doesn't
// start ADVANCING until they do).
function SliverGoalFoot({ target, done, fraction, timerOn, firstWriteAt }: { target: WritingGoal | null; done: number; fraction: number; timerOn: boolean; firstWriteAt: number | null }) {
  const { t } = useDeskLexicon();
  // The goal NUMBER is set under Progress Tracking. This foot only shows the
  // hairline and, when the timer is on, the clock. Full screen is not here:
  // the app already offers it outside this drawer.
  const settings = useWritingSettings();
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!timerOn || firstWriteAt == null) { setElapsedMs(0); return; }
    setElapsedMs(Date.now() - firstWriteAt);
    const i = setInterval(() => setElapsedMs(Date.now() - firstWriteAt), 1000);
    return () => clearInterval(i);
  }, [timerOn, firstWriteAt]);

  const s = Math.floor(elapsedMs / 1000);
  const clock = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="wz-sliver-goal" data-target={target?.n ?? ''} data-unit={target?.unit ?? ''} data-done={done}>
      {timerOn && <div className="wz-sliver-goal-timer">{clock}</div>}

      {settings.instrumentsOn && target != null && (
        <div className="wz-sliver-goal-hairline" aria-hidden="true">
          <div className="wz-sliver-goal-hairline-fill" style={{ width: `${(fraction * 100).toFixed(1)}%` }} />
        </div>
      )}
    </div>
  );
}

// pop-outs fade on written words, never on a clock: a foot pop-out receives its fade only after POPOUT_FADE_WORDS words or a new period since it opened; idle never fades it [Sliver §26]
const POPOUT_FADE_WORDS = 15;

// The house word count, the same shape PageEditor/JournalEntry/ScriptEditor/
// QuickSprint/HomeFlow/FirstRunGate each keep privately (six copies already —
// this reads like its neighbours rather than inventing a seventh home for it).

// a period is one the document did not have when the tray opened - counted, not watched, so it works on both prose surfaces [Sliver §27]
function countPeriods(text: string): number {
  let n = 0;
  for (const ch of text) if (ch === '.') n++;
  return n;
}

function SliverInstrumentRow({ lead, tail, setup, hasMilestones, target, typewriterAvailable = true, session = true, pageId, pageEmpty, goalText, onPopoutHold }: { lead?: ReactNode; /** at the foot's right end */ tail?: ReactNode; setup?: ReactNode; hasMilestones?: boolean; target: WritingGoal | null; typewriterAvailable?: boolean; session?: boolean; pageId?: string; pageEmpty?: boolean; goalText: string; onPopoutHold: (hold: boolean) => void }) {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const theme = useTheme();

  // the foot is one three-dot menu: Typewriter, Progress and the remaining preferences open together under their headings; one instrument open at a time [Sliver §29]
  const [open, setOpen] = useState(false);

  // `held` is true from a tray's opening until POPOUT_FADE_WORDS words or a period since then [Sliver §30]
  const [held, setHeld] = useState(false);
  const openMark = useRef<{ words: number; periods: number } | null>(null);

  // THE MARK IS TAKEN AT THE OPEN, AND ONLY AT THE OPEN. `goalText` is
  // deliberately absent from this dependency list: re-marking on every keystroke
  // would reset the count as fast as the writer raised it, and the gate would be
  // unreachable — a control that can never fire, which is worse than the timer
  // it replaces. Every path that changes `open` re-marks (both foot buttons, and
  // any path added later), the same "announce from an effect so no silent path
  // is writable" discipline this file's own two-drawer announcement keeps.
  useEffect(() => {
    if (!open) { openMark.current = null; setHeld(false); return; }
    openMark.current = { words: wordCount(goalText), periods: countPeriods(goalText) };
    setHeld(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // the release runs on text change only; there is no timer, so a writer who sits thinking keeps the tray [Sliver §31]
  useEffect(() => {
    const mark = openMark.current;
    if (!held || !mark) return;
    const written = wordCount(goalText) - mark.words;
    const periodEntered = countPeriods(goalText) > mark.periods;
    if (written >= POPOUT_FADE_WORDS || periodEntered) setHeld(false);
  }, [goalText, held]);

  useEffect(() => { onPopoutHold(held); }, [held, onPopoutHold]);
  const headRef = useRef<HTMLDivElement>(null);
  // what the three dots' panel can hold: the Typewriter fields (Free Write) and the Progress fields (where the Session is not Settings'); with neither, there is no panel to open
  const holdsSomething = typewriterAvailable || session;

  return (
    <div className="wz-sliver-instruments">
      <div className="wz-sliver-instruments-head" ref={headRef}>
      {lead}
      {lead ? <InkTip root={headRef} /> : null}
      {setup}
      {/* THE THREE DOTS DRAW ONLY WHERE THEY OPEN SOMETHING (Nick, Dec 13: "the phantom three-dot menu"; Fable's order of 3:01 am, step 2). The panel holds the Typewriter fields on Free Write
          (`typewriterAvailable`) and the Progress fields where the Session is not Settings' (`session`); on the reorg's Front menu in Draft, Revise and a Script neither stands, so the dots opened a
          bordered box with nothing in it. No panel, no button. (The button as it stood is the same element, drawn always; front-foot-dots-dec13.mjs is the check.) */}
      {holdsSomething && (
      <div className="wz-sliver-instruments-row">
        <button type="button" className="wz-sliver-instruments-btn"
          aria-label={t('footSettings')} title={t('footSettings')}
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}>
          <MoreGlyph />
        </button>
      </div>
      )}
      {tail}
      {/* PHASE 1 (S4) - TYPEWRITER MODE and PROGRESS TRACKING, icon-only, right beside the "...". They flip the very values the two rows they replaced
          flipped (typewriter through setTypewriterExplicit, so the session's "the writer chose" flag still arms; instrumentsOn), so nothing stored changes.
          ON is a brass icon with no fill, OFF is quiet; the state is aria-pressed, the name never changes. Their own class, NOT the row's: the row stays
          the "..." button alone. */}
      <div className="wz-sliver-instruments-modes">
        {session && (
        <button type="button" className="wz-sliver-mode-btn" data-mode-toggle="progress"
          aria-label={t('modeToggleProgress')} title={t('modeToggleProgress')}
          aria-pressed={settings.instrumentsOn}
          onClick={() => setWritingSettings({ instrumentsOn: !settings.instrumentsOn })}>
          <ProgressModeIcon />
        </button>
        )}
      </div>
      </div>
      {open && holdsSomething && (
        <div className="mode-settings wz-sliver-instruments-panel" role="menu" data-menus-popout="settings">
          {typewriterAvailable && (
            <section className="wz-foot-settings-block">
              <h4>{t('footMenuTypewriter')}</h4>
              <TypewriterFields pageId={pageId} pageEmpty={pageEmpty} />
            </section>
          )}
          {/* GLITCH v2 (Fable, Nov 26, Q4): Flux's Flicker switch moved to Docs › Session (reorg/session/SessionGroup.tsx) */}
          {session && (
          <section className="wz-foot-settings-block">
            <h4>{t('footMenuProgress')}</h4>
            <ProgressFields hasMilestones={hasMilestones} />
          </section>
          )}
        </div>
      )}
    </div>
  );
}

// the Typewriter menu: one pop-out, each behaviour with its toggle and adjustments disclosed in place, so the depth never grows [Sliver §34]
function TypewriterFields({ pageId, pageEmpty }: { pageId?: string; pageEmpty?: boolean }) {
  const { t } = useDeskLexicon();
  const settings = useWritingSettings();
  const forwardLock = useForwardLock();

  // the on/off row is the icon toggle beside the "..."; while it is off these rows are greyed (values kept); same pageId fallback as the toggle [Sliver §35]
  // FREE WRITE IS THE TYPEWRITER: this menu mounts only on Free Write (typewriterAvailable), where the Typewriter always runs, so its rows are never greyed by a switch
  const off = false;
  return (
    <>

      {/* ITEM 83 S3 — TRUTH-FIX. The ON/OFF toggles below STAY, because each
          drives a real engine today: Forward Lock writes store/forwardLock.ts
          (the live forward-only boundary), Line Fade and Page Scroll write
          writingSettings, which useTypewriterFade already reads.
          THE ADJUSTMENT ROWS ARE UNMOUNTED — Forward Lock's window unit and
          count, Line Fade's line count, and the writing-line position. They
          PERSISTED but drove nothing: no engine reads forwardLockUnit,
          forwardLockCount, lineFadeLines or writingLine. A control that
          remembers your choice and then ignores it is worse than an absent
          one, because it teaches a writer the feature works.
          NOT grayed, ABSENT (G3) — a disabled control for an unbuilt
          capability is a locked door wearing paint. The settings themselves
          stay in the store, defaulted to today's behaviour, so the rows
          return the moment the engine brief connects them; nothing about
          this is a retreat from R3, only from claiming it early. That brief
          is R12's own flagged engine-touching work. */}
      <Seg label={t('twForwardLock')} value={forwardLock ? 'on' : 'off'} disabled={off}
        opts={[['on', t('pageSetupOn')], ['off', t('pageSetupOff')]]}
        onPick={v => setForwardLock(v === 'on')} />

      {/* O-FW2 resolved by merger: the gear's old "Fade depth" lives here now,
          as Line Fade's own on/off. No second fade home. */}
      <Seg label={t('twLineFade')} value={settings.lineFadeOn ? 'on' : 'off'} disabled={off}
        opts={[['on', t('pageSetupOn')], ['off', t('pageSetupOff')]]}
        onPick={v => setWritingSettings({ lineFadeOn: v === 'on' })} />

      <Seg label={t('twPageScroll')} value={settings.pageScroll ? 'on' : 'off'} disabled={off}
        opts={[['on', t('pageSetupOn')], ['off', t('pageSetupOff')]]}
        onPick={v => setWritingSettings({ pageScroll: v === 'on' })} />
    </>
  );
}

// ITEM 83 M4 (R5) — PROGRESS absorbs the gear's Progress/Timer rows AND the
// whole Instruments panel (Show · Unit · Target · Style). One surface onto the
// one goal, where there were two.
// The unit is part of the goal: choosing one re-sets the goal in it. Time stays a stand-in until real writing
// minutes are recorded (the sliver's clock is an opt-in timer, not a measure of writing).
function ProgressFields({ hasMilestones }: { hasMilestones?: boolean }) {
  const { t } = useDeskLexicon();
  const target = useSavedWritingGoal();   // the goal she sets is her saved one, never the visit's
  const theme = useTheme();
  const flourish = useFlourish(theme);
  const settings = useWritingSettings();
  const [unit, setUnit] = useState<GoalUnit>(() => target?.unit ?? 'lines');
  const [draft, setDraft] = useState(() => String(Math.max(target?.n ?? DEFAULT_GOAL_LINES, leastGoal(theme, unit))));
  const commit = (u: GoalUnit = unit) => { const g = goalFrom(draft, u, theme); setWritingGoal(g); if (g) setDraft(String(g.n)); };
  const pickUnit = (u: GoalUnit) => {
    setUnit(u);
    if (target != null) commit(u);
  };
  const progressOpts = progressOptions(hasMilestones, t('progressDrawer'));
  // PHASE 1 (S4) - the Show row LEFT this menu for the icon toggle beside the "...". Every row that stays is greyed and unusable while Progress
  // Tracking is off; the stored goal, unit and choices are untouched.
  const off = !settings.instrumentsOn;

  return (
    <>
      <Seg label={t('sliverInstrumentsUnit')} value={unit} disabled={off}
        opts={[['lines', 'Lines'], ['words', 'Words'], ['time', 'Time']]}
        soon={['time']} soonTitle={t('comingSoon')}
        onPick={v => pickUnit(v as GoalUnit)} />
      <label className="wz-tw-number" data-disabled={off ? 'true' : undefined}>
        <span>{t('goalLabel')}</span>
        <input type="number" min={leastGoal(theme, unit)} value={draft} aria-label={t('goalLabel')} disabled={off}
          onChange={e => setDraft(e.target.value)}
          onBlur={() => commit()}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
        <span className="wz-tw-unit">{unit === 'words' ? t('goalUnitWords') : t('goalUnitLines')}</span>
      </label>
      <Seg label="Progress" value={settings.progress} disabled={off} opts={progressOpts} onPick={v => setWritingSettings({ progress: v as ProgressMetric })} />
      {/* Bar or the theme's flourish: her on/off for this theme's flourish (store/flourish.ts) */}
      {settings.progress === 'words' && theme !== 'machina' && (
        <Seg label={t('progressStyleLabel')} value={flourish ? 'rhizome' : 'bar'} disabled={off}
          opts={[['bar', t('progressStyleBar')], ['rhizome', t('progressStyleRhizome')]]}
          onPick={v => setFlourishOff(theme, v === 'bar')} />
      )}
      <Seg label={t('timerLabel')} value={settings.timer ? 'on' : 'off'} disabled={off} opts={[['on', 'On'], ['off', 'Off']]} onPick={v => setWritingSettings({ timer: v === 'on' })} />
      {/* the session's "Use Theme Progress Tracker" switch: off, every theme shows the plain row under the page (components/PlainTracker.tsx) */}
      <div data-tracker-switch>
        <Seg label={t('plainTrackerSwitch')} value={themeTrackerOn(theme, settings.themeTracker) ? 'on' : 'off'} disabled={off} opts={[['on', t('pageSetupOn')], ['off', t('pageSetupOff')]]} onPick={v => setThemeTracker(theme, v === 'on')} />
      </div>
    </>
  );
}

// A quiet stroke typewriter glyph, matching this file's own icon style
// (viewBox 0 0 24 24, stroke=currentColor) — the foot's instruments are
// glyphs, not words, at this width.
function MoreGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </svg>
  );
}

/** Nomad's parts row: the word each part's glyph says (its name and its tip). At the file's foot, below the sections whose headings carry the same words. */
const NOMAD_PART_WORD: Record<NomadPart, DeskTermId> = { font: 'railTypeface', format: 'railFormat', kind: 'railPageKind', presets: 'railTemplates' };
