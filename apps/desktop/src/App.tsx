import { useWritingGoalMirror } from './store/writingGoalPref';
import { lazy, Suspense, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HashRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { OWNER_GATE } from './owner/gate';
const OwnerDoor = lazy(() => import('./owner/OwnerDoor'));
import { useTheme } from './store/theme';
import { isArbor2 } from './arbor2/flag';
import { INTAKE_GATE } from './store/intakeGate';
import { Intake } from './pages/Intake';
import { IntakeTiles } from './pages/IntakeTiles';
import { machina2Enabled } from './machina2/flag';
import { MachinaWordmark } from './machina2/wordmark';
import { FLUX3 } from './flux3/flag';
import { FluxAppMark } from './flux3/fluxMark';
import { Arrival } from './components/Arrival';
import { DrawersPage } from './pages/Drawers';
import { AlphaCard } from './components/AlphaCard';
import { NoticeLine } from './components/NoticeLine';
import { isLegalRoute } from './store/legalRoutes';
import { DeskRail } from './components/DeskRail';
import { NewNoteBox } from './components/notes/NewNoteBox';
import { JournalMoved } from './components/notes/JournalMoved';
import { getOrCreateNotesBoard } from './store/notes';
import { comeByThemselves, later } from './components/later';
import { NOTES_GATE } from './store/notesGate';
import { LegacyProjectRedirect } from './components/LegacyProjectRedirect';
// FX14 S2 — JournalEntry no longer routed (the /journal/:id redirect below replaces
// it); the component + behavior-parity are J7's, so the file is left in place, unimported.
import { PageEditor, UnbornPage } from './pages/PageEditor';
import { VoiceWallWhisper } from './components/VoiceWallWhisper';
import { ThemeEffectsLayer } from './components/ThemeEffectsLayer';
import { Splash } from './components/Splash';
import { LandingGate } from './components/LandingGate';
import { PlaceBootstrap } from './components/PlaceBootstrap';
import { FluxBlockCaret } from './components/FluxBlockCaret';
import { ContextMenuHost } from './components/ContextMenuHost';
import { HelpPop } from './components/HelpPop';
import { DeleteDialog } from './components/DeleteDialog';
import { PageActDialog } from './reorg/PageActDialog';
import { cancelPageAct } from './reorg/pageActs';
import { DestructiveConfirm } from './components/DestructiveConfirm';
import { PurgedElsewhereNotice } from './components/PurgedElsewhereNotice';
import { SamePageNotice } from './components/SamePageNotice';
import { WritingSessionProvider, useWritingSession } from './components/WritingSession';
import { clearAllTalk } from './store/tutorTalk';
import { subscribe, resetLocalData, getOrCreateSystemBoard, countDirtyRecords, getDirtyRecords } from './store/persistence';
import { apiWho, apiLogout, type AuthUser } from './store/api';
import { claimDevice, settleDevice, hasSignedInBefore, type Road } from './store/deviceWords';
import { KeptWordsAsk } from './components/KeptWordsAsk';
import { StartBusy } from './components/StartBusy';
import { createStartAsk } from './store/startAsk';
import { IntakeShelfNote } from './components/IntakeShelfNote';
import { NewBoardHost } from './reorg/boardKinds/NewBoardDialog';
import { closeNewBoard } from './reorg/boardKinds/newBoardAsk';
import { NewWindowHost } from './reorg/newWindow/NewWindowHost';
import { ImportRoute, ImportWindowHost } from './reorg/importWindow/ImportWindowHost';
import { FacesHost } from './studio/faces/FacesHost';
import { setCurrentUser, getCurrentUser, noteAuth } from './store/currentUser';
import { installBeforeUnloadGuard } from './store/beforeUnloadGuard';
import { startSync, stopSync, syncForSignOut, clearLastSyncAt, getRejectedRecords, onSessionEnded } from './store/sync';
import { startFiles, waitingFilesAfterSending, dropWaitingFiles } from './store/files';
import { forgetThemeUnlock } from './store/themeUnlock';
import { useDeskFrameMounted, useRailMoreSlot, useRailMoreZig } from './store/deskFrameActive';
import { usePhoneFrontUp } from './store/phoneFrontUp';
import { keyCaps, onMac, openShortcuts } from './store/shortcuts';
import { openFind } from './reorg/find/findDoor';
import { useDeskLexicon } from './store/deskLexicon';
import { useFirstRunGateActive } from './store/firstRunGateActive';
import { onLogoutRequested, type LogoutAsk } from './store/logoutRequest';
import { presetsWouldBeLost } from './reorg/prefsSaved';
import { showLogoutBlock, clearLogoutBlock, attemptSignOut, getSigningOut, setSigningOut, endServerSession, bootDecision } from './store/logoutGuard';
import { useSigningOut } from './store/useSigningOut';
import { saveHerWords } from './store/saveHerWords';
import { LogoutBlockedSheet } from './components/LogoutBlockedSheet';
import { PageTrashedLine } from './components/PageTrashedLine';
import { ProjectExportDoor } from './reorg/exportDoor';
import { StaleClientBanner } from './components/StaleClientBanner';
import { isSignedOutHere, markSignedOutHere, markSessionEnded, liftSessionEndedLock, saveThroughLock, clearSignedOutHere, SIGNED_OUT_KEY } from './store/signedOutHere';
import { clearLastPlace } from './store/lastPlace';
import { SyncIndicator, FullscreenToggle } from './components/ChromeControls';
import { WalkHost } from './reorg/walk/WalkHost';
import { PresetArrivalHost } from './reorg/PresetArrival';
import { Boundary, Fault, Covered, CoveredPop, CoveredQuiet } from './components/Boundary';
import { closeContextMenu } from './store/contextMenu';
import { resolveDelete } from './store/deleteGate';
import { cancelDestructiveConfirm } from './store/destructiveGate';
import { closeHelp } from './store/help';
import { forgetWalk } from './reorg/walk/walkDoor';
import { StoryHost } from './reorg/story/StoryViews';
import { closeStory } from './reorg/story/storyStore';
import './reorg/story/storyGate';
import { ProjectRoomHost } from './reorg/room/ProjectRoom';
// the World room (tip 1) is fetched on the first visit and not before: it loads nothing on the Page's side (the brief, section 2)
const WorldRoom = lazy(() => import('./reorg/world/WorldRoom'));
const ProfileRoom = lazy(() => import('./profile/ProfileRoom'));   // her profile (Fable, Dec 30)
import { profileOpen } from './profile/gate';
const CharacterRoom = lazy(() => import('./reorg/character/CharacterRoom'));   // one person at full size (VISUAL-B)
const TagView = later(6, () => import('./reorg/tags/TagView').then((m) => m.TagView));
// four rooms that only a press opens (Fable, Dec 26: the first file had passed its 950 KB): each in a file of its own, there by itself once the app is quiet
const CreateProject = later(14, () => import('./pages/CreateProject').then((m) => m.CreateProject));
const Spread = later(15, () => import('./pages/Spread').then((m) => m.Spread));
const LegalPage = later(17, () => import('./pages/LegalPage').then((m) => m.LegalPage));
import { closeRoom } from './reorg/room/roomDoor';
import { PLANS_GATE } from './store/plansGate';
import { useSizeT } from './store/sizeT';
import { FindHost } from './reorg/find/FindHost';
import { SaveKey } from './components/SaveKey';
import './reorg/presetLabelsHere';

// B1 S5 — the old Journal module surface (pages/Journal.tsx, the list/home
// experience) RETIRES here, the same day its replacement ships
// (retirement-by-replacement, never a hole): '/journal' now exists SOLELY
// to bridge every existing link/bookmark/typed-URL that still points at it
// to the Journal Board. Every caller in this codebase already navigates to
// the literal string '/journal' (DeskRail's own nav item, the cascade's
// "Open the Journal" button, Arrival's no-resume fallback, every writing
// surface's own "no project" backTo) — none of THOSE call sites change;
// only what this one route renders does, so legacy (<1100px) chrome stays
// byte-identical (DeskRail is untouched) and every door still works.
// find-or-create is idempotent (persistence.ts's own S1 guarantee), so
// landing here twice, from two different old links, always resolves to the
// SAME Board.
//
// A genuine defect found live while fixing this ticket's own harness suite
// (j5.mjs): JournalEntry.tsx's single-page "Add to…" MOVES verb carries its
// one-shot confirmation toast as router history state (`{ actionToast }`),
// consumed by whichever component mounts next at '/journal' — Journal.tsx
// used to read it; the Board never has. Passed through here (`state={
// location.state}`) so BoardEditor.tsx's own new one-shot consume (this
// ticket's own fix, mirroring Journal.tsx's exact retired pattern) still
// sees it after the bridge.
function JournalBoardGate() {
  const location = useLocation();
  const board = getOrCreateNotesBoard();   // Notes stands where the Journal stood: every old link to /journal lands on it
  return <Navigate to={`/page/${board.id}`} replace state={location.state} />;
}

// B1 S4/S5 — the Trash Board's own stable, bookmark-able URL. Nothing pre-
// existing ever pointed here (the Trash didn't exist before B1), so this
// isn't a bridge like JournalBoardGate — it's a new door, reachable at any
// width via a typed/bookmarked URL even though the cascade's own "Open the
// Trash" button (its primary door, CascadePanels.tsx) is framed-only, the
// same way every cascade category already is. DeskRail (<1100px chrome)
// deliberately gains no matching item — the standing "legacy chrome stays
// byte-identical" law — so this route exists for direct navigation, not a
// second nav affordance.
function TrashBoardGate() {
  const board = getOrCreateSystemBoard('trash');
  return <Navigate to={`/page/${board.id}`} replace />;
}

// The Shelf is merged into the Journal (display only; the flag stays in storage): '/shelf' predates that, and every old link, bookmark and 'Send to the Shelf' door still resolves by redirecting to the Journal. The Shelf's own system board is still derived and still a board, and a harness mounts it: '/shelf-board' is the old bridge unchanged in shape (find-or-create, idempotent, no router state). No chrome links to it. [App §1]
function ShelfBoardGate() {
  const board = getOrCreateSystemBoard('shelf');
  return <Navigate to={`/page/${board.id}`} replace />;
}

// FX14 S2 (SV6, ratified: "Journal Pages no longer exist. The Journal is now just a
// board that contains certain pages.") — the /journal/:id route retires to a
// PERMANENT redirect: every entry opens in THE Page interface now (routeForEntry
// returns /page/:id for all). Old links, resume paths, and muscle memory (any
// /journal/:id) all land right at /page/:id. The JournalEntry surface unmounts from
// routing; its component deletion + the behavior-parity work are J7's (accelerated,
// next after the P0 wave). The same bridge shape the system-board gates use.
function JournalIdRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/page/${id}`} replace />;
}

// CD1 S4 — `.app-main`'s reserved gutter (index.css, historically
// `padding-left:64px` for DeskRail's fixed-position column) collapses
// exactly when DeskRail itself stops mounting (store/deskFrameActive.ts —
// the SAME "is a DeskFrame on screen" signal DeskRail.tsx now reads to
// return null). Reading the hook here, at the router's own top level, and
// writing it out as a data attribute keeps the two opposite-but-paired
// effects (rail disappears / gutter reclaimed) driven by ONE flag instead
// of two independently-derived booleans that could drift out of step.
function AppMain({ children }: { children: React.ReactNode }) {
  const deskFrameActive = useDeskFrameMounted();
  return (
    <div className="app-main" data-desk-frame-active={deskFrameActive ? 'true' : 'false'}>
      {children}
    </div>
  );
}

type AuthState = 'loading' | 'anon' | 'authed';

// The global App frame (CW4). A WritingSession consumer: during active writing it
// recedes with the same fade as the sprint chrome, so the whole frame drops below
// the attention threshold (P8) and "All changes saved" returns only at rest. The
// ember handle and the forgiving intent/idle restore (shared writing-mode state)
// bring it back together with the sprint chrome — one frame settling, not two.
function GlobalHeader({ onLogout, authed }: { onLogout: () => void; authed: boolean }) {
  const signingOut = useSigningOut();
  // the first screen's drawing covers this corner: what she cannot see or press takes no keyboard either (the walk with no mouse; Fable, Dec 25, 3:54)
  const phoneFrontUp = usePhoneFrontUp();   // a phone's front covers no corner: she sees it, so it takes her finger
  const underDrawing = useLocation().pathname === '/' && !phoneFrontUp;
  const { isWriting } = useWritingSession();
  // AB1 S4 — "top-bar orphans collapse to one corner glyph + gear." While a
  // DeskFrame is mounted (store/deskFrameActive.ts), these three previously
  // independent controls collapse behind one glyph + popover instead of
  // sitting inline; every other route (Journal, Shelf, Drawers,
  // any writing surface below the 1100px gate) renders exactly as it always
  // has — this flag is false there.
  const deskFrameActive = useDeskFrameMounted();
  const theme = useTheme();
  const { t } = useDeskLexicon();
  // HB1 S3 — the veil's accessibility invariant covers every piece of
  // chrome, not just the component that renders it: while the first-run
  // gate holds, this corner cluster (including Sign out) goes away
  // entirely rather than merely collapsing, so there is exactly one
  // reachable control on the whole surface.
  const gateActive = useFirstRunGateActive();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { if (!deskFrameActive) setMenuOpen(false); }, [deskFrameActive]);
  // Nick, Dec 15: with the redesign's rail on screen the "..." is the last square of the rail's foot (store/deskFrameActive.ts has the rail's element). The same button and the same menu; the menu stands beside the rail,
  // on the body, because the rail clips.
  const slotEl = useRailMoreSlot();
  const moreZig = useRailMoreZig();
  const railSlot = deskFrameActive ? slotEl : null;
  const moreRef = useRef<HTMLButtonElement>(null);
  const [menuAt, setMenuAt] = useState<{ left: number; bottom: number } | null>(null);
  // ONE AT A TIME, BOTH WAYS (piece O; Fable, Dec 25, 2:59 am): on the rail the dots' rows shut on Escape, and on a press anywhere else (another rail door, the page)
  useEffect(() => {
    if (!menuOpen || !railSlot) return undefined;
    const away = (e: Event) => { const to = e.target as Element | null; if (!to?.closest?.('[data-rail-more-menu], .wz-rail-more')) setMenuOpen(false); };
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setMenuOpen(false); moreRef.current?.focus(); } };
    document.addEventListener('click', away, true);
    document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('click', away, true); document.removeEventListener('keydown', esc, true); };
  }, [menuOpen, railSlot]);
  useLayoutEffect(() => {
    if (!menuOpen || !railSlot) { setMenuAt(null); return; }
    const place = () => {
      const b = moreRef.current;
      if (!b) return;
      const r = b.getBoundingClientRect(), rail = b.closest('[data-reorg-rail]')?.getBoundingClientRect();
      setMenuAt({ left: Math.round((rail?.right ?? r.right) + 12), bottom: Math.max(6, Math.round(innerHeight - r.bottom)) });
    };
    place();
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [menuOpen, railSlot]);

  if (gateActive) return null;

  const deskMenu = (inRail: boolean) => (
    // on the rail (piece O): an icon and a word each
    <div className={`gh-corner-menu${inRail ? ' wz-dots' : ''}`} role="menu" style={inRail ? { position: 'static' } : undefined}>
      {/* SEARCH, FIRST (Nick, Dec 30: no search icon on either rail). The box Ctrl + K opens. A pointer leaves her caret where it was; a key leaves it on this row, which goes with the menu, so the dots take it first */}
      {inRail && <button type="button" data-dots-search onClick={(e) => { if (document.activeElement === e.currentTarget) moreRef.current?.focus(); setMenuOpen(false); openFind(); }}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><circle cx="7" cy="7" r="4.500" /><path d="M13.500 13.500l-3.200-3.200" /></svg><span>{t('reorgTopSearch')}</span><kbd className="wz-dots-key">{keyCaps('Mod+K', onMac()).join(' ')}</kbd></button>}
      <FullscreenToggle />
      <SyncIndicator />
      {/* the door to Keyboard Shortcuts (wave four, section 7): where the new rail stands, which is where Settings holds the page (the old look keeps its menu as it was) */}
      {inRail && <button type="button" className="gh-corner-keys" data-shortcuts-door onClick={() => { setMenuOpen(false); openShortcuts(); }}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M1.500 4h13v8h-13zM4 6.500h1M7.500 6.500h1M11 6.500h1M5 9.500h6" /></svg><span>{t('keysTitle')}</span></button>}
      {authed && <button type="button" data-dots-signout onClick={onLogout} disabled={signingOut}>{inRail && <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M6 2.500H2.500v11H6M10 5l3 3-3 3M13 8H6" /></svg>}<span>{signingOut ? 'Signing out\u2026' : 'Sign Out'}</span></button>}
    </div>
  );
  if (railSlot) {
    return (
      <>
        {createPortal(
          <button ref={moreRef} type="button" className={`gh-corner-glyph wz-strip-item wz-rail-more${menuOpen ? ' active' : ''}`} data-chrome-receded={isWriting ? 'true' : 'false'}
            data-zig={moreZig ?? undefined} data-rail-word="Desk menu"
            aria-label="Desk menu" aria-expanded={menuOpen} onClick={() => { if (!menuOpen) window.dispatchEvent(new Event('wz:close-popout')); setMenuOpen(v => !v); }}>
            <span className="wz-strip-glyph" aria-hidden="true">⋯</span>
          </button>, railSlot)}
        {menuOpen && menuAt && createPortal(
          <div className="chrome-fade" data-rail-more-menu="" data-chrome-receded={isWriting ? 'true' : 'false'} style={{ position: 'fixed', left: menuAt.left, bottom: menuAt.bottom, zIndex: 50 }}>
            {deskMenu(true)}
          </div>, document.body)}
      </>
    );
  }

  return (
    <div
      className="chrome-fade"
      data-chrome-receded={isWriting ? 'true' : 'false'}
      // Flux, with a desk on screen, stands this at the foot of its rail (flux3/flux-chrome.css; Nick, Nov 30, the review plan section 5); no other theme gets the mark
      data-flux-corner={deskFrameActive && theme === 'flux' ? 'true' : undefined}
      // the words stand in the corner themselves (no desk frame, so no "..."): Arbor and Machina then leave their top bar below them (arbor2/chrome.ts, machina2/chrome.ts)
      data-corner-inline={deskFrameActive ? undefined : 'true'}
      {...(underDrawing ? { inert: '' } : {})}
      style={{
        position: 'fixed', top: 0, right: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '0.5rem 0.75rem',
      }}
    >
      {deskFrameActive ? (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="gh-corner-glyph"
            aria-label="Desk menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            ⋯
          </button>
          {menuOpen && deskMenu(false)}
        </div>
      ) : (
        <>
          <FullscreenToggle />
          <SyncIndicator />
          {authed && (
            <button
              type="button"
              onClick={onLogout}
              disabled={signingOut}
              style={{ fontFamily: 'inherit', fontSize: '0.75rem', color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              {signingOut ? 'Signing out\u2026' : 'Sign Out'}
            </button>
          )}
        </>
      )}
    </div>
  );
}

// A device that signed out goes to sign-in and stays there: every route except the door itself and the guest link (its token rides in the hash) goes back to '/', after the boot check, so a signed-in device is never bounced. BrandMark below is one logo, a faint bottom-right watermark, absent at '/' (Arrival mounts its own). [App §2]
function SignedOutRouteGuard({ authState }: { authState: AuthState }) {
  const { pathname } = useLocation();
  // 'loading' counts: with the flag set a load can only end 'anon' (bootDecision ends any surviving session), so
  // redirecting at once avoids a flash of the old route. A device that is authed is never bounced.
  if (authState === 'authed' || !isSignedOutHere()) return null;
  if (pathname === '/' || pathname === '/guest') return null;
  // TRUST T4 mend 1: the privacy notice and the terms open on a signed-out device too (they are read before there is an account, and after she deletes it)
  if (isLegalRoute(pathname)) return null;
  return <Navigate to="/" replace />;
}

// TRUST, Dec 18 (Fable, 3:01 pm, item 3): THE NOTICE AND THE TERMS STAND ALONE. On #/privacy and #/terms the app draws the notice, its "back" link and nothing else: not the desk rail (the old New Note / Notes / Projects column, which a signed-out writer has no use for and which showed a missing-glyph box), not the corner mark, not the top-right controls (Full Screen, Sign Out), not the New Note box or the Journal's moved line. A wrapper that mounts nothing on those two routes, so the parts keep their own code and no other route changes. scripts/harness/legal-bare-dec18.mjs.
function OffLegal({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return isLegalRoute(pathname) ? null : <>{children}</>;
}

function BrandMark() {
  const { pathname } = useLocation();
  const theme = useTheme();
  // ARBOR v2 MOCKUP r16 (the Wrizors, Nov 2): under the flag in Arbor the front door keeps the corner mark - the same rect as in the app, so
  // nothing moves when the splash fades into the page - as the night copy (its ground is the splash's dark in both rooms; styles/arbor-v2.css)
  const arborFront = isArbor2() && theme === 'plateau' && pathname === '/';
  if (pathname === '/intake' || pathname === '/intake/tiles') return null;   // the 100-word screen is the Page and nothing else (pages/Intake.tsx)
  if (pathname === '/' && !arborFront) return null;
  // r18 (Nick, via Fable, Nov 3): on the front door the logo moved into the drawing, at its top (src/arbor2/frontLayer.tsx); the corner mark
  // stays everywhere else, unchanged
  if (arborFront) return null;
  // MACHINA'S MARK IS WRIZO under its look (Nick, Nov 21, via Fable 1:30 pm): the mockup's five letters and the brass notch on the O, real markup
  // so the notch can stand on the O (machina2/wordmark.tsx); the same corner box, so it recedes while she types as the mark always has
  if (theme === 'machina' && machina2Enabled()) return <div className="brand-mark machina2-wordmark" aria-hidden="true"><MachinaWordmark /></div>;
  // NOMAD DRAWS NO MARK HERE (Nick, Dec 17, 8:22 pm: "The Wrizo logo probably shouldn't even be visible anywhere in this theme (other than the splash screen)"). His hand-drawn WRIZO
  // (nomad/NomadMark.tsx) stands only in the splash and its finished frame on the front door (SplashBraid.tsx); nomad-no-mark.mjs reads every working screen for it
  if (theme === 'nomad') return null;
  // FLUX'S MARK (S5, v5): WRIZ and the brass cursor, with its 60 s idle glitch, in the same corner box
  if (theme === 'flux' && FLUX3) return <div className="brand-mark flux5-appmark" aria-hidden="true"><FluxAppMark /></div>;
  // ITEM arbor-quiet-brass — a div, not an <img>: a CSS mask (index.css's own
  // .brand-mark rule) recolors the PNG brass by painting the mask shape with a
  // background color, which only works when the element has no image content
  // of its own to paint over it. No new asset, no filter hack.
  return <div className="brand-mark" aria-hidden="true" />;
}

// how long a start the limiter keeps asking to wait runs on its loading screen before it says so (TRUST, Dec 6)
const START_BUSY_AFTER_MS = 30000;

export function App() {
  const [authState, setAuthState] = useState<AuthState>('loading');
  noteAuth(authState);
  const [startBusy, setStartBusy] = useState(false);   // the limiter has asked this start to wait for a while (TRUST, Dec 6)
  const askAgain = useRef<() => void>(() => {});
  // Re-render the routed tree when the adapter cache changes (e.g. a sync pull).
  const [, forceRender] = useReducer((n: number) => n + 1, 0);

  useEffect(() => subscribe(forceRender), []);
  // the writing goal's mirror on the account (store/writingGoalPref.ts): mounted for the whole session, whatever the route or sign-in state
  useWritingGoalMirror();
  useSizeT();   // --wz-t, the size tables' one rule (store/sizeAt.ts, styles/52-size-tokens.css)
  // installed once for the whole session (App.tsx mounts regardless of route or auth state), not tied to SyncIndicator's own mount, which renders in more than one place; see beforeUnloadGuard.ts for the reasoning and the Electron exclusion [App §3]
  useEffect(() => installBeforeUnloadGuard(), []);
  // the parts that wait (the Board first) come by themselves once the page is up and quiet (components/later.tsx)
  useEffect(() => comeByThemselves(), []);

  useEffect(() => {
    let active = true;
    // TRUST (Dec 6, the /auth limiter plan): a start the limiter asked to wait stays on its loading screen (never the doors, no lock, no sync), asks again after Retry-After, and after a while says so with one button.
    // One ask at a time (store/startAsk.ts): an answer to an older ask is dropped, so this path runs once however often "Try again" is pressed.
    const startAsk = createStartAsk({ ask: apiWho, afterMs: START_BUSY_AFTER_MS, onLong: setStartBusy, onAnswer: async (who) => {
      if (!active) return;
      const user = who.kind === 'user' ? who.user : null;
      if (user) liftSessionEndedLock();   // the session ended on its own and answers again: she never signed out, so the device is hers again
      if (bootDecision(!!user, isSignedOutHere()) === 'end-session') {
        // A session left on a device that signed out (its server logout hung, or never ran): end it — capped, so a
        // hung server cannot keep boot on "loading" — and show the sign-in screen. The flag stays until a sign-in,
        // so every later load retries this if it still did not take.
        void endServerSession(apiLogout).then(() => setAuthState('anon'));
        return;
      }
      if (user) {
        // TRUST piece D: before anything of hers is loaded or sent, what is not hers is set aside (store/deviceWords.ts); no room to do it: she is not signed in
        if (!(await claimDevice(user.id, 'boot'))) {
          void endServerSession(apiLogout).then(() => { markSessionEnded(); setAuthState('anon'); });
          return;
        }
        if (!active) return;
        settleDevice(user.id, 'boot');
        setCurrentUser(user);
        setAuthState('authed');
        void startSync();
        startFiles();   // the file store: what waited on this device goes up (store/files.ts)
      } else {
        // the server says there is no session (not: no connection) on a device an account has used: it locks, and removes nothing
        if (who.kind === 'none' && hasSignedInBefore() && !isSignedOutHere()) { saveHerWords(); markSessionEnded(); }
        setAuthState('anon');
      }
    } });
    askAgain.current = () => startAsk.again();
    startAsk.start();
    return () => {
      active = false;
      startAsk.stop();
      stopSync();
    };
  }, []);

  /** False: this browser had no room to set another writer's unsent words aside, so she is not signed in and nothing moved. */
  const handleAuthed = async (user: AuthUser, road: Road = 'signin') => {
    if (!(await claimDevice(user.id, road))) { void endServerSession(apiLogout); return false; }
    clearSignedOutHere();
    settleDevice(user.id, road);   // after the flag is lifted: her own set-aside words come back, and writes are allowed again
    setCurrentUser(user);
    setAuthState('authed');
    void startSync();
    startFiles();
    return true;
  };

  // LOGOUT SAFETY — never wipe this device while the account is missing writing. One last push is tried; if ANY record
  // is still dirty (offline, pending, or rejected by the server) the sign-out is REFUSED: the session, the data and
  // the sync all stay, and the writer is told why. `force` is the second step, reached only through the sheet's
  // explicit confirm. The signed-out flag is set only on a completed sign-out.
  // `force` must be exactly true: a click event handed in by accident is truthy and would skip the safety.
  // THE TIME LIMIT — "Signing out…" shows at once and a second click is ignored while one is under way. The final
  // push is capped (LOGOUT_PUSH_CAP_MS, ~8 s): finished, failed or stalled, the decision is the unsaved count, so a
  // stalled push ends at the sheet and never signs out silently past unsaved work.
  const handleLogout = async (force: LogoutAsk = false) => {
    if (getSigningOut()) return;
    setSigningOut(true);
    try {
      // FLUSH, THEN DECIDE, THEN WIPE — on BOTH paths. Every editor's pending text moves into its record first (an open
      // screenplay's too, which is not in the editors' list), so the unsaved count below sees it, and the unmount that
      // follows the wipe has nothing left to write back.
      saveHerWords();
      if (force !== true) {
        const attempt = await attemptSignOut(() => syncForSignOut(), countDirtyRecords);
        // a file still waiting to upload is unsaved work like any other (the file store)
        const waiting = await waitingFilesAfterSending();
        if (attempt.kind === 'blocked') {
          // Names the records the account refused, and only those that are still unsaved.
          const dirtyIds = new Set(Object.values(getDirtyRecords()).flat().map((r) => (r as { id: string }).id));
          showLogoutBlock({
            presets: presetsWouldBeLost(),
            count: attempt.count + waiting,
            rejectedTitles: getRejectedRecords().filter((r) => dirtyIds.has(r.id)).map((r) => r.title),
          });
          return;
        }
        // every word is saved but a file is not: the same refusal
        if (waiting > 0) { showLogoutBlock({ count: waiting, rejectedTitles: [], presets: presetsWouldBeLost() }); return; }
        // presets the account has no room for are only here, and the sign-out takes this device's copy: she is told and asked first (TRUST; Fable, Dec 9, 4:53 pm)
        if (force !== 'presetsAnswered' && presetsWouldBeLost()) { showLogoutBlock({ count: 0, rejectedTitles: [], presets: true }); return; }
      }
      clearLogoutBlock();
      // Capped (~5 s): a hung server logout must not leave "Signing out…" up. On a timeout the sign-out finishes on
      // this device below, and the boot cleanup ends the server session on the next load.
      await endServerSession(apiLogout);
      // Mark first: even if the local reset below fails, this device stays on the sign-in screen.
      markSignedOutHere();
      clearLastPlace(); // RESUME ON OPEN: this device's pointer goes with the session (it cannot throw, so "mark first" still holds)
      window.location.hash = '#/';
      stopSync();
      clearLastSyncAt();
      const leaving = getCurrentUser()?.id;
      resetLocalData(leaving);
      await dropWaitingFiles(leaving).catch(() => {});   // her files that never went up leave with her, as her unsaved words do
      clearAllTalk();   // the Tutor's general talk (held in memory, never written) goes with her
      forgetThemeUnlock();   // #132: one account's open themes are never shown to the next
      setCurrentUser(null);
      setAuthState('anon');
    } finally {
      setSigningOut(false);
    }
  };

  // CD2 S3 — the Cascade's Settings category (deep inside a framed page host)
  // fires store/logoutRequest.ts's request instead of owning a second logout
  // sequence; this is the one subscriber, running the SAME handleLogout the
  // corner-cluster button already calls.
  useEffect(() => onLogoutRequested((force) => { void handleLogout(force); }), []);

  // #81 - ANOTHER WINDOW of this device signed out. The flag it set is shared by every window and it wiped the store, but this window was never told: it kept the page open, took typing, and saved none of it (every write is refused while
  // the flag is set). Now it hears the flag (the browser's `storage` event) and finishes the sign-out HERE the same way the signing-out window did, minus the server call (that window made it): the sync stops, this window's copy of the
  // records goes (nothing of the old account can be written back from it), and the screen goes to the sign-in door at once, which takes the writer off the page. Words typed in the last moments are not carried over: the account was
  // signed out of on purpose, and the writer was in the other window when they chose it.
  const authStateRef = useRef<AuthState>('loading');
  authStateRef.current = authState;

  // TRUST piece D - THE SESSION ENDED WITHOUT A SIGN-OUT (a sync was answered "no session"): the device locks as after Sign out and removes NOTHING: her unsent words wait here for her. Not during a sign-out, which has its own refusal for unsent words.
  useEffect(() => onSessionEnded(() => {
    if (authStateRef.current !== 'authed' || getSigningOut()) return;
    saveThroughLock(saveHerWords);
    markSessionEnded();
    clearLogoutBlock();
    window.location.hash = '#/';
    stopSync();
    clearAllTalk();
    forgetThemeUnlock();
    setCurrentUser(null);
    setAuthState('anon');
  }), []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      try {
        if (e.storageArea !== window.localStorage || e.key !== SIGNED_OUT_KEY || (e.newValue !== '1' && e.newValue !== '2')) return;
        if (authStateRef.current === 'anon') return;   // this window is already at the door
        const ended = e.newValue === '2';   // an ended session, not a sign-out: this window keeps what it holds
        if (ended) saveThroughLock(saveHerWords);
        window.location.hash = '#/';
        stopSync();
        if (!ended) {
          clearLastSyncAt();
          resetLocalData(getCurrentUser()?.id);
        }
        clearAllTalk();   // the Tutor's general talk (held in memory, never written) goes with her
        forgetThemeUnlock();
        setCurrentUser(null);
        setAuthState('anon');
      } catch { /* a listener never breaks the app */ }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // the router mounts regardless of auth state: Arrival (route '/') is both the boot screen and the front door; Write works local-first with no account, and the Journal, Drawers and Projects all run on local data, so only startSync() above is authed-only. Arrival's own boot bar (authState as a prop) carries the loading state. [App §4]
  return (
    <WritingSessionProvider>
      <HashRouter>
        {/* EVERYTHING ROUND THE PAGE IS COVERED TOO (components/Boundary.tsx): a part that cannot be drawn takes only its own place, a pop-up closes, decoration shows nothing */}
        {/* PARKED 2026-12-18 (TRUST, the legal pages stand alone). The five lines as they stood, verbatim; the successor wraps them so a notice route mounts none of them:
        <Covered part="desk-rail"><DeskRail /></Covered>
        <NewNoteBox />
        <JournalMoved signedIn={authState === 'authed'} />
        <Covered part="header"><GlobalHeader onLogout={() => { void handleLogout(); }} authed={authState === 'authed'} /></Covered>
        <CoveredQuiet part="mark"><BrandMark /></CoveredQuiet>
        */}
        <OffLegal>
        <Covered part="desk-rail"><DeskRail /></Covered>
        <NewNoteBox />
        <JournalMoved signedIn={authState === 'authed'} />
        <Covered part="header"><GlobalHeader onLogout={() => { void handleLogout(); }} authed={authState === 'authed'} /></Covered>
        <CoveredQuiet part="mark"><BrandMark /></CoveredQuiet>
        </OffLegal>
        {/* The splash, mounted at the app root rather than on a route: it belongs to every app OPENING, not to '/'. It renders once per load, is pointer-events:none throughout, and dims whatever is mounted behind it (Arrival at boot). `ready` is Arrival's own boot-bar derivation (authState !== 'loading'), so the splash holds longer while the app is not ready. [App §5] */}
        {startBusy && <StartBusy onTry={() => askAgain.current()} />}
        <CoveredQuiet part="splash"><Splash ready={authState !== 'loading'} authed={authState === 'loading' ? null : authState === 'authed'} /></CoveredQuiet>
        <CoveredQuiet part="whisper"><VoiceWallWhisper /></CoveredQuiet>
        <CoveredQuiet part="effects"><ThemeEffectsLayer /></CoveredQuiet>
        <CoveredQuiet part="caret"><FluxBlockCaret /></CoveredQuiet>
        {/* BOARD CONTEXT MENU: the one small menu and the one "Send to Trash?" dialog, mounted once - every surface asks for them through store/contextMenu.ts and store/deleteGate.ts */}
        <CoveredPop part="ctx" close={closeContextMenu}><ContextMenuHost /></CoveredPop>
        <CoveredPop part="delete" close={() => { resolveDelete(false); cancelPageAct(); }}><DeleteDialog /><PageActDialog /></CoveredPop>
      <FindHost />
      <SaveKey />
        {/* HELP BUTTONS: the one shared "?" sentence overlay, mounted once - every HelpButton asks for it through store/help.ts. An overlay beside the routes, never inside one: it cannot move or resize the page. */}
        <CoveredPop part="help" close={closeHelp}><HelpPop /></CoveredPop>
        {/* DELETE FOR GOOD: the in-app typed confirmation for the account-wide paths (change 1), and the quiet line when a page open here was
            deleted for good on another device (Q3) - both portals or a toast line, mounted once, displacing nothing */}
        <CoveredPop part="destroy" close={cancelDestructiveConfirm}><DestructiveConfirm /></CoveredPop>
        <CoveredPop part="purged"><PurgedElsewhereNotice /></CoveredPop>
        {/* #76 part 2: the one quiet line while this page is open in another window too. A line beside the routes, never inside one: it cannot move or resize the page. */}
        <CoveredPop part="samepage"><SamePageNotice /></CoveredPop>
        {/* TRUST Q5: the one-time card for an invited Alpha writer, drawn on <body> beside the routes: it cannot move or resize the page */}
        <CoveredPop part="alpha"><AlphaCard /><NoticeLine /></CoveredPop>
        <SignedOutRouteGuard authState={authState} />
        {/* RESUME ON OPEN: remembers the open Page/board and, on the first signed-in boot, lands there instead of the front door. Renders nothing. */}
        <LandingGate authState={authState} />
        {/* BIG PROJECTS 1a: Top Drawer for an account that has never had a Drawer - after the first pull, once. Renders nothing. */}
        <PlaceBootstrap authState={authState} />
        {/* LOGOUT SAFETY — an overlay beside the routes, never inside one: it cannot unmount the page. */}
        <CoveredPop part="logout" close={clearLogoutBlock}><LogoutBlockedSheet /></CoveredPop>
        {/* TRUST: the line after the Page she was on went to the Trash, with Put It Back. It lies over the page and moves nothing. */}
        <PageTrashedLine />
        {/* A Project's ⋯, Export (Fable, Dec 26): the window on This Project, whatever she is on. */}
        <ProjectExportDoor />
        {/* TRUST piece D: the one question about words written signed out. An overlay beside the routes, as the sheet above: it moves and unmounts nothing. */}
        <CoveredPop part="kept"><KeptWordsAsk user={authState === 'authed' ? getCurrentUser()?.id ?? null : null} />{INTAKE_GATE && <IntakeShelfNote />}</CoveredPop>
        {/* NEW BOARD (step 4 S1, behind ?plans=1): the one dialog its doors ask for */}
        {PLANS_GATE && <CoveredPop part="newboard" close={closeNewBoard}><NewBoardHost /></CoveredPop>}
        {/* THE ONE WINDOW BEHIND EVERY + NEW (PRESETS-B; the menu review, piece F) */}
        <NewWindowHost />
        <ImportWindowHost />
        {/* FACES: the one window its doors ask for (INK; studio/faces/) */}
        <FacesHost />
        {/* B10.1 - the stale-client banner: App level, every route and auth state; a portal, so it displaces nothing. */}
        <CoveredPop part="stale"><StaleClientBanner /></CoveredPop>
        <AppMain>
        {/* a part that cannot be drawn takes only its own place: the shell stays (components/Boundary.tsx; each menu has its own in DeskFrame) */}
        <Boundary part="page">
        <Fault part="page" />
        <Routes>
        <Route path="/" element={<Arrival authState={authState} onAuthed={handleAuthed} />} />
        {/* THE FIRST-TIME INTAKE (FIX piece E), on a device that asked with ?intake=1 */}
        {INTAKE_GATE && <Route path="/intake" element={<Intake />} />}
        {INTAKE_GATE && <Route path="/intake/tiles" element={<IntakeTiles />} />}
        {/* THE OWNER'S PAGE (NOMAD, F3): off until the dashboard's door is turned on; loaded only when it is asked for */}
        {OWNER_GATE && <Route path="/owner" element={<Suspense fallback={null}><OwnerDoor /></Suspense>} />}
        {/* TRUST T4: the privacy notice and the terms: plain routes, read before there is an account, so no sign-in stands in front of them */}
        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPage kind="terms" />} />
        <Route path="/drawers" element={<DrawersPage />} />
        <Route path="/shelf" element={<Navigate to="/shelf-board" replace />} />
        <Route path="/shelf-board" element={<ShelfBoardGate />} />
        <Route path="/project/new" element={<CreateProject />} />
        {/* #13 step 12a: the old project screens are gone; their routes stay only as a redirect to a live surface (store/legacyProjectRoute.ts) */}
        <Route path="/project/:id" element={<LegacyProjectRedirect />} />
        <Route path="/project/:id/import" element={<ImportRoute />} />
        <Route path="/import" element={<ImportRoute />} />
        <Route path="/import-notes" element={<ImportRoute start="notes" />} />
        <Route path="/project/:id/sprint" element={<LegacyProjectRedirect />} />
        <Route path="/project/:id/wizard" element={<LegacyProjectRedirect />} />
        <Route path="/project/:id/beat" element={<LegacyProjectRedirect />} />
        <Route path="/project/:id/board" element={<LegacyProjectRedirect />} />
        <Route path="/sprint" element={<LegacyProjectRedirect />} />
        <Route path="/journal" element={<JournalBoardGate />} />
        <Route path="/trash" element={<TrashBoardGate />} />
        {/* one tag's Cards as a view (T4, ?notes=1): reached from Search's Tags tab, with its own way back */}
        {NOTES_GATE && <Route path="/tags/:tag" element={<TagView />} />}
        <Route path="/journal/spread" element={<Spread />} />
        <Route path="/journal/:id" element={<JournalIdRedirect />} />
        {/* the unborn surface, declared BEFORE /page/:id so the literal segment wins the match; a blank-surface door lands here with its descriptor in the query string and creates no row [App §6] */}
        <Route path="/page/new" element={<UnbornPage />} />
        <Route path="/page/:id" element={<PageEditor />} />
        <Route path="/world/:id" element={<Suspense fallback={null}><WorldRoom /></Suspense>} />
        <Route path="/profile" element={profileOpen() ? <Suspense fallback={null}><ProfileRoom /></Suspense> : <Navigate to="/" replace />} />
        <Route path="/who/:board/:card" element={<Suspense fallback={null}><CharacterRoom /></Suspense>} />
        {/* an address that is no place (an old bookmark, a letter typed wrong) opens the front door, not an empty room (Fable, Dec 26) */}
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Boundary>
        </AppMain>
        {/* the Guide's walk and its way-back chip: beside the routes, never around them (reorg/walk/WalkHost.tsx) */}
        <CoveredPop part="walk" close={forgetWalk}><WalkHost /></CoveredPop>
        {/* Session to Story's box (?plans=1): beside the routes, never around them (reorg/story/StoryViews.tsx) */}
        <CoveredPop part="story" close={closeStory}><StoryHost /></CoveredPop>
        {/* the Project room (T3, ?plans=1): a sheet beside the routes, never around them (reorg/room/ProjectRoom.tsx) */}
        {PLANS_GATE && <CoveredPop part="room" close={closeRoom}><ProjectRoomHost /></CoveredPop>}
        {/* the second after a preset is pressed: an overlay only, beside the routes (reorg/PresetArrival.tsx) */}
        <CoveredQuiet part="arrival"><PresetArrivalHost /></CoveredQuiet>
      </HashRouter>
    </WritingSessionProvider>
  );
}
