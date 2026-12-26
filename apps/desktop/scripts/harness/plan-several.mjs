// MORE THAN ONE PLAN (FIX, Dec 9; step 4 slice S2; Nick, Dec 9: yes; brief plans-kinds-build-brief-dec7.md section 3; mockup B4). Machina only, behind ?plans=1. Red first.
//
// A Page's Plans: the first (planBoardId), then every Board of the kind Plan joined to the Page whole entry to whole entry. Nothing new is saved. Which Plan is showing is this device's choice.
//
// KNOW K1 isPairedPlanBoard / getPairedPageId know every Plan of the Page, joined from either end; none of them is on the Shelf (the phone's filters read these, MOBILE-B's finding)
//      K2 a Board of another kind joined to the Page, a Plan Board joined to nothing, and a join at a Card are NOT its Plans
// OFF  O1 switch off: the Plan tab shows the first Plan, with no switcher and no "New Plan"
// ONE  S1 a Page with one Plan: no switcher; "New Plan" is there
// NEW  S2 "New Plan": a new Board of the kind Plan, named "Plan 2", joined to the Page; it is showing; the Page's planBoardId is as it was; the switcher appears
//      S3 a row typed now lands on the new Plan, not the first
// SHOW S4 the switcher lists "Plans for this Page" with the one showing marked, and New Plan; choosing the first shows its rows and ticks; the foot says it reads the Plan showing
//      S5 the choice is this device's: it holds across a load, and nothing of it is on the Page
//      S6 a Preset and From My Sections land on the Plan showing
// FEED F1 Feedback's count (Workshop) follows the Plan showing
// OUT  E1 the export stays on the first Plan and its line names it; the Walk is offered on the first Plan only
// SRC  X1 Sources lists no Plan of this Page as a Board
// ONLY M1 Arbor: no switcher, the first Plan
// SPEED L1 law L: the Plan does not re-render while she types
// ALL  Z1 every press was a real pointer on a control that is seen and reached
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-several.mjs
import { withHarness } from '../runtime-verify.mjs';
const { menuAt, openFoot } = await import('../menu-at.mjs');
import { presser } from './visual-ink/press.mjs';

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);

