// A DOCUMENT MADE ON ITS OWN IS ONE THING (FIX; PRESETS-B's walk, 1, and TRUST's; Fable, Dec 25, 5:31 and 6:12).
//   D1  in Pages, what is in no Project: each document is one row by its name, never its Sections as Pages of their own
//   D2  the fold's head counts what its rows show
//   D3  a document unfolds to its Sections in their own order
//   D4  the Shelf shows the same rows
//   D5  Find lists the document once, by its name, and a Section of it under that name
//   D6  one she has not named goes by the first words of its first Section that has any, on the top row too; nothing is written for it
//   D7  its Plan is listed by the same name (one function for both)
// Machina, Arbor, Flux. Run: node scripts/harness/fix-one-doc-dec25.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 900)}`}`); };
const FIRST = 'Budget for spring comes next';
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad-tour-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    // on their own: a memo she has not named (its first Section empty), a letter she has, and one loose Page
    const ids = await js(`(() => { const W = window, P = W.wrizoParts;
      const make = (title, secs) => { const set = W.wrizoCreateBinder(title, 'book').id; return { set, parts: secs.map(([n, t]) => { const id = P.newPart(set); if (t) W.wrizoPatchEntry(id, { text: t }); P.renamePart(id, n); return id; }) }; };
      const memo = make('Untitled', [['Heading', ''], ['Body', ${J(FIRST)}], ['Action Needed', 'Who signs it']]);
      const letter = make('Letter to Sam', [['Greeting', 'Dear Sam'], ['Close', '']]);
      W.wrizoCreateJournalPage({ id: 'od-loose', text: 'A note about gulls', origin: 'loose', source: 'page' });
      // the memo's Plan: a Board paired with its first Section, the empty one
      W.wrizoCreateJournalPage({ id: 'od-plan', pageType: 'board', projectId: memo.set, origin: 'project', source: 'page', boxes: [] });
      W.wrizoPatchEntry(memo.parts[0], { planBoardId: 'od-plan' });
      W.wrizoFlushNow();
      return { memo, letter }; })()`);
    const names = (rows) => rows.map((r) => r.name).sort();
    const WANT = [FIRST, 'Letter to Sam', 'A note about gulls'].sort();
    const same = (a) => J(a) === J(WANT);
    const rows = (scope) => js(`[...document.querySelectorAll(${J(scope)} + ' li.wz-one-row')].map((li) => ({ name: li.querySelector('.wz-reorg-list-title, .wz-one-name')?.textContent.trim() ?? '', deep: li.hasAttribute('data-deep') }))`);
    const click = async (sel, wait = 900) => { const hit = await js(`(() => { const e = document.querySelector(${J(sel)}); if (e) e.click(); return !!e; })()`); await sleep(wait); return hit; };
    const shut = async () => { if (await js("!!document.querySelector('.wz-cascade-panel:not([data-visible=\"false\"])')")) await click('.wz-cascade-panel .wz-cascade-dock-btn', 500); };

    for (const theme of ['machina', 'plateau', 'flux']) {
      const at = ids.memo.parts[2];
      await js(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${at}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${at}'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: theme, timeout: 30000 });
      await sleep(1500);

      const top = await js("document.querySelector('.reorg-top-names')?.textContent ?? ''");

      await shut(); await click('[data-reorg-rail] [data-category="reorg-docs"]');
      await click('[data-onelist] [data-fold="none"] > .wz-one-fold-head > .wz-one-open[aria-expanded="false"]');
      const fold = (await rows('[data-onelist] [data-fold="none"]')).filter((r) => !r.deep);
      const head = await js("document.querySelector('[data-onelist] [data-fold=\"none\"] > .wz-one-fold-head .wz-one-right')?.textContent ?? ''");
      ok(`D1 [${theme}] two documents and a Page on their own are three rows, each by its name`, same(names(fold)), names(fold));
      ok(`D2 [${theme}] the fold's head counts three`, /(^|\D)3(\D|$)/.test(head), head);

      await js(`(() => { const li = [...document.querySelectorAll('[data-onelist] [data-fold="none"] li.wz-one-row:not([data-deep])')].find((l) => l.textContent.includes(${J(FIRST)})); const b = li?.querySelector('.wz-one-open[aria-expanded="false"]'); if (b) b.click(); return !!li; })()`);
      await sleep(700);
      const deep = (await rows('[data-onelist] [data-fold="none"]')).filter((r) => r.deep).map((r) => r.name);
      ok(`D3 [${theme}] the memo unfolds to its Sections in their order`, J(deep) === J(['Heading', 'Body', 'Action Needed']), deep);

      await shut(); await click('[data-reorg-rail] [data-category="reorg-unfiled"]');
      const shelf = (await rows('[data-onelist="shelf"]')).filter((r) => !r.deep);
      ok(`D4 [${theme}] the Shelf shows the same three rows`, same(names(shelf)), names(shelf));

      const find = async (q) => { await js("document.querySelector('[data-one-find]')?.focus(); null"); await app.setText(q, '[data-one-find]'); await sleep(900); return js("[...document.querySelectorAll('[data-one-found] li.wz-one-row')].map((li) => ({ name: li.querySelector('.wz-reorg-list-title')?.textContent.trim() ?? '', meta: li.querySelector('.wz-one-meta')?.textContent.trim() ?? '' }))"); };
      const byName = await find('Budget');
      const bySection = await find('Action Need');
      await find('');
      ok(`D5 [${theme}] Find lists the memo once by its name, and its Section under that name`,
        byName.filter((r) => r.name === FIRST).length === 1 && !byName.some((r) => /^(Untitled|Unnamed)$/.test(r.name)) && bySection.some((r) => r.name === 'Action Needed' && r.meta === FIRST), { byName, bySection });

      const stored = await js(`JSON.parse(localStorage.getItem('writer-studio-projects') || '[]').find((p) => p.id === ${J(ids.memo.set)})?.title ?? null`);
      ok(`D6 [${theme}] the top row says the first words, and the stored name stays as it was`, top.includes(FIRST) && !/Untitled|Unnamed/.test(top) && (stored === null || stored === 'Untitled'), { top, stored });
      await shut();

      await click('[data-reorg-rail] [data-category="plan"]');
      await click('[data-onelist="boards"] [data-fold="none"] > .wz-one-fold-head > .wz-one-open[aria-expanded="false"]');
      const boards = (await rows('[data-onelist="boards"]')).map((r) => r.name);
      ok(`D7 [${theme}] its Plan is listed by the same name`, boards.some((n) => n.startsWith(FIRST)) && !boards.some((n) => /^(Untitled|Unnamed)\b/.test(n)), boards);
      await shut();
    }
  });
} catch (e) { count += 1; fails += 1; console.log('HARNESS ERROR ' + String((e && e.stack) || e).slice(0, 900)); }
const EXPECTED = 21;
console.log(!fails && count === EXPECTED ? `\nFIX-ONE-DOC VERIFY: PASS (${count} checks)` : `\nFIX-ONE-DOC VERIFY: FAIL - ${fails}/${count} failed (of ${EXPECTED})`);
process.exit(!fails && count === EXPECTED ? 0 : 1);
