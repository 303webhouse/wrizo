// THE EXPORT WINDOW OPENS ON A LONG PAGE (EXPORT, found on Fable's walk, Dec 25, "try one thing with a lot in it": with 300 Sections the window took 15 seconds to stand, the screen still the whole while;
// each Section's "has its own settings" mark worked the whole Page's settings out again).
//   HO1  300 Sections: the window stands within 4 seconds of the press
//   HO2  and no single stall on the way is longer than 300 ms (with the long-book patch alone it stalled 0.55 to 0.66 s; with the Page's values read once, 0.06)
//   HO3  the Section that keeps its own line spacing is marked so, and no other
//   HO4  two Sections that differ: the tie goes to the first, so the second is the one marked
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
const PARA = 'A keeper trimmed the wick every four hours and wrote in the log what the weather did and which boats came home.';

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const fresh = async (look) => {
      await app.emulateDpr(1, 1366, 768);
      await app.goto('/journal');
      await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); null");
      await app.reload();
      await app.waitFor("!!localStorage.getItem('wz.owner') && typeof window.wrizoCreateBinder === 'function'", { label: 'the seams', timeout: 30000 });
      await ev(`window.wrizoTheme?.set(${J(look)}); window.machina2Clock?.('23:00'); null`);
    };
    const make = (n, own) => ev(`(() => { const W = window, d = W.wrizoCreateDrawer('The Keeper'), p = W.wrizoCreateBinder('Nights', 'thesis', d.id, 'academic');
      for (let i = 0; i < ${n}; i += 1) W.wrizoCreateJournalPage({ id: 'ho-' + i, text: 'Night ' + (i + 1) + '\\n' + ${J(PARA)}, origin: 'project', source: 'page', projectId: p.id, orderIndex: i, createdAt: '2026-04-04T00:00:00.000Z' });
      W.wrizoPatchEntry('ho-${own}', { pageSettings: { name: 'Odd one', level: 0, lineSpacing: 2 } });
      W.wrizoFlushNow(); return true; })()`);
    const openOn = async (first) => {
      await ev(`location.hash = '#/page/${first}'; null`);
      await app.waitFor("!!document.querySelector('.forward-only-editor') && (document.querySelector('.forward-only-editor').innerText || '').includes('Night 1')", { label: 'the first Section', timeout: 60000 });
      await sleep(2000);
      await ev("window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask' }); null");
      const t = Date.now();
      await app.keyCombo('e', { shift: true });
      await app.waitFor("!!document.querySelector('[data-export-window] [data-export-row]')", { label: 'the window', timeout: 120000 });
      const took = Date.now() - t;
      await sleep(1200);
      const longest = await ev("window.__long.length ? Math.max(...window.__long) : 0");
      const marked = await ev("[...document.querySelectorAll('[data-export-window] [data-export-own]')].map((e) => e.getAttribute('data-export-own'))");
      return { took, longest, marked };
    };
    for (const look of ['machina', 'plateau']) {
      const tag = `[${look} 1366]`;
      try {
        await fresh(look);
        await make(300, 5);
        const big = await openOn('ho-0');
        console.log(`(${tag} 300 Sections: ${big.took} ms, longest stall ${big.longest} ms)`);
        ok(`${tag} HO1 300 Sections: the window stands within 4 seconds of the press`, big.took < 4000, big);
        ok(`${tag} HO2 and no single stall on the way is longer than 300 ms`, big.longest < 300, big);
        ok(`${tag} HO3 the Section that keeps its own line spacing is marked so, and no other`, J(big.marked) === J(['ho-5']), big.marked);
        await fresh(look);
        await make(2, 1);
        const two = await openOn('ho-0');
        ok(`${tag} HO4 two Sections that differ: the tie goes to the first, so the second is the one marked`, J(two.marked) === J(['ho-1']), two.marked);
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  }, { label: 'export-heavy-open-dec25' });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`EXPORT-HEAVY-OPEN-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
