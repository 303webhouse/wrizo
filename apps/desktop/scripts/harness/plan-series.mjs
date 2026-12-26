// THE PROJECT'S SERIES PLAN (FIX, Dec 9; step 4 slice S5; Nick, Dec 9, 1:38 pm: the home is the boardKind value `series-plan`; a book's heading row carries one mark naming its book; brief section 3.4; mockup B8).
// Machina only, behind ?plans=1. Red first.
//
// The series Plan is a Board of the kind Series Plan kept in a book of the Project. It shows in the switcher of every Page in the Project. A row's book is the mark on it or on the nearest row it sits under; an unmarked row is every book's.
//
// OFF  O1 switch off: no switcher; the Page shows its own Plan; the series Board is an ordinary Board of its book
// SHOW V1 on a Page of book one the switcher lists "Plans for this Page", then "From the Project" with the series Plan
//      V2 chosen: its name and "Project"; this book's rows and the unmarked ones are lit, the other book's are dimmed and its heading tagged "Other Book"; the foot line; the add field's hint
//      V3 a tick on this book's written row, "no Section" on its other row; nothing of either, and no Section door, on the other book's rows; no "no Section" on a heading or an unmarked row
//      V4 on a Page of book two the lighting is the other way round
//      V5 a Page of another Project is offered no series Plan
// ACT  T1 a row typed lands on the series Plan, with no mark
//      R1 a row's menu says which book it is for: "For The Dry Year" marks the Card, "For Every Book" takes the mark off
// FEED F1 Feedback counts only this book's rows with no Section
// OUT  E1 the export still names and carries the Page's first Plan; the Walk is not offered on the series Plan
// KIND K1 the series Board's chip says "Series Plan" and it opens in Outline
//      K2 a Plan Board in a book of a Project can be made the series Plan from its chip; a loose Board is not offered it
// ONLY M1 Arbor: the first Plan, no switcher
// SPEED L1 law L: the Plan does not re-render while she types
// MORE N1 (Fable, Dec 9, 4:03 pm) "A Book Not Made Yet": a heading so marked is another book's in every book
//      K3 a Page's first Plan made the series Plan is listed once, as the Project's
// ALL  Z1 every press was a real pointer on a control that is seen and reached
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-series.mjs
import { withHarness } from '../runtime-verify.mjs';
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const FOOT = 'This Plan belongs to the Project · it shows in every Page of Salt Crown · rows for this book are lit';

const ENTRIES = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const ENTRY = (id) => `(${ENTRIES}).find((x) => x.id === ${J(id)}) || null`;
const BOX = (id, boxId) => `((${ENTRY(id)})?.boxes || []).find((b) => b.id === ${J(boxId)}) || null`;
const META = (id) => `((${ENTRY(id)})?.boxes || []).find((b) => b.kind === 'board-meta' && !b.deletedAt) || null`;
const ROWS = `[...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')]`;
const SHOWN = `(() => { const name = (r) => { const n = r.querySelector('[data-plan-name]'); return (n && 'value' in n ? n.value : n?.textContent || '').trim(); }; const rows = ${ROWS};
  return { rows: rows.map(name), dim: rows.filter((r) => r.hasAttribute('data-plan-other')).map(name), tagged: rows.filter((r) => r.querySelector('[data-plan-other-book]')).map((r) => [name(r), r.querySelector('[data-plan-other-book]').textContent.trim()]),
    ticks: rows.filter((r) => r.querySelector('[data-plan-tick]')).map(name), nosec: rows.filter((r) => r.querySelector('[data-plan-nosec]')).map(name), doors: rows.filter((r) => r.querySelector('[data-plan-part]')).map(name),
    switcher: (document.querySelector('[data-plan-switcher] [data-plan-switch-name]')?.textContent || '').trim() || null, where: (document.querySelector('[data-plan-switcher] [data-plan-switch-where]')?.textContent || '').trim(),
    foot: (document.querySelector('[data-plan-count]')?.textContent || '').trim(), hint: document.querySelector('[data-plan-add]')?.getAttribute('placeholder') ?? null, walk: !!document.querySelector('[data-plan-walk]') }; })()`;
