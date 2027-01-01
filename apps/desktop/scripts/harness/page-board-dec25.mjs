// A PAGE'S BOARD BELONGS WHERE THE PAGE DOES (Nick, Dec 25: BOARDS → on a Page of a Project made a Board on the Shelf, called Untitled).
//   P1  Boards → on a Page of a Project: the Board it makes is in that Project, and the top row calls it by the Page's name
//   P2  ...and it is no Part of the Page's Doc; a second press opens the same Board
//   P3  a Page in no Project keeps its Board in none, and the top row still calls it by the Page's name
//   P4  filing that Page into a Project takes its Board with it; back to the Shelf, the Board goes back too
//   P5  a Board she has put somewhere else herself stays there when its Page moves
//   P6  a Board she has named keeps her name
//   P7  A Page on a Board of a Project: + New Page makes a Page of that Project; on a Board in none, a Page in none
//   C0  every page and control was reached
// Run (from apps/desktop; the Actions harness, or a box turn):  node scripts/harness/page-board-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const NAMES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'C0'];
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  -- ${J(got)}`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const unreached = [];
  const press = async (sel, what, wait = 1200) => {
    const p = await ev(`(() => { const b = document.querySelector(${J(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    if (!p) { unreached.push(what); return false; }
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y);
    await sleep(wait);
    return true;
  };
  const entry = (id) => ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === ${J(id)}); return e ? { id: e.id, projectId: e.projectId ?? null, planBoardId: e.planBoardId || null, pageType: e.pageType || null, text: e.text } : null; })()`);
  const go = async (id) => {
    await ev("location.hash = '#/'"); await sleep(500);
    await ev(`location.hash = '#/page/${id}'`);
    await sleep(1800);
  };
  const onBoard = () => ev("(() => ({ hash: location.hash, name: document.querySelector('[data-top-name=\"board\"]')?.textContent.trim() || null }))()");
  // press Boards on the Page, and read the Board it opened
  const boardOf = async (pageId, what) => {
    await go(pageId);
    await press('[data-page-plan-door]', `Boards on ${what}`, 2200);
    const page = await entry(pageId);
    return { page, board: page?.planBoardId ? await entry(page.planBoardId) : null, shown: await onBoard() };
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','machina'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoSetPageHome === 'function'", { label: 'the seams', timeout: 20000 });
  const [doc, other] = await ev("(() => { const d = window.wrizoCreateDrawer('Stories').id; return [window.wrizoCreateBinder('The Novel', 'book', d).id, window.wrizoCreateBinder('The Other', 'book', d).id]; })()");
  await ev(`window.wrizoCreateJournalPage({ id: 'pb-in', text: 'The ferry house', source: 'page', origin: 'project', projectId: ${J(doc)} }); window.wrizoCreateJournalPage({ id: 'pb-loose', text: 'Low water', source: 'page', origin: 'loose', projectId: null }); window.wrizoFlushNow(); null`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoSetPageHome === 'function'", { label: 'the app', timeout: 20000 }).catch(() => {});

  const a = await boardOf('pb-in', 'a Page of a Project');
  // SUPERSEDED (Dec 25, Fable's long-book patch: a Page that leads a whole is called by the whole's name, its Plan too), verbatim:
  //> ok('P1 the Board made from a Page of a Project is in that Project, and the top row calls it by the Page\'s name', a.board?.pageType === 'board' && a.board.projectId === doc && a.shown.hash === `#/page/${a.board.id}` && /^The ferry house /.test(a.shown.name || ''), a);
  //> ok('P1 the Board made from a Page of a Project is in that Project, and the top row calls it by what her lists call the Page', a.board?.pageType === 'board' && a.board.projectId === doc && a.shown.hash === `#/page/${a.board.id}` && /^The Novel /.test(a.shown.name || ''), a);
  // SUCCESSOR (FIX, Dec 31; Nick: the top row condensed, the same words once): the name stands alone and the place beside it says which it is; a Page's own unnamed Board says Plan.
  const placeSaid = await ev("document.querySelector('.reorg-top [data-top-place]')?.textContent.trim() ?? null");
  ok('P1 [successor] the Board made from a Page of a Project is in that Project; the top row names it by what her lists call the Page, and its place says Plan', a.board?.pageType === 'board' && a.board.projectId === doc && a.shown.hash === `#/page/${a.board.id}` && a.shown.name === 'The Novel' && placeSaid === 'Plan', { ...a, place: placeSaid });
  const parts = await ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => e.projectId === ${J(doc)} && !e.deletedAt && e.pageType !== 'board').map((e) => e.id)`);
  const again = await boardOf('pb-in', 'the same Page again');
  ok('P2 it is no Part of the Doc, and a second press opens the same Board', J(parts) === J(['pb-in']) && !!a.board && again.board?.id === a.board.id && again.shown.hash === `#/page/${a.board.id}`, { parts, first: a.board?.id, second: again.board?.id, shown: again.shown });

  const b = await boardOf('pb-loose', 'a loose Page');
  //> ok('P3 a Page in no Project keeps its Board in none, and the top row still calls it by the Page\'s name', b.board?.pageType === 'board' && b.board.projectId === null && /^Low water /.test(b.shown.name || ''), b);
  ok('P3 [successor] a Page in no Project keeps its Board in none, and the top row still names it by the Page\'s name', b.board?.pageType === 'board' && b.board.projectId === null && b.shown.name === 'Low water', b);
  const lid = b.board?.id || 'none';
  await go('pb-loose');
  await ev(`window.wrizoSetPageHome('pb-loose', ${J(doc)}); null`); await sleep(500);
  const filed = [await entry('pb-loose'), await entry(lid)];
  await ev("window.wrizoSetPageHome('pb-loose', 'shelf'); null"); await sleep(500);
  const back = [await entry('pb-loose'), await entry(lid)];
  ok('P4 filing the Page takes its Board with it, and taking it out again brings the Board back out', filed[0]?.projectId === doc && filed[1]?.projectId === doc && back[0]?.projectId === null && back[1]?.projectId === null, { filed, back });

  await ev(`window.wrizoSetPageHome(${J(lid)}, ${J(other)}); window.wrizoSetPageHome('pb-loose', ${J(doc)}); null`); await sleep(500);
  const apart = [await entry('pb-loose'), await entry(lid)];
  ok('P5 a Board she put somewhere else stays there when its Page moves', apart[0]?.projectId === doc && apart[1]?.projectId === other, apart);

  await ev(`window.wrizoCreateJournalPage({ id: 'pb-named', text: 'The crossing', source: 'page', origin: 'project', projectId: ${J(doc)} }); window.wrizoFlushNow(); null`);
  const c = await boardOf('pb-named', 'the third Page');
  const seat = await ev("(() => { const s = document.querySelector('[data-top-name=\"board\"]'); const b = s?.querySelector('button'); const r = (b || s)?.getBoundingClientRect(); const h = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; const nav = s?.closest('nav'); return JSON.stringify({ html: s?.outerHTML.slice(0, 400), r: r && [r.left, r.top, r.width, r.height].map(Math.round), hit: h && (h.tagName + '.' + h.className), fit: nav?.getAttribute('data-fit') }); })()");
  await app.key('Escape'); await sleep(500);   // the new Board's first Card stands open over the top row (piece H): shut it
  await press('[data-top-name="board"] button', 'the Board\'s name', 500);
  await app.type('Ferry plan'); await app.key('Enter'); await sleep(900);
  const named = { stored: c.board ? await entry(c.board.id) : null, shown: await onBoard() };
  ok('P6 a Board she has named keeps her name', named.stored?.text === 'Ferry plan' && named.shown.name === 'Ferry plan', { named, seat });

  const newFrom = async (boardId, what) => {
    await go(boardId); await app.key('Escape'); await sleep(300);
    const before = await ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').map((e) => e.id)");
    await press('[data-board-edge="page"]', `A Page on ${what}`, 700); await press('[data-place-new]', `+ New Page on ${what}`, 2000);
    await ev('window.wrizoFlushNow(); null');
    return ev(`JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').filter((e) => !${J(before)}.includes(e.id) && e.pageType !== 'board').map((e) => ({ id: e.id, projectId: e.projectId ?? null }))`);
  };
  await ev(`window.wrizoCreateJournalPage({ id: 'pb-bd', text: 'Plot', pageType: 'board', source: 'page', origin: 'project', projectId: ${J(doc)}, createdAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 'k', kind: 'text', text: 'A Card', x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1 }] }); window.wrizoCreateJournalPage({ id: 'pb-bl', text: 'Loose ideas', pageType: 'board', source: 'page', origin: 'loose', projectId: null, createdAt: '2026-04-01T00:00:00.000Z', boxes: [{ id: 'k', kind: 'text', text: 'A Card', x: 0.1, y: 0.1, w: 0.18, h: 0.1, z: 1 }] }); window.wrizoFlushNow(); null`);
  const inOne = await newFrom('pb-bd', 'a Board of a Project'), inNone = await newFrom('pb-bl', 'a loose Board');
  ok('P7 A Page, + New Page: from a Board of a Project the new Page is that Project\'s; from a loose Board it is in none', inOne.length === 1 && inOne[0].projectId === doc && inNone.length === 1 && inNone[0].projectId === null, { inOne, inNone });
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

const pass = count === NAMES.length && fails === 0;
console.log(pass ? `\nPAGE-BOARD-DEC25 VERIFY: PASS (${count} checks)` : `\nPAGE-BOARD-DEC25 VERIFY: FAIL - ${fails}/${count} failed${count === NAMES.length ? '' : ` (expected ${NAMES.length} checks)`}`);
process.exit(pass ? 0 : 1);
