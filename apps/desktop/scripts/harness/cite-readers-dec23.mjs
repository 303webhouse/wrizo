// CITE, STEP 5, IN THE APP (TRUST; Fable, Dec 22 and 23): what leaves her Page carries the printed cite, never the stored code. Publish's view, its Markdown file, Copy, and in Chicago the notes merged
// with hers. Run (from apps/desktop): node scripts/harness/cite-readers-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { outOf } = await import('../export-window-press.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const ONE = 'The ledgers say so [@c-alder|p. 41]. Two skippers agree.[^1]\n\n[^1]: They gave one date.';
const CARDS = [{ id: 'c-alder', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'Tide and Ledger', cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Alder, R.', 'src-year': '2019', 'src-title': 'Tide and Ledger' } }];
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
const CATCH = "(() => { window.__got = []; const make = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { b.text().then((t) => window.__got.push(t)); return make(b); }; return null; })()";
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const open = async (id) => { await js(`location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1500); };
    const publish = async () => { await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="publish"]\')?.click(); null'); await app.waitFor("!!document.querySelector('.reorg-pub-words')", { label: 'publish', timeout: 10000 }).catch(() => {}); await sleep(900); };
    // PARKED (EXPORT, Dec 23; Fable's start-builders section 4, tip 3: Arbor's, Flux's and Nomad's Publish have the one Export for the row of buttons), the old line verbatim:
    // const file = async () => { await js(CATCH); await js("document.querySelector('[data-pub-export=\"md\"]')?.click(); null"); await sleep(900); return js("(window.__got || []).join('\\n')"); };
    const file = async () => { await js(CATCH); await js(outOf('md')); await sleep(900); return js("(window.__got || []).join('\\n')"); };
    await app.emulateDpr(1, 1366, 900);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoDocSettings", { label: 'the seams', timeout: 30000 });
    await js(`(() => { window.wrizoCreateJournalPage({ id: 'cr-src', pageType: 'board', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z', text: 'References', boxes: ${J(CARDS)} });
      for (const [id, guide] of [['cr-apa', 'apa'], ['cr-chi', 'chicago']]) { window.wrizoCreateJournalPage({ id, text: ${J(ONE)}, createdAt: '2026-04-01T00:00:01.000Z', source: 'page', origin: 'loose' }); window.wrizoDocSettings.set(id, { styleGuide: guide }); localStorage.setItem('wrizo-mode-page-' + id, 'drafting'); } window.wrizoFlushNow(); return true; })()`);
    await open('cr-apa');
    const copied = await js(`(() => { const ed = ${LIVE}; const r = document.createRange(); r.selectNodeContents(ed); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const dt = new DataTransfer(); ed.dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true })); return { plain: dt.getData('text/plain'), kept: [...dt.types].filter((t) => t !== 'text/plain' && t !== 'text/html').map((t) => dt.getData(t)).join('') }; })()`);
    ok('A1 Copy gives the printed cite as words, and the app\'s own copy keeps the cite to paste back', copied.plain.includes('(Alder, 2019, p. 41)') && !copied.plain.includes('[@') && copied.kept.includes('[@c-alder'), copied);
    await publish();
    const view = await js("(() => { const w = document.querySelector('.reorg-pub-words'); return w ? { cites: [...w.querySelectorAll('.md-cite-t')].map((t) => t.dataset.t), text: w.innerText } : null; })()");
    ok('A2 Publish shows the cite as it prints', !!view && (view.cites.includes('(Alder, 2019, p. 41)') || view.text.includes('(Alder, 2019, p. 41)')) && !view.text.includes('[@'), view);
    const md = await file();
    ok('A3 the Markdown file carries the printed cite and her note, never the code', md.includes('(Alder, 2019, p. 41)') && !md.includes('[@') && md.includes('They gave one date.'), md);
    await open('cr-chi');
    await publish();
    const chi = await file();
    ok('A4 in Chicago the file has the cite as a note, numbered with hers in the order they stand', chi.includes('R. Alder, Tide and Ledger (2019), 41.') && chi.indexOf('Tide and Ledger (2019)') < chi.indexOf('They gave one date.') && !chi.includes('[@'), chi);
    // PARKED (the L114 pair, Fable, Dec 24: Publish sets a note at its page's foot, drawn from attributes, POLISH's publishPages.ts; her own note lines stay under it, hidden, with their own labels). The line as it stood, verbatim:
    //> const feet = await js("[...document.querySelectorAll('.reorg-pub-words .md-fn-def .md-fn-n')].map((n) => getComputedStyle(n, '::before').content.replace(/[\"\\s\\u2060]/g, ''))");
    await app.waitFor("!!document.querySelector('.reorg-pub .wz-pub-note')", { label: 'the notes at the foot', timeout: 10000 }).catch(() => {});
    const feet = await js("[...document.querySelectorAll('.reorg-pub .wz-pub-note')].map((n) => n.dataset.n)");
    ok('A6 in Publish the notes at the foot stand in the order they are numbered, hers and the cites together', J(feet) === J(['1', '2']), feet);
    ok('A5 her words are untouched', (await js("(JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'cr-apa') || {}).text")) === ONE);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-READERS-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nCITE-READERS-DEC23 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
