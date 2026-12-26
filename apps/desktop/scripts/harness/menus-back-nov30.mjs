// ONE MENU PER ROW, THE FRONT AND BACK MENUS: a Section row's and a Plan row's right-click open the same menu as the row's three dots (POLISH; Nick, Dec 1, "defaults"; Fable's 10:47 am
// and 2:38 pm entries; claude/nov30-review-plan.md section 4). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768.
//
//   B1  a Section row: a right-click opens the same menu as its three dots (move, join, colour: the row's one list), and the menu key does too
//   B2  a Plan row carries one three-dots button; its list holds the way to its Section and Remove; a right-click on the row opens the same list; Esc closes it
//   B5  a Source row (a card, a Page) and a Board's head each carry one three-dots button; the list holds Open beside, a Section to send it to, a colour and Remove, and a right-click opens the same
//   B3  the page never moved while a row's menu was open (PAGE IS PRIMARY: an overlay)
//   B4  not a word of any stored page changed
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/menus-back-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const q = (s) => JSON.stringify(s);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });

const TEXTS = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => [e.id, e.text]).sort()";
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => (b.textContent || '').trim())";
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`);
const esc = (app) => app.evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
const rightClick = (app, sel) => app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 20, clientY: r.top + 6, button: 2 })); return true; })()`);
const menuKey = async (app, sel) => { await app.evalJs(`document.querySelector(${q(sel)})?.focus(); null`); await sleep(350); return app.evalJs(`(() => { const e = document.querySelector(${q(sel)}); if (!e) return false; e.dispatchEvent(new KeyboardEvent('keydown', { key: 'ContextMenu', bubbles: true, cancelable: true })); return true; })()`); };

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`(() => {
    const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + (id.length % 10) + '.000Z', source: 'page', ...extra });
    const d = W.wrizoCreateDrawer('Grants');
    const novel = W.wrizoCreateProject('Ledger'); W.wrizoSetProjectDrawer(novel.id, d.id);
    ['one', 'two', 'three'].forEach((w, i) => page('mb-' + (i + 1), 'Chapter ' + w, { origin: 'project', projectId: novel.id, orderIndex: i }));
    page('mb-own', 'Ledger plan', { pageType: 'board', boxes: ${q([card('o1', 'Opening', 0, 0.05), card('o2', 'Midpoint', 1, 0.2)])} });
    W.wrizoPatchEntry('mb-1', { planBoardId: 'mb-own' });
    page('mb-x', 'X board', { origin: 'loose', pageType: 'board', boxes: ${q([card('x1', 'X card', 0, 0.05)])} });
    page('mb-doc', 'Imported letter', { origin: 'loose' });
    W.wrizoPatchEntry('mb-doc', { importedAt: '2026-04-02T00:00:00.000Z' });
    W.wrizoAddPageLink('mb-1', { bEntryId: 'mb-x' });
    W.wrizoAddPageLink('mb-1', { bEntryId: 'mb-doc' });
    W.wrizoFlushNow();
    return true;
  })()`);
  const before = await app.evalJs(TEXTS);

  for (const [theme, name] of THEMES) {
    await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-mb-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/mb-1'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1200);
    await click(app, '.reorg-top [data-mode-key="draft"]'); await sleep(700);

    // the Front menu's Sections tab (opening a menu may narrow the page from its side at this width, by the canon's own exception; what is read is what a ROW's menu does)
    if (!(await app.evalJs("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-sliver-grip'); await sleep(700); }
    await click(app, '#wz-sliver-tab-parts'); await sleep(500);
    const page0 = await app.evalJs(PAGE);
    await click(app, '[data-part-more="mb-2"]'); await sleep(300);
    const byDots = await app.evalJs("!!document.querySelector('[data-part-menu=\"mb-2\"]')");
    await click(app, '[data-part-more="mb-2"]'); await sleep(300);
    const closed = await app.evalJs("!document.querySelector('[data-part-menu]')");
    await rightClick(app, '[data-part-li="mb-2"]'); await sleep(300);
    const byRight = await app.evalJs("!!document.querySelector('[data-part-menu=\"mb-2\"]')");
    await click(app, '[data-part-more="mb-2"]'); await sleep(300);
    await menuKey(app, '[data-part-row="mb-3"]'); await sleep(300);
    const byKey = await app.evalJs("!!document.querySelector('[data-part-menu=\"mb-3\"]')");
    ok(`B1 [${name}]: a Section's right-click and the menu key open the same menu as its three dots`, byDots && closed && byRight && byKey, { byDots, closed, byRight, byKey });
    await click(app, '[data-part-more="mb-3"]'); await sleep(200);
    const pageAfterFront = await app.evalJs(PAGE);

    // the Back menu's Plan
    // PARKED, NOT DELETED (NOMAD, Dec 26, the known reds: a press on the open menu's own icon shuts it, so the page was read with no menu open):
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await click(app, '.wz-tutor-grip'); await sleep(700); }
    //> await click(app, '#wz-tutor-tab-plan'); await sleep(600);
    await menuAt(app, 'right', 'plan'); await sleep(600);
    const pageBack = await app.evalJs(PAGE);
    const dots = '[data-plan-row] [data-row-more]';
    const n = await app.evalJs(`document.querySelectorAll(${q(dots)}).length`);
    await click(app, `[data-plan-row] ${dots.split(' ')[1]}`); await sleep(400);
    const byButton = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await rightClick(app, '[data-plan-row] .wz-back-plan-num'); await sleep(400);
    const byRightClick = await app.evalJs(LIST);
    const shown = byRightClick.length > 0;
    await esc(app); await sleep(300);
    const gone = await app.evalJs("!document.querySelector('.wz-ctx')");
    ok(`B2 [${name}]: a Plan row has one three-dots button, its list holds its Section and Remove, and a right-click opens the same`, n >= 2 && byButton.length === 2 && /Section/.test(byButton[0]) && /Remove/.test(byButton[1]) && same(byButton, byRightClick) && shown && gone, { n, byButton, byRightClick, gone });
    // the Sources tab: every group open, then a row and a Board's head
    //> await click(app, '#wz-tutor-tab-links'); await sleep(600);
    await menuAt(app, 'right', 'links'); await sleep(600);
    await app.evalJs("document.querySelectorAll('[data-sources] [data-source-toggle][aria-expanded=\"false\"]').forEach((b) => b.click()); null"); await sleep(500);
    const sdots = await app.evalJs("document.querySelectorAll('[data-sources] [data-back-asset] [data-row-more], [data-sources] .wz-back-boardhead [data-row-more]').length");
    const srows = await app.evalJs("document.querySelectorAll('[data-sources] [data-back-asset], [data-sources] .wz-back-boardhead').length");
    await click(app, '[data-sources] [data-back-asset] [data-row-more]'); await sleep(400);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // const sBtn = await app.evalJs(LIST);
    const sBtn = await app.evalJs(LIST);
    const sSwatches = await app.evalJs("[...document.querySelectorAll('.wz-ctx .wz-ctx-picks .wz-ctx-pick')].map((b) => b.getAttribute('aria-label'))");
    await esc(app); await sleep(300);
    await rightClick(app, '[data-sources] [data-back-asset]'); await sleep(400);
    const sRight = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    // a Board's head is drawn where the theme's Sources list shows its Boards group; read it when it is there
    const heads = await app.evalJs("document.querySelectorAll('[data-sources] .wz-back-boardhead').length");
    await click(app, '[data-sources] .wz-back-boardhead [data-row-more]'); await sleep(400);
    const bBtn = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    // SUPERSEDED (icons before words, Nick Dec 4; Fable, Dec 5: these menus draw marks and swatches, and each one's name is on it for a screen reader). As it stood, verbatim:
    // ok(`B5 [${name}]: a Source row and a Board's head each carry one three-dots button, with Open beside first and a right-click that opens the same list`, srows >= 1 && sdots === srows && sBtn.length >= 3 && /beside/i.test(sBtn[0]) && same(sBtn, sRight) && (heads === 0 || (bBtn.length >= 3 && /beside/i.test(bBtn[0]))) && /^(Colour|Color)/i.test(sBtn.find((x) => /colo/i.test(x)) || ''), { srows, sdots, heads, sBtn, sRight, bBtn });
    ok(`B5 [icons successor] [${name}]: a Source row and a Board's head each carry one three-dots button, with Open beside first, the colours one line of seven named swatches, and a right-click that opens the same list`, srows >= 1 && sdots === srows && sBtn.length >= 2 && /beside/i.test(sBtn[0]) && same(sBtn, sRight) && (heads === 0 || (bBtn.length >= 2 && /beside/i.test(bBtn[0]))) && sSwatches.length === 7 && sSwatches.every((x) => !!x) && !sBtn.some((x) => /^colou?r/i.test(x)), { srows, sdots, heads, sBtn, sRight, bBtn, sSwatches });
    ok(`B3 [${name}]: the page never moved`, same(pageAfterFront, page0) && same(await app.evalJs(PAGE), pageBack), { page0, pageAfterFront, pageBack });
  }
  ok('B4: not a word of any stored page changed', same(await app.evalJs(TEXTS), before));
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMENUS-BACK-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMENUS-BACK-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
