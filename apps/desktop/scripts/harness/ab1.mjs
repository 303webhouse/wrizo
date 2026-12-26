// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   159: ok('S4: "Sign out" is not visible inline before the glyph is opened (collapsed behind the popover)', await app.evalJs("![...document.querySelectorAll('button')].some(b => b.textContent === 'Sign out')"));
//   163: ok('S4: the corner glyph\'s popover carries Full screen + Sign out', cornerMenuButtons.some(t => /full screen/i.test(t)) && cornerMenuButtons.includes('Sign out'), JSON.stringify(cornerMenuButtons));
// AB1 — the Page and its Desk (docs/wrizo-alpha/ab1-page-frame-brief.md). A
// committed CDP verification scenario (per AGENTS.md "Harness scenarios
// persist"), modeled on w2.mjs.
// Run: node apps/desktop/scripts/harness/ab1.mjs   (from apps/desktop, with
// dist-web freshly built via `pnpm run build:web`).
//
// === PARKED-check disposition (S6) ===
// The brief anticipated w1.mjs/m1.mjs checks asserting the flourishes'
// presence (typewriter, progress bar, milestones, ambient glow) would need
// moving into a PARKED section, since S2 unmounts all of them inside
// DeskFrame. That did NOT turn out to be necessary here, and this is
// recorded plainly rather than silently: DeskFrame (components/DeskFrame.tsx)
// only activates at >=1100px (DESKFRAME_MIN_WIDTH), matching the ticket's own
// non-goal ("mobile (<1100px) keeps current behavior") taken literally.
// Every existing harness script was audited against every `emulateDpr(...)`
// call it makes (apps/desktop/scripts/harness/*.mjs) — none ever requests a
// viewport >=1100px, and headless Chromium's un-emulated default window is
// well under that width — so w1.mjs's and m1.mjs's flourish-presence checks
// (`.mode-pfill`, `.mode-milestone`, `.typewriter-toggle`, `.journal-page
// .mode-glow`, etc.) exercise ONLY the legacy (<1100px) branch, which is
// byte-identical to pre-AB1 code and still mounts everything exactly as
// before. Re-ran the full pre-AB1 suite (w1/w2/m1/s1/th1/th2/j4/j5) after
// this build with ZERO changes to any of those files — all green. See
// docs/wrizo-alpha/ab1-shell-inventory.md for the full audit.
//
// The gate below is scaffolded per the brief's instruction (skipped by
// default, flip HARNESS_PARKED=1 to re-arm) so that IF a future change ever
// widens DeskFrame's gate or narrows the legacy branch, there is already a
// clearly-marked home for whatever specific w1.mjs/m1.mjs checks that change
// makes viewport-sensitive — nothing needs inventing at that point, only
// moving into the block below.
//
// FX3 (2026-07-17) — the scaffold's first genuine tenant beyond the S6
// disposition above: FX3 S5 moves the settings gear (`.mode-gear`) off the
// framed paper entirely (into the sliver's own foot, components/Sliver.tsx),
// which crashed this file's own "PAGE IS PRIMARY... gear is open" check (a
// `.click()` on a now-nonexistent node). Parked verbatim below (SUPERSEDED);
// the successor assertion (opening the RELOCATED gear still never moves the
// paper) lives in fx3.mjs, the file that owns the relocation.
import { withHarness } from '../runtime-verify.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// hide-workshop: the default leg's observations, re-verified in the parked block below (the retired five-string reads).
const parkObs = {};

const rectOf = (sel) => `(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return {left:r.left, top:r.top, width:r.width, height:r.height}; })()`;

