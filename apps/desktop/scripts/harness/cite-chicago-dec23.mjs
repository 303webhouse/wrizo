// CITE, STEP 4, CHICAGO (TRUST; Fable, Dec 23, 5:02 am, option C): a Chicago cite draws as a raised number in its place, counted with her own notes in one order; the note's words stand in the Front
// menu's Footnotes list in that same order, with nothing drawn between her lines. A press on a cite opens its Source Card beside the page. Changing the guide redraws; her words never change. The cite
// forms have one reader. Run (from apps/desktop): node scripts/harness/cite-chicago-dec23.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const EXPECTED = 10;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };
const ONE = 'The ledgers say so.[@c-alder|p. 41] Two skippers agree.[^1] Odd words stay [@c-alder|41] here.\n\n[^1]: They gave one date.';
const TWO = 'A later word.[@c-alder|p. 88] And one more.[^2]\n\n[^2]: Rebound in 1902.';
const CARDS = [{ id: 'c-alder', kind: 'text', x: 40, y: 40, w: 260, h: 120, z: 1, text: 'Tide and Ledger', cardKind: 'source', fields: { 'src-type': 'Book', 'src-authors': 'Alder, R.', 'src-year': '2019', 'src-title': 'Tide and Ledger' } }];
const LIVE = "[...document.querySelectorAll('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure'))";
// what stands raised or printed for each mark, in the order of the words (a note line's own mark left out)
const SHOWN = `[...${LIVE}.querySelectorAll('.md-fn:not(.md-fn-def) .md-fn-n, .md-cite .md-cite-t')].map((t) => getComputedStyle(t, '::before').content.replace(/["\\s\\u2060]/g, ''))`;
try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const press = async (sel) => { const at = await js(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => !x.closest('.wz-letter-measure')); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: Math.round(r.left + Math.max(2, r.width / 2)), y: Math.round(r.top + r.height / 2) }; })()`); if (at) { await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); } return !!at; };
    const read = async (id) => { await js('window.wrizoFlushNow && window.wrizoFlushNow(); null'); return js(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === ${J(id)}) || {}).text ?? null)`); };
    const open = async (id) => { await js(`location.hash = '#/page/${id}'; null`); await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: id, timeout: 25000 }).catch(() => {}); await sleep(1500); };
    await app.emulateDpr(1, 1920, 1080);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateBinder === 'function' && !!window.wrizoDocSettings && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const d = window.wrizoCreateDrawer('Harbour Work'); const p = window.wrizoCreateBinder('Two Calendars', 'book', d.id ?? d);
      const page = (id, text, orderIndex) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + orderIndex + '.000Z', source: 'page', origin: 'project', projectId: p.id ?? p, pageType: 'manuscript' });
      page('ch-1', ${J(ONE)}, 0); page('ch-2', ${J(TWO)}, 1); window.wrizoPatchEntry('ch-1', { orderIndex: 0 }); window.wrizoPatchEntry('ch-2', { orderIndex: 1 });
      window.wrizoCreateJournalPage({ id: 'ch-src', pageType: 'board', origin: 'project', projectId: p.id ?? p, createdAt: '2026-04-01T00:00:05.000Z', text: 'References', boxes: ${J(CARDS)} });
      window.wrizoDocSettings.set('ch-1', { styleGuide: 'chicago' }); localStorage.setItem('wrizo-mode-page-ch-1', 'drafting'); localStorage.setItem('wrizo-mode-page-ch-2', 'drafting'); window.wrizoFlushNow(); return true; })()`);
    await js("window.wrizoTheme.set('machina'); null");
    await open('ch-1');
    const one = await js(SHOWN);
    ok('K1 Chicago draws a cite as a raised number, counted with her own notes in one order', J(one) === J(['1', '2']), one);
    const odd = await js(`${LIVE}.textContent.includes('[@c-alder|41]') && ${LIVE}.querySelectorAll('.md-cite').length === 1`);
    ok('K2 the cite forms have one reader: anything else stays plain words', odd, await js(`${LIVE}.querySelectorAll('.md-cite').length`));
    await open('ch-2');
    const two = await js(SHOWN);
    ok('K3 the count runs on into the next Section, cites and notes together', J(two) === J(['3', '4']), two);
    await open('ch-1');
    await js('document.querySelector(\'.reorg-top .desk-mode-tab[data-mode-key="draft"]\')?.click(); null'); await sleep(700);
    if (!(await js("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) { await js("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(700); }
    await js("document.getElementById('wz-sliver-tab-parts')?.click(); null"); await sleep(700);
    if (!(await js("!!document.querySelector('.wz-sliver [data-note-row]')"))) { await js("document.querySelector('.wz-sliver [data-notes-fold]')?.click(); null"); await sleep(600); }
    const rows = await js("[...document.querySelectorAll('.wz-sliver [data-note-row] .wz-note-words')].map((e) => e.textContent.trim())");
    ok('K4 the Footnotes list holds the cites with her notes, in one order, each cite as its note: in full, then short', J(rows) === J(['R. Alder, Tide and Ledger (2019), 41.', 'They gave one date.', 'Alder, Tide and Ledger, 88.', 'Rebound in 1902.']), rows);
    await press('.wz-sliver [data-note-row="2"]'); await sleep(1800);
    const at = await js(`(() => { const ed = ${LIVE}; const s = getSelection(); if (!s.rangeCount || !ed.contains(s.focusNode)) return { hash: location.hash }; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.focusNode, s.focusOffset); return { hash: location.hash, at: r.toString().length }; })()`);
    ok('K5 a press on a cite in the list goes to its number on the page', !!at && at.hash === '#/page/ch-2' && at.at === TWO.indexOf(']') + 1, at);
    await js("window.wrizoCreateJournalPage({ id: 'ch-3', text: 'As [@c-alder|p. 41|sentence] put it.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoDocSettings.set('ch-3', { styleGuide: 'chicago' }); localStorage.setItem('wrizo-mode-page-ch-3', 'drafting'); window.wrizoFlushNow(); null");
    await open('ch-3');
    const named = await js(`[...${LIVE}.querySelectorAll('.md-cite')].map((c) => getComputedStyle(c, '::before').content.replace(/["\\s\\u2060]/g, '') + '+' + c.querySelector('.md-cite-t').dataset.t)`);
    ok('K10 her name stays in the sentence on the page, then the number', J(named) === J(['Alder+1']), named);
    await open('ch-1');
    await press('.forward-only-editor .md-cite-t'); await sleep(1500);
    const dock = await js("(() => { const d = document.querySelector('.wz-link-dock'); return d ? { entry: d.getAttribute('data-link-dock-entry'), text: d.textContent } : null; })()");
    ok('K6 a press on a cite on the page opens its Source Card beside the page', !!dock && dock.entry === 'ch-src' && dock.text.includes('Tide and Ledger'), dock);
    await js("window.wrizoDocSettings.set('ch-1', { styleGuide: 'apa' }); window.wrizoFlushNow(); null"); await sleep(1500);
    const apa = await js(SHOWN);
    ok('K7 changing the guide redraws each cite on the open page', J(apa) === J(['(Alder,2019,p.41)', '1']), apa);
    ok('K8 and none of her words changed', (await read('ch-1')) === ONE && (await read('ch-2')) === TWO, [await read('ch-1'), await read('ch-2')]);
    await js("window.wrizoDocSettings.set('ch-1', { styleGuide: 'chicago' }); window.wrizoFlushNow(); null"); await sleep(1500);
    const back = await js("(() => { const g = (q) => [...document.querySelectorAll(q)].map((t) => t.dataset.t).join(' '); return { page: g('.forward-only-editor:not(.wz-letter-measure *) .md-cite-t'), copy: g('.wz-letter-measure .md-cite-t') }; })()");
    ok('K9 back in Chicago the number returns, on the page and in the copy that counts pages', back.page === '1' && back.copy === '1', back);
  });
} catch (e) { ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e)); }
const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === EXPECTED ? `\nCITE-CHICAGO-DEC23 VERIFY: PASS (${checks.length} checks)` : `\nCITE-CHICAGO-DEC23 VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (of ${EXPECTED})`);
process.exit(passed === checks.length && checks.length === EXPECTED ? 0 : 1);
