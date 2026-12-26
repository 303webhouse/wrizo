// J6 — One Paper (docs/wrizo-alpha/j6-one-paper-brief.md). A committed CDP
// verification scenario (per this project's own "harness scenarios
// persist" convention). `freshDesk`/`freshProsePage`/`freshLoosePage`/
// `rectOf`/`clickAt` below are copied VERBATIM from their most recently
// evolved committed versions (m2.mjs / cd2.mjs / fx8.mjs), per this
// project's own standing instruction not to re-derive these from scratch.
// Run: node scripts/harness/j6.mjs   (from apps/desktop, with dist-web
// freshly built via `pnpm run build:web`).
//
// SECTION A (S1) — the geometry substrate (item 47's fix,
// store/deskFrameActive.ts). REPRODUCE-BEFORE-FIX DISCLOSURE (this file
// can only run against the already-fixed tree, so the actual before/after
// numbers are recorded here in full, not just asserted): a scratch repro
// (freshDesk -> create Page A -> create Page B in-app -> read
// data-desk-frame-active + .app-main padding-left + .mode-page rect ->
// compare against the SAME reading taken after a hard `app.reload()` while
// location.hash already pointed at a framed page) reproduced the defect
// BEFORE the fix: a fresh reload landing directly on an already-framed
// route read `data-desk-frame-active="false"` / `padding-left:64px` /
// `.mode-page` rect `left:364.3125` — while an in-app-only revisit of the
// same page read `data-desk-frame-active="true"` / `padding-left:0px` /
// `left:332.3125` (a confirmed, reproducible ~32px divergence: MATCH:
// false, both directions). AFTER the fix (store/deskFrameActive.ts now on
// useSyncExternalStore), the identical repro reads `true`/`0px`/`332.3125`
// on BOTH sides (MATCH: true). Root cause: the old useState+useEffect
// subscription had a genuine missed-notification race whenever a
// DeskFrame instance and its own subscribers (App.tsx's AppMain/
// GlobalHeader, DeskRail.tsx) mount in the SAME commit — i.e. specifically
// when the app's first-ever render lands directly on an already-framed
// route (a hard reload with location.hash pre-set, e.g. this file's own
// `freshRhizomePage`-shaped fixture, m2.mjs's own repro vector). See
// store/deskFrameActive.ts's own header comment for the full mechanism.
//
// SECTION B (S2) — routeForEntry: behavioral identity, both at the
// function level (a representative entry of every kind, against the
// literal predicate the brief quotes byte-for-byte) and at every migrated
// call site, proven via REAL navigation (not by reading the helper
// twice): BoardEditor.tsx's travelToEntry (both the page-pin AND ported-
// card branches — re-proving the board pin's double-click travel, FX7 S5,
// and a ported card's travel, FX5 S3, unregressed), CascadePanels.tsx's
// own routeFor call sites, ProjectHome.tsx's own pageRoute call sites,
// JournalEntry.tsx's own pageType redirect guard, and Spread.tsx's
// openPage (including the specific edge case this ticket's own S2 commit
// message disclosed: a loose, non-board-typed entry reachable through
// getNotebookPages() now lands directly on /page/:id instead of bouncing
// through /journal/:id first). Both "New Page" doors (Journal's own,
// createLoosePage -> /journal/:id; the cascade Page-section's, via
// createLooseHomePage -> /page/:id) re-proven unregressed — neither call
// site was touched by S2 (both are non-goals: a freshly-created page
// navigating to its own known route is not a predicate).
//
// SECTION C — legacy (<1100px) stays byte-identical: no DeskFrame, no
// gutter change, and every migrated call site still routes correctly
// below the gate too.
import { withHarness } from '../runtime-verify.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { assertHittable } from '../trusted-point.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const FLOOR_W = 1100; // DESKFRAME_MIN_WIDTH — the mandatory floor, never skipped
const LAPTOP_W = 1280;
const WIDE_W = 2200;
// PARKED - SUPERSEDED (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am: the narrow look lives below 640 now). As it stood:
//> const LEGACY_W = 900;
const LEGACY_W = 600;

// --- fixtures, copied verbatim from their most recently evolved committed
// versions (m2.mjs / cd2.mjs / fx8.mjs) -------------------------------------
const freshDesk = async (app, width = 1400, height = 900) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1');");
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
  await sleep(400);
  const hash = await app.evalJs('location.hash');
  return hash.replace(/^#\/page\//, '');
};

// cd2.mjs's own freshLoosePage, copied verbatim: the Desk's start-writing /
// home-base door — a loose page, homing nowhere.
const freshLoosePage = async (app, width = 1400, height = 900) => {
  await freshDesk(app, width, height);
  await app.waitFor("!!document.querySelector('.wz-arrival-write:not([disabled])')", { label: 'Write door enabled (#92: a click on a disabled door does nothing)' });
  await app.evalJs("document.querySelector('.wz-arrival-write').click()");
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'PageEditor mounted, framed (loose)' });
  await sleep(300);
  const hash = await app.evalJs('location.hash');
  return hash.replace(/^#\/page\//, '');
};

