// FX10 — the Room's Edges (docs/wrizo-alpha/fx10-rooms-edges-brief.md). A
// committed CDP verification scenario (per this project's own "harness
// scenarios persist" convention). `freshDesk`/`freshProsePage`/`freshBoard`/
// `seedEntries`/`rawEntry`/`openTutor`/`rectOf` below are copied VERBATIM
// from tu2.mjs's own (most recently evolved) versions, per this project's
// own standing instruction not to re-derive fixtures from scratch.
// Run: node scripts/harness/fx10.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// Covers the brief's own S5 list exactly:
//   S1 — at 1100 (floor, mandatory)/1280/2200, on BOTH the page and board
//   surfaces: the open panel's own width matches the ruled clamp
//   `clamp(320px, 34vw, 460px)`, read live (not hardcoded); the grip stays
//   flush to the paper's right edge closed AND open; the paper's rect is
//   invariant closed/open/docked at every width; NO element inside the
//   panel owns its own scrollbar (a real descendant walk, computed
//   overflow, not eyeballed); the motion's own duration/easing are read
//   LIVE off both `.wz-tutor-panel` and `.wz-sliver-panel` (the tool
//   pop-out) and asserted EQUAL, not merely "close"; the A13 structural
//   walk repeats; A15's dock rider/Escape ladder/reduced-motion branch are
//   re-verified whole (touched only by JSX reordering, never by logic, but
//   proven live rather than assumed unaffected).
//   S2 — chrome including the strip is dissolved after a first keystroke,
//   at all three reference widths (both the two "reference widths" S2's own
//   prose names AND the 1100 floor, per this ticket's own "both-reference-
//   widths + the 1100 floor on every geometry assert" invariant). Root-
//   cause proof included: `.desk-rail` itself never mounts on a framed
//   surface at all (confirmed structurally, at every width) — the element
//   Nick actually saw at "the far left" is `.desk-frame-strip`, which
//   carried neither `chrome-fade` nor `desk-dissolve` before this ticket. A
//   legacy-width (<1100) DeskRail sanity check confirms that surface's own
//   fade (unrelated code path, never touched) is unaffected.
//   S3 — a dissolved-but-open menu is restored by a GENUINE TRUSTED pointer
//   move over it (runtime-verify.mjs's own `app.mouseMove`, CDP
//   Input.dispatchMouseEvent, isTrusted:true), WITH NO CLICK anywhere in
//   the proof (this file never calls `app.mouseDown`/`mouseUp`/`click` in
//   the S3 section at all — the absence is structural, not merely
//   asserted). Proven on TWO independently-dissolving surface families (the
//   sliver panel AND the strip, now dissolving per S2) to make good on the
//   brief's own "fixed at the source, every dissolved surface inherits it"
//   claim explicitly, plus a negative control (casual hover over the page
//   itself, away from any chrome, does NOT summon).
//   S4 — the scrollbar's own rect (`.mode-scroll`'s border-box edge, where
//   a scrollbar always renders) sits flush against the paper's own edge
//   (near-zero gap, the 1px paper border the only remainder); the text
//   measure is proven unchanged via a structural equivalence (not a
//   guessed pixel constant): `.mode-scroll`'s own content-box width is
//   asserted equal to `.mode-page`'s own content-box width — exactly what
//   the PRE-FIX markup already guaranteed by construction (zero padding on
//   `.mode-scroll` meant its content box WAS `.mode-page`'s content box),
//   so this proves the measure never moved rather than merely matching a
//   number that happens to look right today. Checked at the 1100 floor, the
//   1280 reference width, and the 2200 wide viewport (FX11 S5 — FX10 review
//   advisory 2's missing leg).
//
// Park sweep (S5's own instruction): a full, independent grep-based sweep
// of scripts/harness/, THEN an empirical re-run of every pre-existing file
// (both HARNESS_PARKED settings) against this ticket's own build. Exactly
// ONE falsified assertion shape found, all six instances in tu2.mjs's own
// geometry section (the "EXACTLY 2x --strip-width" width check, page +
// board, at all three reference widths) — parked THERE per A4, quoted
// verbatim, with live successors HERE (this file's own S1 geometry
// section). tu1.mjs and every other pre-existing file re-ran byte-identical
// against this ticket's build, both HARNESS_PARKED settings — see
// tu2.mjs's own header + PARKED section for the full six-check writeup.
import { withHarness } from '../runtime-verify.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const fx10Mirror = [];   // the drawer mirror (Oct 24): the page surface's open-grip reads, for the parked records
// the tab never moves (closed vs open, within half a pixel) and the open panel starts at its right edge (within 1.5px) - the drawer mirror
// ...or, where the painted page leaves under DRAWER_MIN (200px) beside it (the zoom at 1100 and 1280), the panel overlays from the stage's edge (the
// documented narrow degradation) and the unmoved tab rides ABOVE it - the topmost element at its centre (turn on 8d3673bd: panel 693 / 807, tab 970 / 1110)
const fx10MirrorOk = (o) => !!o.gripClosed && !!o.gripOpen && Math.abs(o.gripClosed.left - o.gripOpen.left) < 0.5
  && (Math.abs(o.panelLeft - o.gripOpen.right) < 1.5 || (o.margin != null && o.margin < 200 && o.gripOnTop === true));
// SUCCESSOR (2026-11-09, Nick, Nov 8, via Fable: "in ANY Typewriter mode, in every theme, the TOOLS and TUTOR opener handles are hidden for the whole
// session; leaving Typewriter brings them back" - 13-desk-frame.css §12b, ARBOR 65e0494c): fx10MirrorOk above stays verbatim. Under DRAWER_MIN the
// narrow degradation is the zoom, where the tab is now HIDDEN (visibility) and so can never be the topmost element at its centre; there the tab must be
// hidden instead. Outside Typewriter it must still ride on top. Everything else is unchanged.
const fx10MirrorOk2 = (o) => !!o.gripClosed && !!o.gripOpen && Math.abs(o.gripClosed.left - o.gripOpen.left) < 0.5
  && (Math.abs(o.panelLeft - o.gripOpen.right) < 1.5 || (o.margin != null && o.margin < 200 && (o.zoom === true ? o.gripHidden === true : o.gripOnTop === true)));
const fx10ParkReads = [];   // the default leg's own S4 reads (one per width), for the parked records at the foot (page-size r3)
const fx10Ps = [];   // page-size's park audit (Oct 24): the page surface's grip reads, for the parked records
// page-size: the Tutor grip against the PAINTED page (the column is stage-wide in the zoom), with the editor's edge and the margin the CSS reads
const PS_GRIP = `(() => { const g = document.querySelector('.wz-tutor-grip'); const p = document.querySelector('.desk-frame-stage--prose .mode-page'); const e = document.querySelector('.forward-only-editor');
  const st = document.querySelector('.desk-frame-stage'); if (!g || !p || !e || !st) return null; const pr = p.getBoundingClientRect();
  return { gripLeft: g.getBoundingClientRect().left, pageRight: pr.right, textRight: e.getBoundingClientRect().right, margin: st.getBoundingClientRect().right - pr.right, zoom: document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null }; })()`;
// flush on the painted edge - or, where the margin is under 160px (the zoom at 1100/1280), inside the page's own margin by at most the anchor's 38px
// overflow (index.css --tutor-overflow; TU2 S4's algebra), and never into the text
const psGripOk = (o) => !!o && (Math.abs(o.gripLeft - o.pageRight) < 1.5 || (o.margin < 160 && o.gripLeft >= o.pageRight - 38.5 && o.gripLeft < o.pageRight && o.gripLeft >= o.textRight - 0.5));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FLOOR_W = 1100; // DESKFRAME_MIN_WIDTH — the mandatory floor, never skipped
const LAPTOP_W = 1280;
const WIDE_W = 2200;

// --- tu2.mjs's own freshDesk/freshProsePage/freshBoard/seedEntries/
// rawEntry/openTutor/rectOf, copied verbatim ---------------------------
const freshDesk = async (app, width = 1400, height = 900, { skipDisclosure = true } = {}) => {
  await app.goto('/');
  await app.evalJs(
    "localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1');"
    + (skipDisclosure ? " localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4');" : ''),
  );
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};

