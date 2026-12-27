// nomad-menu-width-dec23.mjs - THE FRONT MENU IS NEVER SQUEEZED (Fable, Dec 23, 10:04 am: "the Front menu that now and then comes up 151 wide at 1366 (NM11) ... it is a race and not a size. Find what it waits for"). 151 was the list inside a menu
// 218 wide. At 1366 a menu longer than its room either stood BESIDE its point, in whatever was there from 200 px up, or took the column; which of the two turned on whether the side rail had folded away when the menu was measured, since a
// folded rail gives its 84 px back to the margin. Where a point stands is each Page's own, so eight Pages. In Nomad, in the new look, at 1366 x 768, a Page long enough to have its points:
//   M1  opened from its point with the rail folded: 240 wide or more on every Page
//   M2  opened with the rail standing open: the same
//   M3  the rail folds away while the menu is open and her tab changes: the menu is still 240 or more, and its head has not moved sideways by more than the rail's own width
//   M4  at 2560 a menu that stands beside its point still does (nothing changes there), 240 or more
// Verdict: `NOMAD-MENU-WIDTH VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z', LEAST = 240;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const IDS = ['mw-a', 'mw-b', 'mw-c', 'mw-d', 'mw-e', 'mw-f', 'mw-g', 'mw-h'];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 12000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const RAIL = "(() => { const r = document.querySelector('.wz-reorg-rail'); return !!r && getComputedStyle(r).visibility !== 'hidden'; })()";
  const MENU = "(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p || p.getAttribute('data-open') !== 'true') return null; return { way: document.documentElement.getAttribute('data-nomad-front-at'), w: p.offsetWidth, l: Math.round(p.getBoundingClientRect().left) }; })()";
  const door = () => ev("(() => { const d = [...document.querySelectorAll('.nomad-door[data-side=\"left\"]')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter((q) => q.r.width > 0).sort((a, b) => a.r.top - b.r.top)[0]; if (!d) return null; d.e.click(); return Math.round(d.r.left + d.r.width / 2); })()");
  const goto = async (id) => { await ev(`history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 20000); await soft("!!document.querySelector('.nomad-door[data-side=\"left\"]')", 8000); await app.mouseMove(700, 300); await sleep(1500); };
  await app.emulateDpr(1, 1366, 768); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-theme', 'nomad'); history.replaceState(null, '', '/?reorg=1#/'); null");
  await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000);
  for (const id of IDS) await ev(`window.wrizoCreateJournalPage(${J({ id, text: 'The morning light came in low across the table. '.repeat(30), createdAt: AT, source: 'page', origin: 'loose' })}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); true`);
  await ev('window.wrizoFlushNow(); true'); await sleep(400);
  const shut = [], stood = [], later = [];
  for (const id of IDS) {
    // SUCCESSOR (Fable, Dec 26, 3:11: the old Nomad's rail folds into its cairn a moment after a load, and nobody sees that Nomad since L121). As it stood, verbatim:
    //> await goto(id); const a = await ev(RAIL); const x = await door(); await sleep(1300); shut.push({ id, rail: a, x, m: await ev(MENU) });
    await goto(id); await sleep(600); const a = await ev(RAIL); const x = await door(); await sleep(1300); shut.push({ id, rail: a, x, m: await ev(MENU) });
    await goto(id); await ev("document.querySelector('.nomad-here')?.click(); null"); await soft(RAIL, 3000); const b = await ev(RAIL); const y = await door(); await sleep(700); const m = await ev(MENU); stood.push({ id, rail: b, x: y, m });
    // the rail goes, and she turns to another tab and back
    // the rail is a press on its corner sign, and another folds it: it does not fold for the pointer going (this line's first writing waited for that)
    // a real press: a script's click only ever opens it
    const h = await ev("(() => { const r = document.querySelector('.nomad-here').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()"); await app.mouseMove(h.x, h.y); await app.mouseDown(h.x, h.y); await app.mouseUp(h.x, h.y); await app.mouseMove(900, 420); await soft(`!${RAIL}`, 6000); const gone = !(await ev(RAIL));
    for (const n of [1, 0]) { await ev(`(() => { const t = [...document.querySelectorAll('.wz-sliver-panel [role="tab"]')].filter((e) => e.getBoundingClientRect().width > 0)[${n}]; if (t) t.click(); return true; })()`); await sleep(700); }
    later.push({ id, gone, was: m, m: await ev(MENU) });
  }
  // SUCCESSOR (the same ruling: the same wait before the wide window's reading). As it stood, verbatim:
  //> await app.emulateDpr(1, 2560, 1250); await goto('mw-a'); await door(); await sleep(1300); const big = await ev(MENU);
  await app.emulateDpr(1, 2560, 1250); await goto('mw-a'); await sleep(600); await door(); await sleep(1300); const big = await ev(MENU);
  const wide = (q) => !!q.m && q.m.w >= LEAST;
  ok('M1 with the rail folded, 240 wide or more on every Page', shut.length === 8 && shut.every((q) => q.rail === false && q.x > 0 && wide(q)), J(shut.map((q) => [q.id, q.rail, q.x, q.m])));
  ok('M2 with the rail standing open, the same', stood.length === 8 && stood.every((q) => q.rail === true && wide(q)), J(stood.map((q) => [q.id, q.rail, q.x, q.m])));
  ok('M3 the rail folds away and her tab changes: still 240 or more, its head where it was', later.length === 8 && later.every((q) => q.gone && wide(q) && !!q.was && Math.abs(q.m.l - q.was.l) <= 84), J(later.map((q) => [q.id, q.gone, q.was, q.m])));
  ok('M4 at 2560 the menu is as wide as its table', !!big && big.w >= 360, J(big));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(failed ? `NOMAD-MENU-WIDTH VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-MENU-WIDTH VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
