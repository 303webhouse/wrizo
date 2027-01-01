// FX7 — the Second Sitting's Fixable Bugs (docs/wrizo-alpha/fx7-second-
// sitting-fixes-brief.md). A committed CDP verification scenario (per this
// project's own "harness scenarios persist" convention), modeled on
// fx6.mjs's own structure — freshDesk/freshProsePage/freshBoard/
// openPageCategory/openSliver below are the same shape those files already
// established, copied verbatim per this project's own standing instruction
// not to re-derive them.
// Run: node scripts/harness/fx7.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// Covers the brief's own S1-S9 list: the screenplay/script page's own
// framed geometry (paper centered, sliver+Tutor both flush, both reference
// widths + the 1100 floor + a wide 2200px check past --frame-max) (S1);
// Bold/Italic + the ink-tool placeholder on Free Write's own rail, with a
// live re-proof that forward-lock's strike-never-erase deletion discipline
// stays untouched (S2); the cascade's own submenu sitting flush against the
// strip, zero gap, at every width including past --frame-max (S3); the
// systemic scrollbar restyle (S4); the four deck-card interaction bugs,
// root-caused against BOTH a deck-dealt card AND an ordinary board card,
// through genuinely trusted CDP pointer/click events (S5-S8); the deck
// wizard's own routing — which door Nick actually reached (S9).
import { openDoorFor } from './presets-b/board-door.mjs';
import { withHarness } from '../runtime-verify.mjs';
import { assertHittable } from '../trusted-point.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const fx7ParkReads = {};   // the default leg's own S4 read, for the parked record at the foot (scrollbar-flush item 3)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const LAPTOP_W = 1280;
const WIDE_W = 2200;
const FLOOR_W = 1100;

const freshDesk = async (app, width = 1400, height = 900) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};

const freshProsePage = async (app, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(250);
};

const freshScriptPage = async (app, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"screenplay\"]')", { label: 'CreateProject picker (screenplay)' });
  await app.evalJs("document.querySelector('[data-kind=\"screenplay\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.script-sheet')", { label: 'ScriptEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(250);
};

const freshBoard = async (app, boardId, boxes, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.evalJs(`(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: ${JSON.stringify(boardId)}, text: 'FX7 Board', pageType: 'board', boxes: ${JSON.stringify(boxes)}, createdAt: now, origin: null });
  })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(boardId)}`);
  await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'board framed' });
  await sleep(300);
  await app.emulateDpr(1, width, height);
};

// ab3.mjs's own openPageCategory helper, copied verbatim: index 1 in the
// strip is the Page category (SECTION_A: journal[0]; SECTION_B: page[1],
// plan[2]). IDEMPOTENT (checks first) — a second call on an already-open
// Page category would otherwise TOGGLE IT CLOSED (Cascade.tsx's own
// same-category-click-closes rule).
const openPageCategory = async (app) => {
  await app.waitFor("document.querySelectorAll('.wz-strip-item').length === 7", { label: 'cascade strip mounted (openPageCategory)' });
  const alreadyOpen = await app.evalJs("!!document.querySelector('.wz-pageface-title')");
  if (alreadyOpen) return;
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=page]').click()");
  await app.waitFor("!!document.querySelector('.wz-pageface-title')", { label: 'Page category open (openPageCategory)' });
};

const openSliver = (app) => app.evalJs("document.querySelector('.wz-sliver-grip')?.click()");

