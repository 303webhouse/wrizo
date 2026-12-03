// A PAGE OPENED FROM A LIST NEVER OPENS IN FREE WRITE (FIX B2; Nick, Dec 2; Fable's order of Dec 2, 4:17 pm).
// A saved Draft or Revise is restored; everything else opens in Draft. Every page here is opened through a real door on the redesign (?reorg=1) at 1366 x 768:
// a row of the Docs pop-out's Recent list, a Search hit, and a pin on the rail. For an opening from a list this replaces the Journal rule of Nov 30;
// a return (the return chip) and a reload are not list openings and are read here as controls.
//
//   L1  [Docs] a Journal page with no saved stage opens in Draft, and Draft is then its saved stage
//   L2  [Docs] a Journal page she left in Free Write opens in Draft
//   L3  [Docs] a Journal page she left in Revise opens in Revise
//   L4  [Docs] a loose page with no saved stage opens in Draft
//   L5  [Docs] a Project's page she left in Free Write opens in Draft
//   L6  [Search] a hit on a Journal page she left in Free Write opens in Draft
//   L7  [Pin] a pinned page she left in Free Write opens in Draft
//   L8  Free Write still starts when she chooses it, and the return chip brings her back to it (control)
//   L9  a reload is not a list opening: the Journal page keeps the Nov 30 rule (control)
//   L10 not a word of any stored page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/list-open-draft.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const q = (s) => JSON.stringify(s);

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.source === 'page').map((e) => [e.id, e.text]).sort()";
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;
const saved = (id) => `localStorage.getItem(${q(`wrizo-mode-page-${id}`)})`;
const keep = (id, stage) => (stage ? `localStorage.setItem(${q(`wrizo-mode-page-${id}`)}, ${q(stage)})` : `localStorage.removeItem(${q(`wrizo-mode-page-${id}`)})`);
const DOCS = '[data-reorg-rail] [data-category="reorg-docs"]';
const row = (id) => `.wz-reorg-docs [data-reorg-group="recent"] [data-entry-id="${id}"] .wz-reorg-list-open`;