const CHIP = "(() => { const c = document.querySelector('[data-board-kind-chip]'); return c ? { kind: c.getAttribute('data-kind'), word: (c.textContent || '').trim() } : null; })()";
const VIEW = "document.querySelector('.show-as-btn[aria-pressed=\"true\"]')?.getAttribute('data-view') ?? null";

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  const ids = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Salt Crown').id;
    const tide = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const dry = W.wrizoCreateBinder('The Dry Year', 'book', drawer).id;
    const other = W.wrizoCreateBinder('Elsewhere', 'book', W.wrizoCreateDrawer('Another').id).id;
    const part = (doc, name, text) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text }); P.renamePart(id, name); return id; };
    const one = part(tide, 'Chapter 1', 'one two three'), two = part(tide, 'Chapter 2', 'four five six'), dryOne = part(dry, 'Wells', 'seven'), out = part(other, 'Away', 'eight');
    const at = '2026-04-01T00:00:00.000Z';
    const row = (id, text, seq, extra) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.1, w: 0.3, h: 0.08, z: seq + 1, text, seq, ...(extra || {}) });
    const meta = (id, boardKind) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind });
    const board = (id, name, projectId, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at, source: 'page', origin: projectId ? null : 'loose', projectId, pageType: 'board', boxes });
    board('ss-series', 'Salt Crown · Series Plan', tide, [meta('sm', 'series-plan'),
      row('h1', 'Book One', 0, { planBook: tide }), row('a', 'The crown is found', 1, { parentId: 'h1' }), row('b', 'Ilse learns', 2, { parentId: 'h1' }),
      row('h2', 'Book Two', 3, { planBook: dry }), row('c', 'The wells fail', 4, { parentId: 'h2' }),
      row('h3', 'Threads', 5), row('t', 'Who rings the bell', 6, { parentId: 'h3' })]);
    W.wrizoAddPageLink('ss-series', { aBoxId: 'a', bEntryId: two });
    board('ss-own', 'Three Acts', null, [row('o1', 'Own row', 0)]);
    W.wrizoPairing.pair('ss-own', one);
    board('ss-spare', 'A spare Plan', tide, [meta('pm', 'plan'), row('p1', 'P', 0)]);
    board('ss-loose', 'A loose Plan', null, [meta('lm', 'plan'), row('l1', 'L', 0)]);
    board('ss-first', 'Her first Plan, kept in the book', tide, [row('f1', 'F', 0)]);
    W.wrizoPairing.pair('ss-first', two);
    W.wrizoFlushNow();
    return { drawer, tide, dry, one, two, dryOne, out };
  })()`);

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const load = async (id, { plans = null, theme = 'machina' } = {}) => {
    await app.evalJs(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}&flux3=0&workshop=1${plans === null ? '' : `&plans=${plans}`}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') || !!document.querySelector('.show-as-btn')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
  };
  // (menus of Dec 25: the right menu opens by its tab at the Page's edge; the old handle is not drawn. A press on the tab that is open would shut it, so it is pressed only when needed)
  const side = async (tab) => { if (!(await app.evalJs(`document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && document.getElementById('wz-tutor-tab-${tab}')?.getAttribute('aria-selected') === 'true'`))) await press(`#wz-tutor-tab-${tab}`, 800); };
  const planTab = async () => {
    await side('plan');
    await wait("!!document.querySelector('[data-back-plan]')");
    await sleep(400);
  };
  const open = async (id, o) => { await load(id, o); await planTab(); };
  const choose = async (boardId) => { await press('[data-plan-switcher]', 400); await press(`[data-plan-choice="${boardId}"]`, 700); };
  // a row's three dots, then the menu's line with these words
  const rowMenu = async (boxId, words) => {
    await press(`[data-row-more="${boxId}"]`, 500);
    const found = await app.evalJs(`(() => { const b = [...document.querySelectorAll('.wz-ctx-item')].find((x) => (x.textContent || '').trim() === ${J(words)}); if (!b) return false; b.setAttribute('data-ps-item', ''); return true; })()`);
    if (found) await press('[data-ps-item]', 700);
    else await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    return found;
  };

  // ---------------------------------------------------------------- OFF
  await open(ids.one, { plans: '0' });
  const off = { shown: await app.evalJs(SHOWN), paired: await app.evalJs("window.wrizoPairing.isPaired('ss-series')") };
  ok('O1: switch OFF - no switcher, the Page shows its own Plan, and the series Board is no Page\'s Plan', J(off.shown.rows) === J(['Own row']) && !off.shown.switcher && off.paired === false, J(off));

  // ---------------------------------------------------------------- SHOW
  await open(ids.one, { plans: '1' });
  await press('[data-plan-switcher]', 500);
  const menu = await app.evalJs(`(() => { const m = document.querySelector('[data-plan-switch-menu]'); if (!m) return null; const ids = (s) => [...m.querySelectorAll(s)].map((i) => i.getAttribute('data-plan-choice'));
    return { head: (m.querySelector('[data-plan-switch-head]')?.textContent || '').trim(), from: (m.querySelector('[data-plan-switch-project-head]')?.textContent || '').trim(), mine: ids('[data-plan-choice]:not([data-plan-project])'), project: ids('[data-plan-choice][data-plan-project]') }; })()`);
  // PARKED (Fable, Dec 25: a Plan is the Page's, not a Section's, so the other Section's is listed too), the old line verbatim:
  // ok('V1: the switcher lists this Page\'s Plans, then "From the Project" with the series Plan', !!menu && menu.head === 'Plans for this Page' && menu.from === 'From the Project' && J(menu.mine) === J(['ss-own']) && J(menu.project) === J(['ss-series']), J(menu));
  ok('V1: the switcher lists this Page\'s Plans, each Section\'s in turn, then "From the Project" with the series Plan', !!menu && menu.head === 'Plans for this Page' && menu.from === 'From the Project' && J(menu.mine) === J(['ss-own', 'ss-first']) && J(menu.project) === J(['ss-series']), J(menu));
  await press('[data-plan-choice="ss-series"]', 800);
  const v = await app.evalJs(SHOWN);
  const ALL = ['Book One', 'The crown is found', 'Ilse learns', 'Book Two', 'The wells fail', 'Threads', 'Who rings the bell'];
  ok('V2: its name and "Project"; book two\'s rows are dimmed and its heading tagged "Other Book", the rest lit; the foot line and the add hint',
    v.switcher === 'Salt Crown · Series Plan' && v.where === 'Project' && J(v.rows) === J(ALL) && J(v.dim) === J(['Book Two', 'The wells fail']) && J(v.tagged) === J([['Book Two', 'Other Book']]) && v.foot === FOOT && v.hint === 'Type a series row', J(v));
  //> PARKED (SCRIPT, Dec 23; Fable 3:47 pm: a Page's Plan has the drawn head and folds, and "no Section" goes from every row):
  //> ok('V3: a tick on the written row of this book and "no Section" on its other; no tick, mark or Section door on the other book\'s rows; no "no Section" on a heading or an unmarked row',
  //> J(v.ticks) === J(['The crown is found']) && J(v.nosec) === J(['Ilse learns']) && !v.doors.includes('Book Two') && !v.doors.includes('The wells fail'), J({ ticks: v.ticks, nosec: v.nosec, doors: v.doors }));
  ok('V3 [successor, Fable Dec 23]: a tick on the written row of this book; no row says "no Section"; no tick, mark or Section door on the other book\'s rows',
    J(v.ticks) === J(['The crown is found']) && J(v.nosec) === J([]) && !v.doors.includes('Book Two') && !v.doors.includes('The wells fail'), J({ ticks: v.ticks, nosec: v.nosec, doors: v.doors }));

  await open(ids.dryOne);
  if ((await app.evalJs(SHOWN)).switcher !== 'Salt Crown · Series Plan') await choose('ss-series');
  const w = await app.evalJs(SHOWN);
  ok('V4: on a Page of book two the lighting is the other way round', w.where === 'Project' && J(w.dim) === J(['Book One', 'The crown is found', 'Ilse learns']) && J(w.tagged) === J([['Book One', 'Other Book']]), J(w));

  await open(ids.out);
  const away = await app.evalJs(SHOWN);
  ok('V5: a Page of another Project is offered no series Plan', !away.switcher && !away.rows.includes('Book One'), J(away));

  // ---------------------------------------------------------------- ACT
  await open(ids.one);
  await choose('ss-series');
  await press('[data-plan-add]', 200);
  await app.cdp('Input.insertText', { text: 'A late thread' });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(700);
  const typed = await app.evalJs(`((${ENTRY('ss-series')})?.boxes || []).find((b) => (b.text || '').startsWith('A late thread')) || null`);
  ok('T1: a row typed lands on the series Plan, with no mark', !!typed && !('planBook' in typed), J(typed));

  const did1 = await rowMenu('t', 'For The Dry Year');
  const m1 = { box: await app.evalJs(BOX('ss-series', 't')), shown: await app.evalJs(SHOWN) };
  const did2 = await rowMenu('t', 'For Every Book');
  const m2 = { box: await app.evalJs(BOX('ss-series', 't')), shown: await app.evalJs(SHOWN) };
  ok('R1: "For The Dry Year" marks the row and dims it here; "For Every Book" takes the mark off and lights it',
    did1 && did2 && m1.box?.planBook === ids.dry && m1.shown.dim.includes('Who rings the bell') && !!m2.box && !('planBook' in m2.box) && !m2.shown.dim.includes('Who rings the bell'), J({ did1, did2, a: m1.box, b: m2.box }));

  // a heading for a book she has not made yet (Fable, Dec 9, 4:03 pm): its rows are another book's in every book
  const did3 = await rowMenu('h3', 'A Book Not Made Yet');
  const n1 = { box: await app.evalJs(BOX('ss-series', 'h3')), shown: await app.evalJs(SHOWN) };
  await open(ids.dryOne);
  if ((await app.evalJs(SHOWN)).switcher !== 'Salt Crown · Series Plan') await choose('ss-series');
  const n2 = await app.evalJs(SHOWN);
  await open(ids.one);
  await choose('ss-series');
  const did4 = await rowMenu('h3', 'For Every Book');
  const n3 = await app.evalJs(SHOWN);
  const threads = ['Threads', 'Who rings the bell'];
  ok('N1: "A Book Not Made Yet" marks a heading; its rows are dimmed and the heading tagged "Other Book" in this book and the next; "For Every Book" lights them again',
    did3 && did4 && n1.box?.planBook === 'not-made' && threads.every((x) => n1.shown.dim.includes(x) && n2.dim.includes(x) && !n3.dim.includes(x)) && [n1.shown, n2].every((s) => s.tagged.some((x) => x[0] === 'Threads' && x[1] === 'Other Book') && !s.nosec.includes('Who rings the bell')),
    J({ did3, did4, box: n1.box, a: n1.shown.dim, b: n2.dim, tagged: n1.shown.tagged, c: n3.dim }));

  // ---------------------------------------------------------------- FEED, OUT
  await press('.reorg-top .desk-mode-tab[data-mode-key="workshop"]', 900);
  if (await app.evalJs("!!document.querySelector('[data-workshop-close]')")) await press('[data-workshop-close]', 900);
  await side('tutor');
  // (the counts stand under Checks at the menu's foot since the menus of Dec 25)
  if (await app.evalJs("!!document.querySelector('[data-fb-foot=\"checks\"] > button[aria-expanded=\"false\"]')")) await press('[data-fb-foot="checks"] > button', 700);
  const f1 = await app.evalJs("(() => (document.querySelector('[data-ws-count=\"planRows\"]')?.textContent || '').trim())()");
  ok('F1: Feedback counts only this book\'s rows with no Section (one: "Ilse learns")', /^1 Plan row/.test(f1), J(f1));

  await open(ids.one);
  await choose('ss-series');
  const walkOn = (await app.evalJs(SHOWN)).walk;
  await press('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 1200);
  await planTab();
  const e1 = await app.evalJs("(() => { const l = document.querySelector('[data-plan-include]'); return l ? { line: (l.textContent || '').trim(), off: !!l.querySelector('input')?.disabled } : null; })()");
  // PARKED (POLISH, Dec 10; the NAME is "Plan": the export's tick reads "Include Plan in what goes out", cleared in fe5435ee5; this check arrived with train L67). The former, verbatim:
  //>ok('E1: the export still names the Page\'s first Plan; the Walk is not offered on the series Plan', !walkOn && e1?.line === 'Include the Plan in what goes out: Three Acts' && e1.off === false, J({ walkOn, e1 }));
  ok('E1 [successor]: the export still names the Page\'s first Plan; the Walk is not offered on the series Plan', !walkOn && e1?.line === 'Include Plan in what goes out: Three Acts' && e1.off === false, J({ walkOn, e1 }));

  // ---------------------------------------------------------------- SPEED, ONLY
  await open(ids.one);
  await choose('ss-series');
  const r0 = await app.evalJs('window.wrizoPlanRenders()');
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); })()");
  for (const ch of 'she writes on and the plan sleeps') { await app.typeKeys(ch); await sleep(30); }
  await sleep(900);
  const r1 = await app.evalJs('window.wrizoPlanRenders()');
  ok('L1: law L - the Plan does not re-render while she types, with the series Plan showing', r0 === r1 && r0 > 0, J({ r0, r1 }));

  await open(ids.one, { theme: 'plateau' });
  const arbor = await app.evalJs(SHOWN);
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor draws the Project's Plan with its switcher, as Machina does). The former line, verbatim:
  //>ok('M1: Arbor draws the first Plan, with no switcher', J(arbor.rows) === J(['Own row']) && !arbor.switcher, J(arbor));
  ok('M1 [successor]: Arbor draws the series Plan with its switcher, as Machina does (Dec 17)', arbor.rows.includes('Book One') && arbor.rows.includes('Threads') && /Series Plan/.test(arbor.switcher || ''), J(arbor));

  // ---------------------------------------------------------------- KIND
  // PARKED (menus of Dec 25: the Board's kind chip left the bar; "Series Plan" is a toggle under More, [data-board-series], aria-pressed). The former K1 to K3, verbatim:
  //>await load('ss-series');
  //>const k1 = { chip: await app.evalJs(CHIP), view: await app.evalJs(VIEW) };
  //>ok('K1: the series Board\'s chip says "Series Plan" and it opens in Outline', k1.chip?.kind === 'series-plan' && /series plan/i.test(k1.chip.word) && k1.view === 'outline', J(k1));
  //>const kinds = "[...document.querySelectorAll('[data-board-kind-menu] [data-kind-item]')].map((i) => i.getAttribute('data-kind-item'))";
  //>await load('ss-loose');
  //>await press('[data-board-kind-chip]', 500);
  //>const loose = await app.evalJs(kinds);
  //>await load('ss-spare');
  //>await press('[data-board-kind-chip]', 500);
  //>const offered = await app.evalJs(kinds);
  //>await press('[data-kind-item="series-plan"]', 2800);
  //>const made = await app.evalJs(META('ss-spare'));
  //>ok('K2: a Plan Board in a book of a Project can be made the series Plan from its chip; a loose Board is not offered it',
  //>  loose.length === 6 && !loose.includes('series-plan') && offered.length === 7 && offered[6] === 'series-plan' && made?.boardKind === 'series-plan', J({ loose, offered, made }));

  //>// a Page's own first Plan, made the series Plan, is listed once: as the Project's
  //>await load('ss-first');
  //>const first = { chip: await app.evalJs(CHIP) };
  //>await press('[data-board-kind-chip]', 500);
  //>first.items = await app.evalJs(kinds);
  //>await press('[data-kind-item="series-plan"]', 2800);
  //>await open(ids.two);
  //>await press('[data-plan-switcher]', 500);
  //>first.listed = await app.evalJs(`[...document.querySelectorAll('[data-plan-switch-menu] [data-plan-choice="ss-first"]')].map((i) => i.hasAttribute('data-plan-project'))`);
  //>ok('K3: a Page\'s first Plan kept in a book reads "Plan" and offers "Series Plan"; once made it is listed once, under the Project',
  //>  first.chip?.kind === 'plan' && first.items.includes('series-plan') && !first.items.includes('blank') && J(first.listed) === J([true]), J(first));

  const more = async () => { await press('[data-board-more]', 500); return app.evalJs("(() => { const b = document.querySelector('[data-board-series]'); const v = document.querySelector('.show-as-btn[data-view][aria-pressed=\"true\"]'); return { offered: !!b, pressed: b ? b.getAttribute('aria-pressed') : null, word: b ? b.textContent.trim() : null, view: v ? v.getAttribute('data-view') : null }; })()"); };
  await load('ss-series');
  const k1 = await more();
  ok('K1 [successor]: the series Board has "Series Plan" on under More, and it opens in Outline', k1.offered && k1.pressed === 'true' && /series plan/i.test(k1.word) && k1.view === 'outline', J(k1));
  await load('ss-loose');
  const loose = await more();
  await load('ss-spare');
  const spare = await more();
  if (spare.offered) await press('[data-board-series]', 2800);
  const made = await app.evalJs(META('ss-spare'));
  ok('K2 [successor]: a Plan Board in a book of a Project can be made the series Plan from More; a loose Board is not offered it',
    !loose.offered && spare.offered && spare.pressed === 'false' && made?.boardKind === 'series-plan', J({ loose, spare, made }));

  // a Page's own first Plan, made the series Plan, is listed once: as the Project's
  await load('ss-first');
  const first = await more();
  if (first.offered) await press('[data-board-series]', 2800);
  await open(ids.two);
  await press('[data-plan-switcher]', 500);
  first.listed = await app.evalJs(`[...document.querySelectorAll('[data-plan-switch-menu] [data-plan-choice="ss-first"]')].map((i) => i.hasAttribute('data-plan-project'))`);
  ok('K3 [successor]: a Page\'s first Plan kept in a book offers "Series Plan" under More; once made it is listed once, under the Project',
    first.offered && first.pressed === 'false' && J(first.listed) === J([true]), J(first));

  ok('Z1: every press was a real pointer on a control that is seen and reached', unreached.length === 0, J(unreached.slice(0, 8)));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`PLAN-SERIES VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