// A GENERIC rect-reader (toJSON — DOMRect doesn't survive CDP's
// returnByValue serialization otherwise).
const rectOf = (app, sel) => app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); return el ? el.getBoundingClientRect().toJSON() : null; })()`);

// A genuinely trusted single click (mouseDown + mouseUp, real CDP Input
// events) at a fixed point — the S5-S8 shared discipline's own baseline
// gesture, distinct from a double-click.
// ITEM 151 (Shape A) -- clickAt takes a bare COORDINATE, not a selector,
// so it cannot verify the point still belongs to whatever the caller
// meant -- only that the point is not empty space. Weaker than
// trustedDispatch, still real: 'the click simply hits empty space, and
// nothing reports it' is exactly this shape.
const clickAt = async (app, x, y) => {
  await assertHittable(app, x, y, `clickAt(${x}, ${y})`);
  await app.mouseDown(x, y); await sleep(30); await app.mouseUp(x, y);
};

// S5-S9 — reaches an ACTUAL dealt board through B3's own real door
// (CreateProject.tsx's "Start from a deck…" -> DeckWizard -> Character
// Study, two-character answer — the SAME live path Nick himself walked),
// never a manually-seeded boxes array — the brief's own "an ACTUAL dealt
// card, not a manually-created one" instruction, since materializeDeck's
// own layout/overlap behavior is specifically what's under test.
const dealtBoard = async (app, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('button')", { label: 'CreateProject picker (deck door)' });
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await app.click('Start from a deck…');
  await app.click('Start from deck…');
  await sleep(200);
  // PRESETS-B, Dec 4: a Board's picker stands as doors (Fable, Dec 4, 5:05 pm), so a card is there only once its door is open. The former wait, verbatim:
  //>await app.waitFor("!!document.querySelector('[data-deck-id=\"character-study\"]')", { label: 'deck library open' });
  await app.waitFor("!!document.querySelector('.wz-bp [data-door]')", { label: 'deck library open' });
  await app.evalJs(openDoorFor('character-study'));
  await app.evalJs("document.querySelector('[data-deck-id=\"character-study\"]').click()");
  await sleep(200);
  await app.waitFor("document.querySelectorAll('.deck-wizard-option-btn').length > 0", { label: 'deck question open' });
  await app.evalJs("document.querySelectorAll('.deck-wizard-option-btn')[0].click()"); // 'two' characters
  await sleep(400);
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'dealt board mounted' });
  await sleep(400);
  await app.emulateDpr(1, width, height);
};

await withHarness(async (app) => {
  // ==========================================================================
  // S1 — the screenplay/script page's own framed geometry, thorough review.
  // Root-caused live (index.css's own FX7 S1 comment on `.desk-frame-stage >
  // .desk-frame-scroll-cap` has the full derivation): FX3's own
  // `flex:1 1 auto` made the SCROLL-CAP (not `.mode-pagecol`) the flex item
  // that filled the stage's full main-axis width, so the paper rendered
  // flush against the scroll-cap's own left edge instead of centered within
  // it — exactly Nick's "way too small, and not centered" verdict, and
  // exactly why the sliver/tutor anchors (whose own CSS math assumes a
  // centered paper) then "float away from the page." A genuine FX3
  // regression, not a TU1 two-anchor wiring defect — ScriptEditor.tsx
  // already passes BOTH DeskFrame overlay anchors (sliver AND tutor)
  // correctly; confirmed by measuring the mounted page's own rects below,
  // not by reasoning on the CSS alone.
  // ==========================================================================
  for (const w of [FLOOR_W, LAPTOP_W, WIDE_W]) {
    await freshScriptPage(app, w, 900);
    const [stage, pagecol, sliverAnchor, tutorAnchor] = await Promise.all(
      ['.desk-frame-stage', '.mode-pagecol', '.desk-frame-sliver-anchor', '.desk-frame-tutor-anchor'].map(s => rectOf(app, s)),
    );
    const stageCx = stage.left + stage.width / 2;
    const pagecolCx = pagecol.left + pagecol.width / 2;
    ok(`S1 @${w}px: the script paper (.mode-pagecol) is genuinely centered in the stage — |center delta| < 1px`,
      Math.abs(stageCx - pagecolCx) < 1, JSON.stringify({ stageCx, pagecolCx }));
    ok(`S1 @${w}px: the paper never overflows the stage on either side (both reference widths + the 1100 floor)`,
      pagecol.left >= stage.left - 0.5 && pagecol.right <= stage.right + 0.5,
      JSON.stringify({ stage, pagecol }));
    // The sliver anchor's own right edge rides the paper's own left edge
    // (FX2 S1's law, mirrored verbatim from the prose surface); the tutor
    // anchor's own left edge rides the paper's own right edge (TU1 S2) —
    // both anchors flush to the NOW-correctly-centered paper, confirming
    // ScriptEditor.tsx genuinely uses BOTH DeskFrame overlay anchors, not
    // just one, and that neither "floats away" from the paper anymore.
    // SC1 S4 (2026-07-24) — the ORIGINAL check's 30px tolerance is SUPERSEDED
    // and parked verbatim in this file's own PARKED section (added by SC1).
    // The LAW is unchanged and is what this successor asserts: persistent
    // chrome may dip into the paper's own margin but never into its text
    // measure (FX2 S1's clearance law). What changed is the arithmetic
    // feeding it. A screenplay page is 8.5in wide, so at the 1100px floor and
    // the 1280px reference there is less stage margin either side than
    // prose's narrower paper left, `--sliver-margin` shrinks, and
    // `--sliver-overflow` therefore rises to its documented ceiling —
    // `--sliver-paper-pad`, 38px — where prose's roomier layout kept it at 0.
    // 38 > 30, so the old numeric fence fails on a dip that is exactly the
    // one the CSS is specified to allow. Asserting the ceiling itself (and
    // the text measure it protects) is both stricter and honest: the script
    // page's left margin is 1.5in = 144px, so a 38px dip clears the writer's
    // first character by more than 100px.
    const scriptTextLeft = await app.evalJs(`(() => {
      const sh = document.querySelector('.script-sheet');
      return sh.getBoundingClientRect().left + parseFloat(getComputedStyle(sh).paddingLeft);
    })()`);
    const dip = sliverAnchor.right - pagecol.left;
    ok(`SC1 S4 @${w}px (was "S1: the sliver anchor's right edge is flush against the paper's left edge, within 30px"): the anchor rides the paper's edge, dipping no further than the documented 38px pad ceiling and NEVER into the text measure`,
      dip <= 38.5 && sliverAnchor.right <= scriptTextLeft,
      JSON.stringify({ sliverAnchorRight: sliverAnchor.right, pagecolLeft: pagecol.left, dip, scriptTextLeft }));
    ok(`S1 @${w}px: the Tutor's own grip anchor is flush against the paper's own right edge (within the documented paper-padding dip)`,
      Math.abs(tutorAnchor.left - pagecol.right) <= 30, JSON.stringify({ tutorAnchorLeft: tutorAnchor.left, pagecolRight: pagecol.right }));
  }
  // Legacy (<1100px) stays byte-identical — DeskFrame never mounts there at
  // all (the same AB1 gate every other framed surface obeys), so the
  // script page's pre-AB1 markup (maxWidth:'60ch' inline, no .mode-pagecol)
  // is untouched by this fix; a plain mount-shape check confirms the
  // legacy branch, not the framed one, is what's live below the gate.
  // PARKED - SUPERSEDED (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am: the narrow look lives below 640 now). As it stood:
  //> await freshDesk(app, 900, 900);
  await freshDesk(app, 600, 900);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"screenplay\"]')", { label: 'CreateProject picker (screenplay, legacy)' });
  await app.evalJs("document.querySelector('[data-kind=\"screenplay\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.script-sheet')", { label: 'ScriptEditor mounted, legacy' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(250);
  const legacyShape = await app.evalJs(`(() => ({
    hasDeskFrame: !!document.querySelector('.desk-frame'),
    hasModePagecol: !!document.querySelector('.mode-pagecol'),
    hasScriptPage: !!document.querySelector('.script-page'),
  }))()`);
  ok('S1: legacy (<1100px) stays byte-identical — no DeskFrame, no .mode-pagecol, the exact pre-AB1 .script-page markup',
    !legacyShape.hasDeskFrame && !legacyShape.hasModePagecol && legacyShape.hasScriptPage, JSON.stringify(legacyShape));

  // ==========================================================================
  // S2 — Free Write's own tool rail: Bold/Italic (reusing draftFormat.ts's
  // own FORMAT_MARK convention, not a second mechanism) + the ink-tool
  // placeholder (Journal's own toggle/icon shape, mirrored — disclosed
  // inert). Root-caused live (not merely built-then-assumed): the first
  // implementation used document.execCommand('insertText', ...) — this
  // codebase's own established programmatic-contenteditable-edit technique
  // — but that turned out NOT to reliably fire a `beforeinput` event this
  // editor's own journal-mode listener could intercept in this harness's
  // own Chromium build, silently bypassing the Run model and DROPPING the
  // inserted marker the moment a real keystroke's own re-render landed
  // (reproduced directly below, PARKED as its own disclosed regression
  // proof — see the PARKED section at the foot of this file). Fixed via
  // ForwardOnlyEditor's own new `insertMarkerRef` escape hatch instead
  // (calls the SAME `handleInput` a real keystroke calls).
  // ==========================================================================
  await freshProsePage(app, LAPTOP_W, 900);
  // A fresh manuscript chapter opens in Free Write (mode='journal') by
  // default — no mode click needed.
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'Free Write fixture' });
  await openSliver(app);
  await sleep(200);
  const railSections = await app.evalJs("[...document.querySelectorAll('.wz-sliver-h')].map(h => h.textContent)");
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 1
  ok('S2 [ITEM 121 I6 / R15 successor]: Free Write’s own rail carries NO Styling section at all - the zone R1 created and R15 retired, gone by ABSENCE rather than by a disabled mount (what the analog page cannot do, the chrome does not offer)',
    !railSections.includes('Styling'), JSON.stringify(railSections));
  const inkToolShape = await app.evalJs(`(() => {
    const btn = document.querySelector('.wz-sliver-ink-tool-toggle');
    return btn ? { present: true, disabled: btn.disabled, ariaDisabled: btn.getAttribute('aria-disabled') } : { present: false };
  })()`);
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 2
  ok('S2 [R2+G3 successor]: Free Writes rail carries NO ink-tool placeholder - absent, not disabled',
    inkToolShape.present === false, JSON.stringify(inkToolShape));

  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Hello world');
  await sleep(200);
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 3
  const freeWriteFormatGone = await app.evalJs(`({
    zone: document.querySelectorAll('.wz-sliver-format').length,
    buttons: document.querySelectorAll('.wz-sliver-format .mode-tbtn').length,
    disabled: document.querySelectorAll('.wz-sliver-body [disabled], .wz-sliver-body [aria-disabled="true"]').length,
  })`);
  ok('S2 [ITEM 121 I6 / R15 successor]: with STYLING retired, Free Write’s rail has NO format zone and NO format buttons - and nothing in its drawer is disabled or aria-disabled either, so the removal is absence throughout rather than a greyed door',
    freeWriteFormatGone.zone === 0 && freeWriteFormatGone.buttons === 0 && freeWriteFormatGone.disabled === 0,
    JSON.stringify(freeWriteFormatGone));

  // Forward-lock's own deletion discipline, re-verified live in this same
  // pass (S2's own "verify, don't assume" instruction): a real Backspace
  // after all this rail-driven insertion still STRIKES (never erases) —
  // the marker insertion never touched handleBackspace/eraseTail/
  // strikeStep at all.
  const beforeBackspace = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  await app.key('Backspace');
  await sleep(150);
  const afterBackspace = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  const struckPresent = await app.evalJs("!!document.querySelector('.forward-only-editor .fo-struck')");
  ok('S2: forward-lock\'s deletion discipline is UNTOUCHED by the rail-driven marker insertion — a real Backspace still STRIKES (struck span present, text unchanged), never erases',
  // ITEM 121 I6 - RE-POINTED, NOT PARKED. This claim is about FORWARD-LOCK’s
  // deletion discipline, which item 121 does not touch. It compared against
  // `italicText` only because the parked bracket drive above happened to be
  // what last wrote the text; it now compares against the text as it stood
  // immediately before the Backspace, which is what the claim always meant
  // and is if anything the tighter reading. Still proven live, on real text.
    afterBackspace === beforeBackspace && struckPresent === true, JSON.stringify({ beforeBackspace, afterBackspace, struckPresent }));

  // Journal's OWN sliver regression [PARKED WHOLE — FX14 S2] -----------------
  // Asserted the TRUE Journal surface's OWN sliver is untouched by the opt-in
  // Format/ink-tool-placeholder this ticket adds to PageEditor's sliver — no
  // Format section, no .wz-sliver-ink-tool-toggle leaked in, and JournalEntry's own
  // REAL on-sheet pen/eraser .ink-tool-toggle still present. FX14 S2 unroutes the
  // JournalEntry surface (/journal/:id -> /page/:id redirect, App.tsx's
  // JournalIdRedirect), so .entry-edit / .ink-tool-toggle never mount — and this
  // check is NOT re-pointable: re-pointing to THE Page would INVERT every clause
  // (PageEditor's sliver SHOULD carry Format + the ink-tool placeholder and has NO
  // on-sheet .ink-tool-toggle). PARKED (A4) as FALSIFIED. SV6, quoted: "Journal
  // Pages no longer exist. The Journal is now just a board that contains certain
  // pages." Successor: PageEditor's sliver Format/ink-tool-placeholder is proven
  // POSITIVELY above in this same S2 block; the Journal's own on-sheet ink tool
  // retires to J7's behavior-parity census. Original, byte-for-byte:
  //   PARKED (was "S2 regression: the TRUE Journal surface's own sliver is untouched — no Format section, no ink-tool placeholder leaked in, and its own REAL on-sheet pen/eraser toggle is still present")

  // ==========================================================================
  // S3 — the cascade's own submenus, flush against the strip. Root-caused
  // live (index.css's own FX7 S3 comment on `.desk-frame-cascade-anchor`
  // has the full derivation): FX5 S10 pulled the strip clean out of the
  // grid's own flow (position:absolute, pinned to the screen's own left
  // edge) but this anchor's own `left:0` was never updated to match — it
  // stayed relative to the STAGE's own left edge, which (post-S10) no
  // longer coincides with the strip's own right edge at all. Measured, not
  // guessed: before the fix, the panel actually OVERLAPPED the strip by
  // ~44-68px (occluding its own icons) at ordinary widths, and drifted to
  // a ~228px gap past the --frame-max seam — both symptoms of the SAME
  // "left:0 no longer means what it used to" defect, not two separate bugs.
  // ==========================================================================
  for (const w of [FLOOR_W, LAPTOP_W, WIDE_W]) {
    await freshProsePage(app, w, 900);
    await openPageCategory(app);
    await sleep(450);   // DRIVER (TOOLS #10 item 8): the rail pop-outs now slide in over --drawer-dur (200 ms); the flush / no-overlap law is a REST-state law, so it is measured after the entry has settled (was 150 ms, mid-slide)
    const [strip, panel] = await Promise.all([rectOf(app, '.desk-frame-strip'), rectOf(app, '.wz-cascade-panel')]);
    const frameGap = await app.evalJs("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame-gap'))");
    const gap = panel.left - strip.right;
    // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 4
    ok(`S3 @${w}px [R10.i successor]: the cascade drawer sits FLUSH ON the strip — zero gap, the --frame-gap term retired from .desk-frame-cascade-anchor`,
      Math.abs(gap) < 0.6, JSON.stringify({ gap, retiredFrameGap: frameGap, strip, panel }));
    // Overlap tolerance is a HALF PIXEL, not zero: the anchor's `left` is a
    // calc() over --strip-width/--frame-host-pad-x and lands on a subpixel
    // boundary at some widths (measured -0.015625px at 1280 — 1/64th of a
    // pixel, invisible, and not an overlap in any meaningful sense). An
    // exact `>=` here would red the suite on a rounding artifact.
    ok(`S3 @${w}px [R10.i successor]: no meaningful overlap — the drawer's left edge never crosses the strip's right edge beyond a subpixel rounding artifact`,
      panel.left >= strip.right - 0.5, JSON.stringify({ panelLeft: panel.left, stripRight: strip.right, delta: panel.left - strip.right }));
  }
  // The Plan category's own survey (layer 3, a DIFFERENT cascade panel
  // component) rides the SAME anchor — one fix, both layers, confirmed
  // live rather than assumed from "they share a CSS rule" alone.
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=page]').click()"); // close Page
  await sleep(150);
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=plan]').click()"); // open Plan
  await app.waitFor("!!document.querySelector('.wz-cascade-panel')", { label: 'Plan panel open (S3 survey check)' });
  await sleep(450);   // DRIVER (TOOLS #10 item 8): the rail pop-outs now slide in over --drawer-dur (200 ms); the flush / no-overlap law is a REST-state law, so it is measured after the entry has settled (was 150 ms, mid-slide)
  const [stripForSurvey, planPanel] = await Promise.all([rectOf(app, '.desk-frame-strip'), rectOf(app, '.wz-cascade-panel')]);
  const frameGapNow = await app.evalJs("parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--frame-gap'))");
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 5
  ok('S3 [R10.i successor]: the Plan category\'s own panel (a distinct cascade tenant) is ALSO flush ON the strip — the zero-gap law lives on the shared anchor, not a one-off per-panel patch',
    Math.abs(planPanel.left - stripForSurvey.right) < 0.6,
    JSON.stringify({ planPanel, stripForSurvey, retiredFrameGap: frameGapNow }));

  // ==========================================================================
  // S4 — the systemic theme-aware scrollbar restyle. Extends the Plateau
  // board-canvas treatment (FX5 S3(a), `.board-canvas-wrap`) app-wide via a
  // single `*` rule (found live, not assumed, that `scrollbar-width` did
  // NOT actually inherit from a `:root`-only declaration in this project's
  // own Chromium build — `*` sidesteps that quirk entirely), plus a scoped
  // paper-toned override for the three light-surface scroll regions
  // (.mode-scroll/.desk-frame-scroll-cap/.board-text) so the thumb reads
  // legibly against the LIGHT paper rather than inheriting dark-chrome
  // tokens tuned for the desk ground.
  // ==========================================================================
  await freshProsePage(app, LAPTOP_W, 900);
  await app.click('Draft');
  await sleep(200);
  const modeScrollStyle = await app.evalJs(`(() => {
    const cs = getComputedStyle(document.querySelector('.mode-scroll'));
    return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, thumb: getComputedStyle(document.querySelector('.mode-scroll'), '::-webkit-scrollbar-thumb').backgroundColor };
  })()`);
  const inkOnPaperLow = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--ink-on-paper-low').trim()");
  // ORIGINAL (this file's own live S4 check, pre item 3): ok('S4: the page/script editor content area (.mode-scroll — used to hide its scrollbar ENTIRELY) now carries
  // the minimal, THIN, paper-toned treatment instead of the bulky OS default', modeScrollStyle.scrollbarWidth === 'thin' && modeScrollStyle.scrollbarColor.includes('rgba(0, 0, 0, 0)'), ...);
  // SUPERSEDED (scrollbar-flush item 3, Fable Oct 23, reading A): on the framed PROSE page the bar is the one scoped webkit exception (index.css, inside @supports selector(::-webkit-scrollbar)) - its
  // layout width is 10px / the page-size scale so the transform paints it at 10px - so scrollbar-width / scrollbar-color resolve to 'auto' there and the paper-toned thumb is the pseudo-element's own
  // style. The treatment itself (thin, paper-toned, minimal) is unchanged. Quoted verbatim in this file's PARKED record at the foot; the live successor is the check below.
  fx7ParkReads.modeScroll = modeScrollStyle;
  ok('S4 [item 3 successor]: the page/script editor content area (.mode-scroll) carries the minimal, THIN, paper-toned treatment - on the framed prose page that is the exception\'s webkit bar (scrollbar-width resolves to auto) with a paper-toned thumb (--ink-on-paper-low)',
    modeScrollStyle.scrollbarWidth === 'auto' && !!inkOnPaperLow && modeScrollStyle.thumb.includes(`rgb(${[1, 3, 5].map((i) => parseInt(inkOnPaperLow.replace('#', '').slice(i - 1, i + 1), 16)).join(', ')})`),
    JSON.stringify({ modeScrollStyle, inkOnPaperLow }));

  await openPageCategory(app);
  await sleep(150);
  const cascadePanelStyle = await app.evalJs(`(() => {
    const cs = getComputedStyle(document.querySelector('.wz-cascade-panel'));
    return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, thumb: getComputedStyle(document.querySelector('.wz-cascade-panel'), '::-webkit-scrollbar-thumb').backgroundColor };   // thumb: #128
  })()`);
  const inkBorderStrong = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--ink-border-strong').trim()");
  // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), both properties compute to auto, and the theme colour rides --wz-sb-thumb into the pseudo-element (02-scrollbars.css)). Verbatim (its record is in the PARKED block at the foot):
  //   ok('S4: a cascade panel (explicitly named in the brief) carries the minimal thin scrollbar, themed via the dark-chrome token pair (--ink-border-strong)',
  //   cascadePanelStyle.scrollbarWidth === 'thin', JSON.stringify({ cascadePanelStyle, inkBorderStrong }));
  fx7ParkReads.cascade = { ...cascadePanelStyle, inkBorderStrong };
  ok('S4-B [#128]: a cascade panel (explicitly named in the brief) carries the minimal scrollbar, drawn by ::-webkit-scrollbar (scrollbar-width and -color auto: no arrows), its thumb the dark-chrome token (--ink-border-strong)',
    cascadePanelStyle.scrollbarWidth === 'auto' && cascadePanelStyle.scrollbarColor === 'auto' && !!inkBorderStrong && (cascadePanelStyle.thumb || '').includes(hexToRgbFragment(inkBorderStrong)), JSON.stringify({ cascadePanelStyle, inkBorderStrong }));

  await openSliver(app);
  await sleep(150);
  const sliverPanelStyle = await app.evalJs("getComputedStyle(document.querySelector('.wz-sliver-panel')).scrollbarWidth");
  const sliverPanel128 = await app.evalJs(`(() => { const cs = getComputedStyle(document.querySelector('.wz-sliver-panel')); return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, thumb: getComputedStyle(document.querySelector('.wz-sliver-panel'), '::-webkit-scrollbar-thumb').backgroundColor }; })()`);   // #128
  // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), both properties compute to auto, and the theme colour rides --wz-sb-thumb into the pseudo-element (02-scrollbars.css)). Verbatim (its record is in the PARKED block at the foot):
  //   ok('S4: the sliver panel ALSO carries the minimal thin scrollbar — the systemic default reaches it with no per-class opt-in needed',
  //   sliverPanelStyle === 'thin', sliverPanelStyle);
  fx7ParkReads.sliver = { ...sliverPanel128, inkBorderStrong };
  // SUPERSEDED (before its first green; run 45473167217): S4-B's colour premise was mine, not the original's - the sliver panel's thumb is its theme's own
  // (Arbor's text-low at 28%, arbor-v2.css's drawer rule), never the systemic default; the original asserted only `thin`. S4-C keeps what the original said:
  // the minimal bar reaches the panel with no per-class opt-in - drawn by ::-webkit-scrollbar (no arrows), its thumb a real colour. S4-B, verbatim:
  //   ok('S4-B [#128]: the sliver panel ALSO carries the minimal scrollbar, drawn by ::-webkit-scrollbar (no arrows), its thumb the systemic default (--ink-border-strong) - it reaches it with no per-class opt-in needed',
  //   sliverPanel128.scrollbarWidth === 'auto' && sliverPanel128.scrollbarColor === 'auto' && (sliverPanel128.thumb || '').includes(hexToRgbFragment(inkBorderStrong)), JSON.stringify(sliverPanel128));
  ok('S4-C [#128]: the sliver panel ALSO carries the minimal scrollbar, drawn by ::-webkit-scrollbar (scrollbar-width and -color auto: no arrows), its thumb a real colour - it reaches it with no per-class opt-in needed',
    ((x) => x.scrollbarWidth === 'auto' && x.scrollbarColor === 'auto' && /^(rgb|color\()/.test(x.thumb || '') && !/rgba\(0, 0, 0, 0\)|\/ 0\)$/.test(x.thumb || ''))(sliverPanel128), JSON.stringify(sliverPanel128));

  // Theme-awareness: switching to Flux re-resolves the SAME custom
  // properties to Flux's own values, live, no separate scrollbar rule
  // needed per theme.
  await app.evalJs("document.documentElement.setAttribute('data-theme','flux')");
  await sleep(100);
  // DRIVER RE-POINTED (item 83 errata E1, 2026-08-28) — the ASSERTION below
  // is untouched; only the fixture that reaches its subject changed, and the
  // reason is worth recording because the fixture was relying on a DEFECT.
  //
  // This block opens the cascade (measured above), then opens the SLIVER,
  // then came back here to read `.wz-cascade-panel` again. That only ever
  // worked because the two-drawer law was silently broken: opening the sliver
  // by its own path never announced itself, so the cascade was never
  // displaced and both stood at LAPTOP_W — a width whose band cannot hold
  // them both. With E1 repaired the law fires correctly, the cascade yields
  // to the sliver as R9/R11 rule, and `querySelector` returned null here
  // (the harness crashed on getComputedStyle(null), NOVERDICT, no false
  // green). Re-opening the category restores the subject this check is
  // actually about — a cascade panel's THEMED SCROLLBAR — which the repair
  // never touched. Nothing is parked: no assertion here was falsified.
  await openPageCategory(app);
  await sleep(200);
  const fluxCascadeColor = await app.evalJs("getComputedStyle(document.querySelector('.wz-cascade-panel')).scrollbarColor");
  const fluxCascadeThumb = await app.evalJs("getComputedStyle(document.querySelector('.wz-cascade-panel'), '::-webkit-scrollbar-thumb').backgroundColor");   // #128
  const fluxInkBorderStrong = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--ink-border-strong').trim()");
  // SUPERSEDED (#128 (Fable, Nov 24 11:28 am: no scrollbar arrows in any theme): in Chromium scrollbar-width / scrollbar-color draw the native bar, whose arrows no CSS hides; every bar is now drawn by ::-webkit-scrollbar (buttons hidden), both properties compute to auto, and the theme colour rides --wz-sb-thumb into the pseudo-element (02-scrollbars.css)). Verbatim (its record is in the PARKED block at the foot):
  //   ok('S4: Flux resolves its OWN scrollbar color (a different --ink-border-strong value) with zero theme-specific scrollbar CSS of its own — genuinely "consistent with the colors and mood of each unique theme"',
  //   fluxInkBorderStrong !== inkBorderStrong && fluxCascadeColor.includes(hexToRgbFragment(fluxInkBorderStrong)),
  //   JSON.stringify({ fluxInkBorderStrong, inkBorderStrong, fluxCascadeColor }));
  fx7ParkReads.flux = { fluxInkBorderStrong, inkBorderStrong, fluxCascadeColor, fluxCascadeThumb };
  ok('S4-B [#128]: Flux resolves its OWN scrollbar colour (a different --ink-border-strong value) on the ::-webkit-scrollbar thumb, with zero theme-specific scrollbar CSS of its own — genuinely "consistent with the colors and mood of each unique theme"',
    fluxInkBorderStrong !== inkBorderStrong && fluxCascadeColor === 'auto' && (fluxCascadeThumb || '').includes(hexToRgbFragment(fluxInkBorderStrong)),
    JSON.stringify({ fluxInkBorderStrong, inkBorderStrong, fluxCascadeColor, fluxCascadeThumb }));
  await app.evalJs("document.documentElement.removeAttribute('data-theme')");

  // The one deliberate, disclosed exception: `.beat-rail-dots` (a
  // horizontal, edge-fade-masked rail) keeps its own scrollbar fully
  // hidden — never "bulky" to begin with, and the fade mask depends on it
  // staying invisible. Confirmed it still overrides the new systemic
  // default rather than silently losing its own local rule to `*`.
  await freshDesk(app, LAPTOP_W, 900);
  const beatRailPresent = await app.evalJs("!!document.querySelector('.beat-rail-dots')");
  if (beatRailPresent) {
    const beatRailStyle = await app.evalJs("getComputedStyle(document.querySelector('.beat-rail-dots')).scrollbarWidth");
    ok('S4 (disclosed exception): .beat-rail-dots keeps its own local scrollbar-width:none override — the systemic `*` default never wins there (specificity: a class beats a universal selector)',
      beatRailStyle === 'none', beatRailStyle);
  }

  // ==========================================================================
  // S5-S8 — the four deck-card interaction bugs. The shared discipline: B3's
  // own independent review live-tested edit/move/delete via genuinely
  // trusted CDP pointer events and found them working — so each of these is
  // root-caused, not assumed a simple regression. All four turned out to
  // share ONE genuine code regression (not a harness fidelity gap: every
  // check below uses app.doubleClick/mouseDown/mouseUp/mouseMove, isTrusted
  // CDP events, and reproduces on BOTH a real dealt card and a hand-typed
  // one) — FX5 S4(a)'s own "capture the pointer immediately on pointerdown"
  // drag-friction fix (a genuine, still-needed improvement for real drags)
  // has the side effect of retargeting every subsequent mouseup/click/
  // dblclick to `.board-canvas` itself for the REST of that gesture — so any
  // handler reading `e.target` (rather than doing a fresh hit-test) sees the
  // canvas, never the card or control the writer actually pressed. B3's own
  // review most likely exercised move (drag) and delete (a card, once
  // SELECTED — which resolves correctly, since selection reads `e.target`
  // on the FIRST pointerdown, before capture ever engages) — not a genuine
  // native dblclick specifically, which is the one gesture this regression
  // silently breaks.
  // ==========================================================================

  // --- S5: not editable -----------------------------------------------------
  await dealtBoard(app, LAPTOP_W, 900);
  const firstDealt = await app.evalJs(`(() => {
    const el = document.querySelector('.board-box[data-kind="text"]');
    const r = el.getBoundingClientRect();
    return { id: el.dataset.boxId, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + 20) };
  })()`);
  await app.doubleClick(firstDealt.x, firstDealt.y);
  await sleep(300);
  const dealtPopupOpen = await app.evalJs("!!document.querySelector('.board-popup')");
  ok('S5 ROOT-CAUSED: a genuinely trusted double-click on an ACTUAL dealt card (materializeDeck\'s own layout, real "Start from a deck…" door) now opens the edit popup — was a genuine code regression (FX5 S4(a)\'s own immediate-capture-on-pointerdown fix retargeting the native dblclick\'s own e.target to .board-canvas), fixed via document.elementFromPoint in the onDoubleClick handler (the SAME technique this file\'s own finishThreadDrag already used) — not a harness fidelity gap: this is isTrusted:true CDP input throughout',
    dealtPopupOpen, JSON.stringify(firstDealt));
  if (dealtPopupOpen) {
    // SUCCESSOR (FIX, Jan 1: L137, a note's window shows its first line as its name and the rest as its words). The old line:
    //> const popupText = await app.evalJs("document.querySelector('.board-popup-editor')?.innerText");
    const popupText = await app.evalJs("(document.querySelector('.board-popup [data-note-name]')?.value || '') + (document.querySelector('.board-popup-editor')?.innerText || '')");
    ok('S5: the opened popup genuinely shows THIS card\'s own dealt text (title + body, materializeDeck\'s own "title\\nbody" shape), not empty/wrong content',
      typeof popupText === 'string' && popupText.length > 0, popupText);
    await app.evalJs("document.querySelector('.board-popup-done')?.click()");
    await sleep(200);
  }
  // Universality check (S5's own instruction: "determine whether this
  // affects every board card or specifically deck-dealt ones") — an
  // ORDINARY hand-typed card, same defect, same fix, confirming this was
  // never deck-specific at all.
  await freshBoard(app, 'fx7-s5-hand', [
    { id: 'fx7-s5-hand-card', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'Hand Title\nHand body text' },
  ], LAPTOP_W, 900);
  const handRect = await rectOf(app, '[data-box-id="fx7-s5-hand-card"]');
  await app.doubleClick(Math.round(handRect.x + handRect.width / 2), Math.round(handRect.y + handRect.height / 2));
  await sleep(300);
  const handPopupOpen = await app.evalJs("!!document.querySelector('.board-popup')");
  ok('S5 universality: an ORDINARY hand-typed card has the IDENTICAL defect and the IDENTICAL fix — confirms this was never deck-specific (materializeDeck\'s own layout/overlap was a red herring, not the cause)',
    handPopupOpen, String(handPopupOpen));
  if (handPopupOpen) await app.evalJs("document.querySelector('.board-popup-done')?.click()");

  // --- S6: not deletable -----------------------------------------------------
  // Root-caused live: single-click SELECT resolves `e.target` on the FIRST
  // pointerdown (before pointer capture ever engages), so it was NEVER
  // affected by the S5 regression — and the board-action-row's own "Remove"
  // button lives OUTSIDE `.board-canvas` entirely (never captured at all).
  // Confirmed: select-then-Remove already worked correctly, on an ACTUAL
  // dealt card, with no code change needed here — S6 reads as "broken"
  // purely as S5's own downstream symptom (double-click, the obvious first
  // instinct, silently failed; the separate select+Remove path was
  // apparently never discovered). Disclosed plainly, not papered over: this
  // is the one of the four that needed NO fix of its own.
  await dealtBoard(app, LAPTOP_W, 900);
  const toRemove = await app.evalJs(`(() => {
    const el = document.querySelector('.board-box[data-kind="text"]');
    const r = el.getBoundingClientRect();
    return { id: el.dataset.boxId, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + 20) };
  })()`);
  await clickAt(app, toRemove.x, toRemove.y);
  await sleep(200);
  const selectedShape = await app.evalJs(`document.querySelector('[data-box-id="${toRemove.id}"]').dataset.selected`);
  ok('S6 ROOT-CAUSED (not a code defect — S5\'s own downstream symptom, disclosed plainly): a single genuinely trusted click SELECTS a dealt card correctly — selection was never touched by the S5 regression at all',
    selectedShape === 'true', selectedShape);
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 6
  {
  ok('S6 [click-to-create successor]: there is NO Remove button on the board any more (and no action row for an ordinary selected card)', (await app.evalJs("![...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Remove') && !document.querySelector('.board-action-row')")) === true, '');
  const countBefore = await app.evalJs('window.wrizoBoard().length');
  await app.evalJs("window.wrizoAskBeforeDelete.set(false)"); await app.key('Delete'); await sleep(400);
  const stillThere = await app.evalJs(`!!document.querySelector('[data-box-id="${toRemove.id}"]')`);
  const countAfter = await app.evalJs('window.wrizoBoard()?.length');
  ok('S6 [click-to-create successor]: the Delete key genuinely deletes the ACTUAL dealt card (and its own thread, if any)', !stillThere && countAfter < countBefore, JSON.stringify({ stillThere, countBefore, countAfter }));
  }

  // --- S7: resize one-directional --------------------------------------------
  // Root-caused live (step-by-step mid-drag reads, not just start/end):
  // FX4 S4/FX5 S3's own reflow-as-minimum floor (a text box's stored `h`
  // only ever grows to fit content, never shrinks) re-measures on EVERY
  // intermediate box change — including every setBoxes call a resize drag's
  // own onMove fires WHILE STILL HELD. A diagonal drag narrows width at the
  // same time it shrinks height; narrowing can force the SAME text to wrap
  // an extra line, which the reflow-floor effect then immediately re-grows
  // `h` from, mid-drag — fighting the writer's own pointer in real time.
  // Fixed with activeResizeIdRef (BoardEditor.tsx): the reflow-floor effect
  // now stands down for whichever box is ACTIVELY being resized, only
  // reconciling once, cleanly, the instant the drag ends — the content-
  // minimum floor still applies (verified below: an aggressive narrow+tiny-
  // height drag still correctly grows back to fit on release, content never
  // clipped), it just no longer fights every intermediate frame.
  // ---- BUG 32 (TOOLS #12, Fable Oct 30): a dealt deck's rows now FIT their cards, so the Character Study's first row (its prompts need 0.111, not 0.105) carries the rows under it 0.006 lower. The drag below upsizes
  // the FIRST card by 0.19 of the board, which reaches into the row under it; its resize handle then lands over that row's card and the pointer grabs THAT card instead (the handle is not on top). Not a defect of the
  // resize (a card dragged over its neighbours has always been under their z-order): the fixture's choice of card sat on a coincidence of the old lattice (the handle just cleared the row at 0.165).
  // The original two lines are kept VERBATIM below and no longer run; the successor takes the BOTTOM card - nothing under it - on a taller viewport, and every claim S7 makes about the resize is unchanged.
  // await dealtBoard(app, LAPTOP_W, 900);
  // const el = document.querySelector('.board-box[data-kind="text"]');
  await dealtBoard(app, LAPTOP_W, 1500);
  const resizeBox = await app.evalJs(`(() => {
    const el = [...document.querySelectorAll('.board-box[data-kind="text"]')].pop();   // BUG 32 successor: the bottom card
    const r = el.getBoundingClientRect();
    return { id: el.dataset.boxId, x: Math.round(r.x + r.width / 2), y: Math.round(r.y + 20) };
  })()`);
  await clickAt(app, resizeBox.x, resizeBox.y);
  await sleep(200);
  let handle = await rectOf(app, '.board-handle');
  let hx = Math.round(handle.x + handle.width / 2), hy = Math.round(handle.y + handle.height / 2);
  // Upsize first (matches Nick's own "once a card is upsized" wording).
  // ITEM 151 (Shape A) -- verify the drag's START point only.
  await assertHittable(app, hx, hy, '.board-handle (upsize start)');
  await app.mouseDown(hx, hy);
  await sleep(30);
  for (const [dx, dy] of [[50, 35], [110, 80], [180, 130]]) { await app.mouseMove(hx + dx, hy + dy); await sleep(40); }
  await app.mouseUp(hx + 180, hy + 130);
  await sleep(300);
  const afterUpsize = await app.evalJs(`window.wrizoBoard().find(b => b.id === "${resizeBox.id}")`);

  const resizeBox2 = await rectOf(app, `[data-box-id="${resizeBox.id}"]`);
  await clickAt(app, Math.round(resizeBox2.x + resizeBox2.width / 2), Math.round(resizeBox2.y + 15));
  await sleep(200);
  handle = await rectOf(app, '.board-handle');
  hx = Math.round(handle.x + handle.width / 2); hy = Math.round(handle.y + handle.height / 2);
  const trace = [];
  // ITEM 151 (Shape A) -- verify the drag's START point only.
  await assertHittable(app, hx, hy, '.board-handle (downsize start)');
  await app.mouseDown(hx, hy);
  await sleep(30);
  for (const [dx, dy] of [[-20, -15], [-50, -35], [-90, -60], [-140, -95]]) {
    await app.mouseMove(hx + dx, hy + dy);
    await sleep(60);
    const mid = await app.evalJs(`window.wrizoBoard().find(b => b.id === "${resizeBox.id}")`);
    trace.push(mid.h);
  }
  await app.mouseUp(hx - 140, hy - 95);
  await sleep(400);
  const afterDownsize = await app.evalJs(`window.wrizoBoard().find(b => b.id === "${resizeBox.id}")`);
  const monotonic = trace.every((h, i) => i === 0 || h <= trace[i - 1] + 0.0005);
  ok('S7 ROOT-CAUSED: dragging the resize handle to shrink a dealt card is MONOTONIC — height never reverses direction mid-drag (the reflow-floor effect no longer fights the pointer in real time)',
    monotonic, JSON.stringify(trace));
  ok('S7: the card genuinely ends up smaller than after the upsize, in BOTH dimensions — downsize actually works now, matching Nick\'s own DoD ("upsizes then downsizes a card freely")',
    afterDownsize.w < afterUpsize.w && afterDownsize.h < afterUpsize.h, JSON.stringify({ afterUpsize, afterDownsize }));
  // The content-minimum floor STILL applies on release (never regressed to
  // "clip the writer's own words") — an aggressive narrow+tiny-height drag.
  const resizeBox3 = await rectOf(app, `[data-box-id="${resizeBox.id}"]`);
  await clickAt(app, Math.round(resizeBox3.x + resizeBox3.width / 2), Math.round(resizeBox3.y + 15));
  await sleep(200);
  handle = await rectOf(app, '.board-handle');
  hx = Math.round(handle.x + handle.width / 2); hy = Math.round(handle.y + handle.height / 2);
  // ITEM 151 (Shape A) -- verify the drag's START point only.
  await assertHittable(app, hx, hy, '.board-handle (content-floor drag start)');
  await app.mouseDown(hx, hy);
  await sleep(30);
  for (const [dx, dy] of [[-100, -5], [-200, -10], [-280, -15]]) { await app.mouseMove(hx + dx, hy + dy); await sleep(50); }
  await app.mouseUp(hx - 280, hy - 15);
  await sleep(400);
  const faceMetrics = await app.evalJs(`(() => {
    const el = document.querySelector('[data-box-id="${resizeBox.id}"] .board-text');
    return { scrollHeight: el.scrollHeight, clientHeight: el.clientHeight };
  })()`);
  ok('S7 invariant preserved: the content-minimum floor still applies on RELEASE — an aggressive narrow+tiny-height drag never clips the card\'s own text (scrollHeight <= clientHeight)',
    faceMetrics.scrollHeight <= faceMetrics.clientHeight + 3, JSON.stringify(faceMetrics));

  // --- S8: layer-arrangement (z-order) not working ---------------------------
  // Root-caused live (the SAME event-retargeting regression as S5): the
  // layer-toggle button's own onMouseDown{stopPropagation} fires on the
  // MOUSEDOWN compatibility event — too late, since .board-canvas's own
  // NATIVE pointerdown listener (which sets capture) always runs first and
  // never special-cased this control. Confirmed live: pointerdown/mousedown
  // correctly targeted .board-layer-toggle, but mouseup/click BOTH
  // retargeted to .board-canvas — z never changed. Fixed with an early
  // return in onDown (mirrors the EXISTING .board-pin-grab/.board-handle
  // pattern already in that same function) so a press on the toggle never
  // starts a canvas-level drag/capture at all.
  await freshBoard(app, 'fx7-s8-board', [
    { id: 'fx7-s8-card-1', kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text: 'Card One\nBody one' },
    { id: 'fx7-s8-card-2', kind: 'text', x: 0.15, y: 0.13, w: 0.3, h: 0.1, z: 2, text: 'Card Two overlapping\nBody two' },
  ], LAPTOP_W, 900);
  const c2 = await rectOf(app, '[data-box-id="fx7-s8-card-2"]');
  await clickAt(app, Math.round(c2.x + c2.width / 2), Math.round(c2.y + 15));
  await sleep(200);
  const toggleShape = await app.evalJs(`(() => {
    const el = document.querySelector('[data-box-id="fx7-s8-card-2"]');
    const btn = document.querySelector('.board-layer-toggle');
    return { overlapping: el?.dataset.overlapping, togglePresent: !!btn };
  })()`);
  ok('S8: a selected, genuinely overlapping card gets the quiet layer-order icon (FX5 S4(c))',
    toggleShape.overlapping === 'true' && toggleShape.togglePresent, JSON.stringify(toggleShape));
  const toggleRect = await rectOf(app, '.board-layer-toggle');
  const zBefore = await app.evalJs('window.wrizoBoard().find(b => b.id === "fx7-s8-card-2").z');
  await clickAt(app, Math.round(toggleRect.x + toggleRect.width / 2), Math.round(toggleRect.y + toggleRect.height / 2));
  await sleep(400);
  const zAfter = await app.evalJs('window.wrizoBoard()?.find(b => b.id === "fx7-s8-card-2")?.z');
  ok('S8 ROOT-CAUSED: clicking the layer-order icon genuinely changes AND persists the card\'s own z — was retargeted to .board-canvas (the SAME class of bug as S5), fixed with an onDown early-return mirroring the existing .board-pin-grab/.board-handle pattern',
    zAfter !== zBefore, JSON.stringify({ zBefore, zAfter }));
  // Persists across a reload (genuinely written to storage, not just local state).
  await app.reload();
  await app.evalJs("location.hash = '#/page/fx7-s8-board'");
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'S8 board reframed after reload' });
  await sleep(400);
  const zPersisted = await app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e=>e.id==='fx7-s8-board')?.boxes.find(b=>b.id==='fx7-s8-card-2')?.z`);
  ok('S8: the new z-order persists to storage across a reload', zPersisted === zAfter, JSON.stringify({ zAfter, zPersisted }));

  // ==========================================================================
  // S9 — the deck wizard's own routing: which door Nick actually reached.
  // Root-caused live (not guessed): CreateProject.tsx names exactly ONE
  // deck-related string, "Start from a deck…" (deskLexicon's own
  // deckWizardStartFromDeck) — there is no "Plot Structure" text anywhere in
  // that file, or anywhere in the whole app (grepped). The nearest match is
  // deskLexicon's own `cascadePlanPlotStory: 'Plot a Story'` — a PRE-
  // EXISTING button in the Cascade's own Plan panel (components/
  // CascadePanels.tsx's PlanPanel, predating B3 entirely), whose onClick
  // navigates straight to `/project/:id/wizard` (App.tsx's own route,
  // mounting the OLD `StructureWizard` page) — a full-page ROUTE
  // NAVIGATION, never DeckWizard's pop-out-over-blurred-board treatment at
  // all. Confirmed live below: clicking it lands on a page whose own body
  // text reads "STRUCTURE WIZARD / A few quick questions / What genre best
  // describes your story?..." — the old, deprecated wizard, verbatim,
  // exactly matching Nick's own "it's not doing it with pop-ups over a
  // blurred out board... leading back to the old, deprecated wizard."
  // "Plot a Story" is the closest wording match to Nick's own "Plot
  // Structure" paraphrase (ProjectHome.tsx's own "Choose a structure" link
  // reaches the identical old route too, a secondary possibility, same
  // verdict either way). BOTH of B3's own two doors are verified below to
  // launch the GENUINE DeckWizard pop-out correctly, with no silent
  // fallthrough to the old wizard anywhere — this is NOT a B3 routing bug.
  // Per the brief's own explicit instruction, the old "Plot a Story"/
  // "Choose a structure" doorway is NOT touched, retired, or redirected
  // anywhere in this ticket — its fate is Fable/Nick's own call, deferred
  // by B3's own brief by name.
  // ==========================================================================
  await freshProsePage(app, LAPTOP_W, 900);
  await app.waitFor("document.querySelectorAll('.wz-strip-item').length === 7", { label: 'cascade strip mounted (S9)' });
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=plan]').click()"); // Plan category
  await app.waitFor("!!document.querySelector('.wz-cascade-panel-body')", { label: 'Plan panel open (S9)' });
  await sleep(200);
  const planButtons = await app.evalJs("[...document.querySelectorAll('.wz-cascade-panel-body button')].map(b => b.textContent.trim())");
  // ARCHIVED PARK (#13 step 14): archive/fx7.mjs.parked.md record 7
  // PARKED (PRESETS-B, Dec 4: the Boards tab's Presets are doors and cards, so a deck's name stands only once its door is open). The former, verbatim:
  //>ok('S9 [big-projects-2 successor]: the Boards tab no longer carries a "Plot a Story" button - it carries New Board and the deck presets (the old wizard route itself is untouched, with no door in the rail)',
  //>!planButtons.includes('Plot a Story') && planButtons.includes('New Board') && planButtons.includes('Three-Act Structure'), JSON.stringify(planButtons));
  const planDoors = await app.evalJs("[...document.querySelectorAll('.wz-cascade-panel-body .wz-bp [data-door]')].map((e) => e.getAttribute('data-door'))");
  ok('S9 [PRESETS-B successor]: the Boards tab no longer carries a "Plot a Story" button - it carries New Board and the Presets\' doors (the old wizard route itself is untouched, with no door in the rail)',
    !planButtons.includes('Plot a Story') && planButtons.includes('New Board') && ['story', 'script', 'paper', 'work', 'guide'].every((d) => planDoors.includes(d)), JSON.stringify({ planDoors, planButtons }));

  // B3's own door 1 (CreateProject.tsx, "Start from a deck…") — genuinely
  // launches DeckWizard's own pop-out-over-blur, no bug, already proven
  // live above (the dealtBoard() helper IS this exact door, used
  // throughout S5-S8) — re-asserted here explicitly as S9's own door-1
  // verdict, not merely inferred from reuse elsewhere in this file.
  await freshDesk(app, LAPTOP_W, 900);
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('button')", { label: 'CreateProject picker (S9 door 1)' });
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await app.click('Start from a deck…');
  await app.click('Start from deck…');
  await sleep(200);
  const door1Shape = await app.evalJs(`(() => ({
    hasBackdrop: !!document.querySelector('.deck-wizard-backdrop'),
    hasBlurredPicker: document.querySelector('.deck-wizard-blur-wrap')?.className,
    // PARKED (PRESETS-B, Dec 4: a Board's picker stands as doors (Fable, Dec 4, 5:05 pm), so a card is there only once its door is open), verbatim; the doors stand for the library:
    //>deckRowCount: document.querySelectorAll('[data-deck-id]').length,
    deckRowCount: document.querySelectorAll('.wz-bp [data-door]').length,
  }))()`);
  ok('S9: B3\'s own door 1 ("Start from a deck…", CreateProject.tsx) launches the GENUINE DeckWizard pop-out-over-blur — the CORRECT B3-built experience, no silent fallthrough to the old wizard',
    door1Shape.hasBackdrop && door1Shape.hasBlurredPicker?.includes('deck-wizard-blurred') && door1Shape.deckRowCount > 0,
    JSON.stringify(door1Shape));

  // B3's own door 2 (BoardEditor.tsx's sliver, "From a deck…") — same
  // verdict, on an ordinary (non-system) board.
  await freshBoard(app, 'fx7-s9-board', [], LAPTOP_W, 900);
  // SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: a Board's Presets is New's own Every Preset now (Fable, Dec 25, 7:49 am); a preset's questions are still the wizard's). As it stood:
  //> await openSliver(app);
  //> await sleep(200);
  //> await app.evalJs("[...document.querySelectorAll('.wz-sliver-item-btn')].find(b => b.textContent.trim() === 'From a deck…')?.click()");
  //> await sleep(300);
  //> const door2Shape = await app.evalJs(`(() => ({
  //>   hasBackdrop: !!document.querySelector('.deck-wizard-backdrop'),
  //>   hasBlurredBoard: document.querySelector('.board-canvas-blur-wrap')?.className,
  //>   // PARKED (PRESETS-B, Dec 4: a Board's picker stands as doors (Fable, Dec 4, 5:05 pm), so a card is there only once its door is open), verbatim; the doors stand for the library:
  //>   //>deckRowCount: document.querySelectorAll('[data-deck-id]').length,
  //>   deckRowCount: document.querySelectorAll('.wz-bp [data-door]').length,
  //> }))()`);
  //> ok('S9: B3\'s own door 2 ("From a deck…", BoardEditor.tsx\'s sliver) ALSO launches the GENUINE DeckWizard pop-out-over-blur correctly — both of B3\'s own doors are sound; the routing defect Nick hit belongs to a completely different, pre-existing button',
  //>   door2Shape.hasBackdrop && door2Shape.hasBlurredBoard?.includes('board-canvas-blurred') && door2Shape.deckRowCount > 0,
  //>   JSON.stringify(door2Shape));
  // (this file runs with the switch off, so the Tools row still says "From a deck…": the old press stands, only what it opens is new)
  await openSliver(app);
  await sleep(200);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await app.evalJs("[...document.querySelectorAll('.wz-sliver-item-btn')].find(b => b.textContent.trim() === 'From a deck…')?.click()");
  await app.evalJs("[...document.querySelectorAll('.wz-sliver-item-btn')].find(b => b.textContent.trim() === 'From deck…')?.click()");
  await sleep(900);
  const door2 = await app.evalJs(`(() => ({ window: !!document.querySelector('.wz-new-over [data-new-window][data-view="board"]'), rows: document.querySelectorAll('[data-new-window] [data-deck-id]').length, second: !!document.querySelector('.deck-wizard-dialog') }))()`);
  ok('S9 [board-every successor]: B3\'s own door 2 (the Board\'s Presets) opens New\'s own Every Preset over the Board, with what makes one, and no second picker',
    door2.window && door2.rows > 15 && !door2.second, JSON.stringify(door2));

  return checks;
});

// A minimal hex->rgb-fragment helper for a loose substring match against a
// computed `rgb(r, g, b)` string (avoids a full color-parsing dependency).
function hexToRgbFragment(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. ===========
// SC1 S4 (2026-07-24) is this file's first parked tenant, so the scaffold
// itself lands here now, matching fx1/fx3/fx4/cd1's own shape exactly.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  // SCROLLBAR-FLUSH item 3 (Oct 23) - the page bar's S4 claim, retired verbatim; the condition is the ruled truth from the default leg's own read (successor: S4 [item 3 successor]).
  pok('PARKED (was "S4: the page/script editor content area (.mode-scroll — used to hide its scrollbar ENTIRELY) now carries the minimal, THIN, paper-toned treatment instead of the bulky OS default") — scrollbar-flush item 3 (Fable Oct 23, reading A): on the framed prose page the bar is the one scoped webkit exception, so scrollbar-width / scrollbar-color resolve to auto there; the treatment is unchanged; live successor: S4 [item 3 successor]',
    !!fx7ParkReads.modeScroll && fx7ParkReads.modeScroll.scrollbarWidth === 'auto' && fx7ParkReads.modeScroll.scrollbarColor === 'auto', JSON.stringify(fx7ParkReads.modeScroll));
  // #128 (Nov 24): S4's three thin / scrollbar-color claims, retired verbatim; each condition is its successor's truth from the default leg's read
  {
    const c = fx7ParkReads.cascade, v = fx7ParkReads.sliver, x = fx7ParkReads.flux;
    pok('PARKED (was "S4: a cascade panel (explicitly named in the brief) carries the minimal thin scrollbar, themed via the dark-chrome token pair (--ink-border-strong)") - SUPERSEDED by #128 (Fable, Nov 24): drawn by ::-webkit-scrollbar, buttons hidden; live successor: S4-B (the cascade panel)',
      !!c && c.scrollbarWidth === 'auto' && c.scrollbarColor === 'auto' && (c.thumb || '').includes(hexToRgbFragment(c.inkBorderStrong)), JSON.stringify(c));
    // (the record as first written read S4-B's colour premise, parked above; it never ran green. Verbatim:)
    //   pok('PARKED (was "S4: the sliver panel ALSO carries the minimal thin scrollbar — the systemic default reaches it with no per-class opt-in needed") - SUPERSEDED by #128; live successor: S4-B (the sliver panel)',
    //   !!v && v.scrollbarWidth === 'auto' && v.scrollbarColor === 'auto' && (v.thumb || '').includes(hexToRgbFragment(v.inkBorderStrong)), JSON.stringify(v));
    pok('PARKED (was "S4: the sliver panel ALSO carries the minimal thin scrollbar — the systemic default reaches it with no per-class opt-in needed") - SUPERSEDED by #128; live successor: S4-C (the sliver panel)',
      !!v && ((x) => x.scrollbarWidth === 'auto' && x.scrollbarColor === 'auto' && /^(rgb|color\()/.test(x.thumb || '') && !/rgba\(0, 0, 0, 0\)|\/ 0\)$/.test(x.thumb || ''))(v), JSON.stringify(v));
    pok('PARKED (was "S4: Flux resolves its OWN scrollbar color (a different --ink-border-strong value) with zero theme-specific scrollbar CSS of its own") - SUPERSEDED by #128: the colour is on the ::-webkit-scrollbar thumb; live successor: S4-B (Flux)',
      !!x && x.fluxInkBorderStrong !== x.inkBorderStrong && x.fluxCascadeColor === 'auto' && (x.fluxCascadeThumb || '').includes(hexToRgbFragment(x.fluxInkBorderStrong)), JSON.stringify(x));
  }
  await withHarness(async (app) => {
    // ORIGINAL (this file's own live S1 section, pre-SC1, once per reference
    // width): ok(`S1 @${w}px: the sliver anchor's own right edge is flush
    // against the paper's own left edge (within the documented paper-padding
    // dip, never beyond it)`, Math.abs(sliverAnchor.right - pagecol.left) <=
    // 30, JSON.stringify({ sliverAnchorRight: sliverAnchor.right,
    // pagecolLeft: pagecol.left }));
    // SC1 S4 — SUPERSEDED on its NUMBER, not on its law. FX7 S1 fixed a real
    // regression (the paper rendering flush-left inside an over-wide scroll
    // cap, with the anchors then "floating away from the page") and fenced it
    // at 30px, which was ample while the script paper was ~615px wide. SC1
    // makes that paper a true 8.5in US Letter page: at the 1100px floor and
    // the 1280px reference the stage margins either side are correspondingly
    // tighter, `--sliver-margin` shrinks, and `--sliver-overflow` rises to
    // exactly the ceiling index.css specifies for it — `--sliver-paper-pad`,
    // 38px. The measured dip is 38px, i.e. the CSS doing precisely what FX2
    // S1's clearance law says it may. The live successor asserts that ceiling
    // AND the invariant the law actually protects (the anchor never reaches
    // the text measure — 38px into a 1.5in/144px screenplay margin clears the
    // first character by over 100px). Live successor in this file's own live
    // S1 section above.
    for (const w of [FLOOR_W, LAPTOP_W, WIDE_W]) {
      await freshScriptPage(app, w, 900);
      const [pagecol, sliverAnchor] = await Promise.all(
        ['.mode-pagecol', '.desk-frame-sliver-anchor'].map(s => rectOf(app, s)),
      );
      const textLeft = await app.evalJs(`(() => {
        const sh = document.querySelector('.script-sheet');
        return sh.getBoundingClientRect().left + parseFloat(getComputedStyle(sh).paddingLeft);
      })()`);
      const dip = sliverAnchor.right - pagecol.left;
      pok(`PARKED @${w}px (was "S1: the sliver anchor's own right edge is flush against the paper's own left edge (within the documented paper-padding dip, never beyond it)" — a 30px fence) — SC1 S4: a true 8.5in page tightens the stage margins, so the dip rises to its own documented 38px ceiling; the LAW (never into the text measure) is unchanged and re-proven here`,
        dip <= 38.5 && sliverAnchor.right <= textLeft,
        JSON.stringify({ sliverAnchorRight: sliverAnchor.right, pagecolLeft: pagecol.left, dip, textLeft }));
    }

    return parkedChecks;
  });
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nFX7 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed, all retired-check successors green`
    : `\nFX7 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const allChecksFx7 = checks.concat(parkedChecks);
const pass = allChecksFx7.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nFX7 VERIFY (partial): PASS (${allChecksFx7.length} checks)` : `\nFX7 VERIFY (partial): FAIL — ${allChecksFx7.filter((c) => !c.pass).length}/${allChecksFx7.length} failed`);
process.exit(pass ? 0 : 1);
