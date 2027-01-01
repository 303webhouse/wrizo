import { settled } from '../store/settle';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { besideYieldFor, FOLD_W, foldScaleFor, foldWidthFor, fitScaleFor, marginYieldFor, middleAt, RAIL_CLEAR, middleRestFor, middleYieldFor, narrowFrontFor, narrowRestFor, narrowYieldFor, NARROW_W, LETTER_IN_BASE, onePanelAt, pageLayoutHeightFor, pageScaleFor, pageYieldFor, PAGE_W_BASE, YIELD_FLOOR, zoomFor, zoomForType, ZOOM_DOCK_SIDE, SHEET_BAR, SHEET_FOOT_GAP } from '../store/pageScale';
import { NEW_LAND, ONE_SIGN } from '../nomad/newLand';
import { reorgFor } from '../reorg/flag';
import { DRAWER_MIN, fadeLeftMs, tuckDrawers, useStandingHands } from '../store/menusDrawers';
import { COPY_FOLDS_FRONT_UNDER, COPY_MARGIN, copyWidthFor, useCopyBeside } from '../store/copyBeside';
import { menuWidthFor, MENU_MIN } from '../store/sizeAt';
import { edgeHere, menuLane, menuOverRail } from '../store/pageEdge';
import { chromeK } from '../reorg/chromeScale';
import { setDeskFrameMounted } from '../store/deskFrameActive';
import { useDeskLexicon } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { Boundary, Fault } from './Boundary';
import { useScriptYield } from '../store/scriptYield';
import { menusFloat } from '../store/menusFloat';

// AB1 S1 — the Page and its Desk. One component owning the viewport at
// >=1100px (DESKFRAME_MIN_WIDTH). Below that, per the ticket's own non-goal
// ("mobile (<1100px) keeps current behavior"), DeskFrame does not render at
// all — every call site branches on useDeskFrameViewport() and renders its
// EXACT pre-AB1 JSX below the gate, unchanged. See
// docs/wrizo-alpha/ab1-shell-inventory.md for why this keeps the whole
// existing harness suite green without needing to park anything in it.
//
// CD1 — the composed desk (docs/wrizo-alpha/cd1-composed-desk-brief.md).
// Zone tracks, present from day one even where empty:
//   1. wayfinding rail   — CD1 S4: DeskRail no longer mounts while ANY
//      DeskFrame is on screen (framed-only; legacy <1100px, which never
//      mounts DeskFrame at all, keeps DeskRail byte-identical). The gutter
//      it used to reserve (`.app-main`'s padding-left) collapses in step
//      (App.tsx reads the SAME store/deskFrameActive.ts signal this
//      component already writes, below) — the reclaimed width is what S5's
//      composition actually has to work with.
//   2. strip track         — .desk-frame-strip. CD2 S1/S5: the Cascade's
//      strip (components/Cascade.tsx) replaces the Drawer here whole — the
//      left drawer RETIRES (Drawer.tsx deleted), not "gets a sibling."
//      Unlike the drawer it replaces, the strip carries NO chrome-fade/
//      desk-dissolve classes: S1's own law is "never dissolving, focusable"
//      (the strip is glance, always one look away, like the sliver's own
//      grip). The strip's category panels (reach) and survey (browse) are
//      NOT this track's content — they're overlays, see `cascadeLayers`
//      below, the same structural family as `sliver`/`goalGlow`.
//   3. the stage          — .desk-frame-stage. Centers the page: prose
//      min(760px,60ch) via .desk-frame-stage--prose; screenplay keeps its own
//      courier measure via .desk-frame-stage--screenplay (no forced 60ch).
//      AB4 S5 — board carries `.desk-frame-stage--board` too (an
//      intentionally-empty hook, like the prose/screenplay pairing already
//      is for the sliver anchor below): BoardEditor sizes its own canvas
//      inline, wider than prose's measure.
//      CD1 S2/S6 add two overlay anchors inside it (sliver, goalGlow) — see
//      the props' own comments below; neither is a grid/flex track, so
//      neither can ever move the paper's rect.
//   4. corkboard track    — .desk-frame-corkboard. CD1 S5: adopts the FX1
//      S5 law ("render only with content") — its grid column itself
//      disappears, not just its children, when nothing is passed (every
//      CD1 caller). AB4's Wall is its first real tenant.
//   5. meter track        — .desk-frame-meter. ALWAYS empty/reserved (S2:
//      do not mount the incentive layer here) — desk ground at a fixed
//      height, ready for the flourishes' eventual return.
//
// CD1 S5 — the whole grid caps at a working max width (--frame-max,
// index.css) and centers within `.desk-frame-host`, which itself now
// carries the desk-ground texture across its full (uncapped) width — "a
// wide desk is more wood, not more furniture."
//
// Fixed CSS Grid tracks (not flex) — the page bounding rect is invariant
// under every toggle inside this frame (corkboard content, mode switches,
// gear panels) because track WIDTHS never change, only content inside a
// track re-flows. Extends the PAGE IS PRIMARY assertion pattern already
// proven by w2.mjs's rect-invariance checks.
// ONE APP AT EVERY WIDTH (Fable, Dec 26, 12:12 am): the desk stands from 640 px (it stood from 1100, and under that was the app of before the new menus). Under 640 nothing changes.
export const DESKFRAME_MIN_WIDTH = 640;

export function useDeskFrameViewport(): boolean {
  const [active, setActive] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= DESKFRAME_MIN_WIDTH,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(`(min-width: ${DESKFRAME_MIN_WIDTH}px)`);
    const onChange = () => setActive(mq.matches);
    onChange();
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange); // older WebKit fallback
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);
  return active;
}

