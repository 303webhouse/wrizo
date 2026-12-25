// A PAGE AND ITS BOARD ARE A PAIR (Nick's Nov 30 review §1.2 and §9; Fable, Nov 30 5:07 pm, RULED: the pair's Board IS the Plan Board, `planBoardId`, no new
// saved field; the Boards switch opens it; A Page started from a Board gets planBoardId on her first word, so nothing empty is saved). Flux, the reorg on (its
// board header has both doors and its mode strip ends in the Boards switch).
//
//   B1  "Pages ->" on an unpaired Board opens an unsaved Page addressed to pair with it (`pair=`, no `pin=`), and writes nothing
//   B2  her first word saves the Page with planBoardId = that Board, and puts no card of the Page on the Board
//   B3  back on the Board, "Pages ->" opens that same Page
//   B4  on that Page the Boards switch opens that Board, and no other Board is made
//   B5  "Start Pages" on an unpaired Board opens the same unsaved Page, writing nothing
//   B6  left without a word: nothing is saved and the Board stays unpaired
//   B7  "Start Pages", then a word: the two are paired
//   B8  /journal is the Notes home: it starts no Page and pairs with none (Notes slice 2)
//   B9  a Page with no Board: the Boards switch makes one Board, once
// LISTING (Fable, Nov 30 6:12 pm, RULED: a paired Board stays listed in Boards, flagged as its Page's Plan Board, and stays off the Shelf):
//   L1  the rail's Boards pop-out lists a Board she paired, with the Plan Board flag
//   L2  it lists the Board the Boards switch made, by its Page's name, flagged
//   L3  the Shelf's list holds neither of them
//
// Run (a box turn, or the Actions harness):  node apps/desktop/scripts/harness/page-board-pair.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const card = (id, text) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, seq: 0 });
const ROWS = "JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')";
const rows = async (app) => { await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null'); await sleep(350); return app.evalJs(ROWS); };
const row = (all, id) => all.find((e) => e.id === id) || null;
const live = (b) => ((b && b.boxes) || []).filter((x) => !x.deletedAt && !x.purgedAt && x.kind !== 'board-meta');
const hash = (app) => app.evalJs('location.hash');
const soft = async (app, expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
// SUPERSEDED (Dec 25, piece H: a Board's own doors (Pages, Start Pages) stand under More), verbatim:
//> const press = async (app, sel) => { const done = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(900); return done; };
const press = async (app, sel) => { if (sel === DOOR || sel.startsWith('[data-board-door="page"]')) { await app.evalJs("(() => { if (!document.querySelector('.board-door[data-board-door=\"page\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(400); if (sel === DOOR) sel = '[data-board-door="page"]'; /* under More the door wears no class of its own */ } const done = await app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return false; e.click(); return true; })()`); await sleep(900); return done; };
const openBoard = async (app, id) => { await app.evalJs(`location.hash = '#/page/${id}'; null`); await soft(app, "!!document.querySelector('.board-canvas')", 'the board'); await sleep(900); };
const word = async (app, text) => {
  await soft(app, "!!document.querySelector('.forward-only-editor')", 'the page');
  await sleep(600);
  await app.evalJs("document.querySelector('.forward-only-editor')?.focus(); null");
  await app.typeKeys(text);
  // the first character saves the row; the rest follow on the editor's own timer: wait for her whole words to be stored
  await soft(app, `${ROWS}.some((e) => (e.text || '').trim() === ${JSON.stringify(text)})`, 'her words stored');
  await sleep(600);
};
const bornBy = (all, text) => all.find((e) => (e.text || '').trim() === text) || null;
const DOOR = '.board-door[data-board-door="page"]';
const SWITCH = '[data-page-plan-door]';

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await soft(app, "!document.querySelector('.wz-splash')", 'splash gone');
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    page('pb-b', 'Plot board', { origin: 'loose', pageType: 'board', boxes: [${JSON.stringify(card('c1', 'Alpha'))}] });
    page('pb-b2', 'Second board', { origin: 'loose', pageType: 'board', boxes: [${JSON.stringify(card('c2', 'Beta'))}] });
    page('pb-p', 'A page of its own.', { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await app.evalJs("window.wrizoTheme.set('flux'); history.replaceState(null, '', '/?reorg=1#/page/pb-b'); null");
  await app.reload();
  await soft(app, "!!document.querySelector('.board-canvas')", 'the board');
  await sleep(1200);

  const n0 = (await rows(app)).length;
  const pressed = await press(app, DOOR);
  const h1 = await hash(app);
  ok('B1 "Pages ->" on an unpaired Board opens an unsaved Page addressed to pair with it (pair=, no pin=), and writes nothing', pressed && /\/page\/new/.test(h1) && h1.includes('pair=pb-b') && !h1.includes('pin=') && (await rows(app)).length === n0, { pressed, h1, rows: [n0, (await rows(app)).length] });

  await word(app, 'Born of the board.');
  let all = await rows(app);
  const born = bornBy(all, 'Born of the board.');
  ok('B2 her first word saves the Page with planBoardId = that Board, and puts no card of the Page on the Board', !!born && born.planBoardId === 'pb-b' && live(row(all, 'pb-b')).map((x) => x.id).join(',') === 'c1', { born: born && { id: born.id, planBoardId: born.planBoardId }, cards: live(row(all, 'pb-b')).map((x) => `${x.kind}:${x.id}`) });

  await openBoard(app, 'pb-b');
  const n2 = (await rows(app)).length;
  await press(app, DOOR);
  const h3 = await hash(app);
  ok('B3 back on the Board, "Pages ->" opens that same Page', !!born && h3.includes(born.id) && (await rows(app)).length === n2, { h3, born: born && born.id });

  await soft(app, `!!document.querySelector('${SWITCH}')`, 'the Boards switch');
  const boards3 = (await rows(app)).filter((e) => e.pageType === 'board').length;
  await press(app, SWITCH);
  const h4 = await hash(app);
  const boards4 = (await rows(app)).filter((e) => e.pageType === 'board').length;
  ok('B4 on that Page the Boards switch opens that Board, and no other Board is made', h4.includes('/page/pb-b') && !h4.includes('pb-b2') && boards4 === boards3, { h4, boards: [boards3, boards4] });

  await openBoard(app, 'pb-b2');
  const n4 = (await rows(app)).length;
  // B5, B6, B7 pressed and looked for '.board-pair' until Dec 23 (the Nomad five, Fable, Dec 23, 2:40 pm, item 2: one button leads to a Board's Pages in every theme; it says "Start Pages" until the Board has some. The second button, .board-pair, went).
  const started = await press(app, '[data-board-door="page"][data-start]');
  const h5 = await hash(app);
  ok('B5 "Start Pages" on an unpaired Board opens the same unsaved Page, writing nothing', started && /\/page\/new/.test(h5) && h5.includes('pair=pb-b2') && (await rows(app)).length === n4, { started, h5, rows: [n4, (await rows(app)).length] });

  await openBoard(app, 'pb-b2');
  all = await rows(app);
  // the door stands under More (piece H): open it before asking whether it still offers Start Pages
  await app.evalJs("(() => { if (!document.querySelector('[data-board-door=\"page\"]')) document.querySelector('[data-board-more]')?.click(); return true; })()"); await sleep(400);
  ok('B6 left without a word: nothing is saved and the Board stays unpaired', all.length === n4 && !all.some((e) => e.planBoardId === 'pb-b2') && await app.evalJs("!!document.querySelector('[data-board-door=\"page\"][data-start]')"), { rows: [n4, all.length], paired: all.filter((e) => e.planBoardId === 'pb-b2').map((e) => e.id) });
  await app.key('Escape'); await sleep(300);   // shut More again, as she would before going on

  await press(app, '[data-board-door="page"][data-start]');
  await word(app, 'Second beginning.');
  all = await rows(app);
  const second = bornBy(all, 'Second beginning.');
  ok('B7 "Start Pages", then a word: the two are paired', !!second && second.planBoardId === 'pb-b2', second && { id: second.id, planBoardId: second.planBoardId });

  await app.evalJs("location.hash = '#/journal'; null");
  await soft(app, "!!document.querySelector('[data-notes-home]')", 'the Notes home');
  await sleep(900);
  // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
  //> ok('B8 the Journal\'s own Board is as before: a Journal Page, no pair, no pin', /\/page\/new/.test(h8) && /origin=journal/.test(h8) && !h8.includes('pair=') && !h8.includes('pin='), { h8 });
  // PARKED 2026-12-17 (INK, Notes slice 2: New Page is off the Notes Board, Fable 1:51 pm). The check as it stood, verbatim; live successor below:
  //> ok('B8 [successor] /journal is the Notes Board, and a Page started there is a loose Page: no pair, no pin', /^#\/page\/new(\?origin=loose)?$/.test(h8), { h8 });
  const home8 = await app.evalJs("({ home: !!document.querySelector('[data-notes-home]'), door: !!document.querySelector('[data-board-door=\"page\"]'), pair: !!document.querySelector('.board-pair') })");
  ok('B8 [successor 2] /journal is the Notes home: it starts no Page and pairs with none', home8.home && !home8.door && !home8.pair, home8);

  await app.evalJs("location.hash = '#/page/pb-p'; null");
  await soft(app, `!!document.querySelector('${SWITCH}')`, 'the page and its switch');
  await sleep(900);
  const before = (await rows(app)).filter((e) => e.pageType === 'board').length;
  await press(app, SWITCH);
  const h9 = await hash(app);
  all = await rows(app);
  const made = row(all, 'pb-p') && row(all, 'pb-p').planBoardId;
  await app.evalJs("location.hash = '#/page/pb-p'; null");
  await soft(app, `!!document.querySelector('${SWITCH}')`, 'the switch again');
  await sleep(900);
  await press(app, SWITCH);
  const after = (await rows(app)).filter((e) => e.pageType === 'board').length;
  ok('B9 a Page with no Board: the Boards switch makes one Board, once', !!made && h9.includes(made) && (await hash(app)).includes(made) && after === before + 1, { made, h9, boards: [before, after] });

  // ---- listing: from a Page, so the rail's own pop-outs are what she would open (in Draft: Free Write puts the menus away)
  await app.evalJs("location.hash = '#/page/pb-p'; null");
  await soft(app, "!!document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')", 'the mode strip');
  await sleep(900);
  await press(app, '.reorg-top .desk-mode-tab[data-mode-key="draft"]');
  await sleep(900);
  const panel = (cat) => `.wz-cascade-panel[data-category="${cat}"]:not([data-leaving])`;
  const door = async (cat) => {
    await app.evalJs(`(() => { const b = document.querySelector('[data-reorg-rail] [data-category="${cat}"]'); if (b && !document.querySelector(${JSON.stringify(panel(cat))})) b.click(); return null; })()`);
    await soft(app, `!!document.querySelector(${JSON.stringify(panel(cat))} + ' [data-entry-id]')`, `the ${cat} list`);
    await sleep(900);
  };
  const listed = (cat) => `[...document.querySelectorAll(${JSON.stringify(panel(cat))} + ' [data-entry-id]')].map((r) => ({ id: r.getAttribute('data-entry-id'), flag: !!r.querySelector('[data-plan-flag][aria-label^="Plan "]'), name: (r.textContent || '').trim() }))`;   // the theme's own word for a Board ('Plan Circuit' in Flux today)
  const seenRail = () => app.evalJs("({ rail: !!document.querySelector('[data-reorg-rail]'), doors: [...document.querySelectorAll('[data-reorg-rail] [data-category]')].map((e) => e.getAttribute('data-category')), panels: [...document.querySelectorAll('.wz-cascade-panel')].map((e) => e.getAttribute('data-category')) })");
  await door('plan');
  const inBoards = await app.evalJs(listed('plan'));
  const railNow = await seenRail();
  const mine = inBoards.find((r) => r.id === 'pb-b');
  const madeRow = inBoards.find((r) => r.id === made);
  ok('L1 the rail\'s Boards pop-out lists a Board she paired, with the Plan Board flag', !!mine && mine.flag && mine.name.includes('Plot board'), { inBoards, railNow });
  ok('L2 it lists the Board the Boards switch made, by its Page\'s name, flagged', !!madeRow && madeRow.flag && madeRow.name.includes('A page of its own.'), { madeRow, inBoards, railNow });
  await door('reorg-unfiled');
  const onShelf = await app.evalJs(listed('reorg-unfiled'));
  ok('L3 the Shelf\'s list holds neither of them', onShelf.some((r) => r.id === 'pb-p') && !onShelf.some((r) => r.id === 'pb-b' || r.id === made), { onShelf, rail: await seenRail() });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 12;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass
  ? `\nPAGE-BOARD-PAIR VERIFY: PASS (${checks.length} checks)`
  : `\nPAGE-BOARD-PAIR VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
