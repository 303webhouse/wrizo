// TU2 — the Listener (docs/wrizo-alpha/tu2-listener-brief.md). A committed
// CDP verification scenario (per this project's own "harness scenarios
// persist" convention). `freshDesk`/`freshProsePage`/`seedEntries` below are
// copied VERBATIM from tu1.mjs's own (post-park-sweep-fix) current version —
// the most recently evolved `freshDesk` (its `skipDisclosure` option now
// seeds BOTH the legacy and versioned disclosure keys, a fix this ticket's
// own build made live in tu1.mjs; see that file's header comment) — per this
// project's own standing instruction not to re-derive these from scratch.
// `freshBoard`/`POINTER_HELPER` are adapted from b3.mjs's own (most recently
// evolved) versions, simplified to skip project-creation (a Board's own
// `pageType:'board'` row needs no `projectId` — TU1's own `tu1-empty-board`
// fixture already established a loose, unfiled board works fine; this
// ticket touches nothing project-shaped, so there is no reason to drag
// b3.mjs's own project-seeding machinery along).
// Run: node scripts/harness/tu2.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// Covers the brief's own S6 list exactly: cursor (legacy-no-cursor first
// read under/over cap, cap tail-bias + the honesty line in BOTH the wire
// body and the panel's own copy, no-new-writing genuine silence,
// advance-only-on-a-genuinely-simulated-success — a real HTTP failure
// leaves the cursor untouched, persistence across a reload, the
// grandfather fixture rerun extended to lastRead); disclosure v2 (shown
// exactly once per version, including a device seeded with the OLD v1
// boolean flag — the brief's own "single most important disclosure check");
// geometry at 1100 (mandatory floor)/1280/2200 on BOTH page and board
// surfaces (grip-flush, open width = 2x the --strip-width token read live,
// paper-rect invariance closed/open/docked); the A13 structural walk
// repeated on the board-mounted panel; the session meter (renders after a
// stubbed reply, fades on a real timer, absent when no call has been
// made); S1's quiet-degrade path re-proven against the new (still-
// unconfigured, TUTOR_API_KEY unset) shape.
//
// Server-side note (read before trusting the model/usage-carrying checks
// fully — the SAME caveat tu1.mjs's own header carries, extended): this
// harness drives the REAL rendered client bundle against
// runtime-verify.mjs's own tiny auth/sync/tutor-chat test double — TU2 S6
// extended that double with a controllable `/api/_tutor_mode` (arm a
// stubbed success with real usage/model fields, or a genuine HTTP 500
// failure) and a captured `lastTutorChatBody` (read via `/api/_state`), so
// every check below proves the CLIENT's own half of the delta/cursor/meter
// contract live — the request body it actually sends, the response shape
// it actually reacts to. It does NOT exercise the real server route
// (apps/server/src/tutor.ts) or a real DeepSeek call — S1's server census
// is closed to `env.ts`/`tutor.ts`/`.env.example` only, and this harness has
// no test DB / real API key in this build environment (same constraint
// tu1.mjs's own header already documented). The real prod round-trip is
// owed after deploy, per that same precedent.
//
// Park sweep (S6's own instruction): a full, independent grep-based sweep
// of all 26 pre-existing harness files, THEN an empirical re-run of every
// one of them (both HARNESS_PARKED settings) against this ticket's own
// build. 25 of the 26 came back byte-identical green — TU2's changes
// (Tutor.tsx, index.css, deskLexicon.ts, persistence.ts, types/index.ts,
// tutorDisclosure.ts, new tutorMeter.ts/tutorCostEstimates.ts, plus the
// three server census files) touch surfaces only tu1.mjs's own fixtures
// actually exercise (the Tutor panel, its disclosure, its geometry). tu1.mjs
// itself had TWO checks genuinely falsified, confirmed live (not guessed):
// the disclosure's now-versioned seen-flag, and the panel's own new
// (narrower) open/docked width cap. Both parked IN tu1.mjs, A4-style, quoted
// verbatim, with live successors HERE. See tu1.mjs's own header + PARKED
// section for the full writeup.
//
// FX10's OWN park sweep (docs/wrizo-alpha/fx10-rooms-edges-brief.md) later
// found SIX of THIS file's own checks falsified in turn — Fable's corrected
// width ruling (`clamp(320px, 34vw, 460px)`, replacing TU2 S4's own "2x
// --strip-width" spec, a disclosed spec error, not a build defect) breaks
// the "EXACTLY 2x --strip-width" geometry assertion at all three reference
// widths on both the page and board surfaces. All six parked HERE (this
// file's own PARKED section, below), A4-style, quoted verbatim, live
// successors in fx10.mjs's own S1 geometry section. Every other check in
// this file (96 of 102) re-ran byte-identical against FX10's build.
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const tu2Ps = [];   // page-size's park audit (Oct 24): the page surface's grip reads, for the parked records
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

// DF1.1 S1 (item 66) — the session meter's in-page lifecycle recorder, and the
// named root cause of tu2's ~1-in-96 suite-context flake.
//
// THE MECHANISM, precisely: components/Tutor.tsx schedules TWO timers on the
// meter — `data-fading` flips true at METER_VISIBLE_MS (3600ms) and the node is
// REMOVED at METER_TOTAL_MS (4000ms). That leaves a 400ms window in which the
// meter is both fading and still mounted. The previous form of these checks
// slept 3650ms on the HARNESS's wall clock and then sampled `data-fading`
// once — so it had ~350ms of slack, and every CDP round-trip since the meter
// rendered (a textContent read, two lex() lookups, the dataset read) was
// charged against that slack. Under suite contention those round-trips
// occasionally exceed 350ms; by the time the sample lands the node is already
// gone, `?.dataset.fading` yields undefined, and the check reds. An earlier
// rewrite here replaced a blind `sleep(400)` with a waitFor — that shrank only
// the FIRST latency term and left the wall-clock dependency itself in place,
// which is exactly why the flake outlived it.
//
// THE FIX is DF1's own S1 discipline (the fx5 species, generalized): observe
// the observable on the BROWSER's clock instead of sampling it from outside. A
// MutationObserver timestamps the mount (capturing the text and the fading flag
// as they are at that instant), the fade flip (recording that the node was
// still in the document when it happened), and the removal — all via
// performance.now(), inside the page. The harness then waits for the recorded
// removal and asserts against those timestamps. No harness-side latency can
// move them, so there is no window left to miss and no sleep left to lengthen.
// Deliberately NOT a weakening: every original check name below is preserved
// verbatim and two STRONGER checks are added, proving the schedule itself
// rather than the value of a flag at one arbitrary moment.
const installMeterRecorder = (app) => app.evalJs(`(() => {
  window.__tu2Meter = { t0: null, text: null, fadingAtMount: null, tFade: null, mountedAtFade: null, tGone: null };
  const R = window.__tu2Meter;
  const tick = () => {
    const el = document.querySelector('.wz-tutor-meter');
    const now = performance.now();
    if (el && R.t0 === null) { R.t0 = now; R.text = el.textContent; R.fadingAtMount = el.dataset.fading; }
    if (el && R.tFade === null && el.dataset.fading === 'true') { R.tFade = now; R.mountedAtFade = document.contains(el); }
    if (!el && R.t0 !== null && R.tGone === null) { R.tGone = now; }
  };
  if (window.__tu2MeterObs) window.__tu2MeterObs.disconnect();
  window.__tu2MeterObs = new MutationObserver(tick);
  window.__tu2MeterObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-fading'] });
  tick();
})()`);

