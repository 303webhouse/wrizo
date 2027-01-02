// FIND OR DO, ON A BOARD (Fable, Dec 26; reorg/find/findTools.ts). Every tool the box offers on a Board opens its home and lights it. "Feedback" opened Bring In, "Word Goal and Timer" opened Settings where a Board has no such row, "Notes for This Page" and
// "Analyze My Project" pressed tabs only a Page has, and nothing on a Board's own edge or among its views could be found at all.
//   B1  every look: the Board's own (Card, Line, Draw, Picture, A Page, Preset) are lit on its edge, and lighting one makes nothing
//   B2  Bring In and Feedback open at their own tab and are lit there
//   B3  Cards, Storyboard, Plan and Walk are turned to
//   B4  no tool a Board has not is offered there (Word Goal and Timer, Notes for This Page), and none of the Board's on a Page
//   B5  on a Map: "Cards" is not offered (its canvas is the Map), Feedback opens Feedback, and a square its edge has not is not offered
//   B6  in the Storyboard only the squares that stand there are offered
//   B7  a Page's modes are found by their names and turned to; none is offered on a Board
//   B8  on a Page what a writer types in her own words ("new chapter", "make this bold", "header") lights the button it means, and nothing is changed
// Red without the feature: all but the second half of B4. Run: node scripts/harness/find-board-dec26.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = (v) => JSON.stringify(v), AT = '2026-04-01T00:00:00.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1000)}`}`); };
const card = (id, i, text) => ({ id, kind: 'text', x: .05 + (i % 3) * .3, y: .05 + Math.floor(i / 3) * .2, w: .24, h: .14, z: i + 1, text, updatedAt: AT });
const THEMES = ['machina', 'plateau', 'flux', 'nomad'], EXPECTED = THEMES.length * 2 + 7;

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), soft = async (e, timeout = 9000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
    const boot = async (theme) => {
      await app.emulateDpr(1, 1366, 768); await ev("location.hash = '#/'; null"); await sleep(200);
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2', '1'); localStorage.setItem('wrizo-theme', '${theme}'); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
      await ev(`(() => { const W = window; const make = (id, text, pageType, boxes) => W.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, source: 'page', origin: 'loose', pageType, ...(boxes ? { boxes } : {}) });
        make('bd', 'Ideas', 'board', ${J([card('c1', 0, 'The ledger'), card('c2', 1, 'The quay'), card('c3', 2, 'The bell')])});
        make('mp', 'Map', 'board', ${J([{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT }, card('m1', 0, 'Varn')])});
        make('pg', 'The harbor book is kept by hand.', 'manuscript'); localStorage.setItem('wrizo-mode-page-pg', 'drafting'); W.wrizoFlushNow(); return null; })()`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams again', timeout: 20000 });
    };
    const open = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await soft("!!document.querySelector('.board-canvas, .forward-only-editor') && !document.querySelector('.wz-splash')", 15000); await sleep(1200); };
    const key = async (k, o = {}) => { const code = k.length === 1 ? `Key${k.toUpperCase()}` : k, n = { Enter: 13, Escape: 27 }[k] ?? k.toUpperCase().charCodeAt(0); for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n, modifiers: o.ctrl ? 2 : 0 }); await sleep(o.wait ?? 200); };
    const box = async (word) => { await key('k', { ctrl: true }); await soft("!!document.querySelector('[data-find-q]')", 4000); await app.cdp('Input.insertText', { text: word }); await sleep(300); return ev("[...document.querySelectorAll('[data-find-row]')].map((r) => r.getAttribute('data-find-row'))"); };
    /** What is offered for `word`, and what is lit when the tool `id` is pressed there. */
    const press = async (word, id) => {
      await soft("!document.querySelector('.wz-lit-once')", 4000);   // (the light of the one before)
      const rows = await box(word);
      if (!rows.includes(id)) { await key('Escape'); return { offered: false, rows }; }
      await ev(`document.querySelector('[data-find-row="${id}"]').click(); null`);
      await soft("!!document.querySelector('.wz-lit-once')", 4000);
      const lit = await ev("(() => { const e = document.querySelector('.wz-lit-once'); return e ? { edge: e.getAttribute('data-board-edge'), view: e.getAttribute('data-view'), more: e.hasAttribute('data-board-more'), on: e.getAttribute('aria-pressed') } : null; })()");
      await sleep(300);
      return { offered: true, lit };
    };
    const now = () => ev("({ view: document.querySelector('.board-page-editor, [data-board-mode]')?.getAttribute('data-board-mode') ?? null, pressed: [...document.querySelectorAll('.wz-view-words .show-as-btn[aria-pressed=true]')].map((b) => b.textContent.trim()), panel: document.querySelector('.wz-tutor-panel h2, .wz-tutor-panel [data-menu-title]')?.textContent.trim() ?? null })");
    const stored = () => ev("(() => { window.wrizoFlushNow(); return JSON.stringify(window.wrizoStoredBoxes('bd')); })()");
    // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
    //> const EDGE = [['card', 'Card'], ['line', 'Line'], ['draw', 'Draw'], ['picture', 'Picture'], ['page', 'A Page'], ['preset', 'Preset']];
    const EDGE = [['card', 'Card'], ['line', 'Line'], ['draw', 'Draw'], ['picture', 'Picture'], ['page', 'Page'], ['preset', 'Preset']];

    for (const theme of THEMES) {
      await boot(theme); await open('bd'); const before = await stored(), got = {};
      for (const [id, word] of EDGE) { const r = await press(word, `board-${id}`); got[id] = r.offered && r.lit?.edge === id && r.lit.on !== 'true' ? true : r; }
      const after = await stored();
      ok(`B1 [${theme}] Card, Line, Draw, Picture, A Page and Preset are lit on the Board's edge, and nothing is made`, Object.values(got).every((x) => x === true) && after === before, got);
      // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: "The "Bring In" menu should just say "Import""; its panel is a list with four kinds at its head, components/board/ImportHere.tsx). The old line, verbatim:
      //> const bring = await press('Bring In', 'board-bring'), at1 = await now(), feed = await press('Feedback', 'feedback'), at2 = await now();
      const bring = await press('Import', 'board-bring'), at1 = await now(), feed = await press('Feedback', 'feedback'), at2 = await now();
      ok(`B2 [${theme}] Bring In and Feedback open at their own tab and are lit there`, bring.lit?.edge === 'bring' && bring.lit.on === 'true' && feed.lit?.edge === 'feedback' && feed.lit.on === 'true' && at1.panel !== at2.panel, { bring, at1, feed, at2 });
    }
    await boot('machina'); await open('bd');
    const views = {};
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board, and Find offers it by that word). The old line:
    //> for (const [id, word] of [['storyboard', 'Storyboard'], ['outline', 'Plan'], ['walk', 'Walk'], ['open', 'Cards']]) { const r = await press(word, `view-${id}`); const n = await ev("({ row: [...document.querySelectorAll('.wz-view-words:not(.wz-view-menu) > .show-as-btn[aria-pressed=true]')].map((b) => b.getAttribute('data-view') ?? 'more'), walk: !!document.querySelector('[data-walk], .walk') })"); views[id] = { ...r, n }; if (id === 'walk') { await key('Escape', { wait: 700 }); } }
    for (const [id, word] of [['storyboard', 'Storyboard'], ['outline', 'Plan'], ['walk', 'Walk'], ['open', 'Board']]) { const r = await press(word, `view-${id}`); const n = await ev("({ row: [...document.querySelectorAll('.wz-view-words:not(.wz-view-menu) > .show-as-btn[aria-pressed=true]')].map((b) => b.getAttribute('data-view') ?? 'more'), walk: !!document.querySelector('[data-walk], .walk') })"); views[id] = { ...r, n }; if (id === 'walk') { await key('Escape', { wait: 700 }); } }
    // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
    //> ok('B3 Storyboard, Plan, Walk and Cards are turned to', views.storyboard.n.row.includes('storyboard') && views.outline.n.row.includes('more') && (views.walk.n.walk || views.walk.n.row.includes('more')) && views.open.n.row.includes('open'), views);
    // SUCCESSOR (FIX, Jan 1: Nick, Dec 31: a view chosen under More stands in the row by its own name while it is shown (ShowAs.tsx)). The old line:
    //> ok('B3 Storyboard, Plan, Walk and Board are turned to', views.storyboard.n.row.includes('storyboard') && views.outline.n.row.includes('more') && (views.walk.n.walk || views.walk.n.row.includes('more')) && views.open.n.row.includes('open'), views);
    ok('B3 Storyboard, Plan, Walk and Board are turned to', views.storyboard.n.row.includes('storyboard') && views.outline.n.row.includes('outline') && (views.walk.n.walk || views.walk.n.row.includes('walk')) && views.open.n.row.includes('open'), views);

    await open('bd'); const goal = await press('Word Goal', 'goal'), notes = await press('Notes for This Page', 'gathered'); await open('pg'); const onPage = await box('Picture'), onPage2 = (await key('Escape'), await box('Storyboard')); await key('Escape'); const goalPage = await press('Word Goal', 'goal'), analyze = await press('Analyze My Project', 'analyze');
    ok('B4 what a Board has not is not offered there, and none of its own on a Page', !goal.offered && !notes.offered && ![...onPage, ...onPage2].some((r) => /^(board|view)-/.test(r)) && goalPage.offered && !!goalPage.lit && analyze.offered && !!analyze.lit, { analyze, goal, notes, onPage, onPage2, goalPage });

    await open('mp'); const cards = await press('Cards', 'view-open'), mfeed = await press('Feedback', 'feedback'), edges = await ev("[...document.querySelectorAll('[data-board-edge]')].map((e) => e.getAttribute('data-board-edge'))"), mline = await press('Line', 'board-line');
    ok('B5 on a Map: Cards is not offered, Feedback opens Feedback, and a square its edge has not is not offered', !cards.offered && mfeed.lit?.edge === 'feedback' && mline.offered === edges.includes('line'), { cards, mfeed, edges, mline });

    await open('bd'); await press('Storyboard', 'view-storyboard'); await sleep(500); const there = await ev("[...document.querySelectorAll('[data-board-edge]')].map((e) => e.getAttribute('data-board-edge'))"), sline = await press('Line', 'board-line'), scard = await press('Card', 'board-card');
    const onB = await press('Revise', 'mode-revise'); await open('pg'); const rev = await press('Revise', 'mode-revise'), m1 = await ev("document.querySelector('[data-mode-key][aria-selected=true]')?.getAttribute('data-mode-key')"); await sleep(600); const dr = await press('Draft', 'mode-draft'), m2 = await ev("document.querySelector('[data-mode-key][aria-selected=true]')?.getAttribute('data-mode-key')");
    ok('B7 a Page\'s modes are found by their names and turned to; none is offered on a Board', !onB.offered && rev.offered && !!rev.lit && m1 === 'revise' && dr.offered && m2 === 'draft', { onB, rev, m1, dr, m2 });
    ok('B6 in the Storyboard only the squares that stand there are offered', !there.includes('line') && !sline.offered && scard.offered && scard.lit?.edge === 'card', { there, sline, scard });
    // on a Page: what a writer types in her own words opens the menu it stands in and lights it, and changes no word of hers
    for (const theme of ['machina', 'nomad']) {
      if (theme !== 'machina') await boot(theme); await open('pg'); const words0 = await ev("window.wrizoTestEntry?.('pg')?.text ?? document.querySelector('.forward-only-editor').innerText"), got = {};
      for (const [ask, id, sel] of [['new chapter', 'newsection', '[data-parts-new]'], ['title page', 'titlepage', '[data-special-pick="title"]'], ['make this bold', 'bold', '[data-tip^="Bold"]'], ['center', 'center', '[data-format-glyph="align-center"]'], ['header', 'headers', '[data-switch="headers"]']]) {
        await soft("!document.querySelector('.wz-lit-once')", 4000); const rows = await box(ask);
        if (rows.includes(id)) { await ev(`document.querySelector('[data-find-row="${id}"]').click(); null`); await soft("!!document.querySelector('.wz-lit-once')", 5000); } else await key('Escape');
        got[ask] = { first: rows.filter((r) => /^[a-z]/.test(r))[0], lit: await ev(`(() => { const e = document.querySelector('.wz-lit-once'); return !!e && e.matches(${J(sel)}) && e.getBoundingClientRect().width > 4; })()`) }; await sleep(300);
      }
      const words1 = await ev("window.wrizoTestEntry?.('pg')?.text ?? document.querySelector('.forward-only-editor').innerText"), parts = await ev("document.querySelectorAll('[data-part-row]').length");
      ok(`B8 [${theme}] on a Page "new chapter", "title page", "make this bold", "center" and "header" light their own button, and nothing is changed`, Object.values(got).every((x) => x.lit) && words1 === words0 && parts <= 1, { got, parts });
    }
  }, { needsMultiTouch: false });
} catch (e) { console.log(`FAIL  the run: ${String(e?.stack || e).slice(0, 400)}`); fails += 1; }
const pass = !fails && count === EXPECTED;
console.log(`\nFIND-BOARD-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
