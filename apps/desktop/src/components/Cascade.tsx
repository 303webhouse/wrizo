import { useEffect, useMemo, useRef, useState, type ReactNode, useLayoutEffect } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { requestOpen, noteClosed, registerDrawer } from '../store/menusDrawers';
import { onePanelAt } from '../store/pageScale';
import { OPEN_SHORTCUTS } from '../store/shortcuts';
import { OPEN_SESSION, watchSessionDoor } from '../store/sessionDoor';
import { isWalking } from '../store/escapeExit';
import { distractionFreeMarked } from '../store/ambianceDial';
import { CascadeSurvey } from './CascadeSurvey';
import { PlaceBlock } from './PlaceBlock';
import { usePlace } from '../store/usePlace';
import { ThemeIcon } from './ThemeIcon';
import { renderCategoryPanel, buildSurvey, resolveStickyPlanSurvey, type CategoryId, type CascadeSurveyKind, type CascadeContext } from './CascadePanels';
import type { PageFaceSubject } from './PageFace';
import type { JournalEntry, Project } from '../types';
import { routeForEntry } from '../store/routeForEntry';
import { firstLine } from '../store/entryText';
import { stageCascadeHandoff, takeCascadeHandoff } from '../store/planTrail';
// FLUX3 S4b L2 - the command-box rail's true readouts (flag only; Arbor and every other theme render exactly as before)
import { FLUX3 } from '../flux3/flag';
import { useTheme } from '../store/theme';
import { sectionsOf, journalMembers } from '../store/place';
import { NoteGlyph } from './notes/NoteGlyph';
import { railReadout, railHint } from '../store/fluxReadouts';
import { useThemePrefs } from '../store/themePrefs';
import { useLastTouched } from '../flux3/lastTouched';
import { nodeHex } from '../flux3/FluxNodeRecord';
// THE REORG'S RAIL (phase 2): ?reorg=1 in Machina only; with the switch off, or in any other theme, the strip renders exactly as before
import { REORG } from '../reorg/flag';
import { ReorgRail } from '../reorg/ReorgRail';
import { useReorgPiece } from '../reorg/themeGate';
import { useRailRoom } from '../reorg/railRoom';
import { renderReorgPanel, reorgHeadExtra } from '../reorg/panels/render';
import { liveQuery, registerLiveSite } from '../store/liveDom';
import { useWriteQuiet } from '../flux3/jackIn';

// THE LIVE PAGE, NEVER ITS MEASURING COPY (Fable, Nov 20; store/liveDom.ts): page breaks keep a hidden copy of the page column in <body>, so
// the margin is read against the live page
const cascadeStage = (): Element | null => liveQuery('.desk-frame-stage');
const cascadePaper = (): Element | null => liveQuery('.desk-frame-stage--prose .mode-page') ?? liveQuery('.mode-pagecol, .entry-full');
registerLiveSite('cascade.stage', cascadeStage);
registerLiveSite('cascade.paper', cascadePaper);

// PW1 S4(ii) — the surface actually LEFT, named. A board carries its title; a
// page carries its first line; neither is ever allowed to be blank, because the
// chip's whole job is to say where "back" goes.
function originTitle(entry: JournalEntry): string {
  return firstLine(entry.text).slice(0, 60) || (entry.pageType === 'board' ? 'Untitled board' : 'Untitled');
}

