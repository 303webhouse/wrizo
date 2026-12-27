// THE PLAN TAB AND SOURCES, LIVE (Nick's Nov 30 review, nov30-review-plan.md section 10; Fable, Nov 30, 3:00 pm). Machina, ?reorg=1, a prose page in Draft; Arbor and Flux for the icons and the top row.
// The fixture (the app's own seams; WS_PLACE=1):
//   so-1     the Page, with its Plan Board so-own (Alpha, Beta)
//   so-x     a board linked whole to so-1; so-y a board holding a card linked to so-1 ("Y linked") and one that is not; so-z linked to nothing
//   so-doc   an imported document linked to so-1; so-ln another of her Pages linked to so-1
//   (Fable, Dec 27, 12:59 am: only what is a Source stands under Documents. so-doc is research she brought in; so-ln is now a chapter she brought in, which is a Page: S1 reads both)
//   so-bare  a Page with nothing
//   P1  the Plan's top row is two icons only, full screen and split screen
//   P2  the Plan Board heads the Plan: the flag, its name, "Plan board · 2 cards"; no other board's cards are in the Plan
//   S1  Sources groups by kind in order Boards, Cards, Documents, Linked Pages (no Images group: nothing feeds it), each with its drawing and count; all closed
//   S2  Boards lists so-x and so-y, never the Plan Board; Cards lists the Plan's two cards and the linked one
//   S3  a group she opened stays open after a reload; the others stay closed
//   S4  a Plan card is still hidden from Sources by its x, and Undo brings it back
//   P3  the split icon opens the Plan Board beside the page and the editor is the same node
//   P4  the full screen icon opens the Plan Board
//   P5  a Page with no Plan Board: no head, the quiet line, both icons disabled, and looking saves nothing
//   T1  Arbor and Flux: the same two icons and the same groups
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-sources-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const card = (id, text, seq, y) => ({ id, kind: 'text', x: 0.05, y, w: 0.3, h: 0.1, z: seq + 1, text, seq });
const ALL = "(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'))";
const STORE = () => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.stringify(${ALL}); })()`;
// SUPERSEDED (PRESETS-B, Dec 25: the insides of Plan and Notes (Fable, Dec 25, 3:11 and 4:19 am)). As it stood:
//> const TOP = "(() => { const t = document.querySelector('[data-back-plan] [data-plan-top]'); if (!t) return null; const p = document.querySelector('[data-back-plan]'); return { first: p.firstElementChild === t, buttons: [...t.querySelectorAll('button')].map((b) => ({ full: b.hasAttribute('data-plan-full'), split: b.hasAttribute('data-plan-split'), name: b.getAttribute('aria-label'), words: b.textContent.trim(), icon: !!b.querySelector('svg'), off: b.disabled })) }; })()";
const TOP = "(() => { const t = document.querySelector('[data-plan-top]'); if (!t) return null; const p = document.querySelector('[data-back-plan]'); return { first: p.firstElementChild === t, buttons: [...t.querySelectorAll('button')].map((b) => ({ full: b.hasAttribute('data-plan-full'), split: b.hasAttribute('data-plan-split'), name: b.getAttribute('aria-label'), words: b.textContent.trim(), icon: !!b.querySelector('svg'), off: b.disabled })) }; })()";
const HERO = "(() => { const h = document.querySelector('[data-back-plan] [data-plan-board]'); if (!h) return null; return { id: h.dataset.planBoard, flag: !!h.querySelector('[data-plan-flag] svg'), name: (h.querySelector('[data-plan-board-name]') || {}).textContent, note: (h.querySelector('[data-plan-board-note]') || {}).textContent, others: document.querySelectorAll('[data-back-plan] [data-plan-group]').length, rows: document.querySelectorAll('[data-back-plan] [data-plan-row]').length }; })()";
const GROUPS = "(() => [...document.querySelectorAll('[data-sources] [data-source-group]')].map((g) => ({ kind: g.dataset.sourceGroup, open: g.querySelector('[data-source-toggle]')?.getAttribute('aria-expanded'), icon: !!g.querySelector('[data-source-toggle] svg[data-source-icon=\"' + g.dataset.sourceGroup + '\"]'), count: (g.querySelector('[data-source-count]') || {}).textContent, boards: [...g.querySelectorAll('[data-back-board]')].map((r) => r.dataset.backBoard), rows: [...g.querySelectorAll('[data-back-asset]')].map((r) => (r.querySelector('.wz-graft-title') || {}).textContent) })))()";
const HEAD = "(document.querySelector('[data-sources] [data-back-assets-head]') || {}).textContent || null";
const kinds = (g) => g.map((x) => x.kind).join();

async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams' });
  await app.evalJs(`(() => {
    const W = window;
    const mk = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', ...extra });
    mk('so-own', 'Three act shape', { pageType: 'board', boxes: ${q([card('a1', 'Alpha', 0, 0.05), card('a2', 'Beta', 1, 0.2)])} });
    mk('so-x', 'X board', { pageType: 'board', boxes: ${q([card('x1', 'X card', 0, 0.05)])} });
    mk('so-y', 'Y board', { pageType: 'board', boxes: ${q([card('y1', 'Y linked', 0, 0.05), card('y2', 'Y other', 1, 0.2)])} });
    mk('so-z', 'Z board', { pageType: 'board', boxes: ${q([card('z1', 'Z card', 0, 0.05)])} });
    mk('so-doc', 'Imported letter', {});
    mk('so-ln', 'Another of her pages', {});
    mk('so-1', 'The first page', {});
    mk('so-bare', 'A bare page', {});
    W.wrizoPatchEntry('so-doc', { importedAt: '2026-04-02T00:00:00.000Z', pageType: 'research' });
    W.wrizoPatchEntry('so-ln', { importedAt: '2026-04-02T00:00:00.000Z', pageType: 'manuscript' });
    W.wrizoPatchEntry('so-1', { planBoardId: 'so-own' });
    W.wrizoAddPageLink('so-1', { bEntryId: 'so-x' });
    W.wrizoAddPageLink('so-1', { bEntryId: 'so-y', bBoxId: 'y1' });
    W.wrizoAddPageLink('so-1', { bEntryId: 'so-doc' });
    W.wrizoAddPageLink('so-1', { bEntryId: 'so-ln' });
    W.wrizoFlushNow();
    return true;
  })()`);
}
async function openPage(app, id, { theme = 'machina' } = {}) {
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); null`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", { label: `the page ${id}`, timeout: 15000 }).catch(() => {});
  await sleep(900);
  await app.evalJs("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
  await sleep(700);
  if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) { await app.evalJs("document.querySelector('.wz-tutor-grip')?.click(); null"); await sleep(700); }
}
const tab = async (app, id) => { await app.evalJs(`document.getElementById('wz-tutor-tab-${id}')?.click(); null`); await sleep(500); };
const click = async (app, sel) => { const hit = await app.evalJs(`(() => { const b = document.querySelector(${q(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`); await sleep(500); return hit; };
const openKind = (app, kind) => click(app, `[data-source-group="${kind}"] [data-source-toggle][aria-expanded="false"]`);

