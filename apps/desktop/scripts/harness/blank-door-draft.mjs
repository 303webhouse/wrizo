// BLANK FROM THE RAIL OPENS IN DRAFT, NOT FREE WRITE (FIX; Nick, Dec 13, 2:58 am; Fable's order of Dec 13, 2:59 am, item 2).
// Nick: "creating a Blank page from the rail shouldn't take the User to Free Write mode but to Draft mode (small bug)."
// The cause, read from the code: a page with no row yet opened in Free Write by two older rules (pages/PageEditor.tsx, the Journal's of Nov 30 and the loose page's), and the rail's Blank card (reorg/panels/DocsPanel.tsx)
// sent no hint to the contrary, where the Guide's "Write this" had sent `in=text` since #146. The Blank card now sends it; the hint also now beats the Journal rule (it used to lose to it).
// Every page here is reached through a real door on the redesign (?reorg=1) at 1366 x 768: the DOCS tab's Blank card, in Arbor, Machina and Flux.
//
//   B1  [Arbor, Machina, Flux] the rail's Blank card, pressed from a loose page (no Project), opens a new page in Draft (it opened in Free Write)
//   B1p [Arbor, Machina, Flux] the same, pressed from a Project's page, opens in Draft (control: it already did)
//   B2  [Arbor, Machina, Flux] the same, pressed from a Journal page (the Journal rule of Nov 30 used to win here)
//   B3  [Arbor] once it has words, a reload keeps it in Draft (the device remembers the stage it was born in)
//   B4  [Arbor] Free Write by its own tab is untouched: from the new page she chooses it and it is Free Write
//   B5  [Arbor] the Journal's own New Page (its address, no Blank card) still opens in Free Write (control: Nov 30's ruling stands for the Journal)
//   B6  [Arbor] a Story from the same card still opens its first Part in Draft (control, unchanged)
//   B7  not a word of any seeded page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/blank-door-draft.mjs
import { withHarness } from '../runtime-verify.mjs';
// SUPERSEDED (FIX, Dec 25: the menu review's pieces E and F - Nick's yes): the Pages pop-out is the one list and its door cards give way to + New (the one window): Blank and each kind are tiles, a kind's presets
// under its mark, My Presets at its foot. Each old line is kept verbatim (//>) with its successor.

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const q = (s) => JSON.stringify(s);

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.source === 'page' && e.id.startsWith('bd-')).map((e) => [e.id, e.text]).sort()";
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const DOCS = '[data-reorg-rail] [data-category="reorg-docs"]';
const keep = (id, stage) => `localStorage.setItem(${q(`wrizo-mode-page-${id}`)}, ${q(stage)})`;

