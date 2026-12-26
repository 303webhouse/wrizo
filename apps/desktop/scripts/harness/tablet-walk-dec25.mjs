// THE TABLET WALK (MOBILE-B; Fable, Dec 25, 6:12 pm): what the walk mends. W1-W3: a line that Find or Do and Search show is her words as the Page shows them, a bold word
// without its asterisks (the walk made a word bold with a finger, looked for it, and read "did not **lift** till").
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-walk-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 3;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(350); };
    const CTRL = 2;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
      window.wrizoCreateJournalPage({ id: 's1', text: 'The keeper\\'s log\\nNight nine. The fog did not **lift** till morning, and *nobody* came.', createdAt: when(9), origin: 'loose', source: 'page', pageType: 'manuscript' });
      window.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: when(5), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'A **lift** bridge over the narrows' }] });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    await app.reload();
    await ev("location.hash = '#/page/s1'; null");
    await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
    await sleep(1200);

    const typeIn = async (sel, word) => { await ev(`(() => { const i = document.querySelector('${sel}'); if (i) { i.focus(); i.select(); } return !!i; })()`); await app.cdp('Input.insertText', { text: word }); await sleep(700); };
    const lines = (sel) => ev(`[...document.querySelectorAll('${sel}')].map((r) => ({ t: r.textContent.replace(/\\s+/g, ' ').trim(), m: r.querySelector('mark')?.textContent ?? null }))`);
    const asShown = (r, words) => r.t.includes(words) && !r.t.includes('*');

    await key('k', 'KeyK', 75, CTRL);
    await soft("!!document.querySelector('[data-find-or-do] [data-find-q]')", 3000);
    await typeIn('[data-find-q]', 'lift');
    const found = await lines('[data-find-row]');
    const onPage = found.find((r) => r.t.includes('till morning')), onCard = found.find((r) => r.t.includes('bridge'));
    ok('W1 Find or Do shows her line with no asterisks round the bold word, and marks the word', !!onPage && asShown(onPage, 'did not lift till') && onPage.m === 'lift', found);
    ok('W2 and her Card\'s line the same', !!onCard && asShown(onCard, 'A lift bridge') && onCard.m === 'lift', found);

    await typeIn('[data-find-q]', 'tags');
    await key('Enter', 'Enter', 13);
    await soft("!!document.querySelector('[data-search-menu]')", 6000);
    await ev("document.querySelector('[data-search-reach=\"doc\"]')?.click(); true");
    await sleep(500);
    await typeIn('[data-search-menu] [data-search-q]', 'lift');
    const hits = await lines('[data-search-hit]');
    ok('W3 the Search menu shows the line so too', hits.length > 0 && asShown(hits[0], 'did not lift till') && hits[0].m === 'lift', hits);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-WALK-DEC25 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
