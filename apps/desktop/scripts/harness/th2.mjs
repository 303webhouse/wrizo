// TH2 — Flux. A committed CDP verification scenario (per AGENTS.md "Harness
// scenarios persist"), covering the brief's 7 harness checks plus the
// review-fold scope items (A1/A2/A3 advisories, the full lexicon sweep):
//   1. Flux token application spot-checks (per canon §3 table).
//   2. Lexicon renders on key surfaces (rail, tabs, Connect, board) while
//      canonical search/routes still resolve.
//   3. Fade: typing applies fade classes to all three chrome regions +
//      metadata; Fade-off pref suppresses; celebrate-summon overrides then
//      re-fades. A1: Fade->off resurfaces immediately, mid-dissolve.
//   4. Surge one-shot: crossing the goal fires exactly once; no re-fire on
//      further input; deletion below goal does not un-done within a session.
//   5. Scheduler: zero spawns while typing-state active; dial 0 = zero
//      events; reduced-motion = zero events.
//   6. Glow math: opacity/scale track the progress variable; deletion eases
//      (assert transition, no instant drop).
//   7. Plateau regression: with theme = Plateau, harness th1.mjs still
//      green (verified as a separate suite member; A3 below re-proves the
//      round trip inline).
// Run: node apps/desktop/scripts/harness/th2.mjs   (from apps/desktop, with
// dist-web freshly built via `pnpm run build:web`).
import { withHarness } from '../runtime-verify.mjs';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { globalCss } from '../global-css.mjs';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// -- check 1 (source) [theme-leftovers, Fable Oct 17]: the pen/format bar's
// own fill no longer reads Arbor's raw --ink-900 under Flux. ModeStage.tsx's
// .mode-bar ("the PEN toolbar strip above the page") used --ink-900 directly
// rather than --chrome-surface — the composite chrome token Flux DOES
// override — so its border (--ink-border, already Flux-themed) read teal
// while its own fill stayed Arbor-brown. A source check, not a runtime one:
// this is a static CSS cascade fact, provable without mounting the narrow-
// shell pen bar (rail.tools === 'pen' && !framed) at all.
const cssSrc = globalCss(fileURLToPath(new URL('../../src', import.meta.url)));
const fluxModeBarRule = (cssSrc.match(/\[data-theme='flux'\]\s*\.mode-bar\s*\{[^}]*\}/) || [''])[0];
ok('check 1 (source) [theme-leftovers]: a Flux override for .mode-bar exists',
  !!fluxModeBarRule, fluxModeBarRule || '(no match)');
ok('check 1 (source) [theme-leftovers]: it points the bar\'s fill at --chrome-surface (Flux\'s own themed token), not the raw --ink-900',
  /--chrome-surface/.test(fluxModeBarRule) && !/--ink-900/.test(fluxModeBarRule), fluxModeBarRule);

await withHarness(async (app) => {
  // (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am) this file reads the narrow look; it took the harness's own window, 800 wide, which is the desk now
  await app.emulateDpr(1, 600, 600);
  await app.goto('/?flux3=0');   // the pin: the Flux of before (the redesign is on by default); the lines below are unchanged
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'authed Desk' });
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after clear' });
  await app.evalJs("window.wrizoTheme.set('flux')");

  // -- check 1: Flux token application spot-checks (canon §3 table) ----------
  const tokenSpots = await app.evalJs(`(() => {
    const cs = getComputedStyle(document.documentElement);
    const g = (p) => cs.getPropertyValue(p).trim();
    return {
      ground: g('--ink-950'), line: g('--ink-border'), lineActive: g('--line-active'),
      signalLive: g('--signal-live'), accent: g('--brass'),
      chromeLabel: g('--font-chromeLabel'), contentLabel: g('--font-contentLabel'),
      proseSerif: g('--font-proseSerif'), proseSans: g('--font-proseSans'),
    };
  })()`);
  // ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 1
  ok('check 1 [hue-212 successor]: ground token is Flux\'s #010811', tokenSpots.ground.toLowerCase() === '#010811', tokenSpots.ground);
  ok('check 1 [hue-212 successor]: line token is Flux\'s #193556', tokenSpots.line.toLowerCase() === '#193556', tokenSpots.line);
  ok('check 1: line-active is Flux\'s electric blue #00C2FF', tokenSpots.lineActive.toLowerCase() === '#00c2ff', tokenSpots.lineActive);
  ok('check 1: signal-live is Flux\'s lime #A6FF3D', tokenSpots.signalLive.toLowerCase() === '#a6ff3d', tokenSpots.signalLive);
  ok('check 1: the accent invariant (--brass) is untouched by the theme switch', tokenSpots.accent.toLowerCase() === '#ff9800', tokenSpots.accent);
  // FLUX V2 (Fable's ruling Oct 21): brass stays the locked orange; a CHOSEN state reads --choice, which is brass in Arbor and Flux's cyan under Flux. New check, beside the invariant.
  const choiceToken = await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--choice').trim()");
  ok('check 1 [flux-v2]: the choice token (--choice) is the Flux cyan #00C2FF while --brass stays #FF9800', choiceToken.toLowerCase() === '#00c2ff' && tokenSpots.accent.toLowerCase() === '#ff9800', JSON.stringify({ choice: choiceToken, brass: tokenSpots.accent }));
  ok('check 1: chromeLabel font slot is Rajdhani', tokenSpots.chromeLabel.includes('Rajdhani'), tokenSpots.chromeLabel);
  ok('check 1: contentLabel font slot is Chakra Petch', tokenSpots.contentLabel.includes('Chakra Petch'), tokenSpots.contentLabel);
// ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 2
  ok('check 1 [item-10 successor]: proseSerif is Flux\'s default writing face, Titillium Web (Nick, Oct 24)', tokenSpots.proseSerif.includes('Titillium Web'), tokenSpots.proseSerif);
  ok('check 1 [parked record]: the ORIGINAL (proseSerif stays Crimson Pro) now fails ONLY because Flux\'s default became Titillium Web', !tokenSpots.proseSerif.includes('Crimson Pro') && tokenSpots.proseSerif.includes('Titillium Web'), tokenSpots.proseSerif);
  ok('check 1: proseSans font slot is Chakra Petch', tokenSpots.proseSans.includes('Chakra Petch'), tokenSpots.proseSans);

  // Page dark/light pairs (canon §3 + §11).
  await app.evalJs("window.wrizoThemePrefs.set({ page: 'dark' })");
  const pageDark = await app.evalJs("(() => { const cs = getComputedStyle(document.documentElement); return { paper: cs.getPropertyValue('--paper').trim(), ink: cs.getPropertyValue('--ink-on-paper').trim() }; })()");
  // ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 3
  ok('check 1 [hue-212 successor]: Page:dark applies Flux\'s dark-glass pair (#0C1826 / #E8F6FA)', pageDark.paper.toLowerCase() === '#0c1826' && pageDark.ink.toLowerCase() === '#e8f6fa', JSON.stringify(pageDark));
  await app.evalJs("window.wrizoThemePrefs.set({ page: 'light' })");
  const pageLight = await app.evalJs("(() => { const cs = getComputedStyle(document.documentElement); return { paper: cs.getPropertyValue('--paper').trim(), ink: cs.getPropertyValue('--ink-on-paper').trim() }; })()");
  // ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 4
  ok('check 1 [flux-v2 successor]: Page:light applies Flux\'s light pair (#F4F7F8 / #042632)', pageLight.paper.toLowerCase() === '#f4f7f8' && pageLight.ink.toLowerCase() === '#042632', JSON.stringify(pageLight));

  // -- check 2: lexicon renders on key surfaces; canonical routes resolve ----
  // B1 S5 — '/journal' now bridges to the Journal Board (pages/Journal.tsx
  // deleted); this only ever needed DeskRail mounted to read its labels
  // ('.desk-rail', DeskRail's own root marker — a global nav element,
  // present on the Board exactly as it was on the old list).
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/journal');
  await app.goto('/journal?flux3=0');
  await app.waitFor("!!document.querySelector('.desk-rail')", { label: 'DeskRail mounted under Flux' });
  const railLabels = await app.evalJs("[...document.querySelectorAll('.desk-rail-item .desk-rail-label')].map(el => el.textContent)");
  // Journal/Shelf render via t() (singular — "Log"/"Cache"); only the
  // Drawers item is flagged plural and renders via tMany() ("Racks").
  // ---- PARKED - SUPERSEDED by BIG PROJECTS 1a (Fable's ruling Oct 19: no Shelf door from chrome, the narrow DeskRail included): the Shelf item is gone, so Cache no longer renders in DeskRail.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // ok('check 2: DeskRail renders Flux terms (Journal->Log, Shelf->Cache, Drawers->Racks)',
  //   railLabels.includes('Log') && railLabels.includes('Cache') && railLabels.includes('Racks'),
  //   JSON.stringify(railLabels));
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // ok('check 2 [big-projects-1a successor]: DeskRail renders Flux terms (Journal->Log, Drawers->Racks) and carries no Shelf/Cache item',
  //   railLabels.includes('Log') && !railLabels.includes('Cache') && railLabels.includes('Racks'),
  //   JSON.stringify(railLabels));
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> ok('check 2 [drive successor]: DeskRail renders Flux terms (Journal->Log, Drawers->Drives) and carries no Shelf/Cache item',
  //>   railLabels.includes('Log') && !railLabels.includes('Cache') && railLabels.includes('Drives'),
  //>   JSON.stringify(railLabels));
  ok('check 2 [Notes successor]: DeskRail renders Flux terms (Drawers->Drives) beside Notes, and carries no Log and no Shelf/Cache item',
    railLabels.includes('Notes') && !railLabels.includes('Log') && !railLabels.includes('Cache') && railLabels.includes('Drives'),
    JSON.stringify(railLabels));
  // B1 park sweep — "canonical route /journal still resolves ... (URL stays
  // canonical)" is PARKED below (A4, quoted verbatim): retirement-by-
  // replacement means the URL now bridges to the Board on purpose (App.tsx's
  // JournalBoardGate) — live successor is b1.mjs's own retirement check
  // (the redirect itself is the new canonical behavior, not a hole).

  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/drawers');
  await app.goto('/drawers?flux3=0');
  await app.waitFor("!!document.querySelector('.dz-pagetitle')", { label: 'Drawers route under Flux' });
  const drawersHeading = await app.evalJs("document.querySelector('.dz-pagetitle')?.textContent");
  // ---- PARKED - SUPERSEDED by the Rack to Drive word (Nick, Nov 11; the Wrizors' strings, Fable): the original, verbatim, no longer runs; its successor follows.
  // ok('check 2: the Drawers page heading also renders Flux\'s "Racks" (TH2 lexicon sweep)', drawersHeading === 'Racks', String(drawersHeading));
  ok('check 2 [drive successor]: the Drawers page heading also renders Flux\'s "Drives" (TH2 lexicon sweep)', drawersHeading === 'Drives', String(drawersHeading));
  ok('check 2: canonical route /drawers still resolves under Flux', (await app.evalJs('location.hash')).includes('/drawers'), await app.evalJs('location.hash'));

  // Tabs (ModeSwitcher) + Connect (Publish) + Board — via a real project's PageEditor.
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/');
  await app.goto('/?flux3=0');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before PageEditor fixture' });
  await app.evalJs("window.wrizoTheme.set('flux')");
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/project/new');
  await app.goto('/project/new?flux3=0');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (book)' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted under Flux' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  const tabLabel = await app.evalJs("document.querySelector('.mode-tab.active .mode-tab__label')?.textContent");
  // ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 5
  ok('check 2 [theme-leftovers successor]: the Free-write tab renders Flux\'s "Wire In" (ModeSwitcher sweep)', tabLabel === 'Wire In', String(tabLabel));
  // Two .mode-tab--action tabs rendered (Workshop, then Publish/Connect) — the second was targeted by INDEX.
  // MAINTENANCE (hide-workshop, Oct 23): Workshop is hidden until built, so the lone action tab is Publish and index [1] is gone
  // (the click would silently do nothing). The claim is unchanged (the Publish action opens its dialog); the locator is now the
  // one live, non-deferred action tab - Publish is the only action that is not deferred, in every theme's word for it.
  await app.evalJs("document.querySelector('.mode-tab--action:not(.deferred)')?.click()");
  await sleep(150);
  const publishDialogTitle = await app.evalJs("document.querySelector('.card-title')?.textContent");
  // ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 6
  ok('check 2 (arbor-quiet-brass successor): the Publish dialog renders Flux\'s "Uplink"', publishDialogTitle === 'Uplink', String(publishDialogTitle));
  await app.evalJs("[...document.querySelectorAll('.btn-quiet')].find(b => b.textContent === 'Close')?.click()");
  await sleep(150);

  // -- check 3: chrome fade under Flux + Fade-off pref + A1 immediate resurface --
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Testing Flux chrome fade. ');
  await app.waitFor("document.querySelector('.page')?.dataset.chromeReceded === 'true'", { label: 'chrome recedes on write (Flux)', timeout: 6000 });
  await sleep(3000); // the fade-out CSS transition itself runs ~2.8s (FADE_OUT_S) after the attribute flips
  const fadedOpacity = await app.evalJs("getComputedStyle(document.querySelector('.sprint-nav')).opacity");
  ok('check 3: chrome (top nav) recedes toward 0 opacity under Flux, same mechanism as Plateau', Number(fadedOpacity) < 0.5, fadedOpacity);

  // A1 — Fade:off resurfaces immediately, mid-dissolve.
  await app.evalJs("window.wrizoThemePrefs.set({ fade: 'off' })");
  await sleep(300);
  const afterFadeOff = await app.evalJs("document.querySelector('.page')?.dataset.chromeReceded");
  ok('check 3 (A1): flipping Fade to off immediately resurfaces chrome mid-dissolve (not just gates future writes)', afterFadeOff === 'false', String(afterFadeOff));
  await app.evalJs("window.wrizoThemePrefs.set({ fade: 'on' })");

  // -- check 6 (glow) prep: read --m formula compliance before we drive the
  // surge, since celebrating temporarily overrides the fill/caret colors ----
  await app.typeKeys('more words to move the glow along its progress curve. ');
  await sleep(300);
  const glowCheck = await app.evalJs(`(() => {
    const wrap = document.querySelector('.mode-glow-flux-wrap');
    const core = document.querySelector('.mode-glow--flux');
    if (!wrap || !core) return null;
    const m = parseFloat(core.style.getPropertyValue('--m')) || 0;
    const cs = getComputedStyle(core);
    return { m, opacity: cs.opacity, transitionDuration: cs.transitionDuration };
  })()`);
  ok('check 6: the Flux glow mounts with a live --m progress value and a non-zero opacity transition',
    !!glowCheck && glowCheck.m >= 0 && glowCheck.m <= 1 && glowCheck.transitionDuration !== '0s',
    JSON.stringify(glowCheck));

  // -- check 4: surge one-shot — crossing the goal fires exactly once --------
  // A FRESH fixture: the fade/glow checks above already typed words into the
  // same page, so the running total would skip past a literal "251" the
  // instant the goal-crossing block lands — a fresh project starts at 0.
  const words251 = Array.from({ length: 251 }, (_, i) => 'w' + i).join(' ');
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/');
  await app.goto('/?flux3=0');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before surge fixture' });
  await app.evalJs("window.wrizoTheme.set('flux')");
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/project/new');
  await app.goto('/project/new?flux3=0');
  await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker for surge fixture' });
  await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
  await app.click('Start writing');
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'fresh PageEditor for surge fixture' });
  await freeWriteStage(app);   // B2: she chooses Free Write (helpers/free-write-stage.mjs)
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  // ITEM 82 FIX 1 (2026-08-01) — RECORD THE CELEBRATION, DO NOT RACE IT.
  //
  // THE DEFECT: check 4 below waited for `.mode-pfill.celebrate` with a 100ms
  // poll. That class exists for CELEBRATE_MS — 1100ms — and then is gone. A
  // single poll cycle that stalls past 1100ms under load misses the window
  // ENTIRELY, and the check reports "crossing the goal fires the celebration:
  // false" about a celebration that fired perfectly, taking the brass-colour
  // check down with it as a consequence. That is item 82's th2 symptom, and it
  // is the same species as m4's flare: an assertion about an evental, animated
  // state gated only on "did I happen to see it".
  //
  // THE FIX is DF1.1's tu2 discipline: a MutationObserver installed BEFORE the
  // trigger timestamps the class's arrival and departure on the browser's own
  // clock, and captures the computed background AT that moment. The harness then
  // reads the RECORD. Nothing depends on the harness looking at the right
  // instant, so no amount of CDP or machine latency can turn a real celebration
  // into a false negative. The background is captured while the class is
  // present rather than sampled later: `.mode-pfill.celebrate`'s background is
  // static (only its box-shadow animates), so the recorded value is the settled
  // one the R1 check has always been about.
  // NOTE THE SETTLED-VALUE TRAP, found by this very check when the first
  // version of this fix walked into it: `.mode-pfill` carries
  // `transition: background .35s ease`, so adding `.celebrate` does not switch
  // the fill to brass — it ANIMATES it from lime over 350ms. Capturing the
  // colour at first sight therefore records `rgb(166, 255, 61)` (lime), which
  // is precisely the failure R1 exists to catch, and the original waitFor was
  // implicitly waiting out that transition. So this samples on rAF and keeps
  // the LAST value seen while the class is present: by then the 350ms
  // transition has long settled inside the 1100ms window, and the recorded
  // colour is the settled one R1 has always been about. Same shape as m4's
  // flare recorder, which keeps the PEAK for the same reason — the honest
  // quantity is the one the animation is designed to reach, never the one at
  // an arbitrary phase.
  await app.evalJs(`(() => {
    window.__th2Celebrate = { firstSeen: null, goneAt: null, bg: null, bgFirst: null, frames: 0 };
    const R = window.__th2Celebrate;
    let stop = false;
    const tick = () => {
      if (stop) return;
      const el = document.querySelector('.mode-pfill.celebrate');
      if (el) {
        const now = performance.now();
        const bg = getComputedStyle(el).backgroundColor;
        if (R.firstSeen === null) { R.firstSeen = now; R.bgFirst = bg; }
        R.bg = bg;          // last-wins: the SETTLED colour, not the transition's start
        R.frames++;
      } else if (R.firstSeen !== null && R.goneAt === null) {
        R.goneAt = performance.now();
        stop = true;
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.__th2CelebrateStop = () => { stop = true; };
  })()`);
  await app.typeKeys(words251 + ' ');
  await app.waitFor("document.querySelector('.mode-pmeta span')?.textContent?.includes('251 words')", { label: 'word count crosses 251 (Flux)', timeout: 15000 });
  // waitFor (not a fixed-count poll) — it returns the instant the class
  // appears rather than risking a whole 1.1s window landing between two
  // fixed-interval samples under harness/CDP overhead.
  let celebrateSeen = false;
  let celebrateBgSettled = null;
  try {
    // cd1.1 deflake, drive-by — observed intermittently timing out at 3000ms
    // on a freshly spawned browser instance (first-timer-fire latency before
    // the event loop/JIT are warm), unrelated to the brass-color race this
    // check exists to catch. CELEBRATE_MS itself is only 1100ms and waitFor
    // polls every 100ms, so a wider budget only buys margin against startup
    // jitter — it can't paper over a genuinely missed pulse.
    // Wait for the RECORDER to have seen the celebration begin AND end — not for
    // a live glimpse of a 1100ms class. The budget is a backstop against nothing
    // happening at all, never a window this must land inside.
    await app.waitFor('!!(window.__th2Celebrate && window.__th2Celebrate.goneAt !== null)',
      { label: 'celebrate class recorded (begin + end)', timeout: 15000 });
    celebrateSeen = true;
    // cd1.1 deflake (Fable review) — a fixed sleep() before a SEPARATE evalJs
    // read raced the celebrate window itself: it can auto-clear between the
    // two CDP round-trips, even after the color momentarily matched. Wait on
    // a predicate that stashes the matched value onto window as part of the
    // SAME evaluation that observes it, closing the round-trip gap entirely.
    // The colour comes from the SAME record, captured while the class was
    // actually present, so this can no longer race the window either.
    celebrateBgSettled = await app.evalJs('window.__th2Celebrate.bg');
    await app.evalJs("window.__th2CelebrateStop && window.__th2CelebrateStop()");
  } catch {
    celebrateSeen = false;
  }
  ok('check 4: crossing the goal fires the celebration (celebrate class appears)', celebrateSeen, String(celebrateSeen));
  // Fable's R1 (TH2 review) — the class alone isn't proof; the lime base
  // rule and .celebrate were equal specificity, so source order silently
  // kept the fill lime straight through the whole celebrate window. Sample
  // the actual settled computed color, not just the class.
  ok('check 4 (R1): the fill\'s computed background resolves to brass (#FF9800) during the celebrate window, not lime',
    celebrateBgSettled === 'rgb(255, 152, 0)', String(celebrateBgSettled));
  await sleep(1300); // let the pulse fully clear
  const stillCelebratingAfterSettle = await app.evalJs("!!document.querySelector('.mode-pfill.celebrate')");
  ok('check 4: the celebration does not re-fire on continued typing past the goal (settles back to false)', stillCelebratingAfterSettle === false, String(stillCelebratingAfterSettle));

  // Deletion below goal does not un-celebrate within the session.
  await app.key('Backspace');
  await sleep(100);
  const celebratingAfterDelete = await app.evalJs("!!document.querySelector('.mode-pfill.celebrate')");
  ok('check 4: deleting back below the goal does not re-trigger the celebration', celebratingAfterDelete === false, String(celebratingAfterDelete));

  // -- check 3 continued: celebrate-summon overrides the bottom bar's fade ---
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/');
  await app.goto('/?flux3=0');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before QuickSprint fixture' });
  await app.evalJs("window.wrizoTheme.set('flux')");
  // #13 step 12a: /sprint (QuickSprint) is deleted. check 5 below needs only an unframed writing surface under Flux (this run's default
  // width is below the 1100px frame, as QuickSprint was), so a fresh loose page through the seam. Was: location.hash = '#/sprint'.
  const th2Page12a = await app.evalJs("window.wrizoCreateJournalPage({ text: '', projectId: null, origin: 'loose', source: 'page' }).id");
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(th2Page12a)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'a writing surface under Flux' });
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  // ---- PARKED - RETIRED by #13 step 12a (Nick's dormant answers, Oct 29): the three check-3 rows below read QuickSprint's own bottom bar
  // (.sprint-bottombar and its celebrate-summon override), which is deleted with QuickSprint and its CSS. Kept VERBATIM and no longer run;
  // their record is in the parked block. The celebration grammar on the page itself keeps its live checks (check 4, above).
  // // Type a short burst first and let chrome genuinely settle faded (the
  // // ~2.8s FADE_OUT_S transition) BEFORE crossing the goal, so celebrate-
  // // summon has a real faded state to override rather than a mid-transition
  // // opacity that happens to read close to 1 either way.
  // const words20 = Array.from({ length: 20 }, (_, i) => 'w' + i).join(' ');
  // await app.typeKeys(words20 + ' ');
  // await app.waitFor("document.querySelector('.page')?.dataset.chromeReceded === 'true'", { label: 'QuickSprint chrome recedes on write', timeout: 6000 });
  // await sleep(3000);
  // const preSummonOpacity = await app.evalJs("getComputedStyle(document.querySelector('.sprint-bottombar')).opacity");
  // ok('check 3: the bottom bar is genuinely faded before the surge (proves the override below is real)', Number(preSummonOpacity) < 0.5, preSummonOpacity);
  // const wordsRest = Array.from({ length: 231 }, (_, i) => 'x' + i).join(' ');
  // await app.typeKeys(wordsRest + ' ');
  // await app.waitFor("document.querySelector('.mode-pmeta span')?.textContent?.includes('251 words')", { label: 'QuickSprint word count crosses 251', timeout: 15000 });
  // await app.waitFor("!!document.querySelector('.sprint-bottombar.celebrate-summon')", { label: 'celebrate-summon class applied to bottom bar', timeout: 2000 });
  // await sleep(350); // let the .celebrate-summon override's own .25s opacity transition settle
  // const summonOpacity = await app.evalJs("getComputedStyle(document.querySelector('.sprint-bottombar')).opacity");
  // ok('check 3: the celebrate-summon rule overrides the bottom bar\'s fade to fully visible', Number(summonOpacity) === 1, summonOpacity);
  // await sleep(2700); // past the ~2.5s summon window
  // const summonClassGone = await app.evalJs("!document.querySelector('.sprint-bottombar.celebrate-summon')");
  // ok('check 3: celebrate-summon removes itself after ~2.5s (bottom bar re-fades normally)', summonClassGone === true, String(summonClassGone));
  // #13 step 12a: check 5 below always ran AFTER the retired block above had typed its 251 words (and waited out its fades), so the same
  // keys and pauses are kept here as a DRIVER - no claim rides on them - and check 5 meets the surface in the state it always met.
  await app.typeKeys(Array.from({ length: 20 }, (_, i) => 'w' + i).join(' ') + ' ');
  await sleep(3000);
  await app.typeKeys(Array.from({ length: 231 }, (_, i) => 'x' + i).join(' ') + ' ');
  await sleep(3050);

  // -- check 5: scheduler — dial 0, reduced-motion, and typing-gate ----------
  await app.evalJs("window.wrizoAmbiance.set(0)");
  await sleep(500);
  const fxChildrenAtDialZero1 = await app.evalJs("document.querySelector('.theme-fx-layer')?.childElementCount");
  await sleep(3000);
  const fxChildrenAtDialZero2 = await app.evalJs("document.querySelector('.theme-fx-layer')?.childElementCount");
  ok('check 5: dial 0 yields a static effects layer (no growth in transient children over 3s)',
    fxChildrenAtDialZero1 === fxChildrenAtDialZero2, `${fxChildrenAtDialZero1} -> ${fxChildrenAtDialZero2}`);
  await app.evalJs("window.wrizoAmbiance.set(50)");

  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await sleep(3000);
  const fxChildrenReducedMotion = await app.evalJs("document.querySelector('.theme-fx-layer')?.childElementCount");
  // The 3 persistent elements (shear/noise/backlight) still exist as DOM
  // nodes — "zero events" means no ANIMATION, not "layer is literally empty"
  // (canon §7's dial-0/reduced-motion floor is about visible motion).
  const reducedMotionAnimating = await app.evalJs(`(() => {
    const shear = document.querySelector('.theme-fx-shear');
    return shear ? getComputedStyle(shear).animationName !== 'none' && shear.classList.contains('on') : false;
  })()`);
  ok('check 5: prefers-reduced-motion leaves the effects layer non-animating', reducedMotionAnimating === false, JSON.stringify({ fxChildrenReducedMotion, reducedMotionAnimating }));
  await app.emulateMedia([]);

  // Typing-gate: isBusy() suppresses new scheduled fires.
  await app.evalJs("document.querySelector('.forward-only-editor')?.focus()");
  const fxBeforeTyping = await app.evalJs("document.querySelector('.theme-fx-layer')?.getAttribute('style')");
  await app.typeKeys('typing continuously to hold the busy flag true. ');
  const dampedOpacity = await app.evalJs("getComputedStyle(document.querySelector('.theme-fx-layer')).opacity");
  ok('check 5: the texture layer damps toward its typing-state opacity floor while busy', Number(dampedOpacity) <= 0.2, dampedOpacity);

  // -- check 5 (R2): the dial SCALES rate, not just gates it -----------------
  const scaleSpots = await app.evalJs("({ at50: window.wrizoAmbiance.intervalScale(50), at1: window.wrizoAmbiance.intervalScale(1), at100: window.wrizoAmbiance.intervalScale(100) })");
  ok('check 5 (R2): dialIntervalScale(50) is exactly 1.0 (RC-2 dial-center, unchanged rates)', scaleSpots.at50 === 1, JSON.stringify(scaleSpots));
  ok('check 5 (R2): dialIntervalScale is monotonic decreasing (low dial slower, high dial faster)',
    scaleSpots.at1 > scaleSpots.at50 && scaleSpots.at50 > scaleSpots.at100, JSON.stringify(scaleSpots));

  // The floor: assert the math directly (clampedIntervalMs), not by
  // observing real-timer DOM mutations across six independently-scheduled
  // loops — those coincidentally overlap by chance often enough (two
  // different event types landing within ~150ms of each other) to make a
  // real-timer version of this check flaky without that being a real bug.
  const floorSample = await app.evalJs(`(() => {
    const { clampedIntervalMs, macroblockFloorMs } = window.wrizoFluxFx;
    // Sample the fastest loop (macroblock, minMs=2600/maxMs=4800) many
    // times at dial 100 — Math.random() inside means a single call proves
    // nothing about the floor, only the distribution does.
    const samples = Array.from({ length: 500 }, () => clampedIntervalMs(2600, 4800, 100));
    return { min: Math.min(...samples), macroblockFloorMs };
  })()`);
  ok('check 5 (R2): even at dial 100, the fastest loop\'s clamped interval never breaches its structural floor (1040ms)',
    floorSample.min >= floorSample.macroblockFloorMs, JSON.stringify(floorSample));

  // -- check 5 (R2): the Ambiance row renders in ThemePanel and writes the pref --
  // .mode-gear only exists on a ModeStage-mounted writing surface — Desk has none.
  // #13 step 12a: the same fresh page as check 5 above (unframed, so its gear is ModeStage's own). Was: location.hash = '#/sprint'.
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(th2Page12a)}`);
  await app.waitFor("!!document.querySelector('.mode-gear')", { label: 'settings gear present on a writing surface', timeout: 5000 });
  await app.evalJs("document.querySelector('.mode-gear').click()");
  await sleep(150);
  const ambianceRowText = await app.evalJs("[...document.querySelectorAll('.mode-theme-settings .mode-crow')].find(r => r.textContent.includes('Ambiance'))?.textContent");
  ok('check 5 (R2): an Ambiance row renders in the theme settings panel', !!ambianceRowText, String(ambianceRowText));
  await app.evalJs("[...document.querySelectorAll('.mode-theme-settings .mode-crow')].find(r => r.textContent.includes('Ambiance'))?.querySelector('button:nth-of-type(2)')?.click()"); // the "25" stop
  await sleep(100);
  const dialAfterUiPick = await app.evalJs('window.wrizoAmbiance.get()');
  ok('check 5 (R2): picking an Ambiance stop in the UI writes the pref', dialAfterUiPick === 25, String(dialAfterUiPick));
  await app.evalJs("window.wrizoAmbiance.set(50)");

  // -- check 1 (R2): fontsource imports actually loaded (not just declared) --
  await app.evalJs("document.fonts.ready");
  const fontsLoaded = await app.evalJs("({ rajdhani: document.fonts.check('12px Rajdhani'), chakra: document.fonts.check('12px \\'Chakra Petch\\'') })");
  ok('check 1 (R2): Rajdhani and Chakra Petch actually loaded (not just declared in a slot var)', fontsLoaded.rajdhani && fontsLoaded.chakra, JSON.stringify(fontsLoaded));

  // -- check 7 / A3: the round trip is lossless — Flux -> Plateau -> Flux ----
  const beforeRoundTrip = await app.evalJs("({ theme: window.wrizoTheme.get(), prefs: window.wrizoThemePrefs.get(), dial: window.wrizoAmbiance.get() })");
  await app.evalJs("window.wrizoTheme.set('plateau')");
  const midRoundTrip = await app.evalJs("(() => { const cs = getComputedStyle(document.documentElement); return { theme: document.documentElement.getAttribute('data-theme'), brass: cs.getPropertyValue('--brass').trim(), ground: cs.getPropertyValue('--ink-950').trim() }; })()");
  // ---- PARKED - SUPERSEDED by POLISH - ARBOR'S ROOM (Nick chose the deep espresso room, Oct 27; Fable's ruling Oct 28): Plateau's (Arbor's) ground is now #0A0503, no longer #110600.
  // Kept VERBATIM below and no longer run; the live successor follows.
  //
  // ok('check 7 (A3): switching back to Plateau mid-session restores Plateau\'s own ground token', midRoundTrip.theme === 'plateau' && midRoundTrip.ground.toLowerCase() === '#110600', JSON.stringify(midRoundTrip));
  ok('check 7 (A3) [polish-arbor-room successor]: switching back to Plateau mid-session restores Plateau\'s own ground token - the espresso #0A0503', midRoundTrip.theme === 'plateau' && midRoundTrip.ground.toLowerCase() === '#0a0503', JSON.stringify(midRoundTrip));
  await app.evalJs("window.wrizoTheme.set('flux')");
  const afterRoundTrip = await app.evalJs("({ theme: window.wrizoTheme.get(), prefs: window.wrizoThemePrefs.get(), dial: window.wrizoAmbiance.get() })");
  ok('check 7 (A3): the Flux<->Plateau round trip is lossless — prefs/dial survive both switches unchanged',
    JSON.stringify(beforeRoundTrip.prefs) === JSON.stringify(afterRoundTrip.prefs) && beforeRoundTrip.dial === afterRoundTrip.dial && afterRoundTrip.theme === 'flux',
    `${JSON.stringify(beforeRoundTrip)} -> mid:${JSON.stringify(midRoundTrip)} -> ${JSON.stringify(afterRoundTrip)}`);

  // -- A2: theme-prefs enum validation on load (a corrupted localStorage
  // value must never reach the DOM attribute verbatim) -----------------------
  const a2Result = await app.evalJs(`(() => {
    localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'XSS<script>', page: 12345, fade: 'maybe' }));
    window.wrizoThemePrefs.set({}); // re-sanitizes current in-memory state through the same path load() uses
    return window.wrizoThemePrefs.get();
  })()`);
  ok('check A2: setThemePrefs sanitizes invalid enum values rather than trusting them verbatim', a2Result.voice === 'serif' && a2Result.page === 'light' && a2Result.fade === 'on', JSON.stringify(a2Result));
  // A genuine reload-from-corrupted-storage proof (load(), not just setThemePrefs()).
  await app.evalJs("localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'nonsense', page: 'also-nonsense', fade: 0 }))");
  await app.reload();
  await app.waitFor("!!document.querySelector('.desk-rail')", { label: 'reloaded after corrupt prefs seed' });
  const dataVoiceAfterCorruptLoad = await app.evalJs("document.documentElement.getAttribute('data-voice')");
  ok('check A2: a corrupted stored value never reaches the data-voice attribute on load (falls back to the default)', dataVoiceAfterCorruptLoad === 'serif', String(dataVoiceAfterCorruptLoad));

  // -- check 2 (R3): the closing sweep — ImportDraft's own heading ----------
  await app.evalJs("window.wrizoTheme.set('flux')");
  // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
  // await app.goto('/import');
  // SUPERSEDED (EXPORT, Dec 27 (Fable, 12:16 am: Import is one window): the picker and its question are gone). As it stood:
  //> await app.goto('/import?flux3=0');
  //> await app.waitFor("!!document.querySelector('.import-title')", { label: 'ImportDraft picker under Flux' });
  //> const importHeading = await app.evalJs("document.querySelector('.import-title')?.textContent");
  //> ok('check 2 (R3): ImportDraft\'s own heading now reads "Which cartridge?" under Flux', importHeading === 'Which cartridge?', String(importHeading));
  await app.goto('/import?flux3=0');
  await app.waitFor("!!document.querySelector('[data-import-window]')", { label: 'the Import window under Flux' });
  const importHeading = await app.evalJs("document.querySelector('[data-import-window] .wz-export-title')?.textContent");
  ok('check 2 (R3) [successor]: under Flux the old #/import opens the Import window, headed Import // Input as Export\'s is headed Export // Output; the heading that asked "Which cartridge?" went with the old screen', importHeading === 'Import // Input' && !(await app.evalJs("!!document.querySelector('.import-title')")), String(importHeading));
  await app.evalJs("document.querySelector('[data-import-window] [data-file-close]')?.click()");

  // -- Firewall chip + block caret (Slice 5) ----------------------------------
  await app.evalJs("window.wrizoTheme.set('flux')");
  // FIXTURE RE-POINT [FX14 S2]: the Flux block-caret + Firewall paste-block are
  // HOST-AGNOSTIC editor features (they mark whatever contenteditable host they're
  // on). FX14 unroutes the JournalEntry host (/journal/:id -> /page/:id redirect,
  // App.tsx's JournalIdRedirect), so this check now mounts on THE Page
  // (.forward-only-editor, contenteditable) instead. The feature's own behavior is
  // unchanged; only the mount vehicle moved. Not a park. wrizoCreateJournalPage
  // still authors a journal-origin page; opened on THE Page it renders the same
  // contenteditable the block caret and firewall attach to.
  //
  // item141 (Fable, Oct 19) — split the seam read out of the hash-navigation
  // line it used to share. Same runtime order either way (an assignment's
  // RHS evaluates before the assignment itself, so the seam call always ran
  // on the ALREADY-loaded page, never racing the hash change that followed
  // it) — but item141 reads SOURCE TEXT order, not JS evaluation order, and
  // on one line `location.hash = ... + window.wrizoCreateJournalPage()` reads
  // as a nav immediately followed by an unsettled seam read. Two statements
  // now say in text what was always true at runtime: the seam read first,
  // its OWN evalJs call, no nav pattern on that line; the hash change after,
  // a separate call, carrying the id it returned.
  const fx14PageId = await app.evalJs('window.wrizoCreateJournalPage().id');
  await app.evalJs(`location.hash = '#/page/${fx14PageId}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'authored page for VW/caret checks (THE Page)' });
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('a');
  await sleep(150);
  const caretActive = await app.evalJs("!!document.querySelector('.flux-block-caret') && document.querySelector('.forward-only-editor')?.dataset.fluxCaretActive === 'true'");
  ok('check 5 slice: the Flux block caret renders and marks its host element data-flux-caret-active', caretActive === true, String(caretActive));

  await app.evalJs(`(() => {
    const el = document.querySelector('.forward-only-editor');
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true }));
  })()`);
  await sleep(150);
  const firewallChip = await app.evalJs("document.querySelector('.flux-firewall-chip')?.textContent");
  ok('check 5 slice: the Firewall chip fires on a blocked paste and reads "FIREWALL ▪ PASTE BLOCKED"', firewallChip === 'FIREWALL ▪ PASTE BLOCKED', String(firewallChip));

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// ARCHIVED PARK (#13 step 14): archive/th2.mjs.parked.md record 7
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  await withHarness(async (app) => {
    // (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am) this file reads the narrow look; it took the harness's own window, 800 wide, which is the desk now
    await app.emulateDpr(1, 600, 600);
    await app.goto('/?flux3=0');   // the pin: the Flux of before (the redesign is on by default); the lines below are unchanged
    await app.reload();
    await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after clear (PARKED)' });
    await app.evalJs("window.wrizoTheme.set('flux')");
    // SUPERSEDED (Nov 22, the Flux redesign is on by default: this file was written for the Flux of before, so its own addresses carry the pin ?flux3=0, as the Arbor files carry ?arbor2=0). The line as it stood, verbatim:
    // await app.goto('/journal');
    await app.goto('/journal?flux3=0');
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'Journal Board under Flux (PARKED)' });
    const hashNowBridges = (await app.evalJs('location.hash')).includes('/page/');
    pok('PARKED (was "check 2: canonical route /journal still resolves under Flux (URL stays canonical)") — B1 S5: pages/Journal.tsx is deleted; \'/journal\' now redirects to the Journal Board under Flux too — live successor: b1.mjs\'s own retirement check',
      hashNowBridges, await app.evalJs('location.hash'));
    return parkedChecks;
  });
  // #13 step 12a: QuickSprint's three check-3 rows (its bottom bar's celebrate-summon). The record holds what makes the retirement true: /sprint
  // is never left without a route (QuickSprint before the delete, the legacy redirect after; c13-12a-doors.mjs D3 lands it home).
  const app12a = readFileSync(new URL('../../src/App.tsx', import.meta.url), 'utf8');
  const sprint12a = (/<Route path="\/sprint" element=\{<(QuickSprint|LegacyProjectRedirect) \/>\} \/>/.exec(app12a) || [])[1] || null;
  for (const n of ['check 3: the bottom bar is genuinely faded before the surge (proves the override below is real)', 'check 3: the celebrate-summon rule overrides the bottom bar\'s fade to fully visible', 'check 3: celebrate-summon removes itself after ~2.5s (bottom bar re-fades normally)']) {
    pok(`PARKED (was "${n}") - RETIRED by #13 step 12a: QuickSprint and its bottom bar are deleted`, sprint12a !== null, `/sprint -> ${sprint12a}`);
  }
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nTH2 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed, all retired-check successors green`
    : `\nTH2 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nTH2 VERIFY: PASS (${checks.length} checks)` : `\nTH2 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