// the page she starts from each time: a Project's page left in Draft, so the rail and the top rail stand
async function home(app) {
  await app.evalJs(`${keep('lo-home', 'drafting')}; location.hash = '#/drawers'; null`);
  await sleep(700);
  await app.evalJs("location.hash = '#/page/lo-home'; null");
  await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('[data-reorg-rail]')", { label: 'the starting page', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
const arrived = async (app, id) => {
  await app.waitFor(`location.hash.includes(${q(id)}) && !!document.querySelector('.reorg-top')`, { label: `the page ${id}`, timeout: 15000 }).catch(() => {});
  await sleep(1200);
  return { hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE), saved: await app.evalJs(saved(id)) };
};
async function openDocs(app) {
  if (!(await app.evalJs("!!document.querySelector('.wz-reorg-docs [data-reorg-group=\"recent\"]')"))) await app.evalJs(click(DOCS));
  await app.waitFor("!!document.querySelector('.wz-reorg-docs [data-reorg-group=\"recent\"]')", { label: 'Docs', timeout: 8000 }).catch(() => {});
  await sleep(400);
}
async function viaDocs(app, id, stage) {
  await home(app);
  await app.evalJs(`${keep(id, stage)}; null`);
  await openDocs(app);
  const pressed = await app.evalJs(click(row(id)));
  return { pressed, ...(await arrived(app, id)) };
}
const opened = (r, id, tab, key) => r.pressed === true && r.hash.includes(id) && same(r.stage, [tab]) && r.saved === key;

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
    page('lo-home', 'The page she starts from.', { origin: 'project', projectId: p.id, orderIndex: 0 });
    page('lo-proj', 'A project page about quince.', { origin: 'project', projectId: p.id, orderIndex: 1 });
    page('lo-jnew', 'A journal page never staged.', { origin: 'journal' });
    page('lo-jfree', 'A journal page about marmalade.', { origin: 'journal' });
    page('lo-jrev', 'A journal page under revision.', { origin: 'journal' });
    page('lo-loose', 'A loose page.', { origin: 'loose' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await app.evalJs("window.wrizoTheme.set('plateau'); history.replaceState(null, '', '/?reorg=1#/page/lo-home'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the starting page', timeout: 20000 });
  await sleep(1200);
  const before = await app.evalJs(TEXTS);

  const l1 = await viaDocs(app, 'lo-jnew', null);
  ok('L1 [Docs] a Journal page with no saved stage opens in Draft, and Draft is then its saved stage', opened(l1, 'lo-jnew', 'draft', 'drafting'), l1);
  const l2 = await viaDocs(app, 'lo-jfree', 'journal');
  ok('L2 [Docs] a Journal page she left in Free Write opens in Draft', opened(l2, 'lo-jfree', 'draft', 'drafting'), l2);
  const l3 = await viaDocs(app, 'lo-jrev', 'revise');
  ok('L3 [Docs] a Journal page she left in Revise opens in Revise', opened(l3, 'lo-jrev', 'revise', 'revise'), l3);
  const l4 = await viaDocs(app, 'lo-loose', null);
  ok('L4 [Docs] a loose page with no saved stage opens in Draft', opened(l4, 'lo-loose', 'draft', 'drafting'), l4);
  const l5 = await viaDocs(app, 'lo-proj', 'journal');
  ok('L5 [Docs] a Project page she left in Free Write opens in Draft', opened(l5, 'lo-proj', 'draft', 'drafting'), l5);

  // SEARCH: the top rail's door, everywhere, one word only the Journal page holds
  await home(app);
  await app.evalJs(`${keep('lo-jfree', 'journal')}; null`);
  await app.evalJs(click('[data-top-search]'));
  await app.waitFor("!!document.querySelector('[data-search-menu]')", { label: 'the search menu', timeout: 6000 }).catch(() => {});
  await app.evalJs(click('[data-search-menu] [data-search-reach="all"]'));
  await sleep(500);
  await app.evalJs(`(() => { const i = document.querySelector('[data-search-menu] [data-search-q]'); if (!i) return false; i.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'marmalade'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(900);
  const hit = await app.evalJs(click('[data-search-menu] [data-search-hit][data-hit-entry="lo-jfree"]'));
  const l6 = { pressed: hit, ...(await arrived(app, 'lo-jfree')) };
  ok('L6 [Search] a hit on a Journal page she left in Free Write opens in Draft', opened(l6, 'lo-jfree', 'draft', 'drafting'), l6);
  await app.evalJs(click('[data-search-back]'));
  await sleep(500);

  // PIN: pinned from the Docs row, opened from the rail
  await home(app);
  await openDocs(app);
  const pinned = await app.evalJs(click('.wz-reorg-docs [data-reorg-group="recent"] [data-entry-id="lo-proj"] [data-reorg-pin-toggle="lo-proj"]'));
  await sleep(500);
  await app.evalJs(click(DOCS));
  await sleep(400);
  await app.evalJs(`${keep('lo-proj', 'journal')}; null`);
  const pin = await app.evalJs(click('[data-reorg-rail] [data-reorg-pin="lo-proj"]'));
  const l7 = { pressed: pinned && pin, pinned, pin, ...(await arrived(app, 'lo-proj')) };
  ok('L7 [Pin] a pinned page she left in Free Write opens in Draft', opened(l7, 'lo-proj', 'draft', 'drafting'), l7);

  // CONTROL: Free Write is hers to choose, and a return restores it
  const l8a = await viaDocs(app, 'lo-jfree', 'drafting');
  await app.evalJs(click('.reorg-top [data-mode-key="freewrite"]'));
  await sleep(1000);
  const chose = await app.evalJs(STAGE);
  await app.evalJs("location.hash = '#/drawers'; null");
  await sleep(1500);
  const chip = await app.evalJs(click('.desk-rail-wayback'));
  await sleep(1500);
  const chipped = { stage: await app.evalJs(STAGE), hash: await app.evalJs('location.hash') };
  ok('L8 Free Write still starts when she chooses it, and the return chip brings her back to it', l8a.pressed === true && same(chose, ['freewrite']) && chip === true && chipped.hash.includes('lo-jfree') && same(chipped.stage, ['freewrite']), { chose, chip, chipped });

  // CONTROL: a reload is not a list opening
  await app.evalJs(`${keep('lo-jnew', 'drafting')}; history.replaceState(null, '', '/?reorg=1#/page/lo-jnew'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the reloaded page', timeout: 20000 }).catch(() => {});
  await sleep(1200);
  const reloaded = await app.evalJs(STAGE);
  ok('L9 a reload is not a list opening: the Journal page keeps the Nov 30 rule', same(reloaded, ['freewrite']), { reloaded });

  const after = await app.evalJs(TEXTS);
  ok('L10 not a word of any stored page changed', same(before, after) && before.length === 6, { before: before.length, after: after.length });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nLIST-OPEN-DRAFT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nLIST-OPEN-DRAFT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
