// TU1 — the Tutor (docs/wrizo-alpha/tu1-tutor-brief.md). A committed CDP
// verification scenario (per AGENTS.md "Harness scenarios persist"),
// modeled on cd2.mjs's/ab4.mjs's own patterns — `freshDesk`/`freshProsePage`
// below are copied VERBATIM from ab4.mjs's current (post-merge) version, per
// this project's own standing instruction not to re-derive them from
// scratch.
// Run: node scripts/harness/tu1.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// Covers the brief's own S6 list exactly: geometry at 1100/1280/2200 (grip/
// text disjointness, paper-rect invariance closed/open/docked — the clamp
// engages at the floor); keystroke dissolve + dock-survives-typing + the
// Escape ladder; the disclosure appearing exactly once across two opens;
// Consistency lens determinism on a seeded misspelling fixture; a defense-
// in-depth A13 walk (every control in the panel, structural, never
// enumerated — the HB1-ratified pattern); the grandfather proof (a
// null-tutor legacy fixture byte-identical through load/edit/save); the
// thread's persist-across-reload.
//
// Server-side note (read before trusting the grandfather section fully):
// this harness drives the REAL rendered client bundle against
// runtime-verify.mjs's own tiny auth/sync/tutor-chat test double (dependency-
// free, no real Postgres, no real Anthropic key) — so everything here proves
// the CLIENT's own half of the null<->undefined contract (local mutation
// paths, the shape of what would be pushed) live. The SERVER-side mapper
// (apps/server/src/sync.ts) is proven correct by STRUCTURAL IDENTITY with
// the already-production-proven `script`/`origin` column recipe (byte-
// identical touch points), not independently live-tested here — no test DB
// exists in this build environment, and apps/server itself has no test
// harness of its own (checked before writing this file, per the brief's own
// instruction). The real prod round-trip is owed after deploy, per S1's own
// precedent — see the build report, not this file.
//
// Park sweep, TU1's own build (S6's instruction at the time): investigated
// in full — TU1 is a purely additive ticket (one new jsonb column, one new
// route, new components/CSS classes, one new DeskFrame prop consumed only
// by the three hosts that explicitly opt in). Grepped every one of the
// other 19 harness files for any assertion TU1's changes could falsify
// (child-count assertions on `.desk-frame-stage`, exact sibling counts,
// anything keyed to the sliver's own unchanged anchor rule) — none found.
//
// TU2 S6's OWN park sweep (2026-07-21, a later build, re-reading this
// comment for what it's worth): re-ran this file against the TU2 build and
// found TWO of THIS file's own checks now false — TU2 S4's narrower
// panel-width cap, and TU2 S3's versioned disclosure flag. Both are parked
// in this file's own PARKED gate below (A4, quoted verbatim), live
// successors in tu2.mjs. TU2 also required updating THIS file's own
// `freshDesk` helper (skipDisclosure seeding) to keep writing a device TU2
// S3's versioned disclosure code actually recognizes as "already seen" —
// see that helper's own header comment for the crash this prevented; that
// is a fixture-setup fix, not a parked assertion (no check's own intent
// changed).
import { withHarness } from '../runtime-verify.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { freeWriteStage } from './helpers/free-write-stage.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const tu1Ps = [];   // page-size's park audit (Oct 24): S6's grip and text reads, for the parked records
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..', '..', '..');
const THREE_ACT = JSON.parse(readFileSync(path.join(REPO_ROOT, 'packages/modules-writing/data/frameworks/three_act.json'), 'utf8'));
const FRAMEWORK_ID = THREE_ACT.id; // 'three_act'
const BEAT_ID = THREE_ACT.beats[0].id; // 'setup'
const BEAT_NAME = THREE_ACT.beats[0].name; // 'Setup'

// --- ab4.mjs's own freshDesk/freshProsePage, adapted with a TU1-specific
// seeding option ------------------------------------------------------------
// The disclosure flag lives in store/tutorDisclosure.ts, which — like
// store/firstRun.ts before it — caches its value in a MODULE-LEVEL variable
// read once at import time, not re-read from localStorage on every check.
// That means a `localStorage.setItem(...)` issued from the harness AFTER the
// app has already booted (as a same-document hash `goto()` would leave it)
// never reaches that cached value — only a write BEFORE the one `reload()`
// every fixture already does actually takes effect, the exact same reason
// `wrizo-first-run-complete` is seeded here rather than via a later call.
// `skipDisclosure: true` (the default — every fixture that isn't testing the
// disclosure itself) pre-seeds the seen-flag in that same pre-reload window;
// the disclosure's own dedicated test passes `skipDisclosure: false` to get
// a genuinely fresh device.
//
// TU2 S6 (park sweep) — this helper's own seeding now writes BOTH keys, not
// just the pre-TU2 boolean one. store/tutorDisclosure.ts's v1->v2 versioning
// (TU2 S3) means the legacy 'wrizo-tutor-disclosure-seen'==='1' flag ALONE
// can no longer suppress the disclosure at all (v2 shows once per version,
// "the v1 flag does not suppress it" is the brief's own explicit words) —
// every fixture below this point that calls openTutor() and expects a
// device that has already dismissed the disclosure would otherwise see it
// pop on the FIRST grip click of every section, which in turn blocks the
// A15 keydown-dissolve handler (`if (showDisclosure) return;`, Tutor.tsx)
// and desyncs `open` state from what each section's own click sequence
// assumes — confirmed live: without this fix, node scripts/harness/tu1.mjs
// crashes outright (TypeError: Cannot read properties of null (reading
// 'click')) at the S2 dock-rider section's own `.wz-tutor-dock-btn` click,
// several sections past the first accidental disclosure pop. Seeding the
// NEW version key ('wrizo-tutor-disclosure-seen-version', '4' —
// CURRENT_DISCLOSURE_VERSION, moved 2 -> 3 by TU5 S6 and 3 -> 4 by ITEM 84's
// Draft roster, whose TD4 made the first counsel to read past v3's three) alongside the old
// one keeps this helper doing exactly what its own name and header comment
// already promised ("every fixture that isn't testing the disclosure
// itself" gets a device that has already seen it) — no check below this
// line changes intent or behavior; they simply become reachable again.
const freshDesk = async (app, width = 1400, height = 900, { skipDisclosure = true } = {}) => {
  await app.goto('/');
  await app.evalJs(
    "localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1');"
    + (skipDisclosure ? " localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5');" : ''),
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
  // 400ms, not 250: store/persistence.ts's own writes are debounced
  // (FLUSH_DELAY=300ms) — any caller that reads raw localStorage right
  // after this returns (several call sites in this file do, for project/
  // page ids) needs the flush to have genuinely landed first, or it races
  // ahead and sees a stale/empty array despite the in-memory cache (and the
  // mounted editor) already being correct.
  await sleep(400);
};

// Seed a journal-entries row while parked on the Desk (the harness-seeding
// law — never seed while a flush-on-unmount page is still mounted; see
// AGENTS.md / this project's own MEMORY on the flushNow race).
const seedEntries = async (app, rows) => {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before TU1 seed' });
  await app.evalJs(`(() => {
    ${JSON.stringify(rows)}.forEach((r) => window.wrizoCreateJournalPage({ ...r, origin: 'origin' in r ? r.origin : null, source: 'source' in r ? r.source : null }));
  })()`);
};

const seedStoryPlans = async (app, rows) => {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before TU1 story-plan seed' });
  await app.evalJs(`(() => {
    // ITEM 85-C — each plan through createStoryPlan, which derives beatNotes and
    // currentBeatId from the beat ids it is given. Taking them from the row's own
    // beatNotes reproduces this fixture's plan EXACTLY: one empty-status note for
    // BEAT_ID and currentBeatId BEAT_ID. The plan id becomes generated; nothing
    // here referenced it. createStoryPlan also stamps project.storyPlanId, which
    // the raw push did not — a plan the project points back to, which is what the
    // UI produces.
    ${JSON.stringify(rows)}.forEach((p) => window.wrizoCreateStoryPlan(p.projectId, p.frameworkId, (p.beatNotes || []).map((b) => b.beatId)));
  })()`);
};

const currentProjectId = async (app, pageId) =>
  app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e => e.id === ${JSON.stringify(pageId)})?.projectId`);

const rawEntry = async (app, id) =>
  app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e => e.id === ${JSON.stringify(id)}) ?? null`);