// CD2 — the Cascade (docs/wrizo-alpha/cd2-cascade-brief.md), replacing the
// AB3 Drawer whole (S5: "the left drawer retires ... the cascade replaces
// it in place"). Architecture in one paragraph: the STRIP (S1) is
// architecturally like the OLD toolRail — a DeskFrame grid track, always
// present, never dissolving. Layers 2-3 (S2's reach panel + survey) are
// architecturally like the sliver — stage OVERLAYS, anchored off the
// paper's own canonical measure via CSS, never a grid track, so the
// paper's rect is structurally immune to them regardless of state. This
// file owns the ONE shared piece of state driving both (`useCascade`),
// since DeskFrame renders the strip and the layers in two different places
// in its own tree (a grid `<aside>` vs. a stage overlay `<div>`) — there is
// no single shared DOM ancestor to hang one local component's state off
// of, so a hook returning two independent ReactNode outputs (rather than
// two components each owning half the state, which would need React
// Context or a second pub-sub store to stay in sync) is the natural shape.
//
// Dissolve (S2: "the one vanishing engine"): layers 2-3 do NOT carry
// chrome-fade/desk-dissolve (DeskFrame.tsx's own header comment explains
// why) — they dissolve via an EXPLICIT keydown listener that resets
// `category`/`survey` to closed, the exact precedent AB3's own Drawer.tsx
// established for its own Place-face content ("a keystroke dissolves the
// face with the room, same instinct as the rest of the vanishing law").
// This is a generalization of that one proven mechanism, not a second
// implementation — the ambient opacity-fade class family is for PERSISTENT
// chrome that dims-then-returns (the strip, correctly, never wears it,
// since S1 makes it never-dissolving in the first place); a reach panel
// that should vanish outright and stay closed until reopened was already
// handled the state-reset way, before this ticket existed.
//
// The dock (S2's own addition, T5 in the canon's third ratification
// record): layer 2 carries a quiet close button. Clicking it while a
// survey is open DOCKS the survey (panel visually collapses to width:0 via
// CSS transition — see index.css's `.wz-cascade-panel[data-visible=false]`
// — while staying mounted, so rapid dock/undock clicks never race an
// unmount); with no survey open, the same button just closes everything.
// The strip's own category button click is OVERLOADED for undocking too:
// clicking the SAME already-open category while docked restores the panel
// (S2: "reopening the category slides the panel back in and the survey
// back out one slot") instead of the ordinary toggle-closed behavior.

const DOCK_FLOOR_PX = 120;

interface CascadeState {
  category: CategoryId | null;
  survey: CascadeSurveyKind | null;
  docked: boolean;
}
const REST: CascadeState = { category: null, survey: null, docked: false };

export interface CascadeProps {
  subject: PageFaceSubject;
  project: Project | null;
  navigate: NavigateFunction;
}

interface CategorySpec { id: CategoryId; labelTerm: DeskTermId; icon: ReactNode }

// the rail: the place block (it opens the switcher), Pages and Boards, a divider, Journal, then the foot; no Shelf (its pages show in the Journal); category ids are unchanged so every data-category selector survives [Cascade §1]
const SECTION_A: CategorySpec[] = [
  { id: 'page', labelTerm: 'drawerPage', icon: <ThemeIcon id="docs" fallback={<PageIcon />} /> },
  { id: 'plan', labelTerm: 'stripPlan', icon: <ThemeIcon id="circuits" fallback={<PlanIcon />} /> },
];
// the Trash sits at the very foot of the strip (SECTION_TRASH below), not in section C [Cascade §2]
const SECTION_C: CategorySpec[] = [
  { id: 'journal', labelTerm: 'drawerPlaceNotes', icon: <NoteGlyph /> },
];
const SECTION_D: CategorySpec[] = [
  { id: 'settings', labelTerm: 'stripSettings', icon: <ThemeIcon id="config" fallback={<SettingsIcon />} /> },
  { id: 'theme', labelTerm: 'stripChangeTheme', icon: <ThemeIcon id="skin" fallback={<SkinIcon />} /> },
];
// The Trash is the very last place: pinned to the strip's foot, below
// Settings/Themes and a thin dividing line — "reachable, never prominent"
// (B1's own wording), now literally out of the way at the bottom of the
// screen. Same strip-item chrome as every other category (no badge, no
// color, no size marking it out).
const SECTION_TRASH: CategorySpec[] = [
  { id: 'trash', labelTerm: 'drawerPlaceTrash', icon: <ThemeIcon id="trash" fallback={<TrashIcon />} /> },
];

function panelTitleTerm(category: CategoryId): DeskTermId {
  switch (category) {
    case 'journal': return 'drawerPlaceNotes';
    case 'page': return 'drawerPage';
    case 'plan': return 'stripPlan';
    case 'drawers': return 'drawerPlaceDrawers';
    case 'trash': return 'drawerPlaceTrash';
    case 'settings': return 'cascadeSettingsTitle';
    case 'theme': return 'cascadeThemeTitle';
    case 'reorg-docs': return 'drawerPage';
    case 'reorg-projects': return 'reorgAllProjects';
    case 'reorg-unfiled': return 'reorgUnfiled';
    case 'reorg-list': return 'reorgListTitle';
  }
}