async function from(app, id) {
  await app.evalJs(`${keep(id, 'drafting')}; location.hash = '#/drawers'; null`);
  await sleep(700);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('[data-reorg-rail]')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(900);
}
async function openDocs(app) {
  //> if (!(await app.evalJs("!!document.querySelector('[data-new-doors]')"))) await app.evalJs(click(DOCS));
  if (!(await app.evalJs("!!document.querySelector('[data-new-window]')"))) { if (!(await app.evalJs("!!document.querySelector('[data-onelist]')"))) await app.evalJs(click(DOCS)); await app.waitFor("!!document.querySelector('[data-onelist]')", { label: 'the list', timeout: 8000 }).catch(() => {}); await app.evalJs(click('[data-onelist] [data-new="window"]')); }
  //> await app.waitFor("!!document.querySelector('[data-new-doors]')", { label: 'Docs', timeout: 8000 }).catch(() => {});
  await app.waitFor("!!document.querySelector('[data-new-window]')", { label: 'New', timeout: 8000 }).catch(() => {});
  await sleep(400);
}
// press the rail's Blank card from a page, and read where she lands
async function blankFrom(app, id) {
  await from(app, id);
  await openDocs(app);
  //> const pressed = await app.evalJs(click('[data-new-kind="blank"]'));
  const pressed = await app.evalJs(click('[data-new-tile="blank"]'));
  await app.waitFor("location.hash.includes('/page/new')", { label: 'the new page', timeout: 10000 }).catch(() => {});
  await sleep(1500);
  return { pressed, hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE) };
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    page('bd-proj', 'A project page about quince.', { origin: 'project', projectId: p.id, orderIndex: 0 });
    page('bd-loose', 'A loose page about figs.', { origin: 'loose' });
    page('bd-jour', 'A journal page about marmalade.', { origin: 'journal' });
    W.wrizoFlushNow();
    return true;
  })()`);
  const before = await app.evalJs(TEXTS);

  for (const theme of ['plateau', 'machina', 'flux']) {
    await app.evalJs(`window.wrizoTheme.set(${q(theme)}); history.replaceState(null, '', '/?reorg=1#/page/bd-proj'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top')", { label: `the starting page (${theme})`, timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const b1 = await blankFrom(app, 'bd-loose');
    ok(`B1 [${theme}] the rail's Blank card, pressed from a loose page, opens a new page in Draft`, b1.pressed === true && b1.hash.includes('/page/new') && same(b1.stage, ['draft']), b1);
    const b1p = await blankFrom(app, 'bd-proj');
    ok(`B1p [${theme}] the same, pressed from a Project's page, opens in Draft (control)`, b1p.pressed === true && b1p.hash.includes('/page/new') && same(b1p.stage, ['draft']), b1p);
    const b2 = await blankFrom(app, 'bd-jour');
    ok(`B2 [${theme}] the same, pressed from a Journal page, opens in Draft`, b2.pressed === true && b2.hash.includes('/page/new') && same(b2.stage, ['draft']), b2);

    if (theme !== 'plateau') continue;

    // B3: words, then a reload
    await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor, [contenteditable=\"true\"]'); if (e) e.focus(); return !!e; })()");
    await app.typeKeys('Fresh words');
    await sleep(1500);
    await app.evalJs('window.wrizoFlushNow(); null');
    const bornHash = await app.evalJs('location.hash');
    await app.evalJs("history.replaceState(null, '', '/?reorg=1' + location.hash); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the born page', timeout: 20000 }).catch(() => {});
    await sleep(1200);
    const kept = { was: bornHash, hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE) };
    ok('B3 [plateau] once it has words, a reload keeps it in Draft', !kept.hash.includes('/page/new') && kept.hash.includes('/page/') && same(kept.stage, ['draft']), kept);

    // B4: Free Write by its own tab
    const b4a = await blankFrom(app, 'bd-loose');
    await app.evalJs(click('.reorg-top [data-mode-key="freewrite"]'));
    await sleep(1000);
    const b4 = { was: b4a.stage, now: await app.evalJs(STAGE) };
    ok('B4 [plateau] Free Write by its own tab is untouched: from the new page she chooses it and it is Free Write', same(b4.was, ['draft']) && same(b4.now, ['freewrite']), b4);

    // B5: the Journal's own New Page (no Blank card)
    await from(app, 'bd-jour');
    await app.evalJs("location.hash = '#/page/new?origin=journal'; null");
    await app.waitFor("location.hash.includes('/page/new')", { label: 'the Journal new page', timeout: 10000 }).catch(() => {});
    await sleep(1500);
    const b5 = { hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE) };
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok('B5 [plateau] the Journal\'s own New Page (its address, no Blank card) still opens in Free Write', b5.hash.includes('origin=journal') && same(b5.stage, ['freewrite']), b5);
    ok('B5 [plateau] [successor] the address the Journal\'s New Page had makes a loose Page, which opens in Draft like any other', b5.hash.includes('origin=journal') && same(b5.stage, ['draft']), b5);

    // B6: a Story from the same card (control)
    await from(app, 'bd-proj');
    await openDocs(app);
    //> await app.evalJs(click('[data-door="story"]'));
    await app.evalJs(click('[data-new-window] [data-new-more="story"]'));
    await sleep(500);
    //> const picked = await app.evalJs(click('[data-door-list="story"] [data-door-preset]'));
    const picked = await app.evalJs(click('[data-new-list="story"] [data-new-preset]'));
    await app.waitFor("location.hash.includes('/page/') && !location.hash.includes('bd-proj')", { label: 'the Story Doc', timeout: 10000 }).catch(() => {});
    await sleep(1500);
    const b6 = { picked, hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE) };
    ok('B6 [plateau] a Story from the same card still opens its first Part in Draft (control)', picked === true && same(b6.stage, ['draft']), b6);
  }

  const after = await app.evalJs(TEXTS);
  ok('B7 not a word of any seeded page changed', same(before, after) && before.length === 3, { before: before.length, after: after.length });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBLANK-DOOR-DRAFT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBLANK-DOOR-DRAFT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
