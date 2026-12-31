// WHO PRESSES EVERYTHING TWICE (Fable, Dec 26, from the walk of L127). A double click on New, on Search or on a new note opened the window and shut it again; on a door of the rail, or a menu's tab, the same. The second press of the two does nothing now (store/secondPress.ts), wherever
// the first one opened something. Machina and Arbor at 1366.
//   DD1  New, Search, New Note, a door of the rail, a menu's tab, a Page's ⋯: two presses leave what one press leaves
//   DD2  the × of the New window pressed twice shuts it, and presses nothing that lay behind it
//   DD3  (control) two presses take a word; the zoom pressed twice goes two steps; two presses a second apart open and shut a door of the rail
// Run: node scripts/harness/double-press-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 700)}`}`); };
const MID = (s) => `(() => { const e = [...document.querySelectorAll(${J(s)})].find((x) => x.offsetWidth); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`;
const STATE = `(() => { const seen = (e) => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden'; return { hash: location.hash.split('?')[0], windows: [...document.querySelectorAll('[role=dialog], [role=menu]')].filter(seen).map((e) => (e.getAttribute('aria-label') || e.className).toString().slice(0, 40)), panel: document.querySelector('.wz-cascade-panel[data-category]')?.getAttribute('data-category') ?? null, side: document.querySelector('.wz-sliver')?.getAttribute('data-open') ?? null }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const theme of ['machina', 'plateau']) {
      const tag = `[${theme}]`;
      const page = async () => {
        await app.emulateDpr(1, 1366, 768); await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-mode-page-dd1','drafting'); null`);
        await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
        await ev(`window.wrizoTheme?.set('${theme}'); window.wrizoCreateJournalPage({ id: 'dd1', text: 'Tarpaulin weather all week. The harbour keeps its own clock.', source: 'page', origin: 'loose', createdAt: '${AT}' }); window.wrizoFlushNow?.(); null`); await sleep(1500);
        await ev("history.replaceState(null, '', '/#/page/dd1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 25000 }); await sleep(1800);
      };
      app.quickHands(true);   // the double press itself is asked here
      const once = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };
      const list = async () => { await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(900); };
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: New Note and Search left the top row; Search stands in the rail, New Note has no button (the right click, Alt + N, the Notes tab), so five things are double pressed). The old line, verbatim:
      //> const things = [['New', '.wz-one-new', list], ['Search', '.reorg-top button[aria-label*="earch"]'], ['New Note', '.reorg-top button[aria-label*="ote"]'], ['the rail’s Themes', '[data-reorg-rail] [data-category="theme"]'], ['a menu’s tab', '.wz-sliver-grip, [data-page-edge] button'], ['a Page’s ⋯ in the list', '.wz-onelist .wz-row-more', list]];
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> const things = [['New', '.wz-one-new', list], ['Search', '[data-reorg-rail] [data-rail-search]'], ['the rail’s Themes', '[data-reorg-rail] [data-category="theme"]'], ['a menu’s tab', '.wz-sliver-grip, [data-page-edge] button'], ['a Page’s ⋯ in the list', '.wz-onelist .wz-row-more', list]];
      const things = [['New', '.wz-one-new', list], ['the rail’s Themes', '[data-reorg-rail] [data-category="theme"]'], ['a menu’s tab', '.wz-sliver-grip, [data-page-edge] button'], ['a Page’s ⋯ in the list', '.wz-onelist .wz-row-more', list]];
      const bad = [];
      for (const [name, sel, before] of things) {
        await page(); if (before) await before(); let p = await ev(MID(sel)); if (!p) { bad.push([name, 'not there']); continue; }
        await once(p); await sleep(1000); const one = await ev(STATE);
        // two presses that a busy machine let come more than 0.4 s apart are no double click: taken again
        let two = null;
        for (let i = 0; i < 5; i += 1) {
          await page(); if (before) await before(); p = await ev(MID(sel));
          await ev("window.__dd = []; addEventListener('mousedown', (e) => window.__dd.push(e.timeStamp), true); null");
          await once(p); await sleep(90); await once(p); await sleep(1000); two = await ev(STATE);
          const at = await ev('window.__dd'); if (at.length === 2 && at[1] - at[0] < 400) break;
        }
        if (J(one) !== J(two)) bad.push([name, one, two]);
      }
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: New Note and Search left the top row; Search stands in the rail, New Note has no button (the right click, Alt + N, the Notes tab), so five things are double pressed). The old line, verbatim:
      //> ok(`${tag} DD1 two presses leave what one press leaves, on each of six things`, bad.length === 0, bad);
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> ok(`${tag} DD1 two presses leave what one press leaves, on each of five things`, bad.length === 0, bad);
      ok(`${tag} DD1 two presses leave what one press leaves, on each of four things`, bad.length === 0, bad);
      await page(); await list(); await once(await ev(MID('.wz-one-new'))); await sleep(1000);
      const x = await ev(MID('[role=dialog] button[aria-label="Close"], [role=dialog] .wz-new-x, [role=dialog] [data-new-close]')), was = await ev(STATE);
      if (x) { await once(x); await sleep(130); await once(x); await sleep(1000); }
      const after = await ev(STATE);
      ok(`${tag} DD2 the × of the New window pressed twice shuts it and presses nothing behind it`, !!x && was.windows.length > 0 && after.windows.length === 0 && after.hash === '#/page/dd1' && after.panel === was.panel, { x, was, after });
      await page();
      const w = await ev("(() => { const e = document.querySelector('.forward-only-editor'), t = document.createTreeWalker(e, 4).nextNode(), g = document.createRange(); g.setStart(t, 2); g.setEnd(t, 5); const r = g.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
      await app.doubleClick(w.x, w.y); await sleep(400); const word = await ev("String(getSelection()).trim()");
      const door = await ev(MID('[data-reorg-rail] [data-category="theme"]')); await once(door); await sleep(1100); const open = await ev(STATE); await once(door); await sleep(900); const shut = await ev(STATE);
      ok(`${tag} DD3 (control) two presses take a word; two presses a second apart open and shut a door`, word === 'Tarpaulin' && open.panel === 'theme' && shut.panel !== 'theme', { word, open, shut });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`DOUBLE-PRESS-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