// fx8.mjs's own rectOf/clickAt, copied verbatim.
const rectOf = (app, sel) => app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); return el ? el.getBoundingClientRect().toJSON() : null; })()`);
// ITEM 151 (Shape A) -- clickAt takes a bare COORDINATE, not a selector,
// so it cannot verify the point still belongs to whatever the caller
// meant -- only that the point is not empty space. Weaker than
// trustedDispatch, still real: 'the click simply hits empty space, and
// nothing reports it' is exactly this shape.
const clickAt = async (app, x, y) => {
  await assertHittable(app, x, y, `clickAt(${x}, ${y})`);
  await app.mouseDown(x, y); await sleep(30); await app.mouseUp(x, y);
};

// AGENTS.md's own harness-seeding law (the flushNow race, MEMORY.md's
// "Harness seeding vs. flushNow race"): seed ONLY while on the Desk (no
// writing surface with a flush-on-unmount effect mounted) to avoid a
// silent clobber on the next reload. Every seeding call below goes through
// this helper, which asserts the precondition.
// ITEM 85-C — this now RETURNS the script's value. The seams generate ids rather
// than taking them, so a block that creates a project and a later navigation that
// needs its id have to be connected; window state does not survive the reload
// between them. Callers that ignore the return are unaffected.
const seedFromDesk = async (app, mutate) => {
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'seedFromDesk precondition: on the Desk' });
  return app.evalJs(mutate);
};

// The gutter/geometry reading this whole file's S1 section is built on:
// the DeskRail-gutter flag, its CSS effect, and the paper's own absolute
// rect (when a framed writing surface is mounted).
const readGeometry = (app) => app.evalJs(`(() => {
  const main = document.querySelector('.app-main');
  const paper = document.querySelector('.mode-page');
  return {
    deskFrameActive: main ? main.getAttribute('data-desk-frame-active') : null,
    mainPaddingLeft: main ? getComputedStyle(main).paddingLeft : null,
    hasDeskFrame: !!document.querySelector('.desk-frame'),
    paperRect: paper ? (() => { const r = paper.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width }; })() : null,
  };
})()`);

await withHarness(async (app) => {
  // ==========================================================================
  // SECTION A — S1: the geometry substrate. At each of the three mandatory
  // widths (1100 floor, 1280, 2200): a fresh reload landing DIRECTLY on an
  // already-framed route reads identically to an in-app-only navigation to
  // an equivalent freshly-created framed page — the literal "an absolute
  // paper-rect read after an in-app navigation to a framed route equals a
  // fresh-mount read of the same state" requirement.
  // ==========================================================================
  for (const width of [FLOOR_W, LAPTOP_W, WIDE_W]) {
    // (a) In-app path: Desk -> create Page A (in-app navigation into the
    // FIRST framed route of this app-load, exactly the path every ordinary
    // Write door takes) -> read geometry.
    const pageAId = await freshProsePage(app, width, 900);
    const inAppGeom = await readGeometry(app);

    // (b) Fresh-reload path: reload the WHOLE app while location.hash
    // already points at a framed route -- the exact trigger this ticket's
    // own reproduce-before-fix repro used (and the shape freshRhizomePage-
    // style fixtures across the suite already rely on, e.g. m2.mjs's own
    // determinism fixture). Same page, so this is also literally "revisits
    // a framed route" in the brief's own words.
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `fresh reload onto Page A @ ${width}` });
    await sleep(300);
    const freshReloadGeom = await readGeometry(app);

    ok(`S1 @ ${width}px: a fresh reload landing directly on an already-framed route reads data-desk-frame-active="true" (DeskFrame genuinely mounted, not stuck reading the pre-navigation value)`,
      freshReloadGeom.deskFrameActive === 'true' && freshReloadGeom.mainPaddingLeft === '0px', JSON.stringify(freshReloadGeom));
    ok(`S1 @ ${width}px: that fresh-reload reading is BYTE-IDENTICAL to the in-app-navigation reading of the same page (the actual S1 requirement) -- no constant horizontal offset`,
      JSON.stringify(freshReloadGeom) === JSON.stringify(inAppGeom), JSON.stringify({ inAppGeom, freshReloadGeom }));

    // (c) The "revisits a framed route" shape more literally: from THIS
    // already-framed page, navigate in-app to a SECOND, freshly-created
    // framed page (a keyed remount, PageEditor's own `key={id}`) -- proves
    // the fix holds across an ordinary page-to-page navigation, not just
    // the single reload-triggered window.
    await app.goto('/project/new');
    await app.waitFor("!!document.querySelector('[data-kind=\"book\"]')", { label: `CreateProject picker (book) 2 @ ${width}` });
    await app.evalJs("document.querySelector('[data-kind=\"book\"]').click()");
    await app.click('Start writing');
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `PageEditor B mounted @ ${width}` });
    await sleep(300);
    const pageBHash = await app.evalJs('location.hash');
    const revisitGeom = await readGeometry(app);
    ok(`S1 @ ${width}px: an ORDINARY in-app page-to-page navigation (Page A -> a second, freshly-created framed Page B) ALSO reads correctly (data-desk-frame-active="true", padding-left:0px)`,
      revisitGeom.deskFrameActive === 'true' && revisitGeom.mainPaddingLeft === '0px' && pageBHash.includes('/page/') && !pageBHash.includes(pageAId),
      JSON.stringify({ revisitGeom, pageBHash, pageAId }));

    // (d) Cross-check against a genuinely fresh reload directly onto Page B
    // (a SECOND independent "fresh mount" reading) -- proves (c)'s reading
    // isn't coincidentally right only because of A's own earlier state.
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `fresh reload onto Page B @ ${width}` });
    await sleep(300);
    const freshBGeom = await readGeometry(app);
    ok(`S1 @ ${width}px: Page B's own fresh-mount reading matches its in-app-arrived-at reading too (both directions proven, not just A->B)`,
      JSON.stringify(freshBGeom) === JSON.stringify(revisitGeom), JSON.stringify({ freshBGeom, revisitGeom }));
  }

  // ==========================================================================
  // SECTION B — S2: routeForEntry behavioral identity.
  // ==========================================================================

  // --- B1: function-level, a representative entry of every kind, against
  // the literal predicate the brief quotes byte-for-byte (pageType != null
  // -> /page/:id, else /journal/:id). Via the window.__wrizoRouteForEntry
  // test seam (store/routeForEntry.ts's own header comment) -- proving the
  // CANONICAL SOURCE live, not a second hand re-derivation of the same
  // rule inside this harness. ------------------------------------------------
  // === FX14 S2 (SV6) — the SECTION B /journal/:id destination assertions are
  // SUPERSEDED. SV6, quoted: "Journal Pages no longer exist. The Journal is now
  // just a board that contains certain pages. Nothing about it should be unique
  // other than what settings happened to be turned on/off." routeForEntry now
  // returns /page/:id UNCONDITIONALLY, and /journal/:id is a permanent redirect to
  // /page/:id (App.tsx). The SIX originals are parked VERBATIM here (A4); their live
  // successors are these same checks flipped to the /page/:id truth in place (the
  // check NAME auto-updates via the interpolated `expected`/label), and the redirect
  // itself is proven live in fx14.mjs. Originals, byte-for-byte:
  //   PARKED (was "S2 (function-level): plain prose (loose, no pageType, no origin) -> routeForEntry returns exactly what today's inline predicate returns ("/journal/k-plain-prose")")
  //   PARKED (was "S2 (function-level): journal-homed loose (origin:journal, no pageType) -> routeForEntry returns exactly what today's inline predicate returns ("/journal/k-journal-loose")")
  //   PARKED (was "S2/FX7 S5 board-pin travel (unregressed): a page-pin to a LOOSE journal entry double-click-travels to /journal/:id")
  //   PARKED (was "S2 CascadePanels.tsx (migrated routeFor -> routeForEntry): the Journal category's own 'recent' list travels an UNTYPED entry to /journal/:id")
  //   PARKED (was "S2 ProjectHome.tsx (migrated pageRoute -> routeForEntry): a LEGACY UNTYPED filed-page row (reachable today via the "support" filter's own "not manuscript, not script" catch-all) travels to /journal/:id, not /page/:id")
  //   PARKED (was "S2 Spread.tsx (migrated openPage -> routeForEntry): an ordinary loose-untyped cell still travels to /journal/:id")
  // supersession = SV6 (quoted above); live successors = the /page/:id assertions in place below + fx14.mjs's redirect proof.
  // (The JournalEntry-SURFACE checks — B6's neighbour-nav, the Journal '+' door, and
  // SECTION C's legacy-page tests — are parked SEPARATELY in place below: their
  // surface is unrouted, not merely re-destined, so they have no in-file successor.)
  await freshDesk(app, LAPTOP_W, 900);
  {
    const kinds = [
      { label: 'plain prose (loose, no pageType, no origin) [FX14 S2: routeForEntry now unconditional /page]', entry: { id: 'k-plain-prose' }, expected: '/page/k-plain-prose' },
      { label: 'journal-homed loose (origin:journal, no pageType) [FX14 S2: routeForEntry now unconditional /page]', entry: { id: 'k-journal-loose', origin: 'journal' }, expected: '/page/k-journal-loose' },
      { label: 'binder manuscript (pageType:manuscript, filed)', entry: { id: 'k-manuscript', pageType: 'manuscript', projectId: 'some-project' }, expected: '/page/k-manuscript' },
      { label: 'board (pageType:board)', entry: { id: 'k-board', pageType: 'board' }, expected: '/page/k-board' },
      { label: 'script (pageType:script)', entry: { id: 'k-script', pageType: 'script' }, expected: '/page/k-script' },
    ];
    for (const k of kinds) {
      const got = await app.evalJs(`window.__wrizoRouteForEntry(${JSON.stringify(k.entry)})`);
      ok(`S2 (function-level): ${k.label} -> routeForEntry returns exactly what today's inline predicate returns ("${k.expected}")`,
        got === k.expected, JSON.stringify({ got, expected: k.expected }));
    }
  }

  // --- B2: BoardEditor.tsx's travelToEntry -- both the page-pin AND
  // ported-card branches, one board fixture covering manuscript / loose /
  // board / script / MISSING kinds via real double-click navigation. Also
  // the FX7 S5 (board pin double-click travel) and FX5 S3 (ported card
  // travel) regression re-proofs S4 explicitly asks for. -------------------
  {
    await freshDesk(app, LAPTOP_W, 900);
    await seedFromDesk(app, `(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'j6-b2-manuscript', text: 'A Manuscript Page', pageType: 'manuscript', projectId: 'j6-b2-project', createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'j6-b2-loose', text: 'A Loose Journal Page', origin: 'journal', createdAt: now });
      window.wrizoCreateJournalPage({ id: 'j6-b2-boardtarget', text: 'Another Board', pageType: 'board', boxes: [], createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'j6-b2-script', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: 'j6-b2-heading', heading: { id: 'j6-b2-heading', t: 'scene', text: '' }, body: [] }] }, createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'j6-b2-board', text: 'J6 Travel Board', pageType: 'board', createdAt: now, boxes: [
          { id: 'pin-manuscript', kind: 'page-pin', x: 0.05, y: 0.05, w: 0.28, h: 0.12, z: 1, entryId: 'j6-b2-manuscript' },
          { id: 'pin-loose', kind: 'page-pin', x: 0.05, y: 0.20, w: 0.28, h: 0.12, z: 1, entryId: 'j6-b2-loose' },
          { id: 'pin-board', kind: 'page-pin', x: 0.05, y: 0.35, w: 0.28, h: 0.12, z: 1, entryId: 'j6-b2-boardtarget' },
          { id: 'pin-missing', kind: 'page-pin', x: 0.05, y: 0.50, w: 0.28, h: 0.12, z: 1, entryId: 'j6-b2-does-not-exist' },
          { id: 'ported-script', kind: 'text', x: 0.4, y: 0.05, w: 0.28, h: 0.12, z: 1, text: 'Ported excerpt', sourceEntryId: 'j6-b2-script' },
        ], origin: null });
    })()`);
    await app.reload();
    await app.evalJs("location.hash = '#/page/j6-b2-board'");
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'J6 travel board mounted' });
    await sleep(300);
    await app.emulateDpr(1, LAPTOP_W, 900);

    const travelCases = [
      { box: 'pin-manuscript', expectHash: '#/page/j6-b2-manuscript', label: "S2/FX7 S5 board-pin travel (unregressed): a page-pin to a MANUSCRIPT entry double-click-travels to /page/:id" },
      { box: 'pin-loose', expectHash: '#/page/j6-b2-loose', label: 'S2/FX14 successor board-pin travel: a page-pin to a LOOSE journal entry double-click-travels to /page/:id now (routeForEntry unconditional; original parked in SECTION B)' },
      { box: 'pin-board', expectHash: '#/page/j6-b2-boardtarget', label: 'S2/FX7 S5 board-pin travel (unregressed): a page-pin to a BOARD entry double-click-travels to /page/:id' },
      { box: 'ported-script', expectHash: '#/page/j6-b2-script', label: 'S2/FX5 S3 ported-card travel (unregressed): a ported (sourceEntryId) card to a SCRIPT entry double-click-travels to /page/:id' },
    ];
    for (const tc of travelCases) {
      await app.evalJs("location.hash = '#/page/j6-b2-board'");
      await app.waitFor("!!document.querySelector('.board-canvas')", { label: `back on J6 travel board before ${tc.box}` });
      await sleep(250);
      const r = await rectOf(app, `[data-box-id="${tc.box}"]`);
      await app.doubleClick(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2));
      await sleep(300);
      const hash = await app.evalJs('location.hash');
      ok(tc.label, hash === tc.expectHash, hash);
    }
    // The missing/deleted entry kind: a page-pin whose target no longer
    // exists (or never did) must not navigate at all -- travelToEntry's own
    // `if (!target) return;` guard, unregressed by the routeForEntry swap.
    await app.evalJs("location.hash = '#/page/j6-b2-board'");
    await app.waitFor("!!document.querySelector('.board-canvas')", { label: 'back on J6 travel board before pin-missing' });
    await sleep(250);
    const hashBeforeMissing = await app.evalJs('location.hash');
    const rMissing = await rectOf(app, '[data-box-id="pin-missing"]');
    await app.doubleClick(Math.round(rMissing.x + rMissing.width / 2), Math.round(rMissing.y + rMissing.height / 2));
    await sleep(300);
    const hashAfterMissing = await app.evalJs('location.hash');
    ok('S2 (missing/deleted kind): a page-pin whose target entry does not exist double-clicks to a no-op (travelToEntry\'s own guard) -- hash unchanged, no crash',
      hashAfterMissing === hashBeforeMissing, JSON.stringify({ hashBeforeMissing, hashAfterMissing }));
  }

  // --- B3: CascadePanels.tsx's routeFor call sites (now routeForEntry) --
  // the Journal category's own "recent" list, for a TYPED entry (proving
  // the migration: this used to be an unconditional /journal/${e.id} in
  // the OLD CascadePanels.tsx-local `routeFor`... no -- CascadePanels.tsx's
  // OWN routeFor already had the correct predicate pre-migration; this
  // proves the MIGRATED call still produces the SAME correct result via
  // real navigation) and an untyped entry. --------------------------------
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> for (const [id, entryText, expectHash, label] of [
  //>   ['j6-b3-untyped', 'An Untyped Recent Page', '#/page/j6-b3-untyped', "S2/FX14 successor CascadePanels.tsx: the Journal category's own 'recent' list travels an UNTYPED entry to /page/:id now (routeForEntry unconditional; original parked in SECTION B)"],
  //>   ['j6-b3-typed', 'A Typed Recent Page', '#/page/j6-b3-typed', "S2 CascadePanels.tsx (migrated routeFor -> routeForEntry): the Journal category's own 'recent' list travels a TYPED entry to /page/:id"],
  //> ]) {
  //>   // A fully fresh setup per entry (rather than reusing one session across
  //>   // both clicks) -- simpler and more robust than trying to navigate the
  //>   // cascade panel back open after the first click travels away from it.
  //>   await freshDesk(app, LAPTOP_W, 900);
  //>   await seedFromDesk(app, `(() => {
  //>     const now = new Date().toISOString();
  //>     window.wrizoCreateJournalPage({ id: ${JSON.stringify(id)}, text: ${JSON.stringify(entryText)}, ${id === 'j6-b3-typed' ? "pageType: 'note', " : ''}origin: 'journal', createdAt: now, origin: null });
  //>   })()`);
  //>   await app.reload();
  //>   await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after B3 seed' });
  //>   await app.waitFor("!!document.querySelector('.wz-arrival-write:not([disabled])')", { label: 'Write door enabled (#92: a click on a disabled door does nothing)' });
  //>   await app.evalJs("document.querySelector('.wz-arrival-write').click()");
  //>   await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'B3 scratch loose page mounted' });
  //>   await sleep(300);
  //>   await app.evalJs("document.querySelector('.wz-strip-item[data-category=journal]').click()"); // Journal category, index 0
  //>   await app.waitFor("document.querySelectorAll('.wz-cascade-list-item').length >= 1", { label: 'Journal recent list populated' });
  //>   const idx = await app.evalJs(`[...document.querySelectorAll('.wz-cascade-list-item')].findIndex(el => el.textContent.includes(${JSON.stringify(entryText)}))`);
  //>   if (idx < 0) {
  //>     const titles = await app.evalJs("[...document.querySelectorAll('.wz-cascade-list-title')].map(b => b.textContent)");
  //>     ok(label, false, `list item not found; titles=${JSON.stringify(titles)}`);
  //>     continue;
  //>   }
  //>   await app.evalJs(`[...document.querySelectorAll('.wz-cascade-list-title')][${idx}].click()`);
  //>   await sleep(300);
  //>   const hash = await app.evalJs('location.hash');
  //>   ok(label, hash === expectHash, hash);
  //> }
  for (const [id, entryText, label] of [
    ['j6-b3-untyped', 'An Untyped Recent Page', 'S2/Notes successor: an UNTYPED Page born in the Journal is no row in the Notes pop-out, and its own address opens it at /page/:id'],
    ['j6-b3-typed', 'A Typed Recent Page', 'S2/Notes successor: a TYPED Page born in the Journal is no row in the Notes pop-out, and its own address opens it at /page/:id'],
  ]) {
    await freshDesk(app, LAPTOP_W, 900);
    await seedFromDesk(app, `(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: ${JSON.stringify(id)}, text: ${JSON.stringify(entryText)}, ${id === 'j6-b3-typed' ? "pageType: 'note', " : ''}createdAt: now, origin: null });
    })()`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after B3 seed' });
    await app.waitFor("!!document.querySelector('.wz-arrival-write:not([disabled])')", { label: 'Write door enabled (#92: a click on a disabled door does nothing)' });
    await app.evalJs("document.querySelector('.wz-arrival-write').click()");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'B3 scratch loose page mounted' });
    await sleep(300);
    await app.evalJs("document.querySelector('.wz-strip-item[data-category=journal]').click()");
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26; Fable, Dec 25, 11:09 am: an empty Notes panel says nothing, so "Open Notes" comes with the first note; the pop-out is open when New Note stands). As it stood:
    //> await app.waitFor("!!document.querySelector('[data-notes-open]')", { label: 'Notes pop-out open' });
    await app.waitFor("!!document.querySelector('[data-notes-new]')", { label: 'Notes pop-out open' });
    const listed = await app.evalJs(`[...document.querySelectorAll('.wz-cascade-list-item')].some(el => el.textContent.includes(${JSON.stringify(entryText)}))`);
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor, .script-el, .board-canvas')", { label: 'the Page at its own address' });
    await sleep(300);
    const hash = await app.evalJs('location.hash');
    ok(label, listed === false && hash === `#/page/${id}`, JSON.stringify({ listed, hash }));
  }

  // --- B4: ProjectHome.tsx's pageRoute call sites (now routeForEntry) --
  // a manuscript chapter, a TYPED support page, and a LEGACY UNTYPED filed
  // page (reachable today: ProjectHome's own `support` filter is "not
  // manuscript, not script" -- a pageType-less filed page falls in there
  // too) -- proving all three Link destinations. ---------------------------
  // ---- PARKED - RETIRED by #13 step 12a (Nick's dormant answers, Oct 29): ProjectHome.tsx is deleted, and with it these three call sites
  // (its rows' links). The block is kept VERBATIM below and no longer runs; its record is in the parked block at the foot of this file. The
  // rule it proved - every entry opens through routeForEntry at /page/:id - keeps its own checks above and below (S2, Legacy); the
  // project's own route now opens its first page through the same routeForEntry (c13-12a-doors.mjs D1).
  // {
    // await freshDesk(app, LAPTOP_W, 900);
    // const b4ProjectId = await seedFromDesk(app, `(() => {
      // const now = new Date().toISOString();
      // // ITEM 85-C — the project's id is generated, and THIS block's id escapes:
      // // two later navigations route to /project/:id. So it is returned and the
      // // caller threads it through. All three pages omit origin, so each says so.
      // const project = window.wrizoCreateProject('J6 ProjectHome Test');
      // window.wrizoCreateJournalPage({ id: 'j6-b4-chapter', text: 'Chapter One', pageType: 'manuscript', projectId: project.id, createdAt: now, origin: null });
      // window.wrizoCreateJournalPage({ id: 'j6-b4-support-typed', text: 'A Character', pageType: 'character', projectId: project.id, createdAt: now, origin: null });
      // window.wrizoCreateJournalPage({ id: 'j6-b4-support-legacy', text: 'A Legacy Filed Page', projectId: project.id, createdAt: now, origin: null });
      // return project.id;
    // })()`);
    // await app.reload();
    // await app.evalJs(`location.hash = '#/project/' + ${JSON.stringify(b4ProjectId)}`);
    // await app.waitFor("!!document.querySelector('.dz-tree')", { label: 'ProjectHome mounted' });
    // await sleep(300);
    // for (const [text, expectHash, label] of [
      // ['Chapter One', '#/page/j6-b4-chapter', 'S2 ProjectHome.tsx (migrated pageRoute -> routeForEntry): a Manuscript chapter row travels to /page/:id'],
      // ['A Character', '#/page/j6-b4-support-typed', 'S2 ProjectHome.tsx (migrated pageRoute -> routeForEntry): a TYPED support-page row travels to /page/:id'],
      // ['A Legacy Filed Page', '#/page/j6-b4-support-legacy', 'S2/FX14 successor ProjectHome.tsx: a LEGACY UNTYPED filed-page row travels to /page/:id now (routeForEntry unconditional; every entry opens in THE Page; original parked in SECTION B)'],
    // ]) {
      // const idx = await app.evalJs(`[...document.querySelectorAll('.dz-rowtitle')].findIndex(el => el.textContent.includes(${JSON.stringify(text)}))`);
      // if (idx < 0) { ok(label, false, 'row not found'); continue; }
      // await app.evalJs(`[...document.querySelectorAll('.dz-rowtitle')][${idx}].click()`);
      // await sleep(300);
      // const hash = await app.evalJs('location.hash');
      // ok(label, hash === expectHash, hash);
      // await app.evalJs(`location.hash = '#/project/' + ${JSON.stringify(b4ProjectId)}`);
      // await app.waitFor("!!document.querySelector('.dz-tree')", { label: `back on ProjectHome after ${text}` });
      // await sleep(250);
    // }
  // }

  // --- B5: the /journal/:id redirect. FX14 S2 note: this used to be
  // JournalEntry.tsx's own pageType (typed-only) redirect guard; FX14 unroutes
  // JournalEntry and makes /journal/:id a PERMANENT, UNIVERSAL redirect to
  // /page/:id (App.tsx's JournalIdRedirect). The check below STILL PASSES — a
  // typed entry at /journal/:id bounces to /page/:id — and now witnesses the
  // universal redirect for the typed case; the LOOSE/untyped case is proven in
  // fx14.mjs. The frozen check name's "own pageType redirect guard" wording is a
  // passing historical mention now, not a falsified assertion (kept per the
  // load-bearing/passing-mention line). -----------------------------------------
  {
    await freshDesk(app, LAPTOP_W, 900);
    await seedFromDesk(app, `(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'j6-b5-typed', text: 'A Typed Entry', pageType: 'research', createdAt: now, origin: null });
    })()`);
    await app.reload();
    await app.evalJs("location.hash = '#/journal/j6-b5-typed'");
    await sleep(400);
    const hash = await app.evalJs('location.hash');
    ok("S2 JournalEntry.tsx's own pageType redirect guard (re-proven unregressed): a typed entry opened at /journal/:id bounces straight to /page/:id",
      hash === '#/page/j6-b5-typed', hash);
  }

  // --- B6 [PARKED WHOLE — FX14 S2] — JournalEntry.tsx's own neighbour navigation ---
  // FX14 S2 UNROUTES the JournalEntry surface: /journal/:id is now a permanent
  // redirect to /page/:id (App.tsx's JournalIdRedirect), so the .entry-full sheet and
  // its .journal-nav chips never mount. This whole block (its two checks) is PARKED
  // (A4) — the surface it exercised is retired from routing, so there is NO in-file
  // successor (the surface is gone, not merely re-destined); JournalEntry's
  // neighbour-navigation parity, if kept at all, is J7's per SV6 + the FX14 brief.
  // SV6, quoted: "Journal Pages no longer exist. The Journal is now just a board that
  // contains certain pages." The redirect that replaces this surface is proven live
  // in fx14.mjs. Originals, byte-for-byte:
  //   PARKED (was "S2 JournalEntry.tsx's own neighbour-navigation chip (framed, migrated navigate(`/journal/${...}`) -> routeForEntry): still travels to /journal/:id for an ordinary loose-untyped neighbour")
  //   PARKED (was "S2 JournalEntry.tsx's own neighbour-navigation keyboard walk (migrated navigate(`/journal/${...}`) -> routeForEntry): ArrowLeft still travels back to /journal/:id for an ordinary loose-untyped neighbour")

  // --- B7: Spread.tsx's openPage (migrated from an unconditional
  // /journal/${id} to routeForEntry via the already-fetched `pages` list)
  // -- the typical loose-untyped case, AND the specific edge case this
  // ticket's own S2 disclosed: a loose page with a non-board pageType
  // (reachable through getNotebookPages()'s own "not board" filter) now
  // lands DIRECTLY on /page/:id instead of bouncing through /journal/:id
  // first. --------------------------------------------------------------
  {
    await freshDesk(app, LAPTOP_W, 900);
    await seedFromDesk(app, `(() => {
      const now = new Date().toISOString();
      // An unfiled manuscript page, still loose (projectId null) -- the
      // exact reachable-today edge case: getNotebookPages() only excludes
      // pageType:'board', so this DOES appear in the Spread grid.
      window.wrizoCreateJournalPage({ id: 'j6-b7-plain', text: 'Spread Plain', origin: 'journal', orderIndex: 1000, createdAt: now });
      window.wrizoCreateJournalPage({ id: 'j6-b7-unfiled-manuscript', text: 'Spread Unfiled Manuscript', origin: 'journal', pageType: 'manuscript', orderIndex: 2000, createdAt: now });
    })()`);
    await app.reload();
    await app.evalJs("location.hash = '#/journal/spread'");
    await app.waitFor("document.querySelectorAll('.spread-page button').length > 0", { label: 'Spread mounted' });
    await sleep(300);
    for (const [text, expectHash, label] of [
      ['Spread Plain', '#/page/j6-b7-plain', "S2/FX14 successor Spread.tsx: an ordinary loose-untyped cell travels to /page/:id now (routeForEntry unconditional; original parked in SECTION B)"],
      ['Spread Unfiled Manuscript', '#/page/j6-b7-unfiled-manuscript', "S2 Spread.tsx (migrated openPage -> routeForEntry): a loose page with a non-board pageType now lands DIRECTLY on /page/:id -- no more bounce through JournalEntry's own redirect guard first"],
    ]) {
      const idx = await app.evalJs(`[...document.querySelectorAll('.spread-page button')].findIndex(el => el.textContent.includes(${JSON.stringify(text)}))`);
      if (idx < 0) { ok(label, false, 'spread cell not found'); continue; }
      await app.evalJs(`[...document.querySelectorAll('.spread-page button')][${idx}].click()`);
      await sleep(300);
      const hash = await app.evalJs('location.hash');
      ok(label, hash === expectHash, hash);
      await app.evalJs("location.hash = '#/journal/spread'");
      await app.waitFor("document.querySelectorAll('.spread-page button').length > 0", { label: `back on Spread after ${text}` });
      await sleep(250);
    }
  }

  // --- Both "New Page" doors, re-proven unregressed (neither touched by
  // S2 -- a freshly-created page navigating to its own known route is not
  // a predicate). -----------------------------------------------------------
  {
    // The Journal's own '+' door [PARKED WHOLE — FX14 S2]: JournalEntry.tsx's own
    // '+' append chip (createLoosePage) lived on the JournalEntry SURFACE, which FX14
    // unroutes (/journal/:id now redirects to /page/:id) — the chip never mounts. This
    // door check is PARKED (A4): no in-file successor (the surface is gone). The live
    // New-Page doors that remain — the cascade's (below) and CascadePanels/DrawersTree/
    // useCatch (now flipped to /page/:id, FX14 S1) — are proven in fx14.mjs's
    // creation-door sweep. SV6: "Journal Pages no longer exist." Original, byte-for-byte:
    //   PARKED (was "Door re-proof: the Journal's own New Page door ('+' append, createLoosePage) still lands on /journal/:id, unregressed")

    // The cascade's Page-section door (createLooseHomePage -> /page/:id).
    await freshProsePage(app, LAPTOP_W, 900);
    await app.evalJs("document.querySelector('.wz-strip-item[data-category=page]').click()"); // Page category, index 1
    await app.waitFor("!!document.querySelector('.wz-cascade-action-door')", { label: "cascade Page-section New Page door present" });
    const hashBeforeCascadeNewPage = await app.evalJs('location.hash');
    await app.evalJs("document.querySelector('.wz-cascade-action-door').click()");
    await sleep(400);
    const hashAfterCascadeNewPage = await app.evalJs('location.hash');
    ok("Door re-proof: the cascade's Page-section New Page door (createLooseHomePage) still lands on /page/:id, unregressed",
      hashAfterCascadeNewPage.startsWith('#/page/') && hashAfterCascadeNewPage !== hashBeforeCascadeNewPage, JSON.stringify({ hashBeforeCascadeNewPage, hashAfterCascadeNewPage }));
  }

  // ==========================================================================
  // SECTION C — legacy (<1100px) stays byte-identical.
  // ==========================================================================
  {
    await freshDesk(app, LEGACY_W, 900);
    await seedFromDesk(app, `(() => {
      const now = new Date().toISOString();
      window.wrizoCreateJournalPage({ id: 'j6-legacy-typed', text: 'Legacy Typed', pageType: 'note', createdAt: now, origin: null });
      window.wrizoCreateJournalPage({ id: 'j6-legacy-untyped', text: 'Legacy Untyped', origin: 'loose', createdAt: now });
    })()`);
    await app.reload();
    // FIXTURE RE-POINT [FX14 S2] — this legacy GEOMETRY check is item 47's own
    // substrate (no DeskFrame below the gate, gutter untouched), NOT an FX14
    // predicate. It formerly mounted its fixture on the JournalEntry surface
    // (`#/journal/:id` -> `.entry-full`); FX14 unroutes that surface, so the
    // fixture now loads the SAME loose entry on THE Page (`#/page/:id` ->
    // `.forward-only-editor`). The ASSERTION is byte-unchanged and still holds:
    // `data-desk-frame-active` is width-gated in store/deskFrameActive.ts (NOT
    // surface-gated), so ANY routed surface at <1100px reads no-frame / 64px
    // gutter. This is fixture maintenance, not a park — nothing here is
    // falsified; re-pointing keeps legacy-geometry coverage FX14 never touched.
    await app.evalJs("location.hash = '#/page/j6-legacy-untyped'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'legacy loose entry mounted on THE Page' });
    await sleep(300);
    const legacyGeom = await readGeometry(app);
    // PARKED - SUPERSEDED (MOBILE-B, Dec 26, one app at every width, Fable 12:12 am: the narrow look lives below 640, where the rail stands at the foot and the page has no left gutter). As it stood:
    //> ok('Legacy (<1100px): no DeskFrame ever mounts, and the gutter stays at its own untouched default (data-desk-frame-active="false", padding-left:64px) -- S1\'s fix never engages below the gate',
    //> !legacyGeom.hasDeskFrame && legacyGeom.deskFrameActive === 'false' && legacyGeom.mainPaddingLeft === '64px', JSON.stringify(legacyGeom));
    ok('Below 640 [one app successor]: no DeskFrame ever mounts, and the gutter stays at its own untouched default (data-desk-frame-active="false", padding-left:0px: under 640 the rail stands at the foot) -- S1\'s fix never engages below the gate',
      !legacyGeom.hasDeskFrame && legacyGeom.deskFrameActive === 'false' && legacyGeom.mainPaddingLeft === '0px', JSON.stringify(legacyGeom));

    // PREMISE BROADENED, CHECK STILL PASSES [FX14 S2] — this once proved the
    // pageType-SPECIFIC (typed-only) redirect guard below the gate. FX14 makes
    // the redirect UNIVERSAL: /journal/:id -> /page/:id for EVERY id via
    // App.tsx's JournalIdRedirect (JournalEntry.tsx no longer renders its own
    // legacy branch at all — it is unrouted). The assertion (a typed entry at
    // /journal lands on /page below the gate) is unchanged and still true, so
    // the check stays live and executable and its frozen name's "pageType
    // redirect guard" wording is a passing historical mention now, not a
    // falsified assertion (same treatment as B5). No park.
    await app.evalJs("location.hash = '#/journal/j6-legacy-typed'");
    await sleep(400);
    const legacyRedirectHash = await app.evalJs('location.hash');
    ok('Legacy (<1100px): the pageType redirect guard (now routed through routeForEntry) still bounces a typed entry to /page/:id below the gate',
      legacyRedirectHash === '#/page/j6-legacy-typed', legacyRedirectHash);
  }

  return checks;
});

