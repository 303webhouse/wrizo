// THE PAGES POP-OUT'S NEW PAGE OPENS IN DRAFT TOO (FIX; Fable's clearing of Dec 13, 4:02 am, on `fix-blank-door-draft`: "The older Pages pop-out's 'New Page' and its template rows: make them open in Draft too
// (his Dec 2 word: Free Write only by her choice or from a free-writing prompt). The Journal panel's New Page stays in Free Write (his Nov 30 word)").
// Every page here is reached through a real door on the legacy desk (no ?reorg): the cascade's Page category (components/cascade/PagePanel.tsx > SectionsPopout) and the Journal category.
// A page started in a Journal PLACE is the Journal's own page, so the pop-out's door there is left as it was (Free Write), like the Journal panel's.
//
//   N1  the pop-out's "New Page", pressed from a loose page, opens a new page in Draft
//   N2  each of its template rows (Outline, Title Page, Bibliography), pressed from a loose page, opens in Draft
//   N3  the same door pressed from a Project's page opens in Draft (control: it already did)
//   N4  the same door pressed from a Journal page opens in Free Write (control: the Journal's place)
//   N5  the Journal panel's own New Page opens in Free Write (control)
//   N6  not a word of any seeded page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/pages-popout-draft.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const q = (s) => JSON.stringify(s);

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).filter((e) => e.source === 'page' && e.id.startsWith('pp-')).map((e) => [e.id, e.text]).sort()";
const STAGE = "[...document.querySelectorAll('.desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
const click = (sel) => `(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`;

// the page, then the cascade's category (by name, never by index), then the door
async function from(app, id) {
  await app.evalJs(`localStorage.setItem(${q(`wrizo-mode-page-${id}`)}, 'drafting'); location.hash = '#/drawers'; null`);
  await sleep(700);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.waitFor("document.querySelectorAll('.wz-strip-item').length >= 5 && !!document.querySelector('.forward-only-editor, .wz-row, [contenteditable]')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(900);
}
async function openCategory(app, name, shows) {
  if (!(await app.evalJs(`!!document.querySelector(${q(shows)})`))) await app.evalJs(click(`.wz-strip-item[data-category="${name}"]`));
  await app.waitFor(`!!document.querySelector(${q(shows)})`, { label: `the ${name} category`, timeout: 8000 }).catch(() => {});
  await sleep(400);
}
async function landed(app) {
  await app.waitFor("location.hash.includes('/page/new')", { label: 'the new page', timeout: 10000 }).catch(() => {});
  await sleep(1500);
  return { hash: await app.evalJs('location.hash'), stage: await app.evalJs(STAGE) };
}
const popDoor = async (app, id) => {
  await from(app, id);
  await openCategory(app, 'page', '.wz-open-pages');
  const pressed = await app.evalJs(click('.wz-sections .wz-cascade-action-door'));
  return { pressed, ...(await landed(app)) };
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1400, 900);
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
    page('pp-proj', 'A project page about quince.', { origin: 'project', projectId: p.id, orderIndex: 0 });
    page('pp-loose', 'A loose page about figs.', { origin: 'loose' });
    page('pp-jour', 'A journal page about marmalade.', { origin: 'journal' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk again' });
  const before = await app.evalJs(TEXTS);

  const n1 = await popDoor(app, 'pp-loose');
  ok('N1 the pop-out\'s "New Page", pressed from a loose page, opens a new page in Draft', n1.pressed === true && n1.hash.includes('/page/new') && same(n1.stage, ['draft']), n1);

  const rows = {};
  for (const key of ['outline', 'title', 'bibliography']) {
    await from(app, 'pp-loose');
    await openCategory(app, 'page', '.wz-open-pages');
    const pressed = await app.evalJs(click(`.wz-sections-preset[data-preset="${key}"]`));
    rows[key] = { pressed, ...(await landed(app)) };
  }
  ok('N2 each of its template rows (Outline, Title Page, Bibliography), pressed from a loose page, opens in Draft',
    Object.values(rows).every((r) => r.pressed === true && r.hash.includes('/page/new') && same(r.stage, ['draft'])), rows);

  const n3 = await popDoor(app, 'pp-proj');
  ok('N3 the same door pressed from a Project\'s page opens in Draft (control)', n3.pressed === true && n3.hash.includes('/page/new') && same(n3.stage, ['draft']), n3);

  const n4 = await popDoor(app, 'pp-jour');
  ok('N4 the same door pressed from a Journal page opens in Free Write (control: the Journal\'s place)', n4.pressed === true && n4.hash.includes('origin=journal') && same(n4.stage, ['freewrite']), n4);

  await from(app, 'pp-jour');
  await openCategory(app, 'journal', '.wz-cascade-panel-body');
  const pressed5 = await app.evalJs(`(() => { const bs = [...document.querySelectorAll('.wz-cascade-panel-body > .wz-cascade-action')]; if (bs.length < 2) return false; bs[1].click(); return true; })()`);
  const n5 = { pressed: pressed5, ...(await landed(app)) };
  ok('N5 the Journal panel\'s own New Page opens in Free Write (control)', n5.pressed === true && n5.hash.includes('origin=journal') && same(n5.stage, ['freewrite']), n5);

  const after = await app.evalJs(TEXTS);
  ok('N6 not a word of any seeded page changed', same(before, after) && before.length === 3, { before: before.length, after: after.length });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nPAGES-POPOUT-DRAFT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nPAGES-POPOUT-DRAFT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