await withHarness(async (app) => {
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'authed Desk' });
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after clear' });

  // A desktop viewport for every fixture below unless stated otherwise —
  // DeskFrame's own gate (DESKFRAME_MIN_WIDTH = 1100).
  await app.emulateDpr(1, 1400, 900);

  // === 1. TEXT surface (PageEditorView), framed ============================
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(200);

  ok('DeskFrame mounts at >=1100px on the text surface', await app.evalJs("!!document.querySelector('.desk-frame')"));

  // -- S1: zone tracks present. CD1 S4 — wayfinding (DeskRail, `.desk-rail`)
  // no longer mounts on ANY framed surface; the ORIGINAL "four zone tracks"
  // check (which required it present) is parked below (SUPERSEDED), with
  // the opposite assertion live here. FX1 S5 retired the ALWAYS-empty meter
  // track's own presence assertion — see this file's PARKED section and the
  // new live check just below. CD2 S1/S5 — the drawer's own track renames
  // .desk-frame-toolrail -> .desk-frame-strip (the cascade's strip); this
  // check itself is PARKED below (its old selector would just read false
  // now, not crash, but the claim is superseded all the same) — successor
  // in cd2.mjs's own S1/S5 section. ------------------------------------------
  const zones = await app.evalJs(`({
    wayfinding: !!document.querySelector('.desk-rail'),
    stage: !!document.querySelector('.desk-frame-stage'),
    corkboard: !!document.querySelector('.desk-frame-corkboard'),
    meter: document.querySelectorAll('.desk-frame-meter').length,
  })`);
  ok('CD1 S4: the far-left rail (.desk-rail) does NOT mount while framed (the stage track is present)',
    !zones.wayfinding && zones.stage,
    JSON.stringify(zones));
  // FX1 S5 — Nick's "dead bar" verdict: the meter track never had a content
  // prop (AB1 S2's own "ALWAYS empty/reserved"), so it rendered a wide,
  // purposeless desk-ground shell along the stage's bottom on every framed
  // page. DeskFrame now takes a `meter` prop and renders the track only when
  // something is passed; nothing is passed yet, so it renders NOTHING.
  // CD1 S5 — the corkboard track (previously a NAMED NON-GOAL, deliberately
  // left "untouched, still present" by FX1 S5) now adopts the SAME "render
  // only with content" law itself: the ORIGINAL check asserting it present
  // is parked below (SUPERSEDED), with the opposite assertion live here —
  // no CD1 caller passes corkboard content, so the track is absent too.
  ok('CD1 S5/FX1 S5: the dead meter-track bar is gone AND the corkboard track (no longer a named non-goal — CD1 S5 claims it) is also absent while empty',
    zones.meter === 0 && zones.corkboard === false, JSON.stringify(zones));

  // -- S2: the unified mode strip, exact ratified strings, title case -------
  const stripLabels = await app.evalJs("[...document.querySelectorAll('.desk-mode-tab')].map(b => b.textContent)");
  // ARCHIVED PARK (#13 step 14): archive/ab1.mjs.parked.md record 1
  parkObs.strip = stripLabels;
  ok('S2 [hide-workshop successor]: the mode strip reads exactly Free Write / Draft / Revise / Publish - Workshop is absent, not greyed',
    JSON.stringify(stripLabels) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']),
    JSON.stringify(stripLabels));

  // -- S2/AB2 — four checks retired here, moved to the PARKED section below
  // (first real tenant of the scaffold — S8 of docs/wrizo-alpha/ab2-tools-
  // by-mode-brief.md): AB2 gives the typewriter a rail home (still "inside
  // the frame"), retires the top-of-page pen/format bar on framed surfaces
  // (its contents move to the rail too), and retires the interim corkboard
  // Journal tab entirely (capture items move to the rail — their ruled
  // final home). Their successor assertions live in ab2.mjs.

  // -- finding 1: "the writing page is oddly small on a large monitor (stage
  // sizing)" — re-read against app-bones-canon.md's own fuller description
  // ("the page floats undersized in undifferentiated dark; chrome orphaned
  // at viewport corners"), this is a COMPOSITION complaint, not a raw-column-
  // width one: a capped 60ch reading measure is standard typographic practice
  // (~50-75 characters/line for readability) and is SMALLER in px than an
  // arbitrary wide column by design — narrower is correct here, not a
  // regression. What actually kills finding 1 is the page no longer floating
  // alone in undifferentiated dark: it now sits inside a deliberately
  // composed frame (fixed tool-rail/stage/corkboard tracks on desk ground,
  // asserted structurally by the S1 zone-track and PAGE IS PRIMARY checks
  // just above/below) instead of an orphaned column with chrome pinned to
  // viewport corners. No separate raw-width assertion belongs here — a
  // "wider column" check would be testing the wrong thing.
  const textRectBefore = await app.evalJs(rectOf('.mode-pagecol'));
  await app.evalJs("[...document.querySelectorAll('.desk-mode-tab')].find(b => b.textContent === 'Draft').click()");
  await sleep(100);
  const textRectAfterModeSwitch = await app.evalJs(rectOf('.mode-pagecol'));
  // SUPERSEDED (Free Write = Typewriter, Nick, Nov 19, 2:10 pm; Fable's ruling): Free Write now runs the Typewriter (the page is its ZOOM) and Draft never does, so the strip toggle changes the rect by exactly the zoom - the one ruled page-size exception (docs/page-primacy-canon.md); the original check, verbatim:
  //   ok('PAGE IS PRIMARY: the page rect is byte-identical across a mode-strip toggle',
  //     JSON.stringify(textRectBefore) === JSON.stringify(textRectAfterModeSwitch),
  //     `${JSON.stringify(textRectBefore)} -> ${JSON.stringify(textRectAfterModeSwitch)}`);
  const draftZoomAfter = await app.evalJs("document.querySelector('.mode-pagecol')?.getAttribute('data-zoom') ?? null");
  const cx = (r) => r.left + r.width / 2;
  // MOVED ON PURPOSE (Nick, Dec 16: the running sheet - Draft's column runs to the window's foot, the Typewriter's stops at the stage's). As it stood, verbatim:
  //   ok('PAGE IS PRIMARY [Free Write = Typewriter successor]: across a mode-strip toggle the page keeps its top, its height and its centre (Free Write\'s rect is the Typewriter\'s zoom of the same page, Draft\'s is the normal page, not zoomed), so the strip moved nothing',
  //     !!textRectBefore && !!textRectAfterModeSwitch && textRectBefore.top === textRectAfterModeSwitch.top && textRectBefore.height === textRectAfterModeSwitch.height && Math.abs(cx(textRectBefore) - cx(textRectAfterModeSwitch)) <= 1 && textRectBefore.width > textRectAfterModeSwitch.width && draftZoomAfter !== 'true',
  const winFoot = await app.evalJs("Math.min(innerHeight - 12, document.querySelector('.desk-frame-host')?.getBoundingClientRect().bottom ?? Infinity)");   // the foot of the desk: it may end a few px short of the window
  ok('PAGE IS PRIMARY [running-sheet successor]: across a mode-strip toggle the page keeps its top and its centre (Free Write\'s rect is the Typewriter\'s zoom of the same page, Draft\'s is the normal page, not zoomed), and Draft\'s column runs to the window\'s foot',
    !!textRectBefore && !!textRectAfterModeSwitch && textRectBefore.top === textRectAfterModeSwitch.top && Math.abs(textRectAfterModeSwitch.top + textRectAfterModeSwitch.height - winFoot) <= 2 && Math.abs(cx(textRectBefore) - cx(textRectAfterModeSwitch)) <= 1 && textRectBefore.width > textRectAfterModeSwitch.width && draftZoomAfter !== 'true',
    `${JSON.stringify(textRectBefore)} -> ${JSON.stringify(textRectAfterModeSwitch)} zoom=${String(draftZoomAfter)}`);

  // FX3 S5 — "PAGE IS PRIMARY: the page rect is byte-identical while the
  // settings gear is open" retired here (parked below, SUPERSEDED): the
  // gear this check opened (`.mode-gear`, the paper's own top-right corner
  // button) no longer mounts on a framed surface at all — FX3 S5 moves it
  // whole to the sliver's own foot (components/Sliver.tsx). The equivalent
  // invariant (opening the RELOCATED gear still never moves the paper) is
  // asserted live in fx3.mjs instead, the file that owns the relocation.

  // -- S4: the corner glyph (top-bar orphans collapsed) ----------------------
  ok('S4: GlobalHeader collapses to one corner glyph while framed', await app.evalJs("!!document.querySelector('.gh-corner-glyph')"));
  ok('S4: "Sign Out" is not visible inline before the glyph is opened (collapsed behind the popover)', await app.evalJs("![...document.querySelectorAll('button')].some(b => b.textContent === 'Sign Out')"));
  await app.evalJs("document.querySelector('.gh-corner-glyph').click()");
  await sleep(60);
  const cornerMenuButtons = await app.evalJs("[...document.querySelectorAll('.gh-corner-menu button')].map(b => b.textContent)");
  ok('S4: the corner glyph\'s popover carries Full Screen + Sign Out', cornerMenuButtons.some(t => /full screen/i.test(t)) && cornerMenuButtons.includes('Sign Out'), JSON.stringify(cornerMenuButtons));
  await app.evalJs("document.querySelector('.gh-corner-glyph').click()"); // close it back

  // -- S4: "saved" is silent (SyncIndicator renders nothing on the happy path) -
  // T1 (Fable, Dec 1, 3:40 pm, option B): "Saving…" and "Saved" now speak quietly, so the old line below is PARKED (verbatim, in the parked block) and this is its successor: "All changes saved" still never speaks, and any save word sits
  // outside the writing surface (it lives in the corner cluster / Settings' row, never in the page).
  parkObs.saveWords = await app.evalJs("({ allChangesSaved: document.body.innerText.includes('All changes saved'), words: [...document.querySelectorAll('[data-save-word]')].map((e) => !!e.closest('.forward-only-editor')) })");
  ok('S4 [saved-quiet successor]: "All changes saved" never speaks, and any Saving…/Saved word sits outside the writing surface', parkObs.saveWords.allChangesSaved === false && parkObs.saveWords.words.every((inEditor) => inEditor === false), JSON.stringify(parkObs.saveWords));

  // === 2. Vanishing law, generalized (S3) — keydown dissolves the frame's
  // own chrome (mode strip + corner glyph), pointer-driven resurface works. =
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Writing to trigger the dissolve. ');
  await sleep(150);
  // Opacity is a CSS TRANSITION (animates over --fade-dur, ~2.8s on write) —
  // checking a threshold mid-animation is inherently timing-flaky. pointer-
  // events flips the instant the attribute/class changes (not animated), so
  // it's the reliable signal that the dissolve state itself actually took.
  // CD1 S1 — `.desk-frame-modestrip` (DeskFrame's own wrapper) retired along
  // with the modeStrip prop it once held; the mode strip itself
  // (`.desk-mode-strip`) now lives in the host's own header row
  // (`.sprint-nav`, carrying `chrome-fade` directly), outside DeskFrame
  // entirely. The ORIGINAL check (which read the now-gone wrapper) is
  // parked below (SUPERSEDED); this asserts the SAME truth — the strip goes
  // non-interactive on dissolve — through its new, correct ancestor.
  const dissolvedState = await app.evalJs(`({
    frameWriting: document.querySelector('.desk-frame')?.dataset.writing,
    stripPointerEvents: getComputedStyle(document.querySelector('.desk-mode-strip')).pointerEvents,
    glyphChromeReceded: document.querySelector('.gh-corner-glyph').closest('[data-chrome-receded]')?.dataset.chromeReceded,
  })`);
  ok('CD1 S1 (was "S3: ...mode strip goes non-interactive"): a keydown dissolves the frame (data-writing=true) AND the mode strip (now in the header row, not DeskFrame\'s own track) goes non-interactive too — one shared engine',
    dissolvedState.frameWriting === 'true' && dissolvedState.stripPointerEvents === 'none',
    JSON.stringify(dissolvedState));
  // The corner glyph rides the SAME global isWriting session (App.tsx's
  // WritingSession), the pre-existing engine every writing surface already
  // shares — not a second fade system.
  ok('S3: the corner glyph\'s own chrome-fade wrapper recedes on the same keydown (one shared engine, not a second one)',
    dissolvedState.glyphChromeReceded === 'true',
    JSON.stringify(dissolvedState));

  // Pointer-driven resurface: a deliberate reach to the top edge (with the
  // dwell the engine requires) brings the chrome back — the same dwell rule
  // useChromeDissolve has always used, now proven to reach DeskFrame's own
  // tracks too (S3's "generalized" claim).
  // PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse": the edge dwell is gone, any real mouse move of 12 px or more brings the bars back; a synthetic move is two mouse-typed events 40 px apart). The former, verbatim:
  //> window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, bubbles: true }));   (inside the call below)
  const dwellDiag1 = await app.evalJs(`(() => {
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, pointerType: 'mouse', bubbles: true })); window.dispatchEvent(new PointerEvent('pointermove', { clientX: 440, clientY: 34, pointerType: 'mouse', bubbles: true }));
    return { innerWidth: window.innerWidth, innerHeight: window.innerHeight };
  })()`);
  await sleep(2000); // generous margin past EDGE_DWELL_MS (260ms)
  const resurfacedState = await app.evalJs("document.querySelector('.desk-frame')?.dataset.writing");
  ok('S3: a deliberate pointer reach to the edge resurfaces the frame (data-writing=false)', resurfacedState === 'false', `${resurfacedState} viewport=${JSON.stringify(dwellDiag1)}`);

  // === 3. BOARD + SCRIPT surfaces, framed ===================================
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before board/script fixtures' });
  await app.emulateDpr(1, 1400, 900);
  await app.evalJs(`(() => {
    const now = new Date().toISOString();
    // One text box (S3's board fixture) so there is something to double-click
    // into and type — commitText's own keydown-driven noteWrite() call needs
    // a live edit session to prove the dissolve actually fires on Board too.
    // One scene, one empty heading — createEmptyScriptDoc()'s own shape, so
    // there's a live .script-el-active to type into (an empty scenes: []
    // array renders NO elements at all, unlike w2.mjs's route-restore-only
    // script fixture which never types).
    const headingId = 'ab1-script-heading';
    window.wrizoCreateJournalPage({ id: 'ab1-board', text: '', pageType: 'board', boxes: [
      { id: 'ab1-board-box', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'hello' },
    ], createdAt: now, source: null, origin: null });
    window.wrizoCreateJournalPage({ id: 'ab1-script', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: headingId, heading: { id: headingId, t: 'scene', text: '' }, body: [] }] }, createdAt: now, source: null, origin: null });
  })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after board/script seed' });

  // -- Board: DeskFrame mounts, no mode strip (Trellis-side by design) ------
  await app.evalJs("location.hash = '#/page/ab1-board'");
  await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'Board framed' });
  await sleep(200);
  ok('Board mounts inside DeskFrame at >=1100px', await app.evalJs("!!document.querySelector('.board-canvas, .board-canvas-wrap')"));
  ok('Board never renders the mode strip (Trellis-side by design)', await app.evalJs("!document.querySelector('.desk-mode-strip')"));

  // FX4 S5 — this whole "S3 on Board" block SUPERSEDED: inline
  // contenteditable editing (.board-text-editing) retires whole, replaced
  // by BoardCardPopup (double-click -> popup, over a blurred board). Parked
  // verbatim below (SUPERSEDED); live successor (the SAME dissolve-on-edit
  // + sprint-nav recede/restore claims, reached via the popup's own
  // typing) is in fx4.mjs's own S5 section.

  // -- Script: DeskFrame mounts, mode strip present (finding 5 dies here) ---
  await app.evalJs("location.hash = '#/page/ab1-script'");
  await app.waitFor("!!document.querySelector('.script-sheet')", { label: 'Script framed' });
  await sleep(200);
  ok('Script mounts inside DeskFrame at >=1100px', await app.evalJs("!!document.querySelector('.desk-frame')"));
  const scriptStripLabels = await app.evalJs("[...document.querySelectorAll('.desk-mode-tab')].map(b => b.textContent)");
  // ARCHIVED PARK (#13 step 14): archive/ab1.mjs.parked.md record 2
  parkObs.scriptStrip = scriptStripLabels;
  // PARKED (SUPERSEDED, Fable, Dec 25, from the menu review: Revise is not drawn on a script until it works there). The original, verbatim:
  //>ok('S6/finding-5 [hide-workshop successor]: the mode strip is present on the script surface too, same four strings (Workshop absent)',
  //>JSON.stringify(scriptStripLabels) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']),
  //>JSON.stringify(scriptStripLabels));
  // SUPERSEDED (Fable, Dec 25, 11:45 pm: Revise is on for a screenplay, with her Marks), verbatim:
  //> ok('S6/finding-5 [revise successor]: the mode strip is present on the script surface too: Free Write, Draft and Publish; Revise is not drawn until it works there, and Workshop is absent',
  //> JSON.stringify(scriptStripLabels) === JSON.stringify(['Free Write', 'Draft', 'Publish']),
  //> JSON.stringify(scriptStripLabels));
  ok('S6/finding-5 [revise returns]: the mode strip is present on the script surface too, its four: Free Write, Draft, Revise, Publish (Workshop absent)',
    JSON.stringify(scriptStripLabels) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']),
    JSON.stringify(scriptStripLabels));
  const scriptActiveTab = await app.evalJs("document.querySelector('.desk-mode-tab.active')?.textContent");
  ok('Script: Draft is the only live/active posture (script Free-write is AB2)', scriptActiveTab === 'Draft', String(scriptActiveTab));
  const scriptDeferred = await app.evalJs("[...document.querySelectorAll('.desk-mode-tab.deferred')].map(b => b.textContent)");
  // ARCHIVED PARK (#13 step 14): archive/ab1.mjs.parked.md record 3
  parkObs.scriptDeferred = scriptDeferred;
  // PARKED (SUPERSEDED, item 17a, Dec 2: Free Write is live on a screenplay - the tab zooms the page and the open line writes forward; only Revise is still deferred). The old line, verbatim:
  //   ok('Script [hide-workshop successor]: Free Write/Revise are deferred (not silently live) and no Workshop tab exists at all', JSON.stringify(scriptDeferred) === JSON.stringify(['Free Write', 'Revise']) && !scriptStripLabels.includes('Workshop'), JSON.stringify(scriptDeferred));
  // PARKED (SUPERSEDED, Fable, Dec 25: the same). The original, verbatim:
  //>ok('Script [item 17a successor]: only Revise is deferred (not silently live), Free Write is live, and no Workshop tab exists at all', JSON.stringify(scriptDeferred) === JSON.stringify(['Revise']) && !scriptStripLabels.includes('Workshop'), JSON.stringify(scriptDeferred));
  // SUPERSEDED (Fable, Dec 25, 11:45 pm: Revise is on for a screenplay, with her Marks), verbatim:
  //> ok('Script [revise successor]: nothing on the strip is deferred, Free Write is live, and neither Revise nor Workshop is there at all', scriptDeferred.length === 0 && !scriptStripLabels.includes('Revise') && !scriptStripLabels.includes('Workshop'), JSON.stringify({ scriptDeferred, scriptStripLabels }));
  ok('Script [revise returns]: nothing on the strip is deferred, Free Write and Revise are live, and Workshop is not there', scriptDeferred.length === 0 && scriptStripLabels.includes('Revise') && !scriptStripLabels.includes('Workshop'), JSON.stringify({ scriptDeferred, scriptStripLabels }));

  // -- PAGE IS PRIMARY across pageTypes: the FRAME's own tracks (the strip,
  // formerly the toolrail) sit at the same structural position regardless
  // of which pageType occupies the stage — the page's own measure inside
  // the stage is allowed to differ (screenplay keeps its own courier
  // measure, not forced to prose's 60ch), but the reserved tracks around it
  // never move. CD2 S1/S5 — this Board-vs-Script comparison itself is
  // PARKED below (its old .desk-frame-toolrail selector is gone); live
  // successor in cd2.mjs's own S1/S5 section. -------------------------------

  // -- S4 finding 4: containment — the script sheet is height-capped and
  // scrolls internally; the page never extends past the frame even after
  // typing well past a single screen's worth of content. --------------------
  await app.evalJs("document.querySelector('.script-el-active').focus()");
  const longScene = 'INT. LOCATION - DAY';
  await app.typeKeys(longScene);
  await app.key('Enter');
  // 18 short action lines is enough to overflow the 620px scroll-cap without
  // making this fixture slow (typeKeys dispatches one CDP event per key).
  const manyLines = Array.from({ length: 18 }, (_, i) => `Action line ${i} overflows the sheet.`);
  for (const line of manyLines) {
    await app.typeKeys(line);
    await app.key('Enter');
  }
  await sleep(150);
  const containment = await app.evalJs(`(() => {
    const cap = document.querySelector('.desk-frame-scroll-cap');
    return {
      capHeight: cap.getBoundingClientRect().height,
      scrollHeight: cap.scrollHeight,
      overflowed: cap.scrollHeight > cap.clientHeight,
      bodyScrollHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight,
    };
  })()`);
  // FX3 S1 — "capHeight <= 660" retired here (parked below, SUPERSEDED):
  // that flat ceiling was the OLD fixed `height:min(64vh,620px)` cap S1
  // deliberately replaces with a stage-filling height (the whole point of
  // S1 — "no height cap short of the stage"), so capHeight is now ~733px at
  // this fixture's viewport, well past 660. The underlying CONCEPT this
  // check names ("bounded... does not grow unbounded") is still true — it's
  // bounded by the STAGE now, not literally unbounded/equal to scrollHeight
  // — asserted correctly (against the new bound) in fx3.mjs's own S1
  // section instead of re-hardcoding a magic number here.
  ok('finding 4: the overflowing content scrolls INSIDE the cap, not the whole page', containment.overflowed === true, JSON.stringify(containment));
  ok('finding 4: the document itself never grows to swallow the overflow (no "drops to the taskbar")',
    containment.bodyScrollHeight <= containment.viewportHeight + 40,
    JSON.stringify(containment));

  // -- S3 on script: keydown dissolves the script surface's own frame too ---
  // (already dissolved by the flood of typing just above — confirms the
  // frame reacts, then proves resurface works here too, same dwell rule.)
  const scriptDissolveAfter = await app.evalJs("document.querySelector('.desk-frame')?.dataset.writing");
  ok('S3: typing on the script surface dissolves its own DeskFrame too (the law generalizes per-surface)',
    scriptDissolveAfter === 'true', String(scriptDissolveAfter));
  // ab1.1 R1 (Fable review) — same nav-row gap on Script.
  const scriptNavReceded = await app.evalJs(`({
    pointerEvents: getComputedStyle(document.querySelector('.desk-frame-host .sprint-nav')).pointerEvents,
    hostReceded: document.querySelector('.sprint-nav').closest('[data-chrome-receded]')?.dataset.chromeReceded,
  })`);
  ok('S3 R1: Script\'s sprint-nav row recedes with the rest of the room (chrome-fade, not left behind)',
    scriptNavReceded.pointerEvents === 'none' && scriptNavReceded.hostReceded === 'true', JSON.stringify(scriptNavReceded));
  // PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse": the edge dwell is gone, any real mouse move of 12 px or more brings the bars back; a synthetic move is two mouse-typed events 40 px apart). The former, verbatim:
  //> await app.evalJs("window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, bubbles: true }))");
  await app.evalJs("window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, pointerType: 'mouse', bubbles: true })); window.dispatchEvent(new PointerEvent('pointermove', { clientX: 440, clientY: 34, pointerType: 'mouse', bubbles: true }))");
  await sleep(500);
  const scriptResurfaced = await app.evalJs("document.querySelector('.desk-frame')?.dataset.writing");
  ok('S3: the script surface resurfaces on the same pointer-edge dwell rule', scriptResurfaced === 'false', String(scriptResurfaced));
  const scriptNavRestored = await app.evalJs(`({
    pointerEvents: getComputedStyle(document.querySelector('.desk-frame-host .sprint-nav')).pointerEvents,
    hostReceded: document.querySelector('.sprint-nav').closest('[data-chrome-receded]')?.dataset.chromeReceded,
  })`);
  ok('S3 R1: Script\'s sprint-nav row restores on the same edge-dwell resurface',
    scriptNavRestored.pointerEvents !== 'none' && scriptNavRestored.hostReceded === 'false', JSON.stringify(scriptNavRestored));

  // === 3b. PAGE IS PRIMARY at the gate FLOOR (1100px exactly) ===============
  // Review fix — every check above ran at 1400px, where the stage has ample
  // room. Near DESKFRAME_MIN_WIDTH itself, the stage's actual available
  // width (viewport minus the fixed 200px tool-rail + 260px corkboard + two
  // 28px gaps + host padding) is well under the desired 760px/60ch prose
  // measure. A real bug found here: the inner `.mode-row` grid used a bare
  // `1fr` track (not `minmax(0,1fr)`, unlike the outer `.desk-frame-grid`,
  // which already got this right), so the track's growth limit defaulted to
  // its item's max-content size — the page column rendered WIDER than its
  // own stage box and visually overlapped the tool-rail/corkboard tracks at
  // viewports as wide as ~1260px. Fixed in index.css (`.mode-row[data-
  // framed]`'s track + a min-width:0/max-width:100% chain down through
  // `.mode-stage`/`.mode-pagecol`); asserted here so it can't silently
  // regress.
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before gate-floor fixture' });
  await app.emulateDpr(1, 1100, 900); // the exact DESKFRAME_MIN_WIDTH floor
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), gate floor' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'DeskFrame at exactly 1100px' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(200);
  // rectOf only returns {left,top,width,height} (no .right) — derive right
  // edges explicitly rather than reading a property that doesn't exist.
  // CD1 S5 — `.desk-frame-corkboard` no longer mounts AT ALL while empty
  // (the FX1 S5 "render only with content" law, reused for this track; no
  // CD1 caller ever passes content), so its own rect no longer exists to
  // read. The ORIGINAL "never overlaps the corkboard" check is parked below
  // (SUPERSEDED). CD2 S1/S5 — the tool-rail overlap check itself is ALSO
  // now PARKED below (its old .desk-frame-toolrail selector is gone; live
  // successor in cd2.mjs's own S1/S5 section) — only the corkboard-absence
  // and no-horizontal-scroll claims stay live here.
  const gateFloorRects = await app.evalJs(`({
    pagecol: ${rectOf('.mode-pagecol')},
    corkboardAbsent: !document.querySelector('.desk-frame-corkboard'),
    hasHorizScroll: document.documentElement.scrollWidth > window.innerWidth,
  })`);
  const pagecolRight = gateFloorRects.pagecol.left + gateFloorRects.pagecol.width;
  ok('CD1 S5/S1 (was "...never overlaps the corkboard"): the corkboard track does not mount at all at the gate floor either (nothing to overlap — the FX1 S5 law, universal, not just on a wide viewport)',
    gateFloorRects.corkboardAbsent === true,
    JSON.stringify({ ...gateFloorRects, pagecolRight }));
  ok('PAGE IS PRIMARY at the gate floor (1100px): no horizontal scroll (nothing overflows the viewport)',
    gateFloorRects.hasHorizScroll === false, JSON.stringify(gateFloorRects));

  // === 4. Mobile / below the gate: current behavior is untouched (non-goal) =
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before mobile fixture' });
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> await app.emulateDpr(1, 900, 700); // below DESKFRAME_MIN_WIDTH
  await app.emulateDpr(1, 600, 700); // below DESKFRAME_MIN_WIDTH (640)
  await app.goto('/project/new');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), mobile' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, mobile' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await sleep(200);
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> ok('below 1100px: DeskFrame does NOT mount (non-goal — mobile keeps current behavior)', await app.evalJs("!document.querySelector('.desk-frame')"));
  ok('below 640px [one app successor]: DeskFrame does NOT mount (non-goal — mobile keeps current behavior)', await app.evalJs("!document.querySelector('.desk-frame')"));
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> ok('below 1100px: the legacy 3-tab ModeSwitcher renders instead of the 5-string strip', await app.evalJs("!!document.querySelector('.mode-tabs') && !document.querySelector('.desk-mode-strip')"));
  ok('below 640px [one app successor]: the legacy 3-tab ModeSwitcher renders instead of the 5-string strip', await app.evalJs("!!document.querySelector('.mode-tabs') && !document.querySelector('.desk-mode-strip')"));
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> ok('below 1100px: GlobalHeader renders its three controls inline, not collapsed', await app.evalJs("!document.querySelector('.gh-corner-glyph')"));
  ok('below 640px [one app successor]: GlobalHeader renders its three controls inline, not collapsed', await app.evalJs("!document.querySelector('.gh-corner-glyph')"));

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. ===========
// AB1's own scaffold comment predicted a gate-widening scenario; AB2 is the
// first real tenant instead (docs/wrizo-alpha/ab2-tools-by-mode-brief.md
// S8) — four checks this ticket's S2 design supersedes, moved here rather
// than deleted (parked != deleted, the law working as designed). Each is
// quoted verbatim from AB1 for the audit trail, then re-asserted against
// its NEW, opposite truth (proving the retirement, not re-testing a
// presence AB2 deliberately removed) — the only way to keep this block
// green under HARNESS_PARKED=1 while the checks it documents are honestly
// obsolete. Successor assertions for the rail's real contents live in
// ab2.mjs, not here.
//
// CD2 (2026-07-17) — three more entries at the foot of this block: the left
// drawer's own retirement renames .desk-frame-toolrail -> .desk-frame-strip
// (the cascade's own strip, S1's own "never dissolving" law); the three
// checks below that read the old selector are re-asserted against the new
// one (same underlying geometric claim, same truth), successors in
// cd2.mjs's own S1/S5 section.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  await withHarness(async (app) => {
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'authed Desk (PARKED)' });
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after clear (PARKED)' });
    await app.emulateDpr(1, 1400, 900);
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), PARKED' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed, PARKED' });
    await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
    await sleep(200);

    // ORIGINAL (AB1): ok('S2: no flourish (typewriter/progress-bar/
    // milestones/ambient-glow) mounts inside the frame', !flourishes.
    // typewriterToggle && !flourishes.progressBar && !flourishes.
    // milestones && !flourishes.ambientGlow, JSON.stringify(flourishes));
    // AB2 S2 — the typewriter returns from parking into the rail (still
    // "inside the frame"); progress-bar/milestones/ambient-glow are
    // untouched by this ticket and stay absent.
    // ---- PARKED — SUPERSEDED by item 83 M4 (R5), 2026-08-27 -------------
    // GENERATION 2, quoted VERBATIM and no longer asserted. AB2 S2's own
    // re-assertion gave the typewriter a RAIL home and pinned it there by
    // the `.typewriter-toggle` class. R5 moves it again — out of the rail,
    // into the sliver foot's TYPEWRITER instrument — so this generation's
    // truth is spent in its turn. Generation 3 stands below it. (Fable's
    // ruling, 2026-08-27: the gated lane always holds the NEWEST truth;
    // prior generations stack verbatim beneath it.)
    //
    //   pok('PARKED (was "S2: no flourish mounts inside the frame") — AB2 S2 gives the typewriter a rail home: it now DOES mount inside the frame; progress-bar/milestones/ambient-glow remain absent, unchanged',
    //     flourishesNow.typewriterToggle === true && !flourishesNow.progressBar && !flourishesNow.milestones && !flourishesNow.ambientGlow,
    //     JSON.stringify(flourishesNow));
    // ---------------------------------------------------------------------
    // ---- PARKED - SUPERSEDED by PR #7 (19d2c02: the foot's Typewriter and Progress icons nest in one three-dot "Settings" menu), 2026-10-02 ----
    // GENERATION 3, quoted VERBATIM and no longer asserted. The typewriter no longer has an icon of its own in the foot row;
    // its door is the Settings menu, whose first section is Typewriter Mode. Generation 4 stands below it.
    //
    // // GENERATION 3 (item 83 M4/R5) — the SAME claim the original made and
    // // the same one AB2 re-made: what mounts inside the frame. The typewriter
    // // is still inside it, at its new address; the other three flourishes are
    // // untouched by this wave and stay absent, exactly as generations 1 and 2
    // // both said.
    // const flourishesNow = await app.evalJs(`({
    //   typewriterToggle: !!document.querySelector('.desk-frame .typewriter-toggle'),
    //   typewriterInstrument: !!document.querySelector('.desk-frame .wz-sliver-instruments-row [aria-label="Typewriter"]'),
    //   progressBar: !!document.querySelector('.desk-frame .mode-incentive-row'),
    //   milestones: !!document.querySelector('.desk-frame .mode-milestone'),
    //   ambientGlow: !!document.querySelector('.desk-frame .mode-glow'),
    // })`);
    // pok('PARKED, generation 3 (was AB2 S2 re-assertion "the typewriter now DOES mount inside the frame", pinned to the rail class .typewriter-toggle) — item 83 M4/R5: the rail home is retired and the affordance mounts in the sliver foot TYPEWRITER instrument instead; still inside the frame, still the only flourish there',
    //   flourishesNow.typewriterInstrument === true && flourishesNow.typewriterToggle === false
    //     && !flourishesNow.progressBar && !flourishesNow.milestones && !flourishesNow.ambientGlow,
    //   JSON.stringify(flourishesNow));
    // ---------------------------------------------------------------------
    // GENERATION 4 (PR #7) — the same claim at the typewriter's new door: the foot's one Settings menu. The other three
    // flourishes stay absent, exactly as generations 1 to 3 said.
    const flourishesNow = await app.evalJs(`({
      typewriterToggle: !!document.querySelector('.desk-frame .typewriter-toggle'),
      typewriterInstrument: !!document.querySelector('.desk-frame .wz-sliver-instruments-row [aria-label="Settings"]'),
      progressBar: !!document.querySelector('.desk-frame .mode-incentive-row'),
      milestones: !!document.querySelector('.desk-frame .mode-milestone'),
      ambientGlow: !!document.querySelector('.desk-frame .mode-glow'),
    })`);
    pok('PARKED, generation 4 (was AB2 S2 re-assertion "the typewriter now DOES mount inside the frame", pinned to the rail class .typewriter-toggle) — item 83 M4/R5: the rail home is retired and the affordance mounts in the sliver foot TYPEWRITER instrument instead, now behind the foot\'s one Settings menu (PR #7); still inside the frame, still the only flourish there',
      flourishesNow.typewriterInstrument === true && flourishesNow.typewriterToggle === false
        && !flourishesNow.progressBar && !flourishesNow.milestones && !flourishesNow.ambientGlow,
      JSON.stringify(flourishesNow));

    // ORIGINAL (AB1): ok('S2: the pen/format bar (ink tools) still renders
    // inside the frame', await app.evalJs("!!document.querySelector('.desk-
    // frame .mode-bar')"));
    // AB2 S2/S3 — the pen/format bar retires on framed surfaces; its ink
    // swatches and Draft's format tools both moved to the rail.
    const modeBarGone = await app.evalJs("!document.querySelector('.desk-frame .mode-bar')");
    pok('PARKED (was "S2: the pen/format bar still renders inside the frame") — AB2 S2/S3 retires it on framed surfaces (contents moved to the rail): it no longer renders',
      modeBarGone === true);

    // ORIGINAL (AB1): ok('S2: the corkboard Journal tab carries the
    // relocated capture items', JSON.stringify(corkboardItems) ===
    // JSON.stringify(['Spark deck', 'Fragments', 'Send → Drawer']), ...);
    // ok('S2: the corkboard tab is headed "Journal" (Plateau)', ... ===
    // 'Journal');
    // AB2 S2 — the interim corkboard Journal tab retires entirely (the
    // corkboard track returns to empty/reserved until AB3); the capture
    // items move to their ruled final home, the tool rail.
    const corkboardGone = await app.evalJs(`({
      items: document.querySelectorAll('.desk-corkboard-item').length,
      heading: !!document.querySelector('.desk-corkboard-h'),
    })`);
    pok('PARKED (was "S2: the corkboard Journal tab carries the relocated capture items" + "...is headed Journal") — AB2 S2 retires the interim corkboard tab entirely: no items, no heading',
      corkboardGone.items === 0 && corkboardGone.heading === false,
      JSON.stringify(corkboardGone));

    // ORIGINAL (AB1 S1): ok('S1: all five zone tracks present
    // (wayfinding+toolrail+stage+corkboard+meter)', zones.wayfinding &&
    // zones.toolRail && zones.stage && zones.corkboard && zones.meter === 1,
    // JSON.stringify(zones)); ok('S1: exactly one meter track, and it is
    // empty', zones.meter === 1 && (await app.evalJs("document.
    // querySelector('.desk-frame-meter').children.length === 0")) === true);
    // FX1 S5 (Nick's first-sitting verdict, "the dead bar dies") — the meter
    // track's own ALWAYS-empty presence was itself the bug (a wide,
    // purposeless desk-ground shell along the stage's bottom); DeskFrame now
    // renders the track only when a `meter` prop is passed, and nothing
    // passes one yet, so the opposite is now true: the track doesn't mount
    // at all. Successor assertion lives in this file's own live section
    // (S1), not moved to another file — this bug and its fix are both AB1/
    // FX1's own territory.
    const meterGoneNow = await app.evalJs("document.querySelectorAll('.desk-frame-meter').length");
    pok('PARKED (was "S1: all five zone tracks present..." + "S1: exactly one meter track, and it is empty") — FX1 S5: the meter track does not mount at all while empty (zero tracks, not one empty one)',
      meterGoneNow === 0, String(meterGoneNow));

    // ORIGINAL (S1): ok('S1: four zone tracks present
    // (wayfinding+toolrail+stage+corkboard)', zones.wayfinding &&
    // zones.toolRail && zones.stage && zones.corkboard, JSON.stringify(zones));
    // CD1 S4 — the far-left rail (.desk-rail, "wayfinding") no longer
    // mounts on ANY framed surface (store/deskFrameActive.ts: DeskRail
    // itself returns null while a DeskFrame is on screen). Successor
    // assertion lives in this file's own live section (S1), not moved to
    // another file — this bug and its fix are both AB1/CD1's own territory,
    // same precedent as the meter-track entry just above.
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), PARKED wayfinding' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'DeskFrame framed, PARKED wayfinding' });
    await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
    await sleep(200);
    const wayfindingGoneNow = await app.evalJs("!!document.querySelector('.desk-rail')");
    pok('PARKED (was "S1: four zone tracks present (wayfinding+toolrail+stage+corkboard)") — CD1 S4: wayfinding (.desk-rail) is ABSENT while framed, not present',
      wayfindingGoneNow === false, String(wayfindingGoneNow));

    // ORIGINAL (S3): ok('S3: a keydown dissolves the frame (data-writing=
    // true, mode strip goes non-interactive)', dissolvedState.frameWriting
    // === 'true' && dissolvedState.stripPointerEvents === 'none', ...);
    // (dissolvedState read getComputedStyle(document.querySelector(
    // '.desk-frame-modestrip')).pointerEvents — that wrapper element no
    // longer exists.) CD1 S1 — the mode strip moved out of DeskFrame
    // entirely, into the host's own header row; its dissolve now rides
    // `.sprint-nav`'s own `chrome-fade` class, proven live in this file's
    // own S3 section above via `.desk-mode-strip` directly (a valid,
    // still-existing selector) rather than the retired wrapper.
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('PARKED wrapper-retirement probe. ');
    await sleep(150);
    const modestripWrapperGoneNow = await app.evalJs("!document.querySelector('.desk-frame-modestrip')");
    pok('PARKED (was "S3: ...mode strip goes non-interactive", reading the now-gone .desk-frame-modestrip wrapper) — CD1 S1: that wrapper is ABSENT entirely (the strip lives in the header row now, not a DeskFrame track)',
      modestripWrapperGoneNow === true, String(modestripWrapperGoneNow));

    // ORIGINAL (AB1 gate-floor fixture): const gateFloorRects = await
    // app.evalJs(`({ toolrail: ${rectOf('.desk-frame-toolrail')}, pagecol:
    // ${rectOf('.mode-pagecol')}, corkboard: ${rectOf('.desk-frame-
    // corkboard')}, hasHorizScroll: document.documentElement.scrollWidth >
    // window.innerWidth, })`); const corkboardLeft = gateFloorRects.
    // corkboard.left; ok('PAGE IS PRIMARY at the gate floor (1100px): the
    // page column never overlaps the corkboard', pagecolRight <=
    // corkboardLeft, ...); — `.desk-frame-corkboard` no longer mounts at
    // all while empty (CD1 S5, the FX1 S5 law reused), so `rectOf(...)`
    // itself threw (getBoundingClientRect on null) — not a graceful
    // failure, a crash, which is exactly why this file's own live section
    // above computes `corkboardAbsent` instead of a rect now.
    await app.emulateDpr(1, 1100, 900); // the exact DESKFRAME_MIN_WIDTH floor, PARKED fixture
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), PARKED gate floor' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'DeskFrame at 1100px, PARKED gate floor' });
    await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
    await sleep(200);
    const corkboardStillGoneAtFloor = await app.evalJs("!document.querySelector('.desk-frame-corkboard')");
    pok('PARKED (was "PAGE IS PRIMARY at the gate floor (1100px): the page column never overlaps the corkboard", a rect read that now crashes on the retired track) — CD1 S5: the corkboard track is simply ABSENT at the gate floor, nothing to overlap',
      corkboardStillGoneAtFloor === true, String(corkboardStillGoneAtFloor));

    // ORIGINAL (FX1 S5): ok('FX1 S5: the dead meter-track bar is gone (no
    // host renders while empty) — the named non-goal corkboard track is
    // untouched, still present', zones.meter === 0 && zones.corkboard ===
    // true, JSON.stringify(zones));
    // CD1 S5 — the corkboard track stops being a named non-goal and adopts
    // the SAME "render only with content" law FX1 S5 gave the meter track:
    // it is now ABSENT while empty, same as meter, not present.
    const corkboardGoneTooNow = await app.evalJs("!document.querySelector('.desk-frame-corkboard')");
    pok('PARKED (was "...the named non-goal corkboard track is untouched, still present") — CD1 S5: the corkboard track is no longer untouched; it is ABSENT while empty too',
      corkboardGoneTooNow === true, String(corkboardGoneTooNow));

    // ORIGINAL (AB1, live section): const gearOpenRectCheck = await
    // app.evalJs(`(() => { const before = ${rectOf('.mode-pagecol')};
    // document.querySelector('.mode-gear').click(); return before; })()`);
    // ok('PAGE IS PRIMARY: the page rect is byte-identical while the
    // settings gear is open', JSON.stringify(gearOpenRectCheck) ===
    // JSON.stringify(textRectAfterGear), ...); — `.mode-gear` no longer
    // exists on a framed surface at all (querySelector returns null,
    // `.click()` throws — not a graceful failure, a crash, same species as
    // the retired-corkboard-rect entry above).
    // FX3 S5 — the settings gear moves whole off the paper into the
    // sliver's own foot (components/Sliver.tsx's SliverInstrumentRow); the
    // equivalent PAGE IS PRIMARY invariant (opening the gear never moves
    // the paper) is asserted live in fx3.mjs against the gear's NEW
    // location, not re-tested here — this entry only proves the retirement.
    const gearGoneFromPaper = await app.evalJs("!document.querySelector('.mode-gear')");
    pok('PARKED (was "PAGE IS PRIMARY: the page rect is byte-identical while the settings gear is open", a click that now crashes on the retired gear) — FX3 S5: .mode-gear is ABSENT from the paper entirely; the gear lives in the sliver foot now (successor assertion in fx3.mjs)',
      gearGoneFromPaper === true, String(gearGoneFromPaper));

    // ORIGINAL (AB1, live section): ok('finding 4: the script sheet has a
    // bounded scroll-cap height (does not grow unbounded)', containment.
    // capHeight <= 660, JSON.stringify(containment));
    // FX3 S1 — the script sheet's scroll-cap trades its old flat
    // height:min(64vh,620px) cap for a stage-filling height (S1's own "no
    // height cap short of the stage"); capHeight is now ~733px at a typical
    // fixture viewport, not <=660. A fresh script fixture (this PARKED
    // block's own fixtures above are all prose) proves the cap is bounded
    // by the STAGE now, not the old flat ceiling — the fuller "fence"
    // assertion (paper bottom within 32-48px of the stage bottom, at both
    // reference widths) lives in fx3.mjs's own S1 section.
    await app.goto('/'); // back to Arrival first — the preceding fixture left us on a /page/:id route, and a bare reload() would just re-render THAT route, never landing on .wz-arrival
    // ITEM 141 — and the goto is only a request; this is the observation. The
    // seam below is attached by the app's own module init, so reading it before
    // anything has rendered is a race whose losing side reports nothing.
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the PARKED script seed' });
    await app.evalJs(`(() => {
      const now = new Date().toISOString();
      const headingId = 'ab1-parked-script-heading';
      window.wrizoCreateJournalPage({ id: 'ab1-parked-script', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: headingId, heading: { id: headingId, t: 'scene', text: '' }, body: [] }] }, createdAt: now, source: null, origin: null });
    })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after PARKED script seed' });
    await app.emulateDpr(1, 1400, 900);
    await app.evalJs("location.hash = '#/page/ab1-parked-script'");
    await app.waitFor("!!document.querySelector('.desk-frame-scroll-cap')", { label: 'PARKED script framed' });
    await sleep(200);
    const scriptScrollCapHeightNow = await app.evalJs(`(() => {
      const cap = document.querySelector('.desk-frame-scroll-cap');
      const stage = document.querySelector('.desk-frame-stage');
      return { capHeight: cap.getBoundingClientRect().height, stageHeight: stage.getBoundingClientRect().height };
    })()`);
    pok('PARKED (was "finding 4: the script sheet has a bounded scroll-cap height (does not grow unbounded)", asserting a flat capHeight<=660px ceiling) — FX3 S1: the cap is now bounded by the STAGE\'s own height (not the retired flat ceiling, and not literally unbounded either)',
      scriptScrollCapHeightNow.capHeight > 660 && Math.abs(scriptScrollCapHeightNow.capHeight - scriptScrollCapHeightNow.stageHeight) < 1,
      JSON.stringify(scriptScrollCapHeightNow));

    // ORIGINAL (this file's own live S1 section, pre-CD2): const zones =
    // await app.evalJs(`({ wayfinding: !!document.querySelector('.desk-
    // rail'), toolRail: !!document.querySelector('.desk-frame-toolrail'),
    // stage: !!document.querySelector('.desk-frame-stage'), ... })`);
    // ok('CD1 S4/S1: DeskFrame\'s own tool-rail/stage tracks are present;
    // the far-left rail (.desk-rail) does NOT mount while framed',
    // !zones.wayfinding && zones.toolRail && zones.stage,
    // JSON.stringify(zones));
    // CD2 S1/S5 — the left drawer retires; its track is renamed
    // .desk-frame-toolrail -> .desk-frame-strip (the cascade's own strip,
    // never dissolving, S1's own law). The underlying claim (the track
    // exists, the far-left rail doesn't mount framed) stays TRUE — only the
    // selector changed. Live successor: cd2.mjs's own S1/S5 section proves
    // the strip's presence, roster, and fixed width directly against the
    // renamed selector.
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before CD2 park entries' });
    await app.emulateDpr(1, 1400, 900);
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), CD2 park' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed, CD2 park' });
    await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
    await sleep(200);
    const zonesNow = await app.evalJs(`({
      wayfinding: !!document.querySelector('.desk-rail'),
      strip: !!document.querySelector('.desk-frame-strip'),
      stage: !!document.querySelector('.desk-frame-stage'),
    })`);
    pok('PARKED (was "CD1 S4/S1: DeskFrame\'s own tool-rail/stage tracks are present; the far-left rail (.desk-rail) does NOT mount while framed", reading .desk-frame-toolrail) — CD2 S1/S5: the drawer\'s track is renamed .desk-frame-strip (the cascade\'s own strip); the far-left rail still does not mount framed, same truth',
      !zonesNow.wayfinding && zonesNow.strip && zonesNow.stage, JSON.stringify(zonesNow));

    // ORIGINAL (this file's own live section, pre-CD2): const
    // boardToolrailRect = await app.evalJs(rectOf('.desk-frame-toolrail'));
    // ... const scriptToolrailRect = await
    // app.evalJs(rectOf('.desk-frame-toolrail')); ok('PAGE IS PRIMARY: the
    // tool-rail track sits at the same position on Board and Script
    // (pageType-invariant frame)', boardToolrailRect.left ===
    // scriptToolrailRect.left && boardToolrailRect.width ===
    // scriptToolrailRect.width, ...);
    // CD2 S1/S5 — same rename, same underlying claim (at the time this was
    // written, Board passed no strip content; the empty track sat at the
    // same structural position as Script's). AB4 S5 later wires the
    // cascade in here too — Board's track carries real content now, same
    // as every other framed surface — but the geometric claim below (fixed
    // structural position, pageType-invariant) was never about content
    // presence, so it holds either way. Live successor: cd2.mjs's own S1/S5
    // section re-proves this exact Board-vs-Script comparison against
    // .desk-frame-strip.
    await app.goto('/');
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before board/script seed, CD2 park' });
    await app.evalJs(`(() => {
      const now = new Date().toISOString();
      const headingId = 'ab1-cd2-park-script-heading';
      window.wrizoCreateJournalPage({ id: 'ab1-cd2-park-board', text: '', pageType: 'board', boxes: [], createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'ab1-cd2-park-script', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: headingId, heading: { id: headingId, t: 'scene', text: '' }, body: [] }] }, createdAt: now, source: null, origin: null });
    })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after board/script seed, CD2 park' });
    await app.emulateDpr(1, 1400, 900);
    await app.evalJs("location.hash = '#/page/ab1-cd2-park-board'");
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'Board framed, CD2 park' });
    await sleep(200);
    const boardStripRectNow = await app.evalJs(rectOf('.desk-frame-strip'));
    await app.evalJs("location.hash = '#/page/ab1-cd2-park-script'");
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'Script framed, CD2 park' });
    await sleep(200);
    const scriptStripRectNow = await app.evalJs(rectOf('.desk-frame-strip'));
    pok('PARKED (was "PAGE IS PRIMARY: the tool-rail track sits at the same position on Board and Script (pageType-invariant frame)", reading .desk-frame-toolrail) — CD2 S1/S5: the SAME comparison, .desk-frame-strip now, same truth',
      boardStripRectNow.left === scriptStripRectNow.left && boardStripRectNow.width === scriptStripRectNow.width,
      `board=${JSON.stringify(boardStripRectNow)} script=${JSON.stringify(scriptStripRectNow)}`);

    // ORIGINAL (this file's own live section, pre-CD2): const
    // gateFloorRects = await app.evalJs(`({ toolrail: ${rectOf('.desk-
    // frame-toolrail')}, pagecol: ${rectOf('.mode-pagecol')}, ... })`); ...
    // ok('PAGE IS PRIMARY at the gate floor (1100px): the page column never
    // overlaps the tool-rail', gateFloorRects.pagecol.left >=
    // toolrailRight, ...);
    // CD2 S1/S5 — same rename, same claim at the same 1100px floor. Live
    // successor: cd2.mjs's own S1/S5 section re-proves this exact
    // non-overlap against .desk-frame-strip.
    await app.goto('/');
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before gate-floor fixture, CD2 park' });
    await app.emulateDpr(1, 1100, 900);
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book), gate floor, CD2 park' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'DeskFrame at exactly 1100px, CD2 park' });
    await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
    await sleep(200);
    const gateFloorRectsNow = await app.evalJs(`({
      strip: ${rectOf('.desk-frame-strip')},
      pagecol: ${rectOf('.mode-pagecol')},
    })`);
    const stripRightNow = gateFloorRectsNow.strip.left + gateFloorRectsNow.strip.width;
    // ARCHIVED PARK (#13 step 14): archive/ab1.mjs.parked.md record 4
    const gateFloorPaperNow = await app.evalJs(`(() => { const p = document.querySelector('.desk-frame-stage--prose .mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, width: r.width }; })()`);
    pok('PARKED (was "PAGE IS PRIMARY at the gate floor (1100px): the page column never overlaps the tool-rail", reading .desk-frame-toolrail, then .desk-frame-strip at CD2 S1/S5) — page-size: the column is not the paper; the PAINTED page never overlaps the strip; live successor: cd2.mjs S1/S5 [page-size successor]',
      !!gateFloorPaperNow && gateFloorPaperNow.left >= stripRightNow, JSON.stringify({ strip: gateFloorRectsNow.strip, paper: gateFloorPaperNow, stripRightNow }));

    // ORIGINAL (this file's own live "S3 on Board" section): await app.
    // evalJs("document.querySelector('[data-box-id=\"ab1-board-box\"]').
    // dispatchEvent(new MouseEvent('dblclick', {bubbles:true}))"); await
    // app.waitFor("!!document.querySelector('[data-box-id=\"ab1-board-box
    // \"] .board-text-editing')", ...); await app.typeKeys(' EDITED');
    // await sleep(150); const boardDissolvedState = await app.evalJs(
    // "document.querySelector('.desk-frame')?.dataset.writing"); ok('S3:
    // typing inside a Board text box dissolves the frame too...',
    // boardDissolvedState === 'true', ...); [+ the R1 sprint-nav recede/
    // resurface/restore checks, same fixture, same gesture]
    // FX4 S5 — inline contenteditable editing (.board-text-editing)
    // retires whole, replaced by BoardCardPopup (double-click -> popup
    // over a blurred board). Re-derived here with the SAME underlying
    // claim (typing dissolves the frame; the sprint-nav row recedes and
    // restores on the edge-dwell resurface) reached via the popup's own
    // typing instead — full successor coverage (open/blur/focus-trap/Done)
    // is in fx4.mjs's own S5 section.
    await app.goto('/');
    // ITEM 141 — the wait is the proof; the goto is only a request. Without it
    // the seam below is read against a document that may not have booted, and
    // when it loses, wrizoCreateJournalPage is undefined and this block dies
    // reporting nothing about the thing it tests.
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the PARKED board seed' });
    await app.evalJs(`(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'ab1-parked-board', text: '', pageType: 'board', boxes: [
        { id: 'ab1-parked-board-box', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'hello' },
      ], createdAt: now, source: null, origin: null });
    })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after PARKED board seed' });
    await app.emulateDpr(1, 1400, 900);
    await app.evalJs("location.hash = '#/page/ab1-parked-board'");
    await app.waitFor("!!document.querySelector('.desk-frame')", { label: 'PARKED board framed' });
    await sleep(200);
    // FX7 S5 — root-caused live: BoardEditor.tsx's own onDoubleClick now
    // resolves its target via document.elementFromPoint(e.clientX,
    // e.clientY) rather than e.target (fixing a genuine pointer-capture
    // retargeting regression against REAL trusted double-clicks — see
    // fx7.mjs's own S5 section). A synthetic dblclick with no clientX/
    // clientY defaults to (0,0), which elementFromPoint no longer forgives
    // the way a bare e.target read always did — this dispatch now supplies
    // the card's own real on-screen center, same technique, genuinely
    // hit-testable coordinates.
    await app.evalJs("(() => { const el = document.querySelector('[data-box-id=\"ab1-parked-board-box\"]'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()");
    await app.waitFor("!!document.querySelector('.board-popup-editor')", { label: 'board popup open (PARKED)' });
    await app.typeKeys(' EDITED');
    await sleep(150);
    const boardDissolvedStateNow = await app.evalJs("document.querySelector('.desk-frame')?.dataset.writing");
    const boardNavRecededNow = await app.evalJs(`({
      pointerEvents: getComputedStyle(document.querySelector('.desk-frame-host .sprint-nav')).pointerEvents,
      hostReceded: document.querySelector('.sprint-nav').closest('[data-chrome-receded]')?.dataset.chromeReceded,
    })`);
    pok('PARKED (was "S3: typing inside a Board text box dissolves the frame too" + "S3 R1: Board\'s sprint-nav row recedes with the rest of the room") — FX4 S5: re-derived via BoardCardPopup\'s own typing instead of the retired inline editor; the SAME dissolve-on-write claim holds',
      boardDissolvedStateNow === 'true' && boardNavRecededNow.pointerEvents === 'none' && boardNavRecededNow.hostReceded === 'true',
      JSON.stringify({ boardDissolvedStateNow, boardNavRecededNow }));
    await app.evalJs("document.querySelector('.board-popup-done').click()");
    await sleep(150);
    // PARKED (TRUST, Dec 18; Nick: "The bars are supposed to come back once the User moves their mouse": the edge dwell is gone, any real mouse move of 12 px or more brings the bars back; a synthetic move is two mouse-typed events 40 px apart). The former, verbatim:
    //> await app.evalJs("window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, bubbles: true }))");
    await app.evalJs("window.dispatchEvent(new PointerEvent('pointermove', { clientX: 400, clientY: 4, pointerType: 'mouse', bubbles: true })); window.dispatchEvent(new PointerEvent('pointermove', { clientX: 440, clientY: 34, pointerType: 'mouse', bubbles: true }))");
    await sleep(500);
    const boardResurfacedNow = await app.evalJs("document.querySelector('.desk-frame')?.dataset.writing");
    const boardNavRestoredNow = await app.evalJs(`({
      pointerEvents: getComputedStyle(document.querySelector('.desk-frame-host .sprint-nav')).pointerEvents,
      hostReceded: document.querySelector('.sprint-nav').closest('[data-chrome-receded]')?.dataset.chromeReceded,
    })`);
    pok('PARKED (was "S3: Board resurfaces on the same pointer-edge dwell rule" + "S3 R1: Board\'s sprint-nav row restores on the same edge-dwell resurface") — FX4 S5: re-derived after closing BoardCardPopup (Done) instead of blurring the retired inline editor',
      boardResurfacedNow === 'false' && boardNavRestoredNow.pointerEvents !== 'none' && boardNavRestoredNow.hostReceded === 'false',
      JSON.stringify({ boardResurfacedNow, boardNavRestoredNow }));

    // hide-workshop (Nick, Oct 23 11:01 am) - three parks, records frozen; each re-verifies the NEW truth from the default leg's observation (parkObs).
    pok('PARKED (was "S2: the mode strip reads exactly Free Write / Draft / Revise / Workshop / Publish") - hide-workshop: Workshop is hidden until built; live successor: S2 [hide-workshop successor]',
      JSON.stringify(parkObs.strip) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']), JSON.stringify(parkObs.strip));
    // SUPERSEDED (Fable, Dec 25: Revise is not drawn on a script until it works there). The old two lines, verbatim:
    //>pok('PARKED (was "S6/finding-5: the mode strip is present on the script surface too, same five strings") - hide-workshop: the same four on script; live successor: S6/finding-5 [hide-workshop successor]',
    //>JSON.stringify(parkObs.scriptStrip) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']), JSON.stringify(parkObs.scriptStrip));
    // SUPERSEDED (Fable, Dec 25, 11:45 pm: Revise is on for a screenplay), verbatim:
    //> pok('PARKED (was "S6/finding-5: the mode strip is present on the script surface too, same five strings") - hide-workshop, then Revise is not drawn on a script: three on script; live successor: S6/finding-5 [revise successor]',
    //> JSON.stringify(parkObs.scriptStrip) === JSON.stringify(['Free Write', 'Draft', 'Publish']), JSON.stringify(parkObs.scriptStrip));
    pok('PARKED (was "S6/finding-5: the mode strip is present on the script surface too, same five strings") - hide-workshop, Revise back on a script: four on script; live successor: S6/finding-5 [revise returns]',
      JSON.stringify(parkObs.scriptStrip) === JSON.stringify(['Free Write', 'Draft', 'Revise', 'Publish']), JSON.stringify(parkObs.scriptStrip));
    // SUPERSEDED by item 17a (Dec 2): Free Write is live on a screenplay, so only Revise remains deferred. The old two lines, verbatim:
    //   pok('PARKED (was "Script: Free Write/Revise/Workshop are deferred (not silently live)") - hide-workshop: Workshop is absent, so only Free Write/Revise remain deferred; live successor: Script [hide-workshop successor]',
    //     JSON.stringify(parkObs.scriptDeferred) === JSON.stringify(['Free Write', 'Revise']), JSON.stringify(parkObs.scriptDeferred));
    // SUPERSEDED (Fable, Dec 25: the same). The old two lines, verbatim:
    //>pok('PARKED (was "Script: Free Write/Revise/Workshop are deferred (not silently live)") - hide-workshop, then item 17a: Workshop is absent and Free Write is live on a screenplay, so only Revise remains deferred; live successor: Script [item 17a successor]',
    //>JSON.stringify(parkObs.scriptDeferred) === JSON.stringify(['Revise']), JSON.stringify(parkObs.scriptDeferred));
    pok('PARKED (was "Script: Free Write/Revise/Workshop are deferred (not silently live)") - hide-workshop, item 17a, then Revise is not drawn on a script: nothing remains deferred; live successor: Script [revise successor]',
      parkObs.scriptDeferred.length === 0, JSON.stringify(parkObs.scriptDeferred));

    // T1 (Fable, Dec 1, 3:40 pm, option B) - the silent "saved" is retired. The old line, verbatim, was:
    //   ok('S4: no "All changes saved" / "Saving…" text speaks anywhere on the framed surface', await app.evalJs("!document.body.innerText.includes('All changes saved') && !document.body.innerText.includes('Saving…')"));
    // The new truth is re-verified from the default leg's observation (parkObs.saveWords): "All changes saved" is still never said; "Saving…" and "Saved" may be, outside the writing surface.
    pok('PARKED (was "S4: no \"All changes saved\" / \"Saving…\" text speaks anywhere on the framed surface") - T1: Saving… and Saved now speak quietly in the corner cluster; live successor: S4 [saved-quiet successor]',
      !!parkObs.saveWords && parkObs.saveWords.allChangesSaved === false && parkObs.saveWords.words.every((inEditor) => inEditor === false), JSON.stringify(parkObs.saveWords));

    return parkedChecks;
  });
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nAB1 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed, all retired-check successors green`
    : `\nAB1 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const allChecks = checks.concat(parkedChecks);
const pass = allChecks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nAB1 VERIFY: PASS (${allChecks.length} checks)` : `\nAB1 VERIFY: FAIL — ${allChecks.filter((c) => !c.pass).length}/${allChecks.length} failed`);
process.exit(pass ? 0 : 1);
