// FX14 — One Page (docs/wrizo-alpha/fx14-one-page-brief.md). A committed CDP
// verification scenario (per AGENTS.md "Harness scenarios persist"). Proves the
// ticket's own three positive claims, the live successors the sweep points at:
//   S3 — /journal/:id redirects universally to /page/:id (routeForEntry returns
//        /page for EVERY entry; App.tsx's JournalIdRedirect bounces any
//        /journal/:id -> /page/:id) — for a loose, a journal-origin, and a typed
//        entry (the three shapes the old routeForEntry branched between).
//   S2 — a journal-origin entry AND a loose entry both open in THE Page
//        (.forward-only-editor), never the retired JournalEntry surface, and the
//        Places Home zone reads each one's correct home (Journal / Loose).
//   S1 — every creation door lands on THE Page: Catch (the DeskRail gesture), and
//        the Page pop-out's own "New Page" and "New Journal Entry" doors. Origin
//        is preserved (the Journal door still stamps origin:'journal') — only the
//        destination moved to THE Page.
// (The board page-card births and the Spread cell doors are proven landing on
// /page/:id in j6.mjs's own re-pointed Section B — routeForEntry is the single
// seam they all now share.)
// Fixtures (freshDesk / seedFromDesk / openPageCategory) copied verbatim from
// b2.mjs / j6.mjs, per this project's own "don't re-derive fixtures" rule.
// Run: node scripts/harness/fx14.mjs   (from apps/desktop, with dist-web freshly
// built via `pnpm run build:web`).
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const freshDesk = async (app, width = 1400, height = 900) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
};

// AGENTS.md's harness-seeding law (the flushNow race): seed ONLY while on the
// Desk (no flush-on-unmount writing surface mounted), then reload to hydrate.
const seedFromDesk = async (app, mutate) => {
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'seedFromDesk precondition: on the Desk' });
  await app.evalJs(mutate);
};

// b2.mjs's own openPageCategory, copied verbatim: open the Page category of the
// cascade strip (index 1) and wait for the Page face.
const openPageCategory = async (app) => {
  await app.waitFor("document.querySelectorAll('.wz-strip-item').length === 7", { label: 'cascade strip mounted (openPageCategory)' });
  const alreadyOpen = await app.evalJs("!!document.querySelector('.wz-pageface-title')");
  if (alreadyOpen) return;
  await app.evalJs("document.querySelector('.wz-strip-item[data-category=page]').click()");
  await app.waitFor("!!document.querySelector('.wz-pageface-title')", { label: 'Page category open (openPageCategory)' });
};