export interface DeskFrameProps {
  // AB4 S5 — 'board' joins prose/screenplay: BoardEditor.tsx finally
  // declares its own kind instead of the standing `pageKind="prose"`
  // placeholder a prior ticket flagged. The stage measure class this drives
  // (`.desk-frame-stage--board`, index.css) is an intentionally-empty hook
  // like the prose/screenplay ones below it — Board manages its own width
  // inline (`min(100%, 1100px)`, wider than prose's 60ch measure) rather
  // than through `.mode-pagecol`, so no board-specific stage CSS is needed;
  // the hook exists so every pageKind has a matching modifier class, not
  // because one does anything yet.
  pageKind: 'prose' | 'screenplay' | 'board';
  // CD1 S1 — the mode strip RETIRES from this track: it now lives in the
  // host's own top-line header row, above DeskFrame entirely (see
  // PageEditor.tsx/JournalEntry.tsx/ScriptEditor.tsx's own `sprint-nav`
  // composition). DeskFrame no longer accepts or renders one — a caller
  // still wiring `modeStrip` is a compile error, by design (the S1 park
  // sweep is meant to catch every stale call site, not silently no-op).
  // CD2 S1/S5 — the strip track's real content (components/Cascade.tsx's
  // `useCascade().strip`), replacing AB3's Drawer whole — the left drawer
  // RETIRES, not "gets a sibling." Empty/reserved (desk ground) when
  // omitted — Board still passes nothing here (the cascade, like the
  // drawer before it, was never wired into BoardEditor; AB4/the Wall stays
  // out of this ticket's scope).
  strip?: ReactNode;
  // CD2 S2 — the cascade's layers 2-3 (the reach panel + the survey),
  // `useCascade().layers`. Rendered as an ABSOLUTELY POSITIONED overlay
  // inside `.desk-frame-stage` (see `.desk-frame-cascade-anchor` in
  // index.css) — never a grid/flex track, so the paper's rect is
  // structurally immune to it regardless of open/closed/docked state, the
  // same hard geometry law `sliver` below already proves out. Grows
  // RIGHTWARD from the strip (left-anchored) where `sliver` grows LEFTWARD
  // from the paper (right-anchored) — the two overlays share the same
  // margin band between the strip and the paper and may transiently cross
  // (S2's own "grip-zone" allowance) without either ever moving
  // `children`'s box.
  cascadeLayers?: ReactNode;
  // CD1 S2 — the sliver: the mode's hand tools + the goal block, riding the
  // paper's left edge. Rendered as an ABSOLUTELY POSITIONED overlay inside
  // `.desk-frame-stage` (see `.desk-frame-sliver-anchor` in index.css) —
  // never a grid/flex track, so the paper's rect is structurally immune to
  // it regardless of open/closed/dissolved state (S2's hard geometry law).
  sliver?: ReactNode;
  // TU1 S2 — the Tutor: the sliver, mirrored, riding the paper's RIGHT
  // edge (see `.desk-frame-tutor-anchor` in index.css — the FX2 clamp
  // technique mirrored via `right:` instead of `left:`). Same overlay
  // discipline as `sliver`: absolutely positioned inside `.desk-frame-stage`,
  // so the paper's rect is structurally immune to it regardless of
  // open/closed/docked state. TU2 S4 — Board now mounts this too
  // (BoardEditor.tsx): the sentence this comment used to carry here ("Board
  // never mounts this... only the three prose/screenplay hosts named in the
  // brief do") is now false and superseded — the `--board` anchor
  // overrides index.css added (mirroring `.desk-frame-sliver-anchor--
  // board`'s own precedent) are what makes this safe; DeskFrame itself
  // needed no change; it already rendered `{tutor}` bare regardless of
  // `pageKind`.
  tutor?: ReactNode;
  // CD1 S6 — the goal's warm glow, behind the paper. Same overlay
  // discipline as `sliver` (absolutely positioned, paper rect untouched),
  // centered instead of left-anchored.
  goalGlow?: ReactNode;
  // M2 S2 — the Rhizome's own ambient growth layer (components/
  // RhizomeField.tsx). SAME overlay discipline as `goalGlow` (absolutely
  // positioned inside `.desk-frame-stage`, paper rect structurally
  // untouched regardless of state) — but sized to the STAGE's own full box
  // (`.desk-frame-rhizome-anchor`, index.css), not clamped to the paper's
  // own canonical width the way `.desk-frame-goalglow-anchor` is, since the
  // growth is meant to wander the margin AROUND the paper, never just glow
  // behind it. Rendered immediately after `goalGlow` (same DOM-order-first,
  // z-index:-1 discipline FX4 S2's `isolation:isolate` fix already proved
  // out for that layer) so both ambient layers paint behind the in-flow
  // paper without needing a second stacking-context fix of their own.
  rhizome?: ReactNode;
  /** a tool in the page's foot, outside the page: Free Write's microphone (TUTOR-B) */
  footTool?: ReactNode;
  // CD1 S5 — the corkboard track adopts the FX1 S5 law ("render only with
  // content"): omitted (as every CD1 caller does — nothing passes content
  // yet) means the whole track — including its grid column — disappears,
  // not just its children. AB4's Wall is this prop's first real tenant.
  corkboard?: ReactNode;
  // no caller passes `meter`: the empty track is not drawn; the incentive layer returns through this prop if it returns here [DeskFrame §1]
  meter?: ReactNode;
  dissolved?: boolean;
  children: ReactNode;
}

// DeskFrame runs no dissolve engine of its own: the host's useChromeDissolve writes --fade-dur on an ancestor, and the strip and corkboard carry `chrome-fade desk-dissolve` like every other receding track [DeskFrame §2]
// #142: the rail's pop-out and its second layer at their own widths (styles: .wz-cascade-panel 300, .wz-cascade-survey 360), the seam between them, the least
// the second may be beside the first, and the gap kept before the page
const POPOUT_W = 300, SECOND_W = 360, POPOUT_SEAM = 10, SECOND_LEAST = 200, RAIL_GAP = 4, LIST_CLEAR = 14, SPLIT_AIR = 10;   // LIST_CLEAR: between a list that lies over the margin and her words; SPLIT_AIR: between her last letter and what stands beside her Page (its grip is in it)
const NOTE_ROOM = 12;   // #145: a box beside the page, with its 8 px off the page's edge and 4 kept at the stage's