// The margin genuinely available before the paper — measured off the REAL
// rendered rects, not read back from index.css's own --cascade-margin via
// getComputedStyle: Chromium does not resolve a custom property containing
// calc()/min()/percentages to a pixel value at getComputedStyle time — it
// returns the literal unresolved formula string (confirmed empirically
// against the live harness, this project's own "verify, don't just read
// the CSS" standing discipline — parseFloat("calc(50% - ...)") is NaN,
// which would have made this always fail permissive and silently never
// enforce the dock floor at all). The stage/paper rects encode the exact
// same relationship the CSS formula describes (paper is centered in the
// stage; the anchor may additionally use the grid's own column-gap, which
// nothing else paints in), so re-deriving it from measured geometry is
// both correct and immune to the resolution gap. `.mode-pagecol` covers
// both prose and screenplay (FX1 S2 put script on the same geometry
// class); `.entry-full` covers JournalEntry's own distinct paper class.
// Infinity (permissive) if nothing is mounted yet — the dock floor is a
// courtesy guard, not the hard paper-never-reflows law, so failing OPEN
// (never silently blocking a legitimate dock) is the safer default.
function availableCascadeMargin(): number {
  if (typeof document === 'undefined') return Infinity;
  const stage = cascadeStage();
  // zoomed, the prose page is painted by a transform in a stage-wide column, so the margin is the painted page's - the twin of Tutor.tsx's availableTutorMargin [Cascade §3]
  const paper = cascadePaper();
  if (!stage || !paper) return Infinity;
  const stageRect = stage.getBoundingClientRect();
  const paperRect = paper.getBoundingClientRect();
  const frameGapRaw = getComputedStyle(document.documentElement).getPropertyValue('--frame-gap').trim();
  const frameGap = parseFloat(frameGapRaw);
  const gap = Number.isFinite(frameGap) ? frameGap : 0;
  return (paperRect.left - stageRect.left) + gap;
}

/** How long a closing pop-out stays drawn: the Tools strip's own slide (--drawer-dur), or the short fade under reduced motion (--drawer-dur-reduced). Read from the tokens, never restated. */
function cascadeExitMs(): number {
  if (typeof document === 'undefined' || distractionFreeMarked()) return 0;   // Distraction Free: a closing pop-out is simply gone
  const reduced = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(reduced ? '--drawer-dur-reduced' : '--drawer-dur').trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return 200;
  return raw.endsWith('ms') ? n : n * 1000;
}

// the rail's lists (the one list's tabs, and a Project's own): Escape shuts them as it shuts Settings
const LISTS: readonly string[] = ['reorg-projects', 'reorg-docs', 'plan', 'reorg-unfiled', 'trash', 'reorg-list'];
// what is the rail's own: its strip, its panels, and a row's menu, which is drawn at the window but is the list's (a key in it is not a key on the Page: an arrow there shut the list and the menu with it)
const OWN_PLACES = '.wz-strip, .desk-frame-cascade-anchor, .wz-ctx';