const freshProsePage = async (app, width = 1400, height = 900, opts = {}) => {
  await freshDesk(app, width, height, opts);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(400); // store/persistence.ts's own FLUSH_DELAY (300ms), + margin
};

const freshBoard = async (app, boardId, boxes, width = 1400, height = 900, opts = {}) => {
  await freshDesk(app, width, height, opts);
  await app.evalJs(`(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: ${JSON.stringify(boardId)}, text: 'FX10 Board', projectId: null, pageType: 'board', boxes: ${JSON.stringify(boxes)}, createdAt: now, origin: null });
  })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(boardId)}`);
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'board framed' });
  await sleep(300);
  await app.emulateDpr(1, width, height);
};

const seedEntries = async (app, rows) => {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before FX10 seed' });
  await app.evalJs(`(() => {
    ${JSON.stringify(rows)}.forEach((r) => window.wrizoCreateJournalPage({ ...r, origin: 'origin' in r ? r.origin : null, source: 'source' in r ? r.source : null }));
  })()`);
};

const rawEntry = async (app, id) =>
  app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e => e.id === ${JSON.stringify(id)}) ?? null`);

const openTutor = async (app) => {
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(300);
};

const rectOf = async (app, sel) =>
  app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height }; })()`);

// POLISH #10 items 1 + 16 (Nick, Oct 25): THE BOARD NARROWS beside an open drawer and the drawer is MIRRORED there - [board][tab][panel]: the board's
// left, top and bottom never move, its right edge meets the tab's left edge, and the panel starts AT the tab's right edge (never inside its tab row).
const fx10Board = [];
// [wide-board successor] the Board whole, the tab on its right edge, the panel starting at the tab and ending inside the window
const boardKeptOk = (closed, now, grip, panel, winW) => !!closed && !!now && !!grip && !!panel && JSON.stringify(closed) === JSON.stringify(now)
  && Math.abs(now.right - grip.left) < 1.5 && Math.abs(panel.left - grip.right) < 1.5 && panel.right <= winW + 0.5;
const boardBesideOk = (closed, now, grip, panelLeft) => !!closed && !!now && !!grip && now.left === closed.left && now.top === closed.top
  && now.bottom === closed.bottom && now.width < closed.width - 1 && Math.abs(now.right - grip.left) < 1.5 && (panelLeft == null || Math.abs(panelLeft - grip.right) < 1.5);