// Nomad's one floating sign (nomad/newLand.ts ONE_SIGN), fetched only where it stands
const OneSign = lazy(() => import('../nomad/OneSign'));
// Fugue's two menus stand where she pressed in the empty room (fugue/Menus.tsx)
const FugueMenus = lazy(() => import('../fugue/Menus'));
export function DeskFrame({ pageKind, strip, cascadeLayers, sliver, tutor, goalGlow, rhizome, footTool, corkboard, meter, dissolved, children }: DeskFrameProps) {
  const { t } = useDeskLexicon();
  const look = useTheme(), oneSign = look === 'nomad' && ONE_SIGN, fugue = look === 'volant';
  const rootRef = useRef<HTMLDivElement>(null);

  // Tell App.tsx's GlobalHeader to collapse its orphaned top-right controls
  // into one corner glyph while this frame is on screen (S4). Cleared on
  // unmount so every other route's chrome is completely untouched.
  useEffect(() => {
    setDeskFrameMounted(true);
    return () => setDeskFrameMounted(false);
  }, []);

  // CD1 S5 — "render only with content" (the FX1 S5 law, reused verbatim
  // for a different track): the corkboard's own grid COLUMN disappears
  // along with its children when nothing is passed, not just its contents
  // — otherwise the reclaimed width from S4's rail retirement is immediately
  // spent on a dead 260px column instead of reaching the composed frame.
  const hasCorkboard = corkboard != null;

  // the prose page's scale from the window and its stage, never a panel (store/pageScale.ts): it lays out at scale 1 and is painted at k by a transform, so line breaks never move; measured on resize in a layout effect, never a container query [DeskFrame §3]
  const stageRef = useRef<HTMLDivElement>(null);
  const hands = useStandingHands();   // #138: an open Front or Back menu takes its room from the page, never from over it
  const copyStands = !!useCopyBeside();   // a saved copy stands in the Back menu's place and asks its own width (store/copyBeside.ts)
  const yielded = useRef('');
  // a menu that closes because she typed (the Back menu's vanishing law) must not resize the page under her keys: the size holds until the pointer moves or a menu opens
  const held = useRef(false);
  const gave = useRef(false);   // the page is standing at a size a menu gave it
  const typed = useRef(0);
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (pageKind !== 'prose' || !stage) return;
    let fading = 0;
    const look = (): boolean => {
      const s = stage.getBoundingClientRect();
      // the running sheet's stage reaches the window's foot, over the frame's own bottom padding; the page's scale is still read from the stage as it was
      const sheet = stage.hasAttribute('data-sheet');
      const asked = -(parseFloat(stage.style.marginBottom) || 0);
      // as it stands now, which is what `s` was measured with: Distraction Free puts a 1 ms transition on everything, so the margin asked for is not the margin yet
      const had = Math.max(0, -(parseFloat(getComputedStyle(stage).marginBottom) || 0));
      const deskFoot = Math.min(window.innerHeight - SHEET_FOOT_GAP, stage.closest('.desk-frame-host')?.getBoundingClientRect().bottom ?? Infinity);   // the desk's host clips and ends 11 px short of the window in some themes: the bar never runs past it, and ends at one height in all of them
      const reach = sheet ? Math.max(0, Math.round((deskFoot - (s.bottom - had)) * 100) / 100) : 0;   // to a hundredth: a whole-pixel reach left the page 1 px taller in one theme than another
      if (reach !== asked) stage.style.marginBottom = reach ? `${-reach}px` : '';
      const tall = s.height - had;
      const page = stage.querySelector<HTMLElement>('.mode-page');
      const col = page?.parentElement;
      const top = page && col ? col.getBoundingClientRect().top - s.top + page.offsetTop : 0;
      const narrow = window.innerWidth < NARROW_W;
      // an upright tablet's Free Write and Draft fold the side margins (pageScale.ts FOLD_W); a Page with ink in its margin keeps its sheet, or the ink would fall off the paper
      const mode = page?.closest<HTMLElement>('.mode-stage')?.dataset.mode;
      const folded = window.innerWidth < FOLD_W && !!page && (mode === 'journal' || mode === 'drafting') && !page.querySelector('.wz-ink-margins');
      const width = folded ? foldWidthFor(parseFloat(getComputedStyle(page as HTMLElement).getPropertyValue('--wz-page-margin-in')) || 1) : PAGE_W_BASE;
      stage.toggleAttribute('data-folded', folded);
      if (folded) stage.style.setProperty('--wz-page-w', `${width.toFixed(2)}px`); else stage.style.removeProperty('--wz-page-w');
      // a middle size: 16 px letters (pageScale.ts middleRestFor). Not with something beside her Page: the two share the window there, and the other half was left a sliver (312 px at 1366, its fields cut; Fable, Dec 26)
      const halves = stage.hasAttribute('data-split');
      const kWindow = halves ? pageScaleFor(s.width, tall, top, window.innerWidth) : middleRestFor(pageScaleFor(s.width, tall, top, window.innerWidth), s.width, window.innerWidth);
      // the strip is fixed at the window's left and stands over the stage's edge: the zoomed page keeps clear of it (pageScale.ts ZOOM_CLEAR)
      const strip = rootRef.current?.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
      const inset = strip && strip.width > 0 ? strip.right - s.left : 0;
      // folded, the intake's rail takes no room (it is never drawn there): her sheet stands in the window's middle
      const railAt = strip && strip.width > 0 && !(folded && stage.closest('.wz-intake')) ? strip.right : 0;
      // Free Write draws no icons beside her Page: folded, it needs no lanes for them, only a breath
      const themeLane = folded && mode === 'journal' ? 8 : menuLane(document.documentElement.getAttribute('data-theme'));
      const kRest = folded ? foldScaleFor(width, window.innerWidth, railAt, themeLane) : narrow ? narrowRestFor(kWindow, window.innerWidth, railAt, themeLane) : kWindow;
      let over = false;   // under NARROW_W, no room that keeps her words readable: the menu lies over the Page (pageScale.ts narrowYieldFor)
      // #138: with a menu open the page yields from that side only (pageScale.ts pageYieldFor); the zoom hides the openers, so it never yields there
      let k = kRest, shift = 0, lent = false, frontRoom: number | null = null;
      const small = onePanelAt(window.innerWidth);
      const zoomed = !!stage.querySelector('.mode-pagecol[data-zoom="true"]');
      const middle = middleAt(window.innerWidth) && !zoomed && !halves;   // a small laptop, a tablet on its side (pageScale.ts THE MIDDLE SIZE)
      // under NARROW_W the Page rests to the right of the rail and the lane its icons stand in: at 683 the window's middle would set it under the rail
      const edge = folded ? themeLane : menuLane(document.documentElement.getAttribute('data-theme')), box = narrow && (!zoomed || folded) ? col?.getBoundingClientRect() : null;   // folded, Free Write's zoom is 1 and she rests beside the rail too
      const restShift = box ? Math.max(0, Math.min(railAt + edge - (box.left + box.width / 2 - (width * kRest) / 2), window.innerWidth - edge - (box.left + box.width / 2 + (width * kRest) / 2))) : 0;
      shift = restShift;
      // a menu that lies over the Page stands as if the Page had made room for it: these are the edges it is placed by (the Page itself does not move)
      let standL: number | null = null, standR: number | null = null;
      // #142: a pop-out from the rail takes its room from the page too. Its layers are the rail's own: the pop-out, and the second one some of them open beside it
      const rail = stage.querySelector<HTMLElement>(':scope > .desk-frame-cascade-anchor');
      const pop = rail?.querySelector<HTMLElement>(':scope > .wz-cascade-panel:not([data-visible="false"])') ?? null;
      const second = rail?.querySelector<HTMLElement>(':scope > .wz-cascade-survey') ?? null;
      const out = !zoomed && (!!pop || !!second);
      // #145: a box open beside the page (the Doc's + or a connection's square) takes its room from the page too, from the right
      const note = zoomed ? null : stage.querySelector<HTMLElement>('[data-flux3-port-box], [data-flux3-plus-box]');
      // NOMAD N2: a Front or Back menu floating from the point she pressed (nomad/keys.ts sets data-nomad-front-at / data-nomad-back-at, Nomad worn only) stands over the sky and takes no room from the page
      // and since Dec 30 every menu there does: one box against the floating sign, over her Page if she put the sign so (nomad/OneSign.tsx; Nick: "It's fine in Nomad if the menu overlaps the page")
      const floats = menusFloat;
      // beside something (a Board, the Workshop) both menus are out of sight (23-reorg-back.css) and take no room: an open one left the Page at the size it had given up, for a menu nobody sees (Fable, Dec 25)
      const alone = !stage.hasAttribute('data-split');
      const tools = alone && hands.tools && !floats('data-nomad-front-at'), tutor = alone && hands.tutor && !floats('data-nomad-back-at');
      const open = !zoomed && (tools || tutor || out || !!note);
      let from: number | null = null, beside = 0, one = false;   // the pop-out's left edge; the width the pop-out keeps beside its second layer
      if (open || zoomed) held.current = false;
      else if (gave.current && performance.now() - typed.current < 400) held.current = true;
      if (held.current) return false;
      // THE FRONT MENU IS AS WIDE AS THE BACK (Nick, Nov 30; nov30-review-plan.md section 3), with the redesign on
      const pair = reorgFor(document.documentElement.getAttribute('data-theme'));
      // #144: the page comes back only once the closing menu has gone: never ahead of its fade, so it is never drawn under a menu still seen
      window.clearTimeout(fading);
      if (!open && !zoomed && gave.current) {
        const left = Math.max(fadeLeftMs('.wz-sliver-panel'), fadeLeftMs('.wz-tutor-panel'));
        if (left > 0) { fading = window.setTimeout(apply, left + 20); return false; }
      }
      if (open && col) {
        const cr = col.getBoundingClientRect();
        const centre = cr.left + cr.width / 2 + restShift;
        const ck = chromeK();
        const root = document.documentElement;
        // S2a: above 1600 with the redesign on, the menus use the desk beside the page out to the rail and out to the window's edge, not only the stage (which stops at 1720 wide: at 2560 it left a menu 288)
        // PARKED (before S2a): const railRight = strip && strip.width > 0 ? Math.max(strip.right, s.left) : s.left;
        const wideMenus = pair && !small;
        // THE EDGE (Fable, Dec 25, 1:58 am): the lane between the Page and an open menu is the icons' width (store/pageEdge.ts), the old handle's 16 where they do not stand; and "where a laptop has no room" the Front menu
        // "lies over the rail side, never over the icons", so at 1600 and narrower its room begins at the window's edge and the Page gives up that much less
        const themeNow = root.getAttribute('data-theme'), lane = menuLane(themeNow);
        const railRight = small && edgeHere(themeNow) ? 0 : strip && strip.width > 0 ? (wideMenus ? strip.right : Math.max(strip.right, s.left)) : s.left;
        // at a middle size where the stage's edge would leave her words too little beside the Back menu, the menu stands at the window's edge (components/Tutor.tsx reads the attribute)
        const marginIn = parseFloat(page ? getComputedStyle(page).getPropertyValue('--wz-page-margin-in') : '') || 1;
        const toWindow = middle && tutor && s.right - 320 * ck - lane - (Math.max(0, railAt) + lane) < PAGE_W_BASE * kRest;
        stage.toggleAttribute('data-back-at-window', toWindow);
        const viewRight = wideMenus || toWindow ? Math.max(s.right, document.documentElement.clientWidth) : s.right;
        // each menu with its 16 px tab. At 1600 and narrower: the Front menu's own width (Arbor 264, others 184, by the chrome scale), the Back menu's 320.
        // Wider, the menus already fit beside the page (they narrow down to DRAWER_MIN there), so the page keeps its size
        // as wide as the Back menu: at 1600 and narrower the 320 it stands at beside a yielded page. With the redesign off, each theme's own, as before
        // wider, the page never moves for the Front (PAGE IS PRIMARY): the menu takes the Back's width where the room beside the page holds it, else all that room. The Back's own rule as it stands opened alone (components/Tutor.tsx's measure): the room from the unmoved page to the stage's right edge, no wider than its
        // open width, less its 16 px tab; with too little room there, its open width
        const beyond = viewRight - (centre + (width * kRest) / 2);
        // S2a (the size tables; Fable, Dec 19, 3:01 pm): above 1600, with the redesign on, a menu is the TABLE's width (menuWidthFor) where the room beside the page holds it, else all that room, never under MENU_MIN; the page yields the shortfall
        // PARKED (before S2a): const backOpen = Math.max(320 * ck, Math.min(0.34 * window.innerWidth, 460 * ck));
        // BOTH MENUS ARE EQUAL (Fable, Dec 19, 7:01 pm; Nick's Nov 30 rule stands): each takes the narrower of the two widths the window allows, the table's, the room on the page's left (rail to page) and the room on its right (page to window), never under MENU_MIN. Published for the Back menu (Tutor.tsx) to read.
        // PARKED (S2a as first built, the Back wider than the Front from 1680 to 1920): const backOpen = pair && !small ? menuWidthFor(window.innerWidth) : Math.max(320 * ck, Math.min(0.34 * window.innerWidth, 460 * ck));
        const roomL = centre - (width * kRest) / 2 - railRight - lane, roomR = viewRight - (centre + (width * kRest) / 2) - lane;
        const common = pair && !small ? Math.max(MENU_MIN, Math.round(Math.min(menuWidthFor(window.innerWidth), roomL, roomR))) : 0;
        if (common && root.style.getPropertyValue('--wz-menu-common') !== `${common}px`) { root.style.setProperty('--wz-menu-common', `${common}px`); window.dispatchEvent(new Event('wz-menu-common')); }
        else if (!common && root.style.getPropertyValue('--wz-menu-common')) { root.style.removeProperty('--wz-menu-common'); window.dispatchEvent(new Event('wz-menu-common')); }
        const backOpen = common || Math.max(320 * ck, Math.min(0.34 * window.innerWidth, 460 * ck));
        const pairW = !pair ? 0 : small ? 320 * ck : Math.max(MENU_MIN, Math.round(beyond >= DRAWER_MIN ? Math.min(beyond, lane + backOpen) - lane : backOpen));
        // PARKED (before S2a): the limit above 1600 was DRAWER_MIN (200): const frontW = small ? ... : DRAWER_MIN;
        const frontWide = small ? pairW || (root.hasAttribute('data-arbor2') ? 264 : root.hasAttribute('data-machina2') ? 200 * ck - 16 : 184 * ck) : pair ? MENU_MIN : DRAWER_MIN;   // what the page gives up for it; Machina's: 200 by the chrome scale, less its tab
        const frontW = narrow ? narrowFrontFor(frontWide, window.innerWidth, railRight, lane) : frontWide;   // under NARROW_W it gives a few px before the Page goes under 85 of 100
        // a saved copy asks its own width, and under COPY_FOLDS_FRONT_UNDER her Page gives it (above 1600, with the menus' margin past it)
        const asks = copyStands && window.innerWidth < COPY_FOLDS_FRONT_UNDER ? copyWidthFor(window.innerWidth) + (small ? 0 : COPY_MARGIN) : 0;
        const backW = asks || (small ? 320 * ck : pair ? MENU_MIN : DRAWER_MIN);
        let popLimit: number | null = null, opener = 0, oneFree = 0, listW = 0, tight = false;   // the page's left opener, which the one list may not cover; oneFree: the list's least width where it never moves the page
        if (out && rail) {
          from = rail.getBoundingClientRect().left;
          const most = centre + (width * kRest) / 2 - width * Math.min(kRest, YIELD_FLOOR) - RAIL_GAP - from;   // the most the page can give on this side
          // THE ONE LIST (the menu review, piece E) is wider than the other pop-outs: the desk beside the page up to 560, and never under 360 (on a laptop the page gives way for that much; styles/63-one-list.css)
          const oneList = !!pop?.querySelector(':scope > .wz-onelist');
          opener = oneList ? Math.max(0, ...[...stage.querySelectorAll<HTMLElement>('.wz-sliver-grip, .wz-pgedge--left')].map((el) => el.offsetWidth)) : 0;
          // above 1600 the page never moves for a menu (Fable, Dec 25, 6:11 am): the list takes the room between the rail and the page's icons, down to 320, and only under that lies over the page's margin
          if (oneList && !small && !second) oneFree = 320;
          // at a middle size the list is 360 where her words still clear the icons at the window's edge, else 320 (a tablet at 1180 under a finger)
          const listLeast = middle && from + 360 + LIST_CLEAR + (PAGE_W_BASE - 2 * marginIn * LETTER_IN_BASE + 12) * kRest > window.innerWidth - lane - 4 ? 320 : 360;
          const popW = oneList ? (alone ? Math.round(Math.max(listLeast, Math.min(560, centre - (width * kRest) / 2 - RAIL_GAP - opener - from))) : 320) : POPOUT_W;
          listW = popW; tight = oneList && (middle || !alone) && popW < 360;
          one = !!pop && !!second && most < POPOUT_W + POPOUT_SEAM + SECOND_LEAST;   // no room for both: the second takes the pop-out's place until it is closed
          beside = second && pop && !one ? POPOUT_W + POPOUT_SEAM : 0;
          popLimit = oneFree ? null : from + (second ? beside + Math.min(SECOND_W, narrow ? SECOND_W : most - beside) : Math.min(popW, narrow ? popW : most)) + RAIL_GAP + opener;   // under NARROW_W the pop-out is whole, or lies over the Page
        }
        const leftLimit = Math.max(tools ? railRight + frontW + lane : -Infinity, popLimit ?? -Infinity);
        const rightLimit = Math.min(tutor ? viewRight - backW - lane : Infinity, note ? s.right - note.offsetWidth - NOTE_ROOM : Infinity);
        const L = leftLimit === -Infinity ? null : leftLimit, R = rightLimit === Infinity ? null : rightLimit;
        // NOMAD ON A SMALL LAPTOP (Fable, Dec 26, 3:43 pm; the first try, the other looks wait for the middle-size drawing): a list alone lies over the desk and the Page's margin, and her words keep their size (pageScale.ts)
        // (at a middle size every look's list lies so: the drawing is made; a Front or Back menu lies over the margin too, pageScale.ts middleYieldFor. There the sheet
        // may slide as far as the window, not only the stage: at 1280 the stage's edge made her letters smaller with room still beside the sheet)
        const lies = (middle || (root.hasAttribute('data-nomad-land') && small && !narrow)) && alone && from != null && !second && !tools && !tutor && !note && listW > 0;
        // BESIDE SOMETHING, AT EVERY SIZE (Fable, Dec 31): the list lies over her Page's margin, and her Page slides toward what stands beside it by what the list would cover of her words; its own right margin goes under that, her words never, and
        // it keeps its size. (At 1536 it had shrunk to half its size under the list while the World beside it grew; at 2048 the list lay over the first inches of every line.)
        const popEnd = pop ? (pop.offsetParent?.getBoundingClientRect().left ?? 0) + pop.offsetLeft + pop.offsetWidth : 0;   // where the list ends once it has slid in: a look may give it a width of its own (Fugue's is no 320)
        const next = !alone && from != null && listW > 0 ? document.querySelector<HTMLElement>('.wz-split-asset')?.getBoundingClientRect() ?? null : null, aside = !!next && next.width > 0;
        const hers = lies || aside ? stage.querySelector<HTMLElement>('.mode-page .forward-only-editor')?.getBoundingClientRect() : null, sheetNow = lies || aside ? page?.getBoundingClientRect() : null;
        const margin = hers && sheetNow && sheetNow.width > 0 ? Math.max(0, Math.min(0.3, (hers.left - sheetNow.left) / sheetNow.width)) : 0;
        const far = aside && hers && sheetNow && sheetNow.width > 0 ? Math.max(0, Math.min(0.3, (sheetNow.right - hers.right) / sheetNow.width)) : 0;
        const y = aside ? { ...besideYieldFor(centre, kRest, Math.max((from as number) + listW, popEnd) + LIST_CLEAR, (next as DOMRect).left - SPLIT_AIR, margin, far), over: false } : lies ? { ...marginYieldFor(centre, kRest, (from as number) + listW + LIST_CLEAR, margin, middle ? window.innerWidth - lane - 4 + margin * PAGE_W_BASE * kRest : viewRight - lane), over: false } : narrow ? narrowYieldFor(centre, kRest, L, R, window.innerWidth, railAt, width) : middle ? middleYieldFor(centre, kRest, L, R, marginIn, window.innerWidth, railAt, lane) : { ...pageYieldFor(centre, kRest, L, R), over: false };
        k = y.k; shift = y.shift + restShift; over = y.over; lent = aside && (y.shift !== 0 || y.k !== kRest);
        rail?.toggleAttribute('data-list-narrow', tight);   // a 320 list: its five tabs stand closer (styles/63-one-list.css)
        if (over && tools) standL = centre - restShift - (railRight + frontW + lane);
        if (over && tutor) standR = viewRight - backW - lane - (centre - restShift);
        // at a middle size a menu lies over the margin (and the margin may leave the window): the icons stand at the menu's edge, or the window's, not under it
        if (middle) {
          const mid = centre - restShift, pageL = centre + shift - (PAGE_W_BASE * k) / 2, pageR = pageL + PAGE_W_BASE * k;
          const lm = tools ? railRight + frontW + lane : null, rm = Math.min(tutor ? viewRight - backW - lane : Infinity, window.innerWidth - lane - 2);   // 2: the icons stand a hair past the edge they are given
          if (lm != null && pageL < lm) standL = mid - lm;
          if (pageR > rm) standR = rm - mid;
        }
        if (from != null && rail && !over) {
          const room = lies || aside ? listW : Math.max(oneFree, Math.floor(centre + shift - (width * k) / 2 - RAIL_GAP - opener - from));
          rail.style.setProperty('--wz-rail-room', `${room}px`);
          rail.style.setProperty('--wz-second-room', `${room - beside}px`);
        }
        if (tools && (small || pairW)) frontRoom = Math.floor(over || middle ? frontW : Math.min(narrow ? frontW : pairW || Infinity, centre + shift - restShift - (width * k) / 2 - railRight - lane));
      }
      rail?.toggleAttribute('data-one-layer', one);
      if (over) { stage.setAttribute('data-over', [tools ? 'l' : '', tutor ? 'r' : '', from != null ? 'p' : ''].filter(Boolean).join(' ')); rail?.style.removeProperty('--wz-rail-room'); rail?.style.removeProperty('--wz-second-room'); }
      else stage.removeAttribute('data-over');
      if (rail && from == null && rail.style.getPropertyValue('--wz-second-room')) { rail.style.removeProperty('--wz-rail-room'); rail.style.removeProperty('--wz-second-room'); }
      stage.style.setProperty('--wz-k', k.toFixed(4));
      stage.style.setProperty('--wz-page-shift', `${shift.toFixed(2)}px`);
      // what her Page lends a list with something beside it is a loan: what stands beside it is measured without it (reorg/split/SplitHost.tsx)
      stage.toggleAttribute('data-split-lent', lent);
      const half = (width * k) / 2;
      // under NARROW_W a Page slid toward the rail takes its left margin under it (Fable, Dec 26): the icons that stand there would be under the rail too, so they are not drawn while it is so
      const standing = (narrow || middle) && !zoomed ? col?.getBoundingClientRect() : null;
      stage.toggleAttribute('data-under-rail', !!standing && standing.left + standing.width / 2 + shift - half < railAt - 1);
      if (open || restShift) { stage.style.setProperty('--wz-page-half-l', `${(standL ?? half - shift).toFixed(2)}px`); stage.style.setProperty('--wz-page-half-r', `${(standR ?? half + shift).toFixed(2)}px`); }
      else { stage.style.removeProperty('--wz-page-half-l'); stage.style.removeProperty('--wz-page-half-r'); }
      if (frontRoom != null) stage.style.setProperty('--wz-front-yield', `${frontRoom}px`); else stage.style.removeProperty('--wz-front-yield');
      const sides = open ? [tools && frontRoom != null ? 'l' : '', tutor ? 'r' : '', from != null ? 'p' : '', note ? 'b' : ''].filter(Boolean).join(' ') : '';
      if (sides) stage.setAttribute('data-yield', sides); else stage.removeAttribute('data-yield');
      menuOverRail(stage, rootRef.current, small && tools && frontRoom != null && edgeHere(document.documentElement.getAttribute('data-theme')));
      const fit = fitScaleFor(s.width, tall, top);
      // #143: zoomed further so her smaller-laid type reads as large as before; in Flux's Wire In only her words must clear the rail, elsewhere the whole page
      const was = zoomFor(s.width, kRest * (width / PAGE_W_BASE), inset, fit);   // (folded: the same painted width, counted as a whole sheet's)
      const words = stage.querySelector<HTMLElement>('.forward-only-editor');
      const flux = document.documentElement.getAttribute('data-theme') === 'flux';
      const share = flux ? (words && page?.offsetWidth ? words.offsetWidth / page.offsetWidth : 6.5 / 8.5) : 1;
      const zoom = zoomForType(was, kRest * (width / PAGE_W_BASE), s.width, inset, share, flux ? 0 : ZOOM_DOCK_SIDE);
      stage.style.setProperty('--wz-zoom', zoom.toFixed(4));
      // the zoomed sheet stays today's: its layout height is the letter fit's, so painted it is as tall as before the page grew (#133)
      stage.style.setProperty('--wz-page-hl-zoom', `${pageLayoutHeightFor(tall, top, fit * (zoom / was)).toFixed(2)}px`);
      stage.style.setProperty('--wz-page-hl', `${pageLayoutHeightFor(tall, top, k).toFixed(2)}px`);
      // NOMAD'S NEW LAND (its switch): from the Page's top to the window's foot. With no paper her words run on down behind the crest (styles/nomad-land.css)
      if (NEW_LAND) stage.style.setProperty('--wz-page-run', `${(Math.floor(window.innerHeight - s.top - Math.max(0, top)) / k).toFixed(2)}px`);
      // where the painted page ends, from the stage's top: the page's drawers stop there, never running past the paper [DeskFrame §4]
      // the running sheet's box stands to the bar at the window's foot, whatever k is (components/useRunningSheet.ts)
      stage.style.setProperty('--wz-sheet-room', `${(Math.max(0, tall + reach - Math.max(0, top) - SHEET_BAR) / k).toFixed(2)}px`);
      stage.style.setProperty('--wz-page-foot', `${(sheet ? tall + reach - SHEET_BAR : top + pageLayoutHeightFor(tall, top, k) * k).toFixed(2)}px`);
      // a painted size change fires no observer: what measured the old edges (the drawers, the readouts) is told once
      gave.current = sides !== '';
      const key = `${k.toFixed(4)} ${shift.toFixed(2)} ${sides}${over ? ' over' : ''}`;
      if (key === yielded.current) return false;
      yielded.current = key;
      return true;
    };
    const apply = settled(look, () => { document.dispatchEvent(new Event('wz-board-moved')); window.dispatchEvent(new Event('resize')); });
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    // her mode changes without a resize, and margin ink arrives after the page (its canvas is added to the paper): both are read again
    const moded = new MutationObserver(() => { const paper = stage.querySelector('.mode-page'); if (paper) moded.observe(paper, { childList: true }); apply(); });
    moded.observe(stage, { subtree: true, attributes: true, attributeFilter: ['data-mode'] });
    const paper0 = stage.querySelector('.mode-page'); if (paper0) moded.observe(paper0, { childList: true });
    const beside = new MutationObserver(apply);   // something came to stand beside the Page, or went
    beside.observe(stage, { attributes: true, attributeFilter: ['data-split'] });
    const host = stage.closest('.desk-frame-host');   // what stands above the stage can settle late and move it without resizing it: the running sheet's reach is read again
    if (host) ro.observe(host);
    // (a chord is no typing: a menu shut by its own key left the Page at the size it had given up; Fable, Dec 25)
    const onType = (e: KeyboardEvent) => { if (!e.ctrlKey && !e.metaKey && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace')) typed.current = performance.now(); };
    const release = () => { typed.current = 0; if (!held.current) return; held.current = false; apply(); };   // her pointer ends the typing's claim
    document.addEventListener('keydown', onType, true);
    document.addEventListener('pointermove', release, true);
    document.addEventListener('pointerdown', release, true);
    // the window's width is part of the law, and a stage may keep its size while the window changes
    window.addEventListener('resize', apply);
    document.addEventListener('wz-zoom-changed', apply);
    document.addEventListener('wz-rail-popout', apply);   // #142
    // a menu that lies over the Page (under NARROW_W) goes when she presses her words
    const away = (e: PointerEvent) => { if (stage.hasAttribute('data-over') && (e.target as Element | null)?.closest?.('.mode-page')) tuckDrawers(); };
    document.addEventListener('pointerdown', away, true);
    return () => { window.clearTimeout(fading); ro.disconnect(); beside.disconnect(); moded.disconnect(); window.removeEventListener('resize', apply); document.removeEventListener('wz-zoom-changed', apply); document.removeEventListener('wz-rail-popout', apply); document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', onType, true); document.removeEventListener('pointermove', release, true); document.removeEventListener('pointerdown', release, true); };
  }, [pageKind, hands.tools, hands.tutor]);
  // ONE PAGE SIZE, A SCRIPT'S TOO (Fable, Dec 22; Nick, Dec 18, 12:07 pm). A screenplay's sheet is as wide as an ordinary Page at every window width: the same law (pageScaleFor) gives both. A prose Page is PAINTED
  // at that scale; a sheet takes it as a width, and its type is its width over 51 (13-desk-frame.css), so no line and no page break moves. Its yield to an open menu stays its own (store/scriptYield.ts, below,
  // which is why this stands above it). Both menus take the width they take beside a prose Page, by the rule in the effect above.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (pageKind !== 'screenplay' || !stage) return;
    const root = document.documentElement;
    const apply = () => {
      const s = stage.getBoundingClientRect();
      const winW = window.innerWidth;
      // a window scrollbar is not a narrower window: if something above the frame ever makes the window scroll, her sheet keeps its width (a page never resizes while she types)
      const sheetStage = s.width + Math.max(0, winW - root.clientWidth);
      // a middle size: the Page's size, a script's too (Fable, Dec 26, 11:20 pm); with something beside it the two share the window as before (11:39 pm)
      const atScale = pageScaleFor(sheetStage, s.height, 0, winW), atWindow = stage.hasAttribute('data-split') ? atScale : middleRestFor(atScale, sheetStage, winW);
      const rail = rootRef.current?.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
      // under NARROW_W the sheet is as narrow as a prose Page where the rail and it do not fit side by side
      const w = Math.round(PAGE_W_BASE * (winW < NARROW_W ? narrowRestFor(atWindow, winW, rail && rail.width > 0 ? rail.right : 0, menuLane(root.getAttribute('data-theme'))) : atWindow));
      stage.style.setProperty('--wz-script-w', `${w}px`);
      const col = stage.querySelector<HTMLElement>('.desk-frame-scroll-cap > .mode-pagecol');
      // NOMAD N2's rule, as for a prose Page: a menu floating from the point she pressed stands over the sky and takes no room (and publishes no shared width)
      const floats = menusFloat;
      if (!((hands.tools && !floats('data-nomad-front-at')) || (hands.tutor && !floats('data-nomad-back-at'))) || !col) return;
      const strip = rootRef.current?.querySelector<HTMLElement>('.desk-frame-strip')?.getBoundingClientRect();
      const cr = col.getBoundingClientRect(), centre = cr.left + cr.width / 2;
      const roomL = centre - w / 2 - (strip && strip.width > 0 ? strip.right : s.left) - menuLane(root.getAttribute('data-theme')), roomR = Math.max(s.right, root.clientWidth) - (centre + w / 2) - menuLane(root.getAttribute('data-theme'));
      const common = reorgFor(root.getAttribute('data-theme')) && !onePanelAt(winW) ? Math.max(MENU_MIN, Math.round(Math.min(menuWidthFor(winW), roomL, roomR))) : 0;
      if (common && root.style.getPropertyValue('--wz-menu-common') !== `${common}px`) { root.style.setProperty('--wz-menu-common', `${common}px`); window.dispatchEvent(new Event('wz-menu-common')); }
      else if (!common && root.style.getPropertyValue('--wz-menu-common')) { root.style.removeProperty('--wz-menu-common'); window.dispatchEvent(new Event('wz-menu-common')); }
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    window.addEventListener('resize', apply);
    const beside = new MutationObserver(apply);   // something came to stand beside the script, or went
    beside.observe(stage, { attributes: true, attributeFilter: ['data-split'] });
    return () => { ro.disconnect(); beside.disconnect(); window.removeEventListener('resize', apply); };
  }, [pageKind, hands.tools, hands.tutor]);
  useScriptYield(stageRef, rootRef, pageKind === 'screenplay', hands.tools, hands.tutor);   // a screenplay's page gives a menu its room (store/scriptYield.ts)
  // a screenplay's menu that lies over the sheet (under NARROW_W) goes when she presses her words, as beside a prose Page
  useEffect(() => {
    const stage = stageRef.current;
    if (pageKind !== 'screenplay' || !stage) return;
    const away = (e: PointerEvent) => { if (stage.hasAttribute('data-over') && (e.target as Element | null)?.closest?.('.script-el, .script-sheet')) tuckDrawers(); };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [pageKind]);

  return (
    <div ref={rootRef} className="desk-frame" data-writing={dissolved ? 'true' : 'false'}>
      {oneSign && <Suspense fallback={null}><OneSign /></Suspense>}
      {fugue && <Suspense fallback={null}><FugueMenus /></Suspense>}
      <div className="desk-frame-grid" data-corkboard={hasCorkboard ? 'true' : 'false'}>
        {/* FX10 S2 — the strip is chrome, and chrome vanishes: it now
            carries the same `chrome-fade desk-dissolve` pair every other
            dissolving DeskFrame track carries (see this file's own header
            comment for the root-cause diagnosis and CD2 S1's superseded
            "never dissolving" law). */}
        <aside className="desk-frame-strip chrome-fade desk-dissolve" aria-label={t('zoneStrip')}>
          <Boundary part="rail"><Fault part="rail" />{strip}</Boundary>
        </aside>
        <div className="desk-frame-stagecol">
          <div ref={stageRef} className={`desk-frame-stage desk-frame-stage--${pageKind}`}>
            {/* CD1 S6 — the glow sits behind the paper (DOM order first,
                negative z-index — see index.css); centered on the SAME
                canonical paper width the sliver anchors against. */}
            {goalGlow && <div className={`desk-frame-goalglow-anchor desk-frame-goalglow-anchor--${pageKind}`}>{goalGlow}</div>}
            {/* M2 S2 — the Rhizome's own growth layer; see the `rhizome`
                prop's own comment above for why its anchor spans the
                stage's full box rather than the paper's own width. */}
            {rhizome && <div className="desk-frame-rhizome-anchor">{rhizome}</div>}
            {footTool && <div className="desk-frame-foottool">{footTool}</div>}
            {/* CD2 S2 — the cascade's panel+survey overlay the stage margin,
                left-anchored to the strip's own edge (growing rightward,
                toward the paper — the mirror image of the sliver's own
                rightward-to-leftward anchor below). Absolutely positioned:
                structurally cannot move `children`'s box below. */}
            {cascadeLayers && <Boundary part="rail"><div className="desk-frame-cascade-anchor">{cascadeLayers}</div></Boundary>}
            {/* CD1 S2 — the sliver overlays the stage margin, left-anchored
                to the paper's own canonical width. Absolutely positioned:
                structurally cannot move `children`'s box below. */}
            {sliver && <Boundary part="front"><div className={`desk-frame-sliver-anchor desk-frame-sliver-anchor--${pageKind}`}><Fault part="front" />{sliver}</div></Boundary>}
            {/* TU1 S2 — the Tutor's own overlay. Rendered BARE (no wrapping
                anchor div here, unlike sliver/cascade/goalGlow above):
                Tutor.tsx owns TWO of its own sibling anchors internally (the
                grip's FX2-clamped one, and the panel's own stage-right-edge-
                safe one — see that file's own header comment for why one
                anchor can't serve both jobs without either clipping the
                open panel or letting the persistent grip breach the paper).
                Both must be DIRECT children of this stage (position:relative)
                for their own `position:absolute` math to resolve against
                the correct 100%-of-stage reference box — an intervening
                wrapper div here would break that. */}
            {tutor && <Boundary part="back"><Fault part="back" />{tutor}</Boundary>}
            {children}
          </div>
          {/* FX1 S5 — render nothing instead of an empty vessel (see the
              `meter` prop's own comment above). */}
          {meter && <div className="desk-frame-meter" aria-label={t('zoneMeter')}>{meter}</div>}
        </div>
        {hasCorkboard && (
          <aside className="desk-frame-corkboard chrome-fade desk-dissolve" aria-label={t('zoneCorkboard')}>
            {corkboard}
          </aside>
        )}
      </div>
    </div>
  );
}

// the corkboard track is empty and reserved; the capture items live at components/Sliver.tsx (CAPTURE_ITEMS) [DeskFrame §5]