export function useCascade({ subject, project, navigate }: CascadeProps): { strip: ReactNode; layers: ReactNode } {
  const { t } = useDeskLexicon();
  // TOOLS bug #4 (ruled Nov 7): when the current place IS the Journal, the Journal pin is the one that names it - it wears its `active` state, and the place slot above it draws only its icon (PlaceBlock), so the word shows once
  const place = usePlace();
  const inJournal = place.kind === 'journal';
  // L2: the command-box readouts. TRUE counts of what is already stored (the pages and boards of where she is, the Journal's pages), read when the rail renders for a new place, page or
  // open category - never per key. Nothing new is stored. "Last" is the in-session last-touched node (lastTouched.ts) in orange, the same one the Schema's footer reads.
  const boxes = FLUX3 && useTheme() === 'flux';
  // the reorg's one gate: the switch AND a theme that has the rail piece (reorg/themeGate.ts; with the switch off no new hook runs)
  const reorg = useReorgPiece('rail');
  const lastNode = useLastTouched();
  const prefs = useThemePrefs();
  // the nouns every hint quotes, read from the same lexicon entries the boxes' labels use (law 5)
  const hintWords = { doc: t('drawerPage'), circuit: t('stripPlan'), rack: t('drawerPlaceDrawers'), log: t('drawerPlaceJournal') };
  const readouts = useMemo(() => {
    if (!boxes) return null;
    const count = (v: 'pages' | 'boards') => sectionsOf(place, v).reduce((n, g) => n + g.items.length, 0);
    const where = place.kind === 'journal' ? 'journal' : 'drawer';
    const docs = count('pages'), circuits = count('boards');
    const logDocs = journalMembers().filter((e) => e.pageType !== 'board').length;
    const filed = place.kind === 'journal' ? journalMembers().length : docs + circuits;
    return {
      where, filed,
      place: { count: railReadout(filed), hint: railHint('place', filed, where, hintWords) },
      page: { count: railReadout(docs), hint: railHint('docs', docs, where, hintWords) },
      plan: { count: railReadout(circuits), hint: railHint('circuits', circuits, where, hintWords) },
      journal: { count: railReadout(logDocs), hint: railHint('log', logDocs, where, hintWords) },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxes, hintWords.doc, hintWords.circuit, hintWords.rack, hintWords.log, place.kind, place.id, place.setId, subject.entry.id, subject.entry.pageType]);
  // the foot's boxes read the two settings they open (live: the prefs store notifies). The Trash has NO count: the Trash is a place, not a nag (TrashPanel: A18's anti-solicitation core).
  const footReads = boxes ? { settings: { count: prefs.voice.toUpperCase(), hint: railHint('voice', prefs.voice, 'journal', hintWords) }, theme: { count: prefs.page.toUpperCase(), hint: railHint('tone', prefs.page, 'journal', hintWords) } } : null;
  const lastReadout = boxes && lastNode ? `${t('flux3ReadLast').toUpperCase()} 0x${nodeHex(lastNode)}` : null;
  // PW1 S4 — THE CASCADE SURVIVES TRAVEL. This state is per-surface: a travel
  // unmounts the whole hook, so before this the destination always mounted at
  // REST and a writer who reached a card through the rail arrived with the rail
  // shut and no way back. A travel originated from inside the cascade stages
  // its own shape first (`travelFromCascade` below); every OTHER arrival takes
  // nothing and mounts at REST exactly as before. Read-and-clear, so an
  // ordinary navigation that merely follows a cascade travel never inherits a
  // stale rail — the baton is passed once and consumed once.
  const [state, setState] = useState<CascadeState>(() => {
    const h = takeCascadeHandoff();
    return h ? { category: h.category, survey: h.survey, docked: false } : REST;
  });
  // ARBOR (the Wrizors' rail NIT): while a pop-out is open, the room beside the page for it (reorg/railRoom.ts; under the switch only)
  useRailRoom(reorg, state.category);
  const currentEntryId = subject.entry.id;

  // the "?" in the More menu: Settings opens, and its Keyboard Shortcuts fold with it (components/settings/ShortcutsFold.tsx)
  useEffect(() => {
    const show = () => setState({ category: 'settings', survey: null, docked: false });
    window.addEventListener(OPEN_SHORTCUTS, show);
    return () => window.removeEventListener(OPEN_SHORTCUTS, show);
  }, []);
  // the count under the Page: Settings opens, with its Session fold (store/sessionDoor.ts)
  useEffect(() => {
    const show = () => setState({ category: 'settings', survey: null, docked: false });
    window.addEventListener(OPEN_SESSION, show);
    const unwatch = watchSessionDoor();
    return () => { window.removeEventListener(OPEN_SESSION, show); unwatch(); };
  }, []);

  // the two-drawer law: this drawer registers its close path, so an exclusion handoff shuts it exactly as a click would [Cascade §4]
  useEffect(() => registerDrawer('cascade', () => setState(REST)), []);
  // #149: no menus while she free-writes: a panel or survey standing open is closed (styles/26-write-quiet.css hides the rail itself)
  const quiet = useWriteQuiet();
  useLayoutEffect(() => { if (quiet && state.category !== null) setState(REST); }, [quiet, state.category]);

  // the open/close announcement is an effect keyed on one derived truth (a category chosen and not docked), so every path announces and a setState updater stays pure [Cascade §5]
  // #133: on the prose page at 1600 and narrower a docked survey is a side panel too, so opening the Front or Back menu closes it [Cascade §5]
  const onlyOne = onePanelAt(window.innerWidth) && !!cascadeStage()?.classList.contains('desk-frame-stage--prose');
  const cascadeOccupiesBand = !!state.category && (!state.docked || onlyOne);
  useEffect(() => {
    if (cascadeOccupiesBand) requestOpen('cascade');
    else noteClosed('cascade');
  }, [cascadeOccupiesBand]);

  const toggleCategory = (id: CategoryId) => {
    setState((s) => {
      if (s.category === id) {
        // S2: reopening the SAME category while docked restores the panel
        // (undock), rather than the ordinary toggle-closed behavior.
        if (s.docked) return { ...s, docked: false };
        return REST;
      }
      // A category switch dismisses a docked survey (the vanishing-law
      // rider's own words: "dismissed only by explicit close, category
      // switch, or Escape").
      //
      // PW1 S5 — and OPENING Plan restores the board whose contents this page
      // last had open. Resolved HERE, at the opening toggle, rather than in the
      // panel's own render: that is what lets the survey's `‹` walk back to the
      // list and STAY there — nothing re-resolves until the writer opens the
      // category afresh. A remembered board that has since been deleted or
      // unpinned resolves to null and the list simply shows (G3).
      if (id === 'plan') return { category: id, survey: resolveStickyPlanSurvey(subject.entry), docked: false };
      return { category: id, survey: null, docked: false };
    });
  };

  const openSurvey = (kind: CascadeSurveyKind) => setState((s) => ({ ...s, survey: kind, docked: false }));

  const closePanel = () => {
    setState((s) => {
      if (!s.category) return s;
      if (s.survey && availableCascadeMargin() >= DOCK_FLOOR_PX) return { ...s, docked: true };
      return REST; // nothing to dock, or the dock affordance is unavailable below the floor
    });
  };

  const dismissSurvey = () => setState(REST);   // the effect above announces

  const onEscape = () => {
    setState((s) => {
      if (!s.category) return s;
      if (s.docked) return REST; // Escape dismisses a docked survey too
      if (s.survey) return { ...s, survey: null }; // walk back one layer: survey -> panel
      return REST; // walk back one layer: panel -> strip
    });
  };

  // Dissolve on keystroke — see this file's own header comment for why this
  // is a keydown-reset, not the ambient chrome-fade class. Query-based
  // "did this originate inside the cascade's own DOM" check (not a ref)
  // because the strip and the layers are two SEPARATE ReactNode outputs
  // DeskFrame mounts in two different places — there is no one shared
  // wrapping element to attach a single ref to.
  // ONE ESCAPE SHUTS SETTINGS AND THEMES, from their own rows and their rail button too (Fable, Dec 25, 3:47 am: Escape left Settings standing), and her
  // place is given back: where the keyboard last was outside the rail and its panels, else the button that opened it
  const cameFrom = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const keep = (e: FocusEvent) => { const t = e.target as HTMLElement | null; if (t && !t.closest?.(OWN_PLACES)) cameFrom.current = t; };
    // her Page may hold the keyboard before this listens (it takes it as it arrives): that place is kept too, or the first Escape of a visit gave the keyboard to the rail
    const now = document.activeElement as HTMLElement | null;
    if (now && now !== document.body && !now.closest?.(OWN_PLACES)) cameFrom.current = now;
    document.addEventListener('focusin', keep);
    return () => document.removeEventListener('focusin', keep);
  }, []);
  useEffect(() => {
    if (state.category === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inside = !!target?.closest?.(OWN_PLACES);
      // AND THE LISTS (Fable, Dec 25, 10:59: Escape after Pages, Projects, Boards or Shelf on the rail left the list standing). A menu or a box open inside the list takes the first one, then the words in Find, then the list
      const list = LISTS.includes(state.category);
      if (e.key === 'Escape' && (list || state.category === 'settings' || state.category === 'theme')) {
        if (inside && e.defaultPrevented) return;   // a box of its own took this one
        if (list && (e.defaultPrevented || document.querySelector('.wz-delete-dialog, [aria-modal="true"]'))) return;   // a box over the list: it is that box's Escape
        const id = state.category;
        onEscape();
        (cameFrom.current?.isConnected ? cameFrom.current : document.querySelector<HTMLElement>(`[data-reorg-rail] [data-category="${id}"]`))?.focus({ preventScroll: true });
        return;
      }
      if (inside || isWalking(e)) return;
      if (e.key === 'Escape') { onEscape(); return; }
      if (state.docked) return; // a docked survey survives keystrokes
      setState(REST);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.category, state.docked, state.survey]);

  // PW1 S1/S5 — walk back from a survey to the panel, which is now the list
  // (PW3). Deliberately the SAME transition Escape's own "survey -> panel" step
  // takes, rather than a second path that could drift from it.
  const closeSurvey = () => setState((s) => (s.survey ? { ...s, survey: null } : s));

  // PW1 S4 — travel that KEEPS THE RAIL, and the ONE place it is minted. Stages
  // the cascade's shape for the destination's own mount, then navigates with
  // the return chip's state — carrying the ORIGIN'S OWN TITLE, because a writer
  // who reached a card through the rail never stood on a board, and sending
  // them somewhere they have never been is the destination-blind verb the Card
  // pass named as the enemy (CA1). `fromBoardTitle` was already carried by
  // BoardEditor's own travel and simply never read; S4(ii) reads it.
  const travelFromCascade = (entry: JournalEntry) => {
    if (state.category) stageCascadeHandoff({ category: state.category, survey: state.survey });
    navigate(routeForEntry(entry), { state: { fromBoardId: subject.entry.id, fromBoardTitle: originTitle(subject.entry) } });
  };

  // the rail's three dots shut an open pop-out, so the two never lie over each other (piece O, App.tsx)
  useEffect(() => { const shut = () => setState(REST); window.addEventListener('wz:close-popout', shut); return () => window.removeEventListener('wz:close-popout', shut); }, []);
  const ctx: CascadeContext = { subject, project, navigate, openSurvey, closeSurvey, travelFromCascade, closeCascade: () => setState(REST),
    ...(reorg ? { openCategory: (id: CategoryId) => setState({ category: id, survey: null, docked: false }) } : {}) };

  const strip = (
    <div className="wz-strip">
      <PlaceBlock active={state.category === 'drawers'} onToggle={() => toggleCategory('drawers')} drawerIcon={<DrawersIcon />} journalIcon={<JournalIcon />} reading={readouts ? readouts.place : null} />
      {renderSection(SECTION_A, state, toggleCategory, t, 'wz-strip-section--bracketed', null, readouts, lastReadout)}
      <div className="wz-strip-sep" role="separator" aria-orientation="horizontal" />
      {renderSection(SECTION_C, state, toggleCategory, t, '', inJournal ? 'journal' : null, readouts, null)}
      {/* Settings, Themes and Trash pin to the window corner. The
          separator travels with them so the space above the group is empty. */}
      <div className="wz-strip-foot">
        <div className="wz-strip-sep" role="separator" aria-orientation="horizontal" />
        {renderSection(SECTION_D, state, toggleCategory, t, '', null, footReads, null)}
        {/* the thin line just above the Trash at the very foot */}
        <div className="wz-strip-sep" role="separator" aria-orientation="horizontal" />
        {renderSection(SECTION_TRASH, state, toggleCategory, t)}
      </div>
    </div>
  );

  // closing keeps the pop-out layers drawn for --drawer-dur (inert, data-leaving) so they slide and fade out; `state` stays the one truth every effect reads [Cascade §6]
  const lastOpen = useRef<CascadeState | null>(null);
  if (state.category !== null) lastOpen.current = state;
  const [leaving, setLeaving] = useState<CascadeState | null>(null);
  useEffect(() => {
    if (state.category !== null) { setLeaving(null); return undefined; }
    const prev = lastOpen.current;
    if (!prev) return undefined;
    setLeaving(prev);
    const id = window.setTimeout(() => { setLeaving(null); lastOpen.current = null; }, cascadeExitMs());
    return () => window.clearTimeout(id);
  }, [state.category]);
  const view = state.category !== null ? state : leaving;
  const isLeaving = state.category === null && !!leaving;
  // #142: the page gives way to a pop-out as it does to a menu (DeskFrame): told once its layers are drawn, changed or gone
  useLayoutEffect(() => { document.dispatchEvent(new Event('wz-rail-popout')); }, [view?.category, view?.survey, view?.docked, isLeaving]);

  const layers = view === null || view.category === null ? null : (
    <>
      <div className="wz-cascade-panel" data-visible={view.docked ? 'false' : 'true'} data-leaving={isLeaving ? 'true' : undefined} data-category={reorg ? view.category : undefined} data-drawn={reorg ? '' : undefined}>
        <div className="wz-cascade-panel-head">
          <span className="wz-cascade-panel-title">{t(panelTitleTerm(view.category))}</span>
          {reorg ? reorgHeadExtra(view.category) : null}
          <button
            type="button"
            className="wz-cascade-dock-btn"
            aria-label={view.survey ? t('cascadeDockClose') : 'Close'}
            onClick={closePanel}
          >
            ×
          </button>
        </div>
        {reorg ? renderReorgPanel(view.category, ctx) : renderCategoryPanel(view.category, ctx)}
      </div>
      {view.survey && (
        <CascadeSurvey
          {...buildSurvey(view.survey, ctx, currentEntryId)}
          docked={view.docked}
          onDismiss={dismissSurvey}
        />
      )}
    </>
  );

  // the reorg's rail takes the strip's track only under the gate; today's strip above stays exactly as it was written (big-projects-1a P1
  // reads it from `const strip = (`: a gate written into that line hid it, train 14's pair, run 43643612187)
  return { strip: reorg ? <ReorgRail entry={subject.entry} open={state.category} toggle={toggleCategory} travel={travelFromCascade} reads={footReads} /> : strip, layers };
}

