// THE PLAN OF A DOCUMENT MADE ON ITS OWN IS AMONG THE BOARDS (FIX; a Board paired with a Page is listed, Fable, Nov 30; since Dec 25 a Plan is filed where its Page is,
// and one in a set with no Project was listed nowhere).
//   P1  it stands once under "not in a Project"
//   P2  a Project's own Plan still stands once
// Machina, Arbor, Flux. Run: node scripts/harness/fix-own-plan-listed-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    const page = await js(`(() => { const W = window, P = W.wrizoParts;
      const withPlan = (title, drawer, plan) => { const set = W.wrizoCreateBinder(title, 'book', drawer).id; const id = P.newPart(set); W.wrizoPatchEntry(id, { text: title }); P.renamePart(id, title);
        W.wrizoCreateJournalPage({ id: plan, pageType: 'board', projectId: set, origin: 'project', source: 'page', boxes: [] }); W.wrizoPatchEntry(id, { planBoardId: plan }); return id; };
      const own = withPlan('Memo to Sam', undefined, 'op-own');
      withPlan('The Ninth Boat', W.wrizoCreateDrawer('The Salt Road').id, 'op-filed');
      W.wrizoFlushNow(); return own; })()`);
    const click = async (sel, wait = 900) => { const hit = await js(`(() => { const e = document.querySelector(${J(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); return hit; };
    const names = (sel) => js(`[...document.querySelectorAll(${J(sel)} + ' li.wz-one-row .wz-reorg-list-title')].map((e) => e.textContent.trim())`);
    for (const theme of ['machina', 'plateau', 'flux']) {
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${page}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${page}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: theme, timeout: 30000 });
      await sleep(1500);
      await click('[data-reorg-rail] [data-category="plan"]');
      await click('[data-onelist="boards"] [data-fold="none"] > .wz-one-fold-head > .wz-one-open[aria-expanded="false"]');
      const none = await names('[data-onelist="boards"] [data-fold="none"]');
      ok(`P1 [${theme}] the Plan of a document on its own stands once under "not in a Project"`, none.filter((n) => n.startsWith('Memo to Sam')).length === 1, none);
      await click('[data-onelist="boards"] [data-fold]:not([data-fold="none"]) > .wz-one-fold-head > .wz-one-open[aria-expanded="false"]');
      const all = await names('[data-onelist="boards"]');
      ok(`P2 [${theme}] the Project's own Plan stands once`, all.filter((n) => n.startsWith('The Ninth Boat')).length === 1, all);
      await click('.wz-cascade-panel .wz-cascade-dock-btn', 500);
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 6;
console.log(!fails && count === EXPECTED ? `\nFIX-OWN-PLAN-LISTED VERIFY: PASS (${count} checks)` : `\nFIX-OWN-PLAN-LISTED VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