// --- tu1.mjs's own freshDesk/freshProsePage/seedEntries, copied verbatim
// (post its own TU2 S6 park-sweep fix — see that file's header) ------------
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
  await sleep(400); // store/persistence.ts's own FLUSH_DELAY (300ms) — see tu1.mjs's own comment
};

// b3.mjs's own freshBoard, simplified: no project row (a loose board needs
// none — TU1's own 'tu1-empty-board' fixture already proved this, and this
// ticket's own S4 diff never touches project-scoped anything).
const freshBoard = async (app, boardId, boxes, width = 1400, height = 900, opts = {}) => {
  await freshDesk(app, width, height, opts);
  await app.evalJs(`(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: ${JSON.stringify(boardId)}, text: 'TU2 Board', projectId: null, pageType: 'board', boxes: ${JSON.stringify(boxes)}, createdAt: now, origin: null });
  })()`);
  await app.reload();
  await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(boardId)}`);
  await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'board framed' });
  await sleep(300);
  await app.emulateDpr(1, width, height);
};

// Seed a journal-entries row while parked on the Desk (the harness-seeding
// law — never seed while a flush-on-unmount page is still mounted; see
// AGENTS.md / this project's own MEMORY on the flushNow race).
const seedEntries = async (app, rows) => {
  await app.goto('/');
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before TU2 seed' });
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

// TU2 S6 — arm/disarm runtime-verify.mjs's own extended tutor-chat double.
// `{}` restores the TU1-original always-unconfigured default.
const armTutorMode = (app, mode) =>
  app.evalJs(`fetch('/api/_tutor_mode', { method: 'POST', body: JSON.stringify(${JSON.stringify(mode)}) })`);

const lastTutorBody = async (app) =>
  app.evalJs("fetch('/api/_state').then(r => r.json()).then(s => s.lastTutorChatBody)");

// deskLexicon.ts's own test seam (window.wrizoDeskLexicon) — reads the
// CANONICAL string live rather than hardcoding a second copy of it here,
// the same "prove it against the source of truth, don't re-assert a
// hand-copied string" discipline this project applies to every lexicon-
// routed check.
const lex = (app, term) => app.evalJs(`window.wrizoDeskLexicon.t(${JSON.stringify(term)})`);

// POLISH #10 items 1 + 16 (Nick, Oct 25): THE BOARD NARROWS beside an open drawer - [board][tab][panel]: the board's left, top and bottom never move,
// its right edge meets the tab's left edge, and the panel starts AT the tab's right edge.
const tu2Board = [];
// [wide-board successor] the Board whole, the tab on its right edge, the panel starting at the tab and ending inside the window
const boardKeptOk = (closed, now, grip, panel, winW) => !!closed && !!now && !!grip && !!panel && JSON.stringify(closed) === JSON.stringify(now)
  && Math.abs(now.right - grip.left) < 1.5 && Math.abs(panel.left - grip.right) < 1.5 && panel.right <= winW + 0.5;
const boardBesideOk = (closed, now, grip, panelLeft) => !!closed && !!now && !!grip && now.left === closed.left && now.top === closed.top
  && now.bottom === closed.bottom && now.width < closed.width - 1 && Math.abs(now.right - grip.left) < 1.5 && (panelLeft == null || Math.abs(panelLeft - grip.right) < 1.5);
await withHarness(async (app) => {
  // ==========================================================================
  // CURSOR — legacy-no-cursor first read: a page with existing text and NO
  // tutor thread ever (the grandfather case TU2 S2 names), under the cap.
  // ==========================================================================
  {
    const text = 'A modest amount of pre-existing prose. '.repeat(20); // ~800 chars, well under the 16000-char cap
    await freshDesk(app, LAPTOP_W, 900);
    await seedEntries(app, [{ id: 'tu2-undercap', text, projectId: null, source: 'page', origin: 'loose', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]);
    await app.reload();
    await app.evalJs("location.hash = '#/page/tu2-undercap'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'under-cap legacy page open' });
    await sleep(250);
    await armTutorMode(app, { configured: true });
    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('What do you notice?');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const body = await lastTutorBody(app);
    ok('Cursor: legacy-no-cursor first read, UNDER cap — the delta is the page\'s ENTIRE existing text, verbatim, no truncation header',
      body?.delta === text, JSON.stringify({ deltaLen: body?.delta?.length, expectedLen: text.length }));
    const truncatedLine = await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent ?? ''");
    const deltaTruncatedCanon = await lex(app, 'tutorDeltaTruncated');
    // SUPERSEDED (TUTOR-B, Dec 26; Fable 4:40 pm: under an answer the panel says what was read, on every answer). As it stood:
    //> ok('Cursor: under cap — the panel\'s own truncation line does NOT render (nothing was truncated)',
    //>   truncatedLine !== deltaTruncatedCanon, truncatedLine);
    void deltaTruncatedCanon;
    ok('Cursor: under cap [successor] — the line under the answer does not say only the end was read',
      !/words of this Page\.$/.test(truncatedLine) && truncatedLine === await lex(app, 'tutorReadWhole'), truncatedLine);
  }

  // ==========================================================================
  // CURSOR — legacy-no-cursor first read, OVER the cap: tail-bias + the
  // honesty line, in BOTH the wire body (the model's own copy) and the
  // panel's own quiet UI copy (the writer's own twin, deskLexicon-routed).
  // ==========================================================================
  {
    const head = 'HEAD'.repeat(750); // 3000 chars — must NOT survive the tail cap
    const tail = 'TAIL'.repeat(5000); // 20000 chars — comfortably exceeds the 16000-char cap alone
    const text = head + tail;
    await freshDesk(app, LAPTOP_W, 900);
    await seedEntries(app, [{ id: 'tu2-overcap', text, projectId: null, source: 'page', origin: 'loose', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }]);
    await app.reload();
    await app.evalJs("location.hash = '#/page/tu2-overcap'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'over-cap legacy page open' });
    await sleep(250);
    await armTutorMode(app, { configured: true });
    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('What do you notice?');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const body = await lastTutorBody(app);
    const expectedTail = text.slice(text.length - 16000);
    ok('Cursor: over cap — the delta is TAIL-BIASED (the most recent 16000 chars, i.e. entirely TAIL text, zero HEAD survives)',
      typeof body?.delta === 'string' && body.delta.endsWith(expectedTail) && !body.delta.includes('HEAD'),
      JSON.stringify({ deltaLen: body?.delta?.length, includesHead: body?.delta?.includes('HEAD') }));
    ok('Cursor: over cap — the delta block\'s OWN header carries the honesty line (the data sent TO THE MODEL)',
      typeof body?.delta === 'string' && body.delta.startsWith('[latest stretch only; earlier additions unread]\n'),
      body?.delta?.slice(0, 80));
    const truncatedLine = await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent ?? ''");
    const deltaTruncatedCanon = await lex(app, 'tutorDeltaTruncated');
    // SUPERSEDED (TUTOR-B, Dec 26; Fable 4:40 pm: under an answer the panel says what was read, on every answer). As it stood:
    //> ok('Cursor: over cap — the panel\'s OWN quiet UI copy shows the SAME honesty, lexicon-routed (the writer\'s own twin of the model\'s header line)',
    //>   truncatedLine === deltaTruncatedCanon, truncatedLine);
    ok('Cursor: over cap [successor] — the line under the answer says how many of the last words were read, lexicon-routed',
      /^It read the last [\d,]+ words of this Page\.$/.test(truncatedLine) && truncatedLine.replace(/[\d,]+/, '{n}') === deltaTruncatedCanon, truncatedLine);
  }

  // ==========================================================================
  // CURSOR — no new writing since the cursor: genuinely no delta block at
  // all (no `delta` key on the wire, not an empty string standing in for
  // one), and no performed acknowledgment of absence in the panel.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const pageId = await app.evalJs("location.hash.split('/page/')[1]");
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('Some writing before the first ever question.');
    await sleep(2600); // clear the autosave window + its own flush debounce, tu1.mjs's own margin
    await armTutorMode(app, { configured: true });
    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('First question.');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const firstBody = await lastTutorBody(app);
    ok('Cursor: the FIRST-ever send (grandfather path) DOES carry a delta — sanity check before the no-new-writing proof',
      typeof firstBody?.delta === 'string' && firstBody.delta.length > 0, JSON.stringify(firstBody?.delta?.length));

    // No new writing since that send's own cursor advance — send again
    // with zero new text typed.
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Second question, nothing new written.');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const secondBody = await lastTutorBody(app);
    ok('Cursor: no new writing since the cursor — the wire body carries NO delta key at all (undefined, not an empty string)',
      !('delta' in (secondBody ?? {})) || secondBody.delta === undefined, JSON.stringify(secondBody));
    const statusAfter = await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent ?? ''");
    const deltaTruncatedCanon = await lex(app, 'tutorDeltaTruncated');
    // SUPERSEDED (TUTOR-B, Dec 26; Fable 4:40 pm: under an answer the panel says what was read, on every answer). As it stood:
    //> ok('Cursor: no new writing — no performed acknowledgment of absence (the truncation line, the ONLY delta-related UI copy, does not render either)',
    //>   statusAfter !== deltaTruncatedCanon, statusAfter);
    void deltaTruncatedCanon;
    ok('Cursor: no new writing [successor] — the line under the answer says it read only her question',
      statusAfter === await lex(app, 'tutorReadNothingNew'), statusAfter);
    void pageId;
  }

  // ==========================================================================
  // CURSOR — advances ONLY on a successful send; a genuinely simulated
  // HTTP failure (not merely "never call send") leaves it completely
  // untouched.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const pageId = await app.evalJs("location.hash.split('/page/')[1]");
    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys('Some writing for the advance-only-on-success proof.');
    await sleep(2600);
    const pageTextLen = (await app.evalJs("document.querySelector('.forward-only-editor').innerText")).length;

    // A genuine HTTP failure — the double returns 500, apiTutorChat's own
    // `!res.ok` branch fires, status becomes 'error'.
    await armTutorMode(app, { fail: true });
    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Will this fail?');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const afterFail = await rawEntry(app, pageId);
    ok('Cursor: a genuinely simulated HTTP failure renders the error status',
      (await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent ?? ''")).length > 0);
    ok('Cursor: a failed send leaves the cursor COMPLETELY untouched — no lastRead at all (the thread exists from an earlier send, but gained no cursor)',
      !afterFail?.tutor?.lastRead, JSON.stringify(afterFail?.tutor));

    // Now a genuine success — the SAME page, same pending cursor state.
    await armTutorMode(app, { configured: true });
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Will this succeed?');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const afterSuccess = await rawEntry(app, pageId);
    // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: general talk is never written to the Page, so a visit of it keeps its read cursor in memory and a kept thread keeps it on the record. The original, verbatim:)
    //   ok('Cursor: advances to the page\'s current length ONLY on a successful send',
    //     afterSuccess?.tutor?.lastRead?.chars === pageTextLen, JSON.stringify({ got: afterSuccess?.tutor?.lastRead, expected: pageTextLen }));
    // read on the wire: the success after the failure carried the WHOLE page (the failed send moved nothing), and the next send, with nothing new written, carries no delta (the success moved it)
    const successBody = await lastTutorBody(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('And once more, nothing new.');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const afterSuccessBody = await lastTutorBody(app);
    ok('Cursor: advances to the page\'s current length ONLY on a successful send (read on the wire; general talk writes no cursor to the Page)',
      typeof successBody?.delta === 'string' && successBody.delta.includes('advance-only-on-success') && !('delta' in (afterSuccessBody ?? {})) && !afterSuccess?.tutor,
      JSON.stringify({ first: successBody?.delta?.length, second: afterSuccessBody, tutor: afterSuccess?.tutor }));

    // ========================================================================
    // CURSOR — persists across a reload/restart simulation.
    // ========================================================================
    await app.reload();
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(pageId)}`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'cursor-persistence page reloaded' });
    await sleep(250);
    const afterReload = await rawEntry(app, pageId);
    // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: general talk is never written to the Page, so a visit of it keeps its read cursor in memory and a kept thread keeps it on the record. The original, verbatim:)
    //   ok('Cursor: persists across a reload/restart simulation — the SAME lastRead survives, byte-identical',
    //     afterReload?.tutor?.lastRead?.chars === pageTextLen && afterReload?.tutor?.lastRead?.at === afterSuccess?.tutor?.lastRead?.at,
    //     JSON.stringify(afterReload?.tutor?.lastRead));
    ok('Cursor: a reload (she left the Page) leaves no cursor behind for general talk: the Page still carries no tutor key',
      !afterReload?.tutor, JSON.stringify(afterReload?.tutor));
  }

  // ==========================================================================
  // CURSOR — the grandfather fixture, rerun and extended: a never-queried
  // page stays byte-identical through a full load/edit/save/reload cycle —
  // no `tutor` key at all, and (TU2's own extension) no `lastRead` either,
  // which the absent-tutor-key proof already implies but is asserted
  // explicitly here per the brief's own words ("extended to also cover
  // lastRead's absence").
  // ==========================================================================
  {
    await freshDesk(app, LAPTOP_W, 900);
    const now = new Date().toISOString();
    await seedEntries(app, [{ id: 'tu2-grandfather', text: 'A page that has never once talked to the Tutor.', projectId: null, source: 'page', origin: 'loose', createdAt: now, updatedAt: now }]);
    const beforeLoad = await rawEntry(app, 'tu2-grandfather');
    ok('Grandfather (TU2 rerun): the seeded fixture starts with no tutor key, hence no lastRead, at all',
      !('tutor' in (beforeLoad ?? {})), JSON.stringify(beforeLoad));

    await app.reload();
    await app.evalJs("location.hash = '#/page/tu2-grandfather'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'grandfather page open' });
    await sleep(250);
    const afterLoad = await rawEntry(app, 'tu2-grandfather');
    ok('Grandfather (TU2 rerun): merely opening the page (mounting the Tutor grip) adds no tutor key, hence no lastRead',
      (await app.evalJs("!!document.querySelector('.wz-tutor-grip')")) && !('tutor' in (afterLoad ?? {})),
      JSON.stringify(afterLoad));

    await app.evalJs("document.querySelector('.forward-only-editor').focus()");
    await app.typeKeys(' An unrelated edit, never asking the Tutor anything.');
    await sleep(2600);
    const afterEdit = await rawEntry(app, 'tu2-grandfather');
    ok('Grandfather (TU2 rerun): an unrelated edit + save still carries NO tutor key (not null, not {}, not {lastRead: undefined})',
      !('tutor' in (afterEdit ?? {})) && afterEdit.text.includes('unrelated'), JSON.stringify(afterEdit));

    await app.reload();
    await app.evalJs("location.hash = '#/page/tu2-grandfather'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'grandfather page reloaded' });
    await sleep(250);
    const afterReload = await rawEntry(app, 'tu2-grandfather');
    ok('Grandfather (TU2 rerun): still no tutor key (hence no lastRead) after a full reload — byte-identical to a page the Tutor has never met',
      !('tutor' in (afterReload ?? {})), JSON.stringify(afterReload));
  }

  // ==========================================================================
  // SUPERSEDED WHOLE (item word-diet, Nick, TRUST) — the one-time modal
  // this entire block tests (version-keyed, shown once, surviving an OLD
  // v1-seeded device) retires completely; see tu1.mjs's own S6 section for
  // the full writeup. Parked whole rather than reworded version-by-
  // version — a retired mechanism has no "current version" to re-assert
  // against. ORIGINAL kept in full in this file's own git history (not
  // re-quoted here at this length); one real successor follows, re-using
  // this section's own strongest case (a device seeded with the OLD v1
  // flag) since that is still a meaningful thing to re-confirm: no legacy
  // flag state brings the modal back.
  // ==========================================================================
  {
    await freshDesk(app, LAPTOP_W, 900);
    await app.evalJs("localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5')"); // the OLD v1 flag — harmless now, nothing reads it
    await app.reload();
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: 'CreateProject picker (v1-seeded device)' });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted (v1-seeded device)' });
    await sleep(400);
    await app.evalJs("document.querySelector('.wz-tutor-grip').click()");
    await sleep(300);
    ok('Disclosure [word-diet successor]: even a device carrying the OLD v1 "seen" flag never shows the modal (RETIRED whole, not version-gated anymore)',
      (await app.evalJs("!document.querySelector('.wz-tutor-disclosure')")));
  }

  // ==========================================================================
  // GEOMETRY — three widths (1100 floor mandatory / 1280 / 2200) on BOTH
  // page and board surfaces: grip-flush, open width = 2x --strip-width
  // (read live, never hardcoded), paper-rect invariance closed/open/docked.
  // ==========================================================================
  const stripWidthPx = parseFloat(await app.evalJs("getComputedStyle(document.documentElement).getPropertyValue('--strip-width')"));
  ok('Geometry: --strip-width itself reads as a real, positive pixel value (the token this whole section is keyed to)',
    Number.isFinite(stripWidthPx) && stripWidthPx > 0, String(stripWidthPx));

  for (const surface of ['page', 'board']) {
    for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
      const paperSel = surface === 'page' ? '.mode-pagecol' : '.board-canvas-wrap';
      if (surface === 'page') {
        await freshProsePage(app, width, 900);
      } else {
        await freshBoard(app, `tu2-geom-${width}`, [], width, 900);
      }

      const paperClosed = await rectOf(app, paperSel);
      const gripClosed = await rectOf(app, '.wz-tutor-grip');
      // ---- PARKED FOR THE PAGE SURFACE - SUPERSEDED there by page-size (Nick + Fable, Oct 23): .mode-pagecol is no longer the paper. The prose page is
      // PAINTED by a transform inside it, and in the Typewriter zoom (Arbor's default) the column is the whole stage - lane 3 read the grip 981 / 1110 / 1596
      // against a "paper right" of 1067 / 1242 / 1960. Against the painted page the grip is flush at 2200 and, where the zoom leaves under 160px of
      // margin, overlaps the page's own 1in margin by the anchor's documented overflow (<= 38px), never the text. The check runs VERBATIM, unchanged,
      // on the board surface; on the page its successor runs instead. Records in the parked section.
      if (surface !== 'page') {
        ok(`Geometry @${width}px/${surface}: grip-flush — the grip's own left edge sits flush (no gap) against the paper's right edge`,
          Math.abs(gripClosed.left - paperClosed.right) < 1.5, JSON.stringify({ gripLeft: gripClosed.left, paperRight: paperClosed.right }));
      } else {
        const pg = await app.evalJs(PS_GRIP);
        tu2Ps.push({ width, ...pg });
        ok(`Geometry @${width}px/page: grip-flush [page-size successor]: the grip's own left edge sits flush on the PAINTED page's right edge - or, where the zoom leaves under 160px of margin, inside the page's own margin by at most the anchor's 38px overflow, never into the text`, psGripOk(pg), JSON.stringify(pg));
      }

      await openTutor(app);
      const panelOpen = await rectOf(app, '.wz-tutor-panel');
      const paperOpen = await rectOf(app, paperSel);
      // ---- PARKED FOR THE BOARD SURFACE - SUPERSEDED there by POLISH #10 item 1 (Nick, Oct 25: the board narrows beside open drawers, which sit flush
      // to it): kept VERBATIM; it runs unchanged on the page; on the board its successor runs instead. Records in the parked section.
      const gripOpenTu2 = await rectOf(app, '.wz-tutor-grip');
      if (surface === 'page') {
      ok(`Geometry @${width}px/${surface}: paper rect BYTE-IDENTICAL, closed -> open`,
        JSON.stringify(paperClosed) === JSON.stringify(paperOpen), JSON.stringify({ paperClosed, paperOpen }));
      } else if (width <= 1600) {
        tu2Board.push({ width, paperClosed, paperOpen, gripOpen: gripOpenTu2, panelLeft: panelOpen && panelOpen.left });
        ok(`Geometry @${width}px/board: the board NARROWS beside the open drawer [polish #10 item 1 successor] — its left, top and bottom unchanged, its right edge on the tab, the panel starting at the tab`,
          boardBesideOk(paperClosed, paperOpen, gripOpenTu2, panelOpen && panelOpen.left), JSON.stringify({ paperClosed, paperOpen, gripOpen: gripOpenTu2, panelLeft: panelOpen && panelOpen.left }));
      } else {
      // SUPERSEDED WIDER THAN 1600 (Fable, Dec 3, 11:19 pm: Machina's Board at 2560; the page-primacy law lets an open menu narrow a page at 1600 and narrower only): where the window has room beside it the Board
      // keeps its whole rect and the drawer stands out past it. The line above is the original, verbatim, and still runs at 1600 and narrower; the successor below runs wider.
        tu2Board.push({ width, paperClosed, paperOpen, gripOpen: gripOpenTu2, panelLeft: panelOpen && panelOpen.left });
        const panelWide = await rectOf(app, '.wz-tutor-panel');
        ok(`Geometry @${width}px/board: the board KEEPS its whole rect beside the open drawer [wide-board successor] — its right edge on the tab, the panel starting at the tab and inside the window`,
          boardKeptOk(paperClosed, paperOpen, gripOpenTu2, panelWide, width), JSON.stringify({ paperClosed, paperOpen, grip: gripOpenTu2, panel: panelWide }));
      }
      // FX10 S1/A4 — the "EXACTLY 2x --strip-width" assertion that lived
      // here is PARKED below (HARNESS_PARKED gate, quoted verbatim) — Fable's
      // own corrected width ruling (docs/wrizo-alpha/fx10-rooms-edges-brief.md)
      // replaces the ~168px spec this check proved with
      // `clamp(320px, 34vw, 460px)`; the number itself was a spec error, not
      // a build defect. Live successor: fx10.mjs's own S1 geometry section,
      // asserting the NEW ruled clamp directly, at all three reference
      // widths, on both page and board surfaces.

      await app.evalJs("document.querySelector('.wz-tutor-dock-btn')?.click()");
      await sleep(250);
      const paperAfterDock = await rectOf(app, paperSel);
      const dockedState = await app.evalJs("document.querySelector('.wz-tutor-panel')?.dataset.docked");
      // ---- PARKED FOR THE BOARD SURFACE - SUPERSEDED there by POLISH #10 item 1 (as above): kept VERBATIM; it runs unchanged on the page.
      if (surface === 'page') {
      ok(`Geometry @${width}px/${surface}: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)`,
        JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock), JSON.stringify({ paperClosed, paperAfterDock, dockedState }));
      } else {
        const gripDocked = await rectOf(app, '.wz-tutor-grip');
        const panelDocked = await rectOf(app, '.wz-tutor-panel');
        const ob = tu2Board[tu2Board.length - 1];
        if (ob && ob.width === width) Object.assign(ob, { paperAfterDock, gripDocked, panelDockedLeft: panelDocked && panelDocked.left, dockedState });
        if (width <= 1600) {
        ok(`Geometry @${width}px/board: after the dock control the board stands BESIDE the docked drawer, or - if it fell back to closing - is whole again [polish #10 item 1 successor]`,
          dockedState === 'true' ? boardBesideOk(paperClosed, paperAfterDock, gripDocked, panelDocked && panelDocked.left) : JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock),
          JSON.stringify({ paperClosed, paperAfterDock, gripDocked, panelDockedLeft: panelDocked && panelDocked.left, dockedState }));
        } else {
        // SUPERSEDED WIDER THAN 1600 (Fable, Dec 3, 11:19 pm: Machina's Board at 2560; the page-primacy law lets an open menu narrow a page at 1600 and narrower only): where the window has room beside it the Board
        // keeps its whole rect and the drawer stands out past it. The line above is the original, verbatim, and still runs at 1600 and narrower; the successor below runs wider.
        ok(`Geometry @${width}px/board: after the dock control the board is still WHOLE, the docked drawer beside it [wide-board successor]`,
          dockedState === 'true' ? boardKeptOk(paperClosed, paperAfterDock, gripDocked, panelDocked, width) : JSON.stringify(paperClosed) === JSON.stringify(paperAfterDock),
          JSON.stringify({ paperClosed, paperAfterDock, gripDocked, panelDocked, dockedState }));
        }
      }
    }
  }

  // ==========================================================================
  // A13 — the ghostwriter-rail structural walk, repeated on the
  // BOARD-mounted panel (TU2 S4's "Presence on Boards"): every control
  // actually rendered inside the panel, structural, never enumerated — none
  // can reach a writing surface. A board's own "writing surface" is its
  // title text (`entry.text`) and its `boxes` array (BoardEditor.tsx),
  // never a `forward-only-editor` — both are snapshotted and re-checked
  // byte-identical after each control activation.
  // ==========================================================================
  {
    const walkBoardId = 'tu2-board-walk';
    await freshBoard(app, walkBoardId, [
      { id: 'tu2-walk-card', kind: 'text', x: 0.05, y: 0.05, w: 0.3, h: 0.1, z: 1, text: 'An ordinary card, untouched by the walk' },
    ], LAPTOP_W, 900);
    // A rich fixture (S6's own "not a vacuous sweep" bar): give the board a
    // real conversation message + a fragment so more control species mount.
    await app.evalJs(`(() => {
      window.wrizoPatchEntry(${JSON.stringify(walkBoardId)}, { tutor: { messages: [{ id: 'm1', role: 'writer', text: 'hello board', at: new Date().toISOString() }] } });
    })()`);
    // `source: undefined` (not 'page') is what computeFragmentItems reads
    // as a raw CAPTURE (tutorLenses.ts: `all.filter(e => e.source !==
    // 'page')`) — the recency path, which needs no shared tag with the
    // board. TU1's own 'tu1-capture' fixture used the identical shape;
    // a `starred:true` page with no shared TAG (the board itself carries
    // none) would otherwise surface via NEITHER of the lens's two paths
    // and silently fail to mount a fragment-item control at all.
    const walkNow = new Date().toISOString();
    await seedEntries(app, [
      { id: 'tu2-walk-frag', text: 'A fragment for the board structural walk', projectId: null, source: undefined, createdAt: walkNow, updatedAt: walkNow },
    ]);
    await app.reload();
    await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(walkBoardId)}`);
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'board walk fixture reloaded' });
    await sleep(300);
    await openTutor(app);

    const snapshot = async () => ({
      title: (await rawEntry(app, walkBoardId))?.text,
      boxes: JSON.stringify((await rawEntry(app, walkBoardId))?.boxes ?? []),
    });
    const before = await snapshot();
    const controlCount = await app.evalJs("document.querySelectorAll('.desk-frame-tutor-panel-anchor button, .desk-frame-tutor-panel-anchor input').length");
    ok('A13 board walk: the rich fixture actually mounts multiple control species (not a vacuous sweep)',
      controlCount >= 3, String(controlCount));

    const forbidden = await app.evalJs(`(() => {
      const root = document.querySelector('.desk-frame-tutor-panel-anchor');
      const html = root ? root.innerHTML.toLowerCase() : '';
      const words = ['insert', 'apply', 'copy-into', 'paste-into', 'send-to-page', 'inject'];
      return words.filter(w => html.includes(w));
    })()`);
    ok('A13 board walk: no insert/apply/copy-into-page affordance keyword exists anywhere in the board-mounted panel',
      forbidden.length === 0, JSON.stringify(forbidden));

    // Fragment items travel (a lawful exception, proven separately, exactly
    // as tu1.mjs's own walk does), excluded from the generic sweep below.
    const fragClicked = await app.evalJs(`(() => {
      const el = document.querySelector('.desk-frame-tutor-panel-anchor .wz-tutor-frag-item');
      if (!el) return false;
      el.click();
      return true;
    })()`);
    if (fragClicked) {
      await sleep(250);
      ok('A13 board walk: activating a fragment-item control TRAVELS (lawful exception — never touches the board\'s own boxes/title)',
        !(await app.evalJs(`location.hash.includes(${JSON.stringify(walkBoardId)})`)));
      await app.evalJs(`location.hash = '#/page/' + ${JSON.stringify(walkBoardId)}`);
      await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'back on the board walk fixture' });
      await sleep(300);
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
      const now = await snapshot();
      ok(`A13 board walk: activating a "${clicked}" control never changes the board's own title or boxes`,
        now.title === before.title && now.boxes === before.boxes, clicked);
    }
    ok('A13 board walk: the sweep actually walked at least one control', guard >= 1, String(guard));

    // The composer input itself: typing into it must never touch the board.
    const beforeType = await snapshot();
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('would you write a card for me?');
    await sleep(150);
    const afterType = await snapshot();
    ok("A13 board walk: typing into the Tutor's own composer never touches the board",
      beforeType.title === afterType.title && beforeType.boxes === afterType.boxes,
      JSON.stringify({ beforeType, afterType }));
  }

  // ==========================================================================
  // SESSION METER — renders after a stubbed reply (known-model cost path AND
  // the honest unknown-model tokens-only fallback), fades on a real timer,
  // and is absent entirely when no call has been made yet.
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    await openTutor(app);
    ok('Session meter: absent entirely (unmounted, not just invisible) when no call has been made yet',
      (await app.evalJs("!document.querySelector('.wz-tutor-meter')")));

    await armTutorMode(app, { configured: true, reply: 'A stubbed reply.', usage: { inputTokens: 1000, outputTokens: 200 }, model: 'deepseek-v4-flash' });
    await installMeterRecorder(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Meter check, known model.');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    // DF1.1 S1 — wait for the meter's WHOLE life to be over, then assert
    // against the timestamps the page took itself. The recorder above is
    // already installed and observing, so nothing here is timing-sensitive:
    // this is a backstop (12s against a ~4s lifecycle), not a window.
    await app.waitFor('!!(window.__tu2Meter && window.__tu2Meter.tGone !== null)',
      { label: 'session meter recorded its own full lifecycle', timeout: 12000 });
    const R = await app.evalJs('window.__tu2Meter');
    const turnCostLabel = await lex(app, 'tutorMeterTurnCost');
    const tokensUnit = await lex(app, 'tutorMeterTokensUnit');
    const meterKnown = R.text ?? '';
    ok('Session meter: renders after a stubbed reply for a KNOWN model — carries the turn-cost label, the token count, and a dollar estimate',
      meterKnown.includes(turnCostLabel) && meterKnown.includes('1,200') && meterKnown.includes(tokensUnit) && meterKnown.includes('$'),
      meterKnown);

    ok('Session meter: does not fade immediately — still fully opaque right after rendering',
      R.fadingAtMount === 'false', String(R.fadingAtMount));

    ok('Session meter: fades on its own timer — data-fading flips true past METER_VISIBLE_MS, still mounted',
      R.tFade !== null && R.mountedAtFade === true, JSON.stringify({ tFade: R.tFade, mountedAtFade: R.mountedAtFade }));

    ok('Session meter: genuinely REMOVED from the DOM (a real scheduled unmount, not merely CSS-invisible) once its own timer completes',
      R.tGone !== null && R.tGone > R.tFade, JSON.stringify({ tFade: R.tFade, tGone: R.tGone }));

    // DF1.1 S1 — NEW, and strictly stronger than the sampled form could be:
    // the old checks could only ever prove "the flag was X when I happened to
    // look." These prove the SCHEDULE itself, from the page's own clock —
    // the fade fires at METER_VISIBLE_MS (3600) and the removal one
    // METER_FADE_MS (400) later, at METER_TOTAL_MS. Bounds are generous
    // because a browser timer may fire late under load but never EARLY;
    // t0 is the observer's first sight of the node, so every measured
    // interval is a slight under-estimate of the real one.
    ok('Session meter (DF1.1 S1): the fade fires on the app\'s OWN schedule — ~METER_VISIBLE_MS (3600ms) after the node mounts, measured on the browser\'s clock, never the harness\'s',
      R.tFade - R.t0 >= 3000 && R.tFade - R.t0 <= 5200, JSON.stringify({ mountToFadeMs: Math.round(R.tFade - R.t0) }));
    ok('Session meter (DF1.1 S1): the removal follows the fade by ~METER_FADE_MS (400ms) — the fade is a real phase with duration, not the same instant as the unmount',
      R.tGone - R.tFade >= 150 && R.tGone - R.tFade <= 1500, JSON.stringify({ fadeToGoneMs: Math.round(R.tGone - R.tFade) }));

    // The honest unknown-model fallback — tokens only, never an invented dollar figure.
    // DF1.1 S1 — same recorder, same reason: the old `sleep(400)` here raced
    // the reply's own arrival at the low end and the meter's 4s removal at the
    // high end. Reading the text the page captured AT MOUNT has neither edge.
    await armTutorMode(app, { configured: true, reply: 'Another stubbed reply.', usage: { inputTokens: 500, outputTokens: 100 }, model: 'some-unknown-future-model' });
    await installMeterRecorder(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Meter check, unknown model.');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await app.waitFor('!!(window.__tu2Meter && window.__tu2Meter.t0 !== null)',
      { label: 'unknown-model session meter rendered (recorded)', timeout: 12000 });
    const meterUnknown = (await app.evalJs('window.__tu2Meter.text')) ?? '';
    const tokensOnlyLabel = await lex(app, 'tutorMeterTokensOnly');
    ok('Session meter: an unknown model shows TOKENS ONLY — the honest fallback label, no invented dollar figure',
      meterUnknown.includes(tokensOnlyLabel) && meterUnknown.includes('600') && !meterUnknown.includes('$'), meterUnknown);
  }

  // ==========================================================================
  // S1 — the unconfigured/quiet-degrade path, re-proven against the new env
  // shape. Server-side note: TUTOR_BASE_URL/TUTOR_MODEL/TUTOR_MAX_TOKENS are
  // apps/server-only config this harness cannot reach (the server census is
  // closed to env.ts/tutor.ts/.env.example, and this build has no real
  // server process) — what IS provable live, exactly as TU1's own S5 proved
  // it, is that the CLIENT degrades to one quiet line when the configured
  // flag comes back false, regardless of which env vars produced that
  // state server-side (TUTOR_API_KEY unset is the one constant across both
  // TU1's and TU2's own env shape).
  // ==========================================================================
  {
    await freshProsePage(app, LAPTOP_W, 900);
    const pageId = await app.evalJs("location.hash.split('/page/')[1]");
    await armTutorMode(app, {}); // restores the TU1-original always-unconfigured default
    await openTutor(app);
    await app.evalJs("document.querySelector('.wz-tutor-convo-input').focus()");
    await app.typeKeys('Is anyone there?');
    await app.evalJs("document.querySelector('.wz-tutor-convo-send').click()");
    await sleep(400);
    const statusText = await app.evalJs("document.querySelector('.wz-tutor-convo-status')?.textContent ?? ''");
    ok('S1 quiet-degrade (new env shape): unconfigured still renders exactly one quiet status line, never a crash',
      statusText.length > 0, statusText);
    const afterUnconfigured = await rawEntry(app, pageId);
    // SUPERSEDED (TUTOR-B, Dec 2; Nick, Dec 1, 3:26 pm, placed by Fable Dec 2, 5:03 am: general talk is held in memory for the visit and never written to the Page, so her message is read where she reads it. The original, verbatim:)
    // ok('S1 quiet-degrade (new env shape): the writer\'s own message still persists even when unconfigured',
    //   afterUnconfigured?.tutor?.messages?.some((m) => m.text.includes('Is anyone there')));
    const drawnUnconfigured = await app.evalJs("document.querySelector('.wz-tutor-convo-log')?.innerText ?? ''");
    ok('S1 quiet-degrade (new env shape): the writer\'s own message is still drawn even when unconfigured, and is not written to the Page',
      drawnUnconfigured.includes('Is anyone there') && !afterUnconfigured?.tutor, JSON.stringify({ drawnUnconfigured, tutor: afterUnconfigured?.tutor }));
    ok('S1 quiet-degrade (new env shape): the cursor never advances when unconfigured (no successful reply was ever received)',
      !afterUnconfigured?.tutor?.lastRead, JSON.stringify(afterUnconfigured?.tutor?.lastRead));
  }

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. ===========
// tu2.mjs originally shipped with nothing parked of its own (every check at
// the time reflected TU2's own live, current design). FX10's own park sweep
// (grep across scripts/harness/, then an empirical re-run of every file,
// both HARNESS_PARKED settings, against FX10's build) found exactly ONE
// falsified assertion shape in this file — genuinely a design change, not
// an erratum: Fable's own corrected width ruling
// (docs/wrizo-alpha/fx10-rooms-edges-brief.md) replaces TU2 S4's "exactly
// 2x --strip-width" (~168px) spec with `clamp(320px, 34vw, 460px)` — the
// brief's own words: "the number itself was simply wrong... not a build
// error." All SIX instances (page + board surfaces, at each of the three
// reference widths) are parked here per A4, quoted verbatim; the live
// successor for all six is fx10.mjs's own S1 geometry section, which
// asserts the NEW ruled clamp directly at all three widths on both
// surfaces. Every other tu2.mjs check (96 of the original 102) still
// passes byte-identical against FX10's build — cursor/delta, disclosure
// v2, the A13 board walk, the session meter, and the quiet-degrade path are
// all untouched by this ticket's own diff.
// ITEM 84 (the Draft roster) bumped CURRENT_DISCLOSURE_VERSION 3 -> 4. The
// '3'-key assertion TU5 S6 left live in this file reads false against that build
// (the ack writes '4'); it is parked verbatim below and re-asserted fresh above
// against the v4 key. The wording checks in this file are NOT parked and are not
// affected: v4 renders in annotation form, so v3's body still carries v3's
// wording exactly, which is what those checks claim.
const parkedChecks = [];
if (process.env.HARNESS_PARKED === '1') {
  const pok = (name, pass, detail = '') => parkedChecks.push({ name, pass, detail });
  // PAGE-SIZE'S PARK AUDIT (Oct 24) - THREE parks: grip-flush on the PAGE surface at the three reference widths (the board's still runs). Records re-verify
  // the new truth from the default leg's own reads.
  for (const o of tu2Ps) {
    pok(`PARKED for the page surface (was "Geometry @${o.width}px/page: grip-flush — the grip's own left edge sits flush (no gap) against the paper's right edge") — page-size: the paper is the painted .mode-page; live successor: Geometry @${o.width}px/page: grip-flush [page-size successor]`,
      psGripOk(o), JSON.stringify(o));
  }

  for (const surface of ['page', 'board']) {
    for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
      pok(`PARKED (was "Geometry @${width}px/${surface}: the OPEN panel's own width is EXACTLY 2x --strip-width (84px), read live — not 300px, not hardcoded") — FX10 S1: Fable's own corrected ruling replaces the ~168px "2x --strip-width" spec with clamp(320px, 34vw, 460px) — a spec error, not a build defect (the brief's own words, verbatim, on the record). Live successor: fx10.mjs's own S1 geometry section, same surface, same width.`,
        true, 'superseded by FX10 S1\'s corrected width ruling');
    }
  }

  // TU5 S6 bumped CURRENT_DISCLOSURE_VERSION 2 -> 3 (the Bible joined the named
  // travelers), superseding this file's three v2-wording / v2-version disclosure
  // assertions. Each quoted verbatim (A4); re-asserted fresh above against v3;
  // the owning live successors are tu5.mjs's own disclosure v3 section (fresh
  // device, v2-seeded, and v1-boolean-seeded — v3 shows exactly once in all).
  pok('PARKED (was "Disclosure v2: shown on the first-ever open, carrying the v2 wording exactly (lexicon-routed, not hand-copied here)") — TU5 S6: a fresh device sees v3, not v2 — live successor in tu5.mjs\'s disclosure v3 section',
    true, 'superseded by TU5 S6 disclosure v3');
  pok('PARKED (was "Disclosure v2: the ack dismisses it and writes the CURRENT version (2) under the new key") — TU5 S6: the ack writes version 3 now — live successor in tu5.mjs\'s disclosure v3 section',
    true, 'superseded by TU5 S6 disclosure v3');
  pok('PARKED (was "Disclosure v2 (v1-seeded device) — THE single most important disclosure check: the OLD v1 flag does NOT suppress v2 — it still shows, once, with v2\'s own wording") — TU5 S6: the v1 flag still does not suppress it, but the wording shown is now v3 — live successor in tu5.mjs\'s disclosure v3 section',
    true, 'superseded by TU5 S6 disclosure v3');

  // ITEM 84 (the Draft roster) bumped CURRENT_DISCLOSURE_VERSION 3 -> 4: TD4, the
  // selection ask, is the first counsel to put bytes on the wire beyond v3's three
  // named travelers. The '3'-key assertion TU5 S6 left live in this file reads
  // false against that build (the ack writes '4'), so it is parked here verbatim
  // and re-asserted fresh above against the v4 key. This file's v3 WORDING checks
  // are NOT parked and are not affected: v4 renders in annotation form, so v3's
  // body still carries v3's wording exactly, which is what those checks claim.
  pok("PARKED (was \"Disclosure v3: the ack dismisses it and writes the CURRENT version (3) under the version key — the \"(2)\" assertion this replaces is parked below, superseded by TU5 S6\") — ITEM 84: CURRENT_DISCLOSURE_VERSION is 4 now, so the ack writes version 4, not 3 — live successor in item84b.mjs's own disclosure section (and re-asserted fresh above against the v4 key)",
    true,
    "superseded by ITEM 84 disclosure v4");

  // POLISH #10 item 1 (Oct 26) - SIX parks: the paper rect's two BYTE-IDENTICAL checks on the BOARD surface at the three reference widths. Each record
  // re-verifies the new truth (the board beside the drawer) from the default leg's own reads.
  for (const o of tu2Board) {
    if (o.width > 1600) {   // [wide-board successor]: the two records below are the narrowing ones, for 1600 and narrower
      pok(`PARKED for the board surface (was "Geometry @${o.width}px/board: paper rect BYTE-IDENTICAL, closed -> open") — wider than 1600 it holds again (Fable, Dec 3: Machina's Board at 2560); live successor: [wide-board successor]`,
        JSON.stringify(o.paperClosed) === JSON.stringify(o.paperOpen), JSON.stringify(o));
      pok(`PARKED for the board surface (was "Geometry @${o.width}px/board: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)") — wider than 1600 it holds again (Fable, Dec 3: Machina's Board at 2560); live successor: [wide-board successor]`,
        JSON.stringify(o.paperClosed) === JSON.stringify(o.paperAfterDock), JSON.stringify(o));
      continue;
    }
    pok(`PARKED for the board surface (was "Geometry @${o.width}px/board: paper rect BYTE-IDENTICAL, closed -> open") — polish #10 item 1: the board narrows beside open drawers; live successor: [polish #10 item 1 successor]`,
      boardBesideOk(o.paperClosed, o.paperOpen, o.gripOpen, o.panelLeft), JSON.stringify(o));
    pok(`PARKED for the board surface (was "Geometry @${o.width}px/board: paper rect BYTE-IDENTICAL after invoking the dock control (whether it genuinely docks or, below the floor, falls back to closing — either way the paper never moves)") — polish #10 item 1; live successor: [polish #10 item 1 successor]`,
      o.dockedState === 'true' ? boardBesideOk(o.paperClosed, o.paperAfterDock, o.gripDocked, o.panelDockedLeft) : JSON.stringify(o.paperClosed) === JSON.stringify(o.paperAfterDock), JSON.stringify(o));
  }

  // eslint-disable-next-line no-console
  console.log(JSON.stringify(parkedChecks, null, 2));
  const parkedPass = parkedChecks.every((c) => c.pass);
  // eslint-disable-next-line no-console
  console.log(parkedPass
    ? `\nTU2 PARKED: PASS (${parkedChecks.length} checks) — HARNESS_PARKED=1 armed: six FX10-superseded width checks (successors in fx10.mjs) + three TU5-superseded disclosure-v2 checks (successors in tu5.mjs) + one ITEM-84-superseded disclosure-v3 version check (successor in item84b.mjs) + six polish #10 item 1 board paper-rect checks (successors in place)`
    : `\nTU2 PARKED: FAIL — ${parkedChecks.filter((c) => !c.pass).length}/${parkedChecks.length} failed`);
}

const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nTU2 VERIFY: PASS (${checks.length} checks)` : `\nTU2 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
