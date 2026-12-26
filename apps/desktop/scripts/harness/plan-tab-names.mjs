// THE PLAN TAB'S LONG NAMES (FIX, Dec 15; Nick's yes, Dec 15, 2:14 pm, to FIX's list of Dec 10, items 1, 2 and 4). Machina, the Back menu, 1366.
//
// ROWS   N1 a row name too long for its row ends in "…", and says itself whole on hover
//        N2 renamed, the hover says the new name
//        N3 a pinned Page's name in the Plan says itself whole on hover too
// SWITCH S1 more than one Plan (?plans=1): the Plan's name has its own line, with "This Page" under it, starting where the name starts
//        S2 the name gets the room "This Page" had: most of the switcher's width; a name still too long ends in "…" and says itself whole on hover
//        S3 the open list: each Plan says its whole name on hover; the list opens under the switcher, not over it; "+" is still beside it
// TABS   T1 the publishing sheet open, ?plans=1: the fourth tab, "Before You Publish", has a line of its own under the other three; no tab's words spill out of its tab; the Search box is below every tab
//        T2 the same without ?plans=1
//        T3 the sheet closed: three tabs on one line, as they were
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/plan-tab-names.mjs
import { menuAt } from '../menu-at.mjs';
process.env.WS_PLACE = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { presser } = await import('./visual-ink/press.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (s) => JSON.stringify(s);
const LONG = 'The Night the Crown Went Under the Water and Stayed There';
const AGAIN = 'What the Warden Said to Ilse on the Stone Road at Low Tide';
const PIN = 'A letter to the harbour master about the ferry timetable';
const PLAN2 = 'Tidebreak · Three Acts and a Coda for the Second Printing';

const ROW = (id) => `(() => { const n = document.querySelector('[data-back-plan] [data-plan-row="${id}"] [data-plan-name]'); if (!n) return null; const s = getComputedStyle(n);
  return { says: 'value' in n ? n.value : n.textContent, title: n.getAttribute('title'), ellipsis: s.textOverflow, cut: n.scrollWidth > n.clientWidth + 1 }; })()`;
const SWITCH = `(() => { const b = document.querySelector('[data-plan-switcher]'), n = document.querySelector('[data-plan-switch-name]'), w = document.querySelector('[data-plan-switch-where]'), p = document.querySelector('.wz-plan-switch-plus'); if (!b || !n || !w) return null;
  const R = (e) => { const r = e.getBoundingClientRect(); return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), w: Math.round(r.width) }; };
  return { btn: R(b), name: R(n), where: R(w), plus: p ? R(p) : null, title: b.getAttribute('title'), ellipsis: getComputedStyle(n).textOverflow, cut: n.scrollWidth > n.clientWidth + 1, says: n.textContent, whereSays: w.textContent }; })()`;
const LIST = `(() => { const m = document.querySelector('[data-plan-switch-menu]'), b = document.querySelector('[data-plan-switcher]'); if (!m || !b) return null;
  return { top: Math.round(m.getBoundingClientRect().top), under: Math.round(b.getBoundingClientRect().bottom), items: [...m.querySelectorAll('[data-plan-choice]')].map((i) => ({ says: i.querySelector('.wz-plan-switch-name')?.textContent, title: i.getAttribute('title') })) }; })()`;
const TABS = `(() => { const p = document.querySelector('.wz-tutor-panel'), row = p?.querySelector('.wz-drawer-tabs'), s = p?.querySelector('.reorg-search-door'); if (!row || !s) return null;
  return { search: Math.round(s.getBoundingClientRect().top), tabs: [...row.querySelectorAll('.wz-drawer-tab')].map((b) => { const r = b.getBoundingClientRect(); return { id: b.id.replace('wz-tutor-tab-', ''), top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), spills: b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1 }; }) }; })()`;
const four = (x) => !!x && x.tabs.length === 4 && x.tabs[3].id === 'export' && !x.tabs.some((t) => t.spills)
  && x.tabs.slice(0, 3).every((t) => Math.abs(t.top - x.tabs[0].top) <= 2) && x.tabs[3].top >= Math.max(...x.tabs.slice(0, 3).map((t) => t.bottom)) - 1 && x.search >= x.tabs[3].bottom;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoPairing && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* what follows records it */ }

  const ids = await app.evalJs(`(() => {
    const W = window, P = W.wrizoParts;
    const drawer = W.wrizoCreateDrawer('Plans drawer').id;
    const doc = W.wrizoCreateBinder('Tidebreak', 'book', drawer).id;
    const parts = ['Low Water', 'The Stone Road'].map((n) => { const id = P.newPart(doc); W.wrizoPatchEntry(id, { text: 'The tide went out.' }); P.renamePart(id, n); return id; });
    const at = (n) => '2026-04-0' + n + 'T00:00:00.000Z';
    const row = (id, text, seq) => ({ id, kind: 'text', x: 0.05, y: 0.05 + seq * 0.12, w: 0.3, h: 0.1, z: seq + 1, text, seq });
    const board = (id, name, n, boxes) => W.wrizoCreateJournalPage({ id, text: name, createdAt: at(n), source: 'page', origin: 'loose', pageType: 'board', boxes });
    W.wrizoCreateJournalPage({ id: 'tn-pin', text: ${J(PIN)}, createdAt: at(1), source: 'page', origin: 'loose' });
    board('tn-one', 'Acts', 1, [row('tn-long', ${J(LONG)}, 0), row('tn-short', 'The Warden', 1)]);
    W.wrizoPairing.pair('tn-one', parts[0]);
    W.wrizoPinPageToBoard('tn-pin', 'tn-one');
    W.wrizoFlushNow();
    return { parts, pinned: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'tn-one').boxes || []).find((b) => b.kind !== 'text' && JSON.stringify(b).includes('tn-pin'))?.id ?? null };
  })()`);
  const page = ids.parts[0];

  const { press } = presser(app, sleep);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const open = async (plans) => {
    await app.evalJs(`window.wrizoTheme.set('machina'); localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await app.evalJs(`history.replaceState(null, '', '/?reorg=1&arbor2=0&flux3=0&plans=${plans}#/page/${page}'); null`);
    await app.reload();
    await wait("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-tutor-grip')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(900);
    // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
    //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await press('.wz-tutor-grip', 700);
    //> await press('#wz-tutor-tab-plan', 400);
    await menuAt(app, 'right', 'plan');
    await wait("!!document.querySelector('[data-back-plan]')");
    await sleep(500);
  };
  const click = async (sel, ms = 700) => { await app.evalJs(`document.querySelector(${J(sel)})?.click(); null`); await sleep(ms); };

  // ---------------------------------------------------------------- ROWS
  await open('1');
  const n1 = await app.evalJs(ROW('tn-long'));
  ok('N1: a row name too long for its row ends in "…" and says itself whole on hover', !!n1 && n1.cut && n1.ellipsis === 'ellipsis' && n1.title === LONG, J(n1));
  await app.evalJs(`(() => { const n = document.querySelector('[data-back-plan] [data-plan-row="tn-long"] [data-plan-name]'); n.focus(); n.select && n.select(); return null; })()`);
  await app.cdp('Input.insertText', { text: AGAIN });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(900);
  const n2 = await app.evalJs(ROW('tn-long'));
  ok('N2: renamed, the hover says the new name', !!n2 && n2.says === AGAIN && n2.title === AGAIN, J(n2));
  const n3 = ids.pinned ? await app.evalJs(ROW(ids.pinned)) : null;
  ok('N3: a pinned Page\'s name in the Plan says itself whole on hover', !!n3 && !!n3.title && n3.title === n3.says, J({ pinned: ids.pinned, n3 }));

  // ---------------------------------------------------------------- SWITCH
  await click('[data-plan-new]', 1200);
  const second = await app.evalJs(`(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.pageType === 'board' && e.text === 'Plan 2'); if (!b) return null; window.wrizoPatchEntry(b.id, { text: ${J(PLAN2)} }); return b.id; })()`);
  await open('1');
  if (second && (await app.evalJs("document.querySelector('[data-plan-switch-name]')?.textContent")) !== PLAN2) { await click('[data-plan-switcher]', 500); await click(`[data-plan-choice="${second}"]`, 900); }
  const s = await app.evalJs(SWITCH);
  ok('S1: the Plan\'s name has its own line, with "This Page" under it, starting where the name starts', !!s && s.says === PLAN2 && s.whereSays === 'This Page' && s.where.top >= s.name.bottom - 1 && Math.abs(s.where.left - s.name.left) <= 2, J(s));
  ok('S2: the name has most of the switcher\'s width, ends in "…" and says itself whole on hover', !!s && s.name.w >= s.btn.w * 0.6 && s.cut && s.ellipsis === 'ellipsis' && s.title === PLAN2, J(s));
  await click('[data-plan-switcher]', 500);
  const l = await app.evalJs(LIST);
  ok('S3: in the open list each Plan says its whole name on hover; the list opens under the switcher; "+" is still beside it', !!l && l.items.length >= 2 && l.items.every((i) => !!i.says && i.title === i.says) && l.top >= l.under && !!s?.plus && s.plus.left >= s.btn.right, J({ l, plus: s?.plus }));

  // ---------------------------------------------------------------- TABS
  // PARKED, NOT DELETED (NOMAD, Dec 25: the way into a side menu is the Edge now; a press on the open menu's own icon shuts it). It stood as
  //> for (const [n, plans, how] of [['T1', '1', 'with ?plans=1'], ['T2', '0', 'without ?plans=1']]) {
  //> await open(plans);
  //> const closed = await app.evalJs(TABS);
  //> if (n === 'T1') ok('T3: the sheet closed - three tabs on one line, the Search box below them', !!closed && closed.tabs.length === 3 && !closed.tabs.some((t) => t.spills) && closed.tabs.every((t) => Math.abs(t.top - closed.tabs[0].top) <= 2) && closed.search >= closed.tabs[0].bottom, J(closed));
  //> await click('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 900);
  //> if (!(await app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'"))) await click('.wz-tutor-grip', 800);
  //> const t = await app.evalJs(TABS);
  //> ok(`${n}: the publishing sheet open, ${how} - "Before You Publish" has a line of its own under the three, nothing spills, the Search box is below every tab`, four(t), J(t));
  //> }
  for (const [n, plans, how] of [['T1', '1', 'with ?plans=1'], ['T2', '0', 'without ?plans=1']]) {
    await open(plans);
    const ICONS = "[...document.querySelectorAll('.wz-pgedge--right .wz-drawer-tab')].map((b) => ({ id: b.id.replace('wz-tutor-tab-', ''), word: (b.getAttribute('aria-label') || b.textContent).trim(), h: Math.round(b.getBoundingClientRect().height), out: [...b.querySelectorAll('*')].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') }))";
    const shut = await app.evalJs(ICONS);
    if (n === 'T1') ok('T3 [successor]: the sheet closed - three icons at the Page, each named: Plan, Notes, Feedback', shut.map((t) => t.id).join() === 'plan,links,tutor' && shut.every((t) => t.word && !t.out), J(shut));
    await click('.reorg-top .desk-mode-tab[data-mode-key="publish"]', 900);
    const t = await app.evalJs(ICONS);
    ok(`${n} [successor]: the publishing sheet open, ${how} - a fourth icon of its own joins the three, named, nothing cut`, t.length === 4 && t.map((x) => x.id).slice(0, 3).join() === 'plan,links,tutor' && t.every((x) => x.word && x.h > 20 && !x.out), J(t));
  }
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nPLAN-TAB-NAMES VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