// === PARKED — gated behind HARNESS_PARKED=1, skipped by default. #13 step 12a retires B4's three checks (above): the record holds what makes a
// retirement (not a loss) true - /project/:id is never left without a route (ProjectHome before the delete, the redirect to the project's
// first page after), and the redirect opens it through routeForEntry.
if (process.env.HARNESS_PARKED === '1') {
  const app12a = readFileSync(new URL('../../src/App.tsx', import.meta.url), 'utf8');
  const route12a = (/<Route path="\/project\/:id" element=\{<(ProjectHome|LegacyProjectRedirect) \/>\} \/>/.exec(app12a) || [])[1] || null;
  const redirect = existsSync(new URL('../../src/store/legacyProjectRoute.ts', import.meta.url)) ? readFileSync(new URL('../../src/store/legacyProjectRoute.ts', import.meta.url), 'utf8') : null;
  const rec = { route12a, redirectUsesRouteForEntry: redirect === null ? null : /routeForEntry\(/.test(redirect) };
  for (const n of ['S2 ProjectHome.tsx (migrated pageRoute -> routeForEntry): a Manuscript chapter row travels to /page/:id', 'S2 ProjectHome.tsx (migrated pageRoute -> routeForEntry): a TYPED support-page row travels to /page/:id', 'S2/FX14 successor ProjectHome.tsx: a LEGACY UNTYPED filed-page row travels to /page/:id now']) {
    checks.push({ name: `PARKED (was "${n}") - RETIRED by #13 step 12a: ProjectHome.tsx is deleted; /project/:id opens the project's first page through routeForEntry`,
      pass: (route12a === 'ProjectHome' && redirect === null) || (route12a === 'LegacyProjectRedirect' && rec.redirectUsesRouteForEntry === true), detail: JSON.stringify(rec) });
  }
}

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nJ6 VERIFY: PASS (${checks.length} checks)` : `\nJ6 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