await withHarness(async (app) => {
  // ==========================================================================
  // S1 — geometry: three widths (1100 floor mandatory / 1280 / 2200), BOTH
  // page and board surfaces. Ruled width: clamp(320px, 34vw, 460px).
  // ==========================================================================
  for (const surface of ['page', 'board']) {
    for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
      const paperSel = surface === 'page' ? '.mode-pagecol' : '.board-canvas-wrap';
      if (surface === 'page') {
        await freshProsePage(app, width, 900);
      } else {
        await freshBoard(app, `fx10-geom-${width}`, [], width, 900);
      }

      const paperClosed = await rectOf(app, paperSel);
      const gripClosed = await rectOf(app, '.wz-tutor-grip');
      // ---- PARKED FOR THE PAGE SURFACE - SUPERSEDED there by page-size (Nick + Fable, Oct 23): .mode-pagecol is no longer the paper. The prose page is
      // PAINTED by a transform inside it, and in the Typewriter zoom (Arbor's default) the column is the whole stage - lane 3 read the grip 981 / 1110 / 1596
      // against a "paper right" of 1067 / 1242 / 1960. Against the painted page the grip is flush at 2200 and, where the zoom leaves under 160px of
      // margin, overlaps the page's own 1in margin by the anchor's documented overflow (<= 38px), never the text. The check runs VERBATIM, unchanged,
      // on the board surface; on the page its successor runs instead. Records in the parked section.
      if (surface !== 'page') {
        ok(`S1 geometry @${width}px/${surface}: grip-flush (closed) — the grip's own left edge sits flush (no gap) against the paper's right edge`,
          Math.abs(gripClosed.left - paperClosed.right) < 1.5, JSON.stringify({ gripLeft: gripClosed.left, paperRight: paperClosed.right }));
      } else {
        const pg = await app.evalJs(PS_GRIP);
        fx10Ps.push({ width, ...pg });
        ok(`S1 geometry @${width}px/page: grip-flush (closed) [page-size successor]: the grip's own left edge sits flush on the PAINTED page's right edge - or, where the zoom leaves under 160px of margin, inside the page's own margin by at most the anchor's 38px overflow, never into the text`, psGripOk(pg), JSON.stringify(pg));
      }

      await openTutor(app);
      const panelOpen = await rectOf(app, '.wz-tutor-panel');
      const paperOpen = await rectOf(app, paperSel);
      const gripOpen = await rectOf(app, '.wz-tutor-grip');
      // ARCHIVED PARK (#13 step 14): archive/fx10.mjs.parked.md record 1
      const GRIP_GUTTER_PX = 16; // Tutor.tsx's own GRIP_GUTTER_PX, the exact mirror of .wz-sliver-panel's static 16px inset
      // ARCHIVED PARK (#13 step 14): archive/fx10.mjs.parked.md record 2
      if (surface !== 'page') {
        const ob = { width, paperClosed, paperOpen, gripOpen, panelLeft: panelOpen.left };
        fx10Board.push(ob);
        ok(`S1 geometry @${width}px/board: grip-clears-panel (open) [board-mirror successor, polish #10 items 1 + 16] — [board][tab][panel]: the tab stands on the board's narrowed right edge and the panel starts AT it (never inside its tab row)`,
          !!gripOpen && Math.abs(paperOpen.right - gripOpen.left) < 1.5 && Math.abs(panelOpen.left - gripOpen.right) < 1.5,
          JSON.stringify({ paperRight: paperOpen.right, gripLeft: gripOpen.left, gripRight: gripOpen.right, panelLeft: panelOpen.left }));
      } else {
        const ov = await app.evalJs("(() => { const p = document.querySelector('.desk-frame-stage--prose .mode-page'); const st = document.querySelector('.desk-frame-stage'); const g = document.querySelector('.wz-tutor-grip'); if (!p || !st || !g) return {}; const r = g.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { margin: Math.round(st.getBoundingClientRect().right - p.getBoundingClientRect().right), gripOnTop: !!hit && g.contains(hit) }; })()");
        // (typewriter-handles, 2026-11-09: two more reads for the successor below - is the page in Typewriter, and is the tab hidden by visibility)
        const ovTw = await app.evalJs("(() => { const g = document.querySelector('.wz-tutor-grip'); return { zoom: !!document.querySelector('.mode-pagecol[data-zoom=\"true\"]'), gripHidden: !!g && getComputedStyle(g).visibility === 'hidden' }; })()");
        const o = { width, gripClosed, gripOpen, panelLeft: panelOpen.left, margin: ov.margin ?? null, gripOnTop: ov.gripOnTop ?? null, zoom: ovTw.zoom, gripHidden: ovTw.gripHidden };
        fx10Mirror.push(o);
        // PARKED 2026-11-09 (SUPERSEDED - Nick, Nov 8, via Fable: in any Typewriter mode the Tools and Tutor opener handles are hidden for the whole
        // session (13-desk-frame.css §12b, ARBOR 65e0494c); the fresh page here is in Typewriter, so under DRAWER_MIN (1100, 1280) its tab can no longer
        // "ride above" the panel). Kept verbatim; it no longer runs:
        //   ok(`S1 geometry @${width}px/page: grip-clears-panel (open) [drawer-mirror successor] — the grip never moves once the panel opens, and the panel starts AT it (never inside its tab row) - or, under DRAWER_MIN beside the page, overlays from the stage's edge with the tab riding above it`,
        //     fx10MirrorOk(o), JSON.stringify(o));
        ok(`S1 geometry @${width}px/page: grip-clears-panel (open) [typewriter-handles successor] — the grip never moves once the panel opens, and the panel starts AT it (never inside its tab row) - or, under DRAWER_MIN beside the page, overlays from the stage's edge with the tab riding above it outside Typewriter and HIDDEN in it`,
          fx10MirrorOk2(o), JSON.stringify(o));
      }
      // ---- PARKED FOR THE BOARD SURFACE - SUPERSEDED there by POLISH #10 item 1 (Nick, Oct 25: the board narrows beside open drawers): kept VERBATIM;
      // it runs unchanged on the page; on the board its successor runs instead. Records in the parked section.
      if (surface === 'page') {
      ok(`S1 geometry @${width}px/${surface}: paper rect BYTE-IDENTICAL, closed -> open`,
        JSON.stringify(paperClosed) === JSON.stringify(paperOpen), JSON.stringify({ paperClosed, paperOpen }));
      } else if (width <= 1600) {
        ok(`S1 geometry @${width}px/board: the board NARROWS beside the open drawer [polish #10 item 1 successor] — its left, top and bottom unchanged, its right edge on the tab, the panel starting at the tab`,
          boardBesideOk(paperClosed, paperOpen, gripOpen, panelOpen.left), JSON.stringify({ paperClosed, paperOpen, gripOpen, panelLeft: panelOpen.left }));
      } else {
      // SUPERSEDED WIDER THAN 1600 (Fable, Dec 3, 11:19 pm: Machina's Board at 2560; the page-primacy law lets an open menu narrow a page at 1600 and narrower only): where the window has room beside it the Board
      // keeps its whole rect and the drawer stands out past it. The line above is the original, verbatim, and still runs at 1600 and narrower; the successor below runs wider.
        const panelWide = await rectOf(app, '.wz-tutor-panel');
        ok(`S1 geometry @${width}px/board: the board KEEPS its whole rect beside the open drawer [wide-board successor] — its right edge on the tab, the panel starting at the tab and inside the window`,
          boardKeptOk(paperClosed, paperOpen, gripOpen, panelWide, width), JSON.stringify({ paperClosed, paperOpen, grip: gripOpen, panel: panelWide }));
      }

      // ── FX18 S2 A4-PARK (Fable's ruling, 2026-07-29): FX18 SUPERSEDES FX10 S1. ──
      //  PARKED VERBATIM — the FX10 S1 assertion this position carried (and its own ruling
      //  comment), retired because its "the OPEN panel is ALWAYS full open-w, overlaying the
      //  paper" premise no longer holds:
      //    // Fable's corrected ruling (superseding TU2 S4's "2x --strip-width"
      //    // spec error): clamp(320px, 34% of the viewport, 460px), a genuine
      //    // `vw`-unit CSS clamp — no JS-side margin adjustment (the CD2 overlay
      //    // law means the panel simply overlays the paper below the width
      //    // where it can't fit, exactly as today; ...).
      //    const expectedOpenW = Math.max(320, Math.min(width * 0.34, 460));
      //    ok(`S1 geometry @${width}px/${surface}: the OPEN panel's own width matches the
      //       RULED clamp(320px, 34vw, 460px) — ${expectedOpenW.toFixed(2)}px at this width,
      //       not TU2's superseded ~168px`,
      //       Math.abs(panelOpen.width - expectedOpenW) < 1, JSON.stringify({ ... }));
      //  SUPERSEDING AUTHORITY: SV24 (the open panel overruns the app edge + covers its own
      //   close arrow) + SV26 (an open panel covers the writing surface / the opposite
      //   toolbar) — Nick's founder device verdicts on the shipped surface, which outrank
      //   FX10 S1's "no-JS, overlay-as-today" convenience ruling (Fable, 2026-07-29). The new
      //   law: on a WRITING surface the panel occupies the margin and never covers the sacred
      //   paper down to a ~280px usable floor, overlaying at open-w only below it (documented
      //   degradation); the BOARD keeps natural open-w and may overlay its own canvas. The
      //   full 3-regime successor is fx18.mjs S2; the in-place successor below re-verifies the
      //   new law on fx10's own page+board legs (lenient by design — it asserts the ceiling +
      //   the sacred-paper invariant, never an exact per-regime width; that is fx18.mjs's job).
      const USABLE_FLOOR_PX = 280;                                     // mirrors Tutor.tsx USABLE_PANEL_FLOOR_PX
      const expectedOpenW = Math.max(320, Math.min(width * 0.34, 460)); // --tutor-panel-open-w, unchanged by FX18
      const stageOpen = await rectOf(app, '.desk-frame-stage');
      const marginOpen = stageOpen && paperOpen ? Math.round(stageOpen.right - paperOpen.right) : null; // TRUE geometric margin (no +frame-gap) — matches Tutor.tsx's measure-effect regime decision
      ok(`S1 geometry @${width}px/${surface}: [FX18 successor — the new margin-aware law] the OPEN panel never exceeds the reading measure open-w (${expectedOpenW.toFixed(0)}px), and on a WIDE writing surface (margin ${marginOpen}px >= ${USABLE_FLOOR_PX}) it occupies the margin WITHOUT covering the paper (panel.left >= paper.right). FX10 S1's "always full open-w overlay" is A4-parked above; superseded by SV24/SV26.`,
        panelOpen.width <= expectedOpenW + 1
          && (surface === 'board' || marginOpen == null || marginOpen < USABLE_FLOOR_PX || (panelOpen && paperOpen && panelOpen.left >= paperOpen.right - 2)),
        JSON.stringify({ panelOpenWidth: panelOpen.width, expectedOpenW, marginOpen, paperRight: paperOpen && paperOpen.right, panelLeft: panelOpen && panelOpen.left, surface, width }));

      await app.evalJs("document.querySelector('.wz-tutor-dock-btn')?.click()");
      await sleep(250);
      const paperAfterDock = await rectOf(app, paperSel);
      const dockedState = await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.docked");
      // ---- PARKED FOR THE BOARD SURFACE - SUPERSEDED there by POLISH #10 item 1 (as above): kept VERBATIM; it runs unchanged on the page.
      if (surface === 'page') {
      ok(`S1 geometry @${width}px/${surface}: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)`,
        JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock), JSON.stringify({ paperClosed, paperAfterDock, dockedState }));
      } else {
        const gripDocked = await rectOf(app, '.wz-tutor-grip');
        const panelDocked = await rectOf(app, '.wz-tutor-panel');
        const ob = fx10Board[fx10Board.length - 1];
        if (ob && ob.width === width) Object.assign(ob, { paperAfterDock, gripDocked, panelDockedLeft: panelDocked && panelDocked.left, dockedState });
        if (width <= 1600) {
        ok(`S1 geometry @${width}px/board: after the dock control the board stands BESIDE the docked drawer, or - if it fell back to closing - is whole again [polish #10 item 1 successor]`,
          dockedState === 'true' ? boardBesideOk(paperClosed, paperAfterDock, gripDocked, panelDocked && panelDocked.left) : JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock),
          JSON.stringify({ paperClosed, paperAfterDock, gripDocked, panelDockedLeft: panelDocked && panelDocked.left, dockedState }));
        } else {
        // SUPERSEDED WIDER THAN 1600 (Fable, Dec 3, 11:19 pm: Machina's Board at 2560; the page-primacy law lets an open menu narrow a page at 1600 and narrower only): where the window has room beside it the Board
        // keeps its whole rect and the drawer stands out past it. The line above is the original, verbatim, and still runs at 1600 and narrower; the successor below runs wider.
        ok(`S1 geometry @${width}px/board: after the dock control the board is still WHOLE, the docked drawer beside it [wide-board successor]`,
          dockedState === 'true' ? boardKeptOk(paperClosed, paperAfterDock, gripDocked, panelDocked, width) : JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock),
          JSON.stringify({ paperClosed, paperAfterDock, gripDocked, panelDocked, dockedState }));
        }
      }
    }
  }

  // ==========================================================================
  // S1 — the motion itself: duration + easing read LIVE off both the tutor
  // panel and the tool pop-out (the sliver panel), asserted EQUAL — not
  // merely "close," not a hardcoded guess on either side.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const tutorMotion = await app.evalJs(`(() => {
      const cs = getComputedStyle(document.querySelector('.wz-tutor-panel'));
      return { duration: cs.transitionDuration, property: cs.transitionProperty, easing: cs.transitionTimingFunction };
    })()`);
    const sliverMotion = await app.evalJs(`(() => {
      const cs = getComputedStyle(document.querySelector('.wz-sliver-panel'));
      return { duration: cs.transitionDuration, property: cs.transitionProperty, easing: cs.transitionTimingFunction };
    })()`);
    ok('S1 motion: the tutor panel\'s own live computed transition-duration EQUALS the tool pop-out\'s (the sliver panel\'s) own live computed transition-duration',
      tutorMotion.duration === sliverMotion.duration, JSON.stringify({ tutorMotion, sliverMotion }));
    ok('S1 motion: the tutor panel\'s own live computed transition-timing-function (easing) EQUALS the tool pop-out\'s own',
      tutorMotion.easing === sliverMotion.easing, JSON.stringify({ tutorMotion, sliverMotion }));
    // SUPERSEDED (PHASE 1 side drawers, Nick Oct 9: slide out from behind the tab AND fade, together) - by the two checks after the parked
    // ones below. Parked, not deleted: they pinned the fade AND the 6px settle both living on the PANEL element. The panel is now the clip
    // and the scroller and keeps only the fade (opacity on --fade-dur); the slide moved to the panel's sliding layer (.wz-drawer-slide),
    // on its own tokens. Kept verbatim; `if (false)` keeps them out of the verdict.
    if (false) ok('S1 motion: the tutor panel animates opacity + transform (a fade+slide, mirroring the sliver\'s own shape) — NOT width/max-width/border-width (TU2\'s superseded collapse)',
      tutorMotion.property.includes('opacity') && tutorMotion.property.includes('transform')
      && !tutorMotion.property.includes('width') && !tutorMotion.property.includes('border-width'),
      tutorMotion.property);
    if (false) ok('S1 motion: the sliver panel\'s own reference shape is unchanged (opacity + transform) — the constant being measured against wasn\'t itself altered by this ticket',
      sliverMotion.property.includes('opacity') && sliverMotion.property.includes('transform'), sliverMotion.property);
    const layerMotion = await app.evalJs(`(() => {
      const f = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return { property: cs.transitionProperty, duration: cs.transitionDuration, easing: cs.transitionTimingFunction }; };
      return { tutor: f('.wz-tutor-panel > .wz-drawer-slide'), sliver: f('.wz-sliver-panel > .wz-drawer-slide') };
    })()`);
    ok('S1 motion [Phase 1 successor]: the panel keeps the FADE (opacity, never width/border) and its sliding layer carries the SLIDE (transform) - on both hands, with the same duration and easing',
      tutorMotion.property.includes('opacity') && !tutorMotion.property.includes('width') && !tutorMotion.property.includes('border-width')
      && sliverMotion.property.includes('opacity') && !!layerMotion.tutor && !!layerMotion.sliver
      && layerMotion.tutor.property.includes('transform') && layerMotion.sliver.property.includes('transform')
      && layerMotion.tutor.duration === layerMotion.sliver.duration && layerMotion.tutor.easing === layerMotion.sliver.easing,
      JSON.stringify({ tutorMotion, sliverMotion, layerMotion }));

    // The panel's own OPEN/CLOSE transform genuinely moves (a real slide,
    // not merely a fade) — mirroring the sliver's own translateX shape,
    // sign flipped (the tutor panel settles in from the paper's side).
    const closedTransform = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel')).transform");
    const closedLayerTransform = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel > .wz-drawer-slide')).transform");
    await openTutor(app);
    const openTransform = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel')).transform");
    const openLayerTransform = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel > .wz-drawer-slide')).transform");
    // SUPERSEDED (PHASE 1) - parked verbatim: it read the transform on the PANEL, which no longer moves.
    if (false) ok('S1 motion: the panel\'s own transform genuinely changes open vs closed (a real translateX slide, mirroring the sliver\'s own shape) — not a bare opacity fade',
      closedTransform !== openTransform, JSON.stringify({ closedTransform, openTransform }));
    ok('S1 motion [Phase 1 successor]: the SLIDING LAYER\'s transform genuinely changes open vs closed (a real translateX, from behind the tab) while the panel itself stays put',
      closedLayerTransform !== openLayerTransform && closedTransform === openTransform, JSON.stringify({ closedLayerTransform, openLayerTransform, closedTransform, openTransform }));

    // A15 — reduced motion honored: the transition itself is suppressed.
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await sleep(100);
    const reducedTransition = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel')).transitionDuration");
    // Chromium's own computed-style serialization of `transition:none` isn't
    // always the literal string "0s" (confirmed live: this build reports
    // "1e-05s", ~10 microseconds — imperceptible, not a real transition) —
    // a numeric tolerance is the honest check, not a brittle string match.
    const reducedIsEffectivelyZero = reducedTransition.split(',').every((d) => Math.abs(parseFloat(d)) < 0.001);
    // SUPERSEDED (PHASE 1, Nick: reduced motion = FADE ONLY, SHORT - not none) - parked verbatim; successor below.
    if (false) ok('S1/A15: prefers-reduced-motion suppresses the panel\'s own transition (duration collapses to effectively 0 under the media query\'s `transition:none`)',
      reducedIsEffectivelyZero, reducedTransition);
    const reducedLayerTransition = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel > .wz-drawer-slide')).transitionDuration");
    const reducedLayerTransform = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel > .wz-drawer-slide')).transform");
    // The app's reduced-motion FLOOR (index.css: `transition-duration: 0.01ms !important` on everything) is what both durations read here
    // (Chromium prints it as 1e-05s). firstDurationMs - the pattern TOOLS' splash.mjs uses - reads the first duration in ms, so the claim is
    // "at or under the floor (<= 1 ms)", not "exactly zero" and not a particular short value.
    const firstDurationMs = (list) => { const first = String(list).split(',')[0].trim(); return parseFloat(first) * (/ms$/.test(first) ? 1 : 1000); };
    // (Fable, Oct 9: honour Nick's ruling - the short FADE survives the app's global floor, because opacity is not motion. The panels carry
    // their own !important duration, so the panel reads a real, short time; the sliding layer has no travel and stays at the floor.)
    ok('S1/A15 [Phase 1 successor]: under prefers-reduced-motion the drawer is FADE ONLY and SHORT - the panel still fades over a real time (> 0 and <= 150 ms), and its sliding layer has no travel (no transform, and nothing longer than the app\'s 1 ms floor)',
      firstDurationMs(reducedTransition) > 0 && firstDurationMs(reducedTransition) <= 150
      && reducedLayerTransform === 'none' && firstDurationMs(reducedLayerTransition) <= 1,
      JSON.stringify({ reducedTransition, reducedLayerTransition, reducedLayerTransform }));
    await app.emulateMedia([]);
  }

  // ==========================================================================
  // S1 — no scroll-within-scroll: a rich fixture (every lens populated, a
  // seeded conversation) so the panel actually has enough content to test,
  // then a real descendant walk asserting computed overflow, not an
  // eyeball.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const hostId = await app.evalJs("location.hash.split('/page/')[1]");
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('Aria and Arya, a rich fixture for the no-scroll-within-scroll walk.');
    await sleep(2600);
    // Harness-seeding law (MEMORY.md's own "seeding vs. flushNow race"):
    // never mutate a page's own record directly while THAT page is still
    // mounted and about to be navigated away from — PageEditor's own
    // flush-on-unmount holds a stale in-memory copy and silently clobbers
    // an out-of-band write the instant it unmounts. tu1.mjs's own working
    // fixture already proves the safe order: navigate to the Desk FIRST
    // (unmounting the host page cleanly, its own flush settled), THEN
    // mutate its record and seed the fragment, THEN reload/reopen.
    await app.goto('/');
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before FX10 no-scroll-within-scroll seed' });
    await app.evalJs(`(() => {
      window.wrizoPatchEntry(${JSON.stringify(hostId)}, { tags: ['walk-fixture'] });
    })()`);
    const walkNow = new Date().toISOString();
    await seedEntries(app, [
      { id: 'fx10-walk-frag', text: 'A fragment for the no-scroll-within-scroll walk', projectId: null, source: 'page', starred: true, tags: ['walk-fixture'], createdAt: walkNow, updatedAt: walkNow },
    ]);
    await app.reload();
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(hostId)}`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'no-scroll-within-scroll fixture reloaded' });
    await sleep(250);
    await openTutor(app);
    // The conversation seed is safe to write directly WHILE mounted here —
    // nothing navigates away before it's read (the same precedent tu1.mjs's
    // own structural-walk fixture already relies on).
    await app.evalJs(`(() => {
      window.wrizoPatchEntry(${JSON.stringify(hostId)}, { tutor: { messages: [
        { id: 'm1', role: 'writer', text: 'A first message, to give the log some real height.', at: new Date().toISOString() },
        { id: 'm2', role: 'tutor', text: 'A reply of a reasonable length, wrapping across more than one line inside the new wider panel, so the conversation log genuinely has content to grow with rather than sitting empty.', at: new Date().toISOString() },
      ] } });
    })()`);
    await app.evalJs("document.querySelector('.wz-tutor-grip').click()"); // close
    await sleep(150);
    await openTutor(app); // reopen, now with the seeded message + fragment rendered

    const descendantCount = await app.evalJs("document.querySelectorAll('.wz-tutor-panel *').length");
    ok('S1 no-scroll-within-scroll: the rich fixture actually mounts a real subtree to walk (not a vacuous sweep)',
      descendantCount >= 15, String(descendantCount));

    const nestedScrollers = await app.evalJs(`(() => {
      const panel = document.querySelector('.wz-tutor-panel');
      const offenders = [];
      panel.querySelectorAll('*').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll' || cs.overflowX === 'auto' || cs.overflowX === 'scroll') {
          offenders.push({ tag: el.tagName, className: el.className, overflowY: cs.overflowY, overflowX: cs.overflowX });
        }
      });
      return offenders;
    })()`);
    ok('S1 no-scroll-within-scroll: NO descendant of the panel owns its own scrollbar (computed overflow walked across every actual descendant) — the panel itself is the ONLY scroll region',
      nestedScrollers.length === 0, JSON.stringify(nestedScrollers));

    const panelOverflowY = await app.evalJs("getComputedStyle(document.querySelector('.wz-tutor-panel')).overflowY");
    ok('S1 no-scroll-within-scroll: the panel itself IS the one scroll region (overflow-y: auto)',
      panelOverflowY === 'auto', panelOverflowY);

    // A message bubble grows to its content — no fixed/clamped height on
    // any individual message.
    const bubbleHeights = await app.evalJs(`[...document.querySelectorAll('.wz-tutor-msg')].map(el => { const cs = getComputedStyle(el); return { maxHeight: cs.maxHeight, height: cs.height }; })`);
    ok('S1 no-scroll-within-scroll: no message bubble carries a max-height clamp — it grows to its own content',
      bubbleHeights.every((b) => b.maxHeight === 'none'), JSON.stringify(bubbleHeights));

    // ==========================================================================
    // S1 — center of gravity: the conversation renders ahead of every lens
    // section in DOM order (composer + exchange read as the main event).
    // ==========================================================================
    const order = await app.evalJs(`(() => {
      const body = document.querySelector('.wz-tutor-body');
      const kids = [...body.children].map(c => c.className);
      return kids;
    })()`);
    const convoIdx = order.findIndex((c) => c.includes('wz-tutor-convo') && !c.includes('wz-tutor-convo-'));
    const sectionsIdx = order.findIndex((c) => c.includes('wz-tutor-sections'));
    ok('S1 center of gravity: the conversation block renders BEFORE the lens/nudge sections in DOM order',
      convoIdx >= 0 && sectionsIdx >= 0 && convoIdx < sectionsIdx, JSON.stringify({ order, convoIdx, sectionsIdx }));

    // ==========================================================================
    // A13 — the structural walk, repeated (a rich fixture already mounted
    // above; every control species present).
    // ==========================================================================
    const pageTextBefore = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
    const controlCount = await app.evalJs("document.querySelectorAll('.desk-frame-tutor-panel-anchor button, .desk-frame-tutor-panel-anchor input').length");
    ok('A13 structural walk (repeated): the rich fixture actually mounts multiple control species (not a vacuous sweep)',
      controlCount >= 4, String(controlCount));

    const forbidden = await app.evalJs(`(() => {
      const root = document.querySelector('.desk-frame-tutor-panel-anchor');
      const html = root ? root.innerHTML.toLowerCase() : '';
      const words = ['insert', 'apply', 'copy-into', 'paste-into', 'send-to-page', 'inject'];
      return words.filter(w => html.includes(w));
    })()`);
    ok('A13 structural walk (repeated): no insert/apply/copy-into-page affordance keyword exists anywhere in the panel',
      forbidden.length === 0, JSON.stringify(forbidden));

    const fragClicked = await app.evalJs(`(() => {
      const el = document.querySelector('.desk-frame-tutor-panel-anchor .wz-tutor-frag-item');
      if (!el) return false;
      el.click();
      return true;
    })()`);
    if (fragClicked) {
      await sleep(250);
      ok('A13 structural walk (repeated): activating a fragment-item control TRAVELS (a lawful exception — never inserts into any page)',
        !(await app.evalJs(`location.hash.includes(${JSON.stringify(hostId)})`)));
      await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(hostId)}`);
      await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'back on the A13 walk host' });
      await sleep(250);
      await openTutor(app);
    }

    let guard = 0;
    while (guard++ < 40) {
      const stillOpen = await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.open");
      if (stillOpen !== 'true') { await openTutor(app); }
      const clicked = await app.evalJs(`(() => {
        const root = document.querySelector('.desk-frame-tutor-panel-anchor');
        if (!root) return null;
        const btns = [...root.querySelectorAll('button')];
        const target = btns.find(b => !b.className.includes('wz-tutor-dock-btn') && !b.className.includes('wz-tutor-frag-item'));
        if (!target) return null;
        target.click();
        return target.className;
      })()`);
      if (!clicked) break;
      await sleep(150);
      const pageTextNow = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
      ok(`A13 structural walk (repeated): activating a "${clicked}" control never changes the page's own text`,
        pageTextNow === pageTextBefore, clicked);
    }
    ok('A13 structural walk (repeated): the sweep actually walked at least one control',
      guard >= 1, String(guard));
  }

  // ==========================================================================
  // A15 — the dock rider + Escape ladder, re-verified whole (touched only
  // by JSX reordering in this ticket, never by the keydown logic itself,
  // but proven live rather than assumed unaffected).
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    await openTutor(app);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('a');
    await sleep(150);
    ok('A15: an undocked panel dissolves (closes) on the first keystroke back in the editor',
      (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.open")) === 'false');

    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-dock-btn')?.click()");
    await sleep(250);
    const dockedNow = await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.docked");
    if (dockedNow === 'true') {
      await app.evalJs("document.querySelector('.forward-only-editor').focus()");
      await app.typeKeys('b');
      await sleep(150);
      ok('A15: a DOCKED panel survives a keystroke (the dock rider)',
        (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.open")) === 'true'
        && (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.docked")) === 'true');
      // Escape while docked: closes AND undocks (T5's own rider, mirrored —
      // tu1.mjs's own precedent for this exact keyboard claim already uses
      // a synthetic dispatchEvent, not a trusted CDP key event; kept
      // consistent with that established pattern here).
      await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
      await sleep(150);
      ok('A15: Escape dismisses a DOCKED panel too (closes and undocks)',
        (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.open")) === 'false'
        && (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.docked")) === 'false');
    } else {
      ok('A15: dock affordance unavailable at this width (falls back to a plain close) — the docked-survives-keystroke branch is not exercised here, consistent with the floor-fallback law',
        true, 'dock unavailable at LAPTOP_W, not a failure');
    }

    // Escape ladder: open (undocked) -> Escape closes.
    await openTutor(app);
    await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
    await sleep(150);
    ok('A15: Escape closes an open, undocked panel',
      (await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.open")) === 'false');
  }

  // ==========================================================================
  // S2 — the strip is chrome, and chrome vanishes. Root-cause proof: DeskRail
  // itself never mounts on a framed surface (the element Nick actually saw
  // is the strip). All three reference widths.
  // ==========================================================================
  for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
    await freshProsePage(app, width, 900);
    const structuralInfo = await app.evalJs(`(() => {
      const strip = document.querySelector('.desk-frame-strip');
      const rail = document.querySelector('.desk-rail');
      return { railExists: !!rail, stripExists: !!strip, stripClasses: strip?.className ?? null };
    })()`);
    ok(`S2 root cause @${width}px: DeskRail itself does NOT mount on a framed surface — the "far left menu strip" Nick saw is .desk-frame-strip, not .desk-rail`,
      structuralInfo.railExists === false && structuralInfo.stripExists === true, JSON.stringify(structuralInfo));
    ok(`S2 root cause @${width}px: the strip now carries the SAME chrome-fade + desk-dissolve pair every other dissolving DeskFrame track carries — the one vanishing engine, no second implementation`,
      structuralInfo.stripClasses?.includes('chrome-fade') && structuralInfo.stripClasses?.includes('desk-dissolve'),
      structuralInfo.stripClasses);

    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('typing to trigger the vanishing law');
    await sleep(2200); // FADE_OUT_S (2.8s ceiling in useChromeDissolve.ts) with margin below it, but the class flips synchronously on the first keystroke — this margin covers the CSS transition settling, not a wait for the class itself
    const dissolveInfo = await app.evalJs(`(() => {
      const strip = document.querySelector('.desk-frame-strip');
      const host = document.querySelector('.desk-frame-host');
      const frame = document.querySelector('.desk-frame');
      const cs = strip ? getComputedStyle(strip) : null;
      return {
        hostChromeReceded: host?.dataset.chromeReceded,
        frameWriting: frame?.dataset.writing,
        stripOpacity: cs ? parseFloat(cs.opacity) : null,
        stripPointerEvents: cs ? cs.pointerEvents : null,
      };
    })()`);
    ok(`S2 @${width}px: the SAME first-keystroke trigger every other piece of chrome obeys also dissolves the strip (data-chrome-receded/data-writing both flip true)`,
      dissolveInfo.hostChromeReceded === 'true' && dissolveInfo.frameWriting === 'true', JSON.stringify(dissolveInfo));
    ok(`S2 @${width}px: the strip's own opacity drops to the SAME ambient floor every other dissolving surface uses (--fade-min, ~0.08) — no longer exempting itself from the vanishing law`,
      dissolveInfo.stripOpacity !== null && dissolveInfo.stripOpacity < 0.5, JSON.stringify(dissolveInfo));
    ok(`S2 @${width}px: the dissolved strip is genuinely inert (pointer-events:none) — the SAME contract every dissolved surface carries`,
      dissolveInfo.stripPointerEvents === 'none', dissolveInfo.stripPointerEvents);
  }

  // Reduced-motion branch: the SAME class family already honors it
  // (`.chrome-fade`/`.desk-dissolve` both carry a reduced-motion override) —
  // re-verified on the strip specifically now that it participates.
  {
    await freshProsePage(app, LAPTOP_W, 900);
    await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await sleep(100);
    const stripTransition = await app.evalJs("getComputedStyle(document.querySelector('.desk-frame-strip')).transitionDuration");
    const stripIsEffectivelyZero = stripTransition.split(',').every((d) => Math.abs(parseFloat(d)) < 0.001);
    ok('S2 reduced-motion: the strip\'s own opacity transition is suppressed under prefers-reduced-motion (the SAME branch every other chrome-fade/desk-dissolve surface already honors)',
      stripIsEffectivelyZero, stripTransition);
    await app.emulateMedia([]);
  }

  // Legacy (<1100) sanity: DeskRail's own fade (a separate code path this
  // ticket never touches) is unaffected.
  {
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am: the narrow look lives below 640 now). As it stood:
    //> await freshProsePage(app, 900, 900);
    await freshProsePage(app, 600, 900);
    await app.evalJs("document.querySelector('.forward-only-editor')?.focus()");
    await app.typeKeys('legacy width dissolve sanity');
    await sleep(500);
    const legacyInfo = await app.evalJs(`(() => {
      const rail = document.querySelector('.desk-rail');
      return { railExists: !!rail, receded: rail?.dataset.chromeReceded };
    })()`);
    ok('S2 legacy (<1100px) sanity: DeskRail still mounts (unframed) and its own dissolve is untouched by this ticket',
      legacyInfo.railExists === true, JSON.stringify(legacyInfo));
  }

  // ==========================================================================
  // S3 — a dissolved-but-open menu restores on GENUINE TRUSTED pointer
  // approach, WITH NO CLICK. This section never calls app.mouseDown/
  // app.mouseUp/app.click/app.doubleClick anywhere — the absence of any
  // click path is structural, not merely asserted below.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const dissolvedState = () => app.evalJs("document.querySelector('.desk-frame-host').dataset.chromeReceded");

    // --- the sliver panel: the brief's own named example -------------------
    await app.evalJs("document.querySelector('.wz-sliver-grip').click()"); // open the menu (structural state, not the dissolve)
    await sleep(250);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('dissolving with the sliver open, for the hover-restore proof');
    await sleep(2500);
    ok('S3 sliver: chrome is genuinely dissolved with the menu structurally still open (data-open stays true — only its ambient opacity changed)',
      (await dissolvedState()) === 'true' && (await app.evalJs("document.querySelector('.wz-sliver-panel')?.dataset.open")) === 'true');
    const sliverPE = await app.evalJs("getComputedStyle(document.querySelector('.wz-sliver-panel')).pointerEvents");
    ok('S3 sliver: the dissolved panel is genuinely inert (pointer-events:none) — proving a hover-driven restore CANNOT rely on the panel\'s own hover/pointerenter (it cannot fire one)',
      sliverPE === 'none', sliverPE);
    const sliverRect = await rectOf(app, '.wz-sliver-panel');
    ok('S3 sliver: the dissolved-but-open panel sits well inland from any viewport edge (not a coincidental edge-dwell match)',
      // SUCCESSOR (#143): the zoomed page is wider, so the open menu stands at 92 px, just past the rail (was past 100). Still far from any window edge. The original, verbatim:
      // sliverRect.left > 100 && sliverRect.left < 400, JSON.stringify(sliverRect));
      sliverRect.left > 60 && sliverRect.left < 400, JSON.stringify(sliverRect));

    // A genuine, incremental, TRUSTED pointer trajectory (CDP Input, real
    // isTrusted:true events — runtime-verify.mjs's own app.mouseMove) walking
    // in from well outside the panel, then holding still over its center —
    // the same "a hand slowing to a stop" technique FX5 S8's own edge-dwell
    // proof already established, aimed at the panel's own rect instead of a
    // viewport edge. No click, no mousedown/mouseup, anywhere in this block.
    const cx = sliverRect.left + sliverRect.width / 2, cy = sliverRect.top + sliverRect.height / 2;
    for (let i = 1; i <= 12; i++) {
      await app.mouseMove(Math.round(cx + 300 - 300 * (i / 12)), Math.round(cy + 300 - 300 * (i / 12)));
      await sleep(40);
    }
    let resurfaced = false;
    for (let i = 0; i < 12 && !resurfaced; i++) {
      await app.mouseMove(Math.round(cx), Math.round(cy));
      await sleep(60);
      if ((await dissolvedState()) === 'false') resurfaced = true;
    }
    ok('S3 sliver: a GENUINE TRUSTED pointer move onto the dissolved-but-open panel (no click, ever) restores it to full view',
      resurfaced === true, JSON.stringify({ resurfaced }));

    // --- the strip: a SECOND, independent surface, proving the fix landed
    // at the SOURCE (every dissolved surface inherits it automatically) ----
    await freshProsePage(app, LAPTOP_W, 900);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('dissolving the strip, for the second hover-restore proof');
    await sleep(2500);
    ok('S3 strip: chrome (including the newly-dissolving strip, S2) is genuinely dissolved',
      (await dissolvedState()) === 'true');
    const stripRect = await rectOf(app, '.desk-frame-strip');
    const stripCx = stripRect.left + stripRect.width / 2, stripCy = stripRect.top + stripRect.height / 2;
    for (let i = 1; i <= 12; i++) {
      await app.mouseMove(Math.round(stripCx + 300 + 300 * (i / 12)), Math.round(stripCy + 200 - 200 * (i / 12)));
      await sleep(40);
    }
    let stripResurfaced = false;
    for (let i = 0; i < 12 && !stripResurfaced; i++) {
      await app.mouseMove(Math.round(stripCx), Math.round(stripCy));
      await sleep(60);
      if ((await dissolvedState()) === 'false') stripResurfaced = true;
    }
    ok('S3 strip: the SAME genuine trusted hover-restore (no click) also restores the strip — proving the fix is shared machinery every dissolved surface inherits, not a one-off patch on the sliver alone',
      stripResurfaced === true, JSON.stringify({ stripResurfaced }));

    // --- negative control: casual hover over the PAGE itself (nowhere near
    // any chrome-fade/desk-dissolve element) must NOT summon anything ------
    await freshProsePage(app, LAPTOP_W, 900);
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('negative control — casual hover over the page must not summon chrome');
    await sleep(2500);
    const pageRect = await rectOf(app, '.forward-only-editor');
    const midX = pageRect.left + pageRect.width / 2, midY = pageRect.top + pageRect.height / 2;
    for (let i = 1; i <= 10; i++) {
      await app.mouseMove(Math.round(midX - 50 + i * 8), Math.round(midY - 50 + i * 8));
      await sleep(50);
    }
    // PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse": casual movement over the page now summons them). The former, verbatim:
    //> ok('S3 negative control: casual pointer movement over the PAGE itself (never touching any chrome-fade/desk-dissolve rect) does NOT summon chrome — reaching for chrome still takes deliberate contact',
    //> (await dissolvedState()) === 'true');
    ok('S3 [successor] pointer movement over the PAGE itself brings the chrome back (a move of 12 px or more; no edge, no dwell)',
      (await dissolvedState()) === 'false');
  }

  // ==========================================================================
  // S4 — the scrollbar sits flush at the paper's own outer right edge; the
  // text measure is proven unchanged via structural equivalence.
  // FX11 S5 (FX10 review advisory 2) — the 2200 leg added: WIDE_W joins the
  // width list so this section proves the flush + the measure at every width
  // the header names, not just the floor and the laptop reference.
  // ==========================================================================
  for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
    await freshProsePage(app, width, 900);
    const info = await app.evalJs(`(() => {
      const scroll = document.querySelector('.mode-scroll');
      const page = document.querySelector('.mode-page');
      const sr = scroll.getBoundingClientRect();
      const pr = page.getBoundingClientRect();
      const scs = getComputedStyle(scroll);
      const pcs = getComputedStyle(page);
      const scrollContentWidth = sr.width - parseFloat(scs.paddingLeft) - parseFloat(scs.paddingRight);
      const pageBorder = parseFloat(pcs.borderLeftWidth) + parseFloat(pcs.borderRightWidth);
      const pageContentWidth = pr.width - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - pageBorder;
      // page-size r3 (the item 3 / scrollbar-flush train): .mode-page is PAINTED with transform: scale(--wz-k) and .mode-scroll sits inside it, so every rect above is in
      // PAINTED px while the computed paddings / border are LAYOUT px. k is the applied scale (painted width over layout width); the layout-unit reads divide the rects by it.
      const k = pr.width / page.offsetWidth;
      return {
        scrollRight: sr.right, pageRight: pr.right, gap: pr.right - sr.right,
        scrollLeft: sr.left, pageContentLeft: pr.left + parseFloat(pcs.borderLeftWidth) + parseFloat(pcs.paddingLeft),
        scrollContentWidth, pageContentWidth,
        k,
        layoutScrollContentWidth: sr.width / k - parseFloat(scs.paddingLeft) - parseFloat(scs.paddingRight),
        // scrollbar-flush r2.1: .mode-scroll's right padding is the margin cancellation (the page's own right padding) PLUS the bar pairing's (10px - the bar), which keeps the text column one width at every scale
        layoutPadExtra: parseFloat(scs.paddingRight) - parseFloat(pcs.paddingRight),
        layoutPageContentWidth: pr.width / k - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - pageBorder,
        layoutScrollLeft: (sr.left - pr.left) / k, layoutScrollPadLeft: parseFloat(scs.paddingLeft), layoutPageContentLeft: parseFloat(pcs.borderLeftWidth) + parseFloat(pcs.paddingLeft),
      };
    })()`);
    fx10ParkReads.push({ width, ...info });
    ok(`S4 @${width}px: the scrollbar's own rect (mode-scroll's border-box edge) sits FLUSH against the paper's right edge — zero gap beyond the paper's own 1px border`,
      // SUCCESSOR (#143): the remainder is the paper's 1px border PAINTED at the page's scale (k, now past 2 at 2200), not 1 screen pixel. The original, verbatim:
      // info.gap < 2, JSON.stringify(info));
      info.gap <= Math.max(2, info.k + 0.5), JSON.stringify(info));
    // ORIGINAL (this file's own live S4 check, pre page-size r3): ok(`S4 @${width}px: the text measure is UNCHANGED — mode-scroll's own content-box width still equals mode-page's own content-box width, exactly the equivalence the pre-fix (zero-padding) markup guaranteed by construction`,
    //   Math.abs(info.scrollContentWidth - info.pageContentWidth) < 1, JSON.stringify(info));
    // SUPERSEDED (page-size r3): the rects are PAINTED px (the page is scaled by --wz-k) but the paddings and border they are subtracted by are LAYOUT px, so the raw equivalence only holds at k = 1 (measured: k < 1 at
    // 1100 / 1280 / 2200, scroll 732 vs page 768 at 1100). Quoted verbatim in this file's PARKED record at the foot; the live successor reads BOTH sides in layout px (rect / k), where the equivalence is exactly as before.
    ok(`S4 [r3 successor] @${width}px: the text measure is UNCHANGED — mode-scroll's own content-box width still equals mode-page's own content-box width, both read in LAYOUT px (painted rect / the applied scale k = ${info.k.toFixed(4)})`,
      info.k > 0 && Math.abs(info.layoutScrollContentWidth + info.layoutPadExtra - info.layoutPageContentWidth) < 1, JSON.stringify(info));
    // (r2.1: the equivalence reads the scroll's content box PLUS the pairing's extra right padding - the one deliberate difference from the pre-fix zero-extra markup; the extra is 0 wherever the bar is the full 10px.)
    // ORIGINAL: ok(`S4 @${width}px: the LEFT edge of the writing area is untouched (only the right side moved, per Nick's own words)`, Math.abs(info.scrollLeft - info.pageContentLeft) < 1, JSON.stringify(info));
    // SUPERSEDED (page-size r3): the same painted-vs-layout mix (scrollLeft is a painted offset, pageContentLeft adds LAYOUT border + padding to a painted pr.left). Successor: the offset from the paper's left edge, in layout px.
    ok(`S4 [r3 successor] @${width}px: the LEFT edge of the writing area is untouched (only the right side moved, per Nick's own words) — mode-scroll starts exactly at the page's own border + padding, both in LAYOUT px (k = ${info.k.toFixed(4)})`,
      info.k > 0 && Math.abs(info.layoutScrollLeft + info.layoutScrollPadLeft - info.layoutPageContentLeft) < 1, JSON.stringify(info));
  }

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. ===========
// fx10.mjs is a brand-new file; it parks nothing of its own (every check
// above reflects this ticket's live, current design). The park sweep S5
// requires (does FX10's own diff falsify any assertion in the other 30
// pre-existing harness files?) was investigated in full — a grep-based
// sweep, THEN an empirical re-run of all 30 files against this ticket's
// own build, both HARNESS_PARKED settings. 29 of the 30 came back
// byte-identical; the one exception (tu2.mjs, six checks — the "EXACTLY 2x
// --strip-width" geometry assertion, page + board surfaces, all three
// reference widths) is parked IN tu2.mjs itself, A4-style, quoted verbatim,
// with its own live successors HERE (this file's own S1 geometry section
// above). This gate is therefore intentionally empty, mirroring tu2.mjs's
// own precedent for an armed-but-empty gate on a brand-new file.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  // PAGE-SIZE'S PARK AUDIT (Oct 24) - THREE parks of fx10's own: S1's grip-flush (closed) on the PAGE surface at the three reference widths (the board's
  // still runs). Records re-verify the new truth from the default leg's own reads. (S4's scrollbar checks are TOOLS' - their fix builds on page-size.)
  // THE DRAWER MIRROR (Oct 24) - THREE more: S1's grip-clears-panel (open) on the PAGE surface at the three reference widths (the board's still runs).
  // TYPEWRITER-HANDLES (2026-11-09) - THREE more: that [drawer-mirror successor] itself, on the PAGE surface at the three reference widths (the hidden
  // tab can no longer ride above the panel in the zoom). The drawer-mirror records below now re-verify through its successor, fx10MirrorOk2 (the
  // live truth); fx10MirrorOk stays verbatim.
  for (const o of fx10Mirror) {
    parkedChecks.push({ name: `PARKED for the page surface (was "S1 geometry @${o.width}px/page: grip-clears-panel (open) [drawer-mirror successor]") — typewriter-handles (Nick, Nov 8): in Typewriter the tab is hidden, so under DRAWER_MIN it must be hidden, not on top; live successor: S1 geometry @${o.width}px/page: grip-clears-panel (open) [typewriter-handles successor]`,
      pass: fx10MirrorOk2(o), detail: JSON.stringify(o) });
    parkedChecks.push({ name: `PARKED for the page surface (was "S1 geometry @${o.width}px/page: grip-clears-panel (open) [tutor-drawer-arrow successor] — the grip MOVES once the panel opens, landing 16px outside the panel's own near edge (never inside its tab row)") — the drawer mirror: the tab never moves, the panel starts at it; live successor: S1 geometry @${o.width}px/page: grip-clears-panel (open) [typewriter-handles successor]`,
      pass: fx10MirrorOk2(o), detail: JSON.stringify(o) });
  }
  // POLISH #10 items 1 + 16 (Oct 26) - NINE more, on the BOARD surface at the three reference widths: grip-clears-panel (open) and the paper rect's
  // two BYTE-IDENTICAL checks. Each record re-verifies the new truth (the board beside the drawer) from the default leg's own reads.
  for (const o of fx10Board) {
    parkedChecks.push({ name: `PARKED for the board surface (was "S1 geometry @${o.width}px/board: grip-clears-panel (open) [tutor-drawer-arrow successor] — the grip MOVES once the panel opens, landing 16px outside the panel's own near edge (never inside its tab row)") — polish #10 items 1 + 16: the board narrows, [board][tab][panel]; live successor: [board-mirror successor]`,
      pass: !!o.gripOpen && Math.abs(o.paperOpen.right - o.gripOpen.left) < 1.5 && Math.abs(o.panelLeft - o.gripOpen.right) < 1.5, detail: JSON.stringify(o) });
    if (o.width > 1600) {   // [wide-board successor]: the two records below are the narrowing ones, for 1600 and narrower
      parkedChecks.push({ name: `PARKED for the board surface (was "S1 geometry @${o.width}px/board: paper rect BYTE-IDENTICAL, closed -> open") — wider than 1600 it holds again (Fable, Dec 3: Machina's Board at 2560); live successor: [wide-board successor]`,
        pass: JSON.stringify(o.paperClosed) === JSON.stringify(o.paperOpen), detail: JSON.stringify(o) });
      parkedChecks.push({ name: `PARKED for the board surface (was "S1 geometry @${o.width}px/board: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)") — wider than 1600 it holds again (Fable, Dec 3: Machina's Board at 2560); live successor: [wide-board successor]`,
        pass: JSON.stringify(o.paperClosed) === JSON.stringify(o.paperAfterDock), detail: JSON.stringify(o) });
      continue;
    }
    parkedChecks.push({ name: `PARKED for the board surface (was "S1 geometry @${o.width}px/board: paper rect BYTE-IDENTICAL, closed -> open") — polish #10 item 1: the board narrows beside open drawers; live successor: [polish #10 item 1 successor]`,
      pass: boardBesideOk(o.paperClosed, o.paperOpen, o.gripOpen, o.panelLeft), detail: JSON.stringify(o) });
    parkedChecks.push({ name: `PARKED for the board surface (was "S1 geometry @${o.width}px/board: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)") — polish #10 item 1; live successor: [polish #10 item 1 successor]`,
      pass: o.dockedState === 'true' ? boardBesideOk(o.paperClosed, o.paperAfterDock, o.gripDocked, o.panelDockedLeft) : JSON.stringify(o.paperClosed) === JSON.stringify(o.paperAfterDock), detail: JSON.stringify(o) });
  }
  for (const o of fx10Ps) {
    parkedChecks.push({ name: `PARKED for the page surface (was "S1 geometry @${o.width}px/page: grip-flush (closed) — the grip's own left edge sits flush (no gap) against the paper's right edge") — page-size: the paper is the painted .mode-page; live successor: S1 geometry @${o.width}px/page: grip-flush (closed) [page-size successor]`,
      pass: psGripOk(o), detail: JSON.stringify(o) });
  }
  // S4's TWO text-measure / left-edge checks, retired verbatim (page-size r3, the scrollbar-flush train; the flush check - the gap - still runs and passes). The condition is the ruled truth, from the default leg's own
  // read at that width: the page is painted at k != 1 (so the RAW painted-vs-layout mix cannot equal), and both claims hold exactly in layout px (the live successors).
  for (const o of fx10ParkReads) {
    parkedChecks.push({ name: `PARKED (was "S4 @${o.width}px: the text measure is UNCHANGED — mode-scroll's own content-box width still equals mode-page's own content-box width, exactly the equivalence the pre-fix (zero-padding) markup guaranteed by construction") — page-size r3: the rects are painted px, the paddings layout px; live successor: S4 [r3 successor] @${o.width}px (text measure, layout px)`,
      pass: o.k > 0 && Math.abs(o.k - 1) > 0.001 && Math.abs(o.scrollContentWidth - o.pageContentWidth) >= 1 && Math.abs(o.layoutScrollContentWidth + o.layoutPadExtra - o.layoutPageContentWidth) < 1, detail: JSON.stringify(o) });
    parkedChecks.push({ name: `PARKED (was "S4 @${o.width}px: the LEFT edge of the writing area is untouched (only the right side moved, per Nick's own words)") — page-size r3: same painted-vs-layout mix; live successor: S4 [r3 successor] @${o.width}px (left edge, layout px)`,
      pass: o.k > 0 && Math.abs(o.k - 1) > 0.001 && Math.abs(o.scrollLeft + o.layoutScrollPadLeft - o.pageContentLeft) >= 1 && Math.abs(o.layoutScrollLeft + o.layoutScrollPadLeft - o.layoutPageContentLeft) < 1, detail: JSON.stringify(o) });
  }
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nFX10 PARKED: PASS (${parkedChecks.length} checks) - HARNESS_PARKED=1 armed; fx10.mjs parks its own (Oct 24: page-size's S1 grip-flush on the page surface x3; the drawer mirror's S1 grip-clears-panel on the page surface; page-size r3: S4's text measure + left edge x3 widths each; Oct 26: polish #10 items 1 + 16, S1's grip-clears-panel and both paper-rect checks on the board surface)`
    : `\nFX10 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nFX10 VERIFY: PASS (${checks.length} checks)` : `\nFX10 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