function renderSection(
  items: CategorySpec[],
  state: CascadeState,
  toggle: (id: CategoryId) => void,
  t: (id: DeskTermId) => string,
  extraClass = '',
  currentPlace: CategoryId | null = null,
  readouts: Partial<Record<CategoryId, { count: string; hint: string }>> | null = null,
  lastReadout: string | null = null,
): ReactNode {
  return (
    <div className={`wz-strip-section${extraClass ? ` ${extraClass}` : ''}`}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          // data-category names the button, so a harness never selects a category by index (an index survives a reorder and silently picks a different panel) [Cascade §7]
          data-category={item.id}
          title={readouts && readouts[item.id] ? readouts[item.id]!.hint : undefined}
          className={`wz-strip-item${state.category === item.id || currentPlace === item.id ? ' active' : ''}`}
          aria-pressed={state.category === item.id}
          aria-current={currentPlace === item.id ? 'location' : undefined}
          onClick={() => toggle(item.id)}
        >
          <span className="wz-strip-glyph" aria-hidden="true">{item.icon}</span>
          <span className="wz-strip-label">{t(item.labelTerm)}</span>
          {/* L2 (flag): the box's true reading, and under Circuits the last node touched this session (orange) - decoration for the eye, the label is the name */}
          {readouts && readouts[item.id] ? <span className="wz-strip-readout" aria-hidden="true">{readouts[item.id]!.count}</span> : null}
          {item.id === 'plan' && lastReadout ? <span className="wz-strip-readout wz-strip-last" aria-hidden="true">{lastReadout}</span> : null}
        </button>
      ))}
    </div>
  );
}