const ENTRIES = "(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); })()";
const ENTRY = (id) => `(${ENTRIES}).find((x) => x.id === ${J(id)}) || null`;
const ROWTEXT = (id) => `((${ENTRY(id)})?.boxes || []).filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => (b.text || '').split('\\n')[0])`;
// SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
//> walkAt: ((w) => !w ? null : w.closest('[data-plan-presets-menu]') ? 'presets' : w.closest('[data-plan-board]') ? 'card' : 'elsewhere')(document.querySelector('[data-plan-walk]')) }))()`;
const SHOWN = `(() => ({ rows: [...document.querySelectorAll('[data-back-plan] > .wz-back-plan-list > [data-plan-row]')].map((r) => { const n = r.querySelector('[data-plan-name]'); return (n && 'value' in n ? n.value : n?.textContent || '').trim(); }),
  ticks: document.querySelectorAll('[data-back-plan] [data-plan-tick]').length, count: (document.querySelector('[data-plan-count]')?.textContent || '').trim(),
  switcher: (document.querySelector('[data-plan-switcher] [data-plan-switch-name]')?.textContent || '').trim() || null, where: (document.querySelector('[data-plan-switcher] [data-plan-switch-where]')?.textContent || '').trim(),
  neu: !!document.querySelector('[data-plan-new]'), walk: !!document.querySelector('[data-plan-walk]'),
  walkAt: ((w) => !w ? null : w.closest('[data-plan-presets-menu]') ? 'presets' : w.closest('#wz-tutor-tools') ? 'head' : w.closest('[data-plan-board]') ? 'card' : 'elsewhere')(document.querySelector('[data-plan-walk]')) }))()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wz.sources.open', JSON.stringify(['boards','cards','documents','images','linked'])); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  const ids = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Plans drawer').id;
    const doc = W.wrizoCreateBinder('The Doc', 'book', drawer).id;
    const names = ['Chapter 1', 'Chapter 2', 'Chapter 3'], texts = ['one two three', 'four five six', ''];
    const parts = names.map((n, i) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: texts[i] }); P.renamePart(id, n); return id; });
    const at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    const meta = (id, boardKind) => ({ id, kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind });
    const board = (id, name, n, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at(n), source: 'page', origin: 'loose', pageType: 'board', boxes });
    board('ps-one', 'Three Acts', 1, [row('r1', 'The Ordinary Tide', 0), row('r2', 'The Stone Road', 1), row('r3', 'The Warden', 2)]);
    W.wrizoPairing.pair('ps-one', parts[0]);
    W.wrizoAddPageLink('ps-one', { aBoxId: 'r1', bEntryId: parts[1] });
    board('ps-ctrl', 'A world beside', 2, [meta('mx', 'world'), row('x1', 'X', 0)]);   // the control for X1: a joined Board that is not a Plan is listed
    W.wrizoAddPageLink(parts[0], { bEntryId: 'ps-ctrl' });
    // a Page with one Plan, a Page whose other Plans the app is to know, and the things that are not Plans
    W.wrizoCreateJournalPage({ id: 'ps-solo', text: 'A loose page', createdAt: at(2), source: 'page', origin: 'loose' });
    board('ps-solo-plan', 'Solo', 2, [row('s1', 'Only row', 0)]);
    W.wrizoPairing.pair('ps-solo-plan', 'ps-solo');
    W.wrizoCreateJournalPage({ id: 'ps-many', text: 'A page with three Plans', createdAt: at(3), source: 'page', origin: 'loose' });
    board('ps-many-a', 'First', 3, [row('a1', 'A', 0)]);
    W.wrizoPairing.pair('ps-many-a', 'ps-many');
    board('ps-many-b', 'Second', 4, [meta('mb', 'plan'), row('b1', 'B', 0)]);
    board('ps-many-c', 'Third', 5, [meta('mc', 'plan'), row('c1', 'C', 0)]);
    W.wrizoAddPageLink('ps-many', { bEntryId: 'ps-many-b' });
    W.wrizoAddPageLink('ps-many-c', { bEntryId: 'ps-many' });
    board('ps-world', 'A world', 6, [meta('mw', 'world'), row('w1', 'W', 0)]);
    W.wrizoAddPageLink('ps-many', { bEntryId: 'ps-world' });
    board('ps-alone', 'A Plan nobody joined', 7, [meta('ma', 'plan'), row('l1', 'L', 0)]);
    board('ps-bycard', 'Joined at a Card', 8, [meta('mk', 'plan'), row('k1', 'K', 0)]);
    W.wrizoAddPageLink('ps-bycard', { aBoxId: 'k1', bEntryId: 'ps-many' });
    W.wrizoFlushNow();
    return { drawer, doc, parts };
  })()`);
  const page = ids.parts[0];

  const { press, unreached } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  // a Page open, the Back menu's Plan tab showing; `plans` is the switch asked at load
  const open = async (id, { plans = null, theme = 'machina', mode = 'drafting' } = {}) => {
    await app.evalJs(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${id}', ${J(mode)}); window.wrizoFlushNow && window.wrizoFlushNow()`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1${theme === 'plateau' ? '' : '&arbor2=0'}&flux3=0&workshop=1${plans === null ? '' : `&plans=${plans}`}#/page/${id}')`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    await planTab();
  };
  const planTab = async () => {
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> await press('#wz-tutor-tab-plan', 400);
    await menuAt(app, 'right', 'plan'); await sleep(400);
    await wait("!!document.querySelector('[data-back-plan]')");
    await sleep(400);
  };
  const typeRow = async (text) => {
    await press('[data-plan-add]', 200);
    await app.cdp('Input.insertText', { text });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(600);
  };
  const choose = async (boardId) => { await press('[data-plan-switcher]', 400); await press(`[data-plan-choice="${boardId}"]`, 700); };

  // ---------------------------------------------------------------- KNOW
  await open('ps-solo', { plans: '1' });
  const know = await app.evalJs(`(() => { const P = window.wrizoPairing; const one = (id) => [P.isPaired(id), P.pairedPageId(id)]; const shelf = window.wrizoDerived.shelf();
    return { a: one('ps-many-a'), b: one('ps-many-b'), c: one('ps-many-c'), world: one('ps-world'), alone: one('ps-alone'), bycard: one('ps-bycard'), shelf: ['ps-many-a', 'ps-many-b', 'ps-many-c', 'ps-world', 'ps-alone'].filter((id) => shelf.includes(id)), first: P.planBoardId('ps-many') }; })()`);
  ok('K1: every Plan of a Page is known as its Plan, joined from either end, and none is on the Shelf; the first is still the first',
    J(know.a) === J([true, 'ps-many']) && J(know.b) === J([true, 'ps-many']) && J(know.c) === J([true, 'ps-many']) && !know.shelf.some((id) => id.startsWith('ps-many')) && know.first === 'ps-many-a', J(know));
  ok('K2: a World joined to the Page, a Plan Board joined to nothing and one joined at a Card are not its Plans',
    J(know.world) === J([false, null]) && J(know.alone) === J([false, null]) && J(know.bycard) === J([false, null]), J(know));

  // ---------------------------------------------------------------- OFF
  await open('ps-many', { plans: '0' });
  const off = await app.evalJs(SHOWN);
  ok('O1: switch OFF - the Plan tab shows the first Plan, with no switcher and no "New Plan"', J(off.rows) === J(['A']) && !off.switcher && !off.neu && off.walkAt === 'card', J(off));

  // ---------------------------------------------------------------- ONE, NEW
  await open(page, { plans: '1' });
  const s1 = await app.evalJs(SHOWN);
  // SUPERSEDED (Fable, Dec 24; SCRIPT's drawn Plan for a Page, my order of Dec 23, 3:47 pm): the Walk stands with the Plan's own tools in its head, where a script's always stood, no longer inside the Presets row. The line as it stood, verbatim:
  //>ok('S1: a Page with one Plan - no switcher, "New Plan" is there, the Walk beside Presets', !s1.switcher && s1.neu && s1.rows.length === 3 && s1.walkAt === 'presets', J(s1));
  // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
  //> ok('S1 [Dec 24 successor]: a Page with one Plan - no switcher, "New Plan" is there, the Walk in the Plan\'s head', !s1.switcher && s1.neu && s1.rows.length === 3 && s1.walkAt === 'card', J(s1));
  ok('S1 [Dec 25 successor]: a Page with one Plan - no switcher, "New Plan" is there, the Walk in the Plan\'s head', !s1.switcher && s1.neu && s1.rows.length === 3 && s1.walkAt === 'head', J(s1));
  const entries0 = await app.evalJs(`(${ENTRIES}).length`);
  await press('[data-plan-new]', 900);
  const made = await app.evalJs(`(() => { const all = ${ENTRIES}; const b = all.find((e) => e.pageType === 'board' && e.text === 'Plan 2'); if (!b) return null; const p = all.find((e) => e.id === ${J(page)});
    return { id: b.id, kind: (b.boxes || []).find((x) => x.kind === 'board-meta')?.boardKind ?? null, joined: (p.pageLinks || []).filter((l) => !l.deletedAt && !l.aBoxId && !l.bBoxId).map((l) => l.bEntryId).includes(b.id), first: p.planBoardId, entries: all.length }; })()`);
  const s2 = await app.evalJs(SHOWN);
  ok('S2: "New Plan" makes a Board of the kind Plan named "Plan 2", joined to the Page, and shows it; planBoardId is as it was; the switcher appears',
    !!made && made.kind === 'plan' && made.joined && made.first === 'ps-one' && made.entries === entries0 + 1 && s2.switcher === 'Plan 2' && s2.where === 'This Page' && s2.rows.length === 0, J({ made, s2, entries0 }));
  const second = made?.id ?? 'none';
  await typeRow('Her arc begins');
  const s3 = { shown: await app.evalJs(SHOWN), second: await app.evalJs(ROWTEXT(second)), first: await app.evalJs(ROWTEXT('ps-one')) };
  ok('S3: a row typed now lands on the new Plan, not the first', J(s3.shown.rows) === J(['Her arc begins']) && J(s3.second) === J(['Her arc begins']) && s3.first.length === 3, J(s3));

  // ---------------------------------------------------------------- SHOWING
  await press('[data-plan-switcher]', 500);
  const menu = await app.evalJs(`(() => { const m = document.querySelector('[data-plan-switch-menu]'); if (!m) return null; return { head: (m.querySelector('[data-plan-switch-head]')?.textContent || '').trim(), items: [...m.querySelectorAll('[data-plan-choice]')].map((i) => [(i.textContent || '').replace('✓', '').trim(), i.getAttribute('aria-checked')]), neu: (m.querySelector('[data-plan-menu-new]')?.textContent || '').replace('+', '').trim() }; })()`);
  await press('[data-plan-choice="ps-one"]', 700);
  const s4 = await app.evalJs(SHOWN);
  ok('S4: the switcher lists this Page\'s Plans with the one showing marked, and New Plan; the first shows its rows and its tick; the foot says it reads the Plan showing',
    !!menu && menu.head === 'Plans for this Page' && J(menu.items) === J([['Three Acts', 'false'], ['Plan 2', 'true']]) && menu.neu === 'New Plan'
    && s4.switcher === 'Three Acts' && J(s4.rows) === J(['The Ordinary Tide', 'The Stone Road', 'The Warden']) && s4.ticks === 1 && s4.count === '1 of 3 rows have Sections · ticks and Feedback read the Plan showing', J({ menu, s4 }));
  await choose(second);
  const pageBefore = await app.evalJs(ENTRY(page));
  await open(page);
  const s5 = { shown: await app.evalJs(SHOWN), same: J(await app.evalJs(ENTRY(page))) === J(pageBefore), onPage: J(pageBefore).includes(second) && !(pageBefore.pageLinks || []).some((l) => l.bEntryId === second) };
  ok('S5: the choice is this device\'s - it holds across a load, and nothing of it is saved on the Page', s5.shown.switcher === 'Plan 2' && J(s5.shown.rows) === J(['Her arc begins']) && s5.same && !s5.onPage, J(s5));

  const firstBefore = await app.evalJs(ROWTEXT('ps-one'));
  await press('[data-plan-presets]', 500);
  const preset = await app.evalJs("document.querySelector('[data-plan-preset]')?.getAttribute('data-plan-preset') ?? null");
  if (preset) await press(`[data-plan-preset="${preset}"]`, 900);
  // S3 (Fable, Dec 9): this Plan has a row of hers, so the preset now asks first (plan-meets.mjs). She answers "Add to This Plan"; what S6 holds is unchanged
  await press('[data-meet="add"]', 200);
  await press('[data-meet-go]', 900);
  const afterPreset = await app.evalJs(ROWTEXT(second));
  await press('[data-plan-presets]', 500);
  await press('[data-plan-from-sections]', 700);
  await press('[data-plan-sections-make]', 900);
  const s6 = { preset, grew: afterPreset.length, after: await app.evalJs(ROWTEXT(second)), first: await app.evalJs(ROWTEXT('ps-one')) };
  ok('S6: a Preset and From My Sections land on the Plan showing', afterPreset.length > 1 && s6.after.length === afterPreset.length + 3 && J(s6.first) === J(firstBefore), J(s6));

  // ---------------------------------------------------------------- FEEDBACK
  const feedbackCount = async () => {
    await press('.reorg-top .desk-mode-tab[data-mode-key="workshop"]', 900);
    if (await app.evalJs("!!document.querySelector('[data-workshop-close]')")) await press('[data-workshop-close]', 900);
    // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> await press('#wz-tutor-tab-tutor', 800);
    await menuAt(app, 'right', 'tutor'); await sleep(800);
    await openFoot(app, ['checks']);   // (the counts stand under Checks since the menus of Dec 25)
    return app.evalJs("(() => (document.querySelector('[data-ws-count=\"planRows\"]')?.textContent || '').trim())()");
  };
  await open(page);
  const f2 = await feedbackCount();
  await planTab(); await choose('ps-one');
  const f1 = await feedbackCount();
  const wantSecond = `${s6.after.length - 3} Plan rows with no Section`;
  ok('F1: Feedback\'s count follows the Plan showing', f1 === '2 Plan rows with no Section' && f2 === wantSecond, J({ f1, f2, wantSecond }));

  // ---------------------------------------------------------------- OUT
  await open(page);
  const w1 = await app.evalJs(SHOWN);
  // SUPERSEDED (Fable, Dec 24, as S1): the Walk stood at the right of Presets; in the drawn head Presets comes after it, on its line, or on the next where a small screen's menu also holds the switcher of several Plans. The line as it stood, verbatim:
  //>w1.seen = await app.evalJs("(() => { const b = document.querySelector('[data-plan-walk]'); if (!b) return false; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const p = document.querySelector('[data-plan-presets]').getBoundingClientRect(); return !!hit && b.contains(hit) && r.left >= p.right && r.top < p.bottom && r.bottom > p.top; })()");
  w1.seen = await app.evalJs("(() => { const b = document.querySelector('[data-plan-walk]'); if (!b) return false; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const p = document.querySelector('[data-plan-presets]').getBoundingClientRect(); return !!hit && b.contains(hit) && ((r.right <= p.left && r.top < p.bottom && r.bottom > p.top) || p.top >= r.bottom); })()");
  await choose(second);
  const w2 = await app.evalJs(SHOWN);
  await press('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 1200);
  await planTab();
  const e1 = await app.evalJs("(() => { const l = document.querySelector('[data-plan-include]'); return l ? { line: (l.textContent || '').trim(), off: !!l.querySelector('input')?.disabled } : null; })()");
  // PARKED (POLISH, Dec 10; the NAME is "Plan": the export's tick reads "Include Plan in what goes out", cleared in fe5435ee5; this check arrived with train L67). The former, verbatim:
  //>ok('E1: the export\'s line names the first Plan while another is showing; the Walk is offered on the first Plan only, on one line with Presets',
  //>  w1.switcher === 'Three Acts' && w1.walkAt === 'presets' && w1.seen && w2.switcher === 'Plan 2' && !w2.walk && e1?.line === 'Include the Plan in what goes out: Three Acts' && e1.off === false, J({ w1, w2, e1 }));
  // SUPERSEDED (Fable, Dec 24, as S1). As it stood, verbatim:
  //>ok('E1 [successor]: the export\'s line names the first Plan while another is showing; the Walk is offered on the first Plan only, on one line with Presets',
  //>  w1.switcher === 'Three Acts' && w1.walkAt === 'presets' && w1.seen && w2.switcher === 'Plan 2' && !w2.walk && e1?.line === 'Include Plan in what goes out: Three Acts' && e1.off === false, J({ w1, w2, e1 }));
  ok('E1 [Dec 24 successor]: the export\'s line names the first Plan while another is showing; the Walk is offered on the first Plan only, can be pressed, and Presets comes after it',
    // SUPERSEDED (PRESETS-B, Dec 25: the Plan's small tools stand in the menu's head beside the × (Fable, Dec 25, 4:19 am)). As it stood:
    //> w1.switcher === 'Three Acts' && w1.walkAt === 'card' && w1.seen && w2.switcher === 'Plan 2' && !w2.walk && e1?.line === 'Include Plan in what goes out: Three Acts' && e1.off === false, J({ w1, w2, e1 }));
    w1.switcher === 'Three Acts' && w1.walkAt === 'head' && w1.seen && w2.switcher === 'Plan 2' && !w2.walk && e1?.line === 'Include Plan in what goes out: Three Acts' && e1.off === false, J({ w1, w2, e1 }));

  // ---------------------------------------------------------------- SOURCES
  await open(page);
  // SUPERSEDED (PRESETS-B, Dec 25: the handle is gone since the Edge; scripts/menu-at.mjs opens the menu at its tab as a hand does). As it stood:
  //> await press('#wz-tutor-tab-links', 700);
  await menuAt(app, 'right', 'links'); await sleep(700);
  const boards = await app.evalJs("[...document.querySelectorAll('[data-sources] [data-back-board]')].map((r) => r.getAttribute('data-back-board'))");
  ok('X1: Sources lists no Plan of this Page as a Board (a joined World is listed)', boards.includes('ps-ctrl') && !boards.includes(second) && !boards.includes('ps-one'), J({ boards, second }));

  // ---------------------------------------------------------------- ONLY, SPEED
  await open('ps-many', { theme: 'plateau' });
  const arbor = await app.evalJs(SHOWN);
  // PARKED (PRESETS-B, Dec 17, Arbor's dress: Plans is on in Arbor too, as in Machina, so Arbor draws the Plan switcher and "New Plan", as Machina does). The former line, verbatim:
  //>ok('M1: Arbor draws the first Plan, with no switcher and no "New Plan"', J(arbor.rows) === J(['A']) && !arbor.switcher && !arbor.neu, J(arbor));
  ok('M1 [successor]: Arbor draws the first Plan with its switcher and "New Plan", as Machina does (Dec 17)', J(arbor.rows) === J(['A']) && arbor.switcher === 'First' && !!arbor.neu, J(arbor));
  await open(page);
  const r0 = await app.evalJs('window.wrizoPlanRenders()');
  await app.evalJs("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); })()");
  for (const ch of 'she writes on and the plan sleeps') { await app.typeKeys(ch); await sleep(30); }
  await sleep(900);
  const r1 = await app.evalJs('window.wrizoPlanRenders()');
  ok('L1: law L - the Plan does not re-render while she types, with two Plans', r0 === r1 && r0 > 0, J({ r0, r1 }));

  ok('Z1: every press was a real pointer on a control that is seen and reached', unreached.length === 0, J(unreached.slice(0, 8)));
});

const bad = checks.filter((c) => !c.pass).length;
console.log(`PLAN-SEVERAL VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
