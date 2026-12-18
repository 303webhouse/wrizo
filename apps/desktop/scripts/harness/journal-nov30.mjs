// THE JOURNAL OPENS IN FREE WRITE, AND HAS NO SECTIONS TAB (POLISH; Nick, Nov 30; claude/nov30-review-plan.md section 8; Fable's order of Nov 30 2:15 pm).
// Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768. The control is a Page of a Project, which must behave as before.
//
//   J1  a Journal page she last left in Draft opens in Draft, as the control left the same way does (B2, Dec 2; it opened in Free Write from Nov 30)
//   J2  she may change stage once it is open; in Draft its Front menu has no Sections tab (the control has Text and Sections)
//   J3  its breadcrumb count opens no Sections list (the control's does)
//   J4  left in Draft again and reopened, it is in Draft again
//   J5  not a word of any stored page changed
//   J6  a return is not an opening (AGENTS.md, PAGE IS PRIMARY: a return restores the mode): "Draw on a Board" from the Journal page in Draft, then the Board's Back,
//       and she is in Draft again
//   J7  the return chip, from a place that is not a writing surface, returns her to Draft too
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/journal-nov30.mjs
import fs from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';

// the page-side helpers the ink checks use: the door to the Page's Board, and the Board's Back
const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text]).sort()";
const STAGE = "[...document.querySelectorAll('.reorg-top .desk-mode-tab[aria-selected=\"true\"]')].map((b) => b.getAttribute('data-mode-key'))";
// read from the menu's anchor: Arbor draws its folder tabs there, outside the drawer's box
const FRONT = "[...document.querySelectorAll('.desk-frame-sliver-anchor .wz-drawer-tabs [role=\"tab\"]')].map((e) => (e.textContent || '').trim())";
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);

async function open(app, theme, id) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.reorg-top')", { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  await sleep(1200);
}
// the Front menu's tabs and the crumb's drop, read from Draft
async function inDraft(app) {
  await press(app, '.reorg-top [data-mode-key="draft"]');
  await sleep(800);
  await press(app, '.wz-sliver[data-open="false"] .wz-sliver-grip');
  await sleep(700);
  const front = await app.evalJs(FRONT);
  await press(app, '.wz-sliver[data-open="true"] .wz-sliver-grip');
  await sleep(500);
  await press(app, '.reorg-top [data-top-part-count]');
  await sleep(500);
  const drop = await app.evalJs("!!document.querySelector('[data-top-parts-drop]')");
  return { front, drop };
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const d = W.wrizoCreateDrawer('Grants');
    const p = W.wrizoCreateProject('Budget'); W.wrizoSetProjectDrawer(p.id, d.id);
    W.wrizoCreateJournalPage({ id: 'jn-c', text: 'A project page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
    W.wrizoCreateJournalPage({ id: 'jn-j', text: 'A journal page.', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'journal' });
    W.wrizoFlushNow();
    return true;
  })()`);

  for (const [theme, name] of THEMES) {
    await app.evalJs("localStorage.setItem('wrizo-mode-page-jn-j', 'drafting'); localStorage.setItem('wrizo-mode-page-jn-c', 'drafting'); null");
    await open(app, theme, 'jn-c');
    const before = await app.evalJs(TEXTS);
    const cStage = await app.evalJs(STAGE);
    const c = await inDraft(app);
    await open(app, theme, 'jn-j');
    const jStage = await app.evalJs(STAGE);
    // PARKED, NOT DELETED (FIX, Dec 2; Nick's B2 and Fable's order of Dec 2, 11:14 pm: a Page with a row opens in its saved stage, or Draft, on every road; this replaces "the Journal always opens in Free Write"). The old lines, verbatim, then the successor.
    //>  ok(`J1 [${name}]: a Journal page left in Draft opens in Free Write; the Project's page, left the same way, opens in Draft`, same(jStage, ['freewrite']) && same(cStage, ['draft']), { jStage, cStage });
    ok(`J1 [B2 successor] [${name}]: a Journal page left in Draft reopens in Draft, as the Project's page does`, same(jStage, ['draft']) && same(cStage, ['draft']), { jStage, cStage });
    const j = await inDraft(app);
    const jAfter = await app.evalJs(STAGE);
    // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
    //> ok(`J2 [${name}]: she changes to Draft; the Journal page's Front menu has no Sections tab, the control's has it`,
    //>   same(jAfter, ['draft']) && j.front.length >= 1 && !j.front.includes('Sections') && c.front.includes('Sections'), { jAfter, journal: j.front, control: c.front });
    //> ok(`J3 [${name}]: the Journal page's count opens no Sections list; the control's does`, j.drop === false && c.drop === true, { journal: j.drop, control: c.drop });
    ok(`J2 [Notes successor] [${name}]: a Page born in the Journal is a loose Page: in Draft its Front menu has the Sections tab, as the control's does`,
      same(jAfter, ['draft']) && j.front.includes('Sections') && c.front.includes('Sections'), { jAfter, journal: j.front, control: c.front });
    ok(`J3 [Notes successor] [${name}]: its count opens the Sections list, as the control's does`, j.drop === true && c.drop === true, { journal: j.drop, control: c.drop });
    await open(app, theme, 'jn-c');
    await open(app, theme, 'jn-j');
    const again = await app.evalJs(STAGE);
    // PARKED, NOT DELETED (FIX, Dec 2; Nick's B2 and Fable's order of Dec 2, 11:14 pm: a Page with a row opens in its saved stage, or Draft, on every road; this replaces "the Journal always opens in Free Write"). The old lines, verbatim, then the successor.
    //>  ok(`J4 [${name}]: reopened, the Journal page is in Free Write again`, same(again, ['freewrite']), { again });
    ok(`J4 [B2 successor] [${name}]: reopened, the Journal page is in the stage she left it in, Draft`, same(again, ['draft']), { again });
    const after = await app.evalJs(TEXTS);
    ok(`J5 [${name}]: not a word of any stored page changed`, same(before, after) && before.length >= 2, { n: before.length });

    for (const p of PAGES) await app.evalJs(p);
    await press(app, '.reorg-top [data-mode-key="draft"]');
    await sleep(900);
    const trip = await app.evalJs("(async () => { await window.__vi.openDrawer(); await window.__vi.sleep(600); const board = await window.__vi3.throughTheDoor(); await window.__vi.sleep(600); const back = await window.__vi3.back(); await window.__vi.sleep(900); return { board: !!board, back, hash: location.hash }; })()").catch((e) => ({ error: String(e).slice(0, 200) }));
    const returned = await app.evalJs(STAGE);
    ok(`J6 [${name}]: Back from the Journal page's Board returns her to Draft, the stage she left`, !!trip.board && trip.back === true && /jn-j/.test(trip.hash || '') && same(returned, ['draft']), { trip, returned });

    await app.evalJs("location.hash = '#/drawers'; null");
    await sleep(1500);
    const chip = await press(app, '.desk-rail-wayback');
    await sleep(1500);
    const chipped = await app.evalJs(STAGE);
    ok(`J7 [${name}]: the return chip returns her to the Journal page in Draft`, chip === true && same(chipped, ['draft']) && /jn-j/.test(await app.evalJs('location.hash')), { chip, chipped });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nJOURNAL-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nJOURNAL-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
