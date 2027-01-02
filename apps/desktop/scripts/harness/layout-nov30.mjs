// LAYOUT, NICK'S NOV 30 REVIEW (POLISH; claude/nov30-review-plan.md section 3; Fable's order of Nov 30 2:15 pm). Read live in each theme on the redesign
// as it ships (?reorg=1), in Draft, at 1920 x 1080 (where the window has room for both menus, so only the rule can close one).
//
//   L1  the rail's pop-out stands; opening the Front menu closes it
//   L2  the Front menu stands; opening a rail pop-out closes it
//   L3  a new Page is born at 11 pt (Flux too)
//   L4  the Front menu is as wide as the Back menu, at 1366 and at 1920; at 1920, where the rail leaves less room left of the page, it takes all that room
//   L6  at 1920 opening the Front menu does not move or resize the page (AGENTS.md, PAGE IS PRIMARY: only at 1600 and narrower may a menu narrow it)
//   L5  Arbor: the Front menu's folder tabs stand on the panel's top edge, about 5% in from its left corner (Nick, Dec 15; flush before), never past its right; the chosen one stands at most 4 px taller
//       (the Wrizors' Nov 30 frames, menus-cleanup-arbor-v1: sized to their words, a small step for the chosen one)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/layout-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const STATE = `(() => ({
  front: document.querySelector('.desk-frame-host .wz-sliver')?.getAttribute('data-open') === 'true',
  pop: !!document.querySelector('.wz-cascade-panel[data-visible="true"]:not([data-leaving])'),
}))()`;
const press = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const POP = '.wz-reorg-rail [data-category="reorg-docs"]';
const GRIP = '.desk-frame-host .wz-sliver-grip';
const BACK = '.desk-frame-host .wz-tutor-grip';
const BOX = (sel) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), width: Math.round(r.width) }; })()`;
// the page as she sees it, and the room the Front menu has beside it (from the rail's right edge to the page's left, less its 16 px tab)
const PAGE = "['.mode-page', '.forward-only-editor'].map((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })";
const ROOM = "(() => { const p = document.querySelector('.mode-page'), rail = document.querySelector('.desk-frame-strip'); return p && rail ? Math.floor(p.getBoundingClientRect().left - rail.getBoundingClientRect().right - 16) : null; })()";
const TABS = "[...document.querySelectorAll('.arbor2-c2--left .wz-drawer-tab')].map((e) => { const r = e.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; })";

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'ly-1', text: 'A page.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");

  for (const [theme, name] of THEMES) {
    await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-ly-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/ly-1'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-sliver-grip')", { label: `${name}: the page`, timeout: 20000 }).catch(() => {});
    await sleep(1200);
    if ((await app.evalJs(STATE)).front) { await press(app, GRIP); await sleep(700); }

    await press(app, POP); await sleep(900);
    const a0 = await app.evalJs(STATE);
    await press(app, GRIP); await sleep(1000);
    const a1 = await app.evalJs(STATE);
    ok(`L1 [${name}]: opening the Front menu closes the rail's pop-out`, a0.pop && !a0.front && a1.front && !a1.pop, { a0, a1 });

    await press(app, POP); await sleep(1000);
    const a2 = await app.evalJs(STATE);
    ok(`L2 [${name}]: opening a rail pop-out closes the Front menu`, a1.front && a2.pop && !a2.front, { a1, a2 });

    for (const [w, h] of [[1366, 768], [1920, 1080]]) {
      await app.emulateDpr(1, w, h);
      await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/ly-1'); null");
      await app.reload();
      await app.waitFor("!!document.querySelector('.reorg-top') && !!document.querySelector('.wz-sliver-grip')", { label: `${name} ${w}: the page`, timeout: 20000 }).catch(() => {});
      await sleep(1200);
      if ((await app.evalJs(STATE)).front) { await press(app, GRIP); await sleep(900); }
      const shut = await app.evalJs(PAGE);
      await press(app, GRIP);
      await sleep(1200);
      const open = await app.evalJs(PAGE), room = await app.evalJs(ROOM);
      const front = await app.evalJs(BOX('.desk-frame-host .wz-sliver-panel'));
      const tabs = theme === 'plateau' ? await app.evalJs(TABS) : [];
      await press(app, GRIP); await sleep(900);
      await press(app, BACK); await sleep(1200);
      const back = await app.evalJs(BOX('.desk-frame-host .wz-tutor-panel'));
      await press(app, BACK); await sleep(900);
      const want = w <= 1600 || !back || room == null ? back?.width : Math.min(back.width, room);
      ok(`L4 [${name} ${w}]: the Front menu is as wide as the Back menu${w > 1600 ? ', or takes all the room beside the page' : ''}`, !!front && !!back && front.width >= 200 && Math.abs(front.width - want) <= (w <= 1600 ? 3 : 4), { front, back, room });
      if (w > 1600) ok(`L6 [${name} ${w}]: opening the Front menu leaves the page where it was, at its size`, !!shut[0] && JSON.stringify(shut) === JSON.stringify(open), { shut, open });
      if (theme === 'plateau') {
        const tops = tabs.map((t) => t.top);
        // PARKED (Nick, Dec 15: the Front tabs start about 5% in from the corner). The lines, verbatim:
        //  ok(`L5 [${name} ${w}]: the folder tabs stand on the panel's top edge, from its left edge, never past its right, the chosen one at most 4 px taller`,
        //    tabs.length >= 2 && !!front && Math.max(...tops) - Math.min(...tops) <= 4 && tabs.every((t) => Math.abs(t.bottom - front.top) <= 3) && Math.abs(tabs[0].left - front.left) <= 3 && tabs[tabs.length - 1].right <= front.right + 3, { tabs, front });
        const inset = front && tabs.length ? (tabs[0].left - front.left) / front.width : null;
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The lines as they stood:
        //> ok(`L5-B [${name} ${w}]: the folder tabs stand on the panel's top edge, about 5% in from its left corner, never past its right, the chosen one at most 4 px taller`,
        //>   tabs.length >= 2 && !!front && Math.max(...tops) - Math.min(...tops) <= 4 && tabs.every((t) => Math.abs(t.bottom - front.top) <= 3) && inset >= 0.04 && inset <= 0.065 && tabs[tabs.length - 1].right <= front.right + 3, { tabs, front, inset });
      }
    }
    await app.emulateDpr(1, 1920, 1080);

    await app.evalJs("history.replaceState(null, '', '/?reorg=1#/page/new'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: `${name}: a new page`, timeout: 20000 }).catch(() => {});
    await sleep(900);
    const had = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => e.id)");
    await app.evalJs("document.querySelector('.forward-only-editor')?.focus(); null");
    await app.type('first words here ');
    await sleep(700);
    await app.evalJs('window.wrizoFlushNow(); null');
    await sleep(400);
    const born = await app.evalJs("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).map((e) => ({ id: e.id, size: e.pageSettings && e.pageSettings.size }))");
    const fresh = born.filter((e) => !had.includes(e.id));
    // SUCCESSOR (Nick, Jan 2, 2027, 12:02 am: "Yes" to new Pages at 14 points in Arbor, 13 in Flux, 12 in Machina, Nomad and Fugue, a line as long as Word's; it was 11 in every theme). The old line, verbatim:
    //> ok(`L3 [${name}]: a new Page is born at 11 pt`, fresh.length === 1 && fresh[0].size === 11, { fresh });
    ok(`L3 [${name}]: a new Page is born at ${{ plateau: 14, flux: 13 }[theme] ?? 12} points`, fresh.length === 1 && fresh[0].size === ({ plateau: 14, flux: 13 }[theme] ?? 12), { fresh });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nLAYOUT-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nLAYOUT-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