await withHarness(async (app) => {
  // ==========================================================================
  // S3 — /journal/:id redirects universally to /page/:id.
  // ==========================================================================
  await freshDesk(app, 1400, 900);
  await seedFromDesk(app, `(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: 'fx14-loose', text: 'A loose page', projectId: null, origin: 'loose', createdAt: now });
    window.wrizoCreateJournalPage({ id: 'fx14-journal', text: 'A journal-origin page', projectId: null, origin: 'journal', createdAt: now });
    window.wrizoCreateJournalPage({ id: 'fx14-typed', text: 'A typed note', projectId: null, origin: 'journal', pageType: 'note', createdAt: now });
  })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after redirect seed' });
  for (const [id, label] of [['fx14-loose', 'loose'], ['fx14-journal', 'journal-origin'], ['fx14-typed', 'typed (pageType:note)']]) {
    await app.evalJs(`location.hash = '#/journal/${id}'`);
    await sleep(350);
    const hash = await app.evalJs('location.hash');
    ok(`S3: /journal/:id redirects universally to /page/:id for a ${label} entry (App.tsx's JournalIdRedirect)`,
      hash === `#/page/${id}`, hash);
  }

  // ==========================================================================
  // S2 — journal-origin AND loose both open in THE Page, with the right home.
  // ==========================================================================
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> for (const [id, homeLabel, desc] of [['fx14-journal', 'Journal', 'a journal-origin'], ['fx14-loose', 'Loose', 'a loose']]) {
  for (const [id, homeLabel, desc] of [['fx14-journal', 'Loose', 'a journal-origin'], ['fx14-loose', 'Loose', 'a loose']]) {   // successor: a Page born in the old Journal is loose
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `THE Page mounted (${desc})` });
    await sleep(200);
    ok(`S2: ${desc} entry opens in THE Page interface (.forward-only-editor), not the retired Journal surface (.entry-edit)`,
      await app.evalJs("!!document.querySelector('.forward-only-editor') && !document.querySelector('.entry-edit')"), '');
    await openPageCategory(app);
    await app.waitFor("!!document.querySelector('.wz-places-home')", { label: `Places Home zone (${desc})` });
    const homeChecked = await app.evalJs(`[...document.querySelectorAll('.wz-places-home label')].find(l => l.textContent.trim() === ${JSON.stringify(homeLabel)})?.querySelector('input')?.checked`);
    ok(`S2: ${desc} entry reads its correct home in Places — "${homeLabel}" checked as current fact`,
      homeChecked === true, String(homeChecked));
  }

  // ==========================================================================
  // S1 — every creation door lands on THE Page.
  // ==========================================================================
  // Catch — the DeskRail button on a non-framed route (/drawers), a trusted
  // click (its onClick model is useCatch -> createJournalPage -> /page/:id).
  await freshDesk(app, 1400, 900);
  await app.goto('/drawers');
  await app.waitFor("!!document.querySelector('.desk-rail-catch')", { label: 'DeskRail Catch reachable' });
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> await app.evalJs("document.querySelector('.desk-rail-catch').click()");
  //> await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'Catch landed on THE Page' });
  //> const catchHash = await app.evalJs('location.hash');
  //> const catchNoJournalSurface = await app.evalJs("!document.querySelector('.entry-edit')");
  //> // PB1 (item 71) — RE-POINTED, and the old form is quoted here because it did
  //> // something worse than fail: it kept PASSING by accident. Catch now lands on
  //> // the unborn address `#/page/new?origin=journal`, and the original regex
  //> //   /^#\/page\/[^/]+$/.test(catchHash)
  //> // matches that string, because `new?origin=journal` contains no slash. The
  //> // claim's SUBJECT — Catch reaches THE Page and never the retired Journal
  //> // surface — is intact and asserted below in BOTH stages: the unborn address
  //> // first, then the room's own address once the first word births it. Live
  //> // successor for the whole birth mechanism: pb1.mjs.
  //> ok('S1: Catch (DeskRail) lands on THE Page — unborn first (/page/new, no row yet, PB1), never the retired Journal surface',
  //>   /^#\/page\/new(\?|$)/.test(catchHash) && catchNoJournalSurface === true, catchHash);
  //> // The first word births the row; only then does an id exist to read.
  //> await app.evalJs("document.querySelector('.forward-only-editor').focus()");
  //> await app.typeKeys('Caught');
  //> await app.waitFor("location.hash.indexOf('#/page/') === 0 && location.hash.indexOf('#/page/new') !== 0", { label: 'Catch page born (address names the room)' });
  //> const bornHash = await app.evalJs('location.hash');
  //> ok('S1: and once it has a word the address names the room — /page/:id, still never the Journal surface',
  //>   /^#\/page\/[^/?]+$/.test(bornHash) && (await app.evalJs("!document.querySelector('.entry-edit')")) === true, bornHash);
  //> const catchId = bornHash.replace(/^#\/page\//, '');
  //> await sleep(500); // past the debounced flush
  //> const catchEntry = await app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e => e.id === ${JSON.stringify(catchId)})`);
  //> ok('S1: Catch preserves origin semantics — still stamps origin:\'journal\', still untyped (only its destination is THE Page now)',
  //>   catchEntry?.origin === 'journal' && catchEntry?.pageType == null, JSON.stringify(catchEntry));
  await app.evalJs("document.querySelector('.desk-rail-catch').click()");
  await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'New Note opened' });
  ok('S1 [successor]: the rail\'s first button opens New Note over the screen she is on, and makes no Page',
    (await app.evalJs('location.hash')) === '#/drawers' && (await app.evalJs("!document.querySelector('.entry-edit') && (JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').every((e) => e.pageType === 'board'))")) === true, await app.evalJs('location.hash'));

  // The Page pop-out's own door: "New Page". Reach the pop-out from a stable page
  // underfoot (the Catch section's freshDesk cleared the S3/S2 seeds), then click it.
  // [PARKED — FX15 S3] The "New Journal Entry" door was RETIRED (dead SV6 vocabulary);
  // the loop's second iteration is removed. The journal-origin coverage it carried is
  // preserved by the Catch check above (Catch still stamps origin:'journal' and lands on
  // THE Page) and by the Journal category's own button. Original loop assertions, quoted
  // verbatim (immutable):
  //   PARKED (was "S1: the \"New Journal Entry\" door lands on a FRESH page in THE Page (/page/:id), never the retired Journal surface")
  //   PARKED (was "S1: the \"New Journal Entry\" door preserves origin semantics (origin:'journal')")
  await freshDesk(app, 1400, 900);
  await seedFromDesk(app, `(() => {
    const now = new Date().toISOString();
    window.wrizoCreateJournalPage({ id: 'fx14-door-probe', text: 'Door probe', projectId: null, origin: 'journal', createdAt: now });
  })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk after door-probe seed' });
  for (const [doorLabel, expectOrigin] of [['New Page', null]]) { // FX15 S3: "New Journal Entry" iteration retired (door removed) — see park note above. DRIVER: cascadePageNewPage (item word-diet-layouts) -> 'New Page'
    await app.evalJs("location.hash = '#/page/fx14-door-probe'");
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `THE Page (before "${doorLabel}")` });
    await openPageCategory(app);
    await app.waitFor(`[...document.querySelectorAll('.wz-cascade-action')].some(b => b.textContent.trim() === ${JSON.stringify(doorLabel)})`, { label: `"${doorLabel}" door present` });
    await app.evalJs(`[...document.querySelectorAll('.wz-cascade-action')].find(b => b.textContent.trim() === ${JSON.stringify(doorLabel)}).click()`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `"${doorLabel}" landed on THE Page` });
    await sleep(250);
    const doorHash = await app.evalJs('location.hash');
    const doorNoJournalSurface = await app.evalJs("!document.querySelector('.entry-edit')");
    ok(`S1: the "${doorLabel}" door lands on a FRESH page in THE Page (/page/:id), never the retired Journal surface`,
      /^#\/page\/[^/]+$/.test(doorHash) && doorHash !== '#/page/fx14-door-probe' && doorNoJournalSurface === true, doorHash);
    if (expectOrigin) {
      const doorId = doorHash.replace(/^#\/page\//, '');
      const doorEntry = await app.evalJs(`JSON.parse(localStorage.getItem('writer-studio-journal-entries')||'[]').find(e => e.id === ${JSON.stringify(doorId)})`);
      ok(`S1: the "${doorLabel}" door preserves origin semantics (origin:'${expectOrigin}')`,
        doorEntry?.origin === expectOrigin, JSON.stringify(doorEntry));
    }
  }

  return checks;
});

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass ? `\nFX14 VERIFY: PASS (${checks.length} checks)` : `\nFX14 VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