// Quiet stroke icons, matching Sliver.tsx's own InstrumentsIcon/ModeStage's
// GearIcon style (viewBox 0 0 24 24, stroke=currentColor). Settings gets a
// DELIBERATELY different glyph from the sliver-foot's own GearIcon (S1:
// "distinct by law from the sliver-foot gear") — a plain account circle,
// not a gear, so the two settings surfaces never look like the same door.
export function JournalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16.5A1.5 1.5 0 0 1 17.5 21H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
    </svg>
  );
}
export function PageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
      <path d="M14 3v5h5" />
      <path d="M8 13h8M8 17h8" />
    </svg>
  );
}
export function PlanIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="6" r="2.3" />
      <circle cx="18" cy="6" r="2.3" />
      <circle cx="12" cy="18" r="2.3" />
      <path d="M7.9 7.4 10.3 16M16.1 7.4 13.7 16M8.3 6h7.4" />
    </svg>
  );
}
function DrawersIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="8" rx="1" />
      <rect x="4" y="13" width="16" height="8" rx="1" />
      <path d="M10 7h4M10 17h4" />
    </svg>
  );
}
// B1 S5 — a plain outline trash can, matching the strip's own quiet-stroke
// icon style exactly (viewBox 0 0 24 24, stroke=currentColor) — nothing
// about it reads as an alert or a warning; it's a place, like the others.
export function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 7h14" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M7 7l1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}
export function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
    </svg>
  );
}
export function SkinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2H17a4 4 0 0 0 4-4c0-4.4-4-7.4-9-7.4Z" />
      <circle cx="7.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.5" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
