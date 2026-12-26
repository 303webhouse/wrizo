// A TABLE ON A NEW PAGE (Fable, Dec 26; INK's fifth walk, an illustrated chapter: "Find takes 'table' on a new Page to Page Settings and lights nothing"). A new Page has no type, and only a typed one could pick what stands in the middle of its
// Front menu, so a table, a chart or a picture was out of reach on every new Page (reorg/pageTypes.ts, middleTab.ts). Nothing new is kept: it is the same choice a typed Page keeps (Nick's yes, Dec 22), absent while it is Ink.
//   BM1  a new Page: Page Settings has Middle Tab under Type (Ink, Names, Figures), Ink picked; its Front menu has Text, Ink, Sections as before
//   BM2  Find or Do, "table": Page Settings opens with Figures there to press
//   BM3  Figures picked: the middle tab is Figures and a table goes in; the Page still has no type, and its Text tab is as it was
//   BM4  it stays over a reload; Ink picked again, nothing of it is kept
// Red without it: BM1 to BM4. Run: node scripts/harness/blank-middle-tab-dec26.mjs (from apps/desktop; Actions or the box). The table without a browser: page-types-unit-dec22.mjs P10.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_RAIL_GROWS: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 4;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
    const key = async (k, code, n) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n }); };
    const press = async (sel, wait = 500) => { const there = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.scrollIntoView({ block: 'nearest' }); e.click(); return true; })()`); await sleep(wait); return there; };
    const ready = async () => { await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoPatchEntry", { label: 'the seams', timeout: 30000 }); };
    const go = async (id) => { await ev(`location.hash = '#/page/${id}'; null`); await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, 'the Page', 30000); await sleep(1000); };
    const find = async (word) => { await app.keyCombo('k'); await sleep(400); await app.typeKeys(word); await sleep(600); await key('Enter', 'Enter', 13); await sleep(1600); };
    const look = () => ev(`(() => { const row = [...document.querySelectorAll('[data-middle-tab]')]; return { tabs: [...document.querySelectorAll('[id^="wz-sliver-tab-"]')].map((e) => e.id.replace('wz-sliver-tab-', '')), row: row.map((e) => e.dataset.middleTab + (e.getAttribute('aria-checked') === 'true' ? '*' : '')), seen: row.some((e) => { const r = e.getBoundingClientRect(); return r.height > 20 && r.top >= 0 && r.bottom <= innerHeight; }), type: document.querySelector('[data-page-type]')?.value ?? null }; })()`);
    const text = () => ev("window.wrizoPublish.read('bl')?.parts[0]?.md ?? ''");
    await app.emulateDpr(1, 1366, 768); await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-2','1'); null"); await ready();
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'bl', text: 'The harbor book has two columns.\\n\\n', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'manuscript' }); localStorage.setItem('wrizo-mode-page-bl', 'drafting'); return window.wrizoFlushNow(); })()"); await ready(); await go('bl');

    const tools = () => ev("[...document.querySelectorAll('.wz-sliver-panel [data-tool], .wz-sliver-panel .mode-tbtn')].map((e) => e.getAttribute('data-tool') || e.getAttribute('aria-label')).join()");
    await find('text'); const before = await tools(); await find('margins'); const one = await look();
    ok('BM1 a new Page is offered its Middle Tab under Type, Ink picked, and its Front menu is as before', J(one.tabs) === J(['text', 'ink', 'parts']) && J(one.row) === J(['ink*', 'names', 'figures']) && one.type === 'blank', one);

    await go('bl'); await find('table'); const two = await look();
    ok('BM2 "table" in Find or Do opens Page Settings with Figures there to press', two.seen && two.row.includes('figures'), two);

    await press('[data-middle-tab="figures"]', 900); const three = await look(); await press('#wz-sliver-tab-figures', 900);
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return null; })()"); await sleep(200);
    const put = await ev("(() => { const e = [...document.querySelectorAll('.wz-sliver-panel button')].find((x) => /table/i.test((x.getAttribute('aria-label') || '') + ' ' + x.innerText)); if (!e) return null; e.click(); return (e.getAttribute('aria-label') || e.innerText).trim(); })()"); await sleep(3200);
    const words = await text(); await find('text'); const after = await tools();
    ok('BM3 Figures picked, a table goes in; the Page still has no type and its Text tab is as it was', J(three.tabs) === J(['text', 'figures', 'parts']) && three.type === 'blank' && !!put && /\|/.test(words) && before.length > 10 && after === before, { three, put, words: words.slice(0, 200), same: after === before, before: before.slice(0, 200), after: after.slice(0, 200) });

    await ready(); await go('bl'); await find('margins'); const four = await look(); await press('[data-middle-tab="ink"]', 900); const five = await look(); await sleep(2800); await ready(); await go('bl'); await find('margins'); const six = await look();
    ok('BM4 it stays over a reload; with Ink picked again the Page is as it was', four.row.includes('figures*') && J(four.tabs) === J(['text', 'figures', 'parts']) && five.row.includes('ink*') && J(five.tabs) === J(['text', 'ink', 'parts']) && six.row.includes('ink*'), { four, five, six });
  });
} catch (e) { fails += 1; console.log('FAIL  the run ended  ' + String(e?.stack || e).slice(0, 400)); }
const pass = !fails && count === EXPECTED;
console.log(`\nBLANK-MIDDLE-TAB-DEC26 VERIFY: ${pass ? `PASS (${count} checks)` : `FAIL - ${fails}/${count} failed (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