await withHarness(async (app) => {
  await seed(app);

  await openPage(app, 'so-1'); await tab(app, 'plan');
  const top = await app.evalJs(TOP);
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: a Page's Plan has the drawn head and folds, and "no Section" goes from every row):
  //> ok('P1 the Plan\'s top row is two icons only: full screen and split screen, each named for a screen reader',
  //> !!top && top.first === true && top.buttons.length === 2 && top.buttons[0].full && top.buttons[1].split && top.buttons.every((b) => b.icon && b.words === '' && b.name && !b.off), top);
  ok('P1 [successor, Fable Dec 23]: the head\'s icons are full screen, split screen and the walk, each named for a screen reader',
    !!top && top.buttons.length === 3 && top.buttons[0].full && top.buttons[1].split && /^Walk/.test(top.buttons[2].name) && top.buttons.every((b) => b.icon && b.words === '' && b.name && !b.off), top);
  const hero = await app.evalJs(HERO);
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: the board card goes; the Plan's name stands in the head):
  //> ok('P2 the Plan Board heads the Plan: the flag, its name, "Plan · 2 cards" in Machina\'s words; the Plan lists its two cards and no other board\'s',
  //> !!hero && hero.id === 'so-own' && hero.flag && hero.name === 'Three act shape' && /· 2 /.test(hero.note || '') && hero.others === 0 && hero.rows === 2, hero);
  ok('P2 [successor, Fable Dec 23]: the Plan\'s name heads it, with no flag and no card count; the Plan lists its two cards and no other board\'s',
    !!hero && hero.id === 'so-own' && !hero.flag && hero.name === 'Three act shape' && !hero.note && hero.others === 0 && hero.rows === 2, hero);

  await tab(app, 'links');
  const g = await app.evalJs(GROUPS);
  const head = await app.evalJs(HEAD);
  // PARKED (Fable, Dec 23: the count stands beside "Sources" with no brackets; the drawing is menus round 2, 03):
  // ok('S1 Sources groups by kind: Boards, Cards, Documents, Linked Pages (no Images group), each with its own drawing and count, all closed',
  //   kinds(g) === 'boards,cards,documents,linked' && g.every((x) => x.open === 'false' && x.icon && x.rows.length === 0 && x.boards.length === 0) && g.map((x) => x.count).join() === '2,3,1,1' && /\(7\)/.test(head || ''), { head, g });
  ok('S1-S [successor] Sources groups by kind: Boards, Cards, Documents, Linked Pages (no Images group), each with its own drawing and count, all closed',
    kinds(g) === 'boards,cards,documents,linked' && g.every((x) => x.open === 'false' && x.icon && x.rows.length === 0 && x.boards.length === 0) && g.map((x) => x.count).join() === '2,3,1,1' && /^Sources 7$/.test((head || '').trim()), { head, g });
  for (const k of ['boards', 'cards', 'documents', 'linked']) await openKind(app, k);
  const g2 = await app.evalJs(GROUPS);
  const of = (k) => g2.find((x) => x.kind === k) || { boards: [], rows: [] };
  ok('S2 Boards lists X and Y and never the Plan Board; Cards lists the Plan\'s two cards and the linked one; the document and her other Page are in their own groups',
    [...of('boards').boards].sort().join() === 'so-x,so-y' && [...of('cards').rows].sort().join('|') === 'Alpha|Beta|Y linked' && of('documents').rows.join() === 'Imported letter' && of('linked').rows.join() === 'Another of her pages', g2);

  // S3: only Cards left open, then a reload
  for (const k of ['boards', 'documents', 'linked']) await click(app, `[data-source-group="${k}"] [data-source-toggle][aria-expanded="true"]`);
  await openPage(app, 'so-1'); await tab(app, 'links');
  const g3 = await app.evalJs(GROUPS);
  ok('S3 the group she left open (Cards) is still open after a reload; the others are closed',
    g3.map((x) => `${x.kind}:${x.open}`).join() === 'boards:false,cards:true,documents:false,linked:false', g3.map((x) => [x.kind, x.open]));

  const hid = await click(app, '[data-source-group="cards"] [data-graft-hide]');
  const afterHide = (await app.evalJs(GROUPS)).find((x) => x.kind === 'cards');
  await click(app, '[data-graft-undo] button');
  const afterUndo = (await app.evalJs(GROUPS)).find((x) => x.kind === 'cards');
  ok('S4 a Plan card is hidden from Sources by its x, and Undo brings it back', hid === true && !!afterHide && afterHide.rows.length === 2 && !!afterUndo && afterUndo.rows.length === 3, { hid, afterHide: afterHide && afterHide.rows, afterUndo: afterUndo && afterUndo.rows });

  await tab(app, 'plan');
  await app.evalJs("window.__ed = document.querySelector('.forward-only-editor'); null");
  const splitHit = await click(app, '[data-plan-split]');
  await sleep(700);
  const split = await app.evalJs("({ state: window.wrizoSplit ? window.wrizoSplit.get() : null, same: window.__ed === document.querySelector('.forward-only-editor'), hash: location.hash })");
  ok('P3 the split icon opens the Plan Board beside the page; the editor is the same node and she has not left the page',
    splitHit === true && !!split.state && split.state.pageId === 'so-1' && split.state.ref.entryId === 'so-own' && split.same === true && split.hash.indexOf('so-1') >= 0, split);
  await app.evalJs("window.wrizoSplit && window.wrizoSplit.close(); null"); await sleep(500);

  const fullHit = await click(app, '[data-plan-full]');
  await app.waitFor("location.hash.indexOf('so-own') >= 0", { timeout: 8000, label: 'the board' }).catch(() => {});
  const where = await app.evalJs('location.hash');
  ok('P4 the full screen icon opens the Plan Board', fullHit === true && where.indexOf('so-own') >= 0, { fullHit, where });

  await openPage(app, 'so-bare'); await tab(app, 'plan');
  const before = await app.evalJs(STORE());
  await sleep(900);
  const bareTop = await app.evalJs(TOP);
  const bare = await app.evalJs("({ hero: !!document.querySelector('[data-plan-board]'), quiet: !!document.querySelector('[data-back-plan-empty]') })");
  const after = await app.evalJs(STORE());
  ok('P5 a Page with no Plan Board: no head, the quiet line, both icons disabled, and looking saves nothing',
    !!bareTop && bareTop.buttons.length === 2 && bareTop.buttons.every((b) => b.off) && bare.hero === false && bare.quiet === true && before === after, { bareTop, bare, same: before === after });

  const themes = {};
  for (const theme of ['plateau', 'flux']) {
    await openPage(app, 'so-1', { theme }); await tab(app, 'plan');
    const t = await app.evalJs(TOP);
    await tab(app, 'links');
    themes[theme] = { top: t ? t.buttons.length : 0, kinds: kinds(await app.evalJs(GROUPS)), set: await app.evalJs("document.documentElement.getAttribute('data-theme')") };
  }
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: a Page's Plan has the drawn head and folds, and "no Section" goes from every row):
  //> ok('T1 Arbor and Flux have the same two icons and the same groups', ['plateau', 'flux'].every((t) => themes[t].top === 2 && themes[t].kinds === 'boards,cards,documents,linked'), themes);
  ok('T1 [successor, Fable Dec 23]: Arbor and Flux have the same three icons in the head and the same groups', ['plateau', 'flux'].every((t) => themes[t].top === 3 && themes[t].kinds === 'boards,cards,documents,linked'), themes);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 10 ? `\nREORG-SOURCES-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-SOURCES-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 10 ? 0 : 1);