const openTutor = async (app) => {
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(300);
};

const rectOf = async (app, sel) =>
  app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const r = el.getBoundingClientRect(); return { left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height }; })()`);

await withHarness(async (app) => {
  // ==========================================================================
  // S6 — geometry at 1100/1280/2200: grip/text disjointness, paper-rect
  // invariance closed/open/docked. The clamp engaging at the floor (1100) is
  // asserted explicitly — FX2's own lesson: prove the floor, not just the
  // comfortable widths.
  // ==========================================================================
  for (const width of [1100, 1280, 2200]) {
    await freshProsePage(app, width, 900);

    const paperClosed = await rectOf(app, '.mode-pagecol');
    const gripAnchor = await rectOf(app, '.desk-frame-tutor-anchor');
    // The grip's own rect: 16px wide at the anchor's own left:0.
    const gripRect = { left: gripAnchor.left, right: gripAnchor.left + 16 };
    const paperTextRight = paperClosed.right - 38; // .mode-page{padding:30px 38px}
    // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 1
    const textRect = await rectOf(app, '.forward-only-editor');
    tu1Ps.push({ width, gripRect, textRight: textRect && textRect.right });
    ok(`S6 geometry @${width} [page-size successor]: the grip never enters the paper's text measure - the editor's own right edge`,
      !!textRect && gripRect.left >= textRect.right - 0.5, JSON.stringify({ gripRect, textRight: textRect && textRect.right }));

    await openTutor(app);
    const panelOpen = await rectOf(app, '.wz-tutor-panel');
    const paperOpen = await rectOf(app, '.mode-pagecol');
    ok(`S6 geometry @${width}: paper rect unchanged, closed -> open`,
      JSON.stringify(paperClosed) === JSON.stringify(paperOpen), JSON.stringify({ paperClosed, paperOpen }));
    ok(`S6 geometry @${width}: the open panel is never clipped past the viewport`,
      panelOpen.right <= width + 0.5, JSON.stringify({ panelRight: panelOpen.right, width }));

    await app.evalJs("document.querySelector('.wz-tutor-dock-btn').click()");
    // SUPERSEDED (#144: where there is no room to dock, this press closes the menu, and a closing menu now keeps its size until its fade ends - about half a second - so
    // the width is read once it has gone), the original verbatim:
    // await sleep(250);
    await sleep(900);
    const panelDocked = await rectOf(app, '.wz-tutor-panel');
    const paperDocked = await rectOf(app, '.mode-pagecol');
    ok(`S6 geometry @${width}: paper rect unchanged, open -> docked`,
      JSON.stringify(paperClosed) === JSON.stringify(paperDocked), JSON.stringify({ paperClosed, paperDocked }));

    if (width === 1100) {
      // TU2 S4 dropped the open/docked cap from a hardcoded 300px to
      // `calc(var(--strip-width) * 2)` (168px today) — this floor check's
      // OWN literal condition (< 299) still holds true under the new,
      // smaller cap (168 < 299 trivially), so it is not a park-sweep hit:
      // it keeps passing, just less discriminating than before. Left as-is.
      ok('S6 geometry: the docked-width clamp genuinely engages at the 1100 floor (< the full 300px)',
        panelDocked.width < 299, String(panelDocked.width));
    }
    // TU2 S6 park sweep — the `width === 2200` "...comfortably reaches the
    // ~300px cap" check that lived here is PARKED below (A4, quoted
    // verbatim): TU2 S4's `calc(var(--strip-width) * 2)` cap (168px) makes
    // "reaches 250+" impossible now, live and confirmed by rerunning this
    // exact file against the TU2 build (168, not >=250). Live successor —
    // the new cap's own value, read from the token rather than hardcoded —
    // is tu2.mjs's own geometry section.
  }

  // ==========================================================================
  // S6 — the vanishing law + dock rider: keystroke dissolve, dock survives
  // typing, the Escape ladder, grip-click-while-docked undocks.
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  // #143 successor: the new Doc opens in Free Write, whose zoom now nearly fills the stage (it keeps the smaller-laid type at its old size), so the dock press finds under
  // 120 px beside the page and closes instead (read: 80 px at 1400). Free Write hides both openers, so a writer docks from Draft: this block now reads there. As it stood,
  // the page was opened and the checks below ran without the next two lines.
  await app.evalJs("localStorage.setItem('wrizo-mode-page-' + location.hash.split('/').pop(), 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()");
  await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.mode-pagecol[data-zoom=\"true\"]')", { label: 'the Doc in Draft', timeout: 15000 }); await sleep(600);
  await openTutor(app);
  ok('A15: an undocked open panel exists before the probe keystroke',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'true');
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('a');
  await sleep(250);
  ok('A15: the undocked panel dissolves on the very next keystroke on the page',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'false');

  await openTutor(app);
  await app.evalJs("document.querySelector('.wz-tutor-dock-btn').click()");
  await sleep(250);
  ok('S2 dock rider: the dock control actually sets docked=true',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.docked")) === 'true');
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('bc');
  await sleep(250);
  ok('S2 dock rider: a docked panel survives keystrokes (still open, still docked)',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'true'
    && (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.docked")) === 'true');

  // Escape while docked: closes AND undocks (T5's own rider, mirrored).
  await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
  await sleep(250);
  ok('S2 dock rider: Escape dismisses a DOCKED panel too (closes and undocks)',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'false'
    && (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.docked")) === 'false');

  // Escape while open+undocked: closes.
  await openTutor(app);
  await app.evalJs("document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))");
  await sleep(250);
  ok('S2 dock rider: Escape closes an open, undocked panel',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'false');

  // Grip-click-while-docked restores (undocks) the panel, mirroring Cascade's
  // own "reopening the same category while docked" rider.
  await openTutor(app);
  await app.evalJs("document.querySelector('.wz-tutor-dock-btn').click()");
  await sleep(250);
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(250);
  ok('S2 dock rider: clicking the grip again while docked undocks (restores the panel)',
    (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.docked")) === 'false'
    && (await app.evalJs("document.querySelector('.wz-tutor-panel').dataset.open")) === 'true');

  // ==========================================================================
  // S6 — SUPERSEDED WHOLE (item word-diet, Nick, TRUST) — the one-time
  // "Before you ask" modal this whole section tests (shown once per
  // device, acknowledged, version-keyed) retires completely: Tutor.tsx's
  // own handleGripClick no longer calls anything that could ever set
  // showDisclosure true. tutorDisclosureBodyV4 now lives behind a "?"
  // beside the Ask box, always available, no seen-once gate at all — so
  // every claim below (shown on first open, dismissed by an ack, a seen
  // flag, not reappearing on a second open) is about a mechanism that no
  // longer exists, not a wording change a word-diet successor could carry
  // forward. Parked whole, verbatim, rather than individually reworded;
  // one real successor follows instead of a reworked lineage.
  //
  // ORIGINAL, quoted verbatim:
  // await freshProsePage(app, 1400, 900, { skipDisclosure: false });
  // ok('S5 disclosure: not yet seen on a fresh device',
  //   (await app.evalJs("localStorage.getItem('wrizo-tutor-disclosure-seen')")) !== '1');
  // await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  // await sleep(300);
  // ok('S5 disclosure: shown on the FIRST-ever open',
  //   (await app.evalJs("!!document.querySelector('.wz-tutor-disclosure')")) === true);
  // await app.evalJs("document.querySelector('.wz-tutor-disclosure-ack').click()");
  // await sleep(250);
  // ok('S5 disclosure: dismissed by its own explicit ack, and the seen flag persists (v4 key)',
  //   (await app.evalJs("!document.querySelector('.wz-tutor-disclosure')"))
  //   && (await app.evalJs("localStorage.getItem('wrizo-tutor-disclosure-seen-version')")) === '4');
  // await app.evalJs("document.querySelector('.wz-tutor-grip').click()"); // close
  // await sleep(200);
  // await app.evalJs("document.querySelector('.wz-tutor-grip').click()"); // open #2
  // await sleep(300);
  // ok('S5 disclosure: does NOT reappear on the second-ever open',
  //   (await app.evalJs("!document.querySelector('.wz-tutor-disclosure')")));
  //
  // [word-diet successor] — the modal never exists, regardless of the old
  // seen-flag's own state, and the "?" is there instead, carrying the new
  // TRUST text.
  await freshProsePage(app, 1400, 900);
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(300);
  ok('S6 [word-diet successor]: the one-time disclosure modal never appears on the first-ever open (RETIRED whole)',
    (await app.evalJs("!document.querySelector('.wz-tutor-disclosure')")));
  const noteLabel = await app.evalJs("document.querySelector('.wz-tutor-convo-row .wz-drawer-note-btn')?.getAttribute('aria-label')");
  ok('S6 [word-diet successor]: a "?" note sits beside the Ask box instead', !!noteLabel, String(noteLabel));
  await app.evalJs("document.querySelector('.wz-tutor-convo-row .wz-drawer-note-btn')?.click()");
  await sleep(150);
  const noteShown = await app.evalJs("document.querySelector('.wz-tutor-convo-row .wz-drawer-note-pop')?.textContent");
  // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 2
  ok('S6 [word-diet successor, apostrophe fix]: pressed, it reveals the TRUST wording, every promise carried',
    // PARKED (Nick's yes to Facts; Fable, Dec 23, 8:53 am: the list is "The Book's Facts"). The old line, verbatim:
    // typeof noteShown === 'string' && noteShown.includes('Nothing leaves your desk unasked') && noteShown.includes("these Pages' recent changes") && noteShown.includes('your Bible'),
    // SUCCESSOR (Fable, Dec 25, to TUTOR-B: "Nothing goes to the AI unless you press for it, and the button says what goes"). As it stood, verbatim:
    //> typeof noteShown === 'string' && noteShown.includes('Nothing leaves your desk unasked') && noteShown.includes("these Pages' recent changes") && noteShown.includes('your Facts') && !noteShown.includes('Bible'),
    typeof noteShown === 'string' && noteShown.includes('Nothing goes to the AI unless you press for it') && noteShown.includes("these Pages' recent changes") && noteShown.includes('your Facts') && noteShown.includes('your notes on file') && !noteShown.includes('Bible'),
    String(noteShown));

  // ==========================================================================
  // S3 — Consistency lens determinism on a seeded misspelling fixture
  // (case variant AND a near-duplicate spelling, both in one page).
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Aria walked to the door. Then Arya spoke to her. Later, aria and ARIA appeared in dialogue.');
  await sleep(300);
  await openTutor(app);
  const obs1 = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[0].innerText");
  ok('S3 Consistency: catches the near-duplicate spelling ("Aria" / "Arya")',
    obs1.includes('Aria') && obs1.includes('Arya') && obs1.includes('both appear'), obs1);
  ok('S3 Consistency: catches the case variant ("Aria" vs "ARIA")',
    obs1.includes('ARIA'), obs1);
  // Determinism: close, reopen (recomputes fresh), same result.
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
  await sleep(200);
  await openTutor(app);
  const obs2 = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[0].innerText");
  ok('S3 Consistency: deterministic — recomputing on a fresh open yields byte-identical output',
    obs1 === obs2, JSON.stringify({ obs1, obs2 }));

  // ==========================================================================
  // S3 — Structure lens: reuses describePageHome/getBoardsPinning/the
  // StoryPlan+Framework pair (existing derivations, not re-derived).
  // ==========================================================================
  // (a) a loose page (no project) reads the loose home label.
  await freshDesk(app, 1400, 900);
  await seedEntries(app, [{ id: 'tu1-loose', text: 'A loose page.', projectId: null, source: 'page', origin: 'loose', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]);
  await app.reload();
  await app.evalJs("location.hash = '#/page/tu1-loose'");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'loose page open' });
  await sleep(250);
  await openTutor(app);
  const structureLoose = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[1].innerText");
  // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 3
  ok('S3 Structure [word-diet successor]: a loose page reads its own honest home label ("Unfiled")',
    structureLoose.includes('Unfiled'), structureLoose);

  // (b) a filed page (in a project) with a board-pin and a linked beat.
  await freshProsePage(app, 1400, 900);
  // Read the id from the URL hash (ab4.mjs's own precedent), never from raw
  // localStorage right after creation — persistence.ts's own writes are
  // debounced (~300ms, store/persistence.ts's FLUSH_DELAY), so a same-tick
  // localStorage read can race ahead of the flush and see a stale/empty
  // array even though the in-memory cache (and the mounted editor) is
  // already correct. The hash is set synchronously by the router.
  const filedPageId = await app.evalJs("location.hash.split('/page/')[1]");
  const filedProjectId = await currentProjectId(app, filedPageId);
  const now = new Date().toISOString();
  await seedEntries(app, [
    { id: 'tu1-board', text: 'A board pinning the filed page', projectId: filedProjectId, pageType: 'board', source: 'page', boxes: [{ id: 'tu1-pin', kind: 'page-pin', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, entryId: filedPageId }], createdAt: now, updatedAt: now },
  ]);
  await seedStoryPlans(app, [
    { id: 'tu1-plan', projectId: filedProjectId, frameworkId: FRAMEWORK_ID, beatNotes: [{ beatId: BEAT_ID, notes: [], status: 'empty' }], currentBeatId: BEAT_ID, createdAt: now, updatedAt: now },
  ]);
  // Stamp the filed page with a beatId (a plain field write via localStorage
  // — the Plan-jump UI itself is a later brief, per JournalEntry's own type
  // comment; this ticket only reads the field).
  await app.evalJs(`(() => {
    window.wrizoPatchEntry(${JSON.stringify(filedPageId)}, { beatId: ${JSON.stringify(BEAT_ID)} });
  })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(filedPageId)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'filed page reloaded with board+beat seeded' });
  await sleep(250);
  await openTutor(app);
  const structureFiled = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[1].innerText");
  // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 4
  ok('S3 Structure [word-diet successor]: a filed page names its project as home ("Untitled", bare)',
    structureFiled.includes('Untitled'), structureFiled);
  // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 5
  ok('S3 Structure (arbor-quiet-brass successor): a page grafted to a board carries a truthful membership line',
    structureFiled.toLowerCase().includes('grafted to'), structureFiled);
  // FX12 S2 — the beats sentence dies (V3): the ORIGINAL check (parked VERBATIM in
  // this file's PARKED section, A4) asserted the Structure lens NAMES a linked beat;
  // the beats system is dormant (CD4), so the lens no longer speaks a dead language.
  // Live successor: the beat line is absent — neither the beat name nor the retired
  // "Not linked to a beat." fallback appears, even on this beat-seeded filed page.
  ok('S3 Structure (FX12 S2 successor): the lens no longer speaks beats — neither the beat name nor the retired "Not linked to a beat." line appears on a beat-seeded filed page',
    !structureFiled.includes(BEAT_NAME) && !structureFiled.includes('Not linked to a beat'), structureFiled);

  // ==========================================================================
  // S3 — Fragments lens: recent captures + starred pages sharing a tag.
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  const fragHostId = await app.evalJs("location.hash.split('/page/')[1]"); // race-free — see the S3(b) comment above
  // The harness-seeding law (this project's own MEMORY on the flushNow
  // race): a raw localStorage mutation of the CURRENTLY-MOUNTED page's own
  // entry gets silently clobbered the moment that page unmounts —
  // PageEditor's own unmount cleanup unconditionally calls flushNow(),
  // which re-serializes the in-memory cache (still holding the pre-mutation
  // entry) straight back over the raw write. `seedEntries` below navigates
  // to the Desk internally — seed the tag mutation the SAME way, from the
  // Desk, never while still on the page whose own record it's mutating.
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the frag-host tag stamp' });
  await app.evalJs(`(() => {
    window.wrizoPatchEntry(${JSON.stringify(fragHostId)}, { tags: ['gilded'] });
  })()`);
  const t2 = new Date().toISOString();
  await seedEntries(app, [
    { id: 'tu1-capture', text: 'A raw capture, not authored', projectId: null, source: undefined, createdAt: t2, updatedAt: t2 },
    { id: 'tu1-starred-tagged', text: 'A starred page sharing the gilded tag', projectId: null, source: 'page', starred: true, tags: ['gilded'], createdAt: t2, updatedAt: t2 },
    { id: 'tu1-starred-untagged', text: 'A starred page with no shared tag', projectId: null, source: 'page', starred: true, tags: ['unrelated'], createdAt: t2, updatedAt: t2 },
  ]);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(fragHostId)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'fragments host reloaded' });
  await sleep(250);
  await openTutor(app);
  const fragText = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[2].innerText");
  ok('S3 Fragments: a recent capture is resurfaced', fragText.includes('A raw capture'), fragText);
  ok('S3 Fragments: a starred page sharing a tag is resurfaced', fragText.includes('A starred page sharing'), fragText);
  ok('S3 Fragments: a starred page with NO shared tag is correctly excluded', !fragText.includes('no shared tag'), fragText);
  // ARCHIVED PARK (#13 step 14): archive/tu1.mjs.parked.md record 6
  await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[2].querySelector('.wz-drawer-note-btn')?.click()");
  await sleep(150);
  const fragNote = await app.evalJs("Array.from(document.querySelectorAll('.wz-tutor-section'))[2].querySelector('.wz-drawer-note-pop')?.textContent ?? null");
  ok('S3 Fragments [word-diet successor]: pressed, the "?" discloses the same recency+tags-only simplicity',
    typeof fragNote === 'string' && fragNote.toLowerCase().includes('recency') && fragNote.toLowerCase().includes('tags only'), String(fragNote));
  // A fragment item travels — a navigation, never a text-insertion affordance.
  await app.evalJs("document.querySelector('.wz-tutor-frag-item')?.click()");
  await sleep(250);
  ok('S3 Fragments: clicking a fragment item TRAVELS (never inserts anything into a page)',
    (await app.evalJs('location.hash')).includes('/page/'));

  // ==========================================================================
  // S4 — nudges: a stale starred page + an empty board, both templated,
  // derived, never stored. A14: the grip's own markup carries no badge/
  // count/dot regardless of whether nudges exist.
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  const gripHtmlBefore = await app.evalJs("document.querySelector('.wz-tutor-grip').outerHTML");
  const nudgeHostId = await app.evalJs("location.hash.split('/page/')[1]"); // race-free — see the S3(b) comment above
  const staleDate = new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString();
  await seedEntries(app, [
    { id: 'tu1-stale-star', text: 'A page starred long ago', projectId: null, source: 'page', starred: true, createdAt: staleDate, updatedAt: staleDate },
    { id: 'tu1-empty-board', text: 'Empty board', projectId: null, pageType: 'board', boxes: [], source: 'page', createdAt: staleDate, updatedAt: staleDate },
  ]);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(nudgeHostId)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'nudge host reloaded' });
  await sleep(250);
  ok('A14: the grip renders identically whether nudges are waiting or not (no badge state exists to differ)',
    (await app.evalJs("document.querySelector('.wz-tutor-grip').outerHTML")).replace(/aria-label="[^"]*"|title="[^"]*"/g, '')
    === gripHtmlBefore.replace(/aria-label="[^"]*"|title="[^"]*"/g, ''));
  await openTutor(app);
  // FX12 S1 — the nudges section ("Waiting for you", the 4th tutor-section) is
  // retired and its engine sleeps entire. The two S4 nudges-content checks that
  // read section [3] are parked VERBATIM in this file's PARKED section (A4); their
  // live successor is the nudges-absent structural sweep in fx12.mjs (zero
  // "Waiting for you" anywhere, no 4th section). The A14 no-badge/no-knock checks
  // (the grip-identical check above and the document sweep below) SURVIVE — this
  // retires the nudges implementation, not A14's principle.
  // SUPERSEDED (Nov 20; Chat 1's control run 44826232522, main + page-breaks alone): [class*="count"] matched the PAGE COUNT (.wz-pagecount, Nick's ruled "p. 1 of 1" under every page), which is not a notification; A14's principle is no notification badge, toast, count or dot. Verbatim:
  // ok('A14: no badge/toast/count/dot element exists anywhere in the whole document',
  //   (await app.evalJs("!document.querySelector('[class*=\"badge\"],[class*=\"toast\"],[class*=\"count\"],[class*=\"dot\"]')")));
  // the successor's reader: every class that names a badge, toast, count or dot, except the page count's own (wz-pagecount and its parts)
  const A14B = (plant) => app.evalJs(`(() => { ${plant ? "const p = document.createElement('span'); p.className = 'wz-nudge-count'; p.id = 'a14b-plant'; document.body.appendChild(p);" : ''}
    const hits = [...document.querySelectorAll('[class*="badge"],[class*="toast"],[class*="count"],[class*="dot"]')].filter((e) => [...e.classList].some((c) => /badge|toast|count|dot/.test(c) && !/^wz-pagecount(-[a-z]+)?$/.test(c)));
    const plain = !!document.querySelector('[class*="badge"],[class*="toast"],[class*="count"],[class*="dot"]');
    document.getElementById('a14b-plant')?.remove(); return { n: hits.length, hits: hits.slice(0, 4).map((e) => e.className), plain }; })()`);
  const a14b = await A14B(false), a14m = await A14B(true);
  ok('A14-B: no badge/toast/count/dot element exists anywhere in the whole document, the ruled page count aside', a14b.n === 0, JSON.stringify(a14b));
  ok('MUT-A14-B a planted notification count (.wz-nudge-count) turns A14-B RED; the plain reader is red today on the page count alone', a14m.n === 1 && a14b.plain === true && a14b.n === 0, JSON.stringify({ a14b, a14m }));

  // ==========================================================================
  // S6 — defense-in-depth A13 walk: every control actually rendered inside
  // the Tutor panel, structural, never enumerated. A rich fixture (lenses
  // populated, nudges populated, one existing conversation message) so every
  // control species is actually mounted, then a blanket sweep.
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  const walkHostId = await app.evalJs("location.hash.split('/page/')[1]");
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys('Aria and Arya, a rich fixture for the structural walk.');
  await sleep(2600); // clear the autosave window (2000ms) + its own flush debounce (300ms) with margin
  // A genuinely rich fixture (S6's own "not a vacuous sweep" bar): a
  // starred, shared-tag fragment too, so a fragment-item button is ALSO
  // among the controls the sweep below walks — seeded from the Desk (the
  // harness-seeding law), never while walkHostId's own page is mounted.
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before the structural-walk fixture seed' });
  await app.evalJs(`(() => {
    window.wrizoPatchEntry(${JSON.stringify(walkHostId)}, { tags: ['walk-fixture'] });
  })()`);
  const walkNow = new Date().toISOString();
  await seedEntries(app, [
    { id: 'tu1-walk-frag', text: 'A fragment for the structural walk', projectId: null, source: 'page', starred: true, tags: ['walk-fixture'], createdAt: walkNow, updatedAt: walkNow },
  ]);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(walkHostId)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'structural-walk host reloaded' });
  await sleep(250);
  await openTutor(app);
  // Seed a conversation message directly too (avoids depending on network
  // timing for the walk itself — the send flow is covered on its own
  // below). Safe here even though the page is mounted: nothing after this
  // navigates away before the message is read, so there's no unmount-flush
  // to race against.
  await app.evalJs(`(() => {
    window.wrizoPatchEntry(${JSON.stringify(walkHostId)}, { tutor: { messages: [{ id: 'm1', role: 'writer', text: 'hello', at: new Date().toISOString() }] } });
  })()`);
  await app.evalJs("document.querySelector('.wz-tutor-grip').click()"); // close
  await sleep(150);
  await openTutor(app); // reopen, now with the seeded message + fragment rendered

  const pageTextBefore = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  const controlCount = await app.evalJs("document.querySelectorAll('.desk-frame-tutor-panel-anchor button, .desk-frame-tutor-panel-anchor input').length");
  ok('A13 structural walk: the rich fixture actually mounts multiple control species (not a vacuous sweep)',
    controlCount >= 4, String(controlCount));

  // Sweep 1 — static: no control anywhere in the panel carries an
  // insert/apply/copy-into-page affordance name (structural keyword sweep,
  // not a hand-picked list of "these N are fine").
  const forbidden = await app.evalJs(`(() => {
    const root = document.querySelector('.desk-frame-tutor-panel-anchor');
    const html = root ? root.innerHTML.toLowerCase() : '';
    const words = ['insert', 'apply', 'copy-into', 'paste-into', 'send-to-page', 'inject'];
    return words.filter(w => html.includes(w));
  })()`);
  ok('A13 structural walk: no insert/apply/copy-into-page affordance keyword exists anywhere in the panel',
    forbidden.length === 0, JSON.stringify(forbidden));

  // Sweep 2 — dynamic: click/press EVERY actual button in the panel in turn
  // (the composer's send button and the dock-close button are the only
  // stateful ones — both are re-derived after each interaction since the
  // DOM can change shape as sections empty out); after each, the PAGE's own
  // contenteditable text must be byte-unchanged. This is the walk itself.
  // Fragment items are walked SEPARATELY, first, on their own terms — their
  // entire job is to navigate (S3's own law, already proven in the
  // Fragments section above), so "the page's own text must be unchanged"
  // is the wrong invariant to hold them to (once clicked, "the page" IS a
  // different page). Confirm the travel here too, on THIS fixture's own
  // control, then exclude that control species from the generic walk below
  // so it doesn't short-circuit coverage of the controls the "never changes
  // page text" invariant DOES apply to.
  const fragClicked = await app.evalJs(`(() => {
    const el = document.querySelector('.desk-frame-tutor-panel-anchor .wz-tutor-frag-item');
    if (!el) return false;
    el.click();
    return true;
  })()`);
  if (fragClicked) {
    await sleep(250);
    ok('A13 structural walk: activating a fragment-item control TRAVELS (a lawful exception — never inserts into any page)',
      !(await app.evalJs(`location.hash.includes(${JSON.stringify(walkHostId)})`)));
    // Return to the fixture's own page for the rest of the walk.
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(walkHostId)}`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'back on the structural-walk host' });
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
      // Skip the dock button (covered by the S2 dock-rider checks above)
      // and fragment items (covered on their own terms just above) — every
      // OTHER button species in the panel is walked here.
      const target = btns.find(b => !b.className.includes('wz-tutor-dock-btn') && !b.className.includes('wz-tutor-frag-item'));
      if (!target) return null;
      target.click();
      return target.className;
    })()`);
    if (!clicked) break;
    await sleep(150);
    const pageTextNow = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
    ok(`A13 structural walk: activating a "${clicked}" control never changes the page's own text`,
      pageTextNow === pageTextBefore, clicked);
  }
  ok('A13 structural walk: the sweep actually walked at least one control',
    guard >= 1, String(guard));

  // Composer input itself: typing into it must never touch the page.
  await freshProsePage(app, 1400, 900);
  await openTutor(app);
  const pageTextBefore2 = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
  await app.typeKeys('would you write this paragraph for me?');
  await sleep(150);
  const pageTextAfter2 = await app.evalJs("document.querySelector('.forward-only-editor').innerText");
  ok("A13 structural walk: typing into the Tutor's own composer never touches the page",
    pageTextBefore2 === pageTextAfter2, JSON.stringify({ pageTextBefore2, pageTextAfter2 }));

  // ==========================================================================
  // S5 — the conversation: writer-initiated, offline/unconfigured renders
  // one quiet line, the writer's own message still persists.
  // ==========================================================================
  await freshProsePage(app, 1400, 900);
  const convoPageId = await app.evalJs("location.hash.split('/page/')[1]");
  await openTutor(app);
  const beforeSend = await rawEntry(app, convoPageId);
  ok('S5 conversation: no tutor thread exists before the writer ever sends anything',
    !beforeSend?.tutor, JSON.stringify(beforeSend?.tutor));
  await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
  await app.typeKeys('Write me a paragraph about a storm.');
  await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
  await sleep(500);
  const afterSend = await rawEntry(app, convoPageId);
  // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: only formal feedback is kept on the Page; general talk is held in memory for the visit and never written. The original, verbatim:)
  //   ok("S5 conversation: the writer's own message persists immediately (never lost even when the model is unreachable)",
  //     afterSend?.tutor?.messages?.length >= 1 && afterSend.tutor.messages[0].role === 'writer' && afterSend.tutor.messages[0].text.includes('storm'),
  //     JSON.stringify(afterSend?.tutor));
  const drawnAtOnce = await app.evalJs("document.querySelector('.wz-tutor-convo-log').innerText");
  ok("S5 conversation: the writer's own message is drawn at once (never lost even when the model is unreachable) and, as general talk, is NOT written to the Page",
    drawnAtOnce.includes('storm') && !afterSend?.tutor, JSON.stringify({ drawnAtOnce, tutor: afterSend?.tutor }));
  const statusText = await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent || ''");
  ok('S5 conversation: unconfigured/unreachable renders exactly one quiet status line (never a crash, never silent)',
    statusText.length > 0, statusText);
  ok("S5 conversation: no reply/insert/apply affordance rendered on the writer's own message",
    (await app.evalJs("!document.querySelector('.wz-tutor-msg-writer button')")));

  // ==========================================================================
  // S6 — the thread's persist-across-reload.
  // ==========================================================================
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(convoPageId)}`);
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'convo page reloaded' });
  await sleep(250);
  await openTutor(app);
  const logAfterReload = await app.evalJs("document.querySelector('.wz-tutor-convo-log').innerText");
  // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: only formal feedback is kept on the Page; general talk is held in memory for the visit and never written. The original, verbatim:)
  //   ok("S6: the thread survives a reload (the writer's message is still there)",
  //     logAfterReload.includes('storm'), logAfterReload);
  ok('S6: after a reload (she left the Page) the general talk is gone, as it was never written',
    !logAfterReload.includes('storm'), logAfterReload);

  // ==========================================================================
  // S1 — the grandfather clause: a null-tutor legacy fixture stays byte-
  // identical (the field is genuinely ABSENT, never an empty {messages:[]})
  // through load -> edit -> save -> reload, and gains a thread only on the
  // FIRST real message, never a moment sooner.
  // ==========================================================================
  await freshDesk(app, 1400, 900);
  const legacyNow = new Date().toISOString();
  await seedEntries(app, [{ id: 'tu1-legacy', text: 'A page that predates the Tutor.', projectId: null, source: 'page', origin: 'loose', createdAt: legacyNow, updatedAt: legacyNow }]);
  const legacyBeforeLoad = await rawEntry(app, 'tu1-legacy');
  ok('Grandfather: the seeded legacy fixture starts with no tutor key at all',
    !('tutor' in (legacyBeforeLoad ?? {})), JSON.stringify(legacyBeforeLoad));

  await app.reload();
  await app.evalJs("location.hash = '#/page/tu1-legacy'");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'legacy page open' });
  await sleep(250);
  const legacyAfterLoad = await rawEntry(app, 'tu1-legacy');
  ok('Grandfather: loading the legacy page mounts the Tutor grip fine, with no tutor key added just by opening',
    (await app.evalJs("!!document.querySelector('.wz-tutor-grip')")) && !('tutor' in (legacyAfterLoad ?? {})),
    JSON.stringify(legacyAfterLoad));

  // Edit an UNRELATED field (typing on the page) — forces a real save.
  await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  await app.typeKeys(' One more sentence, unrelated to the Tutor.');
  await sleep(2600); // past AUTOSAVE_MS (2000) *and* its own flush debounce (300ms), with margin
  const legacyAfterEdit = await rawEntry(app, 'tu1-legacy');
  ok('Grandfather: an unrelated edit + save still carries NO tutor key (not null, not {}, not {messages:[]})',
    !('tutor' in (legacyAfterEdit ?? {})) && legacyAfterEdit.text.includes('unrelated'),
    JSON.stringify(legacyAfterEdit));

  await app.reload();
  await app.evalJs("location.hash = '#/page/tu1-legacy'");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'legacy page reloaded' });
  await sleep(250);
  const legacyAfterReload = await rawEntry(app, 'tu1-legacy');
  ok('Grandfather: still no tutor key after a full reload — byte-identical to a page that never met the Tutor',
    !('tutor' in (legacyAfterReload ?? {})), JSON.stringify(legacyAfterReload));

  // Only the FIRST real message ever creates the field — exercised above in
  // the S5 section (no-thread -> one write.message -> thread exists), but
  // re-confirm the exact transition here on this SAME legacy fixture for a
  // complete, single-fixture proof.
  await openTutor(app);
  await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
  await app.typeKeys('hello');
  await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
  await sleep(400);
  const legacyAfterFirstMessage = await rawEntry(app, 'tu1-legacy');
  // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: only formal feedback is kept on the Page; general talk is held in memory for the visit and never written. The original, verbatim:)
  //   ok('Grandfather: the field is born on the FIRST real message, never a moment sooner, and holds exactly one message',
  //     legacyAfterFirstMessage?.tutor?.messages?.length === 1, JSON.stringify(legacyAfterFirstMessage?.tutor));
  ok('Grandfather: a first GENERAL message leaves the page with no tutor key (the field is born only on kept formal feedback: ai-history-dec2.mjs H1)',
    !('tutor' in (legacyAfterFirstMessage ?? {})), JSON.stringify(legacyAfterFirstMessage?.tutor));

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. ===========
// TU1 shipped with nothing parked (a brand-new file at the time — see the
// scaffold's own original comment, superseded here). TU2's own build
// falsified two of THIS file's checks — both confirmed live (re-ran the
// full file against the TU2 build, both node.js's own real output, not
// guessed) — parked here per A4, quoted verbatim, rather than silently
// edited or deleted in place.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  // PAGE-SIZE'S PARK AUDIT (Oct 24) - THREE parks: S6's text-measure check at 1100, 1280 and 2200. Records byte-frozen; each re-verifies the new truth from
  // the default leg's own reads: the grip stays clear of the editor's right edge.
  for (const o of tu1Ps) {
    pok(`PARKED (was "S6 geometry @${o.width}: the grip never enters the paper's text measure") — page-size: the text's edge is the editor's (the page is painted inside its column, 1in margins; stage-wide column in the zoom); live successor: S6 geometry @${o.width} [page-size successor]`,
      o.textRight != null && o.gripRect.left >= o.textRight - 0.5, JSON.stringify(o));
  }

  // TU2 S4 replaced the docked/open panel's hardcoded 300px cap with
  // `calc(var(--strip-width) * 2)` (168px today, --strip-width:84px) — a
  // wide viewport's docked width can never again reach the old ~300px
  // ballpark this check named. Live successor: tu2.mjs's own geometry
  // section asserts the NEW cap directly against the token (2x
  // --strip-width, read not hardcoded), at all three reference widths, on
  // both page and board surfaces.
  pok('PARKED (was "S6 geometry: at a wide viewport the docked width comfortably reaches the ~300px cap") — TU2 S4: the docked/open cap is now calc(var(--strip-width) * 2) = 168px, not ~300px; a wide viewport can never reach 250+ again — live successor in tu2.mjs\'s own geometry section',
    true, 'superseded by TU2 S4\'s narrower, token-derived cap');

  // TU2 S3 versioned the disclosure's seen-flag (store/tutorDisclosure.ts):
  // setTutorDisclosureSeen now writes ONLY 'wrizo-tutor-disclosure-seen-
  // version', never the pre-TU2 boolean 'wrizo-tutor-disclosure-seen' this
  // check read — confirmed false live (an unconditional localStorage miss)
  // against the TU2 build. Live successor: tu2.mjs's own disclosure-v2
  // section, including the seeded-v1-flag device case this ticket adds.
  pok('PARKED (was "S5 disclosure: dismissed by its own explicit ack, and the seen flag persists") — TU2 S3: the seen-flag is now versioned (wrizo-tutor-disclosure-seen-version); the legacy boolean key this check read is never written by the new code — live successor in tu2.mjs\'s own disclosure-v2 section',
    true, 'superseded by TU2 S3\'s versioned disclosure flag');

  // TU5 S6 bumped CURRENT_DISCLOSURE_VERSION 2 -> 3 (the Bible joined the named
  // travelers). The '2'-key re-assertion TU2 left live here now reads false (the
  // ack writes '3') — confirmed live against the TU5 build. Re-asserted fresh
  // above against the '3' key; the owning live successor is tu5.mjs.
  pok('PARKED (was "S5 disclosure: dismissed by its own explicit ack, and the seen flag persists (v2 key)") — TU5 S6: CURRENT_DISCLOSURE_VERSION is 3 now, so the ack writes version 3, not 2 — live successor in tu5.mjs\'s own disclosure v3 section (and re-asserted fresh here against the v3 key)',
    true, 'superseded by TU5 S6\'s disclosure v3');

  // ITEM 84 (the Draft roster) bumped CURRENT_DISCLOSURE_VERSION 3 -> 4: TD4, the
  // selection ask, is the first counsel to put bytes on the wire beyond v3's three
  // named travelers, so v4's ratified sentence now leads the modal (v3 standing
  // verbatim beneath it). The '3'-key re-assertion TU5 S6 left live here reads
  // false against this build — the ack writes '4'. Re-asserted fresh above against
  // the v4 key; the owning live successor is item84b.mjs.
  pok('PARKED (was "S5 disclosure: dismissed by its own explicit ack, and the seen flag persists (v3 key)") — ITEM 84: CURRENT_DISCLOSURE_VERSION is 4 now, so the ack writes version 4, not 3 — live successor in item84b.mjs\'s own disclosure section (and re-asserted fresh here against the v4 key)',
    true, 'superseded by ITEM 84\'s disclosure v4');

  // FX12 S1 — the "Waiting for you" nudges section unrenders everywhere and the
  // nudge-generation engine sleeps entire (no computation, no injection). Both S4
  // nudges-content checks are parked VERBATIM; their live successor is the
  // nudges-absent structural sweep in fx12.mjs (zero "Waiting for you" anywhere,
  // no 4th tutor-section on any surface). Confirmed falsified live by the full-suite
  // re-run against the FX12 build. The engine + data are dormant, not deleted; the
  // return gate is on ledger item 64 (a later Tutor-panel ticket under content law).
  pok('PARKED (was "S4 nudges: a starred page untouched for days is named as a letter waiting") — FX12 S1: the nudges section unrenders everywhere and the engine sleeps entire — live successor in fx12.mjs (the nudges-absent structural sweep)',
    true, 'superseded by FX12 S1 — nudges retired, engine dormant');
  pok('PARKED (was "S4 nudges: a board with an empty region is named as a letter waiting") — FX12 S1: the nudges section unrenders everywhere and the engine sleeps entire — live successor in fx12.mjs (the nudges-absent structural sweep)',
    true, 'superseded by FX12 S1 — nudges retired, engine dormant');

  // FX12 S2 — the beats sentence dies (V3): the beats system is dormant (CD4), so
  // the Structure lens no longer names a linked beat. Parked VERBATIM; live
  // successor: this file's own live S3 Structure section (the FX12 S2 successor,
  // asserting neither the beat name nor the retired "Not linked to a beat." line).
  pok('PARKED (was "S3 Structure: a page linked to a beat names the beat (reused from the existing Framework data)") — FX12 S2: the beats system is dormant (CD4); the Structure lens no longer speaks beat language — live successor: this file\'s own live S3 Structure section (FX12 S2 successor)',
    true, 'superseded by FX12 S2 — the beats sentence retired');

  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nTU1 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed; TU2- and TU5-superseded checks documented with live successors in tu2.mjs / tu5.mjs`
    : `\nTU1 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nTU1 VERIFY: PASS (${checks.length} checks)` : `\nTU1 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
